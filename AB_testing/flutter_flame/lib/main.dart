import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'game/audio_service.dart';
import 'game/bharat_flame_game.dart';
import 'game/tycoon_state.dart';
import 'ui/glb_stage_view.dart';
import 'ui/hud_overlays.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const BharatTycoonApp());
}

class BharatTycoonApp extends StatefulWidget {
  const BharatTycoonApp({super.key});

  @override
  State<BharatTycoonApp> createState() => _BharatTycoonAppState();
}

class _BharatTycoonAppState extends State<BharatTycoonApp> {
  late final TycoonState _state;
  late final AudioService _audio;
  late final BharatFlameGame _game;

  @override
  void initState() {
    super.initState();
    _state = TycoonState();
    _audio = AudioService();
    _game = BharatFlameGame(state: _state, audio: _audio);
  }

  @override
  void dispose() {
    _audio.dispose();
    _state.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Bharat Tycoon: Chai to IPO',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF1A0F0A),
      ),
      home: Scaffold(
        body: Stack(
          children: [
            GlbStageView(state: _state),
            GameWidget(game: _game),
            BharatOverlays(game: _game),
          ],
        ),
      ),
    );
  }
}
