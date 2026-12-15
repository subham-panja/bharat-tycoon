extends Node
## Centralized AudioManager loading all real .ogg BGM and SFX from res://assets/audio/.

var bgm_muted: bool = false
var sfx_muted: bool = false

var _bgm_player: AudioStreamPlayer
var _amb_player: AudioStreamPlayer
var _sfx_pool: Array[AudioStreamPlayer] = []
var _sfx_cursor: int = 0
var _stream_cache: Dictionary = {}

const SFX_POOL_SIZE := 10

const BGM_MAP := {
	"zone_01_chai_tapri": "res://assets/audio/bgm/bgm_stage1_tapri.ogg",
	"zone_02_kirana_store": "res://assets/audio/bgm/bgm_stage2_kirana.ogg",
	"zone_03_surat_textile": "res://assets/audio/bgm/bgm_stage3_surat.ogg",
	"zone_04_bengaluru_tech": "res://assets/audio/bgm/bgm_stage4_bengaluru.ogg",
	"zone_05_dalal_street_ipo": "res://assets/audio/bgm/bgm_stage4_bengaluru.ogg",
	"festival": "res://assets/audio/bgm/bgm_festival_surge.ogg",
}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_bgm_player = AudioStreamPlayer.new()
	_bgm_player.volume_db = -8.0
	add_child(_bgm_player)

	_amb_player = AudioStreamPlayer.new()
	_amb_player.volume_db = -18.0
	add_child(_amb_player)

	for i in range(SFX_POOL_SIZE):
		var p := AudioStreamPlayer.new()
		p.volume_db = -3.0
		add_child(p)
		_sfx_pool.append(p)

	EventBus.zone_unlocked.connect(func(zid: String): play_bgm_for_zone(zid); play_sfx("sfx_zone_unlock_fanfare"))
	EventBus.vehicle_unlocked.connect(_on_vehicle_unlocked)
	EventBus.risk_event_started.connect(_on_risk_event_started)
	EventBus.risk_event_ended.connect(_on_risk_event_ended)

func start_street_ambience() -> void:
	var amb := _load_stream("res://assets/audio/bgm/amb_indian_street.ogg")
	if amb and not _amb_player.playing:
		_amb_player.stream = amb
		_amb_player.play()
	_apply_mute_state()

func play_bgm_for_zone(zone_id: String) -> void:
	var path: String = BGM_MAP.get(zone_id, BGM_MAP["zone_01_chai_tapri"])
	var stream := _load_stream(path)
	if stream == null:
		return
	if _bgm_player.stream == stream and _bgm_player.playing:
		return
	_bgm_player.stream = stream
	_bgm_player.play()
	_apply_mute_state()

func play_sfx(sfx_name: String, pitch_jitter: float = 0.06, volume_offset_db: float = 0.0) -> void:
	if sfx_muted:
		return
	var path := "res://assets/audio/sfx/%s.ogg" % sfx_name
	var stream := _load_stream(path)
	if stream == null:
		return
	var player := _sfx_pool[_sfx_cursor]
	_sfx_cursor = (_sfx_cursor + 1) % SFX_POOL_SIZE
	player.stream = stream
	player.pitch_scale = randf_range(1.0 - pitch_jitter, 1.0 + pitch_jitter)
	player.volume_db = -3.0 + volume_offset_db
	player.play()

func toggle_bgm_mute() -> bool:
	bgm_muted = not bgm_muted
	_apply_mute_state()
	return bgm_muted

func toggle_sfx_mute() -> bool:
	sfx_muted = not sfx_muted
	return sfx_muted

func _apply_mute_state() -> void:
	_bgm_player.volume_db = -80.0 if bgm_muted else -8.0
	_amb_player.volume_db = -80.0 if bgm_muted else -18.0

func _load_stream(path: String) -> AudioStream:
	if _stream_cache.has(path):
		return _stream_cache[path]
	if not ResourceLoader.exists(path):
		return null
	var res := load(path) as AudioStream
	if res:
		_stream_cache[path] = res
	return res

func _on_vehicle_unlocked(tier: int, _vname: String) -> void:
	var map := {
		1: "sfx_veh_cycle_bell",
		2: "sfx_veh_auto_horn",
		3: "sfx_veh_bullet_rev",
		4: "sfx_veh_suv_lock",
		5: "sfx_veh_heli_blades",
	}
	play_sfx(map.get(tier, "sfx_pad_unlock_pop"), 0.03)

func _on_risk_event_started(event_type: String, _dur: float, _payload: Dictionary) -> void:
	match event_type:
		"vip_rush":
			play_sfx("sfx_vip_horn", 0.02)
		"festival_surge":
			play_sfx("sfx_festival_diwali", 0.02)
			play_bgm_for_zone("festival")
		"investor_van":
			play_sfx("sfx_investor_van", 0.02)
		"deal_negotiation":
			play_sfx("sfx_deal_tick", 0.02)

func _on_risk_event_ended(event_type: String, success: bool, _reward: float) -> void:
	if event_type == "festival_surge":
		play_bgm_for_zone("zone_01_chai_tapri")
	elif event_type == "deal_negotiation":
		play_sfx("sfx_deal_success" if success else "sfx_deal_miss", 0.02)
