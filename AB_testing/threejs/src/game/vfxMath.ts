export interface ProceduralPoseInput {
  mode: 'idle' | 'walk' | 'serve' | 'celebrate';
  timeSec: number;
  carryCount: number;
  sprint: boolean;
  serveProgress: number;
  impatienceRatio: number;
}

export interface ProceduralPose {
  spineX: number;
  spineY: number;
  spineZ: number;
  headX: number;
  headY: number;
  armLX: number;
  armLZ: number;
  forearmLX: number;
  armRX: number;
  armRZ: number;
  forearmRX: number;
  rootBounceY: number;
  rootPitchX: number;
}

export function clampDelta(rawDt: number): number {
  if (!Number.isFinite(rawDt) || rawDt < 0) return 0;
  return Math.min(rawDt, 0.05);
}

export function computeSquashScale(impact: number): { sx: number; sy: number; sz: number } {
  const clamped = Math.max(-0.4, Math.min(0.6, impact));
  const sy = 1 - clamped * 0.42;
  const sxz = 1 + clamped * 0.28;
  return { sx: sxz, sy, sz: sxz };
}

export function computeParabolicArcPoint(
  from: { x: number; y: number; z: number },
  to: { x: number; y: number; z: number },
  t: number,
  arcHeight: number,
): { x: number; y: number; z: number } {
  const u = Math.max(0, Math.min(1, t));
  return {
    x: from.x + (to.x - from.x) * u,
    y: from.y + (to.y - from.y) * u + Math.sin(u * Math.PI) * arcHeight,
    z: from.z + (to.z - from.z) * u,
  };
}

export function computeProceduralPose(input: ProceduralPoseInput): ProceduralPose {
  const pose: ProceduralPose = {
    spineX: 0,
    spineY: 0,
    spineZ: 0,
    headX: 0,
    headY: 0,
    armLX: 0,
    armLZ: 0,
    forearmLX: 0,
    armRX: 0,
    armRZ: 0,
    forearmRX: 0,
    rootBounceY: 0,
    rootPitchX: 0,
  };

  const t = input.timeSec;
  if (input.mode === 'walk') {
    const stride = input.sprint ? 16 : 11.5;
    const swing = Math.sin(t * stride);
    const bob = Math.abs(Math.sin(t * stride));
    pose.rootBounceY = bob * (input.sprint ? 0.085 : 0.05);
    pose.rootPitchX = input.sprint ? 0.14 : 0.07;
    pose.spineY = swing * 0.12;
    pose.spineX = input.sprint ? 0.1 : 0.04;
    if (input.carryCount > 0) {
      pose.armLX = -0.68;
      pose.forearmLX = -0.78;
      pose.armRX = -0.68;
      pose.forearmRX = -0.78;
    } else {
      pose.armLX = swing * (input.sprint ? 0.42 : 0.24);
      pose.armRX = -swing * (input.sprint ? 0.42 : 0.24);
      pose.forearmLX = -0.22;
      pose.forearmRX = -0.22;
    }
  } else if (input.mode === 'serve') {
    const arc = Math.sin(Math.min(1, Math.max(0, input.serveProgress)) * Math.PI);
    pose.spineX = arc * 0.28;
    pose.spineY = -arc * 0.22;
    pose.armRX = -1.15 * arc - 0.35;
    pose.armRZ = 0.2 * arc;
    pose.forearmRX = -0.55 * (1 - arc * 0.5);
    pose.armLX = -0.28;
    pose.forearmLX = -0.5;
    pose.rootBounceY = arc * 0.05;
  } else if (input.mode === 'celebrate') {
    const wave = Math.sin(t * 14);
    pose.rootBounceY = Math.abs(Math.sin(t * 9.5)) * 0.18;
    pose.spineZ = wave * 0.14;
    pose.armLX = -1.65 + wave * 0.35;
    pose.armLZ = -0.45;
    pose.armRX = -1.65 - wave * 0.35;
    pose.armRZ = 0.45;
    pose.headX = -0.15;
  } else {
    const breath = Math.sin(t * 2.6);
    pose.spineX = breath * 0.035;
    pose.headY = Math.sin(t * 1.15) * 0.12;
    pose.headX = Math.sin(t * 1.9) * 0.04;
    if (input.carryCount > 0) {
      pose.armLX = -0.72 + breath * 0.03;
      pose.forearmLX = -0.84;
      pose.armRX = -0.72 + breath * 0.03;
      pose.forearmRX = -0.84;
    } else {
      pose.armLX = 0.08 + breath * 0.04;
      pose.armLZ = -0.06;
      pose.armRX = 0.08 - breath * 0.04;
      pose.armRZ = 0.06;
    }
    if (input.impatienceRatio < 0.38) {
      const fidget = Math.sin(t * 11);
      pose.rootBounceY = Math.abs(fidget) * 0.05;
      pose.spineZ = fidget * 0.11;
      pose.headY = Math.sin(t * 5.2) * 0.24;
    }
  }

  return pose;
}
