import * as THREE from 'three';
import { UpgradePadConfig } from './economy';

// Shared low-poly procedural materials cache to keep draw calls and memory lean
export interface SharedMaterials {
  contactShadow: THREE.MeshBasicMaterial;
  brass: THREE.MeshStandardMaterial;
  clay: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  tealTin: THREE.MeshStandardMaterial;
  saffron: THREE.MeshStandardMaterial;
  marigold: THREE.MeshStandardMaterial;
  creamPlaster: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  emeraldCash: THREE.MeshStandardMaterial;
  goldAccent: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  darkTire: THREE.MeshStandardMaterial;
  autoGreen: THREE.MeshStandardMaterial;
  autoYellow: THREE.MeshStandardMaterial;
  crimson: THREE.MeshStandardMaterial;
  techCyan: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(20, 12, 6, 0.55)');
  grad.addColorStop(0.6, 'rgba(20, 12, 6, 0.22)');
  grad.addColorStop(1, 'rgba(20, 12, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGroundTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d7c2a3';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle warm Indian sandstone / cobblestone courtyard pattern
  const tileSize = 32;
  for (let y = 0; y < 256; y += tileSize) {
    for (let x = 0; x < 256; x += tileSize) {
      const offset = ((y / tileSize) % 2) * 16;
      const shade = 204 + (((x * 7 + y * 13) % 19) - 9);
      ctx.fillStyle = `rgb(${shade}, ${shade - 22}, ${shade - 52})`;
      ctx.fillRect((x + offset) % 256 + 1, y + 1, tileSize - 2, tileSize - 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSharedMaterials(): SharedMaterials {
  const shadowTex = createContactShadowTexture();
  return {
    contactShadow: new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
    brass: new THREE.MeshStandardMaterial({ color: 0xf4b942, roughness: 0.25, metalness: 0.82 }),
    clay: new THREE.MeshStandardMaterial({ color: 0xc2653b, roughness: 0.88, metalness: 0.04 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x9c6234, roughness: 0.82, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x5d371c, roughness: 0.85, metalness: 0.05 }),
    tealTin: new THREE.MeshStandardMaterial({ color: 0x1b8a8f, roughness: 0.48, metalness: 0.35 }),
    saffron: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65, metalness: 0.08 }),
    marigold: new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.72, metalness: 0.04 }),
    creamPlaster: new THREE.MeshStandardMaterial({ color: 0xf4e7d3, roughness: 0.84, metalness: 0.02 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xc85a32, roughness: 0.78, metalness: 0.05 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.14,
      metalness: 0.25,
      transparent: true,
      opacity: 0.68,
    }),
    emeraldCash: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55, metalness: 0.1 }),
    goldAccent: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.24,
      metalness: 0.85,
      emissive: 0x784800,
      emissiveIntensity: 0.25,
    }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x3b3634, roughness: 0.92, metalness: 0.02 }),
    sandstone: new THREE.MeshStandardMaterial({ color: 0xdfa874, roughness: 0.82, metalness: 0.03 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 }),
    darkTire: new THREE.MeshStandardMaterial({ color: 0x1f2024, roughness: 0.9, metalness: 0.05 }),
    autoGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38, metalness: 0.22 }),
    autoYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.15 }),
    crimson: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.62, metalness: 0.08 }),
    techCyan: new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.28,
      metalness: 0.4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.45,
    }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x4d8b31, roughness: 0.84, metalness: 0.02 }),
  };
}

function addContactShadow(parent: THREE.Group, radius: number, mats: SharedMaterials): void {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 18), mats.contactShadow);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.02;
  parent.add(disc);
}

// 1. Protagonist Founder (Composite 9-part low-poly model with brass kettle)
export function createFounderMesh(mats: SharedMaterials): THREE.Group {
  const root = new THREE.Group();
  addContactShadow(root, 0.65, mats);

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'visualPivot';
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68652, roughness: 0.72, metalness: 0.02 });
  const kurtaMat = new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.78, metalness: 0.02 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62, metalness: 0.06 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.85, metalness: 0.02 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82, metalness: 0.04 });

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.56, 7);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.28, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.28, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(leftLeg, rightLeg);

  // Kurta torso & Nehru vest
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.66, 8), kurtaMat);
  torso.position.y = 0.84;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.305, 0.46, 8), vestMat);
  vest.position.y = 0.9;
  bodyGroup.add(vest);

  // Head + Hair + Mustache accent
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 1), skinMat);
  head.position.y = 1.42;
  head.castShadow = true;
  bodyGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.set(0, 1.46, -0.02);
  bodyGroup.add(hair);

  // Brass Tea Kettle held in front-right hand (LatheGeometry silhouette!)
  const kettlePts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.17, 0),
    new THREE.Vector2(0.2, 0.14),
    new THREE.Vector2(0.13, 0.27),
    new THREE.Vector2(0.08, 0.32),
    new THREE.Vector2(0.0, 0.33),
  ];
  const kettle = new THREE.Mesh(new THREE.LatheGeometry(kettlePts, 10), mats.brass);
  kettle.position.set(0.32, 0.72, 0.24);
  kettle.castShadow = true;
  bodyGroup.add(kettle);

  // Serving Tray with clay kulhad cup
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.04, 10), mats.wood);
  tray.position.set(-0.22, 0.85, 0.34);
  bodyGroup.add(tray);

  const kulhad = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.15, 8), mats.clay);
  kulhad.position.set(-0.22, 0.95, 0.34);
  bodyGroup.add(kulhad);

  return root;
}

// 2. Customer / VIP Character (Composite low-poly model with Indian sari/kurta palettes)
const CUSTOMER_COLORS = [0x0ea5e9, 0xec4899, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xef4444];

export function createCustomerMesh(mats: SharedMaterials, colorIdx: number, isVip: boolean): THREE.Group {
  const root = new THREE.Group();
  addContactShadow(root, isVip ? 0.72 : 0.52, mats);

  const pivot = new THREE.Group();
  pivot.name = 'visualPivot';
  root.add(pivot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: colorIdx % 2 === 0 ? 0xc4824f : 0xa5673c,
    roughness: 0.74,
    metalness: 0.02,
  });
  const outfitColor = isVip ? 0xfefce8 : CUSTOMER_COLORS[colorIdx % CUSTOMER_COLORS.length];
  const outfitMat = new THREE.MeshStandardMaterial({ color: outfitColor, roughness: 0.72, metalness: 0.04 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.88, metalness: 0.02 });

  const baseBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.32, 0.95, 8),
    outfitMat
  );
  baseBody.position.y = 0.48;
  baseBody.castShadow = true;
  pivot.add(baseBody);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), skinMat);
  head.position.y = 1.18;
  head.castShadow = true;
  pivot.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  hair.position.set(0, 1.22, -0.02);
  pivot.add(hair);

  if (isVip) {
    // VIP Saffron Angavastram shawl + dark sunglasses + floating golden crown ring
    const shawl = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 6, 12), mats.saffron);
    shawl.rotation.x = Math.PI / 2;
    shawl.position.y = 0.92;
    pivot.add(shawl);

    const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.08), mats.darkTire);
    glasses.position.set(0, 1.2, 0.2);
    pivot.add(glasses);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 16), mats.goldAccent);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.72;
    halo.name = 'vipHalo';
    pivot.add(halo);
  }

  return root;
}

// 3. Staff NPC (Distinct uniform + hat/accessory)
export function createStaffMesh(mats: SharedMaterials, accentHex: number): THREE.Group {
  const root = new THREE.Group();
  addContactShadow(root, 0.55, mats);

  const shirtMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.65, metalness: 0.08 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xba7947, roughness: 0.72 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.9, 8), shirtMat);
  body.position.y = 0.46;
  body.castShadow = true;
  root.add(body);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.16), mats.creamPlaster);
  apron.position.set(0, 0.48, 0.16);
  root.add(apron);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), skinMat);
  head.position.y = 1.14;
  head.castShadow = true;
  root.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.12, 8), mats.saffron);
  cap.position.y = 1.34;
  root.add(cap);

  return root;
}

// 4. Zone 1: Roadside Chai Tapri (Rich multi-part diorama with brass samovar & marigold toran)
export function createChaiTapriZone(mats: SharedMaterials): {
  group: THREE.Group;
  boiler2Node: THREE.Group;
  stoolsNode: THREE.Group;
  staffNode: THREE.Group;
} {
  const group = new THREE.Group();

  // Raised stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 5.4), mats.sandstone);
  plinth.position.set(0, 0.09, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Timber corner posts (4)
  const postGeo = new THREE.BoxGeometry(0.18, 2.5, 0.18);
  const postCoords: [number, number][] = [
    [-2.4, -1.6],
    [2.4, -1.6],
    [-2.4, 0.8],
    [2.4, 0.8],
  ];
  for (const [px, pz] of postCoords) {
    const post = new THREE.Mesh(postGeo, mats.darkWood);
    post.position.set(px, 1.34, pz);
    post.castShadow = true;
    group.add(post);
  }

  // Corrugated Teal Tin Roof Canopy (slanted)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 3.2), mats.tealTin);
  roof.position.set(0, 2.66, -0.4);
  roof.rotation.x = 0.14;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Wooden signboard header
  const signboard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.48, 0.16), mats.wood);
  signboard.position.set(0, 2.78, 1.1);
  signboard.castShadow = true;
  group.add(signboard);

  // Marigold Toran garland beads across front awning
  for (let i = -5; i <= 5; i++) {
    const droop = Math.cos((i / 5) * Math.PI * 0.5) * 0.28;
    const bead = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.11, 0),
      i % 2 === 0 ? mats.marigold : mats.goldAccent
    );
    bead.position.set(i * 0.42, 2.32 - droop, 1.05);
    group.add(bead);
  }

  // Front wooden serving counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.98, 1.1), mats.wood);
  counter.position.set(0, 0.67, 0.45);
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  // Countertop brass tea samovar boiler (LatheGeometry)
  const boilerPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.28, 0),
    new THREE.Vector2(0.36, 0.25),
    new THREE.Vector2(0.32, 0.52),
    new THREE.Vector2(0.18, 0.68),
    new THREE.Vector2(0.0, 0.76),
  ];
  const samovar = new THREE.Mesh(new THREE.LatheGeometry(boilerPts, 12), mats.brass);
  samovar.position.set(-1.3, 1.16, 0.45);
  samovar.castShadow = true;
  group.add(samovar);

  // Clay kulhad cup stacks on counter
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3 - r; c++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.17, 8), mats.clay);
      cup.position.set(0.3 + c * 0.21 + r * 0.1, 1.25 + r * 0.15, 0.55);
      group.add(cup);
    }
  }

  // Upgradeable Node 1: Brass Boiler Lv.2 (Twin Copper Kettle + Spice Shelf)
  const boiler2Node = new THREE.Group();
  boiler2Node.visible = false;
  const twinBoiler = new THREE.Mesh(new THREE.LatheGeometry(boilerPts, 12), mats.goldAccent);
  twinBoiler.scale.set(1.2, 1.25, 1.2);
  twinBoiler.position.set(-2.9, 0.9, -0.3);
  twinBoiler.castShadow = true;
  const stoveStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.88, 1.1), mats.terracotta);
  stoveStand.position.set(-2.9, 0.44, -0.3);
  stoveStand.castShadow = true;
  boiler2Node.add(stoveStand, twinBoiler);
  group.add(boiler2Node);

  // Upgradeable Node 2: Colorful Plastic Stools & Street Umbrella
  const stoolsNode = new THREE.Group();
  stoolsNode.visible = false;
  const stoolColors = [mats.crimson, mats.saffron, mats.tealTin];
  for (let i = 0; i < 3; i++) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.48, 8), stoolColors[i]);
    stool.position.set(2.3 + (i - 1) * 0.85, 0.42, 2.0 + (i % 2) * 0.55);
    stool.castShadow = true;
    stoolsNode.add(stool);
  }
  const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), mats.chrome);
  umbPole.position.set(2.6, 1.35, 1.9);
  const umbCanopy = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.65, 8), mats.saffron);
  umbCanopy.position.set(2.6, 2.6, 1.9);
  umbCanopy.castShadow = true;
  stoolsNode.add(umbPole, umbCanopy);
  group.add(stoolsNode);

  // Upgradeable Node 3: Hired Chai Master behind counter
  const staffNode = createStaffMesh(mats, 0xf59e0b);
  staffNode.position.set(-0.2, 0.18, -0.65);
  staffNode.visible = false;
  group.add(staffNode);

  return { group, boiler2Node, stoolsNode, staffNode };
}

// 5. Zone 2: Bazaar Kirana Store
export function createKiranaStoreZone(mats: SharedMaterials): {
  group: THREE.Group;
  spiceNode: THREE.Group;
  riderNode: THREE.Group;
} {
  const group = new THREE.Group();
  group.visible = false;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.18, 5.6), mats.sandstone);
  plinth.position.y = 0.09;
  plinth.receiveShadow = true;
  group.add(plinth);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.9, 0.35), mats.creamPlaster);
  backWall.position.set(0, 1.63, -2.1);
  backWall.castShadow = true;
  group.add(backWall);

  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.9, 3.6), mats.creamPlaster);
  sideWall.position.set(-2.95, 1.63, -0.4);
  sideWall.castShadow = true;
  group.add(sideWall);

  // Striped red & cream awning slats
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.14, 1.8),
      i % 2 === 0 ? mats.crimson : mats.creamPlaster
    );
    slat.position.set(-2.65 + i * 0.76, 2.95, -0.9);
    slat.rotation.x = 0.25;
    slat.castShadow = true;
    group.add(slat);
  }

  // Wooden billing counter + brass balance scale
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.98, 1.15), mats.wood);
  counter.position.set(0.4, 0.67, 0.35);
  counter.castShadow = true;
  group.add(counter);

  const scaleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.45, 8), mats.brass);
  scaleBase.position.set(-0.5, 1.38, 0.35);
  const scaleBar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.06), mats.brass);
  scaleBar.position.set(-0.5, 1.56, 0.35);
  group.add(scaleBase, scaleBar);

  // Burlap grain sacks
  for (let i = 0; i < 3; i++) {
    const sack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), mats.sandstone);
    sack.scale.set(0.95, 1.25, 0.95);
    sack.position.set(-2.1, 0.58, -0.5 + i * 0.85);
    sack.castShadow = true;
    group.add(sack);
  }

  // Upgradeable Node 1: Colorful Spice & Snack Racks
  const spiceNode = new THREE.Group();
  spiceNode.visible = false;
  const rack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.1, 0.55), mats.darkWood);
  rack.position.set(0.4, 1.22, -1.65);
  spiceNode.add(rack);
  const jarMats = [mats.saffron, mats.crimson, mats.emeraldCash, mats.goldAccent];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 7), jarMats[(row + col) % jarMats.length]);
      jar.position.set(-1.3 + col * 0.68, 0.68 + row * 0.62, -1.35);
      spiceNode.add(jar);
    }
  }
  group.add(spiceNode);

  // Upgradeable Node 2: Delivery Rider Staff
  const riderNode = createStaffMesh(mats, 0x10b981);
  riderNode.position.set(0.5, 0.18, -0.6);
  riderNode.visible = false;
  group.add(riderNode);

  return { group, spiceNode, riderNode };
}

// 6. Zone 3: Surat Textile Hub
export function createSuratTextileZone(mats: SharedMaterials): {
  group: THREE.Group;
  loomNode: THREE.Group;
  managerNode: THREE.Group;
} {
  const group = new THREE.Group();
  group.visible = false;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.2, 5.8), mats.sandstone);
  plinth.position.y = 0.1;
  plinth.receiveShadow = true;
  group.add(plinth);

  const archWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.4), mats.sandstone);
  archWall.position.set(0, 1.8, -2.2);
  archWall.castShadow = true;
  group.add(archWall);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.28, 0.52), mats.tealTin);
  trim.position.set(0, 3.45, -2.2);
  group.add(trim);

  // Silk fabric bolts stacked vibrantly
  const silkMats = [
    new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.48 }),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.48 }),
    mats.goldAccent,
    mats.emeraldCash,
  ];
  for (let i = 0; i < 4; i++) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 10), silkMats[i]);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(-2.0 + (i % 2) * 1.7, 0.55 + Math.floor(i / 2) * 0.48, -1.2);
    bolt.castShadow = true;
    group.add(bolt);
  }

  // Upgradeable Node 1: Jacquard Silk Power Looms
  const loomNode = new THREE.Group();
  loomNode.visible = false;
  for (let k = 0; k < 2; k++) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.2), mats.tealTin);
    frame.position.set(-1.5 + k * 3.0, 0.9, 0.6);
    frame.castShadow = true;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 1.35), silkMats[k]);
    cloth.position.set(-1.5 + k * 3.0, 1.25, 0.6);
    loomNode.add(frame, cloth);
  }
  group.add(loomNode);

  // Upgradeable Node 2: Export Manager
  const managerNode = createStaffMesh(mats, 0xec4899);
  managerNode.position.set(0, 0.2, -0.5);
  managerNode.visible = false;
  group.add(managerNode);

  return { group, loomNode, managerNode };
}

// 7. Zone 4: Bengaluru Tech Park
export function createBengaluruTechZone(mats: SharedMaterials): {
  group: THREE.Group;
  serverNode: THREE.Group;
  ctoNode: THREE.Group;
} {
  const group = new THREE.Group();
  group.visible = false;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.22, 6.0), mats.creamPlaster);
  plinth.position.y = 0.11;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Terracotta architectural pavilion frame + glass curtain wall
  const pavilion = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 3.2), mats.terracotta);
  pavilion.position.set(0.8, 1.9, -1.1);
  pavilion.castShadow = true;
  group.add(pavilion);

  const glassFacade = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 0.18), mats.glass);
  glassFacade.position.set(0.8, 1.8, 0.52);
  group.add(glassFacade);

  // Upgradeable Node 1: Glowing Cloud Server Rack Pods
  const serverNode = new THREE.Group();
  serverNode.visible = false;
  for (let i = 0; i < 3; i++) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.0, 0.85), mats.darkTire);
    rack.position.set(-2.6, 1.2, -1.5 + i * 1.25);
    rack.castShadow = true;
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.9), mats.techCyan);
    led.position.set(-2.6, 1.75, -1.5 + i * 1.25);
    serverNode.add(rack, led);
  }
  group.add(serverNode);

  // Upgradeable Node 2: Unicorn CTO
  const ctoNode = createStaffMesh(mats, 0x06b6d4);
  ctoNode.position.set(0.8, 0.22, 1.2);
  ctoNode.visible = false;
  group.add(ctoNode);

  return { group, serverNode, ctoNode };
}

// 8. Tall Focal Vista Landmark: Dalal Street IPO Bell Arch & Golden Bull Plaza
export function createDalalStreetIpoMonument(mats: SharedMaterials): {
  group: THREE.Group;
  bellMesh: THREE.Group;
} {
  const group = new THREE.Group();

  // Grand tiered sandstone plaza
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.36, 4.6), mats.creamPlaster);
  base.position.y = 0.18;
  base.receiveShadow = true;
  group.add(base);

  // Red carpet runway
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 4.8), mats.crimson);
  carpet.position.set(0, 0.38, 0.4);
  group.add(carpet);

  // Twin columns + classical arch header
  const colGeo = new THREE.CylinderGeometry(0.32, 0.38, 4.6, 10);
  const leftCol = new THREE.Mesh(colGeo, mats.sandstone);
  leftCol.position.set(-1.9, 2.66, -0.6);
  leftCol.castShadow = true;
  const rightCol = new THREE.Mesh(colGeo, mats.sandstone);
  rightCol.position.set(1.9, 2.66, -0.6);
  rightCol.castShadow = true;
  group.add(leftCol, rightCol);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.72, 1.0), mats.sandstone);
  lintel.position.set(0, 5.2, -0.6);
  lintel.castShadow = true;
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.3, 4), mats.terracotta);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.25, 1, 0.45);
  pediment.position.set(0, 6.18, -0.6);
  pediment.castShadow = true;
  group.add(lintel, pediment);

  // Hanging Golden IPO Bell (LatheGeometry)
  const bellMesh = new THREE.Group();
  bellMesh.position.set(0, 4.75, -0.6);
  const bellPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.75, 0),
    new THREE.Vector2(0.55, 0.45),
    new THREE.Vector2(0.42, 0.95),
    new THREE.Vector2(0.18, 1.25),
    new THREE.Vector2(0.0, 1.32),
  ];
  const bellBody = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 14), mats.goldAccent);
  bellBody.position.y = -1.45;
  bellBody.castShadow = true;
  bellMesh.add(bellBody);
  group.add(bellMesh);

  // Faceted Low-Poly Golden Bull Statue beside the arch
  const bullGroup = new THREE.Group();
  bullGroup.position.set(3.2, 0.36, 0.3);
  const bullPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 1.2), mats.darkWood);
  bullPlinth.position.y = 0.28;
  const bullTorso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), mats.goldAccent);
  bullTorso.scale.set(1.35, 0.85, 0.82);
  bullTorso.position.set(0, 1.05, 0);
  bullTorso.castShadow = true;
  const bullHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mats.goldAccent);
  bullHead.position.set(-0.72, 1.25, 0);
  bullGroup.add(bullPlinth, bullTorso, bullHead);
  group.add(bullGroup);

  return { group, bellMesh };
}

// 9. Lifestyle & Status Garage Vehicles (All 5 composite 3-12 part models!)
export function createGarageVehicleMesh(tier: number, mats: SharedMaterials): THREE.Group {
  const root = new THREE.Group();
  addContactShadow(root, tier >= 4 ? 1.8 : 1.05, mats);

  if (tier === 1) {
    // Hero Cycle
    const wheelGeo = new THREE.TorusGeometry(0.32, 0.05, 6, 14);
    const w1 = new THREE.Mesh(wheelGeo, mats.darkTire);
    w1.position.set(-0.52, 0.34, 0);
    const w2 = new THREE.Mesh(wheelGeo, mats.darkTire);
    w2.position.set(0.52, 0.34, 0);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.08), mats.crimson);
    frame.position.set(0, 0.62, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.56), mats.chrome);
    handle.position.set(0.46, 0.82, 0);
    root.add(w1, w2, frame, handle);
  } else if (tier === 2) {
    // Iconic Green & Yellow Indian Auto-Rickshaw
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 1.28), mats.autoGreen);
    hull.position.set(0, 0.62, 0);
    hull.castShadow = true;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.88, 1.24), mats.autoYellow);
    canopy.position.set(-0.08, 1.38, 0);
    canopy.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 1.05), mats.glass);
    windshield.position.set(0.92, 1.3, 0);
    const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 8), mats.goldAccent);
    headlight.rotation.z = Math.PI / 2;
    headlight.position.set(1.08, 0.68, 0);
    const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10);
    const wf = new THREE.Mesh(wheelGeo, mats.darkTire);
    wf.rotation.x = Math.PI / 2;
    wf.position.set(0.85, 0.24, 0);
    const wr1 = new THREE.Mesh(wheelGeo, mats.darkTire);
    wr1.rotation.x = Math.PI / 2;
    wr1.position.set(-0.68, 0.24, 0.64);
    const wr2 = new THREE.Mesh(wheelGeo, mats.darkTire);
    wr2.rotation.x = Math.PI / 2;
    wr2.position.set(-0.68, 0.24, -0.64);
    root.add(hull, canopy, windshield, headlight, wf, wr1, wr2);
  } else if (tier === 3) {
    // Royal Bullet Bike
    const wheelGeo = new THREE.TorusGeometry(0.36, 0.1, 8, 14);
    const w1 = new THREE.Mesh(wheelGeo, mats.darkTire);
    w1.position.set(-0.68, 0.4, 0);
    const w2 = new THREE.Mesh(wheelGeo, mats.darkTire);
    w2.position.set(0.68, 0.4, 0);
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.36), mats.chrome);
    engine.position.set(0, 0.56, 0);
    const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 8), mats.crimson);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(0.12, 0.94, 0);
    tank.castShadow = true;
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 8), mats.chrome);
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(-0.3, 0.42, 0.24);
    root.add(w1, w2, engine, tank, exhaust);
  } else if (tier === 4) {
    // Executive SUV
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.56), mats.darkTire);
    chassis.position.set(0, 0.72, 0);
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.74, 1.44), mats.glass);
    cabin.position.set(-0.2, 1.48, 0);
    cabin.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.14, 1.48), mats.chrome);
    roof.position.set(-0.2, 1.88, 0);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 1.2), mats.goldAccent);
    grille.position.set(1.62, 0.74, 0);
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10);
    const wheelOffsets: [number, number][] = [
      [1.0, 0.8],
      [1.0, -0.8],
      [-1.0, 0.8],
      [-1.0, -0.8],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const w = new THREE.Mesh(wheelGeo, mats.darkTire);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.34, wz);
      root.add(w);
    }
    root.add(chassis, cabin, roof, grille);
  } else {
    // Tier 5: Tycoon Helicopter on Helipad
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.14, 16), mats.asphalt);
    pad.position.y = 0.07;
    const padRing = new THREE.Mesh(new THREE.RingGeometry(1.65, 1.9, 20), mats.goldAccent);
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.y = 0.16;
    const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.68, 1.5, 6, 10), mats.tealTin);
    fuselage.rotation.z = Math.PI / 2;
    fuselage.position.set(0, 1.15, 0);
    fuselage.castShadow = true;
    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.66, 10, 8), mats.glass);
    cockpit.position.set(0.85, 1.18, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 0.24), mats.tealTin);
    tail.position.set(-1.6, 1.25, 0);
    const rotorHub = new THREE.Group();
    rotorHub.name = 'heliRotor';
    rotorHub.position.set(0, 1.98, 0);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.05, 0.22), mats.goldAccent);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 3.8), mats.goldAccent);
    rotorHub.add(blade1, blade2);
    root.add(pad, padRing, fuselage, cockpit, tail, rotorHub);
  }

  return root;
}

// 10. Glowing Walk-On Floor Upgrade Pad
export function createUpgradePadMesh(pad: UpgradePadConfig): {
  group: THREE.Group;
  fillMesh: THREE.Mesh;
  beaconMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const accent = pad.category === 'zone_unlock' ? 0x10b981 : pad.category === 'staff' ? 0x38bdf8 : 0xf59e0b;

  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.78, 1.05, 24),
    new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.04;
  group.add(baseRing);

  const innerFillMat = new THREE.MeshBasicMaterial({
    color: accent,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  });
  const fillMesh = new THREE.Mesh(new THREE.CircleGeometry(0.76, 24), innerFillMat);
  fillMesh.rotation.x = -Math.PI / 2;
  fillMesh.position.y = 0.05;
  fillMesh.scale.setScalar(0.15);
  group.add(fillMesh);

  const beaconMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.92, 0.55, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beaconMesh.position.y = 0.3;
  group.add(beaconMesh);

  group.position.set(pad.worldPos[0], 0, pad.worldPos[1]);
  return { group, fillMesh, beaconMesh };
}

// 11. Physical Rupee Cash Stack Pickup
export function createCashStackMesh(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const bill1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.32), mats.emeraldCash);
  bill1.position.y = 0.07;
  const bill2 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.32), mats.emeraldCash);
  bill2.position.set(0.04, 0.21, -0.02);
  bill2.rotation.y = 0.18;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.34), mats.goldAccent);
  band.position.y = 0.15;
  group.add(bill1, bill2, band);
  return group;
}

// 12. Outdoor Indian Bazaar Avenue, Perimeter Heritage Facades & Instanced Trees
export function createBazaarSurroundings(mats: SharedMaterials, maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();

  // Extended sunlit ground courtyard (far beyond playable bounds so no box-in-void)
  const groundTex = createGroundTileTexture(maxAnisotropy);
  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Foreground Indian Street Avenue (where Status Garage vehicles park!)
  const road = new THREE.Mesh(new THREE.BoxGeometry(90, 0.04, 5.2), mats.asphalt);
  road.position.set(0, 0.015, 11.8);
  road.receiveShadow = true;
  group.add(road);

  // Crisp white road dashes
  for (let x = -28; x <= 28; x += 5) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.22), mats.creamPlaster);
    dash.position.set(x, 0.02, 11.8);
    group.add(dash);
  }

  // Natural outer architectural skyline perimeter (heritage terracotta/sandstone buildings framing the vista)
  const bldgConfigs: { pos: [number, number]; size: [number, number, number]; mat: THREE.Material }[] = [
    { pos: [-18, -14], size: [6, 7.5, 5], mat: mats.terracotta },
    { pos: [-11, -18], size: [5.5, 9.5, 5], mat: mats.sandstone },
    { pos: [11, -18], size: [5.8, 10.5, 5], mat: mats.creamPlaster },
    { pos: [18, -14], size: [6.2, 8.2, 5.2], mat: mats.tealTin },
    { pos: [-19, 2], size: [5, 5.8, 7], mat: mats.sandstone },
    { pos: [19, 2], size: [5, 6.4, 7], mat: mats.terracotta },
    { pos: [-18, 17], size: [6, 5.2, 5], mat: mats.creamPlaster },
    { pos: [18, 17], size: [6, 5.5, 5], mat: mats.sandstone },
  ];
  for (const cfg of bldgConfigs) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(...cfg.size), cfg.mat);
    b.position.set(cfg.pos[0], cfg.size[1] / 2, cfg.pos[1]);
    b.receiveShadow = true;
    group.add(b);
  }

  // Instanced low-poly neem/mango trees ringing the plaza perimeter (24 trees)
  const treeCoords: [number, number][] = [];
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const radius = 15.5 + (i % 3) * 2.2;
    const tx = Math.cos(angle) * radius * 1.15;
    const tz = Math.sin(angle) * radius * 0.92;
    // Keep foreground street clear
    if (tz > 8.5 && tz < 14.5 && Math.abs(tx) < 15) continue;
    treeCoords.push([tx, tz]);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.8, 6);
  const crownGeo = new THREE.IcosahedronGeometry(1.18, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.darkWood, treeCoords.length);
  const crowns = new THREE.InstancedMesh(crownGeo, mats.foliage, treeCoords.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  treeCoords.forEach(([tx, tz], idx) => {
    const scale = 0.85 + ((idx * 17) % 30) / 100; // ±15% natural scale variation
    dummy.position.set(tx, 0.9 * scale, tz);
    dummy.scale.set(scale, scale, scale);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 2.35 * scale, tz);
    dummy.scale.set(scale * 1.05, scale * 0.92, scale * 1.05);
    dummy.updateMatrix();
    crowns.setMatrixAt(idx, dummy.matrix);

    color.setHSL(0.27 + ((idx % 5) - 2) * 0.015, 0.48, 0.34 + (idx % 3) * 0.04);
    crowns.setColorAt(idx, color);
  });
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  group.add(trunks, crowns);

  return group;
}
