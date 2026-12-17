extends Node3D
class_name ZonePlayfield
## Full interactive arcade-idle tycoon playfield for any business zone:
## - Loads real .glb zone structures, props, staff, customers, cash stacks, and status garage vehicles
## - Manages Brew/Supply pickup -> Customer Queue & Serving -> Physical Cash Stack pickup -> Floor Pad unlocks

@export var zone_id: String = "zone_01_chai_tapri"
@export var zone_title: String = "Stage 1: Roadside Chai Tapri"
@export var base_payout: float = 35.0
@export var next_zone_id: String = "zone_02_kirana_store"
@export var next_zone_cost: float = 5000.0

var _player: PlayerController
var _customers: Array[Dictionary] = []
var _cash_stacks: Array[Dictionary] = []
var _staff_nodes: Array[Node3D] = []
var _pads: Array[Dictionary] = []
var _garage_node: Node3D
var _diwali_node: Node3D
var _investor_van_node: Node3D

var _spawn_timer: float = 1.2
var _brew_timer: float = 0.0
var _serve_timer: float = 0.0
var _staff_work_timer: float = 0.0
var _cashier_timer: float = 0.0
var _rider_timer: float = 0.0

var _boiler_level: int = 1
var _has_chai_master: bool = false
var _has_cashier: bool = false
var _has_delivery_rider: bool = false
var _max_queue: int = 4

const BREW_POS := Vector3(-2.6, 0.0, -1.6)
const SERVE_POS := Vector3(1.4, 0.0, -1.2)
const CASH_TRAY_POS := Vector3(3.4, 0.0, 0.6)
const QUEUE_SLOTS := [
	Vector3(1.4, 0.0, 1.4),
	Vector3(1.4, 0.0, 3.0),
	Vector3(1.4, 0.0, 4.6),
	Vector3(1.4, 0.0, 6.2),
	Vector3(3.0, 0.0, 6.2),
	Vector3(4.6, 0.0, 6.2),
]

func _ready() -> void:
	_build_ground_plaza()
	_build_zone_glb_props()
	_build_interactive_stations()
	_build_upgrade_pads()
	_build_garage()
	_spawn_customer(false, true)
	_spawn_customer(false, true)
	EventBus.vehicle_unlocked.connect(func(_t, _n): _refresh_garage())
	EventBus.risk_event_started.connect(_on_risk_event_started)
	EventBus.risk_event_ended.connect(_on_risk_event_ended)
	AudioManager.play_bgm_for_zone(zone_id)
	AudioManager.start_street_ambience()

func _process(delta: float) -> void:
	if _player == null:
		_player = get_tree().get_first_node_in_group("player") as PlayerController
		return

	_update_customer_spawning(delta)
	_update_customers(delta)
	_update_player_interactions(delta)
	_update_staff_automation(delta)
	_update_cash_pickup()
	_update_upgrade_pads(delta)

func _build_ground_plaza() -> void:
	# Warm sunlit Indian sandstone checkerboard courtyard + terracotta curb + road strip
	var ground := MeshInstance3D.new()
	var plane := BoxMesh.new()
	plane.size = Vector3(22.0, 0.4, 18.0)
	ground.mesh = plane
	ground.position = Vector3(0.0, -0.2, -0.5)
	var base_col := Color(0.91, 0.79, 0.64)
	match zone_id:
		"zone_02_kirana_store":
			base_col = Color(0.91, 0.82, 0.68)
		"zone_03_surat_textile":
			base_col = Color(0.92, 0.84, 0.72)
		"zone_04_bengaluru_tech":
			base_col = Color(0.84, 0.89, 0.92)
		"zone_05_dalal_street_ipo":
			base_col = Color(0.92, 0.87, 0.78)
	var mat := StandardMaterial3D.new()
	mat.albedo_texture = _make_checkerboard_tex(base_col)
	mat.uv1_scale = Vector3(6.0, 5.0, 1.0)
	mat.roughness = 0.88
	ground.material_override = mat
	add_child(ground)

	# Terracotta courtyard curb
	var curb := MeshInstance3D.new()
	var cmesh := BoxMesh.new()
	cmesh.size = Vector3(22.0, 0.24, 0.45)
	curb.mesh = cmesh
	curb.position = Vector3(0.0, 0.10, 7.6)
	var cmat := StandardMaterial3D.new()
	cmat.albedo_color = Color(0.72, 0.44, 0.30)
	cmat.roughness = 0.85
	curb.material_override = cmat
	add_child(curb)

	# Painted customer queue lane strip with footprints & arrows leading to serving counter
	var lane := MeshInstance3D.new()
	var lmesh := BoxMesh.new()
	lmesh.size = Vector3(1.5, 0.02, 5.8)
	lane.mesh = lmesh
	lane.position = Vector3(1.4, 0.015, 4.1)
	var lmat := StandardMaterial3D.new()
	lmat.albedo_texture = _make_queue_lane_tex()
	lmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	lmat.roughness = 0.9
	lane.material_override = lmat
	add_child(lane)

	# Roadside asphalt strip along front (+Z)
	var road := MeshInstance3D.new()
	var rmesh := BoxMesh.new()
	rmesh.size = Vector3(26.0, 0.04, 4.8)
	road.mesh = rmesh
	road.position = Vector3(0.0, 0.02, 10.2)
	var rmat := StandardMaterial3D.new()
	rmat.albedo_color = Color(0.24, 0.26, 0.30)
	rmat.roughness = 0.92
	road.material_override = rmat
	add_child(road)

	# Surrounding Indian bazaar shophouses with balconies & marigolds
	for i in [-2, -1, 0, 1, 2]:
		var h := 5.6 + float(absi(i) % 2) * 1.1
		var house := MeshInstance3D.new()
		var hbox := BoxMesh.new()
		hbox.size = Vector3(4.8, h, 3.8)
		house.mesh = hbox
		house.position = Vector3(i * 5.2, h * 0.5, -9.6)
		var hmat := StandardMaterial3D.new()
		hmat.albedo_color = Color(0.90, 0.76, 0.58) if (absi(i) % 2 == 1) else Color(0.84, 0.65, 0.46)
		hmat.roughness = 0.85
		house.material_override = hmat
		add_child(house)

		var awning := MeshInstance3D.new()
		var amesh := BoxMesh.new()
		amesh.size = Vector3(4.1, 0.2, 1.2)
		awning.mesh = amesh
		awning.position = Vector3(i * 5.2, 2.35, -7.4)
		awning.rotation_degrees.x = 15.0
		var amat := StandardMaterial3D.new()
		amat.albedo_color = Color(0.06, 0.46, 0.56) if absi(i) % 2 == 0 else Color(0.90, 0.36, 0.08)
		awning.material_override = amat
		add_child(awning)

		var balcony := MeshInstance3D.new()
		var bmesh := BoxMesh.new()
		bmesh.size = Vector3(2.8, 0.48, 0.72)
		balcony.mesh = bmesh
		balcony.position = Vector3(i * 5.2, 3.7, -7.6)
		var bmat := StandardMaterial3D.new()
		bmat.albedo_color = Color(0.47, 0.21, 0.06)
		balcony.material_override = bmat
		add_child(balcony)

func _make_checkerboard_tex(base_col: Color) -> ImageTexture:
	var img := Image.create(128, 128, false, Image.FORMAT_RGBA8)
	var alt := base_col.darkened(0.14)
	var grout := base_col.darkened(0.28)
	for y in range(128):
		for x in range(128):
			var tx := int(x / 32)
			var ty := int(y / 32)
			var on_edge := (x % 32) < 2 or (y % 32) < 2
			if on_edge:
				img.set_pixel(x, y, grout)
			elif (tx + ty) % 2 == 1:
				img.set_pixel(x, y, alt)
			else:
				img.set_pixel(x, y, base_col)
	return ImageTexture.create_from_image(img)

func _make_queue_lane_tex() -> ImageTexture:
	var img := Image.create(64, 256, false, Image.FORMAT_RGBA8)
	img.fill(Color(1.0, 0.96, 0.88, 0.14))
	var line_col := Color(1.0, 0.97, 0.90, 0.82)
	for y in range(256):
		for x in range(64):
			if x < 4 or x > 59 or y < 4 or y > 251:
				img.set_pixel(x, y, line_col)
	for step_y in [48, 108, 168, 224]:
		for dy in range(-10, 10):
			for dx in range(-12, 13):
				if abs(dx) <= (10 - dy) / 2 and dy >= -8 and dy <= 4:
					var px := clampi(32 + dx, 0, 63)
					var py := clampi(step_y + dy, 0, 255)
					img.set_pixel(px, py, line_col)
	return ImageTexture.create_from_image(img)

func _build_zone_glb_props() -> void:
	match zone_id:
		"zone_01_chai_tapri":
			_place_glb("res://assets/models/zones/tapri/bamboo_canopy.glb", Vector3(0.0, 0.0, -3.2), 4.0, 0.0)
			_place_glb("res://assets/models/zones/tapri/brass_samovar_kettle.glb", Vector3(-2.6, 0.0, -2.8), 1.35, 15.0)
			_place_glb("res://assets/models/zones/tapri/clay_kulhad_stack.glb", Vector3(-0.6, 0.0, -2.5), 0.95, 0.0)
			_place_glb("res://assets/models/zones/tapri/snack_jar.glb", Vector3(1.5, 0.0, -2.5), 0.95, -10.0)
			_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-3.6, 0.0, 0.6), 0.75, 10.0)
			_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-2.2, 0.0, 1.4), 0.75, -20.0)
			var sign_lbl := Label3D.new()
			sign_lbl.text = "CHAI TAPRI"
			sign_lbl.font_size = 52
			sign_lbl.position = Vector3(0.0, 3.15, -2.1)
			sign_lbl.modulate = Color(1.0, 0.92, 0.45)
			sign_lbl.outline_size = 8
			add_child(sign_lbl)
			var chalk_lbl := Label3D.new()
			chalk_lbl.text = "CHAI ₹10"
			chalk_lbl.font_size = 42
			chalk_lbl.position = Vector3(-2.4, 0.65, -0.5)
			chalk_lbl.rotation_degrees.y = 20.0
			chalk_lbl.modulate = Color(1.0, 1.0, 1.0)
			chalk_lbl.outline_size = 10
			add_child(chalk_lbl)
		"zone_02_kirana_store":
			_place_glb("res://assets/models/zones/kirana/kirana_counter.glb", Vector3(0.0, 0.0, -2.6), 1.5, 0.0)
			_place_glb("res://assets/models/zones/kirana/spice_shelf.glb", Vector3(-3.2, 0.0, -4.4), 2.8, 0.0)
			_place_glb("res://assets/models/zones/kirana/rice_dal_sacks.glb", Vector3(3.2, 0.0, -3.8), 1.4, -20.0)
			_place_glb("res://assets/models/zones/kirana/brass_scale.glb", Vector3(0.5, 0.95, -2.5), 0.65, 0.0)
			_place_glb("res://assets/models/zones/kirana/delivery_scooter.glb", Vector3(6.2, 0.0, 4.2), 1.5, -35.0)
		"zone_03_surat_textile":
			_place_glb("res://assets/models/zones/surat/textile_arch.glb", Vector3(0.0, 0.0, -5.2), 4.8, 0.0)
			_place_glb("res://assets/models/zones/surat/jacquard_loom.glb", Vector3(-3.2, 0.0, -2.2), 2.1, 12.0)
			_place_glb("res://assets/models/zones/surat/silk_rolls.glb", Vector3(3.2, 0.0, -2.4), 2.2, -18.0)
			_place_glb("res://assets/models/zones/surat/shipping_crate.glb", Vector3(-5.0, 0.0, 2.2), 1.5, 15.0)
		"zone_04_bengaluru_tech":
			_place_glb("res://assets/models/zones/bengaluru/tech_tower_facade.glb", Vector3(0.0, 0.0, -6.0), 6.2, 0.0)
			_place_glb("res://assets/models/zones/bengaluru/server_rack.glb", Vector3(-3.6, 0.0, -2.6), 2.4, 15.0)
			_place_glb("res://assets/models/zones/bengaluru/coffee_kiosk.glb", Vector3(3.5, 0.0, -2.5), 2.2, -15.0)
			_place_glb("res://assets/models/zones/bengaluru/helipad_ring.glb", Vector3(7.2, 0.02, 4.8), 0.35, 0.0)
		"zone_05_dalal_street_ipo":
			_place_glb("res://assets/models/zones/ipo/ipo_rotunda.glb", Vector3(0.0, 0.0, -6.2), 5.6, 0.0)
			_place_glb("res://assets/models/zones/ipo/led_ticker.glb", Vector3(0.0, 3.8, -3.5), 1.2, 0.0)
			_place_glb("res://assets/models/zones/ipo/ipo_bell.glb", Vector3(0.0, 0.0, -1.6), 2.4, 0.0)
			_place_glb("res://assets/models/zones/ipo/bull_statue.glb", Vector3(-4.5, 0.0, 2.4), 1.9, 35.0)

	# Diwali festival overlay (hidden until Festival Surge event)
	_diwali_node = _place_glb("res://assets/models/props/festival_diwali_kit.glb", Vector3(0.0, 0.0, -1.0), 3.0, 0.0)
	_diwali_node.visible = false

	# Investor Van (hidden until Investor Van event)
	_investor_van_node = _place_glb("res://assets/models/props/investor_van.glb", Vector3(6.8, 0.0, 9.2), 2.4, -90.0)
	_investor_van_node.visible = false

func _build_interactive_stations() -> void:
	_create_floor_ring(BREW_POS, Color(0.96, 0.62, 0.14), "BREW CHAI")
	_create_floor_ring(SERVE_POS, Color(0.14, 0.78, 0.38), "SERVE")
	_create_floor_ring(CASH_TRAY_POS, Color(0.95, 0.80, 0.15), "CASH")

func _build_upgrade_pads() -> void:
	var pad_defs := [
		{"id": zone_id + "_boiler", "label": "Boiler Lv.2", "cost": base_payout * 7.0, "pos": Vector3(-5.2, 0.0, -0.8), "type": "boiler"},
		{"id": zone_id + "_seating", "label": "Extra Stools", "cost": base_payout * 12.0, "pos": Vector3(-5.2, 0.0, 2.6), "type": "seating"},
		{"id": zone_id + "_master", "label": "Hire Chai Master", "cost": base_payout * 18.0, "pos": Vector3(5.6, 0.0, -0.8), "type": "chai_master"},
		{"id": zone_id + "_cashier", "label": "Hire Cashier", "cost": base_payout * 30.0, "pos": Vector3(5.6, 0.0, 2.6), "type": "cashier"},
		{"id": zone_id + "_rider", "label": "Delivery Rider", "cost": base_payout * 50.0, "pos": Vector3(5.6, 0.0, 6.0), "type": "rider"},
	]
	if next_zone_id != "":
		pad_defs.append({"id": zone_id + "_next", "label": "Unlock Next Zone", "cost": next_zone_cost, "pos": Vector3(-1.5, 0.0, 6.6), "type": "next_zone"})

	for pd in pad_defs:
		if pd["id"] in GameManager.purchased_pads:
			_apply_pad_effect(pd["type"])
			continue
		var pad_node := Node3D.new()
		pad_node.position = pd["pos"]
		add_child(pad_node)
		var pad_mat_mesh := MeshInstance3D.new()
		var pbox := BoxMesh.new()
		pbox.size = Vector3(1.55, 0.05, 1.55)
		pad_mat_mesh.mesh = pbox
		pad_mat_mesh.position = Vector3(0.0, 0.025, 0.0)
		var pmat := StandardMaterial3D.new()
		pmat.albedo_color = Color(0.10, 0.65, 0.30, 0.88)
		pmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		pmat.emission_enabled = true
		pmat.emission = Color(0.14, 0.85, 0.42)
		pmat.emission_energy_multiplier = 0.65
		pad_mat_mesh.material_override = pmat
		pad_node.add_child(pad_mat_mesh)
		var glb_ring := ModelLoader.instantiate_glb("res://assets/models/props/floor_upgrade_pad.glb", 0.28, 0.0)
		pad_node.add_child(glb_ring)
		var lbl := Label3D.new()
		lbl.text = "%s\n%s" % [pd["label"], EconomyManager.format_inr(pd["cost"])]
		lbl.font_size = 38
		lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		lbl.position = Vector3(0.0, 1.15, 0.0)
		lbl.modulate = Color(0.95, 1.0, 0.85)
		pad_node.add_child(lbl)
		_pads.append({
			"id": pd["id"],
			"label": pd["label"],
			"type": pd["type"],
			"pos": pd["pos"],
			"cost": float(pd["cost"]),
			"paid": 0.0,
			"node": pad_node,
			"label3d": lbl,
			"done": false,
		})

func _build_garage() -> void:
	_garage_node = Node3D.new()
	_garage_node.position = Vector3(-7.4, 0.0, 6.4)
	add_child(_garage_node)
	_refresh_garage()

func _refresh_garage() -> void:
	if _garage_node == null:
		return
	for c in _garage_node.get_children():
		c.queue_free()
	if GameManager.garage_tier <= 0:
		return
	var map := {
		1: ["res://assets/models/vehicles/garage_01_cycle.glb", 1.3],
		2: ["res://assets/models/vehicles/garage_02_auto_rickshaw.glb", 2.0],
		3: ["res://assets/models/vehicles/garage_03_bullet_bike.glb", 1.45],
		4: ["res://assets/models/vehicles/garage_04_executive_suv.glb", 2.1],
		5: ["res://assets/models/vehicles/garage_05_helicopter.glb", 2.8],
	}
	var entry: Array = map.get(GameManager.garage_tier, map[1])
	var model := ModelLoader.instantiate_glb(entry[0], float(entry[1]), 35.0)
	_garage_node.add_child(model)

func _update_customer_spawning(delta: float) -> void:
	var active_waiting := 0
	for c in _customers:
		if c["state"] in ["walking", "waiting"]:
			active_waiting += 1
	if active_waiting >= _max_queue:
		return
	_spawn_timer -= delta * EconomyManager.festival_multiplier
	if _spawn_timer <= 0.0:
		_spawn_timer = 2.6
		_spawn_customer(false)

func _spawn_customer(is_vip: bool, instant_slot: bool = false) -> void:
	var slot_idx := _find_free_queue_slot()
	if slot_idx == -1:
		return
	var glb_path := "res://assets/models/characters/vip_politician.glb" if is_vip else "res://assets/models/characters/customer_base.glb"
	var root := Node3D.new()
	var model := ModelLoader.instantiate_glb(glb_path, 1.85 if is_vip else 1.70, 0.0)
	root.add_child(model)
	var slot_pos: Vector3 = QUEUE_SLOTS[slot_idx] as Vector3
	var waypoints: Array[Vector3] = []
	if instant_slot:
		root.position = slot_pos
		model.rotation.y = PI
	else:
		root.position = Vector3(-9.5, 0.0, 8.6)
		waypoints = [
			Vector3(1.4, 0.0, 8.6),
			Vector3(1.4, 0.0, 7.2),
			slot_pos,
		]
	var bubble := Label3D.new()
	bubble.text = "VIP 5x CHAI!" if is_vip else "CHAI!"
	bubble.font_size = 34
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.position = Vector3(0.0, 2.25, 0.0)
	bubble.modulate = Color(1.0, 0.85, 0.2) if is_vip else Color(1.0, 0.96, 0.85)
	root.add_child(bubble)
	ModelLoader.play_glb_animation(model, "Idle" if instant_slot else "Walk", true, 0.0)
	add_child(root)
	_customers.append({
		"node": root,
		"visual": model,
		"waypoints": waypoints,
		"bubble": bubble,
		"slot": slot_idx,
		"state": "waiting" if instant_slot else "walking",
		"is_vip": is_vip,
		"patience": 26.0,
		"celebrate_timer": 0.0,
	})

func _find_free_queue_slot() -> int:
	for i in range(mini(_max_queue, QUEUE_SLOTS.size())):
		var used := false
		for c in _customers:
			if c["slot"] == i and c["state"] in ["walking", "waiting"]:
				used = true
				break
		if not used:
			return i
	return -1

func _update_customers(delta: float) -> void:
	var i := _customers.size() - 1
	while i >= 0:
		var c: Dictionary = _customers[i]
		var node: Node3D = c["node"]
		var visual: Node3D = c["visual"]
		var wps: Array = c["waypoints"]
		var target: Vector3 = (wps[0] as Vector3) if not wps.is_empty() else ((QUEUE_SLOTS[c["slot"]] as Vector3) if c["state"] == "walking" else Vector3(11.0, 0.0, 8.6))
		if c["state"] in ["walking", "leaving"]:
			var diff: Vector3 = target - node.position
			diff.y = 0.0
			if diff.length() < 0.25:
				if wps.size() > 1:
					wps.remove_at(0)
				elif c["state"] == "walking":
					wps.clear()
					c["state"] = "waiting"
					visual.rotation = Vector3(0.0, PI, 0.0)
					ModelLoader.play_glb_animation(visual, "Idle", true, 0.16)
				else:
					node.queue_free()
					_customers.remove_at(i)
					i -= 1
					continue
			else:
				var dir: Vector3 = diff.normalized()
				var walk_spd := 3.8 if float(c["celebrate_timer"]) > 0.0 else 3.4
				node.position += dir * walk_spd * delta
				var target_yaw := atan2(dir.x, dir.z)
				visual.rotation.y = lerp_angle(visual.rotation.y, target_yaw, 1.0 - exp(-12.0 * delta))
				if float(c["celebrate_timer"]) > 0.0:
					c["celebrate_timer"] = maxf(0.0, float(c["celebrate_timer"]) - delta)
					ModelLoader.play_glb_animation(visual, "Celebrate", true, 0.12)
				else:
					ModelLoader.play_glb_animation(visual, "Walk", true, 0.14)
		elif c["state"] == "waiting":
			ModelLoader.play_glb_animation(visual, "Idle", true, 0.18)
			c["patience"] -= delta
			if c["patience"] <= 0.0:
				c["state"] = "leaving"
				c["waypoints"] = [Vector3(3.0, 0.0, 8.6), Vector3(11.0, 0.0, 8.6)]
				c["bubble"].text = "TOO SLOW!"
				c["bubble"].modulate = Color(1.0, 0.35, 0.3)
				AudioManager.play_sfx("sfx_customer_angry")
		i -= 1

func _update_player_interactions(delta: float) -> void:
	# 1. Brew / Pick up Chai at kettle counter
	if _player.global_position.distance_to(BREW_POS) < 2.2:
		_brew_timer += delta * (1.0 + (_boiler_level - 1) * 0.65)
		if _brew_timer >= 0.42:
			_brew_timer = 0.0
			if _player.try_pickup_item("chai"):
				AudioManager.play_sfx("sfx_chai_pour", 0.08, -4.0)
	else:
		_brew_timer = 0.0

	# 2. Serve queued customers when carrying Chai near counter
	if _player.global_position.distance_to(SERVE_POS) < 2.4 and _player.carried_items.size() > 0:
		_serve_timer += delta
		if _serve_timer >= 0.32:
			_serve_timer = 0.0
			if _serve_next_waiting_customer(true):
				_player.deliver_item("chai")

func _serve_next_waiting_customer(by_player: bool) -> bool:
	for c in _customers:
		if c["state"] == "waiting":
			c["state"] = "leaving"
			c["celebrate_timer"] = 0.9
			c["waypoints"] = [Vector3(3.0, 0.0, 8.6), Vector3(11.0, 0.0, 8.6)]
			c["bubble"].text = "SHUKRIYA!"
			c["bubble"].modulate = Color(0.45, 1.0, 0.55)
			var vip_mult := 5.0 if c["is_vip"] else 1.0
			var boiler_mult := 1.0 + (_boiler_level - 1) * 0.5
			var payout := base_payout * vip_mult * boiler_mult * EconomyManager.get_global_income_multiplier()
			_spawn_cash_stack(payout, c["is_vip"])
			GameManager.chais_served += 1
			if by_player:
				_player.trigger_serve_animation()
				AudioManager.play_sfx("sfx_kulhad_clink", 0.07)
				AudioManager.play_sfx("sfx_customer_happy", 0.05, -2.0)
			if c["is_vip"]:
				EventBus.camera_shake_requested.emit(0.42)
			return true
	return false

func _spawn_cash_stack(amount: float, is_vip: bool) -> void:
	var idx := _cash_stacks.size()
	var offset := Vector3((idx % 3) * 0.55 - 0.55, float(int(idx / 3)) * 0.14, 0.0)
	var node := ModelLoader.instantiate_glb("res://assets/models/props/cash_stack_inr.glb", 0.42, randf_range(-12.0, 12.0))
	node.position = CASH_TRAY_POS + offset
	add_child(node)
	_cash_stacks.append({"node": node, "amount": amount, "is_vip": is_vip})

func _update_cash_pickup() -> void:
	if _cash_stacks.is_empty():
		return
	if _player.global_position.distance_to(CASH_TRAY_POS) < 2.3:
		var total := 0.0
		var big := false
		for cs in _cash_stacks:
			total += float(cs["amount"])
			if cs["is_vip"]:
				big = true
			cs["node"].queue_free()
		_cash_stacks.clear()
		EconomyManager.add_rupees(total, true)
		AudioManager.play_sfx("sfx_cash_stack_big" if (big or total >= base_payout * 4.0) else "sfx_cash_pickup")
		EventBus.camera_shake_requested.emit(0.22 if big else 0.1)

func _update_staff_automation(delta: float) -> void:
	var speed_mult := 1.5 if EconomyManager.staff_speed_boost_remaining > 0.0 else 1.0
	if _has_chai_master:
		_staff_work_timer += delta * speed_mult
		if _staff_work_timer >= 1.8:
			_staff_work_timer = 0.0
			_serve_next_waiting_customer(false)
	if _has_cashier and not _cash_stacks.is_empty():
		_cashier_timer += delta * speed_mult
		if _cashier_timer >= 1.4:
			_cashier_timer = 0.0
			var cs: Dictionary = _cash_stacks.pop_back()
			EconomyManager.add_rupees(float(cs["amount"]), false)
			cs["node"].queue_free()
			AudioManager.play_sfx("sfx_cash_pickup", 0.08, -7.0)
	if _has_delivery_rider:
		_rider_timer += delta * speed_mult
		if _rider_timer >= 4.5:
			_rider_timer = 0.0
			EconomyManager.add_rupees(base_payout * 3.5 * EconomyManager.get_global_income_multiplier(), true)
			AudioManager.play_sfx("sfx_scooter_deliver", 0.05, -6.0)

func _update_upgrade_pads(delta: float) -> void:
	for p in _pads:
		if p["done"]:
			continue
		if _player.global_position.distance_to(p["pos"]) < 1.85:
			var remaining := float(p["cost"]) - float(p["paid"])
			var step := minf(remaining, maxf(float(p["cost"]) * 0.9, 180.0) * delta)
			if step > 0.0 and EconomyManager.spend_rupees(step):
				p["paid"] += step
				p["label3d"].text = "%s\n%s" % [p["label"], EconomyManager.format_inr(maxf(0.0, float(p["cost"]) - float(p["paid"])))]
				if randf() < 0.25:
					AudioManager.play_sfx("sfx_pad_drain_tick", 0.08, -8.0)
				if float(p["paid"]) >= float(p["cost"]) - 0.1:
					p["done"] = true
					p["node"].queue_free()
					GameManager.purchased_pads.append(p["id"])
					_apply_pad_effect(p["type"])
					EventBus.pad_purchased.emit(p["id"], zone_id, float(p["cost"]))
					EventBus.camera_shake_requested.emit(0.32)

func _apply_pad_effect(effect_type: String) -> void:
	match effect_type:
		"boiler":
			_boiler_level += 1
			EconomyManager.passive_income_per_sec += base_payout * 0.45
			AudioManager.play_sfx("sfx_pad_unlock_pop")
		"seating":
			_max_queue = 6
			_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-4.4, 0.0, 2.2), 0.75, 25.0)
			_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-3.0, 0.0, 3.0), 0.75, -15.0)
			EconomyManager.passive_income_per_sec += base_payout * 0.65
			AudioManager.play_sfx("sfx_pad_unlock_pop")
		"chai_master":
			if not _has_chai_master:
				_has_chai_master = true
				var s := _place_glb("res://assets/models/characters/staff_chai_master.glb", Vector3(-1.2, 0.0, -1.6), 1.72, 0.0)
				ModelLoader.play_glb_animation(s, "Serve", true, 0.0)
				_staff_nodes.append(s)
				GameManager.staff_hired_count += 1
				AudioManager.play_sfx("sfx_hire_staff")
		"cashier":
			if not _has_cashier:
				_has_cashier = true
				var s := _place_glb("res://assets/models/characters/staff_cashier.glb", Vector3(3.6, 0.0, -0.6), 1.70, -25.0)
				ModelLoader.play_glb_animation(s, "Serve", true, 0.0)
				_staff_nodes.append(s)
				GameManager.staff_hired_count += 1
				AudioManager.play_sfx("sfx_hire_staff")
		"rider":
			if not _has_delivery_rider:
				_has_delivery_rider = true
				var s := _place_glb("res://assets/models/characters/staff_delivery_rider.glb", Vector3(5.2, 0.0, 4.6), 1.70, -35.0)
				ModelLoader.play_glb_animation(s, "Idle", true, 0.0)
				_staff_nodes.append(s)
				GameManager.staff_hired_count += 1
				AudioManager.play_sfx("sfx_hire_staff")
		"next_zone":
			if next_zone_id != "":
				GameManager.unlocked_zones.append(next_zone_id)
				EventBus.zone_unlocked.emit(next_zone_id)

func _place_glb(res_path: String, pos: Vector3, height: float, yaw_deg: float) -> Node3D:
	var n := ModelLoader.instantiate_glb(res_path, height, yaw_deg)
	n.position = pos
	add_child(n)
	return n

func _create_floor_ring(pos: Vector3, color: Color, title: String) -> void:
	var pad := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = Vector3(1.65, 0.05, 1.65)
	pad.mesh = box
	pad.position = pos + Vector3(0.0, 0.025, 0.0)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.emission_enabled = true
	mat.emission = color
	mat.emission_energy_multiplier = 0.35
	pad.material_override = mat
	add_child(pad)

	var lbl := Label3D.new()
	lbl.text = title
	lbl.font_size = 30
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.position = pos + Vector3(0.0, 0.75, 0.0)
	lbl.modulate = Color(1.0, 0.98, 0.90)
	add_child(lbl)

func _on_risk_event_started(event_type: String, _dur: float, _payload: Dictionary) -> void:
	if event_type == "vip_rush":
		_spawn_customer(true)
	elif event_type == "festival_surge" and _diwali_node:
		_diwali_node.visible = true
	elif event_type == "investor_van" and _investor_van_node:
		_investor_van_node.visible = true

func _on_risk_event_ended(event_type: String, _success: bool, _reward: float) -> void:
	if event_type == "festival_surge" and _diwali_node:
		_diwali_node.visible = false
	elif event_type == "investor_van" and _investor_van_node:
		_investor_van_node.visible = false
