extends Area3D
class_name FloorUpgradePad

@export var pad_id: String = "tapri_kettle_2"
@export var zone_id: String = "zone_01_chai_tapri"
@export var display_name: String = "Brass Boiler Lv.2"
@export var total_cost: float = 250.0
@export var passive_income_bonus: float = 12.0
@export var target_unlock_node: NodePath

var amount_paid: float = 0.0
var is_purchased: bool = false
var _player_inside: bool = false

func _ready() -> void:
	body_entered.connect(_on_body_entered)
	body_exited.connect(_on_body_exited)

func _process(delta: float) -> void:
	if is_purchased or not _player_inside:
		return
	var remaining := total_cost - amount_paid
	var drain_rate := maxf(total_cost * 0.85, 120.0)
	var step := minf(remaining, drain_rate * delta)
	if step > 0.0 and EconomyManager.spend_rupees(step):
		amount_paid += step
		if amount_paid >= total_cost - 0.01:
			_complete_purchase()

func _complete_purchase() -> void:
	is_purchased = true
	EconomyManager.passive_income_per_sec += passive_income_bonus
	GameManager.purchased_pads.append(pad_id)
	if target_unlock_node:
		var node := get_node(target_unlock_node)
		node.visible = true
		var tw := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		node.scale = Vector3(0.05, 0.05, 0.05)
		tw.tween_property(node, "scale", Vector3.ONE, 0.35)
	EventBus.pad_purchased.emit(pad_id, zone_id, total_cost)
	EventBus.camera_shake_requested.emit(0.28)
	queue_free()

func _on_body_entered(body: Node3D) -> void:
	if body is PlayerController:
		_player_inside = true

func _on_body_exited(body: Node3D) -> void:
	if body is PlayerController:
		_player_inside = false
