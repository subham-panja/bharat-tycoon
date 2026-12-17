extends CharacterBody3D
class_name PlayerController

@export var base_move_speed: float = 6.5
@export var rotation_speed: float = 14.0
@export var max_carry_capacity: int = 6

@onready var visual_pivot: Node3D = $VisualPivot
@onready var carry_anchor: Node3D = $VisualPivot/CarryStackAnchor

var joystick_vector: Vector2 = Vector2.ZERO
var carried_items: Array[String] = []
var _serve_anim_timer: float = 0.0
var _carry_visuals: Array[Node3D] = []
var _bob_time: float = 0.0
var _squash_impact: float = 0.0
var _carry_pop: float = 0.0
var _player_rig: Dictionary = {}

func _ready() -> void:
	add_to_group("player")
	# Replace capsule placeholder with real founder.glb normalized to 1.72m
	for c in visual_pivot.get_children():
		if c != carry_anchor:
			c.queue_free()
	var founder_model := ModelLoader.instantiate_glb("res://assets/models/characters/founder.glb", 1.72, 0.0)
	visual_pivot.add_child(founder_model)
	_player_rig = ModelLoader.build_procedural_rig(founder_model)
	ModelLoader.play_glb_animation(founder_model, "Idle", true, 0.0)
	EventBus.zone_unlocked.connect(_on_zone_changed)

func _on_zone_changed(_zone_id: String) -> void:
	carried_items.clear()
	_rebuild_carry_visuals()
	global_position = Vector3(0.0, 0.0, 4.0)
	velocity = Vector3.ZERO
	_squash_impact = 0.18

func trigger_serve_animation() -> void:
	_serve_anim_timer = 0.55
	_squash_impact = 0.18

func _physics_process(delta: float) -> void:
	var dt := minf(delta, 0.05)
	_bob_time += dt
	var input_dir := joystick_vector
	if input_dir.length_squared() < 0.01:
		input_dir = Input.get_vector("move_left", "move_right", "move_up", "move_down")

	# Align screen-space input to 45° isometric camera basis
	var iso_dir := Vector3(input_dir.x + input_dir.y, 0.0, input_dir.y - input_dir.x)
	if iso_dir.length_squared() > 0.001:
		iso_dir = iso_dir.normalized()

	var is_sprinting := Input.is_action_pressed("boost_dash")
	var speed := base_move_speed + GameManager.get_garage_speed_bonus()
	if is_sprinting:
		speed *= 1.35

	velocity.x = lerpf(velocity.x, iso_dir.x * speed, 1.0 - exp(-14.0 * dt))
	velocity.z = lerpf(velocity.z, iso_dir.z * speed, 1.0 - exp(-14.0 * dt))
	velocity.y = 0.0
	move_and_slide()
	global_position.y = 0.0

	# Soft physical separation against queued/walking NPCs so player cannot clip through crowds
	var min_npc_dist := 0.72
	for cust in get_tree().get_nodes_in_group("customers"):
		if not (cust is Node3D):
			continue
		var cpos: Vector3 = (cust as Node3D).global_position
		var dx := global_position.x - cpos.x
		var dz := global_position.z - cpos.z
		var d2 := dx * dx + dz * dz
		if d2 > 0.0001 and d2 < min_npc_dist * min_npc_dist:
			var dist := sqrt(d2)
			var push := (min_npc_dist - dist) * 0.75
			global_position.x += (dx / dist) * push
			global_position.z += (dz / dist) * push

	# Keep player within compact street plaza boundaries
	global_position.x = clampf(global_position.x, -10.4, 10.4)
	global_position.z = clampf(global_position.z, -8.3, 10.1)

	if _serve_anim_timer > 0.0:
		_serve_anim_timer = maxf(0.0, _serve_anim_timer - dt)
	_squash_impact = lerpf(_squash_impact, 0.0, 1.0 - exp(-12.0 * dt))
	_carry_pop = lerpf(_carry_pop, 0.0, 1.0 - exp(-10.0 * dt))

	# Animate carried tray items swaying smoothly + pop pulse while hustling
	var tray_s := 1.0 + _carry_pop * 0.36
	carry_anchor.scale = Vector3(tray_s, tray_s, tray_s)
	for i in range(_carry_visuals.size()):
		var item_node := _carry_visuals[i]
		if is_instance_valid(item_node):
			item_node.position.x = sin(_bob_time * 5.4 + float(i) * 0.55) * 0.032
			item_node.rotation.y = _bob_time * 1.6 + float(i) * 0.3

	var horiz_speed := Vector2(velocity.x, velocity.z).length()
	var is_carrying := not carried_items.is_empty()
	var anim_mode := "idle"
	if horiz_speed > 0.15:
		anim_mode = "walk"
		var target_yaw := atan2(velocity.x, velocity.z)
		visual_pivot.rotation.y = lerp_angle(visual_pivot.rotation.y, target_yaw, 1.0 - exp(-rotation_speed * dt))
		var anim_spd := 1.48 if is_sprinting else 1.18
		ModelLoader.play_glb_animation(visual_pivot, "Walk", true, 0.10, anim_spd)
		# Crisp stride bounce & forward sprint tilt
		visual_pivot.position.y = absf(sin(_bob_time * (13.5 if is_sprinting else 10.2))) * (0.095 if is_sprinting else 0.065)
		visual_pivot.rotation.x = lerpf(visual_pivot.rotation.x, 0.16 if is_sprinting else 0.08, 1.0 - exp(-10.0 * dt))
	elif _serve_anim_timer > 0.0:
		anim_mode = "serve"
		ModelLoader.play_glb_animation(visual_pivot, "Serve", true, 0.08, 1.25)
		visual_pivot.position.y = lerpf(visual_pivot.position.y, 0.03, 1.0 - exp(-12.0 * dt))
		visual_pivot.rotation.x = lerpf(visual_pivot.rotation.x, 0.08, 1.0 - exp(-12.0 * dt))
	else:
		ModelLoader.play_glb_animation(visual_pivot, "Idle", true, 0.16, 1.0)
		visual_pivot.position.y = lerpf(visual_pivot.position.y, 0.0, 1.0 - exp(-12.0 * dt))
		visual_pivot.rotation.x = lerpf(visual_pivot.rotation.x, 0.0, 1.0 - exp(-12.0 * dt))

	# Volume-preserving squash & stretch
	var sq_y := 1.0 - _squash_impact * 0.42
	var sq_xz := 1.0 + _squash_impact * 0.28
	visual_pivot.scale = Vector3(sq_xz, sq_y, sq_xz)

	ModelLoader.apply_procedural_rig(_player_rig, anim_mode, _bob_time, is_carrying, 1.0 if is_sprinting else 0.0)

func try_pickup_item(item_id: String) -> bool:
	if carried_items.size() >= max_carry_capacity:
		return false
	carried_items.append(item_id)
	_squash_impact = 0.20
	_carry_pop = 1.0
	_rebuild_carry_visuals()
	return true

func deliver_item(expected_id: String) -> bool:
	var idx := carried_items.find(expected_id)
	if idx == -1:
		return false
	carried_items.remove_at(idx)
	_squash_impact = 0.16
	_carry_pop = 0.7
	_rebuild_carry_visuals()
	return true

func _rebuild_carry_visuals() -> void:
	for v in _carry_visuals:
		if is_instance_valid(v):
			v.queue_free()
	_carry_visuals.clear()
	var model_path := GameManager.get_zone_item_model()
	for i in range(carried_items.size()):
		var prop := ModelLoader.instantiate_glb(model_path, 0.28, 0.0)
		prop.position = Vector3(0.0, i * 0.22, 0.0)
		carry_anchor.add_child(prop)
		_carry_visuals.append(prop)
