extends Node3D
class_name ZoneManager
## Streams and switches between the 4 business zones and Dalal Street IPO Plaza.

const ZONE_SCENES := {
	"zone_01_chai_tapri": "res://scenes/zones/ChaiTapriZone.tscn",
	"zone_02_kirana_store": "res://scenes/zones/KiranaStoreZone.tscn",
	"zone_03_surat_textile": "res://scenes/zones/SuratTextileZone.tscn",
	"zone_04_bengaluru_tech": "res://scenes/zones/BengaluruTechZone.tscn",
	"zone_05_dalal_street_ipo": "res://scenes/zones/DalalStreetIPOZone.tscn",
}

var active_zone_id: String = "zone_01_chai_tapri"
var _active_zone_node: Node3D = null

func _ready() -> void:
	if get_child_count() > 0:
		_active_zone_node = get_child(0) as Node3D
	EventBus.zone_unlocked.connect(_on_zone_unlocked)
	if GameManager.active_zone_id != active_zone_id and ZONE_SCENES.has(GameManager.active_zone_id):
		call_deferred("load_zone", GameManager.active_zone_id)

func load_zone(zone_id: String) -> void:
	if not ZONE_SCENES.has(zone_id):
		return
	if _active_zone_node and is_instance_valid(_active_zone_node):
		_active_zone_node.queue_free()
	var packed: PackedScene = load(ZONE_SCENES[zone_id])
	if packed:
		_active_zone_node = packed.instantiate() as Node3D
		add_child(_active_zone_node)
		active_zone_id = zone_id
		EventBus.camera_focus_requested.emit(Vector3.ZERO, 2.0, 0.8)

func _on_zone_unlocked(zone_id: String) -> void:
	load_zone(zone_id)
