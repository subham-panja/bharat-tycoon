extends CanvasLayer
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
