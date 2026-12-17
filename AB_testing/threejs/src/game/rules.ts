export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type ZoneId =
  | 'zone_01_chai_tapri'
  | 'zone_02_kirana_store'
  | 'zone_03_surat_textile'
  | 'zone_04_bengaluru_tech'
  | 'zone_05_dalal_street_ipo';

export interface ZoneConfig {
  id: ZoneId;
  stageNumber: number;
  name: string;
  shortName: string;
  unlockCost: number;
  basePayout: number;
  itemLabel: string;
  stationLabel: string;
  carryIcon: string;
  bgmPath: string;
  groundColor: string;
  tileAltColor: string;
  trimColor: string;
  skyColor: string;
  accentColor: string;
  nextZoneId: ZoneId | null;
}

export interface VehicleTier {
  tier: number;
  name: string;
  cost: number;
  prestigeBonus: number;
  glbPath: string;
  sfxName: string;
  targetHeight: number;
}

export type PadKind = 'boiler' | 'seating' | 'chai_master' | 'cashier' | 'rider' | 'next_zone' | 'ipo_bell';

export interface PadDefinition {
  id: string;
  label: string;
  type: PadKind;
  cost: number;
  x: number;
  z: number;
  passiveBonus: number;
}

export interface ColliderBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface EconomyState {
  rupees: number;
  lifetimeRupees: number;
  gems: number;
  founderEquityPct: number;
  passivePerSec: number;
  boost2xRemaining: number;
  staffSpeedRemaining: number;
  festivalRemaining: number;
  hasVipPass: boolean;
  garageTier: number;
  chaisServed: number;
  staffHired: number;
  activeZoneId: ZoneId;
  unlockedZones: ZoneId[];
  purchasedPads: string[];
  padProgress: Record<string, number>;
  claimedLoginDays: number[];
}

export const WORLD_BOUNDS = {
  minX: -10.2,
  maxX: 10.2,
  minZ: -7.2,
  maxZ: 7.9,
} as const;

export const PLAYER_RADIUS = 0.48;

export const STATION_POSITIONS = {
  brew: { x: -2.7, z: -1.45 },
  serve: { x: 1.5, z: -1.1 },
  cashTray: { x: 3.55, z: 0.7 },
} as const;

export const QUEUE_SLOTS: ReadonlyArray<{ x: number; z: number }> = [
  { x: 1.5, z: 1.5 },
  { x: 1.5, z: 3.05 },
  { x: 1.5, z: 4.6 },
  { x: 1.5, z: 6.15 },
  { x: 3.05, z: 6.15 },
  { x: 4.6, z: 6.15 },
];

export const ZONES: ZoneConfig[] = [
  {
    id: 'zone_01_chai_tapri',
    stageNumber: 1,
    name: 'Roadside Chai Tapri',
    shortName: 'Chai Tapri',
    unlockCost: 0,
    basePayout: 35,
    itemLabel: 'Cutting Chai',
    stationLabel: 'BREW CHAI',
    carryIcon: './assets/ui/icons/icon_chai_kulhad.png',
    bgmPath: './assets/audio/bgm/bgm_stage1_tapri.ogg',
    groundColor: '#e3bf94',
    tileAltColor: 'rgba(186, 102, 54, 0.24)',
    trimColor: '#b46942',
    skyColor: '#f7d5a8',
    accentColor: '#ff7a1a',
    nextZoneId: 'zone_02_kirana_store',
  },
  {
    id: 'zone_02_kirana_store',
    stageNumber: 2,
    name: 'Bazaar Kirana Store',
    shortName: 'Kirana Store',
    unlockCost: 5_000,
    basePayout: 180,
    itemLabel: 'Masala Pack',
    stationLabel: 'PACK GOODS',
    carryIcon: './assets/ui/icons/icon_shop_bag.png',
    bgmPath: './assets/audio/bgm/bgm_stage2_kirana.ogg',
    groundColor: '#ead4ae',
    tileAltColor: 'rgba(14, 116, 144, 0.16)',
    trimColor: '#0e7490',
    skyColor: '#fbe4bc',
    accentColor: '#0e7490',
    nextZoneId: 'zone_03_surat_textile',
  },
  {
    id: 'zone_03_surat_textile',
    stageNumber: 3,
    name: 'Surat Textile & Silk Hub',
    shortName: 'Surat Textile',
    unlockCost: 75_000,
    basePayout: 1_450,
    itemLabel: 'Silk Roll',
    stationLabel: 'WEAVE SILK',
    carryIcon: './assets/ui/icons/icon_shop_bag.png',
    bgmPath: './assets/audio/bgm/bgm_stage3_surat.ogg',
    groundColor: '#edd4b2',
    tileAltColor: 'rgba(184, 29, 104, 0.15)',
    trimColor: '#9f4a2a',
    skyColor: '#f9d8b4',
    accentColor: '#b81d68',
    nextZoneId: 'zone_04_bengaluru_tech',
  },
  {
    id: 'zone_04_bengaluru_tech',
    stageNumber: 4,
    name: 'Bengaluru Tech Park',
    shortName: 'Bengaluru Tech',
    unlockCost: 1_500_000,
    basePayout: 18_000,
    itemLabel: 'Cloud Pitch',
    stationLabel: 'DEPLOY PITCH',
    carryIcon: './assets/ui/icons/icon_gem.png',
    bgmPath: './assets/audio/bgm/bgm_stage4_bengaluru.ogg',
    groundColor: '#d0e2e5',
    tileAltColor: 'rgba(2, 132, 199, 0.16)',
    trimColor: '#0284c7',
    skyColor: '#cbe9f8',
    accentColor: '#0284c7',
    nextZoneId: 'zone_05_dalal_street_ipo',
  },
  {
    id: 'zone_05_dalal_street_ipo',
    stageNumber: 5,
    name: 'Dalal Street IPO Plaza',
    shortName: 'Dalal Street IPO',
    unlockCost: 100_000_000,
    basePayout: 120_000,
    itemLabel: 'IPO Share',
    stationLabel: 'LIST SHARES',
    carryIcon: './assets/ui/icons/icon_ipo_bell.png',
    bgmPath: './assets/audio/bgm/bgm_stage4_bengaluru.ogg',
    groundColor: '#e7dfd0',
    tileAltColor: 'rgba(217, 119, 6, 0.18)',
    trimColor: '#b45309',
    skyColor: '#f5e1bf',
    accentColor: '#eab308',
    nextZoneId: null,
  },
];

export const VEHICLES: VehicleTier[] = [
  {
    tier: 1,
    name: 'Hero Cycle',
    cost: 1_500,
    prestigeBonus: 0.05,
    glbPath: './assets/models/vehicles/garage_01_cycle.glb',
    sfxName: 'sfx_veh_cycle_bell',
    targetHeight: 1.25,
  },
  {
    tier: 2,
    name: 'Auto-Rickshaw',
    cost: 7_500,
    prestigeBonus: 0.12,
    glbPath: './assets/models/vehicles/garage_02_auto_rickshaw.glb',
    sfxName: 'sfx_veh_auto_horn',
    targetHeight: 1.95,
  },
  {
    tier: 3,
    name: 'Royal Bullet Bike',
    cost: 25_000,
    prestigeBonus: 0.25,
    glbPath: './assets/models/vehicles/garage_03_bullet_bike.glb',
    sfxName: 'sfx_veh_bullet_rev',
    targetHeight: 1.4,
  },
  {
    tier: 4,
    name: 'Executive SUV',
    cost: 100_000,
    prestigeBonus: 0.5,
    glbPath: './assets/models/vehicles/garage_04_executive_suv.glb',
    sfxName: 'sfx_veh_suv_lock',
    targetHeight: 2.0,
  },
  {
    tier: 5,
    name: 'Tycoon Helicopter',
    cost: 500_000,
    prestigeBonus: 1.25,
    glbPath: './assets/models/vehicles/garage_05_helicopter.glb',
    sfxName: 'sfx_veh_heli_blades',
    targetHeight: 2.6,
  },
];

export const LOGIN_REWARDS = [
  { day: 1, label: '₹5,000', rupees: 5_000, gems: 0 },
  { day: 2, label: '30 Gems', rupees: 0, gems: 30 },
  { day: 3, label: 'Scooter Boost', rupees: 12_000, gems: 15 },
  { day: 4, label: '₹25,000', rupees: 25_000, gems: 0 },
  { day: 5, label: '75 Gems', rupees: 0, gems: 75 },
  { day: 6, label: '₹60,000', rupees: 60_000, gems: 20 },
  { day: 7, label: 'Rare Manager', rupees: 150_000, gems: 100 },
];

export const PADS_BY_ZONE: Record<ZoneId, PadDefinition[]> = {
  zone_01_chai_tapri: [
    { id: 'tapri_kettle_2', label: 'Brass Boiler Lv.2', type: 'boiler', cost: 250, x: -5.4, z: -0.9, passiveBonus: 18 },
    { id: 'tapri_seating_stools', label: 'Plastic Stools & Parle-G', type: 'seating', cost: 450, x: -5.4, z: 2.2, passiveBonus: 32 },
    { id: 'tapri_staff_master', label: 'Hire Chai Master', type: 'chai_master', cost: 600, x: 5.5, z: -0.9, passiveBonus: 45 },
    { id: 'tapri_bun_maska', label: 'Bun Maska & Cashier', type: 'cashier', cost: 1_800, x: 5.5, z: 1.9, passiveBonus: 110 },
    { id: 'tapri_delivery_rider', label: 'Delivery Rider', type: 'rider', cost: 2_800, x: 5.5, z: 4.6, passiveBonus: 160 },
    { id: 'tapri_zone_gate', label: 'Unlock Kirana Store', type: 'next_zone', cost: 5_000, x: -1.5, z: 6.2, passiveBonus: 0 },
  ],
  zone_02_kirana_store: [
    { id: 'kirana_spice_aisle', label: 'Masala & Dal Aisle', type: 'boiler', cost: 6_000, x: -5.4, z: -0.9, passiveBonus: 180 },
    { id: 'kirana_staff_cashier', label: 'Hire Kirana Cashier', type: 'cashier', cost: 12_000, x: 5.5, z: -0.9, passiveBonus: 420 },
    { id: 'kirana_delivery_scooter', label: '10-Min Scooter Bay', type: 'rider', cost: 24_000, x: 5.5, z: 2.2, passiveBonus: 950 },
    { id: 'kirana_cold_fridge', label: 'Lassi & Cold Cooler', type: 'seating', cost: 42_000, x: -5.4, z: 2.2, passiveBonus: 1_600 },
    { id: 'kirana_zone_gate', label: 'Unlock Surat Textile', type: 'next_zone', cost: 75_000, x: -1.5, z: 6.2, passiveBonus: 0 },
  ],
  zone_03_surat_textile: [
    { id: 'surat_jacquard_loom', label: 'Jacquard Power Loom', type: 'boiler', cost: 95_000, x: -5.4, z: -0.9, passiveBonus: 2_800 },
    { id: 'surat_export_dock', label: 'Wholesale Export Dock', type: 'rider', cost: 220_000, x: 5.5, z: 2.2, passiveBonus: 7_200 },
    { id: 'surat_floor_manager', label: 'Hire Floor Manager', type: 'chai_master', cost: 450_000, x: 5.5, z: -0.9, passiveBonus: 16_500 },
    { id: 'surat_bridal_salon', label: 'Royal Banarasi Showroom', type: 'seating', cost: 900_000, x: -5.4, z: 2.2, passiveBonus: 34_000 },
    { id: 'surat_zone_gate', label: 'Unlock Bengaluru Tech', type: 'next_zone', cost: 1_500_000, x: -1.5, z: 6.2, passiveBonus: 0 },
  ],
  zone_04_bengaluru_tech: [
    { id: 'blr_server_rack', label: 'Cloud Server Cluster', type: 'boiler', cost: 1_800_000, x: -5.4, z: -0.9, passiveBonus: 48_000 },
    { id: 'blr_hire_cto', label: 'Hire Principal CTO', type: 'chai_master', cost: 4_500_000, x: 5.5, z: -0.9, passiveBonus: 135_000 },
    { id: 'blr_helipad_unlock', label: 'Rooftop Helipad & Prep', type: 'rider', cost: 10_000_000, x: 5.5, z: 2.2, passiveBonus: 350_000 },
    { id: 'blr_global_hq', label: 'Global FinTech Wing', type: 'cashier', cost: 40_000_000, x: -5.4, z: 2.2, passiveBonus: 1_200_000 },
    { id: 'blr_ipo_gate', label: 'Enter Dalal Street IPO', type: 'next_zone', cost: 100_000_000, x: -1.5, z: 6.2, passiveBonus: 0 },
  ],
  zone_05_dalal_street_ipo: [
    { id: 'ipo_ticker_upgrade', label: 'Stock Exchange Ticker', type: 'boiler', cost: 25_000_000, x: -5.4, z: -0.9, passiveBonus: 1_800_000 },
    { id: 'ipo_bull_plaza', label: 'Bull Plaza & Red Carpet', type: 'seating', cost: 50_000_000, x: -5.4, z: 2.2, passiveBonus: 3_500_000 },
    { id: 'ipo_hire_director', label: 'Hire Managing Director', type: 'chai_master', cost: 80_000_000, x: 5.5, z: -0.9, passiveBonus: 6_500_000 },
    { id: 'ipo_bell_launch', label: 'Ring IPO Bell!', type: 'ipo_bell', cost: 10_000_000, x: -1.6, z: 2.6, passiveBonus: 0 },
  ],
};

const SHARED_GARAGE_COLLIDER: ColliderBox = {
  id: 'garage_bay',
  minX: -9.3,
  maxX: -6.2,
  minZ: 4.1,
  maxZ: 6.8,
};

export const COLLIDERS_BY_ZONE: Record<ZoneId, ColliderBox[]> = {
  zone_01_chai_tapri: [
    SHARED_GARAGE_COLLIDER,
    { id: 'tapri_canopy_counter', minX: -3.45, maxX: 2.85, minZ: -5.3, maxZ: -2.45 },
    { id: 'tapri_chalkboard', minX: -4.45, maxX: -3.55, minZ: -2.9, maxZ: -2.05 },
    { id: 'tapri_stool_left', minX: -4.05, maxX: -3.25, minZ: 0.35, maxZ: 1.15 },
    { id: 'tapri_stool_center', minX: -2.55, maxX: -1.85, minZ: 0.95, maxZ: 1.75 },
    { id: 'tapri_planter_right', minX: 3.15, maxX: 3.95, minZ: -2.95, maxZ: -2.15 },
  ],
  zone_02_kirana_store: [
    SHARED_GARAGE_COLLIDER,
    { id: 'kirana_shop_counter', minX: -3.9, maxX: 3.9, minZ: -6.8, maxZ: -2.45 },
    { id: 'kirana_spice_corner', minX: -4.7, maxX: -3.5, minZ: -4.4, maxZ: -2.65 },
    { id: 'kirana_sacks_corner', minX: 3.4, maxX: 4.7, minZ: -4.4, maxZ: -2.65 },
    { id: 'kirana_delivery_scooter', minX: 6.8, maxX: 8.6, minZ: 3.4, maxZ: 5.2 },
  ],
  zone_03_surat_textile: [
    SHARED_GARAGE_COLLIDER,
    { id: 'surat_sandstone_arch', minX: -6.6, maxX: 6.6, minZ: -6.9, maxZ: -4.35 },
    { id: 'surat_jacquard_loom', minX: -4.35, maxX: -2.25, minZ: -3.7, maxZ: -2.2 },
    { id: 'surat_silk_rolls', minX: 2.35, maxX: 4.35, minZ: -3.7, maxZ: -2.2 },
    { id: 'surat_shipping_crates', minX: -8.35, maxX: -6.65, minZ: 0.25, maxZ: 2.25 },
  ],
  zone_04_bengaluru_tech: [
    SHARED_GARAGE_COLLIDER,
    { id: 'blr_glass_tower', minX: -6.8, maxX: 6.8, minZ: -7.1, maxZ: -4.25 },
    { id: 'blr_server_rack', minX: -4.35, maxX: -2.35, minZ: -3.65, maxZ: -2.2 },
    { id: 'blr_coffee_kiosk', minX: 2.45, maxX: 4.45, minZ: -3.65, maxZ: -2.2 },
    { id: 'blr_parking_cars', minX: 6.9, maxX: 9.2, minZ: 3.8, maxZ: 6.0 },
  ],
  zone_05_dalal_street_ipo: [
    SHARED_GARAGE_COLLIDER,
    { id: 'ipo_rotunda_facade', minX: -7.0, maxX: 7.0, minZ: -7.1, maxZ: -4.25 },
    { id: 'ipo_bell_dais', minX: -1.15, maxX: 1.15, minZ: -3.7, maxZ: -2.15 },
    { id: 'ipo_bull_statue', minX: -8.4, maxX: -6.5, minZ: 0.2, maxZ: 2.4 },
    { id: 'ipo_helipad_collar', minX: 7.1, maxX: 9.2, minZ: 3.9, maxZ: 6.0 },
  ],
};

export function createInitialEconomy(): EconomyState {
  return {
    rupees: 500,
    lifetimeRupees: 500,
    gems: 25,
    founderEquityPct: 0,
    passivePerSec: 0,
    boost2xRemaining: 0,
    staffSpeedRemaining: 0,
    festivalRemaining: 0,
    hasVipPass: false,
    garageTier: 1,
    chaisServed: 0,
    staffHired: 0,
    activeZoneId: 'zone_01_chai_tapri',
    unlockedZones: ['zone_01_chai_tapri'],
    purchasedPads: [],
    padProgress: {},
    claimedLoginDays: [],
  };
}

export function getZoneById(id: ZoneId): ZoneConfig {
  return ZONES.find((z) => z.id === id) ?? ZONES[0];
}

export function getGarageBonus(garageTier: number): number {
  let bonus = 0;
  for (const v of VEHICLES) {
    if (v.tier <= garageTier) bonus += v.prestigeBonus;
  }
  return bonus;
}

export function getGlobalIncomeMultiplier(state: EconomyState): number {
  const equityMult = 1 + state.founderEquityPct * 0.15;
  const boostMult = state.boost2xRemaining > 0 ? 2 : 1;
  const festivalMult = state.festivalRemaining > 0 ? 2 : 1;
  const vipMult = state.hasVipPass ? 1.5 : 1;
  const garageMult = 1 + getGarageBonus(state.garageTier);
  return equityMult * boostMult * festivalMult * vipMult * garageMult;
}

export function formatINR(value: number): string {
  const safe = Math.max(0, Number.isFinite(value) ? value : 0);
  if (safe >= 10_000_000) return `₹${(safe / 10_000_000).toFixed(2)}Cr`;
  if (safe >= 100_000) return `₹${(safe / 100_000).toFixed(2)}L`;
  if (safe >= 1_000) return `₹${(safe / 1_000).toFixed(1)}K`;
  return `₹${Math.round(safe)}`;
}

export function getPadsForZone(zone: ZoneConfig): PadDefinition[] {
  return PADS_BY_ZONE[zone.id].map((pad) => ({ ...pad }));
}

export function recalculatePassivePerSec(purchasedPads: string[]): number {
  const purchasedSet = new Set(purchasedPads);
  let total = 0;
  for (const zone of ZONES) {
    for (const pad of PADS_BY_ZONE[zone.id]) {
      if (purchasedSet.has(pad.id)) {
        total += pad.passiveBonus;
      }
    }
  }
  return total;
}

export function getCollidersForZone(zoneId: ZoneId): ColliderBox[] {
  return COLLIDERS_BY_ZONE[zoneId];
}

export function resolveCircleAabbCollision(
  x: number,
  z: number,
  radius: number,
  boxes: ReadonlyArray<ColliderBox>,
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number } = WORLD_BOUNDS,
): { x: number; z: number; collided: boolean } {
  let px = Math.min(bounds.maxX - radius, Math.max(bounds.minX + radius, x));
  let pz = Math.min(bounds.maxZ - radius, Math.max(bounds.minZ + radius, z));
  let collided = px !== x || pz !== z;

  for (let pass = 0; pass < 2; pass++) {
    for (const box of boxes) {
      const closestX = Math.max(box.minX, Math.min(px, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(pz, box.maxZ));
      const dx = px - closestX;
      const dz = pz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        collided = true;
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          px += (dx / dist) * push;
          pz += (dz / dist) * push;
        } else {
          // Circle center is inside the AABB: eject along shortest axis
          const leftPen = Math.abs(px - box.minX);
          const rightPen = Math.abs(box.maxX - px);
          const topPen = Math.abs(pz - box.minZ);
          const botPen = Math.abs(box.maxZ - pz);
          const minPen = Math.min(leftPen, rightPen, topPen, botPen);
          if (minPen === leftPen) px = box.minX - radius;
          else if (minPen === rightPen) px = box.maxX + radius;
          else if (minPen === topPen) pz = box.minZ - radius;
          else pz = box.maxZ + radius;
        }
      }
    }
    px = Math.min(bounds.maxX - radius, Math.max(bounds.minX + radius, px));
    pz = Math.min(bounds.maxZ - radius, Math.max(bounds.minZ + radius, pz));
  }

  return { x: px, z: pz, collided };
}

export function resolveCustomerOverlap(
  x: number,
  z: number,
  playerRadius: number,
  customers: ReadonlyArray<{ x: number; z: number }>,
  npcRadius = 0.36,
): { x: number; z: number } {
  let px = x;
  let pz = z;
  const minDist = playerRadius + npcRadius;
  const minDistSq = minDist * minDist;
  for (const c of customers) {
    const dx = px - c.x;
    const dz = pz - c.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDistSq) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = minDist - dist;
        px += (dx / dist) * push;
        pz += (dz / dist) * push;
      } else {
        px += minDist;
      }
    }
  }
  return { x: px, z: pz };
}

export function stepPadDrain(
  rupees: number,
  cost: number,
  alreadyPaid: number,
  dt: number,
): { newRupees: number; newPaid: number; spent: number; completed: boolean } {
  const remaining = Math.max(0, cost - alreadyPaid);
  if (remaining <= 0) {
    return { newRupees: rupees, newPaid: cost, spent: 0, completed: true };
  }
  const drainRate = Math.max(cost * 0.9, 180);
  const desired = Math.min(remaining, drainRate * dt);
  const actual = Math.min(rupees, desired);
  if (actual <= 0) {
    return { newRupees: rupees, newPaid: alreadyPaid, spent: 0, completed: false };
  }
  const newPaid = alreadyPaid + actual;
  const completed = newPaid >= cost - 0.01;
  return {
    newRupees: Math.max(0, rupees - actual),
    newPaid: completed ? cost : newPaid,
    spent: actual,
    completed,
  };
}

export function calculatePendingIpoEquity(lifetimeRupees: number): number {
  if (lifetimeRupees < 50_000) return 0;
  return Math.max(5, Math.floor(Math.sqrt(lifetimeRupees / 25_000) * 5));
}

export function evaluateDealSlider(cursor01: number): { success: boolean; multiplier: number } {
  const success = cursor01 >= 0.4 && cursor01 <= 0.6;
  return { success, multiplier: success ? 3.0 : 0.5 };
}
