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

static func find_animation_player(root: Node) -> AnimationPlayer:
	if root == null:
		return null
	var stack: Array[Node] = [root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is AnimationPlayer:
			return cur as AnimationPlayer
		for child in cur.get_children():
			stack.append(child)
	return null

static func play_glb_animation(root: Node, anim_name: String, loop: bool = true, blend_sec: float = 0.16, speed_scale: float = 1.0) -> void:
	var ap := find_animation_player(root)
	if ap == null:
		return
	var target := anim_name
	if not ap.has_animation(target):
		var list := ap.get_animation_list()
		if list.is_empty():
			return
		target = list[0]
	var anim := ap.get_animation(target)
	if anim != null:
		anim.loop_mode = Animation.LOOP_LINEAR if loop else Animation.LOOP_NONE
	ap.speed_scale = speed_scale
	if ap.current_animation != target or not ap.is_playing():
		ap.play(target, blend_sec)

static func find_skeleton(root: Node) -> Skeleton3D:
	if root == null:
		return null
	var stack: Array[Node] = [root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is Skeleton3D:
			return cur as Skeleton3D
		for child in cur.get_children():
			stack.append(child)
	return null

static func build_procedural_rig(root: Node) -> Dictionary:
	var skel := find_skeleton(root)
	if skel == null:
		return {}
	var bone_names := ["Spine", "Head", "Arm_L", "Forearm_L", "Arm_R", "Forearm_R"]
	var indices: Dictionary = {}
	var rest_rots: Dictionary = {}
	for bname in bone_names:
		var idx := skel.find_bone(bname)
		if idx >= 0:
			indices[bname] = idx
			rest_rots[bname] = skel.get_bone_rest(idx).basis.get_rotation_quaternion()
	return {"skeleton": skel, "indices": indices, "rest": rest_rots}

static func apply_procedural_rig(rig: Dictionary, mode: String, t: float, carrying: bool = false, sprint_ratio: float = 0.0) -> void:
	if rig.is_empty():
		return
	var skel: Skeleton3D = rig["skeleton"]
	if not is_instance_valid(skel):
		return
	var indices: Dictionary = rig["indices"]
	var rest: Dictionary = rig["rest"]

	var spine_rot := Vector3.ZERO
	var head_rot := Vector3.ZERO
	var arm_l_rot := Vector3.ZERO
	var fore_l_rot := Vector3.ZERO
	var arm_r_rot := Vector3.ZERO
	var fore_r_rot := Vector3.ZERO
	var override_arms := false

	if mode == "serve":
		override_arms = true
		var s := sin(t * 14.0)
		spine_rot = Vector3(0.14 + absf(s) * 0.06, s * 0.14, 0.0)
		head_rot = Vector3(-0.08, s * 0.10, 0.0)
		arm_l_rot = Vector3(-0.95 + s * 0.25, 0.15, 0.22)
		fore_l_rot = Vector3(-0.75 + s * 0.18, 0.0, 0.0)
		arm_r_rot = Vector3(-1.25 - s * 0.42, -0.18, -0.25)
		fore_r_rot = Vector3(-0.85 - s * 0.35, 0.0, 0.0)
	elif mode == "celebrate":
		override_arms = true
		var c := sin(t * 12.0)
		spine_rot = Vector3(-0.08, sin(t * 6.0) * 0.14, 0.0)
		head_rot = Vector3(-0.14, sin(t * 6.0) * 0.12, c * 0.08)
		arm_l_rot = Vector3(-2.35 + c * 0.35, 0.0, 0.42 + c * 0.14)
		fore_l_rot = Vector3(-0.35 + c * 0.22, 0.0, 0.0)
		arm_r_rot = Vector3(-2.35 - c * 0.35, 0.0, -0.42 - c * 0.14)
		fore_r_rot = Vector3(-0.35 - c * 0.22, 0.0, 0.0)
	elif carrying:
		override_arms = true
		var bounce := sin(t * 11.0) * (0.08 if mode == "walk" else 0.025)
		spine_rot = Vector3(0.12 + sprint_ratio * 0.08, 0.0, 0.0)
		head_rot = Vector3(-0.05, sin(t * 2.2) * 0.08, 0.0)
		arm_l_rot = Vector3(-0.92 + bounce, 0.20, 0.16)
		fore_l_rot = Vector3(-0.88, 0.0, 0.0)
		arm_r_rot = Vector3(-0.92 - bounce, -0.20, -0.16)
		fore_r_rot = Vector3(-0.88, 0.0, 0.0)
	elif mode == "idle":
		override_arms = true
		var sway := sin(t * 2.2)
		var breath := sin(t * 3.1)
		spine_rot = Vector3(breath * 0.035, sway * 0.04, 0.0)
		head_rot = Vector3(breath * 0.03, sin(t * 1.4) * 0.14, 0.0)
		arm_l_rot = Vector3(sway * 0.06, 0.0, 0.10 + breath * 0.03)
		fore_l_rot = Vector3(-0.22 + breath * 0.05, 0.0, 0.0)
		arm_r_rot = Vector3(-sway * 0.06, 0.0, -0.10 - breath * 0.03)
		fore_r_rot = Vector3(-0.22 - breath * 0.05, 0.0, 0.0)
	elif mode == "walk":
		var stride := sin(t * 10.5)
		spine_rot = Vector3(0.08 + sprint_ratio * 0.12, stride * 0.06, 0.0)
		head_rot = Vector3(-0.04, -stride * 0.04, 0.0)

	_set_bone_delta(skel, indices, rest, "Spine", spine_rot)
	_set_bone_delta(skel, indices, rest, "Head", head_rot)
	if override_arms:
		_set_bone_delta(skel, indices, rest, "Arm_L", arm_l_rot)
		_set_bone_delta(skel, indices, rest, "Forearm_L", fore_l_rot)
		_set_bone_delta(skel, indices, rest, "Arm_R", arm_r_rot)
		_set_bone_delta(skel, indices, rest, "Forearm_R", fore_r_rot)

static func _set_bone_delta(skel: Skeleton3D, indices: Dictionary, rest: Dictionary, bname: String, euler_rad: Vector3) -> void:
	if not indices.has(bname) or not rest.has(bname):
		return
	var idx: int = int(indices[bname])
	var rest_q: Quaternion = rest[bname]
	skel.set_bone_pose_rotation(idx, rest_q * Quaternion.from_euler(euler_rad))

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
