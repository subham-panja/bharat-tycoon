extends Node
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
		file.store_string(JSON.stringify(payload, "	"))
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
