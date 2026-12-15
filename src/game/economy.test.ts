import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyIpoPrestige,
  applyPadContribution,
  applyVehiclePurchase,
  calculateEffectivePassivePerSec,
  calculateGlobalMultiplier,
  calculateOfflineEarnings,
  calculatePendingIpoEquity,
  calculateServePayout,
  createInitialGameState,
  evaluateNegotiationDeal,
  formatINR,
  IPO_MIN_LIFETIME_RUPEES,
} from './economy';
import { GODOT_PROJECT_NAME, GODOT_SCAFFOLD_FILES } from '../data/godotScaffold';

test('formatINR formats rupees in Indian numbering system (K, L, Cr)', () => {
  assert.equal(formatINR(500), '₹500');
  assert.equal(formatINR(4500), '₹4.5K');
  assert.equal(formatINR(125000), '₹1.25L');
  assert.equal(formatINR(25000000), '₹2.50Cr');
});

test('pad contribution smoothly drains rupees and completes upgrade unlock', () => {
  const initial = createInitialGameState();
  const partial = applyPadContribution(initial, 'tapri_boiler_2', 100);
  assert.equal(partial.completed, false);
  assert.equal(partial.spent, 100);
  assert.equal(partial.nextState.rupees, 400);

  const finish = applyPadContribution(partial.nextState, 'tapri_boiler_2', 200);
  assert.equal(finish.completed, true);
  assert.equal(finish.spent, 120);
  assert.equal(finish.nextState.rupees, 280);
  assert.ok(finish.nextState.purchasedPads.includes('tapri_boiler_2'));
  assert.ok(calculateEffectivePassivePerSec(finish.nextState) >= 25);
});

test('garage vehicle purchase advances tier and increases global multiplier', () => {
  const state = { ...createInitialGameState(), rupees: 1000 };
  const beforeMult = calculateGlobalMultiplier(state);
  const res = applyVehiclePurchase(state);
  assert.equal(res.vehicle?.id, 'cycle');
  assert.equal(res.nextState.garageTier, 1);
  assert.equal(res.nextState.rupees, 400);
  assert.ok(calculateGlobalMultiplier(res.nextState) > beforeMult);
});

test('VIP serve payout grants 5x bonus and stacks with festival surge', () => {
  const baseState = createInitialGameState();
  const normal = calculateServePayout(baseState, 'chai_tapri', false);
  const vip = calculateServePayout(baseState, 'chai_tapri', true);
  assert.equal(vip, normal * 5);

  const festivalState = { ...baseState, festivalSurgeSec: 30 };
  const festivalVip = calculateServePayout(festivalState, 'chai_tapri', true);
  assert.equal(festivalVip, vip * 2);
});

test('Shark-style negotiation slider awards jackpot in sweet spot', () => {
  const jackpot = evaluateNegotiationDeal(50, 1000);
  assert.equal(jackpot.outcome, 'jackpot');
  assert.equal(jackpot.cashWon, 2400);
  assert.equal(jackpot.gemsWon, 12);

  const walkout = evaluateNegotiationDeal(95, 1000);
  assert.equal(walkout.outcome, 'walkout');
  assert.equal(walkout.cashWon, 300);
});

test('IPO prestige resets zones and awards permanent Founder Equity multiplier', () => {
  const ready = {
    ...createInitialGameState(),
    rupees: 60000,
    lifetimeRupees: IPO_MIN_LIFETIME_RUPEES + 15000,
    unlockedZones: ['chai_tapri', 'kirana_store'] as ('chai_tapri' | 'kirana_store')[],
    purchasedPads: ['tapri_boiler_2', 'unlock_kirana'],
  };
  const pending = calculatePendingIpoEquity(ready.lifetimeRupees);
  assert.ok(pending >= 5);

  const after = applyIpoPrestige(ready);
  assert.equal(after.equityGained, pending);
  assert.equal(after.nextState.rupees, 500);
  assert.equal(after.nextState.founderEquityPct, pending);
  assert.deepEqual(after.nextState.unlockedZones, ['chai_tapri']);
  assert.ok(calculateGlobalMultiplier(after.nextState) > 1);
});

test('offline earnings enforces 2h base cap and 6h extended cap', () => {
  const base = calculateOfflineEarnings(100, 10 * 3600, false);
  assert.equal(base.capHours, 2);
  assert.equal(base.clampedSeconds, 7200);
  assert.equal(base.earned, 540000);

  const extended = calculateOfflineEarnings(100, 10 * 3600, true);
  assert.equal(extended.capHours, 6);
  assert.equal(extended.clampedSeconds, 21600);
  assert.equal(extended.earned, 1620000);
});

test('Godot 4 project scaffolding contains project.godot, autoloads, shaders, scenes, and docs', () => {
  assert.equal(GODOT_PROJECT_NAME, 'bharat_tycoon_chai_to_ipo');
  const paths = GODOT_SCAFFOLD_FILES.map((f) => f.path);
  assert.ok(paths.includes('project.godot'));
  assert.ok(paths.includes('export_presets.cfg'));
  assert.ok(paths.includes('autoload/EconomyManager.gd'));
  assert.ok(paths.includes('scripts/player/PlayerController.gd'));
  assert.ok(paths.includes('shaders/stylized_gradient_lit.gdshader'));
  assert.ok(paths.includes('scenes/main/Main.tscn'));
  assert.ok(paths.includes('docs/GDD.md'));
  assert.ok(GODOT_SCAFFOLD_FILES.length >= 18);
});
