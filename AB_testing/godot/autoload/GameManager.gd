extends Node
## Tracks canonical business zones, per-stage upgrade pads, Status Garage, and empire progress.

var active_zone_id: String = "zone_01_chai_tapri"
var unlocked_zones: Array[String] = ["zone_01_chai_tapri"]
var purchased_pads: Array[String] = []
var pad_progress: Dictionary = {}  # pad_id -> float paid
var garage_tier: int = 1  # 1: Cycle, 2: Auto-Rickshaw, 3: Bullet Bike, 4: SUV, 5: Helicopter
var login_streak_day: int = 1
var chais_served: int = 0
var staff_hired_count: int = 0

const GARAGE_TIERS := [
	{"tier": 1, "name": "Hero Cycle", "cost": 1500.0, "prestige_bonus": 0.05, "speed_bonus": 0.4},
	{"tier": 2, "name": "Auto-Rickshaw", "cost": 7500.0, "prestige_bonus": 0.12, "speed_bonus": 0.9},
	{"tier": 3, "name": "Royal Bullet Bike", "cost": 25000.0, "prestige_bonus": 0.25, "speed_bonus": 1.6},
	{"tier": 4, "name": "Executive SUV", "cost": 100000.0, "prestige_bonus": 0.50, "speed_bonus": 2.3},
	{"tier": 5, "name": "Tycoon Helicopter", "cost": 500000.0, "prestige_bonus": 1.25, "speed_bonus": 3.2}
]

const ZONE_META := {
	"zone_01_chai_tapri": {"title": "Stage 1: Roadside Chai Tapri", "item": "Chai", "carry_glb": "res://assets/models/zones/tapri/clay_kulhad_stack.glb"},
	"zone_02_kirana_store": {"title": "Stage 2: Bazaar Kirana Store", "item": "Masala", "carry_glb": "res://assets/models/zones/kirana/brass_scale.glb"},
	"zone_03_surat_textile": {"title": "Stage 3: Surat Textile Hub", "item": "Silk", "carry_glb": "res://assets/models/zones/surat/silk_rolls.glb"},
	"zone_04_bengaluru_tech": {"title": "Stage 4: Bengaluru Tech Park", "item": "Pitch", "carry_glb": "res://assets/models/zones/bengaluru/coffee_kiosk.glb"},
	"zone_05_dalal_street_ipo": {"title": "Stage 5: Dalal Street IPO Plaza", "item": "IPO", "carry_glb": "res://assets/models/props/cash_stack_inr.glb"}
}

const PAD_CATALOG := {
	"zone_01_chai_tapri": [
		{"id": "tapri_kettle_2", "label": "Brass Boiler Lv.2", "cost": 250.0, "pos": Vector3(-5.2, 0.0, -0.8), "type": "boiler", "passive": 18.0},
		{"id": "tapri_seating_stools", "label": "Plastic Stools & Parle-G", "cost": 450.0, "pos": Vector3(-5.2, 0.0, 2.6), "type": "seating", "passive": 32.0},
		{"id": "tapri_staff_master", "label": "Hire Chai Master", "cost": 600.0, "pos": Vector3(5.6, 0.0, -0.8), "type": "chai_master", "passive": 45.0},
		{"id": "tapri_bun_maska", "label": "Bun Maska & Cashier", "cost": 1800.0, "pos": Vector3(5.6, 0.0, 2.6), "type": "cashier", "passive": 110.0},
		{"id": "tapri_delivery_rider", "label": "Delivery Rider", "cost": 2800.0, "pos": Vector3(5.6, 0.0, 6.0), "type": "rider", "passive": 160.0},
		{"id": "tapri_zone_gate", "label": "Unlock Kirana Store", "cost": 5000.0, "pos": Vector3(-1.8, 0.0, 6.6), "type": "next_zone", "passive": 0.0}
	],
	"zone_02_kirana_store": [
		{"id": "kirana_spice_aisle", "label": "Masala & Dal Aisle", "cost": 6000.0, "pos": Vector3(-5.2, 0.0, -0.8), "type": "boiler", "passive": 180.0},
		{"id": "kirana_staff_cashier", "label": "Hire Kirana Cashier", "cost": 12000.0, "pos": Vector3(5.6, 0.0, -0.8), "type": "cashier", "passive": 420.0},
		{"id": "kirana_delivery_scooter", "label": "10-Min Scooter Bay", "cost": 24000.0, "pos": Vector3(5.6, 0.0, 2.6), "type": "rider", "passive": 950.0},
		{"id": "kirana_cold_fridge", "label": "Lassi & Cold Cooler", "cost": 42000.0, "pos": Vector3(-5.2, 0.0, 2.6), "type": "seating", "passive": 1600.0},
		{"id": "kirana_zone_gate", "label": "Unlock Surat Textile", "cost": 75000.0, "pos": Vector3(-1.8, 0.0, 6.6), "type": "next_zone", "passive": 0.0}
	],
	"zone_03_surat_textile": [
		{"id": "surat_jacquard_loom", "label": "Jacquard Power Loom", "cost": 95000.0, "pos": Vector3(-5.2, 0.0, -0.8), "type": "boiler", "passive": 2800.0},
		{"id": "surat_export_dock", "label": "Wholesale Export Dock", "cost": 220000.0, "pos": Vector3(5.6, 0.0, 2.6), "type": "rider", "passive": 7200.0},
		{"id": "surat_floor_manager", "label": "Hire Floor Manager", "cost": 450000.0, "pos": Vector3(5.6, 0.0, -0.8), "type": "chai_master", "passive": 16500.0},
		{"id": "surat_bridal_salon", "label": "Royal Banarasi Showroom", "cost": 900000.0, "pos": Vector3(-5.2, 0.0, 2.6), "type": "seating", "passive": 34000.0},
		{"id": "surat_zone_gate", "label": "Unlock Bengaluru Tech", "cost": 1500000.0, "pos": Vector3(-1.8, 0.0, 6.6), "type": "next_zone", "passive": 0.0}
	],
	"zone_04_bengaluru_tech": [
		{"id": "blr_server_rack", "label": "Cloud Server Cluster", "cost": 1800000.0, "pos": Vector3(-5.2, 0.0, -0.8), "type": "boiler", "passive": 48000.0},
		{"id": "blr_hire_cto", "label": "Hire Principal CTO", "cost": 4500000.0, "pos": Vector3(5.6, 0.0, -0.8), "type": "chai_master", "passive": 135000.0},
		{"id": "blr_helipad_unlock", "label": "Rooftop Helipad & Prep", "cost": 10000000.0, "pos": Vector3(5.6, 0.0, 2.6), "type": "rider", "passive": 350000.0},
		{"id": "blr_global_hq", "label": "Global FinTech Wing", "cost": 40000000.0, "pos": Vector3(-5.2, 0.0, 2.6), "type": "cashier", "passive": 1200000.0},
		{"id": "blr_ipo_gate", "label": "Enter Dalal Street IPO", "cost": 100000000.0, "pos": Vector3(-1.8, 0.0, 6.6), "type": "next_zone", "passive": 0.0}
	],
	"zone_05_dalal_street_ipo": [
		{"id": "ipo_ticker_upgrade", "label": "Stock Exchange Ticker", "cost": 25000000.0, "pos": Vector3(-5.2, 0.0, -0.8), "type": "boiler", "passive": 1800000.0},
		{"id": "ipo_bull_plaza", "label": "Bull Plaza & Red Carpet", "cost": 50000000.0, "pos": Vector3(-5.2, 0.0, 2.6), "type": "seating", "passive": 3500000.0},
		{"id": "ipo_hire_director", "label": "Hire Managing Director", "cost": 80000000.0, "pos": Vector3(5.6, 0.0, -0.8), "type": "chai_master", "passive": 6500000.0},
		{"id": "ipo_bell_launch", "label": "Ring IPO Bell!", "cost": 10000000.0, "pos": Vector3(-1.8, 0.0, 4.2), "type": "ipo_bell", "passive": 0.0}
	]
}

func _ready() -> void:
	SaveManager.load_game()
	recompute_passive_income()

func get_garage_prestige_bonus() -> float:
	var idx := clampi(garage_tier - 1, 0, GARAGE_TIERS.size() - 1)
	return float(GARAGE_TIERS[idx]["prestige_bonus"]) if garage_tier >= 1 else 0.0

func get_garage_speed_bonus() -> float:
	var idx := clampi(garage_tier - 1, 0, GARAGE_TIERS.size() - 1)
	return float(GARAGE_TIERS[idx]["speed_bonus"]) if garage_tier >= 1 else 0.0

func get_zone_item_label(zone_id: String = active_zone_id) -> String:
	var meta: Dictionary = ZONE_META.get(zone_id, ZONE_META["zone_01_chai_tapri"])
	return str(meta["item"])

func get_zone_item_model(zone_id: String = active_zone_id) -> String:
	var meta: Dictionary = ZONE_META.get(zone_id, ZONE_META["zone_01_chai_tapri"])
	return str(meta["carry_glb"])

func recompute_passive_income() -> void:
	var total := 0.0
	for z_pads in PAD_CATALOG.values():
		for pd in z_pads:
			if str(pd["id"]) in purchased_pads:
				total += float(pd["passive"])
	EconomyManager.passive_income_per_sec = total

func reset_empire_for_ipo() -> void:
	unlocked_zones = ["zone_01_chai_tapri"]
	purchased_pads.clear()
	pad_progress.clear()
	active_zone_id = "zone_01_chai_tapri"
	recompute_passive_income()
	EventBus.zone_unlocked.emit("zone_01_chai_tapri")

func unlock_zone(zone_id: String, unlock_cost: float) -> bool:
	if zone_id in unlocked_zones:
		active_zone_id = zone_id
		EventBus.zone_unlocked.emit(zone_id)
		return true
	if not EconomyManager.spend_rupees(unlock_cost):
		return false
	unlocked_zones.append(zone_id)
	active_zone_id = zone_id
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
	SaveManager.save_game()
	return true

