extends Node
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
