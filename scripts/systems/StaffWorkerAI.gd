extends CharacterBody3D
class_name StaffWorkerAI

enum Role { CHAI_MASTER, CASHIER, DELIVERY_RIDER, MANAGER }

@export var role: Role = Role.CHAI_MASTER
@export var base_cycle_seconds: float = 2.4
@export var base_payout_per_cycle: float = 28.0

var _work_timer: float = 0.0

func _process(delta: float) -> void:
	var speed_mult := 1.5 if EconomyManager.staff_speed_boost_remaining > 0.0 else 1.0
	_work_timer += delta * speed_mult
	if _work_timer >= base_cycle_seconds:
		_work_timer = 0.0
		var earned := base_payout_per_cycle * EconomyManager.get_global_income_multiplier()
		EconomyManager.add_rupees(earned, false)
