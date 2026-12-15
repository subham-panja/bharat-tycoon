import 'dart:math';
import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'audio_service.dart';
import 'tycoon_state.dart';

class BharatFlameGame extends FlameGame {
  final TycoonState state;
  final AudioService audio;

  late final JoystickComponent joystick;

  double _spawnAccum = 0;
  double _autoServeAccum = 0;
  double _passiveAccum = 0;
  double _riskCooldown = 36;
  double _drainTickAccum = 0;
  double _hudSyncAccum = 0;
  double _saveAccum = 0;
  double _elapsed = 0;

  int _nextCustomerId = 1;
  int _nextCashId = 1;
  final _rng = Random();

  static const double brewX = -92;
  static const double brewY = -98;
  static const double counterX = 0;
  static const double counterY = 12;
  static const double garageX = -270;
  static const double garageY = -195;
  static const double halfArena = 340;

  static const List<(double, double)> queueSlots = [
    (0, 108),
    (0, 174),
    (0, 240),
    (72, 260),
  ];

  BharatFlameGame({required this.state, required this.audio});

  @override
  Color backgroundColor() => const Color(0xFF2B1C14);

  @override
  Future<void> onLoad() async {
    await super.onLoad();
    await audio.init();
    await state.loadSave();

    // Native Flame floating joystick docked bottom-left
    joystick = JoystickComponent(
      knob: CircleComponent(
        radius: 26,
        paint: Paint()..color = const Color(0xFFFF6B00),
      ),
      background: CircleComponent(
        radius: 60,
        paint: Paint()..color = const Color(0x661F140E),
      ),
      margin: const EdgeInsets.only(left: 26, bottom: 96),
    );
    camera.viewport.add(joystick);

    world.add(_CourtyardSceneComponent(this));
  }

  void startPlay() {
    audio.playSfx('sfx/sfx_ui_tap.ogg');
    audio.playBgm(state.currentZone.bgmTrack);
    state.phase = ScreenPhase.playing;
    state.modal = ActiveModal.none;
    if (state.customers.isEmpty) {
      _spawnCustomer(forceVip: false);
      _spawnCustomer(forceVip: false);
    }
    state.notifyHud();
  }

  void setPaused(bool paused) {
    audio.playSfx('sfx/sfx_ui_tap.ogg');
    state.phase = paused ? ScreenPhase.paused : ScreenPhase.playing;
    state.modal = ActiveModal.none;
    if (paused) state.save();
    state.notifyHud();
  }

  void returnHome() {
    audio.playSfx('sfx/sfx_ui_tap.ogg');
    state.save();
    state.phase = ScreenPhase.home;
    state.modal = ActiveModal.none;
    state.notifyHud();
  }

  void openModal(ActiveModal m) {
    audio.playSfx('sfx/sfx_ui_tap.ogg');
    state.modal = m;
    state.dealStake = max(250, (state.rupees * 0.25).floorToDouble());
    state.dealCursor = 0.5;
    state.dealDirection = 1.0;
    state.notifyHud();
  }

  void closeModal() {
    audio.playSfx('sfx/sfx_ui_tap.ogg');
    state.modal = ActiveModal.none;
    state.notifyHud();
  }

  void toggleBgm() {
    state.bgmEnabled = !state.bgmEnabled;
    audio.setBgmEnabled(state.bgmEnabled);
    state.notifyHud();
  }

  void toggleSfx() {
    state.sfxEnabled = !state.sfxEnabled;
    audio.sfxEnabled = state.sfxEnabled;
    state.notifyHud();
  }

  void activate2xBoost() {
    audio.playSfx('sfx/sfx_festival_diwali.ogg');
    state.boost2xTimer = 45;
    state.addToast('2x Revenue Boost Active (45s)!');
  }

  void activateSpeedBoost() {
    audio.playSfx('sfx/sfx_veh_bullet_rev.ogg');
    state.speedBoostTimer = 35;
    state.addToast('Hustle Sprint Active (35s)!');
  }

  void lockDealPitch() {
    final dist = (state.dealCursor - 0.5).abs();
    if (dist <= 0.14) {
      final win = state.dealStake * 2.5;
      audio.playSfx('sfx/sfx_deal_success.ogg');
      state.rupees += win;
      state.lifetimeRevenue += win;
      state.modal = ActiveModal.none;
      state.addToast('Shark Deal Won! +${formatINR(win)}');
    } else {
      audio.playSfx('sfx/sfx_deal_miss.ogg');
      state.modal = ActiveModal.none;
      state.addToast('Investor Passed! Try again.', positive: false);
    }
    state.save();
  }

  void claimLoginReward() {
    if (state.loginDayClaimed >= BharatData.loginRewards.length) return;
    final (_, amt) = BharatData.loginRewards[state.loginDayClaimed];
    audio.playSfx('sfx/sfx_cash_stack_big.ogg');
    state.rupees += amt;
    state.lifetimeRevenue += amt;
    state.gems += 5;
    state.loginDayClaimed += 1;
    state.addToast('Claimed Day ${state.loginDayClaimed}: +${formatINR(amt)}!');
    state.save();
  }

  void selectOrUnlockZone(int zoneId) {
    final spec = BharatData.zones[zoneId];
    if (state.unlockedZoneIds.contains(zoneId)) {
      audio.playSfx('sfx/sfx_ui_tap.ogg');
      audio.playBgm(spec.bgmTrack);
      state.activeZoneId = zoneId;
      state.customers.clear();
      state.cashPiles.clear();
      state.playerX = 0;
      state.playerY = 120;
      state.carriedItems = 0;
      state.modal = ActiveModal.none;
      state.recomputeRates();
      _spawnCustomer(forceVip: false);
      _spawnCustomer(forceVip: false);
      state.notifyHud();
      return;
    }
    if (state.rupees >= spec.unlockCost) {
      audio.playSfx('sfx/sfx_zone_unlock_fanfare.ogg');
      audio.playBgm(spec.bgmTrack);
      state.rupees -= spec.unlockCost;
      state.unlockedZoneIds.add(zoneId);
      state.activeZoneId = zoneId;
      state.customers.clear();
      state.cashPiles.clear();
      state.playerX = 0;
      state.playerY = 120;
      state.carriedItems = 0;
      state.modal = ActiveModal.none;
      state.recomputeRates();
      _spawnCustomer(forceVip: false);
      state.addToast('Opened ${spec.name} (${spec.city})!');
      state.save();
    } else {
      audio.playSfx('sfx/sfx_ui_error.ogg');
      state.addToast('Need ${formatINR(spec.unlockCost)} to unlock!', positive: false);
    }
  }

  void buyOrEquipVehicle(int vehicleId) {
    final v = BharatData.vehicles[vehicleId];
    if (state.ownedVehicleIds.contains(vehicleId)) {
      audio.playSfx(v.sfxFile);
      state.equippedVehicleId = vehicleId;
      state.recomputeRates();
      state.addToast('Equipped ${v.name}!');
      state.save();
      return;
    }
    if (state.rupees >= v.cost) {
      audio.playSfx(v.sfxFile);
      state.rupees -= v.cost;
      state.ownedVehicleIds.add(vehicleId);
      state.equippedVehicleId = vehicleId;
      state.recomputeRates();
      state.addToast('Bought ${v.name}!');
      state.save();
    } else {
      audio.playSfx('sfx/sfx_ui_error.ogg');
      state.addToast('Need ${formatINR(v.cost)}!', positive: false);
    }
  }

  void launchIpo() {
    final gain = state.pendingEquity;
    if (gain <= 0) {
      audio.playSfx('sfx/sfx_ui_error.ogg');
      state.addToast('Grow lifetime revenue past ₹25K for IPO!', positive: false);
      return;
    }
    audio.playSfx('sfx/sfx_ipo_bell_ring.ogg');
    state.founderEquity += gain;
    state.ipoCount += 1;
    state.rupees = 500;
    state.activeZoneId = 0;
    state.unlockedZoneIds = {0};
    for (final z in BharatData.zones) {
      state.padsByZone[z.id] = BharatData.createPadsForZone(z.id);
    }
    state.customers.clear();
    state.cashPiles.clear();
    state.carriedItems = 0;
    state.playerX = 0;
    state.playerY = 120;
    state.modal = ActiveModal.none;
    audio.playBgm(BharatData.zones[0].bgmTrack);
    state.recomputeRates();
    _spawnCustomer(forceVip: false);
    state.addToast('IPO Bell Rung! +$gain Founder Equity!');
    state.save();
  }

  void resetAll() {
    state.rupees = 500;
    state.lifetimeRevenue = 500;
    state.gems = 25;
    state.founderEquity = 0;
    state.ipoCount = 0;
    state.activeZoneId = 0;
    state.unlockedZoneIds = {0};
    state.ownedVehicleIds = {0};
    state.equippedVehicleId = 0;
    state.loginDayClaimed = 0;
    for (final z in BharatData.zones) {
      state.padsByZone[z.id] = BharatData.createPadsForZone(z.id);
    }
    state.customers.clear();
    state.cashPiles.clear();
    state.carriedItems = 0;
    state.playerX = 0;
    state.playerY = 120;
    state.phase = ScreenPhase.playing;
    state.recomputeRates();
    _spawnCustomer(forceVip: false);
    state.save();
    state.addToast('Fresh Tapri Started!');
  }

  void _spawnCustomer({required bool forceVip}) {
    final used = state.customers.where((c) => !c.leaving).map((c) => c.slotIndex).toSet();
    int? free;
    for (var i = 0; i < queueSlots.length; i++) {
      if (!used.contains(i)) {
        free = i;
        break;
      }
    }
    if (free == null) return;
    final (tx, ty) = queueSlots[free];
    state.customers.add(
      CustomerNpc(
        id: _nextCustomerId++,
        slotIndex: free,
        isVip: forceVip,
        x: 10,
        y: 350,
        targetX: tx,
        targetY: ty,
        patience: forceVip ? 26 : 36,
        maxPatience: forceVip ? 26 : 36,
      ),
    );
  }

  @override
  void update(double dt) {
    super.update(dt);
    final step = dt.clamp(0.001, 0.06);
    _elapsed += step;

    // Deal slider oscillation
    if (state.modal == ActiveModal.deal) {
      state.dealCursor += state.dealDirection * step * 1.15;
      if (state.dealCursor >= 1.0) {
        state.dealCursor = 1.0;
        state.dealDirection = -1.0;
      } else if (state.dealCursor <= 0.0) {
        state.dealCursor = 0.0;
        state.dealDirection = 1.0;
      }
      state.notifyHud();
      return;
    }

    // Show/hide joystick smoothly
    joystick.scale = state.phase == ScreenPhase.playing && state.modal == ActiveModal.none
        ? Vector2.all(1.0)
        : Vector2.zero();

    // Follow camera
    final targetCam = state.phase == ScreenPhase.home
        ? Vector2(sin(_elapsed * 0.45) * 45, 0)
        : Vector2(state.playerX * 0.45, state.playerY * 0.45);
    camera.viewfinder.position.lerp(targetCam, min(1.0, step * 6.0));

    if (state.phase != ScreenPhase.playing || state.modal != ActiveModal.none) {
      return;
    }

    // 1. Move founder with Flame JoystickComponent
    final speed = (210 + state.currentVehicle.speedBonus) *
        (state.speedBoostTimer > 0 ? 1.45 : 1.0);
    if (!joystick.delta.isZero()) {
      final dir = joystick.relativeDelta;
      state.playerX = (state.playerX + dir.x * speed * step).clamp(-halfArena, halfArena);
      state.playerY = (state.playerY + dir.y * speed * step).clamp(-halfArena, halfArena);
    }

    // 2. Brew Chai when near brass samovar
    final distBrew = _dist(state.playerX, state.playerY, brewX, brewY);
    if (distBrew < 92 && state.carriedItems < state.carryCapacity) {
      final rate = state.hasPad(PadKind.equipment) ? 1.55 : 1.0;
      state.brewProgress += step * rate;
      if (state.brewProgress >= 1.0) {
        state.brewProgress = 0;
        state.carriedItems = min(state.carryCapacity, state.carriedItems + 1);
        audio.playSfx('sfx/sfx_chai_pour.ogg', volume: 0.7);
      }
    } else {
      state.brewProgress = max(0, state.brewProgress - step * 1.4);
    }

    // 3. Boost & Risk Event timers
    state.boost2xTimer = max(0, state.boost2xTimer - step);
    state.speedBoostTimer = max(0, state.speedBoostTimer - step);
    if (state.riskEvent != RiskEventKind.none) {
      state.riskEventTimer -= step;
      if (state.riskEventTimer <= 0) {
        state.riskEvent = RiskEventKind.none;
        state.riskEventTimer = 0;
        audio.playBgm(state.currentZone.bgmTrack);
      }
    } else {
      _riskCooldown -= step;
      if (_riskCooldown <= 0) {
        _riskCooldown = 46;
        final roll = _rng.nextInt(3);
        if (roll == 0) {
          state.riskEvent = RiskEventKind.vipRush;
          state.riskEventTimer = 22;
          audio.playSfx('sfx/sfx_vip_horn.ogg');
          _spawnCustomer(forceVip: true);
          state.addToast('VIP Politician Arrived! 5x Cash!');
        } else if (roll == 1) {
          state.riskEvent = RiskEventKind.festivalSurge;
          state.riskEventTimer = 25;
          audio.playSfx('sfx/sfx_festival_diwali.ogg');
          audio.playBgm('bgm/bgm_festival_surge.ogg');
          state.addToast('Diwali Festival Surge! 2x Footfall!');
        } else {
          state.riskEvent = RiskEventKind.investorVan;
          state.riskEventTimer = 18;
          audio.playSfx('sfx/sfx_investor_van.ogg');
          state.addToast('Investor Van Outside! Tap Deal for 2.5x!');
        }
      }
    }

    // 4. Customer queue spawn & serving
    final spawnEvery = state.riskEvent == RiskEventKind.festivalSurge ? 2.2 : 4.2;
    _spawnAccum += step;
    if (_spawnAccum >= spawnEvery &&
        state.customers.where((c) => !c.leaving).length < queueSlots.length) {
      _spawnAccum = 0;
      _spawnCustomer(forceVip: false);
    }

    final distCounter = _dist(state.playerX, state.playerY, counterX, counterY);
    var servedThisFrame = false;
    final toRemove = <CustomerNpc>[];
    for (final c in state.customers) {
      final dx = c.targetX - c.x;
      final dy = c.targetY - c.y;
      final d = sqrt(dx * dx + dy * dy);
      if (d > 4) {
        final mv = min(d, 135 * step);
        c.x += (dx / d) * mv;
        c.y += (dy / d) * mv;
      }
      if (c.leaving) {
        if (c.y > 370) toRemove.add(c);
        continue;
      }
      if (c.slotIndex == 0 && d < 22 && !servedThisFrame && distCounter < 110 && state.carriedItems > 0) {
        state.carriedItems -= 1;
        servedThisFrame = true;
        state.customersServed += 1;
        final payout = state.currentZone.baseOrderValue *
            state.totalMultiplier *
            (c.isVip ? 5.0 : 1.0);
        audio.playSfx('sfx/sfx_customer_happy.ogg');
        _dropCash(payout);
        c.served = true;
        c.leaving = true;
        c.targetX = 280;
        c.targetY = 390;
      } else {
        c.patience -= step;
        if (c.patience <= 0) {
          audio.playSfx('sfx/sfx_customer_angry.ogg', volume: 0.6);
          c.leaving = true;
          c.targetX = -280;
          c.targetY = 390;
        }
      }
    }
    state.customers.removeWhere(toRemove.contains);

    // Compact remaining queue slots forward
    final waiting = state.customers.where((c) => !c.leaving).toList()
      ..sort((a, b) => a.slotIndex.compareTo(b.slotIndex));
    for (var i = 0; i < waiting.length; i++) {
      waiting[i].slotIndex = i;
      final (tx, ty) = queueSlots[min(i, queueSlots.length - 1)];
      waiting[i].targetX = tx;
      waiting[i].targetY = ty;
    }

    // 5. Chai Master auto-serve
    if (state.hasPad(PadKind.staffChaiMaster)) {
      _autoServeAccum += step;
      if (_autoServeAccum >= 2.6 && waiting.isNotEmpty) {
        _autoServeAccum = 0;
        final front = waiting.first;
        state.customersServed += 1;
        final payout = state.currentZone.baseOrderValue *
            state.totalMultiplier *
            (front.isVip ? 5.0 : 1.0);
        audio.playSfx('sfx/sfx_chai_pour.ogg', volume: 0.45);
        _dropCash(payout);
        front.served = true;
        front.leaving = true;
        front.targetX = 280;
        front.targetY = 390;
      }
    }

    // 6. Cash pickup (Founder proximity OR Cashier)
    final hasCashier = state.hasPad(PadKind.staffCashier);
    var collected = 0.0;
    state.cashPiles.removeWhere((pile) {
      if (hasCashier || _dist(state.playerX, state.playerY, pile.x, pile.y) < 95) {
        collected += pile.amount;
        return true;
      }
      return false;
    });
    if (collected > 0) {
      state.rupees += collected;
      state.lifetimeRevenue += collected;
      audio.playSfx(
        collected >= state.currentZone.baseOrderValue * 3
            ? 'sfx/sfx_cash_stack_big.ogg'
            : 'sfx/sfx_cash_pickup.ogg',
      );
    }

    // 7. Passive income (Delivery Rider + Manager)
    _passiveAccum += step;
    if (_passiveAccum >= 1.0) {
      final p = state.passivePerSec * _passiveAccum;
      _passiveAccum = 0;
      if (p > 0) {
        state.rupees += p;
        state.lifetimeRevenue += p;
      }
    }

    // 8. Floor Upgrade Pads drain
    for (final pad in state.currentPads) {
      if (pad.unlocked) continue;
      if (_dist(state.playerX, state.playerY, pad.x, pad.y) < 76 && state.rupees > 0) {
        final rate = max(pad.cost * 0.85, 220.0);
        final pay = min(min(state.rupees, pad.remaining), rate * step);
        if (pay > 0) {
          state.rupees -= pay;
          pad.paid += pay;
          _drainTickAccum += step;
          if (_drainTickAccum >= 0.14) {
            _drainTickAccum = 0;
            audio.playSfx('sfx/sfx_pad_drain_tick.ogg', volume: 0.55);
          }
          if (pad.paid >= pad.cost - 0.5) {
            pad.paid = pad.cost;
            pad.unlocked = true;
            state.recomputeRates();
            final isStaff = pad.kind.name.startsWith('staff');
            audio.playSfx(isStaff ? 'sfx/sfx_hire_staff.ogg' : 'sfx/sfx_pad_unlock_pop.ogg');
            state.addToast('Unlocked: ${pad.label}!');
            state.save();
          }
        }
      }
    }

    // Toasts decay
    for (final t in state.toasts) {
      t.ttl -= step;
    }
    state.toasts.removeWhere((t) => t.ttl <= 0);

    state.recomputeRates();

    _hudSyncAccum += step;
    if (_hudSyncAccum >= 0.1) {
      _hudSyncAccum = 0;
      state.notifyHud();
    }

    _saveAccum += step;
    if (_saveAccum >= 10) {
      _saveAccum = 0;
      state.save();
    }
  }

  void _dropCash(double amount) {
    final idx = _nextCashId++;
    state.cashPiles.add(
      CashPile(
        id: idx,
        x: counterX + 78 + (idx % 3) * 22,
        y: counterY + (idx % 2) * 20,
        amount: amount,
      ),
    );
  }

  double _dist(double ax, double ay, double bx, double by) {
    final dx = ax - bx;
    final dy = ay - by;
    return sqrt(dx * dx + dy * dy);
  }
}

class _CourtyardSceneComponent extends Component {
  final BharatFlameGame game;
  _CourtyardSceneComponent(this.game);

  @override
  void render(Canvas canvas) {
    final s = game.state;
    final zone = s.currentZone;

    // 1. Courtyard tiled Indian ground
    final groundPaint = Paint()..color = Color(zone.groundHex);
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(-380, -340, 760, 700), const Radius.circular(28)),
      groundPaint,
    );

    // Subtle tile grid lines
    final tilePaint = Paint()
      ..color = const Color(0x1F5D3A1A)
      ..strokeWidth = 1.5;
    for (double x = -360; x <= 360; x += 60) {
      canvas.drawLine(Offset(x, -340), Offset(x, 320), tilePaint);
    }
    for (double y = -320; y <= 320; y += 60) {
      canvas.drawLine(Offset(-380, y), Offset(380, y), tilePaint);
    }

    // 2. Indian street asphalt foreground with zebra dashes
    canvas.drawRect(const Rect.fromLTWH(-440, 310, 880, 110), Paint()..color = const Color(0xFF33363D));
    for (double x = -380; x <= 380; x += 72) {
      canvas.drawRect(Rect.fromLTWH(x, 360, 38, 6), Paint()..color = const Color(0xFFFFD166));
    }

    // 3. Status Garage pad & parked vehicle
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(BharatFlameGame.garageX - 58, BharatFlameGame.garageY - 38, 116, 76),
        const Radius.circular(14),
      ),
      Paint()..color = const Color(0xFF4A3728),
    );
    _drawLabel(canvas, s.currentVehicle.name, BharatFlameGame.garageX, BharatFlameGame.garageY - 46, const Color(0xFFFFB703));
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(BharatFlameGame.garageX - 32, BharatFlameGame.garageY - 16, 64, 32),
        const Radius.circular(10),
      ),
      Paint()..color = Color(s.currentVehicle.colorHex),
    );

    // 4. Main Zone Canopy + Brass Samovar Brew Station + Serving Counter
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(-150, -155, 300, 125), const Radius.circular(18)),
      Paint()..color = Color(zone.roofHex),
    );
    _drawLabel(canvas, '${zone.name.toUpperCase()} • ${zone.city}', 0, -168, const Color(0xFFFFF8EE));

    // Brass Samovar Brew Zone
    canvas.drawCircle(
      const Offset(BharatFlameGame.brewX, BharatFlameGame.brewY),
      44,
      Paint()..color = const Color(0x44FFB703),
    );
    canvas.drawCircle(
      const Offset(BharatFlameGame.brewX, BharatFlameGame.brewY),
      26,
      Paint()..color = const Color(0xFFD99B00),
    );
    _drawLabel(canvas, 'BREW', BharatFlameGame.brewX, BharatFlameGame.brewY + 34, const Color(0xFFFFF8EE));
    if (s.brewProgress > 0.01) {
      canvas.drawArc(
        Rect.fromCircle(center: const Offset(BharatFlameGame.brewX, BharatFlameGame.brewY), radius: 34),
        -pi / 2,
        s.brewProgress * 2 * pi,
        false,
        Paint()
          ..color = const Color(0xFF22C55E)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 6,
      );
    }

    // Serving Counter
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(-72, -14, 144, 46), const Radius.circular(10)),
      Paint()..color = const Color(0xFF6B3E26),
    );
    _drawLabel(canvas, 'SERVE ${zone.productName.toUpperCase()}', 0, 4, const Color(0xFFFFE5B4));

    // 5. Glowing Floor Upgrade Pads / Unlocked Props & Staff
    for (final pad in s.currentPads) {
      if (!pad.unlocked) {
        canvas.drawCircle(
          Offset(pad.x, pad.y),
          40,
          Paint()..color = const Color(0x38138808),
        );
        canvas.drawCircle(
          Offset(pad.x, pad.y),
          40,
          Paint()
            ..color = const Color(0xFF22C55E)
            ..style = PaintingStyle.stroke
            ..strokeWidth = 3.5,
        );
        if (pad.progress > 0) {
          canvas.drawArc(
            Rect.fromCircle(center: Offset(pad.x, pad.y), radius: 40),
            -pi / 2,
            pad.progress * 2 * pi,
            false,
            Paint()
              ..color = const Color(0xFFFFB703)
              ..style = PaintingStyle.stroke
              ..strokeWidth = 6,
          );
        }
        _drawLabel(canvas, pad.label, pad.x, pad.y - 10, const Color(0xFFFFF8EE));
        _drawLabel(canvas, formatINR(pad.remaining), pad.x, pad.y + 10, const Color(0xFFFFB703));
      } else {
        // Unlocked visual (Staff character or upgraded prop)
        final isStaff = pad.kind.name.startsWith('staff');
        canvas.drawCircle(
          Offset(pad.x, pad.y),
          22,
          Paint()..color = isStaff ? const Color(0xFF138808) : const Color(0xFFD97706),
        );
        canvas.drawCircle(
          Offset(pad.x, pad.y - 12),
          11,
          Paint()..color = isStaff ? const Color(0xFFD9A066) : const Color(0xFFFFD166),
        );
        _drawLabel(canvas, pad.label.replaceFirst('Hire ', ''), pad.x, pad.y + 30, const Color(0xFF9DF59C));
      }
    }

    // 6. Risk Event Props (Diwali Arch / Investor Van)
    if (s.riskEvent == RiskEventKind.festivalSurge) {
      for (var i = 0; i < 8; i++) {
        canvas.drawCircle(
          Offset(-140 + i * 40, -158),
          7,
          Paint()..color = i.isEven ? const Color(0xFFFF6B00) : const Color(0xFFFFD166),
        );
      }
    }
    if (s.riskEvent == RiskEventKind.investorVan) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(const Rect.fromLTWH(-275, 290, 120, 56), const Radius.circular(12)),
        Paint()..color = const Color(0xFF1D4ED8),
      );
      _drawLabel(canvas, 'INVESTOR VAN', -215, 315, Colors.white);
    }

    // 7. Physical Cash Stacks
    for (final pile in s.cashPiles) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(pile.x, pile.y), width: 32, height: 18), const Radius.circular(4)),
        Paint()..color = const Color(0xFF16A34A),
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(pile.x, pile.y - 5), width: 30, height: 14), const Radius.circular(4)),
        Paint()..color = const Color(0xFF4ADE80),
      );
      _drawLabel(canvas, '₹', pile.x, pile.y - 5, const Color(0xFF064E3B));
    }

    // 8. NPC Customer Queue + Patience Bar + Chai Bubble
    for (final c in s.customers) {
      canvas.drawCircle(Offset(c.x, c.y + 10), 18, Paint()..color = const Color(0x33000000));
      canvas.drawCircle(
        Offset(c.x, c.y),
        19,
        Paint()..color = c.isVip ? const Color(0xFFFFD700) : const Color(0xFF2563EB),
      );
      canvas.drawCircle(Offset(c.x, c.y - 12), 11, Paint()..color = const Color(0xFFD99B66));
      if (!c.leaving) {
        final pct = (c.patience / c.maxPatience).clamp(0.0, 1.0);
        canvas.drawRect(Rect.fromLTWH(c.x - 20, c.y - 34, 40, 5), Paint()..color = const Color(0xFF3F2E21));
        canvas.drawRect(
          Rect.fromLTWH(c.x - 20, c.y - 34, 40 * pct, 5),
          Paint()..color = pct > 0.35 ? const Color(0xFF22C55E) : const Color(0xFFEF4444),
        );
        if (c.slotIndex == 0) {
          _drawLabel(canvas, c.isVip ? 'VIP 5x!' : 'Chai!', c.x, c.y - 46, const Color(0xFFFFF8EE));
        }
      }
    }

    // 9. Indian Founder Character + Carried Kulhad Stack
    canvas.drawCircle(Offset(s.playerX, s.playerY + 12), 20, Paint()..color = const Color(0x44000000));
    canvas.drawCircle(Offset(s.playerX, s.playerY), 22, Paint()..color = const Color(0xFFFF6B00));
    canvas.drawCircle(Offset(s.playerX, s.playerY - 14), 12, Paint()..color = const Color(0xFFD99B66));
    if (s.carriedItems > 0) {
      for (var i = 0; i < s.carriedItems; i++) {
        canvas.drawCircle(
          Offset(s.playerX + 18, s.playerY - 6 - i * 8),
          7,
          Paint()..color = const Color(0xFFC2410C),
        );
      }
    }
  }

  void _drawLabel(Canvas canvas, String text, double x, double y, Color color) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(
          color: color,
          fontSize: 11,
          fontWeight: FontWeight.w800,
          shadows: const [Shadow(color: Colors.black87, blurRadius: 3)],
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, Offset(x - tp.width / 2, y - tp.height / 2));
  }
}
