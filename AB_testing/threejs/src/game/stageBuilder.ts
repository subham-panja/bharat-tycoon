import * as THREE from 'three';
import { ZoneConfig, ZoneId } from './rules';

export interface ZoneAnimationHooks {
  swayNodes: Array<{ obj: THREE.Object3D; baseZ: number; phase: number }>;
  spinNodes: Array<{ obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }>;
  pulseEmissives: Array<{ mat: THREE.MeshStandardMaterial; base: number; phase: number; speed: number }>;
  ledTicker: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; offset: number } | null;
  ipoBellPivot: THREE.Object3D | null;
  steamOrigin: THREE.Vector3;
}

export function createZoneTileTexture(zone: ZoneConfig, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = zone.groundColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = zone.tileAltColor;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      if ((x + y) % 2 === 1) {
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
  }

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 120; i++) {
    ctx.fillRect((i * 73) % 256, (i * 137) % 256, 2, 2);
  }

  ctx.strokeStyle = 'rgba(85, 50, 28, 0.22)';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createQueueLaneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 512);
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.78)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 108, 492);
  ctx.fillStyle = 'rgba(255, 248, 232, 0.85)';
  for (let y = 92; y <= 415; y += 108) {
    ctx.beginPath();
    ctx.ellipse(46, y, 10, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(82, y - 16, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(64, y - 58);
    ctx.lineTo(44, y - 36);
    ctx.lineTo(56, y - 36);
    ctx.lineTo(56, y - 24);
    ctx.lineTo(72, y - 24);
    ctx.lineTo(72, y - 36);
    ctx.lineTo(84, y - 36);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(
  text: string,
  bg: string,
  fg: string,
  border: string,
  accentLine?: string,
  canvasW = 512,
  canvasH = 192,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = canvasW;
  c.height = canvasH;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, canvasW - 14, canvasH - 14);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = text.split('\n');
  if (lines.length === 1) {
    ctx.font = `900 ${Math.round(canvasH * 0.25)}px system-ui, sans-serif`;
    ctx.fillText(lines[0], canvasW / 2, canvasH / 2, canvasW - 44);
  } else {
    ctx.font = `900 ${Math.round(canvasH * 0.24)}px system-ui, sans-serif`;
    ctx.fillText(lines[0], canvasW / 2, canvasH * 0.34, canvasW - 36);
    ctx.fillStyle = accentLine || '#fde047';
    ctx.font = `900 ${Math.round(canvasH * 0.27)}px system-ui, sans-serif`;
    ctx.fillText(lines[1], canvasW / 2, canvasH * 0.7, canvasW - 36);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAwningStripeTexture(colorA: string, colorB: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(i * 32, 0, 32, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addMarigoldPlanter(
  parent: THREE.Group,
  x: number,
  z: number,
  hooks: ZoneAnimationHooks,
  variant: 'marigold' | 'palm' = 'marigold',
): void {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.24, 0.44, 10),
    new THREE.MeshStandardMaterial({ color: variant === 'palm' ? '#e2e8f0' : '#b45309', roughness: 0.82 }),
  );
  pot.position.set(x, 0.22, z);
  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(variant === 'palm' ? 0.56 : 0.42, 0),
    new THREE.MeshStandardMaterial({ color: variant === 'palm' ? '#16a34a' : '#15803d', roughness: 0.78 }),
  );
  bush.position.set(x, variant === 'palm' ? 0.88 : 0.64, z);
  parent.add(pot, bush);

  if (variant === 'marigold') {
    for (let b = 0; b < 3; b++) {
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({ color: b === 1 ? '#facc15' : '#f97316', roughness: 0.5 }),
      );
      flower.position.set(x + (b - 1) * 0.16, 0.94 + (b % 2) * 0.08, z + 0.1);
      parent.add(flower);
    }
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.13, 0.65, 6),
      new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.88 }),
    );
    trunk.position.set(x, 0.55, z);
    parent.add(trunk);
  }
  hooks.swayNodes.push({ obj: bush, baseZ: bush.rotation.z, phase: x * 0.7 + z });
}

function addGarlandRow(
  parent: THREE.Group,
  startX: number,
  endX: number,
  y: number,
  z: number,
  count: number,
  withBulbs: boolean,
  hooks: ZoneAnimationHooks,
): void {
  const garlandGroup = new THREE.Group();
  garlandGroup.position.set((startX + endX) * 0.5, y, z);
  const span = endX - startX;
  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    const lx = (t - 0.5) * span;
    const sag = Math.sin(t * Math.PI) * 0.18;
    if (withBulbs) {
      const bulbMat = new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.95,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bulbMat);
      bulb.position.set(lx, 0.14 - sag, 0.04);
      garlandGroup.add(bulb);
      hooks.pulseEmissives.push({ mat: bulbMat, base: 0.85, phase: i * 0.7, speed: 3.4 });
    }
    const marigold = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 7, 7),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#f97316' : '#facc15', roughness: 0.55 }),
    );
    marigold.position.set(lx, -sag, 0);
    garlandGroup.add(marigold);
  }
  parent.add(garlandGroup);
  hooks.swayNodes.push({ obj: garlandGroup, baseZ: 0, phase: z * 0.5 });
}

export function buildZoneArchitecture(
  zone: ZoneConfig,
  zoneGroup: THREE.Group,
  anisotropy: number,
  castShadow: boolean,
): ZoneAnimationHooks {
  const hooks: ZoneAnimationHooks = {
    swayNodes: [],
    spinNodes: [],
    pulseEmissives: [],
    ledTicker: null,
    ipoBellPivot: null,
    steamOrigin: new THREE.Vector3(-2.7, 1.85, -2.9),
  };

  // 1. Textured stone courtyard slab & border trim
  const tileTex = createZoneTileTexture(zone, anisotropy);
  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(22.5, 0.22, 17.5),
    new THREE.MeshStandardMaterial({ map: tileTex, color: '#ffffff', roughness: 0.84 }),
  );
  courtyard.position.set(0, -0.11, -0.5);
  courtyard.receiveShadow = true;
  zoneGroup.add(courtyard);

  const plazaTrim = new THREE.Mesh(
    new THREE.BoxGeometry(22.9, 0.16, 17.9),
    new THREE.MeshStandardMaterial({ color: zone.trimColor, roughness: 0.8 }),
  );
  plazaTrim.position.set(0, -0.14, -0.5);
  zoneGroup.add(plazaTrim);

  // 2. Painted customer queue lane runner
  const laneTex = createQueueLaneTexture();
  const laneStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 6.2),
    new THREE.MeshBasicMaterial({ map: laneTex, transparent: true, depthWrite: false }),
  );
  laneStrip.rotation.x = -Math.PI / 2;
  laneStrip.position.set(1.5, 0.025, 3.85);
  zoneGroup.add(laneStrip);

  // 3. Dedicated Southwest Garage Pad slab (-7.75, 5.45) with flat floor painted plaque
  const garageFloor = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.05, 2.5),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.88 }),
  );
  garageFloor.position.set(-7.75, 0.025, 5.45);
  garageFloor.receiveShadow = true;
  const garageBorder = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.035, 2.7),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.55 }),
  );
  garageBorder.position.set(-7.75, 0.018, 5.45);
  zoneGroup.add(garageBorder, garageFloor);

  // 4. Stage-specific landmark architecture matching Concept Art 05..09
  const id: ZoneId = zone.id;
  if (id === 'zone_01_chai_tapri') {
    const counterBase = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 1.05, 1.75),
      new THREE.MeshStandardMaterial({ color: '#8a4c24', roughness: 0.8 }),
    );
    counterBase.position.set(-0.3, 0.525, -3.5);
    counterBase.castShadow = castShadow;
    counterBase.receiveShadow = true;

    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(6.1, 0.14, 2.05),
      new THREE.MeshStandardMaterial({ color: '#c47b42', roughness: 0.62 }),
    );
    counterTop.position.set(-0.3, 1.08, -3.5);
    zoneGroup.add(counterBase, counterTop);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.64, 0.12),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('CHAI TAPRI', '#f5d9a8', '#5c2d14', '#b45309'),
        color: '#ffffff',
        roughness: 0.62,
      }),
    );
    sign.position.set(-0.2, 3.05, -2.05);
    zoneGroup.add(sign);

    // Tall vertical chalkboard texture (256x320) so CHAI ₹10 renders super crisp!
    const chalk = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.98, 0.08),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('CHAI\n₹10', '#1e293b', '#fef3c7', '#b45309', '#fde047', 256, 320),
        color: '#ffffff',
        roughness: 0.7,
      }),
    );
    chalk.position.set(-4.0, 0.52, -2.45);
    chalk.rotation.set(-0.18, 0.36, 0);
    zoneGroup.add(chalk);

    addGarlandRow(zoneGroup, -2.8, 2.4, 2.48, -2.1, 9, true, hooks);
    addMarigoldPlanter(zoneGroup, -4.3, -3.6, hooks);
    addMarigoldPlanter(zoneGroup, 3.55, -2.55, hooks);
    hooks.steamOrigin.set(-2.7, 2.15, -2.9);
  } else if (id === 'zone_02_kirana_store') {
    // Concept 06: Wider cream & turquoise cutaway shop enclosure framing sacks & shelves without clipping!
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 3.6, 0.35),
      new THREE.MeshStandardMaterial({ color: '#f7ebd2', roughness: 0.84 }),
    );
    backWall.position.set(0, 1.8, -6.5);
    backWall.castShadow = castShadow;
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 3.6, 3.9),
      new THREE.MeshStandardMaterial({ color: '#f2e2c2', roughness: 0.84 }),
    );
    leftWall.position.set(-4.7, 1.8, -4.65);
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 3.6, 3.9),
      new THREE.MeshStandardMaterial({ color: '#f2e2c2', roughness: 0.84 }),
    );
    rightWall.position.set(4.7, 1.8, -4.65);

    for (const px of [-4.7, 4.7]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 3.75, 0.5),
        new THREE.MeshStandardMaterial({ color: '#0e7490', roughness: 0.55 }),
      );
      pillar.position.set(px, 1.88, -2.75);
      zoneGroup.add(pillar);
    }

    const topBand = new THREE.Mesh(
      new THREE.BoxGeometry(9.9, 0.4, 4.2),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.52 }),
    );
    topBand.position.set(0, 3.7, -4.65);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.14, 1.3),
      new THREE.MeshStandardMaterial({
        map: createAwningStripeTexture('#0e7490', '#facc15'),
        roughness: 0.58,
      }),
    );
    awning.position.set(0, 2.75, -2.2);
    awning.rotation.x = 0.25;

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.78, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('KIRANA STORE', '#0e7490', '#fffbeb', '#facc15'),
        color: '#ffffff',
        roughness: 0.5,
      }),
    );
    sign.position.set(0, 3.55, -2.42);

    // Hanging snack sachet strips
    for (const sx of [-4.32, 4.32]) {
      for (let r = 0; r < 4; r++) {
        const packet = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.3, 0.08),
          new THREE.MeshStandardMaterial({ color: r % 2 === 0 ? '#ef4444' : '#facc15', roughness: 0.45 }),
        );
        packet.position.set(sx, 2.4 - r * 0.36, -2.5);
        zoneGroup.add(packet);
        hooks.swayNodes.push({ obj: packet, baseZ: 0, phase: r + sx });
      }
    }

    zoneGroup.add(backWall, leftWall, rightWall, topBand, awning, sign);
    addMarigoldPlanter(zoneGroup, -5.3, -2.4, hooks);
    addMarigoldPlanter(zoneGroup, 5.3, -2.4, hooks);
    hooks.steamOrigin.set(-2.7, 1.25, -2.85);
  } else if (id === 'zone_03_surat_textile') {
    const archMat = new THREE.MeshStandardMaterial({ color: '#e6b888', roughness: 0.8 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#b4693c', roughness: 0.72 });

    const backColonnade = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.9, 0.55), archMat);
    backColonnade.position.set(0, 1.95, -6.55);
    backColonnade.castShadow = castShadow;
    const crownCornice = new THREE.Mesh(new THREE.BoxGeometry(13.1, 0.42, 0.8), trimMat);
    crownCornice.position.set(0, 4.05, -6.55);
    zoneGroup.add(backColonnade, crownCornice);

    for (const ax of [-4.6, -1.6, 1.6, 4.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.9, 10), trimMat);
      col.position.set(ax, 1.95, -6.15);
      zoneGroup.add(col);
    }

    // Positioned clearly within isometric camera sightline!
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.92, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('SURAT\nTEXTILE & SILK HUB', '#fef3c7', '#7c2d12', '#b45309', '#be185d'),
        color: '#ffffff',
        roughness: 0.58,
      }),
    );
    sign.position.set(0, 4.35, -5.65);
    zoneGroup.add(sign);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.85, 0.9), trimMat);
    desk.position.set(3.4, 0.425, -2.95);
    const silkFabric = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.08, 0.95),
      new THREE.MeshStandardMaterial({ color: '#db2777', roughness: 0.45 }),
    );
    silkFabric.position.set(-3.3, 1.25, -2.75);
    zoneGroup.add(desk, silkFabric);

    for (const fz of [-3.0, -2.4]) {
      const flywheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.07, 8, 16),
        new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.65, roughness: 0.35 }),
      );
      flywheel.position.set(-4.35, 1.25, fz);
      flywheel.rotation.y = Math.PI / 2;
      zoneGroup.add(flywheel);
      hooks.spinNodes.push({ obj: flywheel, axis: 'x', speed: 2.8 });
    }

    addGarlandRow(zoneGroup, -4.4, -1.8, 3.1, -6.05, 6, false, hooks);
    addGarlandRow(zoneGroup, 1.8, 4.4, 3.1, -6.05, 6, false, hooks);
    addMarigoldPlanter(zoneGroup, -6.2, -5.8, hooks);
    addMarigoldPlanter(zoneGroup, 6.2, -5.8, hooks);
    hooks.steamOrigin.set(-3.3, 1.75, -2.85);
  } else if (id === 'zone_04_bengaluru_tech') {
    const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.45, roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.35,
      transparent: true,
      opacity: 0.86,
    });

    const towerCore = new THREE.Mesh(new THREE.BoxGeometry(12.4, 5.1, 2.2), steelMat);
    towerCore.position.set(0, 2.55, -5.85);
    towerCore.castShadow = castShadow;
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(12.1, 4.7, 0.16), glassMat);
    glassFront.position.set(0, 2.5, -4.7);
    zoneGroup.add(towerCore, glassFront);

    for (let mx = -5; mx <= 5; mx += 2) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.9, 0.24), steelMat);
      mullion.position.set(mx, 2.5, -4.65);
      zoneGroup.add(mullion);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.82, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('BENGALURU\nTECH PARK', '#0f172a', '#38bdf8', '#0284c7', '#4ade80'),
        color: '#ffffff',
        emissive: '#0c4a6e',
        emissiveIntensity: 0.35,
      }),
    );
    sign.position.set(0, 4.95, -4.55);
    zoneGroup.add(sign);

    // Blinking emerald/cyan server rack LED strip positioned cleanly in front of server_rack.glb
    for (let r = 0; r < 5; r++) {
      const ledMat = new THREE.MeshStandardMaterial({
        color: r % 2 === 0 ? '#4ade80' : '#38bdf8',
        emissive: r % 2 === 0 ? '#22c55e' : '#0ea5e9',
        emissiveIntensity: 1.5,
      });
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.08), ledMat);
      led.position.set(-3.35, 0.65 + r * 0.36, -2.32);
      zoneGroup.add(led);
      hooks.pulseEmissives.push({ mat: ledMat, base: 1.1, phase: r * 1.1, speed: 5.0 });
    }

    // 2-car EV campus parking bay
    const lot = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.05, 2.2),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 }),
    );
    lot.position.set(8.05, 0.025, 4.9);
    zoneGroup.add(lot);
    for (const [cx, cz, col] of [
      [8.05, 4.35, '#f59e0b'],
      [8.05, 5.45, '#ef4444'],
    ] as Array<[number, number, string]>) {
      const carBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.42, 0.62),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.3 }),
      );
      carBody.position.set(cx, 0.28, cz);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.3, 0.54),
        new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.2 }),
      );
      cabin.position.set(cx, 0.58, cz);
      zoneGroup.add(carBody, cabin);
    }

    addMarigoldPlanter(zoneGroup, -5.8, -4.1, hooks, 'palm');
    addMarigoldPlanter(zoneGroup, 5.8, -4.1, hooks, 'palm');
    hooks.steamOrigin.set(-3.35, 2.4, -2.85);
  } else {
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#ebd2ae', roughness: 0.78 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.75, roughness: 0.25 });

    const facade = new THREE.Mesh(new THREE.BoxGeometry(13.2, 4.6, 2.2), stoneMat);
    facade.position.set(0, 2.3, -5.9);
    facade.castShadow = castShadow;
    zoneGroup.add(facade);

    for (const px of [-5.2, -2.6, 2.6, 5.2]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 4.5, 12), stoneMat);
      pillar.position.set(px, 2.25, -4.65);
      zoneGroup.add(pillar);
    }

    const pedimentSign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.82, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('DALAL STREET\nIPO PLAZA', '#f5d9a8', '#7c2d12', '#b45309', '#b45309'),
        color: '#ffffff',
        roughness: 0.58,
      }),
    );
    pedimentSign.position.set(0, 4.75, -4.5);
    zoneGroup.add(pedimentSign);

    // Clean Scrolling Emerald LED Stock Ticker centered cleanly in front of rotunda
    const tickerCanvas = document.createElement('canvas');
    tickerCanvas.width = 512;
    tickerCanvas.height = 96;
    const tickerCtx = tickerCanvas.getContext('2d')!;
    const tickerTex = new THREE.CanvasTexture(tickerCanvas);
    tickerTex.colorSpace = THREE.SRGBColorSpace;
    const tickerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.78, 0.22),
      new THREE.MeshBasicMaterial({ map: tickerTex }),
    );
    tickerMesh.position.set(0, 3.65, -4.25);
    zoneGroup.add(tickerMesh);
    hooks.ledTicker = { canvas: tickerCanvas, ctx: tickerCtx, tex: tickerTex, offset: 0 };

    // Sleek narrow Crimson Red Carpet (width 1.15) with gold stanchions well clear of SERVE and pads!
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.04, 7.2),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.72 }),
    );
    carpet.position.set(0, 0.025, 0.7);
    const carpetGoldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.03, 7.4),
      new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.45 }),
    );
    carpetGoldTrim.position.set(0, 0.02, 0.7);
    zoneGroup.add(carpetGoldTrim, carpet);

    for (const sz of [-1.2, 0.8, 2.8, 4.2]) {
      for (const sx of [-0.68, 0.68]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.72, 8), brassMat);
        post.position.set(sx, 0.36, sz);
        zoneGroup.add(post);
      }
    }

    // Stepped Crimson Dais supporting ipo_bell.glb cleanly (no duplicate bell mesh!)
    const dais = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.38, 1.35),
      new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.65 }),
    );
    dais.position.set(0, 0.19, -2.9);
    const bellPivot = new THREE.Group();
    bellPivot.position.set(0, 0.38, -2.9);
    zoneGroup.add(dais, bellPivot);
    hooks.ipoBellPivot = bellPivot;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 1.9), stoneMat);
    plinth.position.set(-7.45, 0.275, 1.3);
    zoneGroup.add(plinth);

    addMarigoldPlanter(zoneGroup, -6.2, -3.6, hooks, 'palm');
    addMarigoldPlanter(zoneGroup, 6.2, -3.6, hooks, 'palm');
    hooks.steamOrigin.set(-2.7, 1.5, -2.8);
  }

  return hooks;
}

export function stepZoneAnimations(hooks: ZoneAnimationHooks | null, elapsedSec: number, dt: number): void {
  if (!hooks) return;

  for (const s of hooks.swayNodes) {
    s.obj.rotation.z = s.baseZ + Math.sin(elapsedSec * 2.1 + s.phase) * 0.045;
  }
  for (const sp of hooks.spinNodes) {
    sp.obj.rotation[sp.axis] += sp.speed * dt;
  }
  for (const p of hooks.pulseEmissives) {
    p.mat.emissiveIntensity = p.base + Math.sin(elapsedSec * p.speed + p.phase) * 0.45;
  }
  if (hooks.ipoBellPivot) {
    hooks.ipoBellPivot.rotation.z = Math.sin(elapsedSec * 2.8) * 0.08;
  }
  if (hooks.ledTicker) {
    const t = hooks.ledTicker;
    t.offset = (t.offset + dt * 75) % 680;
    t.ctx.fillStyle = '#090d16';
    t.ctx.fillRect(0, 0, 512, 96);
    t.ctx.strokeStyle = '#eab308';
    t.ctx.lineWidth = 4;
    t.ctx.strokeRect(2, 2, 508, 92);
    t.ctx.fillStyle = '#4ade80';
    t.ctx.font = '900 38px monospace';
    t.ctx.textBaseline = 'middle';
    const msg = 'BHARAT TYCOON +240% ▲   CHAI TO IPO +18.5% ▲   ';
    const x = 12 - t.offset;
    t.ctx.fillText(msg + msg + msg, x, 48);
    t.tex.needsUpdate = true;
  }
}
