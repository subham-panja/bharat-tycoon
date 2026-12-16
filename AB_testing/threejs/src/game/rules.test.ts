import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePendingIpoEquity,
  createInitialEconomy,
  evaluateDealSlider,
  formatINR,
  getGlobalIncomeMultiplier,
  getPadsForZone,
  getZoneById,
  stepPadDrain,
} from './rules';

test('formatINR formats rupees, K, Lakhs, and Crores accurately', () => {
  assert.equal(formatINR(500), '₹500');
  assert.equal(formatINR(12500), '₹12.5K');
  assert.equal(formatINR(450000), '₹4.50L');
  assert.equal(formatINR(12500000), '₹1.25Cr');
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
  const r1 = stepPadDrain(500, 245, 0, 0.5);
  assert.ok(r1.spent > 0 && r1.newRupees < 500 && !r1.completed);
  const r2 = stepPadDrain(r1.newRupees, 245, r1.newPaid, 2.0);
  assert.equal(r2.completed, true);
  assert.equal(r2.newPaid, 245);
});

test('getPadsForZone provides boiler, staff hires, and next zone unlock pad', () => {
  const pads = getPadsForZone(getZoneById('zone_01_chai_tapri'));
  assert.equal(pads.length, 6);
  assert.ok(pads.some((p) => p.type === 'chai_master'));
  assert.ok(pads.some((p) => p.type === 'next_zone' && p.cost === 5000));
});

test('IPO equity calculation and Shark deal slider evaluation work cleanly', () => {
  assert.equal(calculatePendingIpoEquity(10000), 0);
  assert.ok(calculatePendingIpoEquity(250000) >= 15);
  assert.deepEqual(evaluateDealSlider(0.5), { success: true, multiplier: 3.0 });
  assert.deepEqual(evaluateDealSlider(0.15), { success: false, multiplier: 0.5 });
});
