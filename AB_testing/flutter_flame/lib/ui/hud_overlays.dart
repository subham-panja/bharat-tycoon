import 'package:flutter/material.dart';
import '../game/bharat_flame_game.dart';
import '../game/tycoon_state.dart';

const _saffron = Color(0xFFFF6B00);
const _marigold = Color(0xFFF4B400);
const _emerald = Color(0xFF16A34A);
const _navy = Color(0xFF1A243B);
const _cream = Color(0xFFFFF8EC);
const _espresso = Color(0xFF2F1A0C);

class BharatOverlays extends StatelessWidget {
  final BharatFlameGame game;
  const BharatOverlays({required this.game});

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: game.state,
      builder: (context, _) {
        final s = game.state;
        return Stack(
          children: [
            if (s.phase == ScreenPhase.home) _HomeOverlay(game: game),
            if (s.phase == ScreenPhase.playing || s.phase == ScreenPhase.paused)
              _GameplayHud(game: game),
            if (s.phase == ScreenPhase.paused) _PauseOverlay(game: game),
            if (s.modal != ActiveModal.none) _ModalOverlay(game: game),
          ],
        );
      },
    );
  }
}

class _HomeOverlay extends StatelessWidget {
  final BharatFlameGame game;
  const _HomeOverlay({required this.game});

  @override
  Widget build(BuildContext context) {
    final s = game.state;
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          stops: [0.0, 0.34, 0.74, 1.0],
          colors: [Color(0x55160E09), Color(0x00160E09), Color(0x00160E09), Color(0x88160E09)],
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      _HomeTopPill('assets/ui/icons/icon_rupee_coin.png', formatINR(s.rupees)),
                      const SizedBox(width: 8),
                      _HomeTopPill('assets/ui/icons/icon_gem.png', '${s.gems}'),
                    ],
                  ),
                  const SizedBox(height: 8),
                  // Ornate Arched Crest matching Concept 01
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 14),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [Color(0xFF223452), Color(0xFF131F34)],
                      ),
                      borderRadius: const BorderRadius.vertical(
                        top: Radius.elliptical(140, 42),
                        bottom: Radius.circular(24),
                      ),
                      border: Border.all(color: _marigold, width: 3.5),
                      boxShadow: const [
                        BoxShadow(color: Color(0x88000000), blurRadius: 20, offset: Offset(0, 10)),
                      ],
                    ),
                    child: Column(
                      children: [
                        const Text(
                          'BHARAT\nTYCOON',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: Color(0xFFFFD95A),
                            fontSize: 28,
                            height: 0.98,
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1.4,
                            shadows: [Shadow(color: Color(0xFF7C2D12), offset: Offset(0, 3), blurRadius: 0)],
                          ),
                        ),
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 4),
                          decoration: BoxDecoration(
                            gradient: const LinearGradient(colors: [Color(0xFFF59E0B), Color(0xFFC2410C)]),
                            borderRadius: BorderRadius.circular(999),
                            border: Border.all(color: const Color(0xFFFEF08A), width: 1.8),
                          ),
                          child: const Text(
                            'CHAI TO IPO',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 2.2,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Column(
              children: [
                Container(
                  width: 265,
                  height: 58,
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [Color(0xFF4ADE80), Color(0xFF16A34A), Color(0xFF15803D)],
                    ),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: const Color(0xFFFEF08A), width: 3),
                    boxShadow: const [BoxShadow(color: Color(0x8815803D), blurRadius: 18, offset: Offset(0, 6))],
                  ),
                  child: Material(
                    color: Colors.transparent,
                    child: InkWell(
                      borderRadius: BorderRadius.circular(18),
                      onTap: game.startPlay,
                      child: Center(
                        child: Text(
                          s.customersServed > 0 ? 'CONTINUE ▶' : 'PLAY ▶',
                          style: const TextStyle(color: Colors.white, fontSize: 23, fontWeight: FontWeight.w900, letterSpacing: 1.8),
                        ),
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [Color(0xFF25334D), Color(0xFF182235)],
                    ),
                    borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
                    border: Border(top: BorderSide(color: _marigold, width: 2)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _HomeDockTile('assets/ui/icons/icon_zones_map.png', 'Zones', () => game.openModal(ActiveModal.zones)),
                      _HomeDockTile('assets/ui/icons/icon_garage_auto.png', 'Garage', () => game.openModal(ActiveModal.garage)),
                      _HomeDockTile('assets/ui/icons/icon_calendar_7day.png', 'Calendar', () => game.openModal(ActiveModal.loginRewards)),
                      _HomeDockTile('assets/ui/icons/icon_vip_crown.png', 'Pitch Deal', () => game.openModal(ActiveModal.deal)),
                    ],
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _HomeTopPill extends StatelessWidget {
  final String icon;
  final String text;
  const _HomeTopPill(this.icon, this.text);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(
        color: _navy.withValues(alpha: 0.92),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: _marigold, width: 2),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Image.asset(icon, width: 20, height: 20),
          const SizedBox(width: 6),
          Text(text, style: const TextStyle(color: _cream, fontSize: 13, fontWeight: FontWeight.w900)),
        ],
      ),
    );
  }
}

class _HomeDockTile extends StatelessWidget {
  final String icon;
  final String label;
  final VoidCallback onTap;
  const _HomeDockTile(this.icon, this.label, this.onTap);

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 76,
        padding: const EdgeInsets.symmetric(vertical: 7),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.08),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: const Color(0x55FFE8A0), width: 1.5),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Image.asset(icon, width: 28, height: 28),
            const SizedBox(height: 3),
            Text(label, style: const TextStyle(color: _cream, fontSize: 11, fontWeight: FontWeight.w800)),
          ],
        ),
      ),
    );
  }
}

class _GameplayHud extends StatelessWidget {
  final BharatFlameGame game;
  const _GameplayHud({required this.game});

  @override
  Widget build(BuildContext context) {
    final s = game.state;
    final zone = s.currentZone;
    final nextPad = s.currentPads.where((p) => !p.unlocked).firstOrNull;

    return SafeArea(
      child: Stack(
        children: [
          if (s.phase == ScreenPhase.playing && s.modal == ActiveModal.none)
            Positioned.fill(
              top: 88,
              bottom: 86,
              child: _DynamicFloatingJoystick(game: game),
            ),
          // Top Warm Ivory Currency Pills + Centered Crimson Stage Ribbon (Concepts 03 & 14)
          Positioned(
            top: 6,
            left: 10,
            right: 10,
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        _CreamStatPill(
                          icon: 'assets/ui/icons/icon_rupee_coin.png',
                          value: formatINR(s.rupees),
                          sub: '+${formatINR(s.incomePerSec)}/s',
                          borderColor: _emerald,
                          subColor: const Color(0xFF15803D),
                        ),
                        const SizedBox(width: 5),
                        _CreamStatPill(
                          icon: 'assets/ui/icons/icon_gem.png',
                          value: '${s.gems}',
                          sub: 'Gems',
                          borderColor: const Color(0xFF38BDF8),
                        ),
                        const SizedBox(width: 5),
                        _CreamStatPill(
                          icon: 'assets/ui/icons/icon_chai_kulhad.png',
                          value: '${s.carriedItems}/${s.carryCapacity}',
                          sub: zone.productName.split(' ').first,
                          borderColor: const Color(0xFFD97706),
                        ),
                        const SizedBox(width: 5),
                        _CreamStatPill(
                          icon: 'assets/ui/icons/icon_ipo_bell.png',
                          value: '${s.founderEquity}%',
                          sub: 'Equity',
                          borderColor: _marigold,
                          subColor: const Color(0xFFB45309),
                        ),
                      ],
                    ),
                    GestureDetector(
                      onTap: () => game.setPaused(true),
                      child: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: _cream,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: const Color(0xFFC9973B), width: 2),
                        ),
                        alignment: Alignment.center,
                        child: const Text('❚❚', style: TextStyle(color: _espresso, fontWeight: FontWeight.w900, fontSize: 15)),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(colors: [Color(0xFFDC2626), Color(0xFF991B1B)]),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: const Color(0xFFFDE047), width: 2),
                    boxShadow: const [BoxShadow(color: Color(0x44000000), blurRadius: 8)],
                  ),
                  child: Text(
                    'Stage ${s.activeZoneId + 1}: ${zone.name}',
                    style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w900),
                  ),
                ),
                if (s.riskEvent != RiskEventKind.none) ...[
                  const SizedBox(height: 6),
                  GestureDetector(
                    onTap: () {
                      if (s.riskEvent == RiskEventKind.investorVan) game.openModal(ActiveModal.deal);
                    },
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(colors: [Color(0xFFF59E0B), Color(0xFFB45309)]),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: const Color(0xFFFEF08A), width: 2),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            switch (s.riskEvent) {
                              RiskEventKind.vipRush => '★ VIP RUSH — 5x CASH!',
                              RiskEventKind.investorVan => '★ INVESTOR VAN — TAP TO PITCH!',
                              _ => '★ DIWALI SURGE — 2x FOOTFALL!',
                            },
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12),
                          ),
                          const SizedBox(width: 8),
                          Text('${s.riskEventTimer.ceil()}s', style: const TextStyle(color: Color(0xFFFEF08A), fontWeight: FontWeight.w900, fontSize: 12)),
                        ],
                      ),
                    ),
                  ),
                ],
                if (nextPad != null) ...[
                  const SizedBox(height: 5),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(color: const Color(0xAA1F140E), borderRadius: BorderRadius.circular(8)),
                    child: Text(
                      'Next Pad: ${nextPad.label} (${formatINR(nextPad.remaining)} left)',
                      style: const TextStyle(color: Color(0xFFFFE5B4), fontSize: 10, fontWeight: FontWeight.w700),
                    ),
                  ),
                ],
                for (final t in s.toasts)
                  Container(
                    margin: const EdgeInsets.only(top: 4),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: t.positive ? _emerald : const Color(0xFFB71C1C),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(t.text, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                  ),
              ],
            ),
          ),

          // Right Golden 2x Cash & Quick Actions (Concept 03)
          Positioned(
            right: 10,
            top: 220,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                GestureDetector(
                  onTap: game.activate2xBoost,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(colors: [Color(0xFFFACC15), Color(0xFFCA8A04)]),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFFEF08A), width: 2),
                      boxShadow: const [BoxShadow(color: Color(0x55000000), blurRadius: 8)],
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Image.asset('assets/ui/icons/icon_2x_boost.png', width: 24, height: 24),
                        const SizedBox(width: 5),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('2x', style: TextStyle(color: Color(0xFF3B1D06), fontSize: 14, fontWeight: FontWeight.w900, height: 1)),
                            Text(
                              s.boost2xTimer > 0 ? '${s.boost2xTimer.ceil()}s' : 'CASH',
                              style: const TextStyle(color: Color(0xFF3B1D06), fontSize: 9, fontWeight: FontWeight.w900),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                GestureDetector(
                  onTap: game.activateSpeedBoost,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: s.speedBoostTimer > 0 ? const Color(0xFF0284C7) : _cream,
                      borderRadius: BorderRadius.circular(999),
                      border: Border.all(color: const Color(0xFFC9973B), width: 1.8),
                    ),
                    child: Text(
                      s.speedBoostTimer > 0 ? '⚡ ${s.speedBoostTimer.ceil()}s' : '⚡ SPRINT',
                      style: TextStyle(color: s.speedBoostTimer > 0 ? Colors.white : _espresso, fontSize: 10, fontWeight: FontWeight.w900),
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                GestureDetector(
                  onTap: () => game.openModal(ActiveModal.deal),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: _cream,
                      borderRadius: BorderRadius.circular(999),
                      border: Border.all(color: const Color(0xFFC9973B), width: 1.8),
                    ),
                    child: const Text('★ DEAL', style: TextStyle(color: _espresso, fontSize: 10, fontWeight: FontWeight.w900)),
                  ),
                ),
              ],
            ),
          ),

          // Warm Cream Bottom Navigation Dock with Colorful Square Tiles (Concept 14)
          Positioned(
            left: 10,
            right: 10,
            bottom: 8,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 7),
              decoration: BoxDecoration(
                color: const Color(0xF5FFF8EC),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFFC9973B), width: 2.2),
                boxShadow: const [BoxShadow(color: Color(0x55221208), blurRadius: 16)],
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _ColorTile('assets/ui/icons/icon_zones_map.png', 'Zones', const Color(0xFF0284C7), () => game.openModal(ActiveModal.zones)),
                  _ColorTile('assets/ui/icons/icon_garage_auto.png', 'Garage', const Color(0xFFEA580C), () => game.openModal(ActiveModal.garage)),
                  _ColorTile('assets/ui/icons/icon_calendar_7day.png', '7-Day', const Color(0xFF0D9488), () => game.openModal(ActiveModal.loginRewards)),
                  _ColorTile('assets/ui/icons/icon_ipo_bell.png', 'IPO', _emerald, () => game.openModal(ActiveModal.ipo)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _DynamicFloatingJoystick extends StatefulWidget {
  final BharatFlameGame game;
  const _DynamicFloatingJoystick({required this.game});

  @override
  State<_DynamicFloatingJoystick> createState() => _DynamicFloatingJoystickState();
}

class _DynamicFloatingJoystickState extends State<_DynamicFloatingJoystick> {
  static const double _maxRadius = 52.0;
  int? _pointerId;
  Offset _origin = Offset.zero;
  Offset _knobOffset = Offset.zero;

  void _clear() {
    if (_pointerId != null || _knobOffset != Offset.zero) {
      setState(() {
        _pointerId = null;
        _knobOffset = Offset.zero;
      });
    }
    widget.game.setJoystickVector(0, 0);
  }

  @override
  void deactivate() {
    widget.game.setJoystickVector(0, 0);
    super.deactivate();
  }

  @override
  Widget build(BuildContext context) {
    return Listener(
      behavior: HitTestBehavior.translucent,
      onPointerDown: (e) {
        if (_pointerId != null) return;
        setState(() {
          _pointerId = e.pointer;
          _origin = e.localPosition;
          _knobOffset = Offset.zero;
        });
      },
      onPointerMove: (e) {
        if (e.pointer != _pointerId) return;
        final delta = e.localPosition - _origin;
        final dist = delta.distance;
        final clamped = dist > _maxRadius ? (delta / dist) * _maxRadius : delta;
        setState(() => _knobOffset = clamped);
        widget.game.setJoystickVector(clamped.dx / _maxRadius, clamped.dy / _maxRadius);
      },
      onPointerUp: (e) {
        if (e.pointer == _pointerId) _clear();
      },
      onPointerCancel: (e) {
        if (e.pointer == _pointerId) _clear();
      },
      child: _pointerId == null
          ? const SizedBox.expand()
          : CustomPaint(
              painter: _FloatingJoystickPainter(origin: _origin, knobOffset: _knobOffset),
              child: const SizedBox.expand(),
            ),
    );
  }
}

class _FloatingJoystickPainter extends CustomPainter {
  final Offset origin;
  final Offset knobOffset;
  const _FloatingJoystickPainter({required this.origin, required this.knobOffset});

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawCircle(origin, 58, Paint()..color = const Color(0x55192238));
    canvas.drawCircle(
      origin,
      58,
      Paint()
        ..color = const Color(0xE0FFF8EC)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3,
    );
    final knobCenter = origin + knobOffset;
    canvas.drawCircle(knobCenter, 24, Paint()..color = const Color(0xFFF4B400));
    canvas.drawCircle(
      knobCenter,
      24,
      Paint()
        ..color = const Color(0xFFFFF8EC)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3,
    );
  }

  @override
  bool shouldRepaint(covariant _FloatingJoystickPainter oldDelegate) =>
      oldDelegate.origin != origin || oldDelegate.knobOffset != knobOffset;
}

class _CreamStatPill extends StatelessWidget {
  final String icon;
  final String value;
  final String sub;
  final Color borderColor;
  final Color? subColor;
  const _CreamStatPill({
    required this.icon,
    required this.value,
    required this.sub,
    required this.borderColor,
    this.subColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFFFFFDF8), Color(0xFFF5EAD4)]),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: borderColor, width: 2),
        boxShadow: const [BoxShadow(color: Color(0x332A1608), blurRadius: 6, offset: Offset(0, 2))],
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Image.asset(icon, width: 20, height: 20),
          const SizedBox(width: 5),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(value, style: const TextStyle(color: _espresso, fontSize: 13, fontWeight: FontWeight.w900, height: 1.05)),
              Text(sub, style: TextStyle(color: subColor ?? const Color(0xFF7C5128), fontSize: 9, fontWeight: FontWeight.w800, height: 1.05)),
            ],
          ),
        ],
      ),
    );
  }
}

class _ColorTile extends StatelessWidget {
  final String icon;
  final String label;
  final Color tileColor;
  final VoidCallback onTap;
  const _ColorTile(this.icon, this.label, this.tileColor, this.onTap);

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 74,
        padding: const EdgeInsets.symmetric(vertical: 5),
        decoration: BoxDecoration(
          color: tileColor,
          borderRadius: BorderRadius.circular(13),
          border: Border.all(color: const Color(0x55000000), width: 1.5),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Image.asset(icon, width: 24, height: 24),
            const SizedBox(height: 2),
            Text(label, style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w900)),
          ],
        ),
      ),
    );
  }
}

class _PauseOverlay extends StatelessWidget {
  final BharatFlameGame game;
  const _PauseOverlay({required this.game});

  @override
  Widget build(BuildContext context) {
    final s = game.state;
    return Container(
      color: const Color(0xCC0C0E18),
      alignment: Alignment.center,
      child: Container(
        width: 310,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: const Color(0xFF1D263B),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: _marigold, width: 2.5),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('GAME PAUSED', style: TextStyle(color: Color(0xFFFFD95A), fontSize: 22, fontWeight: FontWeight.w900)),
            const SizedBox(height: 6),
            Text('Served: ${s.customersServed} • Equity: ${s.founderEquity}%', style: const TextStyle(color: _cream, fontSize: 13)),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: _emerald),
                onPressed: () => game.setPaused(false),
                child: const Text('RESUME', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: game.toggleBgm,
                    child: Text(s.bgmEnabled ? 'BGM: ON' : 'BGM: OFF', style: const TextStyle(color: _cream)),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton(
                    onPressed: game.toggleSfx,
                    child: Text(s.sfxEnabled ? 'SFX: ON' : 'SFX: OFF', style: const TextStyle(color: _cream)),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: game.returnHome,
                child: const Text('MAIN MENU', style: TextStyle(color: _marigold)),
              ),
            ),
            TextButton(
              onPressed: game.resetAll,
              child: const Text('Reset Save Data', style: TextStyle(color: Color(0xFFFF8A80))),
            ),
          ],
        ),
      ),
    );
  }
}

class _ModalOverlay extends StatelessWidget {
  final BharatFlameGame game;
  const _ModalOverlay({required this.game});

  @override
  Widget build(BuildContext context) {
    final s = game.state;
    final title = switch (s.modal) {
      ActiveModal.zones => 'INDIAN BUSINESS ZONES',
      ActiveModal.garage => 'STATUS GARAGE',
      ActiveModal.loginRewards => '7-DAY LOGIN REWARDS',
      ActiveModal.deal => 'DEAL NEGOTIATION',
      ActiveModal.ipo => 'DALAL STREET IPO 🔔',
      ActiveModal.none => '',
    };

    return Container(
      color: const Color(0xCC0C0E18),
      padding: const EdgeInsets.all(16),
      alignment: Alignment.center,
      child: Container(
        height: 490,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF222B42), Color(0xFF161D30)]),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: const Color(0xFFC9973B), width: 2.5),
        ),
        child: Column(
          children: [
            Container(
              height: 5,
              margin: const EdgeInsets.only(bottom: 10),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(4),
                gradient: const LinearGradient(colors: [_saffron, _marigold, _emerald, _marigold, _saffron]),
              ),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: const TextStyle(color: _cream, fontSize: 17, fontWeight: FontWeight.w900)),
                Row(
                  children: [
                    if (s.modal == ActiveModal.deal)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        margin: const EdgeInsets.only(right: 6),
                        decoration: BoxDecoration(color: const Color(0xFFF97316), borderRadius: BorderRadius.circular(999)),
                        child: const Text('⏱ 10s', style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w900)),
                      ),
                    GestureDetector(
                      onTap: game.closeModal,
                      child: Container(
                        width: 30,
                        height: 30,
                        decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(8)),
                        alignment: Alignment.center,
                        child: const Text('✕', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                      ),
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 10),
            Expanded(
              child: switch (s.modal) {
                ActiveModal.zones => ListView.separated(
                    itemCount: BharatData.zones.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (_, idx) {
                      final z = BharatData.zones[idx];
                      final owned = s.unlockedZoneIds.contains(z.id);
                      final active = s.activeZoneId == z.id;
                      return _RowCard(
                        title: '${z.name} (${z.city})',
                        subtitle: '${z.productName} • Base ${formatINR(z.baseOrderValue)}',
                        btnText: active ? 'ACTIVE' : (owned ? 'VISIT' : formatINR(z.unlockCost)),
                        btnColor: active ? _emerald : (owned ? _saffron : const Color(0xFF475569)),
                        onPressed: () => game.selectOrUnlockZone(z.id),
                      );
                    },
                  ),
                ActiveModal.garage => ListView.separated(
                    itemCount: BharatData.vehicles.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (_, idx) {
                      final v = BharatData.vehicles[idx];
                      final owned = s.ownedVehicleIds.contains(v.id);
                      final equipped = s.equippedVehicleId == v.id;
                      return _RowCard(
                        title: v.name,
                        subtitle: '+${(v.profitBonus * 100).round()}% Profit • +${v.speedBonus.round()} Speed',
                        btnText: equipped ? 'PARKED' : (owned ? 'EQUIP' : formatINR(v.cost)),
                        btnColor: equipped ? _emerald : _saffron,
                        onPressed: () => game.buyOrEquipVehicle(v.id),
                      );
                    },
                  ),
                ActiveModal.loginRewards => Column(
                    children: [
                      Expanded(
                        child: Column(
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  for (var i = 0; i < 4; i++)
                                    Expanded(child: _DayCard(idx: i, claimed: i < s.loginDayClaimed, current: i == s.loginDayClaimed, onTap: game.claimLoginReward)),
                                ],
                              ),
                            ),
                            const SizedBox(height: 8),
                            Expanded(
                              child: Row(
                                children: [
                                  for (var i = 4; i < 6; i++)
                                    Expanded(child: _DayCard(idx: i, claimed: i < s.loginDayClaimed, current: i == s.loginDayClaimed, onTap: game.claimLoginReward)),
                                  Expanded(flex: 2, child: _DayCard(idx: 6, claimed: 6 < s.loginDayClaimed, current: 6 == s.loginDayClaimed, isDay7: true, onTap: game.claimLoginReward)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      SizedBox(
                        width: double.infinity,
                        height: 48,
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFF97316), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                          onPressed: s.loginDayClaimed < BharatData.loginRewards.length ? game.claimLoginReward : null,
                          child: const Text('CLAIM REWARD', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 15)),
                        ),
                      ),
                    ],
                  ),
                ActiveModal.deal => Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        'Lock the needle in SWEET SPOT for ${formatINR(s.dealStake * 3.0)}!',
                        textAlign: TextAlign.center,
                        style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 13),
                      ),
                      const SizedBox(height: 16),
                      const Text('SWEET SPOT', style: TextStyle(color: Color(0xFF4ADE80), fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 1.5)),
                      const SizedBox(height: 6),
                      LayoutBuilder(
                        builder: (_, constraints) {
                          final w = constraints.maxWidth;
                          return Container(
                            height: 26,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(999),
                              border: Border.all(color: _cream, width: 2),
                              gradient: const LinearGradient(
                                stops: [0.0, 0.18, 0.40, 0.60, 0.82, 1.0],
                                colors: [Color(0xFFEF4444), Color(0xFFFACC15), Color(0xFF22C55E), Color(0xFF22C55E), Color(0xFFFACC15), Color(0xFFEF4444)],
                              ),
                            ),
                            child: Stack(
                              children: [
                                Positioned(
                                  left: (w - 10) * s.dealCursor.clamp(0, 1),
                                  width: 10,
                                  top: -3,
                                  bottom: -3,
                                  child: Container(decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(4))),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                      const SizedBox(height: 6),
                      const Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('LOW', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 11, fontWeight: FontWeight.w800)),
                          Text('OPTIMAL', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 11, fontWeight: FontWeight.w800)),
                          Text('HIGH', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 11, fontWeight: FontWeight.w800)),
                        ],
                      ),
                      const SizedBox(height: 20),
                      SizedBox(
                        width: double.infinity,
                        height: 50,
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(backgroundColor: _emerald, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
                          onPressed: game.lockDealPitch,
                          child: const Text('LOCK DEAL', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 16)),
                        ),
                      ),
                    ],
                  ),
                ActiveModal.ipo => Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(colors: [Color(0xFF16A34A), Color(0xFF14532D)]),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: _marigold, width: 2),
                        ),
                        child: Text(
                          '✦ +${s.pendingEquity}% Founder Equity ✦',
                          style: const TextStyle(color: Color(0xFFFEF08A), fontSize: 18, fontWeight: FontWeight.w900),
                        ),
                      ),
                      const SizedBox(height: 10),
                      const Text('LISTING DAY BONUS • BOMBAY STOCK EXCHANGE', style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 11, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 8),
                      Text('Lifetime Revenue: ${formatINR(s.lifetimeRevenue)}', style: const TextStyle(color: _cream, fontWeight: FontWeight.bold, fontSize: 14)),
                      if (s.pendingEquity <= 0) ...[
                        const SizedBox(height: 4),
                        const Text('Reach ₹50K lifetime revenue to go public!', style: TextStyle(color: Color(0xFFFCA5A5), fontWeight: FontWeight.w700, fontSize: 12)),
                      ],
                      const SizedBox(height: 18),
                      SizedBox(
                        width: double.infinity,
                        height: 52,
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(backgroundColor: _marigold, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
                          onPressed: s.pendingEquity > 0 ? game.launchIpo : null,
                          child: const Text('🔔 RING IPO BELL', style: TextStyle(color: Color(0xFF3A1A05), fontWeight: FontWeight.w900, fontSize: 16)),
                        ),
                      ),
                    ],
                  ),
                ActiveModal.none => const SizedBox.shrink(),
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _DayCard extends StatelessWidget {
  final int idx;
  final bool claimed;
  final bool current;
  final bool isDay7;
  final VoidCallback onTap;
  const _DayCard({required this.idx, required this.claimed, required this.current, this.isDay7 = false, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final (day, amt) = BharatData.loginRewards[idx];
    return GestureDetector(
      onTap: current ? onTap : null,
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 3),
        padding: const EdgeInsets.all(6),
        decoration: BoxDecoration(
          color: isDay7 ? const Color(0x44F4B400) : (current ? const Color(0x33F97316) : Colors.white.withValues(alpha: 0.06)),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: claimed ? _emerald : (isDay7 ? _marigold : (current ? const Color(0xFFF97316) : const Color(0xFF475569))),
            width: 2,
          ),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(day.toUpperCase(), style: const TextStyle(color: Color(0xFFFFD95A), fontSize: 10, fontWeight: FontWeight.w900)),
            const SizedBox(height: 4),
            Image.asset(
              isDay7
                  ? 'assets/ui/icons/icon_vip_crown.png'
                  : (idx == 1 || idx == 4 ? 'assets/ui/icons/icon_gem.png' : 'assets/ui/icons/icon_rupee_coin.png'),
              width: 24,
              height: 24,
            ),
            const SizedBox(height: 4),
            Text(
              isDay7
                  ? 'Rare Manager'
                  : (idx == 1 ? '15 Gems' : (idx == 4 ? '50 Gems' : formatINR(amt))),
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w800),
            ),
            Text(claimed ? '✓ Claimed' : (current ? 'Ready' : ''), style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 9)),
          ],
        ),
      ),
    );
  }
}

class _RowCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final String btnText;
  final Color btnColor;
  final VoidCallback? onPressed;

  const _RowCard({
    required this.title,
    required this.subtitle,
    required this.btnText,
    required this.btnColor,
    this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white.withValues(alpha: 0.14)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(color: _cream, fontWeight: FontWeight.bold)),
                Text(subtitle, style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 12)),
              ],
            ),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: btnColor),
            onPressed: onPressed,
            child: Text(btnText, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }
}
