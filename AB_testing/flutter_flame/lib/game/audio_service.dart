import 'package:flame_audio/flame_audio.dart';

class AudioService {
  bool bgmEnabled = true;
  bool sfxEnabled = true;
  String? _currentBgm;

  Future<void> init() async {
    try {
      await FlameAudio.bgm.initialize();
    } catch (_) {}
  }

  void playBgm(String assetRelativeToAudio) {
    if (_currentBgm == assetRelativeToAudio && FlameAudio.bgm.isPlaying) {
      return;
    }
    _currentBgm = assetRelativeToAudio;
    if (!bgmEnabled) return;
    try {
      FlameAudio.bgm.play(assetRelativeToAudio, volume: 0.45);
    } catch (_) {}
  }

  void setBgmEnabled(bool enabled) {
    bgmEnabled = enabled;
    try {
      if (!enabled) {
        FlameAudio.bgm.pause();
      } else if (_currentBgm != null) {
        FlameAudio.bgm.play(_currentBgm!, volume: 0.45);
      }
    } catch (_) {}
  }

  void playSfx(String assetRelativeToAudio, {double volume = 0.85}) {
    if (!sfxEnabled) return;
    try {
      FlameAudio.play(assetRelativeToAudio, volume: volume);
    } catch (_) {}
  }

  void dispose() {
    try {
      FlameAudio.bgm.dispose();
    } catch (_) {}
  }
}
