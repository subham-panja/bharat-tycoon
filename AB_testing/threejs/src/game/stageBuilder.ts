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

  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  for (let i = 0; i < 120; i++) {
    ctx.fillRect((i * 73) % 256, (i * 137) % 256, 2, 2);
  }

  ctx.strokeStyle = 'rgba(85, 50, 28, 0.20)';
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
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.82)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 108, 492);
  ctx.fillStyle = 'rgba(255, 248, 232, 0.88)';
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
    ctx.font = `900 ${Math.round(canvasH * 0.27)}px system-ui, sans-serif`;
    ctx.fillText(lines[0], canvasW / 2, canvasH / 2, canvasW - 44);
  } else {
    ctx.font = `900 ${Math.round(canvasH * 0.24)}px system-ui, sans-serif`;
    ctx.fillText(lines[0], canvasW / 2, canvasH * 0.34, canvasW - 36);
    ctx.fillStyle = accentLine || '#fde047';
    ctx.font = `900 ${Math.round(canvasH * 0.26)}px system-ui, sans-serif`;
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

function createHelipadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(78, 66, 24, 124);
  ctx.fillRect(154, 66, 24, 124);
  ctx.fillRect(78, 116, 100, 24);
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
    new THREE.CylinderGeometry(0.36, 0.25, 0.46, 10),
    new THREE.MeshStandardMaterial({ color: variant === 'palm' ? '#e2e8f0' : '#b45309', roughness: 0.82 }),
  );
  pot.position.set(x, 0.23, z);
  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(variant === 'palm' ? 0.62 : 0.44, 0),
    new THREE.MeshStandardMaterial({ color: variant === 'palm' ? '#16a34a' : '#15803d', roughness: 0.78 }),
  );
  bush.position.set(x, variant === 'palm' ? 1.05 : 0.66, z);
  parent.add(pot, bush);

  if (variant === 'marigold') {
    for (let b = 0; b < 4; b++) {
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? '#facc15' : '#f97316', roughness: 0.5 }),
      );
      flower.position.set(x + (b - 1.5) * 0.14, 0.96 + (b % 2) * 0.08, z + (b % 2 === 0 ? 0.12 : -0.1));
      parent.add(flower);
    }
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 0.82, 6),
      new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.88 }),
    );
    trunk.position.set(x, 0.65, z);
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
    const sag = Math.sin(t * Math.PI) * 0.2;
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
      new THREE.SphereGeometry(0.11, 7, 7),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#f97316' : '#facc15', roughness: 0.55 }),
    );
    marigold.position.set(lx, -sag, 0);
    garlandGroup.add(marigold);
  }
  parent.add(garlandGroup);
  hooks.swayNodes.push({ obj: garlandGroup, baseZ: 0, phase: z * 0.5 });
}

function addStreetLamp(
  parent: THREE.Group,
  x: number,
  z: number,
  hooks: ZoneAnimationHooks,
): void {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.11, 2.9, 8),
    new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 }),
  );
  pole.position.set(x, 1.45, z);
  const crossArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.08, 0.08),
    new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 }),
  );
  crossArm.position.set(x, 2.86, z);
  parent.add(pole, crossArm);

  for (const gx of [-0.24, 0.24]) {
    const globeMat = new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: '#fbbf24',
      emissiveIntensity: 1.0,
    });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), globeMat);
    globe.position.set(x + gx, 3.0, z);
    parent.add(globe);
    hooks.pulseEmissives.push({ mat: globeMat, base: 0.9, phase: x + gx, speed: 2.2 });
  }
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

  // 1. Stepped sandstone diorama plinth & border trim
  const tileTex = createZoneTileTexture(zone, anisotropy);
  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(22.5, 0.22, 17.5),
    new THREE.MeshStandardMaterial({ map: tileTex, color: '#ffffff', roughness: 0.84 }),
  );
  courtyard.position.set(0, -0.11, -0.5);
  courtyard.receiveShadow = true;
  zoneGroup.add(courtyard);

  const plazaTrim = new THREE.Mesh(
    new THREE.BoxGeometry(23.1, 0.18, 18.1),
    new THREE.MeshStandardMaterial({ color: zone.trimColor, roughness: 0.8 }),
  );
  plazaTrim.position.set(0, -0.15, -0.5);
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

  // 3. Dedicated Southwest Garage Pad slab (-7.75, 5.45)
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
    // Concept 05: U-shaped rustic timber Tapri stall + brick hearth + striped awning + kulhads & jars + A-frame chalk
    const woodDark = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.82 });
    const woodTop = new THREE.MeshStandardMaterial({ color: '#c47b42', roughness: 0.62 });

    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(5.9, 1.05, 1.75), woodDark);
    counterBase.position.set(-0.3, 0.525, -3.5);
    counterBase.castShadow = castShadow;
    counterBase.receiveShadow = true;

    const sideWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.45), woodDark);
    sideWing.position.set(-2.65, 0.525, -4.35);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 2.05), woodTop);
    counterTop.position.set(-0.3, 1.08, -3.5);

    const brickHearth = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.34, 1.35),
      new THREE.MeshStandardMaterial({ color: '#9a3412', roughness: 0.88 }),
    );
    brickHearth.position.set(-2.7, 1.24, -2.95);

    const emberGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: '#fb923c', emissive: '#ea580c', emissiveIntensity: 1.4 }),
    );
    emberGlow.position.set(-2.7, 1.42, -2.95);

    // Countertop Parle-G / biscuit tins & clay kulhad tray (awning & posts provided cleanly by bamboo_canopy.glb)
    for (let j = 0; j < 3; j++) {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.28, 10),
        new THREE.MeshStandardMaterial({ color: j === 1 ? '#fde047' : '#f97316', roughness: 0.38 }),
      );
      jar.position.set(0.35 + j * 0.34, 1.29, -2.9);
      zoneGroup.add(jar);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.66, 0.14),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('CHAI TAPRI', '#f5d9a8', '#5c2d14', '#b45309'),
        color: '#ffffff',
        roughness: 0.6,
      }),
    );
    sign.position.set(-0.3, 3.08, -2.02);

    // Tall vertical chalkboard A-frame
    const chalk = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 1.0, 0.08),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('CHAI\n₹10', '#1e293b', '#fef3c7', '#b45309', '#fde047', 256, 320),
        color: '#ffffff',
        roughness: 0.7,
      }),
    );
    chalk.position.set(-4.0, 0.52, -2.45);
    chalk.rotation.set(-0.18, 0.36, 0);

    const dustbin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.56, 10),
      new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.65 }),
    );
    dustbin.position.set(3.25, 0.28, -3.55);

    zoneGroup.add(counterBase, sideWing, counterTop, brickHearth, emberGlow, sign, chalk, dustbin);
    addGarlandRow(zoneGroup, -2.95, 2.35, 2.52, -2.05, 10, true, hooks);
    addMarigoldPlanter(zoneGroup, -4.3, -3.6, hooks);
    addMarigoldPlanter(zoneGroup, 3.55, -2.55, hooks);
    hooks.steamOrigin.set(-2.7, 2.15, -2.95);
  } else if (id === 'zone_02_kirana_store') {
    // Concept 06 & 14: Turquoise & cream cutaway Kirana store, multi-tier spice shelves, snack sachets, awning
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 3.7, 0.36),
      new THREE.MeshStandardMaterial({ color: '#f7ebd2', roughness: 0.84 }),
    );
    backWall.position.set(0, 1.85, -6.5);
    backWall.castShadow = castShadow;
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 3.7, 3.9),
      new THREE.MeshStandardMaterial({ color: '#f2e2c2', roughness: 0.84 }),
    );
    leftWall.position.set(-4.7, 1.85, -4.65);
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 3.7, 3.9),
      new THREE.MeshStandardMaterial({ color: '#f2e2c2', roughness: 0.84 }),
    );
    rightWall.position.set(4.7, 1.85, -4.65);

    // Checkered interior floor slab inside shop
    const innerFloor = new THREE.Mesh(
      new THREE.BoxGeometry(9.1, 0.06, 3.85),
      new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.72 }),
    );
    innerFloor.position.set(0, 0.03, -4.65);

    // 3-tier interior masala & grocery shelving stocked with vibrant jars & boxes
    const shelfWood = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.75 });
    const jarColors = ['#ef4444', '#facc15', '#22c55e', '#0284c7', '#f97316', '#ec4899'];
    for (let tier = 0; tier < 3; tier++) {
      const sy = 0.85 + tier * 0.82;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.1, 0.65), shelfWood);
      plank.position.set(0, sy, -6.02);
      zoneGroup.add(plank);
      for (let slot = -3.8; slot <= 3.8; slot += 0.62) {
        const idx = Math.abs(Math.round(slot * 3 + tier));
        const item = new THREE.Mesh(
          tier === 2 ? new THREE.BoxGeometry(0.34, 0.42, 0.28) : new THREE.CylinderGeometry(0.14, 0.14, 0.38, 8),
          new THREE.MeshStandardMaterial({ color: jarColors[idx % jarColors.length], roughness: 0.45 }),
        );
        item.position.set(slot, sy + 0.24, -6.02);
        zoneGroup.add(item);
      }
    }

    for (const px of [-4.7, 4.7]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 3.85, 0.52),
        new THREE.MeshStandardMaterial({ color: '#0e7490', roughness: 0.55 }),
      );
      pillar.position.set(px, 1.92, -2.75);
      zoneGroup.add(pillar);
    }

    const topBand = new THREE.Mesh(
      new THREE.BoxGeometry(9.9, 0.38, 1.6),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.52 }),
    );
    topBand.position.set(0, 3.85, -5.85);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 0.14, 1.35),
      new THREE.MeshStandardMaterial({
        map: createAwningStripeTexture('#0e7490', '#facc15'),
        roughness: 0.58,
      }),
    );
    awning.position.set(0, 2.78, -2.18);
    awning.rotation.x = 0.25;

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.76, 0.16),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('KIRANA STORE', '#0e7490', '#fffbeb', '#facc15'),
        color: '#ffffff',
        roughness: 0.5,
      }),
    );
    sign.position.set(0, 3.46, -2.18);

    // Outdoor wooden spice & grain bin rack beside front right pillar (fits inside kirana_sacks_corner collider)
    const binFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.72), shelfWood);
    binFrame.position.set(4.05, 0.45, -3.55);
    zoneGroup.add(binFrame);

    // Swaying colorful snack & shampoo sachet strips on front pillars
    for (const sx of [-4.32, 4.32]) {
      for (let r = 0; r < 5; r++) {
        const packet = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.28, 0.08),
          new THREE.MeshStandardMaterial({
            color: ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f97316'][r],
            roughness: 0.42,
          }),
        );
        packet.position.set(sx, 2.48 - r * 0.34, -2.48);
        zoneGroup.add(packet);
        hooks.swayNodes.push({ obj: packet, baseZ: 0, phase: r + sx });
      }
    }

    zoneGroup.add(backWall, leftWall, rightWall, innerFloor, topBand, awning, sign);
    addGarlandRow(zoneGroup, -4.3, 4.3, 2.42, -1.65, 13, true, hooks);
    addMarigoldPlanter(zoneGroup, -5.3, -2.4, hooks);
    addMarigoldPlanter(zoneGroup, 5.3, -2.4, hooks);
    hooks.steamOrigin.set(-2.7, 1.25, -2.85);
  } else if (id === 'zone_03_surat_textile') {
    // Concept 07: Rajasthan Sandstone Mughal-Arch colonnade + dual spinning Jacquard looms + silk racks + lamp desk
    const archMat = new THREE.MeshStandardMaterial({ color: '#e6b888', roughness: 0.8 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#b4693c', roughness: 0.72 });
    const nicheMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 });

    const backColonnade = new THREE.Mesh(new THREE.BoxGeometry(12.8, 4.1, 0.6), archMat);
    backColonnade.position.set(0, 2.05, -6.55);
    backColonnade.castShadow = castShadow;
    const crownCornice = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.45, 0.88), trimMat);
    crownCornice.position.set(0, 4.22, -6.55);
    zoneGroup.add(backColonnade, crownCornice);

    // Sculpted Mughal arched alcoves & fluted sandstone pilasters
    for (const ax of [-4.6, -1.6, 1.6, 4.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.1, 10), trimMat);
      col.position.set(ax, 2.05, -6.12);
      zoneGroup.add(col);
    }
    for (const archX of [-3.1, 0, 3.1]) {
      const recess = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.85, 0.16), nicheMat);
      recess.position.set(archX, 1.45, -6.22);
      const archCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(1.07, 1.07, 0.18, 12, 1, false, 0, Math.PI),
        nicheMat,
      );
      archCrown.rotation.z = Math.PI / 2;
      archCrown.rotation.y = Math.PI / 2;
      archCrown.position.set(archX, 2.85, -6.2);
      zoneGroup.add(recess, archCrown);
    }

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.88, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('SURAT\nTEXTILE & SILK HUB', '#fef3c7', '#7c2d12', '#b45309', '#be185d'),
        color: '#ffffff',
        roughness: 0.56,
      }),
    );
    sign.position.set(0, 3.65, -4.75);
    zoneGroup.add(sign);

    // Dual draped magenta-and-gold Banarasi silk bolts + spinning spoked flywheels
    const silkFabric = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.1, 1.0),
      new THREE.MeshStandardMaterial({ color: '#db2777', roughness: 0.42 }),
    );
    silkFabric.position.set(-3.3, 1.32, -2.85);
    const goldBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.34, 0.11, 0.18),
      new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.5, roughness: 0.35 }),
    );
    goldBorder.position.set(-3.3, 1.33, -2.42);
    zoneGroup.add(silkFabric, goldBorder);

    for (const fz of [-3.1, -2.45]) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(-4.28, 1.25, fz);
      const flywheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.065, 8, 16),
        new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.65, roughness: 0.35 }),
      );
      flywheel.rotation.y = Math.PI / 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.82, 0.08),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.6, roughness: 0.35 }),
      );
      wheelGroup.add(flywheel, spoke);
      zoneGroup.add(wheelGroup);
      hooks.spinNodes.push({ obj: wheelGroup, axis: 'x', speed: 2.8 });
    }

    // Wholesale manager wooden desk + glowing banker's lamp & jewel-toned silk roll stack
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.92), trimMat);
    desk.position.set(3.4, 0.425, -2.95);
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#16a34a',
      emissiveIntensity: 0.95,
    });
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 10), lampShadeMat);
    lamp.position.set(3.85, 1.15, -2.95);
    const silkPalette = ['#db2777', '#0d9488', '#f59e0b', '#6366f1', '#16a34a'];
    for (let r = 0; r < 5; r++) {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.82, 10),
        new THREE.MeshStandardMaterial({ color: silkPalette[r], roughness: 0.45 }),
      );
      roll.rotation.z = Math.PI / 2;
      roll.position.set(3.15, 0.98 + (r % 2) * 0.2, -3.15 + Math.floor(r / 2) * 0.22);
      zoneGroup.add(roll);
    }
    zoneGroup.add(desk, lamp);

    // Hanging crimson silk banners inside arches
    for (const bx of [-4.6, 4.6]) {
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 2.1, 0.08),
        new THREE.MeshStandardMaterial({ color: '#be185d', roughness: 0.6 }),
      );
      banner.position.set(bx, 2.6, -5.82);
      zoneGroup.add(banner);
    }

    addGarlandRow(zoneGroup, -4.4, -1.8, 3.15, -6.02, 7, false, hooks);
    addGarlandRow(zoneGroup, 1.8, 4.4, 3.15, -6.02, 7, false, hooks);
    addMarigoldPlanter(zoneGroup, -6.2, -5.8, hooks);
    addMarigoldPlanter(zoneGroup, 6.2, -5.8, hooks);
    hooks.steamOrigin.set(-3.3, 1.75, -2.85);
  } else if (id === 'zone_04_bengaluru_tech') {
    // Concept 08: Multi-story cutaway cyan glass corporate tower (Lobby + Server Floor + Top Studio + Solar/Helipad Rooftop)
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.42, roughness: 0.32 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.45, roughness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.35,
      transparent: true,
      opacity: 0.56,
    });

    const towerBack = new THREE.Mesh(new THREE.BoxGeometry(12.6, 5.4, 0.45), steelMat);
    towerBack.position.set(0, 2.7, -6.75);
    towerBack.castShadow = castShadow;

    // 3 Cutaway floor slabs (Ground lobby, Mid Server level, Top Studio level, Rooftop)
    for (const fy of [0.06, 1.85, 3.6, 5.35]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.18, 2.3), steelMat);
      slab.position.set(0, fy, -5.75);
      zoneGroup.add(slab);
    }

    // Translucent cyan curtain-wall facade mullions & glass panels
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(12.2, 5.1, 0.12), glassMat);
    glassFront.position.set(0, 2.65, -4.64);
    zoneGroup.add(towerBack, glassFront);

    for (let mx = -6; mx <= 6; mx += 2.4) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.3, 0.24), darkTrimMat);
      mullion.position.set(mx, 2.65, -4.62);
      zoneGroup.add(mullion);
    }

    // Level 2 & 3 interior studio monitors + server racks visible through cutaway glass
    for (let wx = -4.2; wx <= 4.2; wx += 2.8) {
      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.48, 0.08),
        new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#38bdf8', emissiveIntensity: 0.9 }),
      );
      monitor.position.set(wx, 4.2, -5.45);
      zoneGroup.add(monitor);
    }

    // Rooftop angled solar panels + rooftop mini helipad
    for (const sx of [-4.2, -2.5, -0.8]) {
      const solar = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.08, 1.1),
        new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.65, roughness: 0.22 }),
      );
      solar.position.set(sx, 5.68, -5.85);
      solar.rotation.x = 0.28;
      zoneGroup.add(solar);
    }
    const roofHeli = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.85),
      new THREE.MeshBasicMaterial({ map: createHelipadTexture() }),
    );
    roofHeli.rotation.x = -Math.PI / 2;
    roofHeli.position.set(3.8, 5.46, -5.85);
    zoneGroup.add(roofHeli);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.82, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('BENGALURU\nTECH PARK', '#0f172a', '#38bdf8', '#0284c7', '#4ade80'),
        color: '#ffffff',
        emissive: '#0c4a6e',
        emissiveIntensity: 0.35,
      }),
    );
    sign.position.set(0, 4.05, -4.35);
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

    // 2-car EV campus parking bay with green LED charger pillar
    const lot = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.05, 2.25),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 }),
    );
    lot.position.set(8.05, 0.025, 4.9);
    const evPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.95, 0.22),
      new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.8 }),
    );
    evPillar.position.set(9.05, 0.48, 4.9);
    zoneGroup.add(lot, evPillar);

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
    // Concept 09: Bombay Stock Exchange Dalal Street IPO Plaza
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#ebd2ae', roughness: 0.78 });
    const trimStone = new THREE.MeshStandardMaterial({ color: '#c49a6c', roughness: 0.75 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.75, roughness: 0.25 });
    const glassWinMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.38,
      roughness: 0.2,
    });

    const facade = new THREE.Mesh(new THREE.BoxGeometry(13.4, 4.8, 2.2), stoneMat);
    facade.position.set(0, 2.4, -5.9);
    facade.castShadow = castShadow;
    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(13.7, 0.45, 2.45), trimStone);
    roofParapet.position.set(0, 4.95, -5.9);
    zoneGroup.add(facade, roofParapet);

    // Heritage cyan-lit arched windows & fluted columns
    for (const wx of [-4.1, -1.5, 1.5, 4.1]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.14), glassWinMat);
      win.position.set(wx, 2.2, -4.74);
      zoneGroup.add(win);
    }
    for (const px of [-5.5, -2.8, 2.8, 5.5]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 4.7, 12), stoneMat);
      pillar.position.set(px, 2.35, -4.65);
      zoneGroup.add(pillar);
    }

    const pedimentSign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.82, 0.18),
      new THREE.MeshStandardMaterial({
        map: createSignTexture('DALAL STREET\nIPO PLAZA', '#f5d9a8', '#7c2d12', '#b45309', '#b45309'),
        color: '#ffffff',
        roughness: 0.56,
      }),
    );
    pedimentSign.position.set(0, 4.48, -3.72);
    zoneGroup.add(pedimentSign);

    // Scrolling Emerald LED Stock Ticker seated cleanly in front of rotunda cornice
    const tickerCanvas = document.createElement('canvas');
    tickerCanvas.width = 512;
    tickerCanvas.height = 96;
    const tickerCtx = tickerCanvas.getContext('2d')!;
    const tickerTex = new THREE.CanvasTexture(tickerCanvas);
    tickerTex.colorSpace = THREE.SRGBColorSpace;
    const tickerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.72, 0.22),
      new THREE.MeshBasicMaterial({ map: tickerTex }),
    );
    tickerMesh.position.set(0, 3.55, -3.55);
    zoneGroup.add(tickerMesh);
    hooks.ledTicker = { canvas: tickerCanvas, ctx: tickerCtx, tex: tickerTex, offset: 0 };

    // Ceremonial Crimson Velvet Red Carpet + Gold Stanchion Posts & Draped Crimson Ropes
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

    const zStops = [-1.2, 0.8, 2.8, 4.2];
    for (const sz of zStops) {
      for (const sx of [-0.68, 0.68]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.72, 8), brassMat);
        post.position.set(sx, 0.36, sz);
        zoneGroup.add(post);
      }
    }
    const ropeMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.65 });
    for (let i = 0; i < zStops.length - 1; i++) {
      const midZ = (zStops[i] + zStops[i + 1]) * 0.5;
      for (const sx of [-0.68, 0.68]) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 6), ropeMat);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(sx, 0.58, midZ);
        zoneGroup.add(rope);
      }
    }

    // Elevated Crimson IPO Bell Pavilion cradling ipo_bell.glb
    const dais = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.38, 1.38),
      new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.65 }),
    );
    dais.position.set(0, 0.19, -2.9);
    const bellPivot = new THREE.Group();
    bellPivot.position.set(0, 0.38, -2.9);
    zoneGroup.add(dais, bellPivot);
    hooks.ipoBellPivot = bellPivot;

    // Stepped sandstone Bull monument plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 1.95), stoneMat);
    plinth.position.set(-7.45, 0.28, 1.3);
    zoneGroup.add(plinth);

    // Illuminated VIP Ground Helipad on right courtyard
    const vipHeli = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 2.05),
      new THREE.MeshBasicMaterial({ map: createHelipadTexture() }),
    );
    vipHeli.rotation.x = -Math.PI / 2;
    vipHeli.position.set(8.15, 0.03, 4.95);
    zoneGroup.add(vipHeli);

    addStreetLamp(zoneGroup, -5.8, 4.1, hooks);
    addStreetLamp(zoneGroup, 5.8, 4.1, hooks);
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
