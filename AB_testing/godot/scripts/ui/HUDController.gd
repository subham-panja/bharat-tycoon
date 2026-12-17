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
	_apply_concept_theme()
	event_banner.visible = false
	pause_overlay.visible = false
	home_overlay.visible = true
	get_tree().paused = true

func _apply_concept_theme() -> void:
	var play_btn := home_overlay.get_node_or_null("VBox/PlayBtn") as Button
	if play_btn:
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.09, 0.64, 0.29)
		sb.border_color = Color(0.99, 0.94, 0.54)
		sb.set_border_width_all(3)
		sb.set_corner_radius_all(16)
		play_btn.add_theme_stylebox_override("normal", sb)
		play_btn.add_theme_font_size_override("font_size", 28)
		play_btn.text = "PLAY ▶"
	var title_lbl := home_overlay.get_node_or_null("VBox/Title") as Label
	if title_lbl:
		title_lbl.add_theme_color_override("font_color", Color(1.0, 0.85, 0.35))
		title_lbl.add_theme_font_size_override("font_size", 36)
	var boost_btn := get_node_or_null("SafeArea/BottomDock/BoostButton") as Button
	if boost_btn:
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.96, 0.72, 0.05)
		sb.border_color = Color(0.99, 0.94, 0.54)
		sb.set_border_width_all(2)
		sb.set_corner_radius_all(14)
		boost_btn.add_theme_stylebox_override("normal", sb)
	var garage_btn := get_node_or_null("SafeArea/BottomDock/GarageButton") as Button
	if garage_btn:
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.92, 0.35, 0.06)
		sb.border_color = Color(0.99, 0.85, 0.55)
		sb.set_border_width_all(2)
		sb.set_corner_radius_all(14)
		garage_btn.add_theme_stylebox_override("normal", sb)

func _process(_delta: float) -> void:
	if _player == null:
		_player = get_tree().get_first_node_in_group("player") as PlayerController
	if _player:
		if get_tree().paused:
			_player.joystick_vector = Vector2.ZERO
		else:
			_player.joystick_vector = joystick.output_vector
			carry_label.text = "%s: %d/%d" % [GameManager.get_zone_item_label(), _player.carried_items.size(), _player.max_carry_capacity]

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel") and not home_overlay.visible:
		toggle_pause()

func start_game() -> void:
	AudioManager.play_sfx("sfx_ui_tap")
	joystick.reset_stick()
	home_overlay.visible = false
	pause_overlay.visible = false
	get_tree().paused = false

func toggle_pause() -> void:
	AudioManager.play_sfx("sfx_ui_tap")
	joystick.reset_stick()
	var next_paused := not get_tree().paused
	get_tree().paused = next_paused
	pause_overlay.visible = next_paused

func return_to_home() -> void:
	AudioManager.play_sfx("sfx_ui_tap")
	joystick.reset_stick()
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
