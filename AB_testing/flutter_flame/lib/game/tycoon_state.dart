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
  nextZone,
  ipoBell,
}

class ColliderRect {
  final String id;
  final double minX;
  final double maxX;
  final double minY;
  final double maxY;

  const ColliderRect(this.id, this.minX, this.maxX, this.minY, this.maxY);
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
  final double passiveBonus;
  final String modelAsset;

  FloorPadModel({
    required this.id,
    required this.label,
    required this.kind,
    required this.cost,
    this.paid = 0,
    this.unlocked = false,
    required this.x,
    required this.y,
    this.passiveBonus = 0,
    this.modelAsset = '/assets/models/props/floor_upgrade_pad.glb',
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
      name: 'Roadside Chai Tapri',
      city: 'Mumbai',
      productName: 'Cutting Chai',
      unlockCost: 0,
      baseOrderValue: 35,
      bgmTrack: 'bgm/bgm_stage1_tapri.ogg',
      groundHex: 0xFFE3BF94,
      roofHex: 0xFFD96B27,
      accentHex: 0xFFFF7A1A,
    ),
    ZoneSpec(
      id: 1,
      name: 'Bazaar Kirana Store',
      city: 'Jaipur',
      productName: 'Masala Pack',
      unlockCost: 5000,
      baseOrderValue: 180,
      bgmTrack: 'bgm/bgm_stage2_kirana.ogg',
      groundHex: 0xFFEAD4AE,
      roofHex: 0xFF0E7490,
      accentHex: 0xFF0E7490,
    ),
    ZoneSpec(
      id: 2,
      name: 'Surat Textile & Silk Hub',
      city: 'Surat',
      productName: 'Silk Roll',
      unlockCost: 75000,
      baseOrderValue: 1450,
      bgmTrack: 'bgm/bgm_stage3_surat.ogg',
      groundHex: 0xFFEDD4B2,
      roofHex: 0xFFB81D68,
      accentHex: 0xFFB81D68,
    ),
    ZoneSpec(
      id: 3,
      name: 'Bengaluru Tech Park',
      city: 'Bengaluru',
      productName: 'Cloud Pitch',
      unlockCost: 1500000,
      baseOrderValue: 18000,
      bgmTrack: 'bgm/bgm_stage4_bengaluru.ogg',
      groundHex: 0xFFD0E2E5,
      roofHex: 0xFF0284C7,
      accentHex: 0xFF0284C7,
    ),
    ZoneSpec(
      id: 4,
      name: 'Dalal Street IPO Plaza',
      city: 'Mumbai',
      productName: 'IPO Share',
      unlockCost: 100000000,
      baseOrderValue: 120000,
      bgmTrack: 'bgm/bgm_stage4_bengaluru.ogg',
      groundHex: 0xFFE7DFD0,
      roofHex: 0xFFCA8A04,
      accentHex: 0xFFEAB308,
    ),
  ];

  static const List<VehicleSpec> vehicles = [
    VehicleSpec(
      id: 0,
      name: 'Hero Cycle',
      cost: 1500,
      speedBonus: 14,
      profitBonus: 0.05,
      sfxFile: 'sfx/sfx_veh_cycle_bell.ogg',
      colorHex: 0xFF2B6CB0,
    ),
    VehicleSpec(
      id: 1,
      name: 'Auto-Rickshaw',
      cost: 7500,
      speedBonus: 32,
      profitBonus: 0.12,
      sfxFile: 'sfx/sfx_veh_auto_horn.ogg',
      colorHex: 0xFFFFC107,
    ),
    VehicleSpec(
      id: 2,
      name: 'Royal Bullet Bike',
      cost: 25000,
      speedBonus: 58,
      profitBonus: 0.25,
      sfxFile: 'sfx/sfx_veh_bullet_rev.ogg',
      colorHex: 0xFF9B2C2C,
    ),
    VehicleSpec(
      id: 3,
      name: 'Executive SUV',
      cost: 100000,
      speedBonus: 85,
      profitBonus: 0.50,
      sfxFile: 'sfx/sfx_veh_suv_lock.ogg',
      colorHex: 0xFFF7FAFC,
    ),
    VehicleSpec(
      id: 4,
      name: 'Tycoon Helicopter',
      cost: 500000,
      speedBonus: 118,
      profitBonus: 1.25,
      sfxFile: 'sfx/sfx_veh_heli_blades.ogg',
      colorHex: 0xFFD69E2E,
    ),
  ];

  static const List<(String, double)> loginRewards = [
    ('Day 1', 5000),
    ('Day 2', 0),
    ('Day 3', 12000),
    ('Day 4', 25000),
    ('Day 5', 0),
    ('Day 6', 60000),
    ('Day 7', 150000),
  ];

  static List<FloorPadModel> createPadsForZone(int zoneId) {
    // World meter * 45.0 -> Flame canvas units
    switch (zoneId) {
      case 0:
        return [
          FloorPadModel(
            id: 'tapri_kettle_2',
            label: 'Brass Boiler Lv.2',
            kind: PadKind.equipment,
            cost: 250,
            x: -189,
            y: -18,
            passiveBonus: 18,
            modelAsset: '/assets/models/zones/tapri/brass_samovar_kettle.glb',
          ),
          FloorPadModel(
            id: 'tapri_seating_stools',
            label: 'Plastic Stools & Parle-G',
            kind: PadKind.seating,
            cost: 450,
            x: -189,
            y: 95,
            passiveBonus: 32,
            modelAsset: '/assets/models/zones/tapri/plastic_stool.glb',
          ),
          FloorPadModel(
            id: 'tapri_staff_master',
            label: 'Hire Chai Master',
            kind: PadKind.staffChaiMaster,
            cost: 600,
            x: 189,
            y: -18,
            passiveBonus: 45,
            modelAsset: '/assets/models/characters/staff_chai_master.glb',
          ),
          FloorPadModel(
            id: 'tapri_bun_maska',
            label: 'Bun Maska & Cashier',
            kind: PadKind.staffCashier,
            cost: 1800,
            x: 189,
            y: 90,
            passiveBonus: 110,
            modelAsset: '/assets/models/characters/staff_cashier.glb',
          ),
          FloorPadModel(
            id: 'tapri_delivery_rider',
            label: 'Delivery Rider',
            kind: PadKind.staffDelivery,
            cost: 2800,
            x: 189,
            y: 194,
            passiveBonus: 160,
            modelAsset: '/assets/models/characters/staff_delivery_rider.glb',
          ),
          FloorPadModel(
            id: 'tapri_zone_gate',
            label: 'Unlock Kirana Store',
            kind: PadKind.nextZone,
            cost: 5000,
            x: -99,
            y: 234,
          ),
        ];
      case 1:
        return [
          FloorPadModel(
            id: 'kirana_spice_aisle',
            label: 'Masala & Dal Aisle',
            kind: PadKind.equipment,
            cost: 6000,
            x: -189,
            y: -18,
            passiveBonus: 180,
            modelAsset: '/assets/models/zones/kirana/spice_shelf.glb',
          ),
          FloorPadModel(
            id: 'kirana_staff_cashier',
            label: 'Hire Kirana Cashier',
            kind: PadKind.staffCashier,
            cost: 12000,
            x: 189,
            y: -18,
            passiveBonus: 420,
            modelAsset: '/assets/models/characters/staff_cashier.glb',
          ),
          FloorPadModel(
            id: 'kirana_delivery_scooter',
            label: '10-Min Scooter Bay',
            kind: PadKind.staffDelivery,
            cost: 24000,
            x: 189,
            y: 95,
            passiveBonus: 950,
            modelAsset: '/assets/models/characters/staff_delivery_rider.glb',
          ),
          FloorPadModel(
            id: 'kirana_cold_fridge',
            label: 'Lassi & Cold Cooler',
            kind: PadKind.seating,
            cost: 42000,
            x: -189,
            y: 95,
            passiveBonus: 1600,
            modelAsset: '/assets/models/zones/kirana/rice_dal_sacks.glb',
          ),
          FloorPadModel(
            id: 'kirana_zone_gate',
            label: 'Unlock Surat Textile',
            kind: PadKind.nextZone,
            cost: 75000,
            x: -99,
            y: 234,
          ),
        ];
      case 2:
        return [
          FloorPadModel(
            id: 'surat_jacquard_loom',
            label: 'Jacquard Power Loom',
            kind: PadKind.equipment,
            cost: 95000,
            x: -189,
            y: -18,
            passiveBonus: 2800,
            modelAsset: '/assets/models/zones/surat/jacquard_loom.glb',
          ),
          FloorPadModel(
            id: 'surat_export_dock',
            label: 'Wholesale Export Dock',
            kind: PadKind.staffDelivery,
            cost: 220000,
            x: 189,
            y: 95,
            passiveBonus: 7200,
            modelAsset: '/assets/models/characters/staff_delivery_rider.glb',
          ),
          FloorPadModel(
            id: 'surat_floor_manager',
            label: 'Hire Floor Manager',
            kind: PadKind.staffManager,
            cost: 450000,
            x: 189,
            y: -18,
            passiveBonus: 16500,
            modelAsset: '/assets/models/characters/staff_manager.glb',
          ),
          FloorPadModel(
            id: 'surat_bridal_salon',
            label: 'Royal Banarasi Showroom',
            kind: PadKind.seating,
            cost: 900000,
            x: -189,
            y: 95,
            passiveBonus: 34000,
            modelAsset: '/assets/models/zones/surat/silk_rolls.glb',
          ),
          FloorPadModel(
            id: 'surat_zone_gate',
            label: 'Unlock Bengaluru Tech',
            kind: PadKind.nextZone,
            cost: 1500000,
            x: -99,
            y: 234,
          ),
        ];
      case 3:
        return [
          FloorPadModel(
            id: 'blr_server_rack',
            label: 'Cloud Server Cluster',
            kind: PadKind.equipment,
            cost: 1800000,
            x: -189,
            y: -18,
            passiveBonus: 48000,
            modelAsset: '/assets/models/zones/bengaluru/server_rack.glb',
          ),
          FloorPadModel(
            id: 'blr_hire_cto',
            label: 'Hire Principal CTO',
            kind: PadKind.staffManager,
            cost: 4500000,
            x: 189,
            y: -18,
            passiveBonus: 135000,
            modelAsset: '/assets/models/characters/staff_manager.glb',
          ),
          FloorPadModel(
            id: 'blr_helipad_unlock',
            label: 'Rooftop Helipad & Prep',
            kind: PadKind.staffDelivery,
            cost: 10000000,
            x: 189,
            y: 95,
            passiveBonus: 350000,
            modelAsset: '/assets/models/characters/staff_delivery_rider.glb',
          ),
          FloorPadModel(
            id: 'blr_global_hq',
            label: 'Global FinTech Wing',
            kind: PadKind.staffCashier,
            cost: 40000000,
            x: -189,
            y: 95,
            passiveBonus: 1200000,
            modelAsset: '/assets/models/characters/staff_cashier.glb',
          ),
          FloorPadModel(
            id: 'blr_ipo_gate',
            label: 'Enter Dalal Street IPO',
            kind: PadKind.nextZone,
            cost: 100000000,
            x: -99,
            y: 234,
          ),
        ];
      default:
        return [
          FloorPadModel(
            id: 'ipo_ticker_upgrade',
            label: 'Stock Exchange Ticker',
            kind: PadKind.equipment,
            cost: 25000000,
            x: -189,
            y: -18,
            passiveBonus: 1800000,
            modelAsset: '/assets/models/zones/ipo/led_ticker.glb',
          ),
          FloorPadModel(
            id: 'ipo_bull_plaza',
            label: 'Bull Plaza & Red Carpet',
            kind: PadKind.seating,
            cost: 50000000,
            x: -189,
            y: 95,
            passiveBonus: 3500000,
            modelAsset: '/assets/models/zones/ipo/bull_statue.glb',
          ),
          FloorPadModel(
            id: 'ipo_hire_director',
            label: 'Hire Managing Director',
            kind: PadKind.staffManager,
            cost: 80000000,
            x: 189,
            y: -18,
            passiveBonus: 6500000,
            modelAsset: '/assets/models/characters/staff_manager.glb',
          ),
          FloorPadModel(
            id: 'ipo_bell_launch',
            label: 'Ring IPO Bell!',
            kind: PadKind.ipoBell,
            cost: 10000000,
            x: -99,
            y: 144,
            modelAsset: '/assets/models/zones/ipo/ipo_bell.glb',
          ),
        ];
    }
  }

  static List<ColliderRect> collidersForZone(int zoneId) {
    const garage = ColliderRect('garage_bay', -274, -176, 140, 238);
    switch (zoneId) {
      case 0:
        return const [
          garage,
          ColliderRect('tapri_counter', -130, 120, -189, -90),
          ColliderRect('tapri_stool_l', -154, -118, 12, 46),
        ];
      case 1:
        return const [
          garage,
          ColliderRect('kirana_counter', -154, 154, -252, -90),
          ColliderRect('kirana_scooter', 234, 306, 140, 220),
        ];
      case 2:
        return const [
          garage,
          ColliderRect('surat_arch', -261, 261, -279, -162),
          ColliderRect('surat_loom', -144, -68, -148, -81),
          ColliderRect('surat_rolls', 81, 153, -148, -81),
        ];
      case 3:
        return const [
          garage,
          ColliderRect('blr_tower', -270, 270, -288, -162),
          ColliderRect('blr_server', -144, -68, -148, -81),
          ColliderRect('blr_kiosk', 81, 153, -148, -81),
        ];
      default:
        return const [
          garage,
          ColliderRect('ipo_rotunda', -279, 279, -288, -162),
          ColliderRect('ipo_bell_dais', -50, 50, -148, -81),
          ColliderRect('ipo_bull', -288, -216, 10, 86),
        ];
    }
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
  double playerY = 76;
  double playerYawDeg = 180;
  bool playerMoving = false;
  int carriedItems = 0;
  int carryCapacity = 6;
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
    for (final list in padsByZone.values) {
      for (final pad in list) {
        if (pad.unlocked) base += pad.passiveBonus;
      }
    }
    final vehMult = 1.0 + currentVehicle.profitBonus;
    final eqMult = 1.0 + founderEquity * 0.25;
    final boostMult = boost2xTimer > 0 ? 2.0 : 1.0;
    return base * vehMult * eqMult * boostMult;
  }

  int get pendingEquity {
    if (lifetimeRevenue < 50000) return 0;
    return max(5, (sqrt(lifetimeRevenue / 25000.0) * 5.0).floor());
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
    equippedVehicleId = (prefs.getInt('equipped_vehicle') ?? 0).clamp(0, BharatData.vehicles.length - 1);
    loginDayClaimed = prefs.getInt('login_day') ?? 0;

    for (final list in padsByZone.values) {
      for (final pad in list) {
        final u = prefs.getBool('pad_${pad.id}') ?? false;
        final savedPaid = prefs.getDouble('pad_${pad.id}_paid') ?? 0.0;
        pad.unlocked = u;
        pad.paid = u ? pad.cost : savedPaid.clamp(0.0, pad.cost);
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
        await prefs.setDouble('pad_${pad.id}_paid', pad.paid);
      }
    }
  }

  void recomputeRates() {
    carryCapacity = hasPad(PadKind.equipment) ? 8 : 6;
    final autoChai = hasPad(PadKind.staffChaiMaster)
        ? (currentZone.baseOrderValue * totalMultiplier / 2.6)
        : 0.0;
    incomePerSec = passivePerSec + autoChai;
  }

  void notifyHud() => notifyListeners();
}

