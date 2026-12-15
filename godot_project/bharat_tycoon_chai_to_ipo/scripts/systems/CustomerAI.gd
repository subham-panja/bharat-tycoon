extends CharacterBody3D
class_name CustomerAI

enum State { WALKING_TO_QUEUE, WAITING, SERVED_EXIT, ANGRY_EXIT }

@export var walk_speed: float = 3.2
@export var base_payout: float = 35.0
@export var is_vip: bool = false
@export var max_patience: float = 22.0

var state: State = State.WALKING_TO_QUEUE
var target_position: Vector3 = Vector3.ZERO
var patience_remaining: float = 22.0

func _ready() -> void:
	patience_remaining = max_patience

func _physics_process(delta: float) -> void:
	match state:
		State.WALKING_TO_QUEUE, State.SERVED_EXIT, State.ANGRY_EXIT:
			var diff := target_position - global_position
			diff.y = 0.0
			if diff.length() < 0.25:
				if state == State.WALKING_TO_QUEUE:
					state = State.WAITING
				else:
					queue_free()
			else:
				velocity = diff.normalized() * walk_speed
				move_and_slide()
		State.WAITING:
			patience_remaining -= delta
			if patience_remaining <= 0.0:
				state = State.ANGRY_EXIT
				target_position = Vector3(0, 0, 14)

func serve_customer() -> float:
	if state != State.WAITING:
		return 0.0
	state = State.SERVED_EXIT
	target_position = Vector3(12, 0, 14)
	var vip_mult := 5.0 if is_vip else 1.0
	var payout := base_payout * vip_mult * EconomyManager.get_global_income_multiplier()
	EconomyManager.add_rupees(payout, true)
	GameManager.chais_served += 1
	if is_vip:
		EventBus.camera_shake_requested.emit(0.4)
	return payout
