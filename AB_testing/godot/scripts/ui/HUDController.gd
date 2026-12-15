extends CanvasLayer
class_name HUDController
## Full Godot 4 UI controller managing Home Menu, Gameplay HUD (with real PNG icons),
## Pause Menu, Garage/Zones quick actions, and Floating Joystick binding.

@onready var rupees_label: Label = %RupeesLabel
@onready var gems_label: Label = %GemsLabel
@onready var equity_label: Label = %EquityLabel
@onready var carry_label: Label = %CarryLabel
@onready var event_banner: Control = %RiskEventBanner
@onready var home_overlay: Control = %HomeOverlay
@onready var pause_overlay: Control = %PauseOverlay
@onready var joystick: FloatingJoystick = $FloatingJoystick

var _player: PlayerController

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	EventBus.currency_changed.connect(_on_currency_changed)
	EventBus.risk_event_started.connect(_on_event_started)
	EventBus.risk_event_ended.connect(_on_event_ended)
	_on_currency_changed(EconomyManager.rupees, EconomyManager.gems, EconomyManager.founder_equity_pct)
	event_banner.visible = false
	pause_overlay.visible = false
	home_overlay.visible = true
	get_tree().paused = true

func _process(_delta: float) -> void:
	if _player == null:
		_player = get_tree().get_first_node_in_group("player") as PlayerController
	if _player and not get_tree().paused:
		_player.joystick_vector = joystick.output_vector
		carry_label.text = "Chai: %d/%d" % [_player.carried_items.size(), _player.max_carry_capacity]

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel") and not home_overlay.visible:
		toggle_pause()

func start_game() -> void:
	AudioManager.play_sfx("sfx_ui_tap")
	home_overlay.visible = false
	pause_overlay.visible = false
	get_tree().paused = false

func toggle_pause() -> void:
	AudioManager.play_sfx("sfx_ui_tap")
	var next_paused := not get_tree().paused
	get_tree().paused = next_paused
	pause_overlay.visible = next_paused

func return_to_home() -> void:
	AudioManager.play_sfx("sfx_ui_tap")
	pause_overlay.visible = false
	home_overlay.visible = true
	get_tree().paused = true

func on_buy_garage_pressed() -> void:
	if GameManager.buy_next_garage_vehicle():
		AudioManager.play_sfx("sfx_pad_unlock_pop")
	else:
		AudioManager.play_sfx("sfx_ui_error")

func on_boost_2x_pressed() -> void:
	EconomyManager.ad_revenue_boost_remaining = 600.0
	AudioManager.play_sfx("sfx_deal_success")

func on_toggle_bgm_pressed() -> void:
	AudioManager.toggle_bgm_mute()
	AudioManager.play_sfx("sfx_ui_tap")

func on_toggle_sfx_pressed() -> void:
	AudioManager.toggle_sfx_mute()

func _on_currency_changed(rupees: float, gems: int, equity: float) -> void:
	rupees_label.text = EconomyManager.format_inr(rupees)
	gems_label.text = str(gems)
	equity_label.text = "%d%%" % int(round(equity))

func _on_event_started(event_type: String, _duration: float, _payload: Dictionary) -> void:
	event_banner.visible = true
	event_banner.set_meta("event_type", event_type)

func _on_event_ended(_event_type: String, _success: bool, _reward: float) -> void:
	event_banner.visible = false
