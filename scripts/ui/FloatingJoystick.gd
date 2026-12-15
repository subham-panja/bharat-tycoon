extends Control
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
		var delta_vec: Vector2 = event.position - _origin
		var clamped: Vector2 = delta_vec.limit_length(max_radius)
		knob.position = (base_ring.size * 0.5) + clamped - (knob.size * 0.5)
		var normalized: Vector2 = clamped / max_radius
		output_vector = normalized if normalized.length() >= deadzone else Vector2.ZERO
