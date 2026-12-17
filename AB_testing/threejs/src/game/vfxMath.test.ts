import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampDelta,
  computeParabolicArcPoint,
  computeProceduralPose,
  computeSquashScale,
} from './vfxMath';

test('clampDelta bounds frame deltas cleanly to <= 0.05s', () => {
  assert.equal(clampDelta(0.016), 0.016);
  assert.equal(clampDelta(0.45), 0.05);
  assert.equal(clampDelta(-0.1), 0);
  assert.equal(clampDelta(Number.NaN), 0);
});

test('computeSquashScale preserves silhouette punch and clamps extreme impacts', () => {
  const flat = computeSquashScale(0);
  assert.deepEqual(flat, { sx: 1, sy: 1, sz: 1 });
  const squashed = computeSquashScale(0.3);
  assert.ok(squashed.sy < 1 && squashed.sx > 1 && squashed.sz === squashed.sx);
});

test('computeParabolicArcPoint peaks cleanly at t=0.5 and lands on endpoints', () => {
  const a = { x: 0, y: 0, z: 0 };
  const b = { x: 4, y: 1, z: -2 };
  const start = computeParabolicArcPoint(a, b, 0, 2);
  const mid = computeParabolicArcPoint(a, b, 0.5, 2);
  const end = computeParabolicArcPoint(a, b, 1, 2);
  assert.deepEqual(start, { x: 0, y: 0, z: 0 });
  assert.ok(Math.abs(mid.x - 2) < 1e-6 && Math.abs(mid.y - 2.5) < 1e-6);
  assert.ok(Math.abs(end.x - 4) < 1e-6 && Math.abs(end.y - 1) < 1e-6);
});

test('computeProceduralPose raises both arms when carrying and waves when celebrating', () => {
  const carryingIdle = computeProceduralPose({
    mode: 'idle',
    timeSec: 1.0,
    carryCount: 3,
    sprint: false,
    serveProgress: 0,
    impatienceRatio: 1,
  });
  assert.ok(carryingIdle.armLX < -0.5 && carryingIdle.forearmLX < -0.5);

  const serving = computeProceduralPose({
    mode: 'serve',
    timeSec: 0.4,
    carryCount: 1,
    sprint: false,
    serveProgress: 0.5,
    impatienceRatio: 1,
  });
  assert.ok(serving.armRX < -1.0 && serving.spineX > 0.15);

  const celebrating = computeProceduralPose({
    mode: 'celebrate',
    timeSec: 0.5,
    carryCount: 0,
    sprint: false,
    serveProgress: 0,
    impatienceRatio: 1,
  });
  assert.ok(celebrating.armLX < -1.2 && celebrating.armRX < -1.2);
});
