extends Node3D
class_name GarageController

@export var vehicle_slots: Array[NodePath] = []

func _ready() -> void:
	EventBus.vehicle_unlocked.connect(_on_vehicle_unlocked)
	_refresh_garage(GameManager.garage_tier)

func _on_vehicle_unlocked(tier: int, _name: String) -> void:
	_refresh_garage(tier)

func _refresh_garage(current_tier: int) -> void:
	for i in range(vehicle_slots.size()):
		var slot := get_node_or_null(vehicle_slots[i])
		if slot:
			slot.visible = (i < current_tier)
