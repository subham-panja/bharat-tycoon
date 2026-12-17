extends Control
class_name FloatingJoystick

@export var max_radius: float = 92.0
@export var deadzone: float = 0.12

@onready var base_ring: Control = $BaseRing
@onready var knob: Control = $BaseRing/Knob

var output_vector: Vector2 = Vector2.ZERO
var _touch_index: int = -1
var _origin: Vector2 = Vector2.ZERO
var _knob_offset: Vector2 = Vector2.ZERO
var _active: bool = false

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	if base_ring:
		base_ring.visible = false
	if knob:
		knob.visible = false

func reset_stick() -> void:
	_touch_index = -1
	_active = false
	_knob_offset = Vector2.ZERO
	output_vector = Vector2.ZERO
	queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if get_tree().paused:
		if _active:
			reset_stick()
		return
	if event is InputEventScreenTouch and event.pressed and _touch_index == -1:
		var view_h := get_viewport_rect().size.y
		if event.position.y < 140.0 or event.position.y > view_h - 140.0:
			return
		_touch_index = event.index
		_origin = event.position
		_knob_offset = Vector2.ZERO
		output_vector = Vector2.ZERO
		_active = true
		queue_redraw()

func _input(event: InputEvent) -> void:
	if _touch_index == -1:
		return
	if get_tree().paused:
		reset_stick()
		return
	if event is InputEventScreenTouch and not event.pressed and event.index == _touch_index:
		reset_stick()
	elif event is InputEventScreenDrag and event.index == _touch_index:
		var delta_vec: Vector2 = event.position - _origin
		var clamped: Vector2 = delta_vec.limit_length(max_radius)
		_knob_offset = clamped
		var normalized: Vector2 = clamped / max_radius
		output_vector = normalized if normalized.length() >= deadzone else Vector2.ZERO
		queue_redraw()

func _draw() -> void:
	if not _active:
		return
	draw_circle(_origin, max_radius, Color(0.08, 0.05, 0.02, 0.28))
	draw_arc(_origin, max_radius, 0.0, TAU, 48, Color(1.0, 0.97, 0.92, 0.85), 4.0, true)
	var knob_pos := _origin + _knob_offset
	draw_circle(knob_pos, 34.0, Color(1.0, 0.42, 0.0, 0.94))
	draw_arc(knob_pos, 34.0, 0.0, TAU, 32, Color(1.0, 0.97, 0.90, 0.95), 3.0, true)
