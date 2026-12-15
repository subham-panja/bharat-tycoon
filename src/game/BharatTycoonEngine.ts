import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ActiveRiskEvent,
  applyPadContribution,
  calculateEffectivePassivePerSec,
  calculateGlobalMultiplier,
  calculateServePayout,
  GameEconomyState,
  GARAGE_VEHICLES,
  isPadAvailable,
  UPGRADE_PADS,
  ZoneId,
  ZONES,
} from './economy';
import {
  createBazaarSurroundings,
  createBengaluruTechZone,
  createCashStackMesh,
  createChaiTapriZone,
  createCustomerMesh,
  createDalalStreetIpoMonument,
  createFounderMesh,
  createGarageVehicleMesh,
  createKiranaStoreZone,
  createSharedMaterials,
  createSuratTextileZone,
  createUpgradePadMesh,
  SharedMaterials,
} from './models3d';
import { soundEngine } from './sound';

export type GameShellPhase = 'title' | 'playing' | 'paused' | 'studio';

interface CustomerEntity {
  id: number;
  mesh: THREE.Group;
  zoneId: ZoneId;
  isVip: boolean;
  state: 'approaching' | 'waiting' | 'leaving';
  targetX: number;
  targetZ: number;
  patience: number;
  maxPatience: number;
  walkPhase: number;
}

interface CashPickupEntity {
  id: number;
  mesh: THREE.Group;
  amount: number;
  age: number;
}

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  color: THREE.Color;
}

export interface EngineCallbacks {
  onStateSync: (state: GameEconomyState, activeEvent: ActiveRiskEvent | null, nearbyPadLabel: string | null) => void;
  onToast: (message: string) => void;
  onTriggerDealModal: (offerCash: number) => void;
}

// Module-level scratch vectors to maintain zero GC inside render loop
const _tmpVec = new THREE.Vector3();
const _tmpMatrix = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _tmpColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class BharatTycoonEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private materials: SharedMaterials;
  private envTexture: THREE.Texture;

  private phase: GameShellPhase = 'title';
  private economy: GameEconomyState;
  private activeEvent: ActiveRiskEvent | null = null;
  private eventCooldownSec = 28;

  private founderMesh: THREE.Group;
  private founderPos = new THREE.Vector3(-4.2, 0, 6.2);
  private founderVel = new THREE.Vector2(0, 0);
  private founderDistance = 0;

  private keysHeld = new Set<string>();
  private joystickVec = new THREE.Vector2(0, 0);

  private zoneRefs: {
    tapri: ReturnType<typeof createChaiTapriZone>;
    kirana: ReturnType<typeof createKiranaStoreZone>;
    surat: ReturnType<typeof createSuratTextileZone>;
    bengaluru: ReturnType<typeof createBengaluruTechZone>;
    ipoMonument: ReturnType<typeof createDalalStreetIpoMonument>;
  };

  private padVisuals = new Map<string, { group: THREE.Group; fillMesh: THREE.Mesh; beaconMesh: THREE.Mesh }>();
  private garageMeshes = new Map<number, THREE.Group>();
  private customers: CustomerEntity[] = [];
  private cashPickups: CashPickupEntity[] = [];
  private nextEntityId = 1;

  // Pooled zero-GC InstancedMesh particle ring buffer
  private readonly MAX_PARTICLES = 90;
  private particles: ParticleSlot[] = [];
  private particleMesh: THREE.InstancedMesh;
  private particleCursor = 0;

  // Lighting refs for Diwali / Holi Festival Surge atmosphere shift
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private baseSkyColor = new THREE.Color(0xf6c98e);
  private festivalSkyColor = new THREE.Color(0xf59e0b);

  // Camera & Juice state
  private camLookTarget = new THREE.Vector3(-4.2, 0, 4.2);
  private camZoomBonus = 0;
  private trauma = 0;
  private hitstopTimer = 0;
  private titleOrbitAngle = 0.65;
  private bellSwingTime = 0;

  // Timers
  private lastTimeMs = 0;
  private frameId = 0;
  private disposed = false;
  private hudSyncAccum = 0;
  private customerSpawnAccum = 0;
  private staffAutoServeAccum = 0;
  private steamAccum = 0;
  private padTickAudioAccum = 0;
  private nearbyPadLabel: string | null = null;

  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, initialEconomy: GameEconomyState, callbacks: EngineCallbacks) {
    this.container = container;
    this.economy = { ...initialEconomy };
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // Scene + warm sunlit golden-hour Indian horizon fog
    this.scene = new THREE.Scene();
    this.scene.background = this.baseSkyColor.clone();
    this.scene.fog = new THREE.Fog(0xf6c98e, 28, 72);

    // Mandatory studio environment reflection (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // Narrow-FOV isometric-style 3/4 camera (45° pitch)
    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.5, 160);
    this.camera.position.set(8, 16.5, 19);
    this.camera.lookAt(this.camLookTarget);

    // Warm/cool contrast lighting rig (single shadow caster)
    this.hemiLight = new THREE.HemisphereLight(0xfff4d6, 0x5c3c24, 0.82);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe6ba, 1.55);
    this.keyLight.position.set(16, 24, 14);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.left = -22;
    this.keyLight.shadow.camera.right = 22;
    this.keyLight.shadow.camera.top = 22;
    this.keyLight.shadow.camera.bottom = -22;
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 65;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
    rimLight.position.set(-16, 12, -16);
    this.scene.add(rimLight);

    // Shared materials & environment
    this.materials = createSharedMaterials();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.scene.add(createBazaarSurroundings(this.materials, maxAniso));

    // Build all 4 Business Zones + Northern Dalal Street IPO Monument
    const tapri = createChaiTapriZone(this.materials);
    tapri.group.position.set(ZONES[0].worldCenter[0], 0, ZONES[0].worldCenter[1]);
    this.scene.add(tapri.group);

    const kirana = createKiranaStoreZone(this.materials);
    kirana.group.position.set(ZONES[1].worldCenter[0], 0, ZONES[1].worldCenter[1]);
    this.scene.add(kirana.group);

    const surat = createSuratTextileZone(this.materials);
    surat.group.position.set(ZONES[2].worldCenter[0], 0, ZONES[2].worldCenter[1]);
    this.scene.add(surat.group);

    const bengaluru = createBengaluruTechZone(this.materials);
    bengaluru.group.position.set(ZONES[3].worldCenter[0], 0, ZONES[3].worldCenter[1]);
    this.scene.add(bengaluru.group);

    const ipoMonument = createDalalStreetIpoMonument(this.materials);
    ipoMonument.group.position.set(0.2, 0, -12.6);
    this.scene.add(ipoMonument.group);

    this.zoneRefs = { tapri, kirana, surat, bengaluru, ipoMonument };

    // Build all Glowing Floor Upgrade Pads
    for (const pad of UPGRADE_PADS) {
      const visual = createUpgradePadMesh(pad);
      this.scene.add(visual.group);
      this.padVisuals.set(pad.id, visual);
    }

    // Build all 5 Lifestyle & Status Garage Vehicles parked along the street curb
    for (const vehicle of GARAGE_VEHICLES) {
      const vMesh = createGarageVehicleMesh(vehicle.tier, this.materials);
      vMesh.position.set(vehicle.worldPos[0], 0, vehicle.worldPos[1]);
      vMesh.visible = vehicle.tier <= this.economy.garageTier;
      this.scene.add(vMesh);
      this.garageMeshes.set(vehicle.tier, vMesh);
    }

    // Spawn Founder Protagonist in open sunlit path facing Chai Tapri
    this.founderMesh = createFounderMesh(this.materials);
    this.founderMesh.position.copy(this.founderPos);
    this.scene.add(this.founderMesh);

    // Pre-allocate pooled InstancedMesh particle ring buffer
    const pGeo = new THREE.DodecahedronGeometry(0.14, 0);
    const pMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.1 });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, this.MAX_PARTICLES);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(this.MAX_PARTICLES * 3),
      3
    );
    for (let i = 0; i < this.MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        scale: 0.001,
        color: new THREE.Color(0xfacc15),
      });
      _tmpMatrix.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _tmpMatrix);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particleMesh);

    // Pre-seed 3 lively customers & 2 cash stacks so the world immediately feels alive
    this.spawnCustomer('chai_tapri', false);
    this.spawnCustomer('chai_tapri', false);
    this.spawnCashPickup(-4.8, 5.6, 55);
    this.syncWorldVisibility();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind window input & resize observers
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.clearInputs);
    document.addEventListener('visibilitychange', this.clearInputs);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Render frame 0 immediately so the live 3D Indian Chai Tapri world is visible on first paint
    this.updateTitleTour(0);
    this.renderer.render(this.scene, this.camera);

    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  public setPhase(phase: GameShellPhase): void {
    const wasSuspended = this.phase === 'paused' || this.phase === 'studio';
    this.phase = phase;
    if (phase === 'playing') {
      this.clearInputs();
    }
    if (wasSuspended && (phase === 'playing' || phase === 'title')) {
      this.lastTimeMs = performance.now();
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.tick();
    }
  }

  public setJoystick(x: number, y: number): void {
    this.joystickVec.set(x, y);
  }

  public updateEconomyFromUI(nextEconomy: GameEconomyState, celebrate?: 'vehicle' | 'ipo' | 'deal' | 'festival'): void {
    this.economy = { ...nextEconomy };
    this.syncWorldVisibility();
    if (celebrate === 'vehicle') {
      this.trauma = Math.min(1, this.trauma + 0.45);
      this.camZoomBonus = 2.6;
      const v = GARAGE_VEHICLES.find((g) => g.tier === this.economy.garageTier);
      if (v) this.spawnParticleBurst(v.worldPos[0], 1.1, v.worldPos[1], 18, 0xfacc15);
    } else if (celebrate === 'ipo') {
      this.trauma = 0.85;
      this.bellSwingTime = 3.5;
      this.camZoomBonus = 4.2;
      this.spawnParticleBurst(0.2, 3.6, -12.6, 28, 0xfacc15);
      this.spawnParticleBurst(this.founderPos.x, 1.5, this.founderPos.z, 24, 0xf59e0b);
    } else if (celebrate === 'deal') {
      this.trauma = Math.min(1, this.trauma + 0.35);
      this.spawnParticleBurst(this.founderPos.x, 1.4, this.founderPos.z, 18, 0x22c55e);
    } else if (celebrate === 'festival') {
      this.activeEvent = {
        type: 'festival_surge',
        title: 'Diwali Festival Surge!',
        subtitle: '2× Footfall & 2× Revenue across Bharat',
        remainingSec: 35,
        durationSec: 35,
        festivalName: 'Diwali',
      };
      this.economy.festivalSurgeSec = 35;
      this.spawnParticleBurst(this.founderPos.x, 2.2, this.founderPos.z, 24, 0xff8c1a);
    }
    this.callbacks.onStateSync({ ...this.economy }, this.activeEvent, this.nearbyPadLabel);
  }

  public triggerManualRiskEvent(type: 'vip_rush' | 'deal_negotiation' | 'festival_surge'): void {
    if (type === 'vip_rush') {
      const zoneId = this.economy.unlockedZones[this.economy.unlockedZones.length - 1] ?? 'chai_tapri';
      this.spawnCustomer(zoneId, true);
      this.activeEvent = {
        type: 'vip_rush',
        title: 'VIP Rush Arrived!',
        subtitle: 'Serve the golden VIP for 5× cash bonus',
        remainingSec: 25,
        durationSec: 25,
      };
      soundEngine.playServeChai(true);
      this.callbacks.onToast('VIP Politician arrived! Serve them for 5× Rupees!');
    } else if (type === 'deal_negotiation') {
      const offer = Math.max(800, Math.round(this.economy.rupees * 0.65 + calculateEffectivePassivePerSec(this.economy) * 14));
      this.callbacks.onTriggerDealModal(offer);
    } else {
      this.economy.festivalSurgeSec = 35;
      this.activeEvent = {
        type: 'festival_surge',
        title: 'Diwali Festival Surge!',
        subtitle: '2× Customer footfall & 2× Cash',
        remainingSec: 35,
        durationSec: 35,
        festivalName: 'Diwali',
      };
      soundEngine.playPadUnlock();
      this.callbacks.onToast('Diwali Festival Surge active! 2× Revenue!');
    }
    this.callbacks.onStateSync({ ...this.economy }, this.activeEvent, this.nearbyPadLabel);
  }

  public getSnapshotEconomy(): GameEconomyState {
    return { ...this.economy };
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (this.phase === 'playing') e.preventDefault();
    }
    this.keysHeld.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
  };

  private clearInputs = (): void => {
    this.keysHeld.clear();
    this.joystickVec.set(0, 0);
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.render(this.scene, this.camera);
  }

  private syncWorldVisibility(): void {
    const unlocked = this.economy.unlockedZones;
    const purchased = this.economy.purchasedPads;

    // Zone 1 upgrades
    this.zoneRefs.tapri.boiler2Node.visible = purchased.includes('tapri_boiler_2');
    this.zoneRefs.tapri.stoolsNode.visible = purchased.includes('tapri_stools');
    this.zoneRefs.tapri.staffNode.visible = purchased.includes('tapri_chai_master');

    // Zone 2 Kirana
    this.zoneRefs.kirana.group.visible = unlocked.includes('kirana_store');
    this.zoneRefs.kirana.spiceNode.visible = purchased.includes('kirana_spice_aisle');
    this.zoneRefs.kirana.riderNode.visible = purchased.includes('kirana_delivery_rider');

    // Zone 3 Surat Textile
    this.zoneRefs.surat.group.visible = unlocked.includes('surat_textile');
    this.zoneRefs.surat.loomNode.visible = purchased.includes('surat_power_looms');
    this.zoneRefs.surat.managerNode.visible = purchased.includes('surat_export_manager');

    // Zone 4 Bengaluru Tech
    this.zoneRefs.bengaluru.group.visible = unlocked.includes('bengaluru_tech');
    this.zoneRefs.bengaluru.serverNode.visible = purchased.includes('tech_server_pods');
    this.zoneRefs.bengaluru.ctoNode.visible = purchased.includes('tech_cto_manager');

    // Upgrade Pads visibility & fill progress
    for (const pad of UPGRADE_PADS) {
      const visual = this.padVisuals.get(pad.id);
      if (!visual) continue;
      const available = isPadAvailable(this.economy, pad);
      visual.group.visible = available;
      if (available) {
        const paid = this.economy.padProgress[pad.id] ?? 0;
        const pct = Math.max(0.15, Math.min(1, paid / pad.cost));
        visual.fillMesh.scale.setScalar(pct);
      }
    }

    // Garage vehicles
    for (const [tier, mesh] of this.garageMeshes.entries()) {
      mesh.visible = tier <= this.economy.garageTier;
    }
  }

  private spawnCustomer(zoneId: ZoneId, isVip: boolean): void {
    if (this.customers.length >= 11) return;
    const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
    const existingInZone = this.customers.filter((c) => c.zoneId === zoneId && c.state !== 'leaving').length;
    if (existingInZone >= 3 && !isVip) return;

    const mesh = createCustomerMesh(this.materials, this.nextEntityId, isVip);
    const spawnX = zone.worldCenter[0] + (Math.random() - 0.5) * 3.5;
    const spawnZ = 10.6;
    mesh.position.set(spawnX, 0, spawnZ);
    this.scene.add(mesh);

    const queueOffset = existingInZone * 1.15 - 0.9;
    this.customers.push({
      id: this.nextEntityId++,
      mesh,
      zoneId,
      isVip,
      state: 'approaching',
      targetX: zone.worldCenter[0] + queueOffset,
      targetZ: zone.worldCenter[1] + 2.35,
      patience: isVip ? 24 : 28,
      maxPatience: isVip ? 24 : 28,
      walkPhase: Math.random() * 6,
    });
  }

  private spawnCashPickup(x: number, z: number, amount: number): void {
    if (this.cashPickups.length >= 16) {
      // Auto-bank oldest cash stack so player never loses money
      const oldest = this.cashPickups.shift()!;
      this.scene.remove(oldest.mesh);
      this.addRupees(oldest.amount);
    }
    const mesh = createCashStackMesh(this.materials);
    mesh.position.set(x, 0, z);
    this.scene.add(mesh);
    this.cashPickups.push({ id: this.nextEntityId++, mesh, amount, age: 0 });
  }

  private addRupees(amount: number): void {
    if (amount <= 0) return;
    this.economy.rupees += amount;
    this.economy.lifetimeRupees += amount;
  }

  private spawnParticleBurst(x: number, y: number, z: number, count: number, hexColor: number): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.MAX_PARTICLES;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 0.45;
      slot.y = y + Math.random() * 0.25;
      slot.z = z + (Math.random() - 0.5) * 0.45;
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 2.8;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = 2.6 + Math.random() * 3.4;
      slot.vz = Math.sin(angle) * speed;
      slot.life = 0;
      slot.maxLife = 0.55 + Math.random() * 0.45;
      slot.scale = 0.7 + Math.random() * 0.6;
      slot.color.setHex(hexColor);
    }
  }

  private spawnSteamPuff(x: number, y: number, z: number): void {
    const slot = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % this.MAX_PARTICLES;
    slot.active = true;
    slot.x = x + (Math.random() - 0.5) * 0.16;
    slot.y = y;
    slot.z = z + (Math.random() - 0.5) * 0.16;
    slot.vx = (Math.random() - 0.5) * 0.25;
    slot.vy = 1.15 + Math.random() * 0.45;
    slot.vz = (Math.random() - 0.5) * 0.25;
    slot.life = 0;
    slot.maxLife = 1.05;
    slot.scale = 0.85;
    slot.color.setHex(0xfffaf0);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    let polls = 0;
    const poll = () => {
      if (this.disposed) return;
      polls += 1;
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED && polls < 20) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed) return;

    const nowMs = performance.now();
    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (this.phase === 'title') {
      this.updateTitleTour(dt);
      this.updateAmbientEffects(dt);
      this.renderer.render(this.scene, this.camera);
      this.scheduleNextFrame();
      return;
    }

    if (this.phase === 'paused' || this.phase === 'studio') {
      // Fully idle the WebGL loop while paused or reading fullscreen Production Studio docs
      return;
    }

    // Active Playing simulation
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
    } else {
      this.updateSimulation(dt);
    }

    this.updateAmbientEffects(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  }

  private updateTitleTour(dt: number): void {
    this.titleOrbitAngle += dt * 0.16;
    const radius = 19.5;
    const cx = -1.5;
    const cz = 2.0;
    this.camera.position.set(
      cx + Math.sin(this.titleOrbitAngle) * radius,
      14.5 + Math.sin(this.titleOrbitAngle * 0.7) * 1.2,
      cz + Math.cos(this.titleOrbitAngle) * radius
    );
    this.camera.lookAt(cx, 1.2, cz - 2.0);
  }

  private updateSimulation(dt: number): void {
    // 1. Timers & passive income
    if (this.economy.adRevenueBoostSec > 0) {
      this.economy.adRevenueBoostSec = Math.max(0, this.economy.adRevenueBoostSec - dt);
    }
    if (this.economy.staffSpeedBoostSec > 0) {
      this.economy.staffSpeedBoostSec = Math.max(0, this.economy.staffSpeedBoostSec - dt);
    }
    if (this.economy.festivalSurgeSec > 0) {
      this.economy.festivalSurgeSec = Math.max(0, this.economy.festivalSurgeSec - dt);
    }

    const passivePerSec = calculateEffectivePassivePerSec(this.economy);
    if (passivePerSec > 0) {
      this.addRupees(passivePerSec * dt);
    }

    // Active Risk Event timer & scheduler
    if (this.activeEvent) {
      this.activeEvent.remainingSec = Math.max(0, this.activeEvent.remainingSec - dt);
      if (this.activeEvent.remainingSec <= 0) {
        this.activeEvent = null;
      }
    } else {
      this.eventCooldownSec -= dt;
      if (this.eventCooldownSec <= 0) {
        this.eventCooldownSec = 50 + Math.random() * 25;
        const roll = Math.floor(Math.random() * 3);
        if (roll === 0) this.triggerManualRiskEvent('vip_rush');
        else if (roll === 1) this.triggerManualRiskEvent('festival_surge');
        else this.triggerManualRiskEvent('deal_negotiation');
      }
    }

    // 2. Player Movement (WASD / Arrows + Floating Joystick, aligned cleanly to isometric screen)
    let inX = this.joystickVec.x;
    let inY = this.joystickVec.y;
    if (Math.abs(inX) < 0.05 && Math.abs(inY) < 0.05) {
      if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) inX -= 1;
      if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) inX += 1;
      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) inY -= 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) inY += 1;
    }

    const len = Math.hypot(inX, inY);
    if (len > 1) {
      inX /= len;
      inY /= len;
    }

    const dashMult = this.keysHeld.has('Space') ? 1.45 : 1.0;
    const speed = 7.4 * dashMult;
    const damp = 1 - Math.exp(-14 * dt);
    this.founderVel.x = THREE.MathUtils.lerp(this.founderVel.x, inX * speed, damp);
    this.founderVel.y = THREE.MathUtils.lerp(this.founderVel.y, inY * speed, damp);

    this.founderPos.x = THREE.MathUtils.clamp(this.founderPos.x + this.founderVel.x * dt, -12.8, 12.8);
    this.founderPos.z = THREE.MathUtils.clamp(this.founderPos.z + this.founderVel.y * dt, -9.8, 10.6);
    this.founderMesh.position.copy(this.founderPos);

    const horizSpeed = this.founderVel.length();
    const pivot = this.founderMesh.getObjectByName('visualPivot');
    if (pivot) {
      if (horizSpeed > 0.25) {
        const yaw = Math.atan2(this.founderVel.x, this.founderVel.y);
        // Smooth shortest-angle rotation
        let diff = yaw - pivot.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        pivot.rotation.y += diff * (1 - Math.exp(-14 * dt));

        this.founderDistance += horizSpeed * dt;
        const bob = Math.abs(Math.sin(this.founderDistance * 4.5));
        pivot.position.y = bob * 0.14;
        pivot.scale.set(1 + bob * 0.06, 1 - bob * 0.05, 1 + bob * 0.06);
      } else {
        pivot.position.y = THREE.MathUtils.lerp(pivot.position.y, 0, damp);
        pivot.scale.lerp(_tmpVec.set(1, 1, 1), damp);
      }
    }

    // 3. Customer Spawning, Queueing & Serving
    const spawnInterval = this.economy.festivalSurgeSec > 0 ? 1.5 : 2.9;
    this.customerSpawnAccum += dt;
    if (this.customerSpawnAccum >= spawnInterval) {
      this.customerSpawnAccum = 0;
      const randomZone =
        this.economy.unlockedZones[Math.floor(Math.random() * this.economy.unlockedZones.length)] ?? 'chai_tapri';
      this.spawnCustomer(randomZone, false);
    }

    // Staff Auto-Serve timer
    if (this.economy.staffCount > 0) {
      const rate = this.economy.staffSpeedBoostSec > 0 ? 1.4 : 2.2;
      this.staffAutoServeAccum += dt;
      if (this.staffAutoServeAccum >= rate) {
        this.staffAutoServeAccum = 0;
        const waiting = this.customers.find((c) => c.state === 'waiting');
        if (waiting) {
          this.serveCustomer(waiting, true);
        }
      }
    }

    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.state === 'approaching' || c.state === 'leaving') {
        const dx = c.targetX - c.mesh.position.x;
        const dz = c.targetZ - c.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.25) {
          if (c.state === 'approaching') {
            c.state = 'waiting';
          } else {
            this.scene.remove(c.mesh);
            this.customers.splice(i, 1);
            continue;
          }
        } else {
          const step = Math.min(dist, 3.6 * dt);
          c.mesh.position.x += (dx / dist) * step;
          c.mesh.position.z += (dz / dist) * step;
          c.walkPhase += step * 5.2;
          const cp = c.mesh.getObjectByName('visualPivot');
          if (cp) {
            cp.rotation.y = Math.atan2(dx, dz);
            cp.position.y = Math.abs(Math.sin(c.walkPhase)) * 0.1;
          }
        }
      } else if (c.state === 'waiting') {
        c.patience -= dt;
        const halo = c.mesh.getObjectByName('vipHalo');
        if (halo) halo.rotation.z += dt * 3.0;

        // Player proximity serve (generous 2.4m radius for effortless mobile arcade feel)
        const distToPlayer = Math.hypot(
          this.founderPos.x - c.mesh.position.x,
          this.founderPos.z - c.mesh.position.z
        );
        if (distToPlayer < 2.45) {
          this.serveCustomer(c, false);
        } else if (c.patience <= 0) {
          c.state = 'leaving';
          c.targetX = 11.5;
          c.targetZ = 11.2;
        }
      }
    }

    // 4. Magnetic Cash Stack Pickups
    for (let i = this.cashPickups.length - 1; i >= 0; i--) {
      const p = this.cashPickups[i];
      p.age += dt;
      p.mesh.rotation.y += dt * 1.8;
      p.mesh.position.y = 0.12 + Math.sin(p.age * 4.2) * 0.08;

      const dx = this.founderPos.x - p.mesh.position.x;
      const dz = this.founderPos.z - p.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 2.9) {
        // Magnetic pull toward founder
        p.mesh.position.x += dx * (1 - Math.exp(-10 * dt));
        p.mesh.position.z += dz * (1 - Math.exp(-10 * dt));
      }
      if (dist < 0.95) {
        this.addRupees(p.amount);
        this.spawnParticleBurst(p.mesh.position.x, 0.6, p.mesh.position.z, 7, 0x22c55e);
        soundEngine.playCashPickup();
        this.trauma = Math.min(1, this.trauma + 0.14);
        this.scene.remove(p.mesh);
        this.cashPickups.splice(i, 1);
      }
    }

    // 5. Glowing Floor Upgrade Pads interaction
    let activePadLabel: string | null = null;
    this.padTickAudioAccum = Math.max(0, this.padTickAudioAccum - dt);
    for (const pad of UPGRADE_PADS) {
      if (!isPadAvailable(this.economy, pad)) continue;
      const dist = Math.hypot(this.founderPos.x - pad.worldPos[0], this.founderPos.z - pad.worldPos[1]);
      if (dist < 1.55) {
        const paid = this.economy.padProgress[pad.id] ?? 0;
        const remaining = Math.max(0, Math.ceil(pad.cost - paid));
        activePadLabel = `${pad.name} · ₹${remaining} left`;

        const drain = Math.max(pad.cost * 0.95, 220) * dt;
        const res = applyPadContribution(this.economy, pad.id, drain);
        if (res.spent > 0) {
          this.economy = res.nextState;
          if (this.padTickAudioAccum <= 0) {
            soundEngine.playPadTick();
            this.padTickAudioAccum = 0.14;
          }
          if (res.completed) {
            this.hitstopTimer = 0.045;
            this.trauma = Math.min(1, this.trauma + 0.42);
            this.camZoomBonus = pad.category === 'zone_unlock' ? 3.2 : 1.4;
            soundEngine.playPadUnlock();
            this.spawnParticleBurst(pad.worldPos[0], 0.8, pad.worldPos[1], 20, 0xfacc15);
            this.callbacks.onToast(`Built ${pad.name}! ${pad.role}`);
          }
          this.syncWorldVisibility();
        }
        break;
      }
    }
    this.nearbyPadLabel = activePadLabel;

    // 6. Throttled HUD State Sync (<= 8 Hz so React never bottlenecks 60fps loop)
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.14) {
      this.hudSyncAccum = 0;
      this.callbacks.onStateSync({ ...this.economy }, this.activeEvent, this.nearbyPadLabel);
    }
  }

  private serveCustomer(c: CustomerEntity, byStaff: boolean): void {
    c.state = 'leaving';
    c.targetX = (Math.random() > 0.5 ? 1 : -1) * 12.2;
    c.targetZ = 11.4;
    const payout = calculateServePayout(this.economy, c.zoneId, c.isVip);
    this.economy.chaisServed += 1;

    if (byStaff) {
      this.addRupees(payout);
    } else {
      this.spawnCashPickup(c.mesh.position.x, c.mesh.position.z - 0.5, payout);
    }

    this.spawnParticleBurst(
      c.mesh.position.x,
      1.3,
      c.mesh.position.z,
      c.isVip ? 20 : 8,
      c.isVip ? 0xfacc15 : 0xf59e0b
    );
    soundEngine.playServeChai(c.isVip);

    if (c.isVip) {
      this.hitstopTimer = 0.05;
      this.trauma = Math.min(1, this.trauma + 0.5);
      this.callbacks.onToast(`VIP Served! +₹${payout} (5× Bonus)`);
      if (this.activeEvent?.type === 'vip_rush') {
        this.activeEvent = null;
      }
    }
  }

  private updateAmbientEffects(dt: number): void {
    // Rising brass kettle steam puffs
    this.steamAccum += dt;
    if (this.steamAccum >= 0.24) {
      this.steamAccum = 0;
      this.spawnSteamPuff(ZONES[0].worldCenter[0] - 1.3, 2.0, ZONES[0].worldCenter[1] + 0.45);
      if (this.economy.festivalSurgeSec > 0) {
        // Golden Diwali / Holi petals drifting across courtyard
        this.spawnParticleBurst(
          this.founderPos.x + (Math.random() - 0.5) * 10,
          4.2,
          this.founderPos.z + (Math.random() - 0.5) * 8,
          2,
          Math.random() > 0.5 ? 0xfacc15 : 0xec4899
        );
      }
    }

    // Spin helicopter rotor if Tier 5 unlocked
    const heli = this.garageMeshes.get(5);
    if (heli && heli.visible) {
      const rotor = heli.getObjectByName('heliRotor');
      if (rotor) rotor.rotation.y += dt * 11;
    }

    // Swinging Dalal Street IPO bell after IPO ring
    if (this.bellSwingTime > 0) {
      this.bellSwingTime = Math.max(0, this.bellSwingTime - dt);
      this.zoneRefs.ipoMonument.bellMesh.rotation.z =
        Math.sin(this.bellSwingTime * 12) * 0.42 * (this.bellSwingTime / 3.5);
    } else {
      this.zoneRefs.ipoMonument.bellMesh.rotation.z *= 0.9;
    }

    // Animate glowing floor pad beacon shimmer
    const pulse = 0.16 + Math.sin(performance.now() * 0.004) * 0.07;
    for (const v of this.padVisuals.values()) {
      if (v.group.visible) {
        (v.beaconMesh.material as THREE.MeshBasicMaterial).opacity = pulse;
      }
    }

    // Festival warm lighting transition
    const targetSky = this.economy.festivalSurgeSec > 0 ? this.festivalSkyColor : this.baseSkyColor;
    (this.scene.background as THREE.Color).lerp(targetSky, 1 - Math.exp(-3 * dt));
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(this.scene.background as THREE.Color);
    }

    // Update pooled InstancedMesh particles in-place (zero GC)
    let dirty = false;
    for (let i = 0; i < this.MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _tmpMatrix.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _tmpMatrix);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.color.getHex() !== 0xfffaf0) {
        p.vy -= 8.2 * dt; // Gravity for cash/confetti
      }
      const fade = 1 - p.life / p.maxLife;
      const s = p.scale * fade;
      _tmpVec.set(p.x, p.y, p.z);
      _tmpScale.set(s, s, s);
      _tmpQuat.identity();
      _tmpMatrix.compose(_tmpVec, _tmpQuat, _tmpScale);
      this.particleMesh.setMatrixAt(i, _tmpMatrix);
      _tmpColor.copy(p.color);
      this.particleMesh.setColorAt(i, _tmpColor);
    }
    if (dirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateCamera(dt: number): void {
    const damp = 1 - Math.exp(-5.8 * dt);
    this.camLookTarget.x = THREE.MathUtils.lerp(this.camLookTarget.x, this.founderPos.x, damp);
    this.camLookTarget.z = THREE.MathUtils.lerp(this.camLookTarget.z, this.founderPos.z - 0.8, damp);
    this.camZoomBonus = THREE.MathUtils.lerp(this.camZoomBonus, 0, 1 - Math.exp(-2.8 * dt));

    let shakeX = 0;
    let shakeY = 0;
    if (this.trauma > 0.001) {
      const mag = this.trauma * this.trauma * 0.65;
      shakeX = (Math.random() - 0.5) * mag;
      shakeY = (Math.random() - 0.5) * mag;
      this.trauma = Math.max(0, this.trauma - dt * 2.4);
    }

    const offsetDist = 16.5 + this.camZoomBonus;
    this.camera.position.set(
      this.camLookTarget.x + offsetDist * 0.42 + shakeX,
      offsetDist * 0.96 + shakeY,
      this.camLookTarget.z + offsetDist * 0.88
    );
    this.camera.lookAt(this.camLookTarget.x, 0.5, this.camLookTarget.z);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.clearInputs);
    document.removeEventListener('visibilitychange', this.clearInputs);
    this.resizeObserver.disconnect();
    this.envTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export { calculateGlobalMultiplier };
