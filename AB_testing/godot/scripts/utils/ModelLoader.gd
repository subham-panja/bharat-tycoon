class_name ModelLoader
extends RefCounted
## Loads shared GLB models from res://assets/models/, scales uniformly to real-world target height,
## and shifts pivot so the model rests cleanly on Y = 0.

static var _cache: Dictionary = {}

static func instantiate_glb(res_path: String, target_height: float = 1.75, yaw_deg: float = 0.0) -> Node3D:
	var wrapper := Node3D.new()
	var packed: PackedScene = null
	if _cache.has(res_path):
		packed = _cache[res_path]
	elif ResourceLoader.exists(res_path):
		packed = load(res_path) as PackedScene
		if packed:
			_cache[res_path] = packed

	if packed == null:
		return wrapper

	var instance := packed.instantiate() as Node3D
	if instance == null:
		return wrapper

	var bounds := _compute_merged_aabb(instance)
	if bounds.size.y > 0.001:
		var s := target_height / bounds.size.y
		instance.scale = Vector3(s, s, s)
		var center_x := (bounds.position.x + bounds.size.x * 0.5) * s
		var center_z := (bounds.position.z + bounds.size.z * 0.5) * s
		instance.position = Vector3(-center_x, -bounds.position.y * s, -center_z)

	instance.rotation_degrees.y = yaw_deg
	wrapper.add_child(instance)
	return wrapper

static func _compute_merged_aabb(node: Node3D) -> AABB:
	var has_bounds := false
	var merged := AABB()
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			var local_aabb := mi.get_aabb()
			if local_aabb.size.length_squared() > 0.0:
				var world_aabb := mi.transform * local_aabb
				if not has_bounds:
					merged = world_aabb
					has_bounds = true
				else:
					merged = merged.merge(world_aabb)
		for child in cur.get_children():
			stack.append(child)
	return merged
