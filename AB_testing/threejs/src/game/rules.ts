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
  bgmPath: string;
  groundColor: string;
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

export interface PadDefinition {
  id: string;
  label: string;
  type: 'boiler' | 'seating' | 'chai_master' | 'cashier' | 'rider' | 'next_zone' | 'ipo_bell';
  cost: number;
  x: number;
  z: number;
  passiveBonus: number;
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
  claimedLoginDays: number[];
}

export const ZONES: ZoneConfig[] = [
  {
    id: 'zone_01_chai_tapri',
    stageNumber: 1,
    name: 'Roadside Chai Tapri',
    shortName: 'Chai Tapri',
    unlockCost: 0,
    basePayout: 35,
    itemLabel: 'Cutting Chai',
    bgmPath: './assets/audio/bgm/bgm_stage1_tapri.ogg',
    groundColor: '#e2bd93',
    accentColor: '#ff7a1a',
    nextZoneId: 'zone_02_kirana_store',
  },
  {
    id: 'zone_02_kirana_store',
    stageNumber: 2,
    name: 'Bazaar Kirana Store',
    shortName: 'Kirana Store',
    unlockCost: 5000,
    basePayout: 180,
    itemLabel: 'Masala Pack',
    bgmPath: './assets/audio/bgm/bgm_stage2_kirana.ogg',
    groundColor: '#dec59c',
    accentColor: '#0e7490',
    nextZoneId: 'zone_03_surat_textile',
  },
  {
    id: 'zone_03_surat_textile',
    stageNumber: 3,
    name: 'Surat Textile & Silk Hub',
    shortName: 'Surat Textile',
    unlockCost: 75000,
    basePayout: 1450,
    itemLabel: 'Silk Roll',
    bgmPath: './assets/audio/bgm/bgm_stage3_surat.ogg',
    groundColor: '#e8cba5',
    accentColor: '#b81d68',
    nextZoneId: 'zone_04_bengaluru_tech',
  },
  {
    id: 'zone_04_bengaluru_tech',
    stageNumber: 4,
    name: 'Bengaluru Tech Park',
    shortName: 'Bengaluru Tech',
    unlockCost: 1500000,
    basePayout: 18000,
    itemLabel: 'Cloud Pitch',
    bgmPath: './assets/audio/bgm/bgm_stage4_bengaluru.ogg',
    groundColor: '#c3d5d8',
    accentColor: '#0284c7',
    nextZoneId: 'zone_05_dalal_street_ipo',
  },
  {
    id: 'zone_05_dalal_street_ipo',
    stageNumber: 5,
    name: 'Dalal Street IPO Plaza',
    shortName: 'Dalal Street IPO',
    unlockCost: 25000000,
    basePayout: 120000,
    itemLabel: 'IPO Share',
    bgmPath: './assets/audio/bgm/bgm_stage4_bengaluru.ogg',
    groundColor: '#d9cfc0',
    accentColor: '#eab308',
    nextZoneId: null,
  },
];

export const VEHICLES: VehicleTier[] = [
  {
    tier: 1,
    name: 'Hero Cycle',
    cost: 1500,
    prestigeBonus: 0.05,
    glbPath: './assets/models/vehicles/garage_01_cycle.glb',
    sfxName: 'sfx_veh_cycle_bell',
    targetHeight: 1.25,
  },
  {
    tier: 2,
    name: 'Auto-Rickshaw',
    cost: 7500,
    prestigeBonus: 0.12,
    glbPath: './assets/models/vehicles/garage_02_auto_rickshaw.glb',
    sfxName: 'sfx_veh_auto_horn',
    targetHeight: 1.95,
  },
  {
    tier: 3,
    name: 'Royal Bullet Bike',
    cost: 25000,
    prestigeBonus: 0.25,
    glbPath: './assets/models/vehicles/garage_03_bullet_bike.glb',
    sfxName: 'sfx_veh_bullet_rev',
    targetHeight: 1.4,
  },
  {
    tier: 4,
    name: 'Executive SUV',
    cost: 100000,
    prestigeBonus: 0.5,
    glbPath: './assets/models/vehicles/garage_04_executive_suv.glb',
    sfxName: 'sfx_veh_suv_lock',
    targetHeight: 2.0,
  },
  {
    tier: 5,
    name: 'Tycoon Helicopter',
    cost: 500000,
    prestigeBonus: 1.25,
    glbPath: './assets/models/vehicles/garage_05_helicopter.glb',
    sfxName: 'sfx_veh_heli_blades',
    targetHeight: 2.6,
  },
];

export const LOGIN_REWARDS = [
  { day: 1, label: '₹5,000', rupees: 5000, gems: 0 },
  { day: 2, label: '30 Gems', rupees: 0, gems: 30 },
  { day: 3, label: 'Scooter Boost', rupees: 12000, gems: 15 },
  { day: 4, label: '₹25,000', rupees: 25000, gems: 0 },
  { day: 5, label: '75 Gems', rupees: 0, gems: 75 },
  { day: 6, label: '₹60,000', rupees: 60000, gems: 20 },
  { day: 7, label: 'Rare Manager', rupees: 150000, gems: 100 },
];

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
  const b = zone.basePayout;
  const pads: PadDefinition[] = [
    {
      id: `${zone.id}_boiler`,
      label: zone.stageNumber === 1 ? 'Brass Boiler Lv.2' : 'Station Upgrade',
      type: 'boiler',
      cost: Math.round(b * 7),
      x: -5.2,
      z: -0.8,
      passiveBonus: Math.round(b * 0.45),
    },
    {
      id: `${zone.id}_seating`,
      label: zone.stageNumber === 1 ? 'Plastic Stools' : 'Expand Queue',
      type: 'seating',
      cost: Math.round(b * 12),
      x: -5.2,
      z: 2.6,
      passiveBonus: Math.round(b * 0.65),
    },
    {
      id: `${zone.id}_master`,
      label: zone.stageNumber === 1 ? 'Hire Chai Master' : 'Hire Specialist',
      type: 'chai_master',
      cost: Math.round(b * 18),
      x: 5.4,
      z: -0.8,
      passiveBonus: Math.round(b * 1.1),
    },
    {
      id: `${zone.id}_cashier`,
      label: 'Hire Cashier',
      type: 'cashier',
      cost: Math.round(b * 32),
      x: 5.4,
      z: 1.9,
      passiveBonus: Math.round(b * 1.8),
    },
    {
      id: `${zone.id}_rider`,
      label: 'Delivery Rider',
      type: 'rider',
      cost: Math.round(b * 52),
      x: 5.4,
      z: 4.4,
      passiveBonus: Math.round(b * 2.8),
    },
  ];
  if (zone.nextZoneId) {
    const nextZ = getZoneById(zone.nextZoneId);
    pads.push({
      id: `${zone.id}_unlock_next`,
      label: `Unlock ${nextZ.shortName}`,
      type: 'next_zone',
      cost: nextZ.unlockCost,
      x: -1.4,
      z: 6.6,
      passiveBonus: 0,
    });
  } else {
    pads.push({
      id: `${zone.id}_ipo_bell`,
      label: 'Ring IPO Bell!',
      type: 'ipo_bell',
      cost: 500000,
      x: 0,
      z: 3.4,
      passiveBonus: 0,
    });
  }
  return pads;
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
