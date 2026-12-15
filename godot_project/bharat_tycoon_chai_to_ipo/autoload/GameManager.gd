extends Node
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
