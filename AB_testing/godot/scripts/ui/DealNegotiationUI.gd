extends Control
class_name DealNegotiationUI
## 10-second Shark-style investor pitch / supplier haggle slider mini-game.

@export var gauge_speed: float = 1.65
@export var sweet_spot_min: float = 0.42
@export var sweet_spot_max: float = 0.58

var _active: bool = false
var _time_left: float = 10.0
var _cursor: float = 0.0
var _direction: float = 1.0
var _base_offer: float = 5000.0

func _ready() -> void:
	visible = false
	EventBus.risk_event_started.connect(_on_risk_event_started)

func _process(delta: float) -> void:
	if not _active:
		return
	_time_left -= delta
	_cursor += _direction * gauge_speed * delta
	if _cursor >= 1.0:
		_cursor = 1.0
		_direction = -1.0
	elif _cursor <= 0.0:
		_cursor = 0.0
		_direction = 1.0
	if _time_left <= 0.0:
		_finish_deal(false)

func lock_offer() -> void:
	if not _active:
		return
	var in_sweet_spot := _cursor >= sweet_spot_min and _cursor <= sweet_spot_max
	_finish_deal(in_sweet_spot)

func _on_risk_event_started(event_type: String, duration: float, payload: Dictionary) -> void:
	if event_type != "deal_negotiation":
		return
	_active = true
	_time_left = duration
	_cursor = 0.0
	_direction = 1.0
	_base_offer = float(payload.get("offer_rupees", 5000.0))
	visible = true

func _finish_deal(success: bool) -> void:
	_active = false
	visible = false
	var reward := _base_offer * (3.0 if success else 0.5)
	EconomyManager.add_rupees(reward, true)
	EventBus.risk_event_ended.emit("deal_negotiation", success, reward)
	if success:
		EventBus.camera_shake_requested.emit(0.35)
