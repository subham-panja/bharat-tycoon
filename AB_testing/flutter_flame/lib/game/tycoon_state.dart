import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum ScreenPhase { home, playing, paused }

enum ActiveModal { none, zones, garage, loginRewards, deal, ipo }

enum RiskEventKind { none, vipRush, festivalSurge, investorVan }

enum PadKind {
  seating,
  equipment,
  staffChaiMaster,
  staffCashier,
  staffDelivery,
  staffManager,
}

class ZoneSpec {
  final int id;
  final String name;
  final String city;
  final String productName;
  final double unlockCost;
  final double baseOrderValue;
  final String bgmTrack;
  final int groundHex;
  final int roofHex;
  final int accentHex;

  const ZoneSpec({
    required this.id,
    required this.name,
    required this.city,
    required this.productName,
    required this.unlockCost,
    required this.baseOrderValue,
    required this.bgmTrack,
    required this.groundHex,
    required this.roofHex,
    required this.accentHex,
  });
}

class VehicleSpec {
  final int id;
  final String name;
  final double cost;
  final double speedBonus;
  final double profitBonus;
  final String sfxFile;
  final int colorHex;

  const VehicleSpec({
    required this.id,
    required this.name,
    required this.cost,
    required this.speedBonus,
    required this.profitBonus,
    required this.sfxFile,
    required this.colorHex,
  });
}

class FloorPadModel {
  final String id;
  final String label;
  final PadKind kind;
  final double cost;
  double paid;
  bool unlocked;
  final double x;
  final double y;

  FloorPadModel({
    required this.id,
    required this.label,
    required this.kind,
    required this.cost,
    this.paid = 0,
    this.unlocked = false,
    required this.x,
    required this.y,
  });

  double get remaining => max(0, cost - paid);
  double get progress => cost <= 0 ? 1 : (paid / cost).clamp(0, 1);
}

class CustomerNpc {
  final int id;
  int slotIndex;
  final bool isVip;
  double x;
  double y;
  double targetX;
  double targetY;
  List<(double, double)> waypoints;
  double yawDeg;
  bool isWalking;
  double patience;
  final double maxPatience;
  bool served;
  bool leaving;

  CustomerNpc({
    required this.id,
    required this.slotIndex,
    required this.isVip,
    required this.x,
    required this.y,
    required this.targetX,
    required this.targetY,
    this.waypoints = const [],
    this.yawDeg = 180,
    this.isWalking = false,
    required this.patience,
    required this.maxPatience,
    this.served = false,
    this.leaving = false,
  });
}

class CashPile {
  final int id;
  final double x;
  final double y;
  final double amount;

  CashPile({
    required this.id,
    required this.x,
    required this.y,
    required this.amount,
  });
}

class ToastMsg {
  final int id;
  final String text;
  final bool positive;
  double ttl;

  ToastMsg({
    required this.id,
    required this.text,
    this.positive = true,
    this.ttl = 1.8,
  });
}

class BharatData {
  static const List<ZoneSpec> zones = [
    ZoneSpec(
      id: 0,
      name: 'Chai Tapri',
      city: 'Mumbai',
      productName: 'Masala Chai',
      unlockCost: 0,
      baseOrderValue: 65,
      bgmTrack: 'bgm/bgm_stage1_tapri.ogg',
      groundHex: 0xFFE5C89E,
      roofHex: 0xFFD96B27,
      accentHex: 0xFFFF6B00,
    ),
    ZoneSpec(
      id: 1,
      name: 'Kirana Supermart',
      city: 'Jaipur',
      productName: 'Ration Basket',
      unlockCost: 4500,
      baseOrderValue: 220,
      bgmTrack: 'bgm/bgm_stage2_kirana.ogg',
      groundHex: 0xFFEDD5B1,
      roofHex: 0xFF1F7A3E,
      accentHex: 0xFF138808,
    ),
    ZoneSpec(
      id: 2,
      name: 'Surat Textile Hub',
      city: 'Surat',
      productName: 'Silk Saree Bale',
      unlockCost: 28000,
      baseOrderValue: 950,
      bgmTrack: 'bgm/bgm_stage3_surat.ogg',
      groundHex: 0xFFEBD9C0,
      roofHex: 0xFFB83227,
      accentHex: 0xFFD4380D,
    ),
    ZoneSpec(
      id: 3,
      name: 'Bengaluru Tech Park',
      city: 'Bengaluru',
      productName: 'Cloud SaaS Pod',
      unlockCost: 140000,
      baseOrderValue: 4200,
      bgmTrack: 'bgm/bgm_stage4_bengaluru.ogg',
      groundHex: 0xFFDCE5EE,
      roofHex: 0xFF1E4E8C,
      accentHex: 0xFF0052CC,
    ),
    ZoneSpec(
      id: 4,
      name: 'Dalal Street IPO',
      city: 'Mumbai',
      productName: 'Blue-Chip Share',
      unlockCost: 650000,
      baseOrderValue: 18000,
      bgmTrack: 'bgm/bgm_festival_surge.ogg',
      groundHex: 0xFFF0E4CA,
      roofHex: 0xFF8C6214,
      accentHex: 0xFFD99B00,
    ),
  ];

  static const List<VehicleSpec> vehicles = [
    VehicleSpec(
      id: 0,
      name: 'Atlas Cycle',
      cost: 0,
      speedBonus: 0,
      profitBonus: 0,
      sfxFile: 'sfx/sfx_veh_cycle_bell.ogg',
      colorHex: 0xFF2B6CB0,
    ),
    VehicleSpec(
      id: 1,
      name: 'Bajaj Auto-Rickshaw',
      cost: 2500,
      speedBonus: 32,
      profitBonus: 0.15,
      sfxFile: 'sfx/sfx_veh_auto_horn.ogg',
      colorHex: 0xFFFFC107,
    ),
    VehicleSpec(
      id: 2,
      name: 'Royal Bullet 350',
      cost: 18000,
      speedBonus: 62,
      profitBonus: 0.35,
      sfxFile: 'sfx/sfx_veh_bullet_rev.ogg',
      colorHex: 0xFF9B2C2C,
    ),
    VehicleSpec(
      id: 3,
      name: 'Executive SUV',
      cost: 120000,
      speedBonus: 95,
      profitBonus: 0.75,
      sfxFile: 'sfx/sfx_veh_suv_lock.ogg',
      colorHex: 0xFFF7FAFC,
    ),
    VehicleSpec(
      id: 4,
      name: 'Corporate Chopper',
      cost: 750000,
      speedBonus: 130,
      profitBonus: 1.50,
      sfxFile: 'sfx/sfx_veh_heli_blades.ogg',
      colorHex: 0xFFD69E2E,
    ),
  ];

  static const List<(String, double)> loginRewards = [
    ('Day 1', 500),
    ('Day 2', 1200),
    ('Day 3', 3000),
    ('Day 4', 6500),
    ('Day 5', 15000),
    ('Day 6', 40000),
    ('Day 7', 100000),
  ];

  static List<FloorPadModel> createPadsForZone(int zoneId) {
    final scale = switch (zoneId) {
      0 => 1.0,
      1 => 7.0,
      2 => 38.0,
      3 => 180.0,
      _ => 800.0,
    };
    return [
      FloorPadModel(
        id: 'z${zoneId}_seating',
        label: 'Stools & Decor',
        kind: PadKind.seating,
        cost: (220 * scale).floorToDouble(),
        x: -220,
        y: 120,
      ),
      FloorPadModel(
        id: 'z${zoneId}_equipment',
        label: 'Upgrade Kettle',
        kind: PadKind.equipment,
        cost: (380 * scale).floorToDouble(),
        x: -220,
        y: -95,
      ),
      FloorPadModel(
        id: 'z${zoneId}_chai_master',
        label: 'Hire Chai Master',
        kind: PadKind.staffChaiMaster,
        cost: (650 * scale).floorToDouble(),
        x: 220,
        y: -115,
      ),
      FloorPadModel(
        id: 'z${zoneId}_cashier',
        label: 'Hire Cashier',
        kind: PadKind.staffCashier,
        cost: (1100 * scale).floorToDouble(),
        x: 220,
        y: 15,
      ),
      FloorPadModel(
        id: 'z${zoneId}_delivery',
        label: 'Hire Delivery Rider',
        kind: PadKind.staffDelivery,
        cost: (1850 * scale).floorToDouble(),
        x: 220,
        y: 145,
      ),
      FloorPadModel(
        id: 'z${zoneId}_manager',
        label: 'Hire Manager',
        kind: PadKind.staffManager,
        cost: (3200 * scale).floorToDouble(),
        x: 0,
        y: -230,
      ),
    ];
  }
}

String formatINR(double amount) {
  final sign = amount < 0 ? '-' : '';
  final v = amount.abs();
  if (v >= 10000000) return '${sign}₹${(v / 10000000).toStringAsFixed(2)}Cr';
  if (v >= 100000) return '${sign}₹${(v / 100000).toStringAsFixed(2)}L';
  if (v >= 1000) return '${sign}₹${(v / 1000).toStringAsFixed(1)}K';
  return '${sign}₹${v.floor()}';
}

class TycoonState extends ChangeNotifier {
  ScreenPhase phase = ScreenPhase.home;
  ActiveModal modal = ActiveModal.none;

  double rupees = 500;
  double lifetimeRevenue = 500;
  int gems = 25;
  int founderEquity = 0;
  int ipoCount = 0;

  int activeZoneId = 0;
  Set<int> unlockedZoneIds = {0};
  Set<int> ownedVehicleIds = {0};
  int equippedVehicleId = 0;
  int loginDayClaimed = 0;

  double playerX = 0;
  double playerY = 120;
  double playerYawDeg = 180;
  bool playerMoving = false;
  int carriedItems = 0;
  int carryCapacity = 4;
  double brewProgress = 0;
  int customersServed = 0;
  double incomePerSec = 0;

  double boost2xTimer = 0;
  double speedBoostTimer = 0;
  RiskEventKind riskEvent = RiskEventKind.none;
  double riskEventTimer = 0;

  bool bgmEnabled = true;
  bool sfxEnabled = true;

  double dealCursor = 0.5;
  double dealDirection = 1.0;
  double dealStake = 500;

  final Map<int, List<FloorPadModel>> padsByZone = {
    for (final z in BharatData.zones) z.id: BharatData.createPadsForZone(z.id),
  };

  final List<CustomerNpc> customers = [];
  final List<CashPile> cashPiles = [];
  final List<ToastMsg> toasts = [];
  int _toastSeq = 1;

  ZoneSpec get currentZone => BharatData.zones[activeZoneId];
  VehicleSpec get currentVehicle => BharatData.vehicles[equippedVehicleId];
  List<FloorPadModel> get currentPads => padsByZone[activeZoneId]!;

  bool hasPad(PadKind kind) =>
      currentPads.any((p) => p.kind == kind && p.unlocked);

  double get totalMultiplier {
    final equityMult = 1.0 + founderEquity * 0.25;
    final seatMult = hasPad(PadKind.seating) ? 1.35 : 1.0;
    final mgrMult = hasPad(PadKind.staffManager) ? 1.50 : 1.0;
    final vehMult = 1.0 + currentVehicle.profitBonus;
    final boostMult = boost2xTimer > 0 ? 2.0 : 1.0;
    final festMult = riskEvent == RiskEventKind.festivalSurge ? 1.5 : 1.0;
    return equityMult * seatMult * mgrMult * vehMult * boostMult * festMult;
  }

  double get passivePerSec {
    var base = 0.0;
    if (hasPad(PadKind.staffDelivery)) base += currentZone.baseOrderValue * 0.45;
    if (hasPad(PadKind.staffManager)) base += currentZone.baseOrderValue * 0.85;
    return base * totalMultiplier;
  }

  int get pendingEquity {
    final total = sqrt(lifetimeRevenue / 25000.0).floor();
    return max(0, total - founderEquity);
  }

  void addToast(String message, {bool positive = true}) {
    toasts.add(ToastMsg(id: _toastSeq++, text: message, positive: positive));
    if (toasts.length > 3) toasts.removeAt(0);
    notifyListeners();
  }

  Future<void> loadSave() async {
    final prefs = await SharedPreferences.getInstance();
    rupees = prefs.getDouble('rupees') ?? 500;
    lifetimeRevenue = prefs.getDouble('lifetime') ?? 500;
    gems = prefs.getInt('gems') ?? 25;
    founderEquity = prefs.getInt('equity') ?? 0;
    ipoCount = prefs.getInt('ipo_count') ?? 0;
    activeZoneId = (prefs.getInt('active_zone') ?? 0).clamp(0, BharatData.zones.length - 1);
    unlockedZoneIds = (prefs.getStringList('unlocked_zones') ?? ['0'])
        .map((e) => int.tryParse(e) ?? 0)
        .toSet();
    ownedVehicleIds = (prefs.getStringList('owned_vehicles') ?? ['0'])
        .map((e) => int.tryParse(e) ?? 0)
        .toSet();
    equippedVehicleId = prefs.getInt('equipped_vehicle') ?? 0;
    loginDayClaimed = prefs.getInt('login_day') ?? 0;

    for (final list in padsByZone.values) {
      for (final pad in list) {
        final u = prefs.getBool('pad_${pad.id}') ?? false;
        pad.unlocked = u;
        pad.paid = u ? pad.cost : 0;
      }
    }
    recomputeRates();
    notifyListeners();
  }

  Future<void> save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setDouble('rupees', rupees);
    await prefs.setDouble('lifetime', lifetimeRevenue);
    await prefs.setInt('gems', gems);
    await prefs.setInt('equity', founderEquity);
    await prefs.setInt('ipo_count', ipoCount);
    await prefs.setInt('active_zone', activeZoneId);
    await prefs.setStringList(
        'unlocked_zones', unlockedZoneIds.map((e) => e.toString()).toList());
    await prefs.setStringList(
        'owned_vehicles', ownedVehicleIds.map((e) => e.toString()).toList());
    await prefs.setInt('equipped_vehicle', equippedVehicleId);
    await prefs.setInt('login_day', loginDayClaimed);
    for (final list in padsByZone.values) {
      for (final pad in list) {
        await prefs.setBool('pad_${pad.id}', pad.unlocked);
      }
    }
  }

  void recomputeRates() {
    carryCapacity = hasPad(PadKind.equipment) ? 6 : 4;
    final autoChai = hasPad(PadKind.staffChaiMaster)
        ? (currentZone.baseOrderValue * totalMultiplier / 2.6)
        : 0.0;
    incomePerSec = passivePerSec + autoChai;
  }

  void notifyHud() => notifyListeners();
}
