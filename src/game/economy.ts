export type ZoneId = 'chai_tapri' | 'kirana_store' | 'surat_textile' | 'bengaluru_tech';

export interface ZoneConfig {
  id: ZoneId;
  order: number;
  name: string;
  city: string;
  tagline: string;
  unlockCost: number;
  baseServePayout: number;
  accentHex: string;
  worldCenter: [number, number]; // [x, z] in 3D isometric plaza
}

export interface UpgradePadConfig {
  id: string;
  zoneId: ZoneId;
  name: string;
  role: string;
  category: 'station' | 'staff' | 'zone_unlock' | 'decor';
  cost: number;
  passivePerSec: number;
  serveBonus: number;
  worldPos: [number, number];
  requiresPadId?: string;
  unlocksZoneId?: ZoneId;
}

export interface GarageVehicleConfig {
  tier: number;
  id: string;
  name: string;
  subtitle: string;
  cost: number;
  incomeBonusPct: number;
  worldPos: [number, number];
}

export interface DailyRewardItem {
  day: number;
  title: string;
  rewardText: string;
  rupees?: number;
  gems?: number;
  speedBoost?: boolean;
}

export interface AchievementConfig {
  id: string;
  title: string;
  target: number;
  metric: 'serves' | 'pads' | 'zones' | 'garage' | 'deals' | 'lifetime' | 'ipos';
  gemReward: number;
}

export type RiskEventType = 'vip_rush' | 'deal_negotiation' | 'festival_surge';

export interface ActiveRiskEvent {
  type: RiskEventType;
  title: string;
  subtitle: string;
  remainingSec: number;
  durationSec: number;
  festivalName?: 'Diwali' | 'Holi' | 'Cricket Match Day';
  offerCash?: number;
}

export interface GameEconomyState {
  rupees: number;
  lifetimeRupees: number;
  gems: number;
  founderEquityPct: number;
  ipoCount: number;
  unlockedZones: ZoneId[];
  purchasedPads: string[];
  padProgress: Record<string, number>;
  garageTier: number;
  chaisServed: number;
  dealsWon: number;
  staffCount: number;
  adRevenueBoostSec: number;
  staffSpeedBoostSec: number;
  festivalSurgeSec: number;
  offlineCapExtended: boolean;
  claimedDailyDays: number[];
  claimedAchievements: string[];
}

export const ZONES: ZoneConfig[] = [
  {
    id: 'chai_tapri',
    order: 1,
    name: 'Roadside Chai Tapri',
    city: 'Mumbai Corner',
    tagline: 'Brass kettle, clay kulhads & morning commuters',
    unlockCost: 0,
    baseServePayout: 45,
    accentHex: '#f59e0b',
    worldCenter: [-5.5, 4.5],
  },
  {
    id: 'kirana_store',
    order: 2,
    name: 'Bazaar Kirana Store',
    city: 'Old Delhi Market',
    tagline: 'Spice jars, rice sacks & rapid neighborhood delivery',
    unlockCost: 1400,
    baseServePayout: 145,
    accentHex: '#10b981',
    worldCenter: [6.0, 4.5],
  },
  {
    id: 'surat_textile',
    order: 3,
    name: 'Surat Textile Hub',
    city: 'Gujarat Trade Corridor',
    tagline: 'Vibrant silk bolts, mechanical looms & export crates',
    unlockCost: 6500,
    baseServePayout: 420,
    accentHex: '#ec4899',
    worldCenter: [-5.5, -6.0],
  },
  {
    id: 'bengaluru_tech',
    order: 4,
    name: 'Bengaluru Tech Park',
    city: 'Electronic City',
    tagline: 'Cloud server pods, artisanal brews & SaaS unicorns',
    unlockCost: 22000,
    baseServePayout: 1200,
    accentHex: '#06b6d4',
    worldCenter: [6.0, -6.0],
  },
];

export const UPGRADE_PADS: UpgradePadConfig[] = [
  // Zone 1: Chai Tapri
  {
    id: 'tapri_boiler_2',
    zoneId: 'chai_tapri',
    name: 'Brass Boiler Lv.2',
    role: '+₹25/s & faster chai brew',
    category: 'station',
    cost: 220,
    passivePerSec: 25,
    serveBonus: 20,
    worldPos: [-8.2, 6.2],
  },
  {
    id: 'tapri_stools',
    zoneId: 'chai_tapri',
    name: 'Street Stools & Toran',
    role: '+₹40/s & marigold canopy',
    category: 'decor',
    cost: 480,
    passivePerSec: 40,
    serveBonus: 30,
    worldPos: [-3.0, 6.8],
    requiresPadId: 'tapri_boiler_2',
  },
  {
    id: 'tapri_chai_master',
    zoneId: 'chai_tapri',
    name: 'Hire Chai Master',
    role: 'Auto-serves customers (+₹85/s)',
    category: 'staff',
    cost: 850,
    passivePerSec: 85,
    serveBonus: 35,
    worldPos: [-5.5, 7.6],
    requiresPadId: 'tapri_boiler_2',
  },
  // Zone 2: Kirana Store
  {
    id: 'unlock_kirana',
    zoneId: 'chai_tapri',
    name: 'Buy Kirana Store',
    role: 'Unlocks Zone 2 (+₹140/s)',
    category: 'zone_unlock',
    cost: 1400,
    passivePerSec: 140,
    serveBonus: 65,
    worldPos: [1.5, 4.8],
    unlocksZoneId: 'kirana_store',
  },
  {
    id: 'kirana_spice_aisle',
    zoneId: 'kirana_store',
    name: 'Masala & Grain Racks',
    role: '+₹220/s high-margin staples',
    category: 'station',
    cost: 2400,
    passivePerSec: 220,
    serveBonus: 80,
    worldPos: [8.8, 6.6],
  },
  {
    id: 'kirana_delivery_rider',
    zoneId: 'kirana_store',
    name: 'Hire Delivery Rider',
    role: 'Auto home-delivery (+₹380/s)',
    category: 'staff',
    cost: 4200,
    passivePerSec: 380,
    serveBonus: 110,
    worldPos: [4.2, 7.6],
    requiresPadId: 'kirana_spice_aisle',
  },
  // Zone 3: Surat Textile Hub
  {
    id: 'unlock_surat',
    zoneId: 'kirana_store',
    name: 'Buy Surat Textile Hub',
    role: 'Unlocks Zone 3 (+₹650/s)',
    category: 'zone_unlock',
    cost: 6500,
    passivePerSec: 650,
    serveBonus: 220,
    worldPos: [-5.5, -1.2],
    unlocksZoneId: 'surat_textile',
  },
  {
    id: 'surat_power_looms',
    zoneId: 'surat_textile',
    name: 'Jacquard Silk Looms',
    role: '+₹1.1K/s export weaving',
    category: 'station',
    cost: 11500,
    passivePerSec: 1100,
    serveBonus: 320,
    worldPos: [-8.5, -3.5],
  },
  {
    id: 'surat_export_manager',
    zoneId: 'surat_textile',
    name: 'Hire Export Manager',
    role: 'Auto-ships crates (+₹1.8K/s)',
    category: 'staff',
    cost: 16500,
    passivePerSec: 1800,
    serveBonus: 450,
    worldPos: [-2.6, -3.5],
    requiresPadId: 'surat_power_looms',
  },
  // Zone 4: Bengaluru Tech Park
  {
    id: 'unlock_bengaluru',
    zoneId: 'surat_textile',
    name: 'Buy Bengaluru Tech Park',
    role: 'Unlocks Zone 4 (+₹3.2K/s)',
    category: 'zone_unlock',
    cost: 22000,
    passivePerSec: 3200,
    serveBonus: 700,
    worldPos: [1.5, -5.8],
    unlocksZoneId: 'bengaluru_tech',
  },
  {
    id: 'tech_server_pods',
    zoneId: 'bengaluru_tech',
    name: 'AI Cloud Server Pods',
    role: '+₹5.5K/s SaaS ARR engine',
    category: 'station',
    cost: 36000,
    passivePerSec: 5500,
    serveBonus: 1000,
    worldPos: [8.8, -3.4],
  },
  {
    id: 'tech_cto_manager',
    zoneId: 'bengaluru_tech',
    name: 'Hire Unicorn CTO',
    role: 'Prepares Dalal St IPO (+₹9.5K/s)',
    category: 'staff',
    cost: 58000,
    passivePerSec: 9500,
    serveBonus: 1600,
    worldPos: [4.2, -3.2],
    requiresPadId: 'tech_server_pods',
  },
];

export const GARAGE_VEHICLES: GarageVehicleConfig[] = [
  {
    tier: 1,
    id: 'cycle',
    name: 'Hero Cycle',
    subtitle: 'Humble street hustle',
    cost: 600,
    incomeBonusPct: 10,
    worldPos: [-10.8, 9.6],
  },
  {
    tier: 2,
    id: 'auto_rickshaw',
    name: 'Auto-Rickshaw',
    subtitle: 'Iconic green & yellow 3-wheeler',
    cost: 2500,
    incomeBonusPct: 20,
    worldPos: [-6.6, 10.1],
  },
  {
    tier: 3,
    id: 'bullet_bike',
    name: 'Royal Bullet Bike',
    subtitle: 'Chrome thumper cruiser',
    cost: 9500,
    incomeBonusPct: 35,
    worldPos: [-2.0, 10.1],
  },
  {
    tier: 4,
    id: 'executive_suv',
    name: 'Executive SUV',
    subtitle: 'Founder convoy presence',
    cost: 32000,
    incomeBonusPct: 60,
    worldPos: [3.4, 10.1],
  },
  {
    tier: 5,
    id: 'tycoon_helicopter',
    name: 'Tycoon Helicopter',
    subtitle: 'Dalal Street rooftop helipad',
    cost: 120000,
    incomeBonusPct: 120,
    worldPos: [9.2, 9.8],
  },
];

export const DAILY_REWARDS: DailyRewardItem[] = [
  { day: 1, title: 'Day 1 Seed Cash', rewardText: '₹5,000', rupees: 5000 },
  { day: 2, title: 'Day 2 Gems', rewardText: '25 Gems', gems: 25 },
  { day: 3, title: 'Day 3 Scooter Boost', rewardText: '5m Speed + ₹8K', rupees: 8000, speedBoost: true },
  { day: 4, title: 'Day 4 Angel Grant', rewardText: '₹15,000', rupees: 15000 },
  { day: 5, title: 'Day 5 Gold Vault', rewardText: '60 Gems', gems: 60 },
  { day: 6, title: 'Day 6 Bulk Order', rewardText: '₹35,000', rupees: 35000 },
  { day: 7, title: 'Day 7 Rare Manager', rewardText: '120 Gems + ₹50K', rupees: 50000, gems: 120 },
];

export const ACHIEVEMENTS: AchievementConfig[] = [
  { id: 'ach_chai_10', title: 'Serve 10 Customers', target: 10, metric: 'serves', gemReward: 15 },
  { id: 'ach_pads_3', title: 'Build 3 Upgrades', target: 3, metric: 'pads', gemReward: 20 },
  { id: 'ach_kirana', title: 'Unlock Kirana Store', target: 2, metric: 'zones', gemReward: 30 },
  { id: 'ach_auto', title: 'Park Auto-Rickshaw', target: 2, metric: 'garage', gemReward: 35 },
  { id: 'ach_deal', title: 'Close 1 Shark Deal', target: 1, metric: 'deals', gemReward: 25 },
  { id: 'ach_lakh', title: 'Earn ₹1 Lakh Lifetime', target: 100000, metric: 'lifetime', gemReward: 50 },
  { id: 'ach_ipo', title: 'Ring the IPO Bell', target: 1, metric: 'ipos', gemReward: 100 },
];

export const IPO_MIN_LIFETIME_RUPEES = 45000;

export function createInitialGameState(): GameEconomyState {
  return {
    rupees: 500,
    lifetimeRupees: 500,
    gems: 25,
    founderEquityPct: 0,
    ipoCount: 0,
    unlockedZones: ['chai_tapri'],
    purchasedPads: [],
    padProgress: {},
    garageTier: 0,
    chaisServed: 0,
    dealsWon: 0,
    staffCount: 0,
    adRevenueBoostSec: 0,
    staffSpeedBoostSec: 0,
    festivalSurgeSec: 0,
    offlineCapExtended: false,
    claimedDailyDays: [],
    claimedAchievements: [],
  };
}

export function formatINR(value: number): string {
  const safe = Math.max(0, Number.isFinite(value) ? value : 0);
  if (safe >= 10_000_000) {
    return `₹${(safe / 10_000_000).toFixed(2)}Cr`;
  }
  if (safe >= 100_000) {
    return `₹${(safe / 100_000).toFixed(2)}L`;
  }
  if (safe >= 1000) {
    return `₹${(safe / 1000).toFixed(1)}K`;
  }
  return `₹${Math.round(safe)}`;
}

export function calculateBasePassiveIncome(purchasedPads: string[]): number {
  let total = 0;
  for (const padId of purchasedPads) {
    const pad = UPGRADE_PADS.find((p) => p.id === padId);
    if (pad) total += pad.passivePerSec;
  }
  return total;
}

export function calculateServePayout(state: GameEconomyState, zoneId: ZoneId, isVip: boolean): number {
  const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
  let bonus = 0;
  for (const padId of state.purchasedPads) {
    const pad = UPGRADE_PADS.find((p) => p.id === padId);
    if (pad && pad.zoneId === zoneId) {
      bonus += pad.serveBonus;
    }
  }
  const vipMult = isVip ? 5 : 1;
  return Math.round((zone.baseServePayout + bonus) * vipMult * calculateGlobalMultiplier(state));
}

export function calculateGarageBonusMultiplier(garageTier: number): number {
  let pct = 0;
  for (const v of GARAGE_VEHICLES) {
    if (v.tier <= garageTier) pct += v.incomeBonusPct;
  }
  return 1 + pct / 100;
}

export function calculateGlobalMultiplier(state: GameEconomyState): number {
  const equityMult = 1 + state.founderEquityPct * 0.15;
  const garageMult = calculateGarageBonusMultiplier(state.garageTier);
  const adMult = state.adRevenueBoostSec > 0 ? 2.0 : 1.0;
  const festivalMult = state.festivalSurgeSec > 0 ? 2.0 : 1.0;
  return Number((equityMult * garageMult * adMult * festivalMult).toFixed(2));
}

export function calculateEffectivePassivePerSec(state: GameEconomyState): number {
  const base = calculateBasePassiveIncome(state.purchasedPads);
  const speedMult = state.staffSpeedBoostSec > 0 ? 1.5 : 1.0;
  return Math.round(base * calculateGlobalMultiplier(state) * speedMult);
}

export function calculatePendingIpoEquity(lifetimeRupees: number): number {
  if (lifetimeRupees < IPO_MIN_LIFETIME_RUPEES) return 0;
  return Math.max(5, Math.floor(Math.sqrt(lifetimeRupees / 12000) * 5));
}

export function calculateOfflineEarnings(
  passivePerSec: number,
  secondsAway: number,
  extendedCap: boolean
): { earned: number; clampedSeconds: number; capHours: number } {
  const capHours = extendedCap ? 6 : 2;
  const capSeconds = capHours * 3600;
  const clampedSeconds = Math.max(0, Math.min(Math.floor(secondsAway), capSeconds));
  const earned = Math.round(passivePerSec * clampedSeconds * 0.75);
  return { earned, clampedSeconds, capHours };
}

export function evaluateNegotiationDeal(
  sliderPos: number,
  baseOfferCash: number
): { outcome: 'jackpot' | 'deal' | 'walkout'; cashWon: number; gemsWon: number; headline: string } {
  const clamped = Math.max(0, Math.min(100, sliderPos));
  // Sweet spot between 42 and 58 gives Shark Jackpot!
  if (clamped >= 42 && clamped <= 58) {
    return {
      outcome: 'jackpot',
      cashWon: Math.round(baseOfferCash * 2.4),
      gemsWon: 12,
      headline: 'All-Shark Term Sheet Signed!',
    };
  }
  if (clamped >= 25 && clamped <= 75) {
    return {
      outcome: 'deal',
      cashWon: Math.round(baseOfferCash * 1.25),
      gemsWon: 4,
      headline: 'Solid Angel Deal Closed',
    };
  }
  return {
    outcome: 'walkout',
    cashWon: Math.round(baseOfferCash * 0.3),
    gemsWon: 0,
    headline: 'Investor Passed — Consolation Tip',
  };
}

export function isPadAvailable(state: GameEconomyState, pad: UpgradePadConfig): boolean {
  if (state.purchasedPads.includes(pad.id)) return false;
  if (!state.unlockedZones.includes(pad.zoneId)) return false;
  if (pad.requiresPadId && !state.purchasedPads.includes(pad.requiresPadId)) return false;
  return true;
}

export function applyPadContribution(
  state: GameEconomyState,
  padId: string,
  drainAmount: number
): { nextState: GameEconomyState; completed: boolean; spent: number } {
  const pad = UPGRADE_PADS.find((p) => p.id === padId);
  if (!pad || !isPadAvailable(state, pad)) {
    return { nextState: state, completed: false, spent: 0 };
  }
  const paidSoFar = state.padProgress[padId] ?? 0;
  const remaining = Math.max(0, pad.cost - paidSoFar);
  const spendable = Math.min(remaining, drainAmount, state.rupees);
  if (spendable <= 0) {
    return { nextState: state, completed: false, spent: 0 };
  }

  const newPaid = paidSoFar + spendable;
  const completed = newPaid >= pad.cost - 0.01;
  const nextPadProgress = { ...state.padProgress };
  const nextPurchased = [...state.purchasedPads];
  const nextZones = [...state.unlockedZones];
  let nextStaff = state.staffCount;

  if (completed) {
    delete nextPadProgress[padId];
    nextPurchased.push(padId);
    if (pad.category === 'staff') nextStaff += 1;
    if (pad.unlocksZoneId && !nextZones.includes(pad.unlocksZoneId)) {
      nextZones.push(pad.unlocksZoneId);
    }
  } else {
    nextPadProgress[padId] = newPaid;
  }

  return {
    completed,
    spent: spendable,
    nextState: {
      ...state,
      rupees: Math.max(0, state.rupees - spendable),
      purchasedPads: nextPurchased,
      padProgress: nextPadProgress,
      unlockedZones: nextZones,
      staffCount: nextStaff,
    },
  };
}

export function applyVehiclePurchase(state: GameEconomyState): {
  nextState: GameEconomyState;
  vehicle: GarageVehicleConfig | null;
} {
  const nextVehicle = GARAGE_VEHICLES.find((v) => v.tier === state.garageTier + 1);
  if (!nextVehicle || state.rupees < nextVehicle.cost) {
    return { nextState: state, vehicle: null };
  }
  return {
    vehicle: nextVehicle,
    nextState: {
      ...state,
      rupees: state.rupees - nextVehicle.cost,
      garageTier: nextVehicle.tier,
    },
  };
}

export function applyIpoPrestige(state: GameEconomyState): {
  nextState: GameEconomyState;
  equityGained: number;
} {
  const equityGained = calculatePendingIpoEquity(state.lifetimeRupees);
  if (equityGained <= 0) {
    return { nextState: state, equityGained: 0 };
  }
  return {
    equityGained,
    nextState: {
      ...state,
      rupees: 500,
      founderEquityPct: state.founderEquityPct + equityGained,
      ipoCount: state.ipoCount + 1,
      unlockedZones: ['chai_tapri'],
      purchasedPads: [],
      padProgress: {},
      staffCount: 0,
      gems: state.gems + 50,
    },
  };
}
