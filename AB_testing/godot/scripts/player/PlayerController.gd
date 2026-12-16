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

func _ready() -> void:
	add_to_group("player")
	# Replace capsule placeholder with real founder.glb normalized to 1.72m
	for c in visual_pivot.get_children():
		if c != carry_anchor:
			c.queue_free()
	var founder_model := ModelLoader.instantiate_glb("res://assets/models/characters/founder.glb", 1.72, 0.0)
	visual_pivot.add_child(founder_model)
	ModelLoader.play_glb_animation(founder_model, "Idle", true, 0.0)

func trigger_serve_animation() -> void:
	_serve_anim_timer = 0.55

func _physics_process(delta: float) -> void:
	var input_dir := joystick_vector
	if input_dir.length_squared() < 0.01:
		input_dir = Input.get_vector("move_left", "move_right", "move_up", "move_down")

	# Align screen-space input to 45° isometric camera basis
	var iso_dir := Vector3(input_dir.x + input_dir.y, 0.0, input_dir.y - input_dir.x)
	if iso_dir.length_squared() > 0.001:
		iso_dir = iso_dir.normalized()

	var speed := base_move_speed
	if Input.is_action_pressed("boost_dash"):
		speed *= 1.35

	velocity.x = lerpf(velocity.x, iso_dir.x * speed, 1.0 - exp(-14.0 * delta))
	velocity.z = lerpf(velocity.z, iso_dir.z * speed, 1.0 - exp(-14.0 * delta))
	move_and_slide()

	# Keep player within compact street plaza boundaries
	global_position.x = clampf(global_position.x, -10.5, 10.5)
	global_position.z = clampf(global_position.z, -8.5, 10.2)

	if _serve_anim_timer > 0.0:
		_serve_anim_timer = maxf(0.0, _serve_anim_timer - delta)

	var horiz_speed := Vector2(velocity.x, velocity.z).length()
	if horiz_speed > 0.15:
		var target_yaw := atan2(velocity.x, velocity.z)
		visual_pivot.rotation.y = lerp_angle(visual_pivot.rotation.y, target_yaw, 1.0 - exp(-rotation_speed * delta))
		ModelLoader.play_glb_animation(visual_pivot, "Walk", true, 0.12)
	elif _serve_anim_timer > 0.0:
		ModelLoader.play_glb_animation(visual_pivot, "Serve", true, 0.10)
	else:
		ModelLoader.play_glb_animation(visual_pivot, "Idle", true, 0.16)

func try_pickup_item(item_id: String) -> bool:
	if carried_items.size() >= max_carry_capacity:
		return false
	carried_items.append(item_id)
	_rebuild_carry_visuals()
	return true

func deliver_item(expected_id: String) -> bool:
	var idx := carried_items.find(expected_id)
	if idx == -1:
		return false
	carried_items.remove_at(idx)
	_rebuild_carry_visuals()
	return true

func _rebuild_carry_visuals() -> void:
	for v in _carry_visuals:
		v.queue_free()
	_carry_visuals.clear()
	for i in range(carried_items.size()):
		var cup := ModelLoader.instantiate_glb("res://assets/models/zones/tapri/clay_kulhad_stack.glb", 0.28, 0.0)
		cup.position = Vector3(0.0, i * 0.22, 0.0)
		carry_anchor.add_child(cup)
		_carry_visuals.append(cup)
