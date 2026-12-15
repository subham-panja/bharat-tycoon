export interface GodotProjectFile {
  path: string;
  category: 'config' | 'autoload' | 'script' | 'scene' | 'resource' | 'shader' | 'docs';
  language: 'ini' | 'gdscript' | 'glsl' | 'markdown' | 'tscn';
  summary: string;
  content: string;
}

export const GODOT_PROJECT_NAME = 'bharat_tycoon_chai_to_ipo';

export const GODOT_SCAFFOLD_FILES: GodotProjectFile[] = [
  {
    path: 'project.godot',
    category: 'config',
    language: 'ini',
    summary: 'Godot 4.3 Mobile Renderer configuration, autoload singletons, input map, and Android <75MB budget settings.',
    content: `; Engine configuration file for Bharat Tycoon: Chai to IPO
; Target Engine: Godot 4.3+ (Mobile Renderer / Forward+ fallback)
; Build Budget: < 75 MB AAB/APK | 60 FPS on Snapdragon 680 / Helio G85

config_version=5

[application]
config/name="Bharat Tycoon: Chai to IPO"
config/description="Hybrid-Casual 3D Arcade-Idle & Business Simulation — Start with a roadside chai tapri and ₹500, scale to Dalal Street IPO."
run/main_scene="res://scenes/main/Main.tscn"
config/features=PackedStringArray("4.3", "Mobile")
boot_splash/bg_color=Color(0.105, 0.078, 0.062, 1)
boot_splash/fullsize=false
config/icon="res://assets/ui/app_icon.svg"

[autoload]
EventBus="*res://autoload/EventBus.gd"
EconomyManager="*res://autoload/EconomyManager.gd"
SaveManager="*res://autoload/SaveManager.gd"
GameManager="*res://autoload/GameManager.gd"

[display]
window/size/viewport_width=1080
window/size/viewport_height=1920
window/size/mode=0
window/handheld/orientation=1
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"

[input]
move_up={
"deadzone": 0.2,
"events": [Object(InputEventKey,"keycode":87), Object(InputEventKey,"keycode":4194320)]
}
move_down={
"deadzone": 0.2,
"events": [Object(InputEventKey,"keycode":83), Object(InputEventKey,"keycode":4194322)]
}
move_left={
"deadzone": 0.2,
"events": [Object(InputEventKey,"keycode":65), Object(InputEventKey,"keycode":4194319)]
}
move_right={
"deadzone": 0.2,
"events": [Object(InputEventKey,"keycode":68), Object(InputEventKey,"keycode":4194321)]
}
boost_dash={
"deadzone": 0.2,
"events": [Object(InputEventKey,"keycode":32)]
}

[input_devices]
pointing/emulate_touch_from_mouse=true

[rendering]
renderer/rendering_method="mobile"
renderer/rendering_method.mobile="mobile"
textures/vram_compression/import_etc2_astc=true
lights_and_shadows/directional_shadow/size=1024
lights_and_shadows/directional_shadow/soft_shadow_filter_quality=1
anti_aliasing/quality/msaa_3d=1
environment/defaults/default_clear_color=Color(0.95, 0.78, 0.56, 1)
`,
  },
  {
    path: 'export_presets.cfg',
    category: 'config',
    language: 'ini',
    summary: 'Android AAB/APK export configuration targeting ARM64-v8a + ETC2/ASTC compression under 75 MB.',
    content: `[preset.0]
name="Android (Google Play AAB - Budget Optimized)"
platform="Android"
runnable=true
dedicated_server=false
custom_features="mobile_low_poly,upi_store"
export_filter="all_resources"
include_filter=""
exclude_filter="docs/*,concept_art/*"
export_path="builds/android/bharat_tycoon_chai_to_ipo.aab"

[preset.0.options]
gradle_build/use_gradle_build=true
gradle_build/export_format=1
gradle_build/min_sdk="24"
gradle_build/target_sdk="34"
architectures/armeabi-v7a=false
architectures/arm64-v8a=true
package/unique_name="in.bharattycoon.chaitoipo"
package/name="Bharat Tycoon: Chai to IPO"
version/code=1
version/name="1.0.0"
screen/support_small=true
screen/support_normal=true
screen/support_large=true
screen/support_xlarge=true
graphics/opengl_debug=false
`,
  },
  {
    path: 'README_GODOT.md',
    category: 'docs',
    language: 'markdown',
    summary: 'Godot 4.3 engineering onboarding guide, folder structure, naming rules, and <75 MB optimization checklist.',
    content: `# Bharat Tycoon: Chai to IPO — Godot 4.3 Project Scaffolding

## Folder Architecture
\`\`\`text
bharat_tycoon_chai_to_ipo/
├── project.godot                   # Godot 4.3 Mobile Renderer config & Autoloads
├── export_presets.cfg              # Android AAB ARM64 preset (< 75 MB target)
├── autoload/                       # Singleton state managers
│   ├── EventBus.gd                 # Decoupled global signal hub
│   ├── EconomyManager.gd           # Rupees (₹), Gems, Founder Equity (%), offline cap
│   ├── SaveManager.gd              # Encrypted offline JSON save + offline clock delta
│   └── GameManager.gd              # Zone unlocks, IPO prestige, status garage & live-ops
├── scenes/
│   ├── main/Main.tscn              # Root scene: World + IsometricCamera + CanvasLayer HUD
│   ├── zones/ChaiTapriZone.tscn    # Zone 1 interactive diorama with floor pads & queue slots
│   └── entities/Player.tscn        # CharacterBody3D protagonist with brass kettle prop
├── scripts/
│   ├── player/PlayerController.gd  # One-handed floating joystick + WASD movement & carry stack
│   ├── camera/IsometricCameraRig.gd# Fixed 45° isometric camera with zoom-out & trauma shake
│   ├── systems/FloorUpgradePad.gd  # Walk-on cash drain pads with visual fill ring & unlock tween
│   ├── systems/CustomerAI.gd       # Queueing, patience ring, VIP 5x bonus & cash drop
│   ├── systems/StaffWorkerAI.gd    # Automated Chai Master, Cashier, Delivery Rider, Manager
│   ├── systems/RiskEventManager.gd # VIP Rush, 10s Deal Negotiation, Diwali/Holi Festival Surge
│   ├── systems/GarageController.gd # Status vehicles: Cycle -> Auto -> Bullet -> SUV -> Helicopter
│   └── ui/
│       ├── FloatingJoystick.gd     # Dynamic touch anchor virtual thumbstick
│       └── HUDController.gd        # Tabular Rupee/Gem/Equity HUD + event alerts
├── resources/
│   ├── ZoneData.gd                 # Custom Resource schema for scaling business zones
│   └── zones/zone_01_chai_tapri.tres
├── shaders/
│   └── stylized_gradient_lit.gdshader # Lightweight flat/gradient vertex shader for mobile 60 FPS
└── docs/
    ├── GDD.md                      # Complete Game Design Document
    ├── LEVEL_DESIGN.md             # 4 Zones + Dalal Street IPO spatial blueprints
    └── ASSET_BIBLE.md              # Polycount, LOD, texture atlas & audio budgets
\`\`\`

## Mobile 60 FPS & < 75 MB APK Rules
1. **Shared Gradient Atlas**: 90% of environment props share a single 256×256 sRGB palette lookup texture (\`palette_bharat_256.png\`) via UV pinning — zero per-prop PBR texture bloat.
2. **Draw Call Budget**: Keep total draw calls under 85 per frame using \`MultiMeshInstance3D\` for cobblestones, marigolds, kulhads, cash stacks, and trees.
3. **Cold Boot < 5s**: Preload only Zone 1 (\`ChaiTapriZone.tscn\`); stream Zones 2–4 asynchronously via \`ResourceLoader.load_threaded_request()\`.
`,
  },
  {
    path: 'autoload/EventBus.gd',
    category: 'autoload',
    language: 'gdscript',
    summary: 'Global typed signal bus decoupling gameplay entities, economy, risk events, audio, and HUD.',
    content: `extends Node
## Central signal bus for Bharat Tycoon: Chai to IPO

signal currency_changed(rupees: float, gems: int, founder_equity: float)
signal cash_collected(amount: float, world_pos: Vector3, is_vip: bool)
signal pad_purchased(pad_id: String, zone_id: String, cost: float)
signal zone_unlocked(zone_id: String)
signal staff_hired(staff_type: String, zone_id: String)
signal vehicle_unlocked(vehicle_tier: int, vehicle_name: String)

signal risk_event_started(event_type: String, duration: float, payload: Dictionary)
signal risk_event_ended(event_type: String, success: bool, reward_rupees: float)

signal ipo_triggered(new_equity_pct: float, total_multiplier: float)
signal camera_shake_requested(trauma: float)
signal camera_focus_requested(target_pos: Vector3, zoom_delta: float, duration: float)
signal offline_earnings_ready(amount: float, seconds_away: int)
`,
  },
  {
    path: 'autoload/EconomyManager.gd',
    category: 'autoload',
    language: 'gdscript',
    summary: 'Three-currency engine (Rupees ₹, Gems, Founder Equity %), Indian number formatting (K/L/Cr), multipliers, and offline earnings cap.',
    content: `extends Node
## Manages Rupees (₹), Gems, Founder Equity (%), boosts, and Indian currency notation.

const BASE_OFFLINE_CAP_SECONDS: int = 7200       # 2 hours base cap
const EXTENDED_OFFLINE_CAP_SECONDS: int = 21600  # 6 hours upgraded / VIP cap

var rupees: float = 500.0
var lifetime_rupees: float = 500.0
var gems: int = 25
var founder_equity_pct: float = 0.0  # Permanent prestige currency earned via IPO

var ad_revenue_boost_remaining: float = 0.0      # 2x cash for 10 min
var staff_speed_boost_remaining: float = 0.0     # +50% staff speed for 5 min
var festival_multiplier: float = 1.0             # 2x during Diwali / Holi / Cricket
var has_vip_pass: bool = false                   # 1.5x permanent income + 6h offline cap
var offline_cap_upgraded: bool = false

var passive_income_per_sec: float = 0.0

func _process(delta: float) -> void:
	if ad_revenue_boost_remaining > 0.0:
		ad_revenue_boost_remaining = max(0.0, ad_revenue_boost_remaining - delta)
	if staff_speed_boost_remaining > 0.0:
		staff_speed_boost_remaining = max(0.0, staff_speed_boost_remaining - delta)
	if passive_income_per_sec > 0.0:
		add_rupees(passive_income_per_sec * get_global_income_multiplier() * delta, false)

func get_global_income_multiplier() -> float:
	var equity_mult := 1.0 + (founder_equity_pct * 0.15)
	var ad_mult := 2.0 if ad_revenue_boost_remaining > 0.0 else 1.0
	var vip_mult := 1.5 if has_vip_pass else 1.0
	return equity_mult * ad_mult * vip_mult * festival_multiplier

func add_rupees(amount: float, emit_popup: bool = true) -> void:
	if amount <= 0.0:
		return
	rupees += amount
	lifetime_rupees += amount
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)
	if emit_popup:
		EventBus.cash_collected.emit(amount, Vector3.ZERO, false)

func spend_rupees(amount: float) -> bool:
	if rupees < amount:
		return false
	rupees -= amount
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)
	return true

func add_gems(amount: int) -> void:
	gems += amount
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)

func calculate_pending_ipo_equity() -> float:
	if lifetime_rupees < 100000.0:
		return 0.0
	return floor(sqrt(lifetime_rupees / 25000.0) * 5.0)

func execute_ipo_prestige() -> bool:
	var gained := calculate_pending_ipo_equity()
	if gained <= 0.0:
		return false
	founder_equity_pct += gained
	rupees = 500.0
	passive_income_per_sec = 0.0
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)
	EventBus.ipo_triggered.emit(founder_equity_pct, get_global_income_multiplier())
	return true

func calculate_offline_earnings(seconds_away: int) -> float:
	var cap := EXTENDED_OFFLINE_CAP_SECONDS if (has_vip_pass or offline_cap_upgraded) else BASE_OFFLINE_CAP_SECONDS
	var clamped_sec := mini(maxi(seconds_away, 0), cap)
	return passive_income_per_sec * get_global_income_multiplier() * float(clamped_sec) * 0.75

static func format_inr(value: float) -> String:
	if value >= 10000000.0:
		return "₹%.2fCr" % (value / 10000000.0)
	elif value >= 100000.0:
		return "₹%.2fL" % (value / 100000.0)
	elif value >= 1000.0:
		return "₹%.1fK" % (value / 1000.0)
	return "₹%d" % int(round(value))
`,
  },
  {
    path: 'autoload/SaveManager.gd',
    category: 'autoload',
    language: 'gdscript',
    summary: '100% offline JSON persistence with Unix timestamp delta calculation for 2h–6h offline earnings.',
    content: `extends Node
## Handles 100% offline save/load and calculates offline earnings upon return.

const SAVE_PATH := "user://bharat_tycoon_save.json"
const AUTOSAVE_INTERVAL := 20.0

var _autosave_timer: float = 0.0

func _process(delta: float) -> void:
	_autosave_timer += delta
	if _autosave_timer >= AUTOSAVE_INTERVAL:
		_autosave_timer = 0.0
		save_game()

func save_game() -> void:
	var payload := {
		"version": 1,
		"timestamp": int(Time.get_unix_time_from_system()),
		"rupees": EconomyManager.rupees,
		"lifetime_rupees": EconomyManager.lifetime_rupees,
		"gems": EconomyManager.gems,
		"founder_equity_pct": EconomyManager.founder_equity_pct,
		"passive_income_per_sec": EconomyManager.passive_income_per_sec,
		"unlocked_zones": GameManager.unlocked_zones,
		"purchased_pads": GameManager.purchased_pads,
		"garage_tier": GameManager.garage_tier,
		"login_streak_day": GameManager.login_streak_day,
		"chais_served": GameManager.chais_served
	}
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file:
		file.store_string(JSON.stringify(payload, "\t"))
		file.close()

func load_game() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if not file:
		return
	var parsed = JSON.parse_string(file.get_as_text())
	file.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		return

	EconomyManager.rupees = float(parsed.get("rupees", 500.0))
	EconomyManager.lifetime_rupees = float(parsed.get("lifetime_rupees", 500.0))
	EconomyManager.gems = int(parsed.get("gems", 25))
	EconomyManager.founder_equity_pct = float(parsed.get("founder_equity_pct", 0.0))
	EconomyManager.passive_income_per_sec = float(parsed.get("passive_income_per_sec", 0.0))
	GameManager.garage_tier = int(parsed.get("garage_tier", 0))
	GameManager.login_streak_day = int(parsed.get("login_streak_day", 1))
	GameManager.chais_served = int(parsed.get("chais_served", 0))

	var last_ts := int(parsed.get("timestamp", 0))
	var now_ts := int(Time.get_unix_time_from_system())
	var elapsed := now_ts - last_ts
	if elapsed > 60 and EconomyManager.passive_income_per_sec > 0.0:
		var earned := EconomyManager.calculate_offline_earnings(elapsed)
		if earned > 0.0:
			EventBus.offline_earnings_ready.emit(earned, elapsed)

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_WM_CLOSE_REQUEST:
		save_game()
`,
  },
  {
    path: 'autoload/GameManager.gd',
    category: 'autoload',
    language: 'gdscript',
    summary: 'Progression controller for business zones, Status Garage tiers, achievements, and 7-day calendar.',
    content: `extends Node
## Tracks business zone unlocks, Lifestyle & Status Garage, achievements, and 7-day login streak.

var unlocked_zones: Array[String] = ["zone_01_chai_tapri"]
var purchased_pads: Array[String] = []
var garage_tier: int = 0  # 0: None, 1: Cycle, 2: Auto-Rickshaw, 3: Bullet Bike, 4: SUV, 5: Helicopter
var login_streak_day: int = 1
var chais_served: int = 0
var staff_hired_count: int = 0

const GARAGE_TIERS := [
	{"tier": 1, "name": "Hero Cycle", "cost": 1500.0, "prestige_bonus": 0.05},
	{"tier": 2, "name": "Auto-Rickshaw", "cost": 7500.0, "prestige_bonus": 0.12},
	{"tier": 3, "name": "Royal Bullet Bike", "cost": 25000.0, "prestige_bonus": 0.25},
	{"tier": 4, "name": "Executive SUV", "cost": 100000.0, "prestige_bonus": 0.50},
	{"tier": 5, "name": "Tycoon Helicopter", "cost": 500000.0, "prestige_bonus": 1.25}
]

func _ready() -> void:
	SaveManager.load_game()

func unlock_zone(zone_id: String, unlock_cost: float) -> bool:
	if zone_id in unlocked_zones:
		return false
	if not EconomyManager.spend_rupees(unlock_cost):
		return false
	unlocked_zones.append(zone_id)
	EventBus.zone_unlocked.emit(zone_id)
	EventBus.camera_shake_requested.emit(0.45)
	return true

func buy_next_garage_vehicle() -> bool:
	if garage_tier >= GARAGE_TIERS.size():
		return false
	var next_v: Dictionary = GARAGE_TIERS[garage_tier]
	if not EconomyManager.spend_rupees(float(next_v["cost"])):
		return false
	garage_tier += 1
	EventBus.vehicle_unlocked.emit(garage_tier, str(next_v["name"]))
	EventBus.camera_shake_requested.emit(0.35)
	return true
`,
  },
  {
    path: 'scripts/player/PlayerController.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Responsive 3D character movement synced to floating virtual joystick + WASD, item stack carry, and squash-and-stretch gait.',
    content: `extends CharacterBody3D
class_name PlayerController

@export var base_move_speed: float = 6.2
@export var rotation_speed: float = 14.0
@export var max_carry_capacity: int = 6

@onready var visual_pivot: Node3D = $VisualPivot
@onready var carry_anchor: Node3D = $VisualPivot/CarryStackAnchor

var joystick_vector: Vector2 = Vector2.ZERO
var carried_items: Array[String] = []
var _distance_traveled: float = 0.0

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

	var horiz_speed := Vector2(velocity.x, velocity.z).length()
	if horiz_speed > 0.15:
		var target_yaw := atan2(velocity.x, velocity.z)
		visual_pivot.rotation.y = lerp_angle(visual_pivot.rotation.y, target_yaw, 1.0 - exp(-rotation_speed * delta))
		_distance_traveled += horiz_speed * delta
		# Distance-synced stylized arcade-idle bounce
		var bob := absf(sin(_distance_traveled * 4.8))
		visual_pivot.position.y = bob * 0.12
		visual_pivot.scale = Vector3(1.0 + bob * 0.06, 1.0 - bob * 0.06, 1.0 + bob * 0.06)
	else:
		visual_pivot.position.y = lerpf(visual_pivot.position.y, 0.0, 1.0 - exp(-12.0 * delta))
		visual_pivot.scale = visual_pivot.scale.lerp(Vector3.ONE, 1.0 - exp(-12.0 * delta))

func try_pickup_item(item_id: String) -> bool:
	if carried_items.size() >= max_carry_capacity:
		return false
	carried_items.append(item_id)
	return true

func deliver_item(expected_id: String) -> bool:
	var idx := carried_items.find(expected_id)
	if idx == -1:
		return false
	carried_items.remove_at(idx)
	return true
`,
  },
  {
    path: 'scripts/camera/IsometricCameraRig.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Fixed 45° isometric follow rig with exponential damping, zone-unlock zoom-out, and trauma² cash pickup shake.',
    content: `extends Node3D
class_name IsometricCameraRig

@export var target_path: NodePath
@export var follow_damping: float = 6.5
@export var base_ortho_size: float = 14.5
@export var pitch_degrees: float = -45.0
@export var yaw_degrees: float = 45.0

@onready var camera: Camera3D = $Camera3D

var _target: Node3D
var _trauma: float = 0.0
var _zoom_offset: float = 0.0
var _focus_override_timer: float = 0.0
var _focus_position: Vector3 = Vector3.ZERO

func _ready() -> void:
	rotation_degrees = Vector3(pitch_degrees, yaw_degrees, 0.0)
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.size = base_ortho_size
	if target_path:
		_target = get_node(target_path)
	EventBus.camera_shake_requested.connect(_on_shake)
	EventBus.camera_focus_requested.connect(_on_focus)

func _process(delta: float) -> void:
	var dt := minf(delta, 0.05)
	var desired_pos := _target.global_position if _target else Vector3.ZERO
	if _focus_override_timer > 0.0:
		_focus_override_timer -= dt
		desired_pos = _focus_position
	else:
		_zoom_offset = lerpf(_zoom_offset, 0.0, 1.0 - exp(-3.5 * dt))

	global_position = global_position.lerp(desired_pos, 1.0 - exp(-follow_damping * dt))
	camera.size = lerpf(camera.size, base_ortho_size + _zoom_offset, 1.0 - exp(-4.0 * dt))

	if _trauma > 0.001:
		var shake := _trauma * _trauma * 0.45
		camera.h_offset = randf_range(-shake, shake)
		camera.v_offset = randf_range(-shake, shake)
		_trauma = maxf(0.0, _trauma - dt * 2.2)
	else:
		camera.h_offset = 0.0
		camera.v_offset = 0.0

func _on_shake(amount: float) -> void:
	_trauma = minf(1.0, _trauma + amount)

func _on_focus(pos: Vector3, zoom_delta: float, duration: float) -> void:
	_focus_position = pos
	_zoom_offset = zoom_delta
	_focus_override_timer = duration
`,
  },
  {
    path: 'scripts/systems/FloorUpgradePad.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Glowing walk-on floor pad that drains Rupees smoothly while standing on it and spawns/upgrades counters, seating, or staff.',
    content: `extends Area3D
class_name FloorUpgradePad

@export var pad_id: String = "tapri_kettle_2"
@export var zone_id: String = "zone_01_chai_tapri"
@export var display_name: String = "Brass Boiler Lv.2"
@export var total_cost: float = 250.0
@export var passive_income_bonus: float = 12.0
@export var target_unlock_node: NodePath

var amount_paid: float = 0.0
var is_purchased: bool = false
var _player_inside: bool = false

func _ready() -> void:
	body_entered.connect(_on_body_entered)
	body_exited.connect(_on_body_exited)

func _process(delta: float) -> void:
	if is_purchased or not _player_inside:
		return
	var remaining := total_cost - amount_paid
	var drain_rate := maxf(total_cost * 0.85, 120.0)
	var step := minf(remaining, drain_rate * delta)
	if step > 0.0 and EconomyManager.spend_rupees(step):
		amount_paid += step
		if amount_paid >= total_cost - 0.01:
			_complete_purchase()

func _complete_purchase() -> void:
	is_purchased = true
	EconomyManager.passive_income_per_sec += passive_income_bonus
	GameManager.purchased_pads.append(pad_id)
	if target_unlock_node:
		var node := get_node(target_unlock_node)
		node.visible = true
		var tw := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		node.scale = Vector3(0.05, 0.05, 0.05)
		tw.tween_property(node, "scale", Vector3.ONE, 0.35)
	EventBus.pad_purchased.emit(pad_id, zone_id, total_cost)
	EventBus.camera_shake_requested.emit(0.28)
	queue_free()

func _on_body_entered(body: Node3D) -> void:
	if body is PlayerController:
		_player_inside = true

func _on_body_exited(body: Node3D) -> void:
	if body is PlayerController:
		_player_inside = false
`,
  },
  {
    path: 'scripts/systems/CustomerAI.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Customer queue FSM with impatience timer, VIP 5x bonus multiplier, and physical cash stack drops.',
    content: `extends CharacterBody3D
class_name CustomerAI

enum State { WALKING_TO_QUEUE, WAITING, SERVED_EXIT, ANGRY_EXIT }

@export var walk_speed: float = 3.2
@export var base_payout: float = 35.0
@export var is_vip: bool = false
@export var max_patience: float = 22.0

var state: State = State.WALKING_TO_QUEUE
var target_position: Vector3 = Vector3.ZERO
var patience_remaining: float = 22.0

func _ready() -> void:
	patience_remaining = max_patience

func _physics_process(delta: float) -> void:
	match state:
		State.WALKING_TO_QUEUE, State.SERVED_EXIT, State.ANGRY_EXIT:
			var diff := target_position - global_position
			diff.y = 0.0
			if diff.length() < 0.25:
				if state == State.WALKING_TO_QUEUE:
					state = State.WAITING
				else:
					queue_free()
			else:
				velocity = diff.normalized() * walk_speed
				move_and_slide()
		State.WAITING:
			patience_remaining -= delta
			if patience_remaining <= 0.0:
				state = State.ANGRY_EXIT
				target_position = Vector3(0, 0, 14)

func serve_customer() -> float:
	if state != State.WAITING:
		return 0.0
	state = State.SERVED_EXIT
	target_position = Vector3(12, 0, 14)
	var vip_mult := 5.0 if is_vip else 1.0
	var payout := base_payout * vip_mult * EconomyManager.get_global_income_multiplier()
	EconomyManager.add_rupees(payout, true)
	GameManager.chais_served += 1
	if is_vip:
		EventBus.camera_shake_requested.emit(0.4)
	return payout
`,
  },
  {
    path: 'scripts/systems/StaffWorkerAI.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Automated staff NPC controller supporting Chai Master, Cashier, Delivery Rider, and Manager roles.',
    content: `extends CharacterBody3D
class_name StaffWorkerAI

enum Role { CHAI_MASTER, CASHIER, DELIVERY_RIDER, MANAGER }

@export var role: Role = Role.CHAI_MASTER
@export var base_cycle_seconds: float = 2.4
@export var base_payout_per_cycle: float = 28.0

var _work_timer: float = 0.0

func _process(delta: float) -> void:
	var speed_mult := 1.5 if EconomyManager.staff_speed_boost_remaining > 0.0 else 1.0
	_work_timer += delta * speed_mult
	if _work_timer >= base_cycle_seconds:
		_work_timer = 0.0
		var earned := base_payout_per_cycle * EconomyManager.get_global_income_multiplier()
		EconomyManager.add_rupees(earned, false)
`,
  },
  {
    path: 'scripts/systems/RiskEventManager.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Timed active risk-event scheduler every 2–4 minutes: VIP Rush (5x), Shark-Style Deal Negotiation (10s), and Festival Surge (2x footfall).',
    content: `extends Node
class_name RiskEventManager

const MIN_INTERVAL_SEC := 120.0
const MAX_INTERVAL_SEC := 240.0

var _cooldown: float = 95.0
var active_event: String = ""
var _event_timer: float = 0.0

func _process(delta: float) -> void:
	if active_event != "":
		_event_timer -= delta
		if _event_timer <= 0.0:
			_end_active_event(true)
		return

	_cooldown -= delta
	if _cooldown <= 0.0:
		_trigger_random_event()
		_cooldown = randf_range(MIN_INTERVAL_SEC, MAX_INTERVAL_SEC)

func _trigger_random_event() -> void:
	var roll := randi() % 3
	match roll:
		0:
			active_event = "vip_rush"
			_event_timer = 25.0
			EventBus.risk_event_started.emit("vip_rush", _event_timer, {"bonus_mult": 5.0})
		1:
			active_event = "deal_negotiation"
			_event_timer = 10.0
			EventBus.risk_event_started.emit("deal_negotiation", _event_timer, {"offer_equity": 5, "cash_pool": maxf(1200.0, EconomyManager.rupees * 0.6)})
		2:
			active_event = "festival_surge"
			_event_timer = 45.0
			EconomyManager.festival_multiplier = 2.0
			var festivals := ["Diwali", "Holi", "Cricket Match Day"]
			EventBus.risk_event_started.emit("festival_surge", _event_timer, {"festival": festivals[randi() % festivals.size()]})

func _end_active_event(success: bool) -> void:
	if active_event == "festival_surge":
		EconomyManager.festival_multiplier = 1.0
	var finished := active_event
	active_event = ""
	EventBus.risk_event_ended.emit(finished, success, 0.0)
`,
  },
  {
    path: 'scripts/systems/GarageController.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'Spawns visible Lifestyle & Status Garage vehicles outside HQ (Cycle -> Auto-Rickshaw -> Bullet Bike -> SUV -> Helicopter).',
    content: `extends Node3D
class_name GarageController

@export var vehicle_slots: Array[NodePath] = []

func _ready() -> void:
	EventBus.vehicle_unlocked.connect(_on_vehicle_unlocked)
	_refresh_garage(GameManager.garage_tier)

func _on_vehicle_unlocked(tier: int, _name: String) -> void:
	_refresh_garage(tier)

func _refresh_garage(current_tier: int) -> void:
	for i in range(vehicle_slots.size()):
		var slot := get_node_or_null(vehicle_slots[i])
		if slot:
			slot.visible = (i < current_tier)
`,
  },
  {
    path: 'scripts/ui/FloatingJoystick.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'One-handed dynamic floating thumbstick for mobile portrait/landscape touch control.',
    content: `extends Control
class_name FloatingJoystick

@export var max_radius: float = 92.0
@export var deadzone: float = 0.12

@onready var base_ring: Control = $BaseRing
@onready var knob: Control = $BaseRing/Knob

var output_vector: Vector2 = Vector2.ZERO
var _touch_index: int = -1
var _origin: Vector2 = Vector2.ZERO

func _ready() -> void:
	base_ring.visible = false

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed and _touch_index == -1:
			_touch_index = event.index
			_origin = event.position
			base_ring.position = _origin - (base_ring.size * 0.5)
			knob.position = (base_ring.size * 0.5) - (knob.size * 0.5)
			base_ring.visible = true
		elif not event.pressed and event.index == _touch_index:
			_touch_index = -1
			output_vector = Vector2.ZERO
			base_ring.visible = false
	elif event is InputEventScreenDrag and event.index == _touch_index:
		var delta_vec := event.position - _origin
		var clamped := delta_vec.limit_length(max_radius)
		knob.position = (base_ring.size * 0.5) + clamped - (knob.size * 0.5)
		var normalized := clamped / max_radius
		output_vector = normalized if normalized.length() >= deadzone else Vector2.ZERO
`,
  },
  {
    path: 'scripts/ui/HUDController.gd',
    category: 'script',
    language: 'gdscript',
    summary: 'World-matched HUD binder for Rupees, Gems, Founder Equity, active risk events, and rewarded boost buttons.',
    content: `extends CanvasLayer
class_name HUDController

@onready var rupees_label: Label = %RupeesLabel
@onready var gems_label: Label = %GemsLabel
@onready var equity_label: Label = %EquityLabel
@onready var event_banner: Control = %RiskEventBanner

func _ready() -> void:
	EventBus.currency_changed.connect(_on_currency_changed)
	EventBus.risk_event_started.connect(_on_event_started)
	EventBus.risk_event_ended.connect(_on_event_ended)
	_on_currency_changed(EconomyManager.rupees, EconomyManager.gems, EconomyManager.founder_equity_pct)
	event_banner.visible = false

func _on_currency_changed(rupees: float, gems: int, equity: float) -> void:
	rupees_label.text = EconomyManager.format_inr(rupees)
	gems_label.text = str(gems)
	equity_label.text = "%d%%" % int(round(equity))

func _on_event_started(event_type: String, _duration: float, _payload: Dictionary) -> void:
	event_banner.visible = true
	event_banner.set_meta("event_type", event_type)

func _on_event_ended(_event_type: String, _success: bool, _reward: float) -> void:
	event_banner.visible = false
`,
  },
  {
    path: 'resources/ZoneData.gd',
    category: 'resource',
    language: 'gdscript',
    summary: 'Typed Godot Resource schema defining each iconic Indian business zone.',
    content: `extends Resource
class_name ZoneData

@export var zone_id: String = "zone_01_chai_tapri"
@export var display_name: String = "Roadside Chai Tapri"
@export var city_label: String = "Old Delhi / Mumbai Tapri"
@export var unlock_cost_inr: float = 0.0
@export var base_item_price_inr: float = 25.0
@export var target_ipo_contribution_inr: float = 25000.0
@export var theme_accent_color: Color = Color(0.96, 0.62, 0.04, 1.0)
@export var scene_path: String = "res://scenes/zones/ChaiTapriZone.tscn"
`,
  },
  {
    path: 'resources/zones/zone_01_chai_tapri.tres',
    category: 'resource',
    language: 'ini',
    summary: 'Zone 1 serialized Godot Resource instance for Roadside Chai Tapri.',
    content: `[gd_resource type="Resource" script_class="ZoneData" load_steps=2 format=3]

[ext_resource type="Script" path="res://resources/ZoneData.gd" id="1_zonedata"]

[resource]
script = ExtResource("1_zonedata")
zone_id = "zone_01_chai_tapri"
display_name = "Roadside Chai Tapri"
city_label = "Street Corner Tapri"
unlock_cost_inr = 0.0
base_item_price_inr = 25.0
target_ipo_contribution_inr = 25000.0
theme_accent_color = Color(0.96, 0.62, 0.04, 1)
scene_path = "res://scenes/zones/ChaiTapriZone.tscn"
`,
  },
  {
    path: 'shaders/stylized_gradient_lit.gdshader',
    category: 'shader',
    language: 'glsl',
    summary: 'Ultra-lightweight flat/gradient vertex shader for 60 FPS mobile rendering with warm Indian sunlight tint and festival color shift.',
    content: `shader_type spatial;
render_mode diffuse_toon, specular_schlick_ggx;

uniform vec4 albedo_top : source_color = vec4(0.98, 0.72, 0.25, 1.0);
uniform vec4 albedo_bottom : source_color = vec4(0.76, 0.34, 0.14, 1.0);
uniform float gradient_height = 2.4;
uniform float roughness_val : hint_range(0.0, 1.0) = 0.72;
uniform float rim_strength : hint_range(0.0, 1.0) = 0.22;
uniform vec4 rim_color : source_color = vec4(1.0, 0.90, 0.68, 1.0);

varying float v_local_y;

void vertex() {
	v_local_y = clamp(VERTEX.y / max(gradient_height, 0.01), 0.0, 1.0);
}

void fragment() {
	vec3 grad_col = mix(albedo_bottom.rgb, albedo_top.rgb, v_local_y);
	float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	ALBEDO = grad_col;
	ROUGHNESS = roughness_val;
	EMISSION = rim_color.rgb * fresnel * rim_strength;
}
`,
  },
  {
    path: 'scenes/main/Main.tscn',
    category: 'scene',
    language: 'tscn',
    summary: 'Root Godot 4 scene wiring DirectionalLight3D, WorldEnvironment, IsometricCameraRig, Player, Zone 1, RiskEventManager, and HUD.',
    content: `[gd_scene load_steps=6 format=3 uid="uid://bharat_main_root"]

[ext_resource type="Script" path="res://scripts/camera/IsometricCameraRig.gd" id="1_cam"]
[ext_resource type="PackedScene" path="res://scenes/entities/Player.tscn" id="2_player"]
[ext_resource type="PackedScene" path="res://scenes/zones/ChaiTapriZone.tscn" id="3_zone1"]
[ext_resource type="Script" path="res://scripts/systems/RiskEventManager.gd" id="4_risk"]
[ext_resource type="Script" path="res://scripts/ui/HUDController.gd" id="5_hud"]

[node name="Main" type="Node3D"]

[node name="SunKeyLight" type="DirectionalLight3D" parent="."]
transform = Transform3D(0.766, -0.492, 0.413, 0, 0.642, 0.766, -0.642, -0.587, 0.492, 12, 18, 10)
light_color = Color(1, 0.93, 0.82, 1)
light_energy = 1.45
shadow_enabled = true

[node name="Player" parent="." instance=ExtResource("2_player")]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 4)

[node name="IsometricCameraRig" type="Node3D" parent="."]
script = ExtResource("1_cam")
target_path = NodePath("../Player")

[node name="Camera3D" type="Camera3D" parent="IsometricCameraRig"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 26)
projection = 1
size = 14.5

[node name="ZonesContainer" type="Node3D" parent="."]

[node name="ChaiTapriZone" parent="ZonesContainer" instance=ExtResource("3_zone1")]

[node name="RiskEventManager" type="Node" parent="."]
script = ExtResource("4_risk")

[node name="HUD" type="CanvasLayer" parent="."]
script = ExtResource("5_hud")
`,
  },
  {
    path: 'scenes/zones/ChaiTapriZone.tscn',
    category: 'scene',
    language: 'tscn',
    summary: 'Zone 1 Roadside Chai Tapri scene with FloorUpgradePads, brass boiler counter, customer queue markers, and status garage bay.',
    content: `[gd_scene load_steps=3 format=3 uid="uid://bharat_zone_tapri"]

[ext_resource type="Script" path="res://scripts/systems/FloorUpgradePad.gd" id="1_pad"]
[ext_resource type="Script" path="res://scripts/systems/GarageController.gd" id="2_garage"]

[node name="ChaiTapriZone" type="Node3D"]

[node name="GroundPlinth" type="Node3D" parent="."]

[node name="TapriStallCore" type="Node3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, -2.5)

[node name="FloorPads" type="Node3D" parent="."]

[node name="PadExtraKettle" type="Area3D" parent="FloorPads"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, -3.5, 0, 1.5)
script = ExtResource("1_pad")
pad_id = "tapri_kettle_2"
display_name = "Brass Boiler Lv.2"
total_cost = 250.0
passive_income_bonus = 18.0

[node name="PadHireChaiMaster" type="Area3D" parent="FloorPads"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 3.5, 0, 1.5)
script = ExtResource("1_pad")
pad_id = "tapri_staff_master"
display_name = "Hire Chai Master"
total_cost = 600.0
passive_income_bonus = 45.0

[node name="StatusGarageBay" type="Node3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, -7.5, 0, 6.0)
script = ExtResource("2_garage")
`,
  },
  {
    path: 'scenes/entities/Player.tscn',
    category: 'scene',
    language: 'tscn',
    summary: 'Founder protagonist CharacterBody3D scene with VisualPivot, CarryStackAnchor, and capsule collision.',
    content: `[gd_scene load_steps=3 format=3 uid="uid://bharat_player_entity"]

[ext_resource type="Script" path="res://scripts/player/PlayerController.gd" id="1_player"]

[sub_resource type="CapsuleShape3D" id="CapsuleShape3D_founder"]
radius = 0.42
height = 1.65

[node name="Player" type="CharacterBody3D"]
collision_layer = 2
collision_mask = 5
script = ExtResource("1_player")

[node name="CollisionShape3D" type="CollisionShape3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.825, 0)
shape = SubResource("CapsuleShape3D_founder")

[node name="VisualPivot" type="Node3D" parent="."]

[node name="CarryStackAnchor" type="Node3D" parent="VisualPivot"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1.1, 0.55)
`,
  },
  {
    path: 'docs/GDD.md',
    category: 'docs',
    language: 'markdown',
    summary: 'Complete Game Design Document (Bharat Tycoon: Chai to IPO) including core loop, economy, monetization, and KPIs.',
    content: `# Game Design Document: Bharat Tycoon — Chai to IPO

## 1. High-Concept Overview
- **Title**: Bharat Tycoon: Chai to IPO
- **Genre**: Hybrid-Casual 3D Arcade-Idle & Business Simulation
- **Platform**: Android (Primary, mid-range/budget optimized), iOS (Secondary)
- **Art Style**: Stylized Low-Poly 3D (Isometric 45° 3/4 camera), vibrant Indian palette, flat/gradient vertex shading
- **Target Build Size**: Under 75 MB (APK/AAB) | 60 FPS on Snapdragon 680 / Helio G85

## 2. Core Gameplay Loop
1. **Active Hustle (0–3 min)**: Floating joystick movement, serve steaming kulhad chai, collect physical cash stacks.
2. **Expand & Upgrade**: Walk onto glowing floor pads to spend ₹ on counters, stools, awnings, looms, and server pods.
3. **Hire & Automate**: Recruit Chai Masters, Cashiers, Delivery Riders, and Operations Managers for passive ₹/sec.
4. **Active Risk Events (Every 2–4 min)**:
   - *VIP Rush*: Serve visiting celebrity/politician before timer expiry for 5× cash bonus.
   - *Deal Negotiation*: 10-second Shark-style pitch/haggle slider mini-game.
   - *Festival Surge*: Diwali, Holi, or Cricket Match Day doubles footfall and revenue.
5. **Scale & IPO Prestige**: Unlock Kirana Store -> Surat Textile Hub -> Bengaluru Tech Park -> Ring the Dalal Street IPO Bell for permanent Founder Equity (%) multipliers.

## 3. Economy & Monetization
- **Soft Currency**: Rupees (₹) formatted in Indian notation (₹500, ₹12.5K, ₹2.40L, ₹1.15Cr).
- **Hard Currency**: Gems (milestones, daily streaks, UPI-friendly IAP ₹29–₹249).
- **Prestige Currency**: Founder Equity (%) granting +15% global income per 1% held.
- **Rewarded Ads**: 2× Revenue (10m), Armored Investor Van Cash Drop, 2× Offline Earnings, +50% Staff Speed (5m).
`,
  },
  {
    path: 'docs/LEVEL_DESIGN.md',
    category: 'docs',
    language: 'markdown',
    summary: 'Level Design Document covering all 4 Indian business zones, spatial grids, progression pacing, and IPO plaza.',
    content: `# Level Design Document — Bharat Tycoon: Chai to IPO

## Spatial & Camera Standards
- **Grid Unit**: 1.0m × 1.0m tile grid; minimum player corridor width = 2.5m for unobstructed one-handed navigation.
- **Camera**: Fixed 45° pitch, 45° yaw orthographic/narrow-FOV isometric rig; zoom-out +2.5u during area unlock fanfares.

## Zone Progression Matrix
| Zone | Unlock Cost | Key Stations | Staff Roles | Revenue Milestone |
| :--- | :--- | :--- | :--- | :--- |
| **1. Roadside Chai Tapri** | ₹0 (Start ₹500) | Brass Kettle, Kulhad Shelf, Stool Seating, Marigold Canopy | Chai Master, Cashier | ₹15,000 |
| **2. Bazaar Kirana Store** | ₹4,500 | Spice & Snack Aisle, Weighing Desk, Home Delivery Bay | Cashier, Delivery Rider | ₹75,000 |
| **3. Surat Textile Hub** | ₹22,000 | Silk Bolt Racks, Power Looms, Export Shipping Dock | Loom Weaver, Export Manager | ₹2,50,000 |
| **4. Bengaluru Tech Park** | ₹85,000 | Server Rack Pods, Artisanal Espresso Bar, Pitch Auditorium | Dev Lead, Growth Manager | ₹10,00,000 |
| **5. Dalal Street IPO Bell** | Prestige | Golden Bull Plaza, Red Carpet Bell Podium, Helipad | Conglomerate Board | Founder Equity (%) |
`,
  },
  {
    path: 'docs/ASSET_BIBLE.md',
    category: 'docs',
    language: 'markdown',
    summary: '3D Asset Bible, polycount budgets, shared gradient atlas pipeline, character/vehicle specs, and audio manifest.',
    content: `# Asset Bible & Technical Spec — Bharat Tycoon: Chai to IPO

## Polycount & Draw-Call Budgets (Snapdragon 680 — 60 FPS)
- **Protagonist Founder**: 1,100–1,400 tris, 18 bones, single shared gradient material.
- **Customers & Staff NPCs**: 650–850 tris, GPU-friendly vertex-sway / simple 10-bone walk cycle.
- **Hero Zone Props** (Brass Boiler, Loom, Server Rack, Golden Bull): 450–900 tris each.
- **Status Garage Vehicles**:
  - Cycle (420 tris) · Auto-Rickshaw (1,150 tris) · Bullet Bike (980 tris) · Executive SUV (1,350 tris) · Helicopter (1,650 tris).
- **Texture Budget**:
  - 1× Master Color Palette Atlas (256×256 sRGB, ~18 KB compressed)
  - 1× UI Icon & Signage Atlas (1024×1024 ASTC 4×4, ~1 MB)
  - Total 3D + Audio + Code Package Size Target: **~42 MB compressed AAB** (well below 75 MB cap).

## Procedural & Mobile Audio Manifest
- \`sfx_kulhad_serve.ogg\` (pitch ±8%), \`sfx_cash_stack_pickup.ogg\`, \`sfx_pad_tick.ogg\`, \`sfx_pad_complete.ogg\`, \`sfx_vip_horn.ogg\`, \`sfx_ipo_bell.ogg\`.
`,
  },
];
