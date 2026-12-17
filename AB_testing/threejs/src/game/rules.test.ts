import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLAYER_RADIUS,
  QUEUE_SLOTS,
  STATION_POSITIONS,
  ZONES,
  calculatePendingIpoEquity,
  createInitialEconomy,
  evaluateDealSlider,
  formatINR,
  getCollidersForZone,
  getGlobalIncomeMultiplier,
  getPadsForZone,
  getZoneById,
  recalculatePassivePerSec,
  resolveCircleAabbCollision,
  resolveCustomerOverlap,
  stepPadDrain,
} from './rules';

test('formatINR formats rupees, K, Lakhs, and Crores accurately', () => {
  assert.equal(formatINR(500), '₹500');
  assert.equal(formatINR(12500), '₹12.5K');
  assert.equal(formatINR(450000), '₹4.50L');
  assert.equal(formatINR(12500000), '₹1.25Cr');
});

test('all 5 zones match canonical GDD & level design prices', () => {
  assert.equal(ZONES.length, 5);
  assert.equal(getZoneById('zone_01_chai_tapri').unlockCost, 0);
  assert.equal(getZoneById('zone_02_kirana_store').unlockCost, 5_000);
  assert.equal(getZoneById('zone_03_surat_textile').unlockCost, 75_000);
  assert.equal(getZoneById('zone_04_bengaluru_tech').unlockCost, 1_500_000);
  assert.equal(getZoneById('zone_05_dalal_street_ipo').unlockCost, 100_000_000);

  const stage1Pads = getPadsForZone(getZoneById('zone_01_chai_tapri'));
  assert.equal(stage1Pads.length, 6);
  assert.equal(stage1Pads[0].cost, 250);
  assert.equal(stage1Pads[1].cost, 450);
  assert.equal(stage1Pads[2].cost, 600);
  assert.equal(stage1Pads[5].type, 'next_zone');
  assert.equal(stage1Pads[5].cost, 5_000);

  const stage2Pads = getPadsForZone(getZoneById('zone_02_kirana_store'));
  assert.equal(stage2Pads[0].label, 'Masala & Dal Aisle');
  assert.equal(stage2Pads[0].cost, 6_000);
  assert.equal(stage2Pads[4].cost, 75_000);

  const stage3Pads = getPadsForZone(getZoneById('zone_03_surat_textile'));
  assert.equal(stage3Pads[0].label, 'Jacquard Power Loom');
  assert.equal(stage3Pads[0].cost, 95_000);
  assert.equal(stage3Pads[4].cost, 1_500_000);

  const stage4Pads = getPadsForZone(getZoneById('zone_04_bengaluru_tech'));
  assert.equal(stage4Pads[0].label, 'Cloud Server Cluster');
  assert.equal(stage4Pads[0].cost, 1_800_000);
  assert.equal(stage4Pads[4].cost, 100_000_000);

  const stage5Pads = getPadsForZone(getZoneById('zone_05_dalal_street_ipo'));
  assert.ok(stage5Pads.some((p) => p.type === 'ipo_bell'));
});

test('recalculatePassivePerSec is idempotent and never double-counts on stage reload', () => {
  const purchased = ['tapri_kettle_2', 'tapri_seating_stools', 'kirana_spice_aisle'];
  assert.equal(recalculatePassivePerSec(purchased), 18 + 32 + 180);
  assert.equal(recalculatePassivePerSec([...purchased, 'tapri_kettle_2']), 230);
});

test('global income multiplier stacks equity, 2x boost, festival, and garage tiers', () => {
  const s = createInitialEconomy();
  assert.equal(getGlobalIncomeMultiplier(s), 1.05);
  s.founderEquityPct = 10; // 2.5x
  s.boost2xRemaining = 300; // 2x
  s.festivalRemaining = 30; // 2x
  s.garageTier = 2; // +0.05 +0.12 = 1.17x
  assert.ok(Math.abs(getGlobalIncomeMultiplier(s) - 2.5 * 2 * 2 * 1.17) < 0.001);
});

test('stepPadDrain smoothly spends rupees and completes pad unlock', () => {
  const r1 = stepPadDrain(500, 250, 0, 0.5);
  assert.ok(r1.spent > 0 && r1.newRupees < 500 && !r1.completed);
  const r2 = stepPadDrain(r1.newRupees, 250, r1.newPaid, 2.0);
  assert.equal(r2.completed, true);
  assert.equal(r2.newPaid, 250);
});

test('resolveCircleAabbCollision prevents walking through counters and slides smoothly', () => {
  const tapriColliders = getCollidersForZone('zone_01_chai_tapri');
  // Attempt to move straight into tapri_canopy_counter (minZ: -5.3, maxZ: -2.45)
  const hit = resolveCircleAabbCollision(0, -2.6, PLAYER_RADIUS, tapriColliders);
  assert.equal(hit.collided, true);
  assert.ok(hit.z >= -2.45 + PLAYER_RADIUS - 1e-4, `Expected z pushed out >= ${-2.45 + PLAYER_RADIUS}, got ${hit.z}`);

  // Garage bay blocks southwest corner (-9.3..-6.2, 4.1..6.8)
  const garageHit = resolveCircleAabbCollision(-7.5, 5.2, PLAYER_RADIUS, tapriColliders);
  assert.equal(garageHit.collided, true);
});

test('all interactive stations, queue slots, and floor pads remain collision-free in every zone', () => {
  for (const zone of ZONES) {
    const colliders = getCollidersForZone(zone.id);
    const pointsToCheck = [
      { name: 'brew', ...STATION_POSITIONS.brew },
      { name: 'serve', ...STATION_POSITIONS.serve },
      { name: 'cashTray', ...STATION_POSITIONS.cashTray },
      ...QUEUE_SLOTS.map((q, idx) => ({ name: `queue_${idx}`, ...q })),
      ...getPadsForZone(zone).map((p) => ({ name: `pad_${p.id}`, x: p.x, z: p.z })),
    ];
    for (const pt of pointsToCheck) {
      const res = resolveCircleAabbCollision(pt.x, pt.z, PLAYER_RADIUS, colliders);
      assert.equal(
        res.collided,
        false,
        `${zone.id} point ${pt.name} (${pt.x}, ${pt.z}) collided with obstacle -> pushed to (${res.x.toFixed(2)}, ${res.z.toFixed(2)})`,
      );
    }
  }
});

test('resolveCustomerOverlap pushes player clear of waiting customers', () => {
  const res = resolveCustomerOverlap(1.5, 1.55, PLAYER_RADIUS, [{ x: 1.5, z: 1.5 }]);
  const dist = Math.hypot(res.x - 1.5, res.z - 1.5);
  assert.ok(dist >= PLAYER_RADIUS + 0.36 - 1e-4);
});

test('IPO equity calculation and Shark deal slider evaluation work cleanly', () => {
  assert.equal(calculatePendingIpoEquity(10_000), 0);
  assert.ok(calculatePendingIpoEquity(250_000) >= 15);
  assert.deepEqual(evaluateDealSlider(0.5), { success: true, multiplier: 3.0 });
  assert.deepEqual(evaluateDealSlider(0.15), { success: false, multiplier: 0.5 });
});
