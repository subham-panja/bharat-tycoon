import 'package:flutter/material.dart';
import '../game/bharat_flame_game.dart';
import '../game/tycoon_state.dart';

const _saffron = Color(0xFFFF6B00);
const _marigold = Color(0xFFFFB703);
const _emerald = Color(0xFF138808);
const _darkWood = Color(0xE61F140E);
const _cream = Color(0xFFFFF8EE);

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
            if (s.modal != ActiveModal.none && s.phase == ScreenPhase.playing)
              _ModalOverlay(game: game),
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
          stops: [0.0, 0.25, 0.72, 1.0],
          colors: [Color(0x661A0E08), Color(0x001A0E08), Color(0x001A0E08), Color(0xAA1A0E08)],
        ),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 34),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 14),
            decoration: BoxDecoration(
              color: const Color(0xE83B1D0F),
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: _marigold, width: 2.5),
            ),
            child: Column(
              children: [
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Image.asset('assets/ui/icons/icon_chai_kulhad.png', width: 44, height: 44),
                    const SizedBox(width: 10),
                    const Text(
                      'BHARAT TYCOON',
                      style: TextStyle(
                        color: _marigold,
                        fontSize: 25,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.4,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  decoration: BoxDecoration(
                    color: _saffron,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Text(
                    'CHAI TO IPO',
                    style: TextStyle(
                      color: _cream,
                      fontSize: 13,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 3,
                    ),
                  ),
                ),
              ],
            ),
          ),
          Column(
            children: [
              SizedBox(
                width: 260,
                height: 58,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _emerald,
                    side: const BorderSide(color: _marigold, width: 2),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                  ),
                  onPressed: game.startPlay,
                  child: Text(
                    s.customersServed > 0 ? 'CONTINUE ▶' : 'PLAY ▶',
                    style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900, letterSpacing: 1.5),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  OutlinedButton(
                    style: OutlinedButton.styleFrom(backgroundColor: const Color(0xAA1F140E)),
                    onPressed: game.toggleBgm,
                    child: Text(s.bgmEnabled ? 'Music: ON' : 'Music: OFF', style: const TextStyle(color: _cream)),
                  ),
                  const SizedBox(width: 12),
                  OutlinedButton(
                    style: OutlinedButton.styleFrom(backgroundColor: const Color(0xAA1F140E)),
                    onPressed: game.toggleSfx,
                    child: Text(s.sfxEnabled ? 'SFX: ON' : 'SFX: OFF', style: const TextStyle(color: _cream)),
                  ),
                ],
              ),
            ],
          ),
        ],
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
          // Top Bar
          Positioned(
            top: 8,
            left: 10,
            right: 10,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: _darkWood,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: _marigold, width: 1.5),
                      ),
                      child: Row(
                        children: [
                          Image.asset('assets/ui/icons/icon_rupee_coin.png', width: 28, height: 28),
                          const SizedBox(width: 8),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(formatINR(s.rupees), style: const TextStyle(color: _cream, fontSize: 16, fontWeight: FontWeight.w900)),
                              Text('${formatINR(s.incomePerSec)}/s', style: const TextStyle(color: Color(0xFF9DF59C), fontSize: 11, fontWeight: FontWeight.w600)),
                            ],
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(color: _darkWood, borderRadius: BorderRadius.circular(12)),
                      child: Column(
                        children: [
                          Text(zone.name, style: const TextStyle(color: _marigold, fontSize: 12, fontWeight: FontWeight.bold)),
                          Text('Tray ${s.carriedItems}/${s.carryCapacity}', style: const TextStyle(color: _cream, fontSize: 11)),
                        ],
                      ),
                    ),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: _darkWood,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: () => game.setPaused(true),
                      child: const Text('II', style: TextStyle(color: _marigold, fontWeight: FontWeight.w900)),
                    ),
                  ],
                ),
                if (s.riskEvent != RiskEventKind.none) ...[
                  const SizedBox(height: 8),
                  GestureDetector(
                    onTap: () {
                      if (s.riskEvent == RiskEventKind.investorVan) game.openModal(ActiveModal.deal);
                    },
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      decoration: BoxDecoration(color: _saffron, borderRadius: BorderRadius.circular(12)),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            switch (s.riskEvent) {
                              RiskEventKind.vipRush => 'VIP RUSH — Serve Politician for 5x!',
                              RiskEventKind.investorVan => 'INVESTOR VAN — Tap to Pitch Deal!',
                              _ => 'DIWALI SURGE — 2x Footfall Active!',
                            },
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12),
                          ),
                          Text('${s.riskEventTimer.ceil()}s', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                        ],
                      ),
                    ),
                  ),
                ],
                if (nextPad != null) ...[
                  const SizedBox(height: 6),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(color: const Color(0xBB1F140E), borderRadius: BorderRadius.circular(10)),
                    child: Text(
                      'Next Pad: ${nextPad.label} (${formatINR(nextPad.remaining)} left)',
                      style: const TextStyle(color: Color(0xFFFFE5B4), fontSize: 11, fontWeight: FontWeight.w600),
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

          // Right Boost Rail
          Positioned(
            right: 10,
            top: 210,
            child: Column(
              children: [
                _SideChip('assets/ui/icons/icon_2x_boost.png', s.boost2xTimer > 0 ? '${s.boost2xTimer.ceil()}s' : '2x', game.activate2xBoost),
                const SizedBox(height: 10),
                _SideChip('assets/ui/icons/icon_speed_boost.png', s.speedBoostTimer > 0 ? '${s.speedBoostTimer.ceil()}s' : 'Sprint', game.activateSpeedBoost),
                const SizedBox(height: 10),
                _SideChip('assets/ui/icons/icon_investor_van.png', 'Deal', () => game.openModal(ActiveModal.deal)),
              ],
            ),
          ),

          // Bottom Navigation Dock
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              color: _darkWood,
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _DockItem('assets/ui/icons/icon_zones_map.png', 'Zones', () => game.openModal(ActiveModal.zones)),
                  _DockItem('assets/ui/icons/icon_garage_auto.png', 'Garage', () => game.openModal(ActiveModal.garage)),
                  _DockItem('assets/ui/icons/icon_calendar_7day.png', '7-Day', () => game.openModal(ActiveModal.loginRewards)),
                  _DockItem('assets/ui/icons/icon_ipo_bell.png', 'IPO', () => game.openModal(ActiveModal.ipo)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SideChip extends StatelessWidget {
  final String icon;
  final String label;
  final VoidCallback onTap;
  const _SideChip(this.icon, this.label, this.onTap);

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        decoration: BoxDecoration(
          color: _darkWood,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: _marigold),
        ),
        child: Column(
          children: [
            Image.asset(icon, width: 28, height: 28),
            Text(label, style: const TextStyle(color: _cream, fontSize: 10, fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }
}

class _DockItem extends StatelessWidget {
  final String icon;
  final String label;
  final VoidCallback onTap;
  const _DockItem(this.icon, this.label, this.onTap);

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Image.asset(icon, width: 30, height: 30),
          const SizedBox(height: 2),
          Text(label, style: const TextStyle(color: _cream, fontSize: 11, fontWeight: FontWeight.bold)),
        ],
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
      color: const Color(0xBB120B07),
      alignment: Alignment.center,
      child: Container(
        width: 300,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: const Color(0xFF281910),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: _marigold, width: 2),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('PAUSED', style: TextStyle(color: _marigold, fontSize: 24, fontWeight: FontWeight.w900)),
            const SizedBox(height: 6),
            Text('Served: ${s.customersServed} • Equity: ${s.founderEquity}', style: const TextStyle(color: _cream, fontSize: 13)),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: _emerald),
                onPressed: () => game.setPaused(false),
                child: const Text('RESUME', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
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
      ActiveModal.zones => 'Indian Business Zones',
      ActiveModal.garage => 'Status Garage',
      ActiveModal.loginRewards => '7-Day Hustle Streak',
      ActiveModal.deal => 'Shark Investor Pitch',
      ActiveModal.ipo => 'Dalal Street IPO Bell',
      ActiveModal.none => '',
    };

    return Container(
      color: const Color(0xBB120B07),
      padding: const EdgeInsets.all(18),
      alignment: Alignment.center,
      child: Container(
        height: 480,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: const Color(0xFF281910),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: _marigold, width: 2),
        ),
        child: Column(
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: const TextStyle(color: _marigold, fontSize: 19, fontWeight: FontWeight.w900)),
                TextButton(
                  onPressed: game.closeModal,
                  child: const Text('CLOSE', style: TextStyle(color: _cream, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 8),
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
                        btnColor: active ? _emerald : (owned ? _saffron : const Color(0xFF6B4C3B)),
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
                ActiveModal.loginRewards => ListView.separated(
                    itemCount: BharatData.loginRewards.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (_, idx) {
                      final (day, amt) = BharatData.loginRewards[idx];
                      final claimed = idx < s.loginDayClaimed;
                      final claimable = idx == s.loginDayClaimed;
                      return _RowCard(
                        title: '$day — ${formatINR(amt)}',
                        subtitle: '+5 Gems Bonus',
                        btnText: claimed ? 'CLAIMED' : (claimable ? 'CLAIM' : 'LOCKED'),
                        btnColor: claimable ? _emerald : const Color(0xFF553A2B),
                        onPressed: claimable ? game.claimLoginReward : null,
                      );
                    },
                  ),
                ActiveModal.deal => Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Image.asset('assets/ui/icons/icon_investor_van.png', width: 64, height: 64),
                      const SizedBox(height: 12),
                      Text(
                        'Stop the slider in the green zone to win ${formatINR(s.dealStake * 2.5)}!',
                        textAlign: TextAlign.center,
                        style: const TextStyle(color: _cream),
                      ),
                      const SizedBox(height: 20),
                      LayoutBuilder(
                        builder: (_, constraints) {
                          final w = constraints.maxWidth;
                          return Container(
                            height: 32,
                            decoration: BoxDecoration(
                              color: const Color(0xFF4B2E1E),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Stack(
                              children: [
                                Positioned(
                                  left: w * 0.36,
                                  width: w * 0.28,
                                  top: 0,
                                  bottom: 0,
                                  child: Container(color: _emerald),
                                ),
                                Positioned(
                                  left: (w - 10) * s.dealCursor.clamp(0, 1),
                                  width: 10,
                                  top: 0,
                                  bottom: 0,
                                  child: Container(color: _marigold),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                      const SizedBox(height: 22),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(backgroundColor: _saffron, padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 14)),
                        onPressed: game.lockDealPitch,
                        child: const Text('SEAL THE DEAL!', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                      ),
                    ],
                  ),
                ActiveModal.ipo => Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Image.asset('assets/ui/icons/icon_ipo_bell.png', width: 72, height: 72),
                      const SizedBox(height: 12),
                      Text('Lifetime Revenue: ${formatINR(s.lifetimeRevenue)}', style: const TextStyle(color: _cream, fontWeight: FontWeight.bold, fontSize: 16)),
                      Text('Current Equity: ${s.founderEquity} (+${s.founderEquity * 25}% Profit)', style: const TextStyle(color: _marigold)),
                      const SizedBox(height: 10),
                      Text('Pending Equity: +${s.pendingEquity}', style: const TextStyle(color: Color(0xFF9DF59C), fontWeight: FontWeight.w900, fontSize: 18)),
                      const SizedBox(height: 18),
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(backgroundColor: _saffron, padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 14)),
                        onPressed: game.launchIpo,
                        child: const Text('RING THE IPO BELL', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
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
      decoration: BoxDecoration(color: const Color(0xFF3A2418), borderRadius: BorderRadius.circular(14)),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(color: _cream, fontWeight: FontWeight.bold)),
                Text(subtitle, style: const TextStyle(color: Color(0xFFD7BE9E), fontSize: 12)),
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
