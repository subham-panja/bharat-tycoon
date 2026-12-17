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

  static const double brewX = -94.5;
  static const double brewY = -49.5;
  static const double counterX = 0;
  static const double counterY = -36;
  static const double garageX = -225;
  static const double garageY = 189;
  static const double halfArena = 333;
  static const double playerRadius = 21;

  static const List<(double, double)> queueSlots = [
    (0, 63),
    (0, 126),
    (0, 189),
    (0, 252),
  ];

  BharatFlameGame({required this.state, required this.audio});

  @override
  Color backgroundColor() => const Color(0x00000000);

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

    if (state.customers.isEmpty) {
      _spawnCustomer(forceVip: false, instantSlot: true);
      _spawnCustomer(forceVip: false, instantSlot: true);
    }

    world.add(_FloatingWorldLabelsComponent(this));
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
      final win = state.dealStake * 3.0;
      audio.playSfx('sfx/sfx_deal_success.ogg');
      state.rupees += win;
      state.lifetimeRevenue += win;
      state.modal = ActiveModal.none;
      state.addToast('Shark Deal Won! +${formatINR(win)} (3x)');
    } else if (dist <= 0.28) {
      final back = state.dealStake * 0.5;
      audio.playSfx('sfx/sfx_cash_pickup.ogg');
      state.rupees += back;
      state.lifetimeRevenue += back;
      state.modal = ActiveModal.none;
      state.addToast('Counter-Offer: +${formatINR(back)}');
    } else {
      audio.playSfx('sfx/sfx_deal_miss.ogg');
      state.modal = ActiveModal.none;
      state.addToast('Investor Passed! Try again.', positive: false);
    }
    state.save();
  }

  void claimLoginReward() {
    if (state.loginDayClaimed >= BharatData.loginRewards.length) return;
    final dayIdx = state.loginDayClaimed;
    final (_, amt) = BharatData.loginRewards[dayIdx];
    audio.playSfx('sfx/sfx_cash_stack_big.ogg');
    if (amt > 0) {
      state.rupees += amt;
      state.lifetimeRevenue += amt;
    }
    final gemBonus = dayIdx == 1 ? 15 : (dayIdx == 4 ? 50 : (dayIdx == 6 ? 10 : 5));
    state.gems += gemBonus;
    state.loginDayClaimed += 1;
    final desc = dayIdx == 6
        ? '+${formatINR(amt)} & Rare Manager!'
        : (amt > 0 ? '+${formatINR(amt)} & +$gemBonus Gems' : '+$gemBonus Gems');
    state.addToast('Claimed Day ${state.loginDayClaimed}: $desc');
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
      state.playerY = 76;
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
      state.playerY = 76;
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
      state.addToast('Grow lifetime revenue past ₹50K for IPO!', positive: false);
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
    state.playerY = 76;
    state.modal = ActiveModal.none;
    audio.playBgm(BharatData.zones[0].bgmTrack);
    state.recomputeRates();
    _spawnCustomer(forceVip: false);
    state.addToast('IPO Bell Rung! +$gain% Founder Equity!');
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
    state.playerY = 76;
    state.phase = ScreenPhase.playing;
    state.recomputeRates();
    _spawnCustomer(forceVip: false);
    state.save();
    state.addToast('Fresh Tapri Started!');
  }

  (double, double) _resolveObstacles(double cx, double cy, List<ColliderRect> boxes) {
    var x = cx.clamp(-halfArena, halfArena);
    var y = cy.clamp(-halfArena, halfArena);
    for (final b in boxes) {
      final closestX = x.clamp(b.minX, b.maxX);
      final closestY = y.clamp(b.minY, b.maxY);
      final dx = x - closestX;
      final dy = y - closestY;
      final distSq = dx * dx + dy * dy;
      if (distSq < playerRadius * playerRadius) {
        final dist = sqrt(distSq);
        if (dist > 0.0001) {
          final push = playerRadius - dist;
          x += (dx / dist) * push;
          y += (dy / dist) * push;
        } else {
          final dl = (x - b.minX).abs();
          final dr = (b.maxX - x).abs();
          final dt = (y - b.minY).abs();
          final db = (b.maxY - y).abs();
          final m = min(min(dl, dr), min(dt, db));
          if (m == dl) {
            x = b.minX - playerRadius;
          } else if (m == dr) {
            x = b.maxX + playerRadius;
          } else if (m == dt) {
            y = b.minY - playerRadius;
          } else {
            y = b.maxY + playerRadius;
          }
        }
      }
    }
    return (x.clamp(-halfArena, halfArena), y.clamp(-halfArena, halfArena));
  }

  (double, double) _resolveCustomerOverlap(double cx, double cy) {
    var x = cx;
    var y = cy;
    const minGap = playerRadius + 16.0;
    for (final c in state.customers) {
      if (c.leaving) continue;
      final dx = x - c.x;
      final dy = y - c.y;
      final d = sqrt(dx * dx + dy * dy);
      if (d > 0.001 && d < minGap) {
        final push = minGap - d;
        x += (dx / d) * push;
        y += (dy / d) * push;
      }
    }
    return (x, y);
  }

  void _spawnCustomer({required bool forceVip, bool instantSlot = false}) {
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
        x: instantSlot ? tx : -305,
        y: instantSlot ? ty : 275,
        targetX: tx,
        targetY: ty,
        waypoints: instantSlot ? [(tx, ty)] : [(0.0, 275.0), (tx, ty)],
        yawDeg: instantSlot ? 180 : 90,
        isWalking: !instantSlot,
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

    // Fixed camera on Home Screen, gentle player follow in Playing
    final targetCam = state.phase == ScreenPhase.home
        ? Vector2.zero()
        : Vector2(state.playerX * 0.45, state.playerY * 0.45);
    camera.viewfinder.position.lerp(targetCam, min(1.0, step * 6.0));

    if (state.phase != ScreenPhase.playing || state.modal != ActiveModal.none) {
      state.playerMoving = false;
      return;
    }

    // 1. Move founder with Flame JoystickComponent + AABB & customer collisions
    final colliders = BharatData.collidersForZone(state.activeZoneId);
    final speed = (210 + state.currentVehicle.speedBonus) *
        (state.speedBoostTimer > 0 ? 1.45 : 1.0);
    if (!joystick.delta.isZero()) {
      final dir = joystick.relativeDelta;
      final candX = state.playerX + dir.x * speed * step;
      final candY = state.playerY + dir.y * speed * step;
      final (ox, oy) = _resolveObstacles(candX, candY, colliders);
      final (nx, ny) = _resolveCustomerOverlap(ox, oy);
      final (fx, fy) = _resolveObstacles(nx, ny, colliders);
      state.playerX = fx;
      state.playerY = fy;
      state.playerYawDeg = atan2(dir.x, dir.y) * 180 / pi;
      state.playerMoving = true;
    } else {
      state.playerMoving = false;
    }

    // 2. Brew Chai when near brass samovar / prep station
    final distBrew = _dist(state.playerX, state.playerY, brewX, brewY);
    if (distBrew < 94 && state.carriedItems < state.carryCapacity) {
      final rate = state.hasPad(PadKind.equipment) ? 1.55 : 1.05;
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
          state.addToast('Investor Van Outside! Tap Deal for 3x!');
        }
      }
    }

    // 4. Customer queue spawn & serving
    final spawnEvery = state.riskEvent == RiskEventKind.festivalSurge ? 2.1 : 4.0;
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
      final activeTarget = c.waypoints.isNotEmpty ? c.waypoints.first : (c.targetX, c.targetY);
      final dx = activeTarget.$1 - c.x;
      final dz = activeTarget.$2 - c.y;
      final d = sqrt(dx * dx + dz * dz);
      if (d > 6) {
        final mv = min(d, 135 * step);
        c.x += (dx / d) * mv;
        c.y += (dz / d) * mv;
        c.yawDeg = atan2(dx, dz) * 180 / pi;
        c.isWalking = true;
      } else if (c.waypoints.length > 1) {
        c.waypoints = c.waypoints.sublist(1);
        c.isWalking = true;
      } else {
        c.isWalking = false;
        if (!c.leaving) c.yawDeg = 180;
      }
      if (c.leaving) {
        if (c.x > 345) toRemove.add(c);
        continue;
      }
      if (c.slotIndex == 0 && d < 22 && c.waypoints.length <= 1 && !servedThisFrame && distCounter < 110 && state.carriedItems > 0) {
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
        c.waypoints = [(115.0, 275.0), (355.0, 275.0)];
        c.targetX = 355;
        c.targetY = 275;
        c.isWalking = true;
      } else {
        c.patience -= step;
        if (c.patience <= 0) {
          audio.playSfx('sfx/sfx_customer_angry.ogg', volume: 0.6);
          c.leaving = true;
          c.waypoints = [(115.0, 275.0), (355.0, 275.0)];
          c.targetX = 355;
          c.targetY = 275;
          c.isWalking = true;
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
      if (waiting[i].waypoints.length <= 1) {
        waiting[i].waypoints = [(tx, ty)];
      } else {
        waiting[i].waypoints = [...waiting[i].waypoints.sublist(0, waiting[i].waypoints.length - 1), (tx, ty)];
      }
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
        front.waypoints = [(115.0, 275.0), (355.0, 275.0)];
        front.targetX = 355;
        front.targetY = 275;
        front.isWalking = true;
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

    // 7. Passive income (All unlocked pads across empire)
    _passiveAccum += step;
    if (_passiveAccum >= 1.0) {
      final p = state.passivePerSec * _passiveAccum;
      _passiveAccum = 0;
      if (p > 0) {
        state.rupees += p;
        state.lifetimeRevenue += p;
      }
    }

    // 8. Floor Upgrade Pads drain + NextZone/IpoBell triggers
    var pendingZoneId = -1;
    var triggerIpo = false;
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
            if (pad.kind == PadKind.nextZone && state.activeZoneId < BharatData.zones.length - 1) {
              pendingZoneId = state.activeZoneId + 1;
            } else if (pad.kind == PadKind.ipoBell) {
              triggerIpo = true;
            }
            state.save();
          }
        }
      }
    }

    if (pendingZoneId >= 0) {
      state.unlockedZoneIds.add(pendingZoneId);
      final nextSpec = BharatData.zones[pendingZoneId];
      audio.playSfx('sfx/sfx_zone_unlock_fanfare.ogg');
      audio.playBgm(nextSpec.bgmTrack);
      state.activeZoneId = pendingZoneId;
      state.customers.clear();
      state.cashPiles.clear();
      state.playerX = 0;
      state.playerY = 76;
      state.carriedItems = 0;
      state.recomputeRates();
      _spawnCustomer(forceVip: false);
      state.addToast('Grand Opening: ${nextSpec.name}!');
      state.save();
    } else if (triggerIpo) {
      openModal(ActiveModal.ipo);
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

/// Draws crisp compact floating pad prices, progress bars & brew progress over the live .glb 3D viewport
class _FloatingWorldLabelsComponent extends Component {
  final BharatFlameGame game;
  _FloatingWorldLabelsComponent(this.game);

  @override
  void render(Canvas canvas) {
    final s = game.state;
    if (s.phase != ScreenPhase.playing) return;

    for (final pad in s.currentPads) {
      if (pad.unlocked) continue;
      final isGate = pad.kind == PadKind.nextZone || pad.kind == PadKind.ipoBell;
      final borderColor = isGate ? const Color(0xFFFACC15) : const Color(0xFF4ADE80);
      final badgeRect = RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(pad.x, pad.y - 20), width: 108, height: 32),
        const Radius.circular(8),
      );
      canvas.drawRRect(badgeRect, Paint()..color = const Color(0xD91F140E));
      canvas.drawRRect(
        badgeRect,
        Paint()
          ..color = borderColor
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.6,
      );
      _drawLabel(canvas, '${formatINR(pad.remaining)} ↑', pad.x, pad.y - 24, borderColor);

      // Progress bar fill inside badge
      final barBg = RRect.fromRectAndRadius(
        Rect.fromLTWH(pad.x - 44, pad.y - 12, 88, 5),
        const Radius.circular(3),
      );
      canvas.drawRRect(barBg, Paint()..color = const Color(0x33FFFFFF));
      if (pad.progress > 0.01) {
        final barFill = RRect.fromRectAndRadius(
          Rect.fromLTWH(pad.x - 44, pad.y - 12, 88 * pad.progress, 5),
          const Radius.circular(3),
        );
        canvas.drawRRect(barFill, Paint()..color = borderColor);
      }
    }

    if (s.brewProgress > 0.01) {
      canvas.drawArc(
        Rect.fromCircle(center: const Offset(BharatFlameGame.brewX, BharatFlameGame.brewY), radius: 36),
        -pi / 2,
        s.brewProgress * 2 * pi,
        false,
        Paint()
          ..color = const Color(0xFF22C55E)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 5,
      );
    }
  }

  void _drawLabel(Canvas canvas, String text, double x, double y, Color color) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(
          color: color,
          fontSize: 10.5,
          fontWeight: FontWeight.w800,
          shadows: const [Shadow(color: Colors.black87, blurRadius: 3)],
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, Offset(x - tp.width / 2, y - tp.height / 2));
  }
}

