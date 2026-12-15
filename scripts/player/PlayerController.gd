extends CharacterBody3D
class_name PlayerController

@export var base_move_speed: float = 6.2
@export var rotation_speed: float = 14.0
@export var max_carry_capacity: int = 6

@onready var visual_pivot: Node3D = $VisualPivot
@onready var carry_anchor: Node3D = $VisualPivot/CarryStackAnchor

var joystick_vector: Vector2 = Vector2.ZERO
var carried_items: Array[String] = []
var _distance_traveled: float = 0.0

func _physics_process(delta: float) -> void:
	var input_dir := joystick_vector
	if input_dir.length_squared() < 0.01:
		input_dir = Input.get_vector("move_left", "move_right", "move_up", "move_down")

	# Align screen-space input to 45° isometric camera basis
	var iso_dir := Vector3(input_dir.x + input_dir.y, 0.0, input_dir.y - input_dir.x)
	if iso_dir.length_squared() > 0.001:
		iso_dir = iso_dir.normalized()

	var speed := base_move_speed
	if Input.is_action_pressed("boost_dash"):
		speed *= 1.35

	velocity.x = lerpf(velocity.x, iso_dir.x * speed, 1.0 - exp(-14.0 * delta))
	velocity.z = lerpf(velocity.z, iso_dir.z * speed, 1.0 - exp(-14.0 * delta))
	move_and_slide()

	var horiz_speed := Vector2(velocity.x, velocity.z).length()
	if horiz_speed > 0.15:
		var target_yaw := atan2(velocity.x, velocity.z)
		visual_pivot.rotation.y = lerp_angle(visual_pivot.rotation.y, target_yaw, 1.0 - exp(-rotation_speed * delta))
		_distance_traveled += horiz_speed * delta
		# Distance-synced stylized arcade-idle bounce
		var bob := absf(sin(_distance_traveled * 4.8))
		visual_pivot.position.y = bob * 0.12
		visual_pivot.scale = Vector3(1.0 + bob * 0.06, 1.0 - bob * 0.06, 1.0 + bob * 0.06)
	else:
		visual_pivot.position.y = lerpf(visual_pivot.position.y, 0.0, 1.0 - exp(-12.0 * delta))
		visual_pivot.scale = visual_pivot.scale.lerp(Vector3.ONE, 1.0 - exp(-12.0 * delta))

func try_pickup_item(item_id: String) -> bool:
	if carried_items.size() >= max_carry_capacity:
		return false
	carried_items.append(item_id)
	return true

func deliver_item(expected_id: String) -> bool:
	var idx := carried_items.find(expected_id)
	if idx == -1:
		return false
	carried_items.remove_at(idx)
	return true
