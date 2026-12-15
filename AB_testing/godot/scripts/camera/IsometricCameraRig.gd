extends Node3D
class_name IsometricCameraRig

@export var target_path: NodePath
@export var follow_damping: float = 6.5
@export var base_ortho_size: float = 14.5
@export var pitch_degrees: float = -45.0
@export var yaw_degrees: float = 45.0

@onready var camera: Camera3D = $Camera3D

var _target: Node3D
var _trauma: float = 0.0
var _zoom_offset: float = 0.0
var _focus_override_timer: float = 0.0
var _focus_position: Vector3 = Vector3.ZERO

func _ready() -> void:
	rotation_degrees = Vector3(pitch_degrees, yaw_degrees, 0.0)
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.size = base_ortho_size
	if target_path:
		_target = get_node(target_path)
	EventBus.camera_shake_requested.connect(_on_shake)
	EventBus.camera_focus_requested.connect(_on_focus)

func _process(delta: float) -> void:
	var dt := minf(delta, 0.05)
	var desired_pos := _target.global_position if _target else Vector3.ZERO
	if _focus_override_timer > 0.0:
		_focus_override_timer -= dt
		desired_pos = _focus_position
	else:
		_zoom_offset = lerpf(_zoom_offset, 0.0, 1.0 - exp(-3.5 * dt))

	global_position = global_position.lerp(desired_pos, 1.0 - exp(-follow_damping * dt))
	camera.size = lerpf(camera.size, base_ortho_size + _zoom_offset, 1.0 - exp(-4.0 * dt))

	if _trauma > 0.001:
		var shake := _trauma * _trauma * 0.45
		camera.h_offset = randf_range(-shake, shake)
		camera.v_offset = randf_range(-shake, shake)
		_trauma = maxf(0.0, _trauma - dt * 2.2)
	else:
		camera.h_offset = 0.0
		camera.v_offset = 0.0

func _on_shake(amount: float) -> void:
	_trauma = minf(1.0, _trauma + amount)

func _on_focus(pos: Vector3, zoom_delta: float, duration: float) -> void:
	_focus_position = pos
	_zoom_offset = zoom_delta
	_focus_override_timer = duration
