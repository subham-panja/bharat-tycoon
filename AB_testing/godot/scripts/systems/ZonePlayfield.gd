extends Node3D
class_name ZonePlayfield
## Full interactive arcade-idle tycoon playfield for any business zone:
## - Loads real .glb zone structures, cutaway stage architecture, staff, customers, cash stacks, and status garage vehicles
## - Enforces physical StaticBody3D obstacle collisions across walls, counters, machinery, buildings, and vehicles
## - Manages canonical PAD_CATALOG costs/saves, Brew/Supply -> Queue Compaction -> Cash Tray -> Stage Animations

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

# Stage animation handles
var _anim_time: float = 0.0
var _spin_nodes: Array[Node3D] = []
var _rotor_nodes: Array[Node3D] = []
var _led_mats: Array[StandardMaterial3D] = []
var _bell_pivot: Node3D
var _ticker_lbl: Label3D
var _ticker_scroll_idx: float = 0.0
var _steam_puffs: Array[Dictionary] = []
var _pad_beacons: Array[Node3D] = []
var _burst_fx: Array[Dictionary] = []
var _shockwave_fx: Array[Dictionary] = []
var _arc_fx: Array[Dictionary] = []
var _beam_fx: Array[Dictionary] = []
var _ambient_motes: Array[Dictionary] = []
var _staff_rigs: Array[Dictionary] = []
var _traffic_nodes: Array[Dictionary] = []
var _brew_ring: MeshInstance3D
var _brew_ring_mat: StandardMaterial3D
var _step_dust_timer: float = 0.0
var _drain_coin_timer: float = 0.0
var _festival_active: bool = false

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
const TICKER_TEXT := "   SENSEX +4.8%  ▲  CHAI CORP ₹4,250  ▲  SURAT SILK +8.2%  ▲  BHARAT TECH +12.4%  ▲  IPO READY   "
const QUEUE_SLOTS := [
	Vector3(1.4, 0.0, 1.4),
	Vector3(1.4, 0.0, 3.0),
	Vector3(1.4, 0.0, 4.6),
	Vector3(1.4, 0.0, 6.2),
	Vector3(3.0, 0.0, 6.2),
	Vector3(4.6, 0.0, 6.2),
]

func _ready() -> void:
	GameManager.active_zone_id = zone_id
	_build_ground_plaza()
	_build_zone_glb_props()
	_build_stage_architecture()
	_build_interactive_stations()
	_build_upgrade_pads()
	_build_garage()
	_build_steam_puffs()
	_build_ambient_motes()
	_build_street_traffic()
	_spawn_customer(false, true)
	_spawn_customer(false, true)
	EventBus.vehicle_unlocked.connect(_on_vehicle_unlocked)
	EventBus.risk_event_started.connect(_on_risk_event_started)
	EventBus.risk_event_ended.connect(_on_risk_event_ended)
	AudioManager.play_bgm_for_zone(zone_id)
	AudioManager.start_street_ambience()

func _on_vehicle_unlocked(_tier: int, _name: String) -> void:
	_refresh_garage()

func _process(delta: float) -> void:
	var dt := minf(delta, 0.05)
	_anim_time += dt
	_animate_stage_effects(dt)
	_animate_bursts(dt)
	_animate_shockwaves(dt)
	_animate_arcs(dt)
	_animate_beams(dt)
	_animate_ambient_motes(dt)
	_animate_street_traffic(dt)
	_animate_staff_rigs()

	if _player == null:
		_player = get_tree().get_first_node_in_group("player") as PlayerController
		return

	_emit_player_step_dust(dt)
	_update_customer_spawning(dt)
	_update_customers(dt)
	_update_player_interactions(dt)
	_update_staff_automation(dt)
	_update_cash_pickup()
	_update_upgrade_pads(dt)

func _add_static_collider(pos: Vector3, size: Vector3) -> void:
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	body.position = pos
	var shape := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = size
	shape.shape = box
	body.add_child(shape)
	add_child(body)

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

	# Perimeter collision bounds so player stays smoothly on the playable plaza
	_add_static_collider(Vector3(0.0, 1.2, -8.8), Vector3(23.0, 2.4, 1.6))
	_add_static_collider(Vector3(0.0, 1.2, 11.2), Vector3(23.0, 2.4, 1.4))
	_add_static_collider(Vector3(-11.4, 1.2, 1.0), Vector3(1.4, 2.4, 21.0))
	_add_static_collider(Vector3(11.4, 1.2, 1.0), Vector3(1.4, 2.4, 21.0))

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

	# Surrounding Indian bazaar shophouses with balconies & warm terracotta awnings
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
			_add_static_collider(Vector3(0.0, 1.0, -3.2), Vector3(4.8, 2.0, 1.6))
			_place_glb("res://assets/models/zones/tapri/brass_samovar_kettle.glb", Vector3(-2.6, 0.55, -2.8), 1.25, 15.0)
			_add_static_collider(Vector3(-2.6, 1.0, -2.8), Vector3(1.5, 2.0, 1.5))
			_place_glb("res://assets/models/zones/tapri/clay_kulhad_stack.glb", Vector3(-0.6, 0.0, -2.5), 0.95, 0.0)
			_place_glb("res://assets/models/zones/tapri/snack_jar.glb", Vector3(1.5, 0.0, -2.5), 0.95, -10.0)
			_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-3.6, 0.0, 0.6), 0.75, 10.0)
			_add_static_collider(Vector3(-3.6, 0.8, 0.6), Vector3(0.9, 1.6, 0.9))
			_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-2.2, 0.0, 1.4), 0.75, -20.0)
			_add_static_collider(Vector3(-2.2, 0.8, 1.4), Vector3(0.9, 1.6, 0.9))
			_add_sign_label("CHAI TAPRI", Vector3(0.0, 3.25, -2.1), 52, Color(1.0, 0.92, 0.45))
			_add_sign_label("CHAI ₹10", Vector3(-2.4, 0.75, -0.5), 40, Color(1.0, 1.0, 1.0))
		"zone_02_kirana_store":
			_place_glb("res://assets/models/zones/kirana/kirana_counter.glb", Vector3(0.0, 0.0, -2.6), 1.5, 0.0)
			_add_static_collider(Vector3(0.0, 1.0, -2.6), Vector3(4.6, 2.0, 1.6))
			_place_glb("res://assets/models/zones/kirana/spice_shelf.glb", Vector3(-3.2, 0.0, -4.4), 2.8, 0.0)
			_add_static_collider(Vector3(-3.2, 1.0, -4.4), Vector3(2.2, 2.0, 1.3))
			_place_glb("res://assets/models/zones/kirana/rice_dal_sacks.glb", Vector3(3.2, 0.0, -3.8), 1.4, -20.0)
			_add_static_collider(Vector3(3.2, 1.0, -3.8), Vector3(1.8, 2.0, 1.5))
			_place_glb("res://assets/models/zones/kirana/brass_scale.glb", Vector3(0.5, 0.95, -2.5), 0.65, 0.0)
			_place_glb("res://assets/models/zones/kirana/delivery_scooter.glb", Vector3(6.2, 0.0, 4.2), 1.5, -35.0)
			_add_static_collider(Vector3(6.2, 1.0, 4.2), Vector3(1.6, 2.0, 2.2))
			_add_sign_label("SHARMA KIRANA", Vector3(0.0, 3.35, -2.1), 48, Color(1.0, 0.94, 0.55))
		"zone_03_surat_textile":
			_place_glb("res://assets/models/zones/surat/textile_arch.glb", Vector3(0.0, 0.0, -5.2), 4.8, 0.0)
			_add_static_collider(Vector3(0.0, 1.0, -5.2), Vector3(5.6, 2.0, 1.7))
			_place_glb("res://assets/models/zones/surat/jacquard_loom.glb", Vector3(-3.2, 0.0, -2.2), 2.1, 12.0)
			_add_static_collider(Vector3(-3.2, 1.0, -2.2), Vector3(2.5, 2.0, 1.9))
			_place_glb("res://assets/models/zones/surat/silk_rolls.glb", Vector3(3.2, 0.0, -2.4), 2.2, -18.0)
			_add_static_collider(Vector3(3.2, 1.0, -2.4), Vector3(2.1, 2.0, 1.7))
			_place_glb("res://assets/models/zones/surat/shipping_crate.glb", Vector3(-5.0, 0.0, 2.2), 1.5, 15.0)
			_add_static_collider(Vector3(-5.0, 1.0, 2.2), Vector3(1.7, 2.0, 1.7))
			_add_sign_label("SURAT SILK & TEXTILE HUB", Vector3(0.0, 4.0, -4.4), 46, Color(1.0, 0.9, 0.45))
		"zone_04_bengaluru_tech":
			_place_glb("res://assets/models/zones/bengaluru/tech_tower_facade.glb", Vector3(0.0, 0.0, -6.0), 6.2, 0.0)
			_add_static_collider(Vector3(0.0, 1.0, -6.0), Vector3(6.6, 2.0, 2.1))
			_place_glb("res://assets/models/zones/bengaluru/server_rack.glb", Vector3(-3.6, 0.0, -2.6), 2.4, 15.0)
			_add_static_collider(Vector3(-3.6, 1.0, -2.6), Vector3(2.1, 2.0, 1.7))
			_place_glb("res://assets/models/zones/bengaluru/coffee_kiosk.glb", Vector3(3.5, 0.0, -2.5), 2.2, -15.0)
			_add_static_collider(Vector3(3.5, 1.0, -2.5), Vector3(2.1, 2.0, 1.7))
			_place_glb("res://assets/models/zones/bengaluru/helipad_ring.glb", Vector3(7.2, 0.02, 4.8), 0.35, 0.0)
			# Parked Executive EV SUV in Bengaluru campus bay
			_place_glb("res://assets/models/vehicles/garage_04_executive_suv.glb", Vector3(-7.0, 0.0, -4.2), 1.9, 25.0)
			_add_static_collider(Vector3(-7.0, 1.0, -4.2), Vector3(2.3, 2.0, 3.2))
			_add_sign_label("BENGALURU TECH PARK", Vector3(0.0, 4.5, -4.8), 46, Color(0.55, 0.96, 1.0))
		"zone_05_dalal_street_ipo":
			_place_glb("res://assets/models/zones/ipo/ipo_rotunda.glb", Vector3(0.0, 0.0, -6.2), 5.6, 0.0)
			_add_static_collider(Vector3(0.0, 1.0, -6.2), Vector3(6.2, 2.0, 2.1))
			_place_glb("res://assets/models/zones/ipo/led_ticker.glb", Vector3(0.0, 3.65, -3.72), 1.2, 0.0)
			_place_glb("res://assets/models/zones/ipo/ipo_bell.glb", Vector3(0.0, 0.35, -1.6), 2.4, 0.0)
			_add_static_collider(Vector3(0.0, 1.0, -1.6), Vector3(2.0, 2.0, 2.0))
			_place_glb("res://assets/models/zones/ipo/bull_statue.glb", Vector3(-4.5, 0.0, 2.4), 1.9, 35.0)
			_add_static_collider(Vector3(-4.5, 1.0, 2.4), Vector3(2.3, 2.0, 2.1))

	# Diwali festival overlay (hidden until Festival Surge event)
	_diwali_node = _place_glb("res://assets/models/props/festival_diwali_kit.glb", Vector3(0.0, 0.0, -1.0), 3.0, 0.0)
	_diwali_node.visible = false

	# Investor Van (hidden until Investor Van event)
	_investor_van_node = _place_glb("res://assets/models/props/investor_van.glb", Vector3(6.8, 0.0, 9.2), 2.4, -90.0)
	_investor_van_node.visible = false

func _build_stage_architecture() -> void:
	match zone_id:
		"zone_01_chai_tapri":
			# Brick hearth pedestal + glowing charcoal ember under samovar kettle
			_add_box_mesh(Vector3(-2.6, 0.28, -2.8), Vector3(1.5, 0.56, 1.5), Color(0.55, 0.24, 0.14), 0.88)
			_add_box_mesh(Vector3(-2.6, 0.58, -2.8), Vector3(0.85, 0.08, 0.85), Color(0.98, 0.44, 0.08), 0.6, Color(1.0, 0.48, 0.10), 1.2)
			var fire := OmniLight3D.new()
			fire.light_color = Color(1.0, 0.58, 0.18)
			fire.light_energy = 1.6
			fire.omni_range = 4.2
			fire.position = Vector3(-2.6, 0.95, -2.6)
			add_child(fire)
			# Timber counter base, colorful biscuit jars, chalkboard stand, and marigold toran along canopy fascia
			_add_box_mesh(Vector3(0.3, 0.46, -2.5), Vector3(3.4, 0.92, 1.1), Color(0.46, 0.24, 0.11), 0.78)
			_add_box_mesh(Vector3(-0.35, 1.08, -2.35), Vector3(0.24, 0.34, 0.24), Color(0.86, 0.16, 0.16), 0.45)
			_add_box_mesh(Vector3(0.0, 1.06, -2.35), Vector3(0.24, 0.30, 0.24), Color(0.96, 0.72, 0.12), 0.45)
			_add_box_mesh(Vector3(0.95, 1.07, -2.35), Vector3(0.24, 0.32, 0.24), Color(0.10, 0.62, 0.30), 0.45)
			_add_box_mesh(Vector3(-3.4, 0.48, -1.2), Vector3(0.70, 0.95, 0.12), Color(0.10, 0.16, 0.13), 0.85)
			_add_box_mesh(Vector3(2.8, 0.24, -1.9), Vector3(0.55, 0.48, 0.55), Color(0.72, 0.35, 0.18), 0.82)
			for mi in range(-4, 5):
				var mcol := Color(0.98, 0.56, 0.08) if (absi(mi) % 2 == 0) else Color(0.99, 0.82, 0.14)
				_add_box_mesh(Vector3(mi * 0.48, 2.55, -2.05), Vector3(0.26, 0.22, 0.18), mcol, 0.7)
		"zone_02_kirana_store":
			# Open cutaway turquoise & cream Kirana walls + stocked 3-tier masala shelves + snack sachet strips + cooler
			_add_box_mesh(Vector3(0.0, 1.6, -5.6), Vector3(9.4, 3.2, 0.35), Color(0.96, 0.91, 0.79), 0.85)
			_add_box_mesh(Vector3(-4.55, 1.6, -3.5), Vector3(0.35, 3.2, 4.2), Color(0.08, 0.56, 0.62), 0.80)
			_add_box_mesh(Vector3(4.55, 1.6, -3.5), Vector3(0.35, 3.2, 4.2), Color(0.08, 0.56, 0.62), 0.80)
			_add_static_collider(Vector3(-4.55, 1.0, -3.5), Vector3(0.6, 2.0, 4.2))
			_add_static_collider(Vector3(4.55, 1.0, -3.5), Vector3(0.6, 2.0, 4.2))
			for sy in [0.85, 1.55, 2.25]:
				_add_box_mesh(Vector3(0.0, sy, -5.2), Vector3(5.6, 0.10, 0.55), Color(0.48, 0.25, 0.12), 0.8)
				for ji in range(-3, 4):
					var jcol := Color(0.92, 0.24, 0.16) if ((ji + 10) % 3 == 0) else (Color(0.96, 0.76, 0.12) if ((ji + 10) % 3 == 1) else Color(0.10, 0.64, 0.34))
					_add_box_mesh(Vector3(ji * 0.74, sy + 0.24, -5.2), Vector3(0.36, 0.38, 0.30), jcol, 0.5)
			for idx in range(8):
				var col := Color(0.06, 0.52, 0.60) if (idx % 2 == 0) else Color(0.98, 0.92, 0.80)
				var slat := _add_box_mesh(Vector3(-3.15 + idx * 0.9, 3.25, -1.8), Vector3(0.88, 0.12, 2.0), col, 0.7)
				slat.rotation_degrees.x = 14.0
			for px in [-4.35, 4.35]:
				for pi in range(4):
					var pcol := Color(0.98, 0.36, 0.12) if (pi % 2 == 0) else Color(0.99, 0.84, 0.14)
					_add_box_mesh(Vector3(px, 2.25 - pi * 0.36, -1.5), Vector3(0.28, 0.28, 0.12), pcol, 0.65)
			var cooler := _add_box_mesh(Vector3(4.0, 1.05, -2.6), Vector3(0.9, 2.1, 0.9), Color(0.55, 0.90, 0.98), 0.25, Color(0.2, 0.75, 0.95), 0.45)
			cooler.name = "LassiCooler"
		"zone_03_surat_textile":
			# Sandstone colonnade pillars + header architrave + spinning flywheel + Banarasi silk + emerald banker's lamp
			for px in [-5.2, -2.6, 2.6, 5.2]:
				_add_box_mesh(Vector3(px, 2.1, -5.8), Vector3(0.65, 4.2, 0.65), Color(0.87, 0.68, 0.46), 0.82)
			_add_box_mesh(Vector3(0.0, 4.15, -5.8), Vector3(11.2, 0.55, 0.75), Color(0.84, 0.58, 0.36), 0.80)
			_add_box_mesh(Vector3(-3.2, 1.05, -2.2), Vector3(1.3, 0.08, 1.5), Color(0.78, 0.10, 0.44), 0.65)
			var loom_wheel := Node3D.new()
			loom_wheel.position = Vector3(-3.2, 1.35, -1.25)
			add_child(loom_wheel)
			var rim := MeshInstance3D.new()
			var cmesh := CylinderMesh.new()
			cmesh.top_radius = 0.52
			cmesh.bottom_radius = 0.52
			cmesh.height = 0.14
			rim.mesh = cmesh
			rim.rotation_degrees.x = 90.0
			var rmat := StandardMaterial3D.new()
			rmat.albedo_color = Color(0.92, 0.68, 0.18)
			rmat.metallic = 0.65
			rmat.roughness = 0.35
			rim.material_override = rmat
			loom_wheel.add_child(rim)
			var spoke := _add_box_mesh(Vector3.ZERO, Vector3(0.98, 0.1, 0.18), Color(0.52, 0.24, 0.08), 0.7)
			spoke.reparent(loom_wheel)
			_spin_nodes.append(loom_wheel)
			for idx in range(2):
				var bx := -3.8 if idx == 0 else 3.8
				var bcol := Color(0.86, 0.18, 0.36) if idx == 0 else Color(0.95, 0.58, 0.08)
				_add_box_mesh(Vector3(bx, 2.6, -5.45), Vector3(1.1, 2.6, 0.08), bcol, 0.75)
			# Emerald banker's lamp & folded silk rolls on wholesale desk
			_add_box_mesh(Vector3(0.8, 0.96, -1.2), Vector3(0.28, 0.26, 0.22), Color(0.08, 0.72, 0.38), 0.35, Color(0.10, 0.75, 0.35), 0.75)
			_add_box_mesh(Vector3(1.6, 0.92, -1.2), Vector3(0.48, 0.18, 0.34), Color(0.96, 0.76, 0.16), 0.55)
		"zone_04_bengaluru_tech":
			# 3-story cutaway cyan-tinted glass atrium + mullions + rooftop solar + painted helipad + EV charger + LEDs
			var glass := _add_box_mesh(Vector3(0.0, 2.4, -6.6), Vector3(11.6, 4.8, 0.28), Color(0.24, 0.72, 0.92), 0.15, Color(0.10, 0.52, 0.85), 0.35)
			var gmat := glass.material_override as StandardMaterial3D
			if gmat:
				gmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
				gmat.albedo_color.a = 0.68
			_add_box_mesh(Vector3(0.0, 2.1, -5.7), Vector3(11.4, 0.22, 1.8), Color(0.84, 0.90, 0.95), 0.4)
			_add_box_mesh(Vector3(0.0, 3.85, -5.6), Vector3(11.4, 0.22, 1.6), Color(0.08, 0.74, 0.92), 0.3)
			for mx in [-4.5, -1.5, 1.5, 4.5]:
				_add_box_mesh(Vector3(mx, 2.4, -6.3), Vector3(0.18, 4.8, 0.32), Color(0.58, 0.74, 0.86), 0.45)
			for si in range(-2, 1):
				_add_box_mesh(Vector3(si * 1.9 - 1.2, 4.9, -5.8), Vector3(1.5, 0.10, 0.95), Color(0.08, 0.22, 0.46), 0.25)
			# EV charger pillar beside SUV bay
			_add_box_mesh(Vector3(-5.5, 0.72, -3.5), Vector3(0.32, 1.45, 0.32), Color(0.12, 0.78, 0.44), 0.35, Color(0.15, 0.85, 0.45), 0.5)
			for row in range(4):
				var lmat := StandardMaterial3D.new()
				var c := Color(0.15, 0.95, 0.55) if (row % 2 == 0) else Color(0.18, 0.82, 1.0)
				lmat.albedo_color = c
				lmat.emission_enabled = true
				lmat.emission = c
				lmat.emission_energy_multiplier = 1.4
				var strip := MeshInstance3D.new()
				var b := BoxMesh.new()
				b.size = Vector3(1.15, 0.10, 0.12)
				strip.mesh = b
				strip.position = Vector3(-3.6, 0.65 + row * 0.45, -1.72)
				strip.material_override = lmat
				add_child(strip)
				_led_mats.append(lmat)
		"zone_05_dalal_street_ipo":
			# Sandstone colonnade pillars + gold capitals + cyan heritage windows
			for wx in [-4.5, -1.6, 1.6, 4.5]:
				_add_box_mesh(Vector3(wx, 2.35, -7.2), Vector3(1.05, 1.85, 0.14), Color(0.20, 0.68, 0.88), 0.3, Color(0.12, 0.52, 0.74), 0.4)
			for px in [-6.0, -3.2, 3.2, 6.0]:
				_add_box_mesh(Vector3(px, 2.4, -6.8), Vector3(0.75, 4.8, 0.75), Color(0.88, 0.74, 0.54), 0.80)
				_add_box_mesh(Vector3(px, 4.88, -6.8), Vector3(0.95, 0.24, 0.95), Color(0.94, 0.74, 0.18), 0.35)
			# Narrow Crimson Velvet Red Carpet leading up center aisle + velvet drape bars
			_add_box_mesh(Vector3(0.0, 0.025, 2.4), Vector3(1.85, 0.03, 9.2), Color(0.68, 0.08, 0.12), 0.85)
			var stanchion_z := [-1.0, 1.4, 3.8, 6.2]
			for sz in stanchion_z:
				for sx in [-1.05, 1.05]:
					_add_box_mesh(Vector3(sx, 0.42, sz), Vector3(0.12, 0.84, 0.12), Color(0.95, 0.76, 0.18), 0.30, Color(0.9, 0.7, 0.15), 0.2)
			for si in range(stanchion_z.size() - 1):
				var mid_z: float = (stanchion_z[si] + stanchion_z[si + 1]) * 0.5
				var span: float = stanchion_z[si + 1] - stanchion_z[si]
				for sx in [-1.05, 1.05]:
					_add_box_mesh(Vector3(sx, 0.68, mid_z), Vector3(0.08, 0.08, span), Color(0.76, 0.08, 0.16), 0.7)
			# Crimson-trimmed IPO Bell Dais & Heritage street lamps
			_add_box_mesh(Vector3(0.0, 0.175, -1.6), Vector3(2.2, 0.35, 1.6), Color(0.86, 0.79, 0.68), 0.75)
			_add_box_mesh(Vector3(0.0, 0.36, -1.6), Vector3(1.85, 0.05, 1.25), Color(0.70, 0.08, 0.14), 0.80)
			for lx in [-5.8, 5.8]:
				_add_box_mesh(Vector3(lx, 1.45, 4.1), Vector3(0.18, 2.9, 0.18), Color(0.15, 0.18, 0.22), 0.5)
				_add_box_mesh(Vector3(lx, 3.05, 4.1), Vector3(0.42, 0.42, 0.42), Color(1.0, 0.90, 0.52), 0.3, Color(1.0, 0.85, 0.40), 1.1)
			# Animated Swaying Bronze Bell Pendant above IPO bell dais
			_bell_pivot = Node3D.new()
			_bell_pivot.position = Vector3(0.0, 2.95, -1.6)
			add_child(_bell_pivot)
			var bell_body := MeshInstance3D.new()
			var bcone := CylinderMesh.new()
			bcone.top_radius = 0.18
			bcone.bottom_radius = 0.42
			bcone.height = 0.58
			bell_body.mesh = bcone
			bell_body.position = Vector3(0.0, -0.35, 0.0)
			var gmat := StandardMaterial3D.new()
			gmat.albedo_color = Color(0.96, 0.74, 0.16)
			gmat.metallic = 0.78
			gmat.roughness = 0.25
			gmat.emission_enabled = true
			gmat.emission = Color(0.85, 0.62, 0.10)
			gmat.emission_energy_multiplier = 0.25
			bell_body.material_override = gmat
			_bell_pivot.add_child(bell_body)
			# BSE Obsidian-and-Emerald Scrolling LED Stock Ticker (clear of rotunda dome)
			_add_box_mesh(Vector3(0.0, 4.35, -3.72), Vector3(8.4, 0.85, 0.35), Color(0.05, 0.08, 0.08), 0.45)
			_ticker_lbl = Label3D.new()
			_ticker_lbl.text = TICKER_TEXT.substr(0, 34)
			_ticker_lbl.font_size = 44
			_ticker_lbl.position = Vector3(0.0, 4.35, -3.50)
			_ticker_lbl.modulate = Color(0.25, 1.0, 0.48)
			_ticker_lbl.outline_size = 6
			add_child(_ticker_lbl)

func _add_sign_label(txt: String, pos: Vector3, fsize: int, col: Color) -> void:
	var lbl := Label3D.new()
	lbl.text = txt
	lbl.font_size = fsize
	lbl.position = pos
	lbl.modulate = col
	lbl.outline_size = 8
	add_child(lbl)

func _add_box_mesh(pos: Vector3, size: Vector3, col: Color, rough: float = 0.8, emit: Color = Color.BLACK, emit_energy: float = 0.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = size
	mi.mesh = box
	mi.position = pos
	var mat := StandardMaterial3D.new()
	mat.albedo_color = col
	mat.roughness = rough
	if emit_energy > 0.0:
		mat.emission_enabled = true
		mat.emission = emit
		mat.emission_energy_multiplier = emit_energy
	mi.material_override = mat
	add_child(mi)
	return mi

func _build_steam_puffs() -> void:
	if zone_id != "zone_01_chai_tapri" and zone_id != "zone_02_kirana_store":
		return
	for i in range(5):
		var puff := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.16
		sm.height = 0.32
		puff.mesh = sm
		var pmat := StandardMaterial3D.new()
		pmat.albedo_color = Color(1.0, 0.98, 0.94, 0.65)
		pmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		pmat.roughness = 1.0
		puff.material_override = pmat
		puff.position = Vector3(-2.6, 1.4, -2.7)
		add_child(puff)
		_steam_puffs.append({"node": puff, "mat": pmat, "phase": float(i) * 0.2})

func _animate_stage_effects(delta: float) -> void:
	for s in _spin_nodes:
		if is_instance_valid(s):
			s.rotation.z += delta * 2.4
	for r in _rotor_nodes:
		if is_instance_valid(r):
			r.rotation.y += delta * 14.0
	for i in range(_led_mats.size()):
		var pulse := 0.5 + 0.5 * sin(_anim_time * 4.5 + float(i) * 1.1)
		_led_mats[i].emission_energy_multiplier = 0.6 + pulse * 1.4
	if _bell_pivot and is_instance_valid(_bell_pivot):
		_bell_pivot.rotation.z = sin(_anim_time * 2.8) * 0.22
	if _ticker_lbl and is_instance_valid(_ticker_lbl):
		_ticker_scroll_idx = fmod(_ticker_scroll_idx + delta * 6.5, float(TICKER_TEXT.length() - 34))
		_ticker_lbl.text = TICKER_TEXT.substr(int(_ticker_scroll_idx), 34)
	for i in range(_pad_beacons.size()):
		var b := _pad_beacons[i]
		if is_instance_valid(b):
			b.position.y = 0.85 + sin(_anim_time * 3.0 + float(i)) * 0.14
			b.rotation.y += delta * 1.8
	for sp in _steam_puffs:
		var node: MeshInstance3D = sp["node"]
		var mat: StandardMaterial3D = sp["mat"]
		var p := fmod(_anim_time * 0.55 + float(sp["phase"]), 1.0)
		node.position = Vector3(-2.6 + sin(p * TAU + float(sp["phase"]) * 4.0) * 0.22, 1.35 + p * 1.8, -2.7)
		var sc := 0.55 + p * 1.3
		node.scale = Vector3(sc, sc, sc)
		mat.albedo_color.a = (1.0 - p) * 0.55

func _spawn_burst(origin: Vector3, color: Color, count: int = 8) -> void:
	for i in range(count):
		var mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.095
		sm.height = 0.19
		mi.mesh = sm
		var mat := StandardMaterial3D.new()
		mat.albedo_color = color
		mat.emission_enabled = true
		mat.emission = color
		mat.emission_energy_multiplier = 0.95
		mi.material_override = mat
		mi.position = origin + Vector3(0.0, 0.35, 0.0)
		add_child(mi)
		var angle := (float(i) / float(maxi(1, count))) * TAU + randf_range(-0.3, 0.3)
		var spd := randf_range(1.8, 3.8)
		var vel := Vector3(cos(angle) * spd, randf_range(3.2, 5.4), sin(angle) * spd)
		_burst_fx.append({"node": mi, "vel": vel, "life": 0.68, "max_life": 0.68})

func _spawn_shockwave(origin: Vector3, color: Color, max_radius: float = 2.6) -> void:
	var mi := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.42
	tm.outer_radius = 0.56
	tm.rings = 24
	tm.ring_segments = 8
	mi.mesh = tm
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(color.r, color.g, color.b, 0.88)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.emission_enabled = true
	mat.emission = color
	mat.emission_energy_multiplier = 1.15
	mi.material_override = mat
	mi.position = Vector3(origin.x, 0.07, origin.z)
	mi.scale = Vector3(0.35, 0.35, 0.35)
	add_child(mi)
	_shockwave_fx.append({"node": mi, "mat": mat, "life": 0.52, "max_life": 0.52, "max_radius": max_radius})

func _spawn_arc_fx(from_pos: Vector3, to_pos: Vector3, color: Color, is_coin: bool = true, count: int = 1) -> void:
	for i in range(count):
		var mi := MeshInstance3D.new()
		if is_coin:
			var cm := CylinderMesh.new()
			cm.top_radius = 0.16
			cm.bottom_radius = 0.16
			cm.height = 0.06
			mi.mesh = cm
		else:
			var sm := SphereMesh.new()
			sm.radius = 0.15
			sm.height = 0.30
			mi.mesh = sm
		var mat := StandardMaterial3D.new()
		mat.albedo_color = color
		mat.metallic = 0.65 if is_coin else 0.15
		mat.roughness = 0.25 if is_coin else 0.5
		mat.emission_enabled = true
		mat.emission = color
		mat.emission_energy_multiplier = 0.7
		mi.material_override = mat
		var jitter := Vector3(randf_range(-0.18, 0.18), 0.0, randf_range(-0.18, 0.18)) if count > 1 else Vector3.ZERO
		mi.position = from_pos + jitter
		add_child(mi)
		_arc_fx.append({
			"node": mi,
			"from": from_pos + jitter,
			"to": to_pos,
			"t": -float(i) * 0.035,
			"dur": 0.36 if is_coin else 0.30,
			"arc_h": (1.55 + randf_range(0.0, 0.5)) if is_coin else 1.25,
			"is_coin": is_coin,
		})

func _spawn_unlock_beam(origin: Vector3, color: Color) -> void:
	var mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.18
	cm.bottom_radius = 0.68
	cm.height = 4.6
	mi.mesh = cm
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(color.r, color.g, color.b, 0.55)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.emission_enabled = true
	mat.emission = color
	mat.emission_energy_multiplier = 1.4
	mi.material_override = mat
	mi.position = Vector3(origin.x, 2.3, origin.z)
	add_child(mi)
	_beam_fx.append({"node": mi, "mat": mat, "life": 0.78, "max_life": 0.78})

func _pop_in_node(node: Node3D) -> void:
	if node == null or not is_instance_valid(node):
		return
	node.scale = Vector3(0.06, 0.06, 0.06)
	var tw := node.create_tween()
	tw.tween_property(node, "scale", Vector3(1.18, 1.18, 1.18), 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(node, "scale", Vector3.ONE, 0.14)

func _build_ambient_motes() -> void:
	for i in range(20):
		var mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.042
		sm.height = 0.084
		mi.mesh = sm
		var mat := StandardMaterial3D.new()
		var warm := Color(0.99, 0.88, 0.52) if (i % 2 == 0) else Color(1.0, 0.96, 0.80)
		mat.albedo_color = warm
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.emission_enabled = true
		mat.emission = warm
		mat.emission_energy_multiplier = 1.0
		mi.material_override = mat
		var base_pos := Vector3(randf_range(-8.5, 8.5), randf_range(0.6, 3.6), randf_range(-6.0, 7.0))
		mi.position = base_pos
		add_child(mi)
		_ambient_motes.append({"node": mi, "mat": mat, "base": base_pos, "phase": randf_range(0.0, TAU), "idx": i})

func _animate_ambient_motes(_delta: float) -> void:
	for m in _ambient_motes:
		var node: MeshInstance3D = m["node"]
		var mat: StandardMaterial3D = m["mat"]
		var base: Vector3 = m["base"]
		var phase := float(m["phase"])
		var t := _anim_time * 0.85 + phase
		node.position = base + Vector3(sin(t) * 0.35, sin(t * 1.4 + phase) * 0.28, cos(t * 0.9) * 0.35)
		if _festival_active:
			var fcol := Color(1.0, 0.58, 0.12) if (int(m["idx"]) % 2 == 0) else Color(0.96, 0.24, 0.56)
			mat.albedo_color = fcol
			mat.emission = fcol
			mat.emission_energy_multiplier = 1.5
		else:
			var wcol := Color(0.99, 0.88, 0.52) if (int(m["idx"]) % 2 == 0) else Color(1.0, 0.96, 0.80)
			mat.albedo_color = wcol
			mat.emission = wcol
			mat.emission_energy_multiplier = 0.9
		mat.albedo_color.a = 0.48 + 0.36 * sin(t * 2.0)

func _build_street_traffic() -> void:
	var auto := ModelLoader.instantiate_glb("res://assets/models/vehicles/garage_02_auto_rickshaw.glb", 1.75, 90.0)
	auto.position = Vector3(-13.5, 0.04, 9.6)
	add_child(auto)
	_traffic_nodes.append({"node": auto, "dir": 1.0, "speed": 4.4, "z": 9.6, "phase": 0.0})

	var scooter := ModelLoader.instantiate_glb("res://assets/models/zones/kirana/delivery_scooter.glb", 1.35, -90.0)
	scooter.position = Vector3(13.5, 0.04, 10.8)
	add_child(scooter)
	_traffic_nodes.append({"node": scooter, "dir": -1.0, "speed": 5.3, "z": 10.8, "phase": 1.7})

func _animate_street_traffic(delta: float) -> void:
	for tr in _traffic_nodes:
		var node: Node3D = tr["node"]
		var d := float(tr["dir"])
		node.position.x += d * float(tr["speed"]) * delta
		node.position.y = 0.04 + absf(sin(_anim_time * 14.0 + float(tr["phase"]))) * 0.028
		if d > 0.0 and node.position.x > 14.5:
			node.position.x = -14.5
		elif d < 0.0 and node.position.x < -14.5:
			node.position.x = 14.5

func _animate_staff_rigs() -> void:
	for sr in _staff_rigs:
		var mode: String = str(sr.get("mode", "serve"))
		ModelLoader.apply_procedural_rig(sr["rig"], mode, _anim_time + float(sr.get("phase", 0.0)), false, 0.0)

func _emit_player_step_dust(delta: float) -> void:
	var spd := Vector2(_player.velocity.x, _player.velocity.z).length()
	if spd < 1.2:
		_step_dust_timer = 0.0
		return
	var sprinting := Input.is_action_pressed("boost_dash")
	_step_dust_timer -= delta * (1.8 if sprinting else 1.0)
	if _step_dust_timer <= 0.0:
		_step_dust_timer = 0.14
		var dust_col := Color(0.24, 0.94, 0.98) if sprinting else Color(0.92, 0.80, 0.62)
		var mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.08
		sm.height = 0.16
		mi.mesh = sm
		var mat := StandardMaterial3D.new()
		mat.albedo_color = dust_col
		mat.emission_enabled = sprinting
		mat.emission = dust_col
		mat.emission_energy_multiplier = 0.85 if sprinting else 0.0
		mi.material_override = mat
		mi.position = _player.global_position + Vector3(randf_range(-0.18, 0.18), 0.10, randf_range(-0.18, 0.18))
		add_child(mi)
		_burst_fx.append({"node": mi, "vel": Vector3(randf_range(-0.4, 0.4), 0.9, randf_range(-0.4, 0.4)), "life": 0.34, "max_life": 0.34})

func _animate_bursts(delta: float) -> void:
	var i := _burst_fx.size() - 1
	while i >= 0:
		var fx: Dictionary = _burst_fx[i]
		var next_life := float(fx["life"]) - delta
		fx["life"] = next_life
		if next_life <= 0.0:
			(fx["node"] as Node3D).queue_free()
			_burst_fx.remove_at(i)
		else:
			var vel: Vector3 = fx["vel"]
			vel.y -= 11.5 * delta
			fx["vel"] = vel
			var n: Node3D = fx["node"]
			n.position += vel * delta
			var s := clampf(next_life / maxf(0.01, float(fx.get("max_life", 0.72))), 0.05, 1.0)
			n.scale = Vector3(s, s, s)
		i -= 1

func _animate_shockwaves(delta: float) -> void:
	var i := _shockwave_fx.size() - 1
	while i >= 0:
		var sw: Dictionary = _shockwave_fx[i]
		var next_life := float(sw["life"]) - delta
		sw["life"] = next_life
		if next_life <= 0.0:
			(sw["node"] as Node3D).queue_free()
			_shockwave_fx.remove_at(i)
		else:
			var p := 1.0 - next_life / float(sw["max_life"])
			var sc := lerpf(0.35, float(sw["max_radius"]), 1.0 - pow(1.0 - p, 2.0))
			var n: Node3D = sw["node"]
			n.scale = Vector3(sc, sc, sc)
			(sw["mat"] as StandardMaterial3D).albedo_color.a = (1.0 - p) * 0.85
		i -= 1

func _animate_arcs(delta: float) -> void:
	var i := _arc_fx.size() - 1
	while i >= 0:
		var arc: Dictionary = _arc_fx[i]
		var t := float(arc["t"]) + delta
		arc["t"] = t
		if t < 0.0:
			i -= 1
			continue
		var dur := float(arc["dur"])
		var p := t / dur
		var n: Node3D = arc["node"]
		if p >= 1.0:
			n.queue_free()
			_arc_fx.remove_at(i)
		else:
			var from_pos: Vector3 = arc["from"]
			var to_pos: Vector3 = arc["to"]
			var pos := from_pos.lerp(to_pos, p)
			pos.y += sin(p * PI) * float(arc["arc_h"])
			n.position = pos
			if bool(arc["is_coin"]):
				n.rotation.y += delta * 14.0
				n.rotation.x += delta * 6.0
		i -= 1

func _animate_beams(delta: float) -> void:
	var i := _beam_fx.size() - 1
	while i >= 0:
		var bm: Dictionary = _beam_fx[i]
		var next_life := float(bm["life"]) - delta
		bm["life"] = next_life
		if next_life <= 0.0:
			(bm["node"] as Node3D).queue_free()
			_beam_fx.remove_at(i)
		else:
			var p := 1.0 - next_life / float(bm["max_life"])
			var n: Node3D = bm["node"]
			var w := lerpf(1.1, 0.25, p)
			n.scale = Vector3(w, 1.0 + p * 0.65, w)
			(bm["mat"] as StandardMaterial3D).albedo_color.a = (1.0 - p) * 0.58
		i -= 1

func _build_interactive_stations() -> void:
	var item_label := GameManager.get_zone_item_label(zone_id).to_upper()
	_create_floor_ring(BREW_POS, Color(0.96, 0.62, 0.14), "PREP " + item_label)
	_create_floor_ring(SERVE_POS, Color(0.14, 0.78, 0.38), "SERVE")
	_create_floor_ring(CASH_TRAY_POS, Color(0.95, 0.80, 0.15), "CASH")

	# Radial brew progress halo around PREP station
	_brew_ring = MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.84
	tm.outer_radius = 1.12
	tm.rings = 28
	tm.ring_segments = 8
	_brew_ring.mesh = tm
	_brew_ring.position = BREW_POS + Vector3(0.0, 0.07, 0.0)
	_brew_ring.visible = false
	_brew_ring_mat = StandardMaterial3D.new()
	_brew_ring_mat.albedo_color = Color(0.98, 0.76, 0.14, 0.92)
	_brew_ring_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_brew_ring_mat.emission_enabled = true
	_brew_ring_mat.emission = Color(0.98, 0.72, 0.12)
	_brew_ring_mat.emission_energy_multiplier = 1.25
	_brew_ring.material_override = _brew_ring_mat
	add_child(_brew_ring)

func _build_upgrade_pads() -> void:
	var catalog: Array = GameManager.PAD_CATALOG.get(zone_id, [])
	for pd in catalog:
		var pid := str(pd["id"])
		var ptype := str(pd["type"])
		if pid in GameManager.purchased_pads:
			_apply_pad_effect(ptype, false)
			continue
		var pad_node := Node3D.new()
		pad_node.position = pd["pos"]
		add_child(pad_node)

		var is_gate := (ptype == "next_zone" or ptype == "ipo_bell")
		var pad_col := Color(0.96, 0.72, 0.12) if is_gate else Color(0.10, 0.65, 0.30)

		var pad_mat_mesh := MeshInstance3D.new()
		var pbox := BoxMesh.new()
		pbox.size = Vector3(1.65, 0.06, 1.65)
		pad_mat_mesh.mesh = pbox
		pad_mat_mesh.position = Vector3(0.0, 0.03, 0.0)
		var pmat := StandardMaterial3D.new()
		pmat.albedo_color = Color(pad_col.r, pad_col.g, pad_col.b, 0.90)
		pmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		pmat.emission_enabled = true
		pmat.emission = pad_col
		pmat.emission_energy_multiplier = 0.75
		pad_mat_mesh.material_override = pmat
		pad_node.add_child(pad_mat_mesh)

		var glb_ring := ModelLoader.instantiate_glb("res://assets/models/props/floor_upgrade_pad.glb", 0.28, 0.0)
		pad_node.add_child(glb_ring)

		# Rotating floating diamond beacon above pad
		var beacon := MeshInstance3D.new()
		var bmesh := BoxMesh.new()
		bmesh.size = Vector3(0.28, 0.28, 0.28)
		beacon.mesh = bmesh
		beacon.position = Vector3(0.0, 0.85, 0.0)
		beacon.rotation_degrees = Vector3(45.0, 0.0, 45.0)
		var bmat := StandardMaterial3D.new()
		bmat.albedo_color = pad_col
		bmat.emission_enabled = true
		bmat.emission = pad_col
		bmat.emission_energy_multiplier = 1.15
		beacon.material_override = bmat
		pad_node.add_child(beacon)
		_pad_beacons.append(beacon)

		var already_paid := clampf(float(GameManager.pad_progress.get(pid, 0.0)), 0.0, float(pd["cost"]))
		var lbl := Label3D.new()
		lbl.text = "%s\n%s" % [pd["label"], EconomyManager.format_inr(maxf(0.0, float(pd["cost"]) - already_paid))]
		lbl.font_size = 38
		lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		lbl.position = Vector3(0.0, 1.38, 0.0)
		lbl.modulate = Color(1.0, 0.94, 0.65) if is_gate else Color(0.95, 1.0, 0.85)
		lbl.outline_size = 6
		pad_node.add_child(lbl)

		_pads.append({
			"id": pid,
			"label": str(pd["label"]),
			"type": ptype,
			"pos": pd["pos"],
			"cost": float(pd["cost"]),
			"paid": already_paid,
			"node": pad_node,
			"beacon": beacon,
			"label3d": lbl,
			"done": false,
		})

func _build_garage() -> void:
	_garage_node = Node3D.new()
	_garage_node.position = Vector3(-7.4, 0.0, 6.4)
	add_child(_garage_node)
	_add_static_collider(Vector3(-7.4, 1.0, 6.4), Vector3(2.4, 2.0, 2.2))
	_refresh_garage()

func _refresh_garage() -> void:
	if _garage_node == null:
		return
	for c in _garage_node.get_children():
		c.queue_free()
	_rotor_nodes.clear()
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
	if GameManager.garage_tier == 5:
		var rotor_hub := Node3D.new()
		rotor_hub.position = Vector3(0.0, 2.75, 0.0)
		_garage_node.add_child(rotor_hub)
		var b1 := MeshInstance3D.new()
		var m1 := BoxMesh.new()
		m1.size = Vector3(3.4, 0.05, 0.16)
		b1.mesh = m1
		var rmat := StandardMaterial3D.new()
		rmat.albedo_color = Color(0.18, 0.22, 0.28)
		rmat.metallic = 0.6
		b1.material_override = rmat
		rotor_hub.add_child(b1)
		var b2 := MeshInstance3D.new()
		var m2 := BoxMesh.new()
		m2.size = Vector3(0.16, 0.05, 3.4)
		b2.mesh = m2
		b2.material_override = rmat
		rotor_hub.add_child(b2)
		_rotor_nodes.append(rotor_hub)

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
	root.add_to_group("customers")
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
	var order_word := GameManager.get_zone_item_label(zone_id).to_upper()
	var bubble := Label3D.new()
	bubble.text = ("VIP 5x " + order_word + "!") if is_vip else (order_word + "!")
	bubble.font_size = 34
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.position = Vector3(0.0, 2.25, 0.0)
	bubble.modulate = Color(1.0, 0.85, 0.2) if is_vip else Color(1.0, 0.96, 0.85)
	bubble.outline_size = 6
	root.add_child(bubble)

	var urgent_ring := MeshInstance3D.new()
	var utm := TorusMesh.new()
	utm.inner_radius = 0.50
	utm.outer_radius = 0.64
	utm.rings = 20
	utm.ring_segments = 6
	urgent_ring.mesh = utm
	urgent_ring.position = Vector3(0.0, 0.06, 0.0)
	urgent_ring.visible = false
	var umat := StandardMaterial3D.new()
	umat.albedo_color = Color(0.96, 0.18, 0.18, 0.85)
	umat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	umat.emission_enabled = true
	umat.emission = Color(0.96, 0.18, 0.18)
	umat.emission_energy_multiplier = 1.15
	urgent_ring.material_override = umat
	root.add_child(urgent_ring)

	var rig := ModelLoader.build_procedural_rig(model)
	ModelLoader.play_glb_animation(model, "Idle" if instant_slot else "Walk", true, 0.0)
	add_child(root)
	_pop_in_node(model)
	if is_vip:
		_spawn_shockwave(root.position, Color(1.0, 0.82, 0.18), 3.0)
		_spawn_burst(root.position, Color(1.0, 0.84, 0.22), 10)
	_customers.append({
		"node": root,
		"visual": model,
		"rig": rig,
		"waypoints": waypoints,
		"bubble": bubble,
		"urgent_ring": urgent_ring,
		"slot": slot_idx,
		"state": "waiting" if instant_slot else "walking",
		"is_vip": is_vip,
		"patience": 26.0,
		"celebrate_timer": 0.0,
		"phase": randf_range(0.0, TAU),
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

func _compact_queue() -> void:
	var active: Array[Dictionary] = []
	for c in _customers:
		if c["state"] in ["walking", "waiting"]:
			active.append(c)
	active.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(a["slot"]) < int(b["slot"]))
	for idx in range(active.size()):
		var c := active[idx]
		if int(c["slot"]) != idx:
			c["slot"] = idx
			c["state"] = "walking"
			c["waypoints"] = [QUEUE_SLOTS[idx] as Vector3]

func _update_customers(delta: float) -> void:
	var compacted_needed := false
	var i := _customers.size() - 1
	while i >= 0:
		var c: Dictionary = _customers[i]
		var node: Node3D = c["node"]
		var visual: Node3D = c["visual"]
		var urgent_ring: MeshInstance3D = c["urgent_ring"]
		var wps: Array = c["waypoints"]
		var target: Vector3 = (wps[0] as Vector3) if not wps.is_empty() else ((QUEUE_SLOTS[c["slot"]] as Vector3) if c["state"] == "walking" else Vector3(11.0, 0.0, 8.6))
		if c["state"] in ["walking", "leaving"]:
			urgent_ring.visible = false
			var diff: Vector3 = target - node.position
			diff.y = 0.0
			if diff.length() < 0.25:
				if wps.size() > 1:
					wps.remove_at(0)
				elif c["state"] == "walking":
					wps.clear()
					c["state"] = "waiting"
					visual.rotation = Vector3(0.0, PI, 0.0)
					visual.position.y = 0.0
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
					visual.position.y = absf(sin(_anim_time * 13.0 + float(c["phase"]))) * 0.24
					ModelLoader.play_glb_animation(visual, "Celebrate", true, 0.10, 1.25)
					ModelLoader.apply_procedural_rig(c["rig"], "celebrate", _anim_time + float(c["phase"]), false, 0.0)
				else:
					visual.position.y = absf(sin(_anim_time * 9.5 + float(c["phase"]))) * 0.055
					ModelLoader.play_glb_animation(visual, "Walk", true, 0.14, 1.15)
					ModelLoader.apply_procedural_rig(c["rig"], "walk", _anim_time + float(c["phase"]), false, 0.0)
		elif c["state"] == "waiting":
			visual.position.y = 0.0
			ModelLoader.play_glb_animation(visual, "Idle", true, 0.18)
			ModelLoader.apply_procedural_rig(c["rig"], "idle", _anim_time + float(c["phase"]), false, 0.0)
			var next_patience := float(c["patience"]) - delta
			c["patience"] = next_patience
			if next_patience < 10.0 and next_patience > 0.0:
				urgent_ring.visible = true
				var u := 0.92 + 0.18 * sin(_anim_time * 10.0)
				urgent_ring.scale = Vector3(u, u, u)
			else:
				urgent_ring.visible = false
			if next_patience <= 0.0:
				urgent_ring.visible = false
				c["state"] = "leaving"
				c["waypoints"] = [Vector3(3.0, 0.0, 8.6), Vector3(11.0, 0.0, 8.6)]
				c["bubble"].text = "TOO SLOW!"
				c["bubble"].modulate = Color(1.0, 0.35, 0.3)
				AudioManager.play_sfx("sfx_customer_angry")
				_spawn_burst(node.position, Color(0.95, 0.25, 0.20), 6)
				compacted_needed = true
		i -= 1
	if compacted_needed:
		_compact_queue()

func _update_player_interactions(delta: float) -> void:
	# 1. Brew / Prep stage supply at counter + radial brew progress ring
	if _player.global_position.distance_to(BREW_POS) < 2.2:
		if _player.carried_items.size() < _player.max_carry_capacity:
			_brew_timer += delta * (1.0 + (_boiler_level - 1) * 0.65)
			var frac := clampf(_brew_timer / 0.42, 0.08, 1.0)
			_brew_ring.visible = true
			var rs := 0.55 + frac * 0.52
			_brew_ring.scale = Vector3(rs, rs, rs)
			_brew_ring_mat.emission_energy_multiplier = 0.8 + frac * 1.4
			if _brew_timer >= 0.42:
				_brew_timer = 0.0
				if _player.try_pickup_item("chai"):
					_spawn_burst(BREW_POS, Color(0.98, 0.72, 0.18), 6)
					_spawn_shockwave(BREW_POS, Color(0.98, 0.72, 0.18), 1.8)
					AudioManager.play_sfx("sfx_chai_pour", 0.08, -4.0)
		else:
			_brew_timer = 0.0
			_brew_ring.visible = false
	else:
		_brew_timer = 0.0
		_brew_ring.visible = false

	# 2. Serve queued customers when carrying supply near counter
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
			c["urgent_ring"].visible = false
			c["waypoints"] = [Vector3(3.0, 0.0, 8.6), Vector3(11.0, 0.0, 8.6)]
			c["bubble"].text = "SHUKRIYA!"
			c["bubble"].modulate = Color(0.45, 1.0, 0.55)
			var vip_mult := 5.0 if c["is_vip"] else 1.0
			var boiler_mult := 1.0 + (_boiler_level - 1) * 0.5
			var payout := base_payout * vip_mult * boiler_mult * EconomyManager.get_global_income_multiplier()
			var cust_pos: Vector3 = (c["node"] as Node3D).position
			_spawn_arc_fx((_player.global_position if by_player else Vector3(-1.2, 0.0, -1.6)) + Vector3(0.0, 1.35, 0.0), cust_pos + Vector3(0.0, 1.35, 0.0), Color(0.96, 0.68, 0.24), false, 1)
			_spawn_cash_stack(payout, c["is_vip"])
			_spawn_burst(cust_pos, Color(1.0, 0.88, 0.25) if c["is_vip"] else Color(0.35, 0.96, 0.55), 10 if c["is_vip"] else 6)
			_spawn_shockwave(cust_pos, Color(1.0, 0.85, 0.20) if c["is_vip"] else Color(0.25, 0.95, 0.50), 2.8 if c["is_vip"] else 1.8)
			GameManager.chais_served += 1
			_compact_queue()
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
	_pop_in_node(node)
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
		_spawn_burst(CASH_TRAY_POS, Color(0.98, 0.82, 0.18), 10 if big else 6)
		_spawn_shockwave(CASH_TRAY_POS, Color(0.98, 0.82, 0.18), 2.5 if big else 1.8)
		_spawn_arc_fx(CASH_TRAY_POS + Vector3(0.0, 0.35, 0.0), _player.global_position + Vector3(0.0, 1.35, 0.0), Color(0.98, 0.82, 0.16), true, 8 if big else 5)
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
	var draining_any := false
	for p in _pads:
		if p["done"]:
			continue
		if _player.global_position.distance_to(p["pos"]) < 1.85:
			var remaining := float(p["cost"]) - float(p["paid"])
			var step := minf(remaining, maxf(float(p["cost"]) * 0.9, 180.0) * delta)
			if step > 0.0 and EconomyManager.spend_rupees(step):
				draining_any = true
				var beacon_node: Node3D = p["beacon"]
				if is_instance_valid(beacon_node):
					beacon_node.rotation.y += delta * 6.5
					beacon_node.position.y = 0.98 + sin(_anim_time * 12.0) * 0.14
				var new_paid := float(p["paid"]) + step
				p["paid"] = new_paid
				GameManager.pad_progress[p["id"]] = new_paid
				var rem_after := maxf(0.0, float(p["cost"]) - new_paid)
				var pct := int(round((new_paid / maxf(1.0, float(p["cost"]))) * 100.0))
				p["label3d"].text = "%s\n%s (%d%%)" % [p["label"], EconomyManager.format_inr(rem_after), pct]
				if randf() < 0.25:
					AudioManager.play_sfx("sfx_pad_drain_tick", 0.08, -8.0)
				if new_paid >= float(p["cost"]) - 0.1:
					p["done"] = true
					_pad_beacons.erase(p["beacon"])
					p["node"].queue_free()
					GameManager.pad_progress.erase(p["id"])
					if not (p["id"] in GameManager.purchased_pads):
						GameManager.purchased_pads.append(p["id"])
					GameManager.recompute_passive_income()
					_spawn_burst(p["pos"], Color(0.25, 0.96, 0.55), 14)
					_spawn_shockwave(p["pos"], Color(0.98, 0.80, 0.18), 3.4)
					_spawn_unlock_beam(p["pos"], Color(0.98, 0.82, 0.22))
					_apply_pad_effect(p["type"], true)
					SaveManager.save_game()
					EventBus.pad_purchased.emit(p["id"], zone_id, float(p["cost"]))
					EventBus.camera_shake_requested.emit(0.32)
	if draining_any:
		_drain_coin_timer -= delta
		if _drain_coin_timer <= 0.0:
			_drain_coin_timer = 0.09
			for p in _pads:
				if not p["done"] and _player.global_position.distance_to(p["pos"]) < 1.85:
					_spawn_arc_fx(_player.global_position + Vector3(0.0, 1.35, 0.0), (p["pos"] as Vector3) + Vector3(0.0, 0.25, 0.0), Color(0.98, 0.82, 0.16), true, 1)
					break

func _apply_pad_effect(effect_type: String, play_audio: bool = true) -> void:
	match effect_type:
		"boiler":
			_boiler_level += 1
			if play_audio:
				AudioManager.play_sfx("sfx_pad_unlock_pop")
		"seating":
			_max_queue = 6
			var spawned_props: Array[Node3D] = []
			match zone_id:
				"zone_01_chai_tapri":
					spawned_props.append(_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-4.4, 0.0, 2.2), 0.75, 25.0))
					spawned_props.append(_place_glb("res://assets/models/zones/tapri/plastic_stool.glb", Vector3(-3.0, 0.0, 3.0), 0.75, -15.0))
				"zone_02_kirana_store":
					spawned_props.append(_place_glb("res://assets/models/zones/kirana/rice_dal_sacks.glb", Vector3(-4.4, 0.0, 2.2), 1.3, 18.0))
					spawned_props.append(_place_glb("res://assets/models/zones/kirana/spice_shelf.glb", Vector3(-3.0, 0.0, 3.1), 1.6, -12.0))
				"zone_03_surat_textile":
					spawned_props.append(_place_glb("res://assets/models/zones/surat/silk_rolls.glb", Vector3(-4.4, 0.0, 2.2), 1.5, 20.0))
					spawned_props.append(_place_glb("res://assets/models/zones/surat/silk_rolls.glb", Vector3(-2.9, 0.0, 3.1), 1.5, -20.0))
				"zone_04_bengaluru_tech":
					spawned_props.append(_place_glb("res://assets/models/zones/bengaluru/server_rack.glb", Vector3(-4.4, 0.0, 2.2), 1.9, 10.0))
					spawned_props.append(_place_glb("res://assets/models/zones/bengaluru/coffee_kiosk.glb", Vector3(-2.8, 0.0, 3.1), 1.7, -15.0))
				"zone_05_dalal_street_ipo":
					spawned_props.append(_place_glb("res://assets/models/zones/ipo/bull_statue.glb", Vector3(-4.4, 0.0, 2.2), 1.5, 25.0))
			if play_audio:
				for sp in spawned_props:
					_pop_in_node(sp)
				AudioManager.play_sfx("sfx_pad_unlock_pop")
		"chai_master":
			if not _has_chai_master:
				_has_chai_master = true
				var s := _place_glb("res://assets/models/characters/staff_chai_master.glb", Vector3(-1.2, 0.0, -1.6), 1.72, 0.0)
				ModelLoader.play_glb_animation(s, "Serve", true, 0.0)
				_staff_nodes.append(s)
				_staff_rigs.append({"rig": ModelLoader.build_procedural_rig(s), "mode": "serve", "phase": 0.4})
				if play_audio:
					_pop_in_node(s)
					GameManager.staff_hired_count += 1
					AudioManager.play_sfx("sfx_hire_staff")
		"cashier":
			if not _has_cashier:
				_has_cashier = true
				var s := _place_glb("res://assets/models/characters/staff_cashier.glb", Vector3(3.6, 0.0, -0.6), 1.70, -25.0)
				ModelLoader.play_glb_animation(s, "Serve", true, 0.0)
				_staff_nodes.append(s)
				_staff_rigs.append({"rig": ModelLoader.build_procedural_rig(s), "mode": "serve", "phase": 1.7})
				if play_audio:
					_pop_in_node(s)
					GameManager.staff_hired_count += 1
					AudioManager.play_sfx("sfx_hire_staff")
		"rider":
			if not _has_delivery_rider:
				_has_delivery_rider = true
				var s := _place_glb("res://assets/models/characters/staff_delivery_rider.glb", Vector3(5.2, 0.0, 4.6), 1.70, -35.0)
				ModelLoader.play_glb_animation(s, "Idle", true, 0.0)
				_staff_nodes.append(s)
				_staff_rigs.append({"rig": ModelLoader.build_procedural_rig(s), "mode": "idle", "phase": 2.9})
				if play_audio:
					_pop_in_node(s)
					GameManager.staff_hired_count += 1
					AudioManager.play_sfx("sfx_hire_staff")
		"next_zone":
			if next_zone_id != "":
				if not (next_zone_id in GameManager.unlocked_zones):
					GameManager.unlocked_zones.append(next_zone_id)
				GameManager.active_zone_id = next_zone_id
				SaveManager.save_game()
				EventBus.zone_unlocked.emit(next_zone_id)
		"ipo_bell":
			if play_audio:
				AudioManager.play_sfx("sfx_deal_success")
				_spawn_burst(Vector3(0.0, 1.8, -1.6), Color(1.0, 0.85, 0.2), 20)
				_spawn_shockwave(Vector3(0.0, 0.1, -1.6), Color(1.0, 0.85, 0.2), 4.0)
				_spawn_unlock_beam(Vector3(0.0, 0.0, -1.6), Color(1.0, 0.85, 0.2))
				EconomyManager.execute_ipo_prestige()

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
	lbl.outline_size = 5
	add_child(lbl)

func _on_risk_event_started(event_type: String, _dur: float, _payload: Dictionary) -> void:
	if event_type == "vip_rush":
		_spawn_customer(true)
	elif event_type == "festival_surge" and _diwali_node:
		_festival_active = true
		_diwali_node.visible = true
		_pop_in_node(_diwali_node)
		_spawn_shockwave(_diwali_node.position, Color(1.0, 0.58, 0.12), 3.6)
	elif event_type == "investor_van" and _investor_van_node:
		_investor_van_node.visible = true
		_pop_in_node(_investor_van_node)
		_spawn_shockwave(_investor_van_node.position, Color(0.24, 0.92, 0.55), 3.2)

func _on_risk_event_ended(event_type: String, _success: bool, _reward: float) -> void:
	if event_type == "festival_surge" and _diwali_node:
		_festival_active = false
		_diwali_node.visible = false
	elif event_type == "investor_van" and _investor_van_node:
		_investor_van_node.visible = false
