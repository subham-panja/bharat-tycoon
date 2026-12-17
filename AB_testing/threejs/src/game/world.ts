import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AudioEngine } from './audio';
import { GlbAnimator, createGlbAnimator, loadNormalizedGlb } from './modelLoader';
import {
  ColliderBox,
  EconomyState,
  GamePhase,
  PLAYER_RADIUS,
  PadDefinition,
  QUEUE_SLOTS,
  STATION_POSITIONS,
  VEHICLES,
  ZoneId,
  calculatePendingIpoEquity,
  createInitialEconomy,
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
import { ZoneAnimationHooks, buildZoneArchitecture, stepZoneAnimations } from './stageBuilder';
import { clampDelta, computeProceduralPose, computeSquashScale } from './vfxMath';
import { VfxPoolSystem } from './vfxSystem';

export interface HudSnapshot {
  phase: GamePhase;
  economy: EconomyState;
  zoneName: string;
  stageNumber: number;
  carryCount: number;
  maxCarry: number;
  carryIcon: string;
  activeEventLabel: string | null;
  activeEventRemaining: number;
  pendingIpoEquity: number;
  incomeMultiplier: number;
  incomePerSec: number;
  sprintActive: boolean;
  modelsLoadedCount: number;
}

interface CustomerActor {
  root: THREE.Group;
  visual: THREE.Group;
  urgentRing: THREE.Mesh;
  animator: GlbAnimator | null;
  waypoints: THREE.Vector3[];
  slotIndex: number;
  state: 'walking' | 'waiting' | 'leaving';
  isVip: boolean;
  patience: number;
  maxPatience: number;
  bobPhase: number;
  celebrateTimer: number;
  labelEl: HTMLDivElement;
}

interface CashStackItem {
  root: THREE.Group;
  amount: number;
  isVip: boolean;
  bobPhase: number;
}

interface ActivePad {
  def: PadDefinition;
  paid: number;
  done: boolean;
  root: THREE.Group;
  beaconArrow: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  labelEl: HTMLDivElement;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  rotSpeed: number;
  attractToPlayer: boolean;
}

const BREW_POS = new THREE.Vector3(STATION_POSITIONS.brew.x, 0, STATION_POSITIONS.brew.z);
const SERVE_POS = new THREE.Vector3(STATION_POSITIONS.serve.x, 0, STATION_POSITIONS.serve.z);
const CASH_TRAY_POS = new THREE.Vector3(STATION_POSITIONS.cashTray.x, 0, STATION_POSITIONS.cashTray.z);

const SAVE_KEY = 'bharat_tycoon_threejs_v2';

const _projVec = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();

export class BharatTycoonWorld {
  public economy: EconomyState = createInitialEconomy();
  public phase: GamePhase = 'title';
  public readonly audio = new AudioEngine();

  private mountEl: HTMLElement;
  private labelsEl: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private destroyed = false;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private zoneGroup = new THREE.Group();
  private playerRoot = new THREE.Group();
  private playerVisual = new THREE.Group();
  private carryAnchor = new THREE.Group();
  private garageAnchor = new THREE.Group();
  private garageRotor: THREE.Object3D | null = null;
  private diwaliRoot: THREE.Group | null = null;
  private investorVanRoot: THREE.Group | null = null;
  private zoneHooks: ZoneAnimationHooks | null = null;
  private activeColliders: ColliderBox[] = [];

  private customers: CustomerActor[] = [];
  private cashStacks: CashStackItem[] = [];
  private activePads: ActivePad[] = [];
  private staffRoots: Array<{ root: THREE.Group; animator: GlbAnimator | null; basePos: THREE.Vector3; phase: number; mode: 'serve' | 'idle' }> = [];
  private playerAnimator: GlbAnimator | null = null;
  private playerServeAnimTimer = 0;
  private playerSquashImpact = 0;
  private carryPopScale = 1;
  private steamPuffs: Array<{ mesh: THREE.Mesh; phase: number; basePos: THREE.Vector3 }> = [];
  private burstParticles: BurstParticle[] = [];
  private vfx!: VfxPoolSystem;
  private brewProgressMesh: THREE.Mesh | null = null;
  private trafficVehicles: Array<{ root: THREE.Group; dir: number; speed: number; phase: number }> = [];
  private stepDustTimer = 0;
  private drainCoinTimer = 0;
  private stationLabels: Array<{ pos: THREE.Vector3; el: HTMLDivElement }> = [];
  private floaters: Array<{ pos: THREE.Vector3; el: HTMLDivElement; life: number }> = [];
  private elapsedSec = 0;

  private keysHeld = new Set<string>();
  private joystickVec = new THREE.Vector2(0, 0);
  private playerVel = new THREE.Vector3();
  private playerDist = 0;
  private carriedChai = 0;
  private readonly maxCarry = 6;

  private boilerLevel = 1;
  private maxQueue = 4;
  private hasChaiMaster = false;
  private hasCashier = false;
  private hasDeliveryRider = false;

  private spawnTimer = 0.8;
  private brewTimer = 0;
  private serveTimer = 0;
  private masterTimer = 0;
  private cashierTimer = 0;
  private riderTimer = 0;
  private riskCooldown = 48;
  private activeEvent: 'vip_rush' | 'festival_surge' | 'investor_van' | null = null;
  private activeEventTimer = 0;

  private trauma = 0;
  private lastTickMs = performance.now();
  private hudEmitAccum = 0;
  private saveAccum = 0;
  private padTickCooldown = 0;
  private modelsLoadedCount = 0;
  private sprintActive = false;

  private onHudUpdate: (snap: HudSnapshot) => void;
  private onOpenDealModal: (offerRupees: number) => void;
  private onOpenIpoModal: () => void;

  constructor(
    mountEl: HTMLElement,
    labelsEl: HTMLElement,
    callbacks: {
      onHudUpdate: (snap: HudSnapshot) => void;
      onOpenDealModal: (offerRupees: number) => void;
      onOpenIpoModal: () => void;
    },
  ) {
    this.mountEl = mountEl;
    this.labelsEl = labelsEl;
    this.onHudUpdate = callbacks.onHudUpdate;
    this.onOpenDealModal = callbacks.onOpenDealModal;
    this.onOpenIpoModal = callbacks.onOpenIpoModal;

    this.loadSavedEconomy();

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(mountEl.clientWidth || window.innerWidth, mountEl.clientHeight || window.innerHeight);
    mountEl.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f7d5a8');
    this.scene.fog = new THREE.Fog('#f7d5a8', 30, 68);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const aspect = (mountEl.clientWidth || window.innerWidth) / (mountEl.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.5, 140);
    this.camera.position.set(13, 14.5, 15);
    this.camera.lookAt(0, 0.8, 0);

    this.hemiLight = new THREE.HemisphereLight('#fff4df', '#7a6352', 0.88);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffe4b5', 1.95);
    this.sunLight.position.set(14, 22, 12);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 55;
    const d = 16;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    const rimLight = new THREE.DirectionalLight('#7dd3fc', 0.48);
    rimLight.position.set(-14, 10, -12);
    this.scene.add(rimLight);

    this.scene.add(this.zoneGroup);

    this.playerRoot.position.set(0, 0, 2.2);
    this.playerVisual.add(this.carryAnchor);
    this.carryAnchor.position.set(0, 0.96, 0.54);
    this.playerRoot.add(this.playerVisual);
    this.addContactShadow(this.playerRoot, 0.62);
    this.scene.add(this.playerRoot);

    this.vfx = new VfxPoolSystem(this.scene);
    this.loadPlayerModel();
    this.buildAmbientIndianStreet();
    this.buildStreetTraffic();
    this.loadZone(this.economy.activeZoneId);

    this.bindEvents();
    this.emitHud();
    this.startLoop();
  }

  public setPhase(next: GamePhase): void {
    this.phase = next;
    document.body.dataset.state = next;
    if (next === 'playing') {
      this.keysHeld.clear();
      this.joystickVec.set(0, 0);
      this.playerRoot.position.set(-0.2, 0, 2.2);
      this.playerVisual.rotation.y = Math.PI * 0.92;
      this.audio.unlock();
      const z = getZoneById(this.economy.activeZoneId);
      this.audio.playBgm(z.bgmPath);
      this.audio.resumeAll();
    } else if (next === 'paused') {
      this.keysHeld.clear();
      this.joystickVec.set(0, 0);
      this.audio.pauseAll();
    } else if (next === 'title') {
      this.keysHeld.clear();
      this.joystickVec.set(0, 0);
      this.playerRoot.position.set(0.5, 0, 1.5);
      this.playerVisual.rotation.y = 0.28;
    }
    this.emitHud();
  }

  public setJoystickVector(x: number, y: number): void {
    this.joystickVec.set(x, y);
  }

  public switchZone(zoneId: ZoneId): boolean {
    const zone = getZoneById(zoneId);
    if (!this.economy.unlockedZones.includes(zoneId)) {
      if (this.economy.rupees < zone.unlockCost) {
        this.audio.playSfx('sfx_ui_error', 0.6);
        return false;
      }
      this.economy.rupees -= zone.unlockCost;
      this.economy.unlockedZones.push(zoneId);
      this.audio.playSfx('sfx_zone_unlock_fanfare', 0.8);
    } else {
      this.audio.playSfx('sfx_ui_tap', 0.55);
    }
    this.economy.activeZoneId = zoneId;
    this.loadZone(zoneId);
    this.saveEconomy();
    this.emitHud();
    return true;
  }

  public buyNextGarageVehicle(): boolean {
    const next = VEHICLES[this.economy.garageTier];
    if (!next) return false;
    if (this.economy.rupees < next.cost) {
      this.audio.playSfx('sfx_ui_error', 0.6);
      return false;
    }
    this.economy.rupees -= next.cost;
    this.economy.garageTier = next.tier;
    this.audio.playSfx(next.sfxName, 0.8);
    this.trauma = Math.min(1, this.trauma + 0.45);
    this.refreshGarageModel();
    this.spawnCelebrationBurst(this.garageAnchor.position, '#facc15', 14);
    this.saveEconomy();
    this.emitHud();
    return true;
  }

  public activate2xBoost(): void {
    this.economy.boost2xRemaining = 600;
    this.audio.playSfx('sfx_deal_success', 0.7);
    this.spawnFloater(this.playerRoot.position, '2x CASH BOOST!', '#fde047');
    this.emitHud();
  }

  public activateStaffSpeedBoost(): void {
    this.economy.staffSpeedRemaining = 300;
    this.audio.playSfx('sfx_hire_staff', 0.7);
    this.spawnFloater(this.playerRoot.position, '+50% STAFF SPEED!', '#38bdf8');
    this.emitHud();
  }

  public toggleSprint(): boolean {
    this.sprintActive = !this.sprintActive;
    this.audio.playSfx('sfx_ui_tap', 0.5);
    this.spawnFloater(this.playerRoot.position, this.sprintActive ? 'SPRINT ON!' : 'WALK MODE', '#38bdf8');
    this.emitHud();
    return this.sprintActive;
  }

  public claimLoginDay(day: number, rupees: number, gems: number): boolean {
    if (this.economy.claimedLoginDays.includes(day)) return false;
    this.economy.claimedLoginDays.push(day);
    this.economy.rupees += rupees;
    this.economy.lifetimeRupees += rupees;
    this.economy.gems += gems;
    this.audio.playSfx('sfx_cash_stack_big', 0.75);
    this.saveEconomy();
    this.emitHud();
    return true;
  }

  public triggerRiskEvent(type: 'vip_rush' | 'festival_surge' | 'investor_van' | 'deal_negotiation'): void {
    if (type === 'deal_negotiation') {
      const offer = Math.max(1500, Math.round(getZoneById(this.economy.activeZoneId).basePayout * 35));
      this.audio.playSfx('sfx_deal_tick', 0.65);
      this.onOpenDealModal(offer);
      return;
    }
    this.activeEvent = type;
    if (type === 'vip_rush') {
      this.activeEventTimer = 25;
      this.audio.playSfx('sfx_vip_horn', 0.8);
      this.spawnCustomer(true);
      this.spawnFloater(new THREE.Vector3(1.5, 2.2, 2.5), 'VIP 5x ARRIVED!', '#facc15');
    } else if (type === 'festival_surge') {
      this.activeEventTimer = 35;
      this.economy.festivalRemaining = 35;
      if (this.diwaliRoot) this.diwaliRoot.visible = true;
      this.scene.background = new THREE.Color('#35213e');
      if (this.scene.fog instanceof THREE.Fog) this.scene.fog.color.set('#35213e');
      this.sunLight.color.set('#ff9b42');
      this.audio.playSfx('sfx_festival_diwali', 0.8);
      this.audio.playBgm('./assets/audio/bgm/bgm_festival_surge.ogg');
    } else if (type === 'investor_van') {
      this.activeEventTimer = 18;
      if (this.investorVanRoot) this.investorVanRoot.visible = true;
      this.audio.playSfx('sfx_investor_van', 0.8);
      const drop = Math.max(
        800,
        Math.round(getZoneById(this.economy.activeZoneId).basePayout * 22 * getGlobalIncomeMultiplier(this.economy)),
      );
      this.spawnCashStack(drop, true);
      this.spawnFloater(new THREE.Vector3(5.5, 2.4, 8.8), `VAN DROP +${formatINR(drop)}`, '#4ade80');
    }
    this.emitHud();
  }

  public resolveDealResult(offer: number, success: boolean, mult: number): number {
    const reward = Math.round(offer * mult);
    this.economy.rupees += reward;
    this.economy.lifetimeRupees += reward;
    this.audio.playSfx(success ? 'sfx_deal_success' : 'sfx_deal_miss', 0.75);
    this.spawnFloater(
      this.playerRoot.position,
      `${success ? 'DEAL LOCKED!' : 'PARTIAL DEAL'} +${formatINR(reward)}`,
      success ? '#4ade80' : '#fbbf24',
    );
    if (success) {
      this.trauma = Math.min(1, this.trauma + 0.4);
      this.spawnCelebrationBurst(this.playerRoot.position, '#4ade80', 18);
    }
    this.saveEconomy();
    this.emitHud();
    return reward;
  }

  public executeIpoPrestige(): boolean {
    const equityGain = calculatePendingIpoEquity(this.economy.lifetimeRupees);
    if (equityGain <= 0) {
      this.audio.playSfx('sfx_ui_error', 0.6);
      return false;
    }
    this.economy.founderEquityPct += equityGain;
    this.economy.rupees = 500;
    this.economy.passivePerSec = 0;
    this.economy.purchasedPads = [];
    this.economy.padProgress = {};
    this.economy.unlockedZones = ['zone_01_chai_tapri'];
    this.economy.activeZoneId = 'zone_01_chai_tapri';
    this.carriedChai = 0;
    this.rebuildCarryVisuals();
    this.audio.playSfx('sfx_ipo_bell_ring', 0.9);
    this.trauma = 0.75;
    this.loadZone('zone_01_chai_tapri');
    this.spawnCelebrationBurst(this.playerRoot.position, '#facc15', 28);
    this.saveEconomy();
    this.emitHud();
    return true;
  }

  public resetRun(): void {
    localStorage.removeItem(SAVE_KEY);
    this.economy = createInitialEconomy();
    this.carriedChai = 0;
    this.rebuildCarryVisuals();
    this.loadZone('zone_01_chai_tapri');
    this.setPhase('playing');
  }

  public dispose(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.audio.pauseAll();
    this.renderer.dispose();
  }

  /** Read-only inspection helper for live QA scripts */
  public getDebugSnapshot() {
    return {
      phase: this.phase,
      activeZoneId: this.economy.activeZoneId,
      playerPos: { x: this.playerRoot.position.x, z: this.playerRoot.position.z },
      colliders: this.activeColliders,
      pads: this.activePads.map((p) => ({ id: p.def.id, label: p.def.label, cost: p.def.cost, paid: p.paid, done: p.done, x: p.def.x, z: p.def.z })),
      customers: this.customers.map((c) => ({ slotIndex: c.slotIndex, state: c.state, x: c.root.position.x, z: c.root.position.z })),
      rupees: this.economy.rupees,
      passivePerSec: this.economy.passivePerSec,
      carriedChai: this.carriedChai,
      cashStacks: this.cashStacks.length,
    };
  }

  private async loadPlayerModel(): Promise<void> {
    try {
      const founder = await loadNormalizedGlb('./assets/models/characters/founder.glb', 1.72);
      this.playerVisual.add(founder);
      this.playerAnimator = createGlbAnimator(founder, 'Idle');
      this.modelsLoadedCount++;
    } catch {
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.32, 0.9, 6, 12),
        new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.6 }),
      );
      body.position.y = 0.82;
      this.playerVisual.add(body);
    }
  }

  private buildAmbientIndianStreet(): void {
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ color: '#cfa67c', roughness: 0.95 }),
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.06;
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    const roadTex = this.createRoadTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 6.2),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.92 }),
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.015, 11.2);
    road.receiveShadow = true;
    this.scene.add(road);

    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(140, 0.22, 0.5),
      new THREE.MeshStandardMaterial({ color: '#b89f86', roughness: 0.88 }),
    );
    curb.position.set(0, 0.08, 8.2);
    curb.receiveShadow = true;
    this.scene.add(curb);

    for (const gx of [-6.4, 2.2, 8.8]) {
      const grate = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.03, 0.65),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7, metalness: 0.4 }),
      );
      grate.position.set(gx, 0.03, 8.85);
      this.scene.add(grate);
    }

    const facadeColors = ['#f0d1a8', '#e5b283', '#f2dbb8', '#dca978', '#ead0a8'];
    const awningColors = ['#0e7490', '#ea580c', '#15803d', '#b45309', '#0f766e'];
    for (let i = -2; i <= 2; i++) {
      const bGroup = new THREE.Group();
      const idx = i + 2;
      const h = 5.8 + (idx % 2) * 1.4;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(5.9, h, 4.6),
        new THREE.MeshStandardMaterial({ color: facadeColors[idx % facadeColors.length], roughness: 0.84 }),
      );
      body.position.y = h * 0.5;
      body.castShadow = !this.isSoftwareGl;
      body.receiveShadow = true;

      const cornice = new THREE.Mesh(
        new THREE.BoxGeometry(6.3, 0.42, 5.0),
        new THREE.MeshStandardMaterial({ color: '#a8431b', roughness: 0.72 }),
      );
      cornice.position.y = h + 0.21;

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 0.2, 1.45),
        new THREE.MeshStandardMaterial({ color: awningColors[idx % awningColors.length], roughness: 0.62 }),
      );
      awning.position.set(0, 2.55, 2.65);
      awning.rotation.x = 0.24;

      const balcony = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.58, 0.95),
        new THREE.MeshStandardMaterial({ color: '#854d27', roughness: 0.75 }),
      );
      balcony.position.set(0, 3.85, 2.48);

      for (const wx of [-1.25, 1.25]) {
        const winFrame = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.32, 0.14),
          new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.55 }),
        );
        winFrame.position.set(wx, 4.5, 2.34);
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 1.0, 0.18),
          new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 0.28 }),
        );
        glass.position.set(wx, 4.5, 2.36);
        bGroup.add(winFrame, glass);
      }

      const shopFront = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 2.15, 0.18),
        new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.8 }),
      );
      shopFront.position.set(0, 1.08, 2.3);

      bGroup.add(body, cornice, awning, balcony, shopFront);
      bGroup.position.set(i * 6.2, 0, -10.1);
      this.scene.add(bGroup);
    }

    for (const sideX of [-11.55, 11.55]) {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.82, 16.5),
        new THREE.MeshStandardMaterial({ color: '#c48358', roughness: 0.85 }),
      );
      wall.position.set(sideX, 0.41, -0.4);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.16, 16.7),
        new THREE.MeshStandardMaterial({ color: '#9a4d2c', roughness: 0.78 }),
      );
      cap.position.set(sideX, 0.88, -0.4);
      this.scene.add(wall, cap);
    }

    const treeCoords = [
      [-10.4, -6.2], [10.4, -6.0], [-12.6, 3.8], [12.6, 4.0], [-7.8, -7.2], [7.8, -7.2],
    ];
    for (const [tx, tz] of treeCoords) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.32, 2.2, 7),
        new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.9 }),
      );
      trunk.position.y = 1.1;
      const crown1 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.4, 0),
        new THREE.MeshStandardMaterial({ color: '#2e7d32', roughness: 0.8 }),
      );
      crown1.position.set(0, 2.85, 0);
      const crown2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.0, 0),
        new THREE.MeshStandardMaterial({ color: '#43a047', roughness: 0.78 }),
      );
      crown2.position.set(0.55, 3.55, 0.25);
      tree.add(trunk, crown1, crown2);
      tree.position.set(tx, 0, tz);
      this.scene.add(tree);
    }
  }

  private loadZone(zoneId: ZoneId): void {
    while (this.zoneGroup.children.length > 0) {
      this.zoneGroup.remove(this.zoneGroup.children[0]);
    }
    this.customers.forEach((c) => c.labelEl.remove());
    this.customers = [];
    this.cashStacks = [];
    this.activePads.forEach((p) => p.labelEl.remove());
    this.activePads = [];
    this.stationLabels.forEach((s) => s.el.remove());
    this.stationLabels = [];
    this.staffRoots = [];
    this.steamPuffs = [];
    this.burstParticles = [];
    this.brewProgressMesh = null;
    this.vfx?.clearTransient();

    this.boilerLevel = 1;
    this.maxQueue = 4;
    this.hasChaiMaster = false;
    this.hasCashier = false;
    this.hasDeliveryRider = false;
    this.diwaliRoot = null;
    this.investorVanRoot = null;
    this.garageRotor = null;
    this.carriedChai = 0;
    this.rebuildCarryVisuals();

    const zone = getZoneById(zoneId);
    this.activeColliders = getCollidersForZone(zoneId);
    this.economy.passivePerSec = recalculatePassivePerSec(this.economy.purchasedPads);

    if (this.activeEvent !== 'festival_surge') {
      this.scene.background = new THREE.Color(zone.skyColor);
      if (this.scene.fog instanceof THREE.Fog) this.scene.fog.color.set(zone.skyColor);
      this.sunLight.color.set(zone.stageNumber === 4 ? '#f8fbff' : '#ffe4b5');
    }

    // Build textured stage architecture + animation hooks
    this.zoneHooks = buildZoneArchitecture(
      zone,
      this.zoneGroup,
      this.renderer.capabilities.getMaxAnisotropy(),
      !this.isSoftwareGl,
    );

    // Interactive station pads (Brew/Pickup, Serve, Cash) + radial brew ring
    this.addStationRing(BREW_POS, '#f59e0b', zone.stationLabel);
    this.addStationRing(SERVE_POS, '#22c55e', 'SERVE');
    this.addStationRing(CASH_TRAY_POS, '#eab308', 'CASH');

    const brewRingMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const brewRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.24, 32), brewRingMat);
    brewRing.rotation.x = -Math.PI / 2;
    brewRing.position.set(BREW_POS.x, 0.075, BREW_POS.z);
    brewRing.visible = false;
    this.zoneGroup.add(brewRing);
    this.brewProgressMesh = brewRing;

    // Steam / energy puffs above production node
    const origin = this.zoneHooks.steamOrigin;
    for (let i = 0; i < 5; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshBasicMaterial({
          color: zone.stageNumber === 4 ? '#bae6fd' : '#fff7eb',
          transparent: true,
          opacity: 0.55,
        }),
      );
      const basePos = origin.clone();
      puff.position.copy(basePos);
      this.zoneGroup.add(puff);
      this.steamPuffs.push({ mesh: puff, phase: i * 0.2, basePos });
    }

    // Garage anchor tucked into Southwest corner bay (-7.75, 0, 5.45)
    this.garageAnchor = new THREE.Group();
    this.garageAnchor.position.set(-7.75, 0, 5.45);
    this.zoneGroup.add(this.garageAnchor);
    this.refreshGarageModel();

    // Load real GLB zone architecture & props
    this.populateZoneGlbs(zoneId);

    // Load glowing floor upgrade pads with saved partial progress
    const padDefs = getPadsForZone(zone);
    for (const def of padDefs) {
      if (this.economy.purchasedPads.includes(def.id)) {
        this.applyPadUnlockEffect(def, true);
        continue;
      }
      this.createUpgradePad(def);
    }

    if (this.phase === 'title') {
      this.playerRoot.position.set(0.5, 0, 1.5);
      this.playerVisual.rotation.y = 0.28;
    } else {
      this.playerRoot.position.set(-0.2, 0, 2.2);
      this.playerVisual.rotation.y = Math.PI * 0.92;
    }

    if (this.phase === 'playing') {
      this.audio.playBgm(zone.bgmPath);
    }
    this.spawnCustomer(false, true);
    this.spawnCustomer(false, true);
  }

  private populateZoneGlbs(zoneId: ZoneId): void {
    const placements: Array<{ url: string; pos: [number, number, number]; h: number; yaw: number }> = [];
    if (zoneId === 'zone_01_chai_tapri') {
      placements.push(
        { url: './assets/models/zones/tapri/bamboo_canopy.glb', pos: [-0.3, 0, -3.5], h: 4.1, yaw: 0 },
        { url: './assets/models/zones/tapri/brass_samovar_kettle.glb', pos: [-2.7, 1.15, -2.95], h: 1.05, yaw: 0.3 },
        { url: './assets/models/zones/tapri/clay_kulhad_stack.glb', pos: [-0.65, 1.15, -2.85], h: 0.52, yaw: 0 },
        { url: './assets/models/zones/tapri/snack_jar.glb', pos: [1.15, 1.15, -2.85], h: 0.56, yaw: -0.2 },
        { url: './assets/models/zones/tapri/plastic_stool.glb', pos: [-3.65, 0, 0.75], h: 0.72, yaw: 0.2 },
        { url: './assets/models/zones/tapri/plastic_stool.glb', pos: [-2.2, 0, 1.35], h: 0.72, yaw: -0.35 },
      );
    } else if (zoneId === 'zone_02_kirana_store') {
      placements.push(
        { url: './assets/models/zones/kirana/kirana_counter.glb', pos: [0, 0, -2.95], h: 1.45, yaw: 0 },
        { url: './assets/models/zones/kirana/spice_shelf.glb', pos: [-3.35, 0, -4.75], h: 2.6, yaw: 0 },
        { url: './assets/models/zones/kirana/rice_dal_sacks.glb', pos: [3.2, 0, -4.35], h: 1.35, yaw: -0.35 },
        { url: './assets/models/zones/kirana/brass_scale.glb', pos: [0.5, 1.05, -2.85], h: 0.62, yaw: 0 },
        { url: './assets/models/zones/kirana/delivery_scooter.glb', pos: [7.7, 0, 4.3], h: 1.45, yaw: -0.6 },
      );
    } else if (zoneId === 'zone_03_surat_textile') {
      placements.push(
        { url: './assets/models/zones/surat/textile_arch.glb', pos: [0, 0, -5.6], h: 4.5, yaw: 0 },
        { url: './assets/models/zones/surat/jacquard_loom.glb', pos: [-3.3, 0, -2.95], h: 2.05, yaw: 0.2 },
        { url: './assets/models/zones/surat/silk_rolls.glb', pos: [3.35, 0, -2.95], h: 2.2, yaw: -0.3 },
        { url: './assets/models/zones/surat/shipping_crate.glb', pos: [-7.5, 0, 1.25], h: 1.45, yaw: 0.25 },
      );
    } else if (zoneId === 'zone_04_bengaluru_tech') {
      placements.push(
        { url: './assets/models/zones/bengaluru/tech_tower_facade.glb', pos: [0, 0, -5.85], h: 5.1, yaw: 0 },
        { url: './assets/models/zones/bengaluru/server_rack.glb', pos: [-3.35, 0, -2.9], h: 2.3, yaw: 0.25 },
        { url: './assets/models/zones/bengaluru/coffee_kiosk.glb', pos: [3.45, 0, -2.9], h: 2.2, yaw: -0.25 },
        { url: './assets/models/zones/bengaluru/helipad_ring.glb', pos: [8.05, 0.04, 4.9], h: 0.3, yaw: 0 },
      );
    } else {
      placements.push(
        { url: './assets/models/zones/ipo/ipo_rotunda.glb', pos: [0, 0, -5.85], h: 4.8, yaw: 0 },
        { url: './assets/models/zones/ipo/bull_statue.glb', pos: [-7.45, 0.55, 1.3], h: 1.85, yaw: 0.6 },
      );
      loadNormalizedGlb('./assets/models/zones/ipo/ipo_bell.glb', 2.25)
        .then((m) => {
          if (this.destroyed || !this.zoneHooks?.ipoBellPivot) return;
          this.zoneHooks.ipoBellPivot.add(m);
          this.modelsLoadedCount++;
        })
        .catch(() => {});
    }

    for (const p of placements) {
      loadNormalizedGlb(p.url, p.h)
        .then((m) => {
          if (this.destroyed) return;
          m.position.set(p.pos[0], p.pos[1], p.pos[2]);
          m.rotation.y = p.yaw;
          this.zoneGroup.add(m);
          this.modelsLoadedCount++;
        })
        .catch(() => {});
    }

    loadNormalizedGlb('./assets/models/props/festival_diwali_kit.glb', 3.0)
      .then((m) => {
        if (this.destroyed) return;
        m.position.set(0, 0, -1.2);
        m.visible = false;
        this.diwaliRoot = m;
        this.zoneGroup.add(m);
      })
      .catch(() => {});

    loadNormalizedGlb('./assets/models/props/investor_van.glb', 2.4)
      .then((m) => {
        if (this.destroyed) return;
        m.position.set(6.4, 0, 9.8);
        m.rotation.y = -Math.PI / 2;
        m.visible = false;
        this.investorVanRoot = m;
        this.zoneGroup.add(m);
      })
      .catch(() => {});
  }

  private createUpgradePad(def: PadDefinition): void {
    const savedPaid = Math.min(def.cost, Math.max(0, this.economy.padProgress[def.id] ?? 0));
    const group = new THREE.Group();
    group.position.set(def.x, 0.02, def.z);
    this.zoneGroup.add(group);

    const isGate = def.type === 'next_zone' || def.type === 'ipo_bell';
    const baseHex = isGate ? '#f59e0b' : '#22c55e';
    const emissiveHex = isGate ? '#d97706' : '#16a34a';

    const ringMat = new THREE.MeshStandardMaterial({
      color: baseHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.72,
      roughness: 0.28,
    });
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 1.78), ringMat);
    rim.position.y = 0.03;

    const innerPad = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.075, 1.42),
      new THREE.MeshStandardMaterial({
        color: isGate ? '#fde047' : '#86efac',
        emissive: emissiveHex,
        emissiveIntensity: 0.35,
        roughness: 0.38,
      }),
    );
    innerPad.position.y = 0.035;

    // Animated floating holographic upgrade arrow hovering above pad
    const beaconArrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.42, 4),
      new THREE.MeshStandardMaterial({
        color: isGate ? '#fef08a' : '#4ade80',
        emissive: emissiveHex,
        emissiveIntensity: 0.9,
      }),
    );
    beaconArrow.position.y = 0.72;
    beaconArrow.rotation.x = Math.PI;
    group.add(rim, innerPad, beaconArrow);

    loadNormalizedGlb('./assets/models/props/floor_upgrade_pad.glb', 0.34)
      .then((m) => {
        if (this.destroyed) return;
        m.position.y = 0.02;
        group.add(m);
        this.modelsLoadedCount++;
      })
      .catch(() => {});

    const el = document.createElement('div');
    el.className = isGate ? 'world-pad-label gate' : 'world-pad-label';
    this.updatePadDomLabel(el, def, savedPaid);
    this.labelsEl.appendChild(el);

    this.activePads.push({ def, paid: savedPaid, done: false, root: group, beaconArrow, ringMat, labelEl: el });
  }

  private updatePadDomLabel(el: HTMLDivElement, def: PadDefinition, paid: number): void {
    const rem = Math.max(0, def.cost - paid);
    const pct = Math.min(100, Math.round((paid / Math.max(1, def.cost)) * 100));
    el.innerHTML = `
      <span class="pad-title">${def.label}</span>
      <span class="pad-price">${formatINR(rem)} ↑</span>
      <span class="pad-bar"><span class="pad-fill" style="width:${pct}%"></span></span>
    `;
  }

  private addStationRing(pos: THREE.Vector3, hex: string, title: string): void {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.045, 1.75),
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.4,
        roughness: 0.42,
      }),
    );
    base.position.set(pos.x, 0.025, pos.z);
    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.055, 1.42),
      new THREE.MeshStandardMaterial({ color: '#fff7eb', roughness: 0.72 }),
    );
    inner.position.set(pos.x, 0.03, pos.z);
    this.zoneGroup.add(base, inner);

    const el = document.createElement('div');
    el.className = 'world-station-tag';
    el.textContent = title;
    this.labelsEl.appendChild(el);
    this.stationLabels.push({ pos: new THREE.Vector3(pos.x, 0.12, pos.z + 0.68), el });
  }

  private refreshGarageModel(): void {
    while (this.garageAnchor.children.length > 0) {
      this.garageAnchor.remove(this.garageAnchor.children[0]);
    }
    this.garageRotor = null;
    const v = VEHICLES[this.economy.garageTier - 1];
    if (!v) return;
    loadNormalizedGlb(v.glbPath, v.targetHeight)
      .then((m) => {
        if (this.destroyed) return;
        m.rotation.y = 0.55;
        this.garageAnchor.add(m);
        if (v.tier === 5) {
          const rotorGroup = new THREE.Group();
          rotorGroup.position.set(0, v.targetHeight * 0.96, 0);
          const bladeMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5, roughness: 0.4 });
          const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.14), bladeMat);
          const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 2.6), bladeMat);
          rotorGroup.add(b1, b2);
          this.garageAnchor.add(rotorGroup);
          this.garageRotor = rotorGroup;
        }
        this.modelsLoadedCount++;
      })
      .catch(() => {});
  }

  private spawnCustomer(isVip: boolean, instantSlot = false): void {
    const usedSlots = new Set(
      this.customers.filter((c) => c.state !== 'leaving').map((c) => c.slotIndex),
    );
    let slotIndex = -1;
    for (let i = 0; i < Math.min(this.maxQueue, QUEUE_SLOTS.length); i++) {
      if (!usedSlots.has(i)) {
        slotIndex = i;
        break;
      }
    }
    if (slotIndex === -1) return;

    const root = new THREE.Group();
    const visual = new THREE.Group();
    root.add(visual);

    const slot = QUEUE_SLOTS[slotIndex];
    const slotPos = new THREE.Vector3(slot.x, 0, slot.z);
    const waypoints: THREE.Vector3[] = [];
    if (instantSlot) {
      root.position.copy(slotPos);
      visual.rotation.y = Math.PI;
    } else {
      root.position.set(-10.2, 0, 8.6);
      waypoints.push(
        new THREE.Vector3(1.5, 0, 8.6),
        new THREE.Vector3(1.5, 0, 7.2),
        slotPos.clone(),
      );
    }

    this.addContactShadow(root, 0.55);
    this.zoneGroup.add(root);

    const zone = getZoneById(this.economy.activeZoneId);
    const labelEl = document.createElement('div');
    labelEl.className = isVip ? 'world-order-bubble vip' : 'world-order-bubble';
    labelEl.innerHTML = `<img src="${zone.carryIcon}" alt="" /><span>${isVip ? 'VIP 5x!' : zone.itemLabel}</span>`;
    this.labelsEl.appendChild(labelEl);

    const urgentRing = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.65, 24),
      new THREE.MeshBasicMaterial({
        color: '#ef4444',
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    urgentRing.rotation.x = -Math.PI / 2;
    urgentRing.position.y = 0.05;
    urgentRing.visible = false;
    root.add(urgentRing);

    const actor: CustomerActor = {
      root,
      visual,
      urgentRing,
      animator: null,
      waypoints,
      slotIndex,
      state: instantSlot ? 'waiting' : 'walking',
      isVip,
      patience: 28,
      maxPatience: 28,
      bobPhase: Math.random() * Math.PI * 2,
      celebrateTimer: 0,
      labelEl,
    };
    this.customers.push(actor);

    const glb = isVip
      ? './assets/models/characters/vip_politician.glb'
      : './assets/models/characters/customer_base.glb';
    loadNormalizedGlb(glb, isVip ? 1.85 : 1.68)
      .then((m) => {
        if (this.destroyed) return;
        visual.add(m);
        actor.animator = createGlbAnimator(m, actor.state === 'walking' ? 'Walk' : 'Idle');
        this.vfx.registerPopIn(visual);
        this.modelsLoadedCount++;
      })
      .catch(() => {});

    if (isVip) {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.055, 8, 24),
        new THREE.MeshBasicMaterial({ color: '#facc15' }),
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 2.15;
      visual.add(halo);
      this.vfx.spawnShockwave(root.position.x, root.position.z, '#facc15', 3.1);
      this.vfx.spawnBurst(root.position.x, 0.7, root.position.z, ['#facc15', '#fb923c', '#fef08a'], 10, 3.0, 4.2);
    }
  }

  private compactCustomerQueue(vacatedSlot: number): void {
    for (const c of this.customers) {
      if (c.state === 'leaving') continue;
      if (c.slotIndex > vacatedSlot) {
        c.slotIndex -= 1;
        const target = QUEUE_SLOTS[c.slotIndex];
        const targetVec = new THREE.Vector3(target.x, 0, target.z);
        if (c.state === 'waiting') {
          c.waypoints = [targetVec];
          c.state = 'walking';
        } else if (c.waypoints.length > 0) {
          c.waypoints[c.waypoints.length - 1] = targetVec;
        }
      }
    }
  }

  private spawnCashStack(amount: number, isVip: boolean): void {
    const idx = this.cashStacks.length;
    const root = new THREE.Group();
    root.position.set(
      CASH_TRAY_POS.x + ((idx % 3) - 1) * 0.48,
      0.08 + Math.floor(idx / 3) * 0.18,
      CASH_TRAY_POS.z + ((idx % 2) - 0.5) * 0.34,
    );
    this.zoneGroup.add(root);
    loadNormalizedGlb('./assets/models/props/cash_stack_inr.glb', 0.52)
      .then((m) => {
        if (this.destroyed) return;
        m.rotation.y = (Math.random() - 0.5) * 0.4;
        root.add(m);
        this.vfx.registerPopIn(root);
        this.modelsLoadedCount++;
      })
      .catch(() => {});
    this.cashStacks.push({ root, amount, isVip, bobPhase: Math.random() * 6 });
  }

  private spawnCelebrationBurst(origin: THREE.Vector3, primaryHex: string, count = 16): void {
    const palette = [primaryHex, '#facc15', '#4ade80', '#38bdf8', '#fb923c'];
    this.vfx.spawnBurst(origin.x, origin.y + 0.65, origin.z, palette, count, 3.2, 4.4);
    this.vfx.spawnShockwave(origin.x, origin.z, primaryHex, 3.0);
  }

  private spawnRupeeArcBurst(origin: THREE.Vector3, count = 6): void {
    this.vfx.spawnArcStream(
      new THREE.Vector3(origin.x, origin.y + 0.35, origin.z),
      this.playerRoot.position,
      '#facc15',
      count,
      this.playerRoot,
      1.65,
      0.38,
      true,
    );
    this.vfx.spawnShockwave(origin.x, origin.z, '#4ade80', 2.4);
  }

  private rebuildCarryVisuals(): void {
    while (this.carryAnchor.children.length > 0) {
      this.carryAnchor.remove(this.carryAnchor.children[0]);
    }
    this.carryPopScale = 1.38;
    const stage = getZoneById(this.economy.activeZoneId).stageNumber;
    const url =
      stage === 1
        ? './assets/models/zones/tapri/clay_kulhad_stack.glb'
        : stage === 3
          ? './assets/models/zones/surat/silk_rolls.glb'
          : './assets/models/props/cash_stack_inr.glb';
    for (let i = 0; i < this.carriedChai; i++) {
      const cupHolder = new THREE.Group();
      cupHolder.position.y = i * 0.19;
      this.carryAnchor.add(cupHolder);
      loadNormalizedGlb(url, 0.27)
        .then((m) => {
          if (this.destroyed) return;
          cupHolder.add(m);
        })
        .catch(() => {});
    }
  }

  private applyPadUnlockEffect(def: PadDefinition, silent: boolean): void {
    const zone = getZoneById(this.economy.activeZoneId);
    if (def.type === 'boiler') {
      this.boilerLevel++;
      if (!silent) this.audio.playSfx('sfx_pad_unlock_pop', 0.75);
    } else if (def.type === 'seating') {
      this.maxQueue = 6;
      if (zone.stageNumber === 1) {
        loadNormalizedGlb('./assets/models/zones/tapri/plastic_stool.glb', 0.72).then((m) => {
          if (this.destroyed) return;
          m.position.set(-4.7, 0, 2.2);
          this.zoneGroup.add(m);
          if (!silent) this.vfx.registerPopIn(m);
        });
      } else if (zone.stageNumber === 2) {
        const cooler = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.8, 0.75),
          new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.3, roughness: 0.2 }),
        );
        cooler.position.set(-4.8, 0.9, 2.2);
        this.zoneGroup.add(cooler);
        if (!silent) this.vfx.registerPopIn(cooler);
      }
      if (!silent) this.audio.playSfx('sfx_pad_unlock_pop', 0.75);
    } else if (def.type === 'chai_master') {
      this.hasChaiMaster = true;
      if (!silent) this.economy.staffHired++;
      const staffUrl =
        zone.stageNumber >= 3
          ? './assets/models/characters/staff_manager.glb'
          : './assets/models/characters/staff_chai_master.glb';
      this.spawnStaffGlb(staffUrl, -1.2, -1.6, 0, !silent);
      if (!silent) this.audio.playSfx('sfx_hire_staff', 0.8);
    } else if (def.type === 'cashier') {
      this.hasCashier = true;
      if (!silent) this.economy.staffHired++;
      this.spawnStaffGlb('./assets/models/characters/staff_cashier.glb', 3.7, -0.6, -0.4, !silent);
      if (!silent) this.audio.playSfx('sfx_hire_staff', 0.8);
    } else if (def.type === 'rider') {
      this.hasDeliveryRider = true;
      if (!silent) this.economy.staffHired++;
      this.spawnStaffGlb('./assets/models/characters/staff_delivery_rider.glb', 5.3, 4.7, -0.6, !silent);
      if (!silent) this.audio.playSfx('sfx_hire_staff', 0.8);
    } else if (def.type === 'next_zone' && zone.nextZoneId) {
      if (!this.economy.unlockedZones.includes(zone.nextZoneId)) {
        this.economy.unlockedZones.push(zone.nextZoneId);
      }
      if (!silent) {
        this.audio.playSfx('sfx_zone_unlock_fanfare', 0.85);
        this.economy.activeZoneId = zone.nextZoneId;
        this.economy.passivePerSec = recalculatePassivePerSec(this.economy.purchasedPads);
        this.loadZone(zone.nextZoneId);
        return;
      }
    } else if (def.type === 'ipo_bell' && !silent) {
      this.vfx.spawnUnlockBeam(def.x, def.z, '#facc15');
      this.spawnCelebrationBurst(new THREE.Vector3(def.x, 0.5, def.z), '#facc15', 22);
      this.onOpenIpoModal();
    }

    this.economy.passivePerSec = recalculatePassivePerSec(this.economy.purchasedPads);
    if (!silent) {
      this.vfx.spawnUnlockBeam(def.x, def.z, '#fde047');
      this.spawnCelebrationBurst(new THREE.Vector3(def.x, 0.2, def.z), '#4ade80', 16);
    }
  }

  private spawnStaffGlb(url: string, x: number, z: number, yaw: number, popIn = false): void {
    const holder = new THREE.Group();
    holder.position.set(x, 0, z);
    holder.rotation.y = yaw;
    this.addContactShadow(holder, 0.55);
    this.zoneGroup.add(holder);
    const mode: 'serve' | 'idle' = url.includes('chai_master') || url.includes('cashier') ? 'serve' : 'idle';
    const entry = { root: holder, animator: null as GlbAnimator | null, basePos: new THREE.Vector3(x, 0, z), phase: Math.random() * 6, mode };
    this.staffRoots.push(entry);
    loadNormalizedGlb(url, 1.7)
      .then((m) => {
        if (this.destroyed) return;
        holder.add(m);
        const clip = mode === 'serve' ? 'Serve' : 'Idle';
        entry.animator = createGlbAnimator(m, clip);
        if (popIn) this.vfx.registerPopIn(holder);
        this.modelsLoadedCount++;
      })
      .catch(() => {});
  }

  private spawnFloater(worldPos: THREE.Vector3, text: string, color: string): void {
    const el = document.createElement('div');
    el.className = 'world-floater';
    el.textContent = text;
    el.style.color = color;
    this.labelsEl.appendChild(el);
    const staggerX = (Math.random() - 0.5) * 0.45;
    this.floaters.push({ pos: worldPos.clone().add(new THREE.Vector3(staggerX, 2.45, 0)), el, life: 1.15 });
  }

  private addContactShadow(parent: THREE.Group, radius: number): void {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 18),
      new THREE.MeshBasicMaterial({ color: '#1a120b', transparent: true, opacity: 0.34, depthWrite: false }),
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.02;
    parent.add(disc);
  }

  private createRoadTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#383d46';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 60, 88, 8);
    ctx.fillRect(156, 60, 88, 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 4, 256, 6);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(16, 1);
    return tex;
  }

  private bindEvents(): void {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.phase === 'playing') this.setPhase('paused');
        else if (this.phase === 'paused') this.setPhase('playing');
        return;
      }
      if (this.phase === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.setPhase('playing');
        return;
      }
      if (e.code === 'KeyM') {
        this.audio.toggleBgmMute();
        return;
      }
      this.keysHeld.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => this.keysHeld.delete(e.code);
    const onBlur = () => {
      this.keysHeld.clear();
      this.joystickVec.set(0, 0);
    };
    const onResize = () => {
      const w = this.mountEl.clientWidth || window.innerWidth;
      const h = this.mountEl.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
  }

  private stepSimulation(dt: number): void {
    if (this.economy.boost2xRemaining > 0) this.economy.boost2xRemaining = Math.max(0, this.economy.boost2xRemaining - dt);
    if (this.economy.staffSpeedRemaining > 0) this.economy.staffSpeedRemaining = Math.max(0, this.economy.staffSpeedRemaining - dt);
    if (this.economy.festivalRemaining > 0) {
      this.economy.festivalRemaining = Math.max(0, this.economy.festivalRemaining - dt);
    }
    if (this.economy.passivePerSec > 0) {
      const inc = this.economy.passivePerSec * getGlobalIncomeMultiplier(this.economy) * dt;
      this.economy.rupees += inc;
      this.economy.lifetimeRupees += inc;
    }

    if (this.activeEvent) {
      this.activeEventTimer -= dt;
      if (this.activeEventTimer <= 0) {
        if (this.activeEvent === 'festival_surge') {
          if (this.diwaliRoot) this.diwaliRoot.visible = false;
          const z = getZoneById(this.economy.activeZoneId);
          this.scene.background = new THREE.Color(z.skyColor);
          if (this.scene.fog instanceof THREE.Fog) this.scene.fog.color.set(z.skyColor);
          this.sunLight.color.set(z.stageNumber === 4 ? '#f8fbff' : '#ffe4b5');
          this.audio.playBgm(z.bgmPath);
        } else if (this.activeEvent === 'investor_van' && this.investorVanRoot) {
          this.investorVanRoot.visible = false;
        }
        this.activeEvent = null;
      }
    } else {
      this.riskCooldown -= dt;
      if (this.riskCooldown <= 0) {
        this.riskCooldown = 75 + Math.random() * 45;
        const roll = Math.floor(Math.random() * 3);
        this.triggerRiskEvent(roll === 0 ? 'vip_rush' : roll === 1 ? 'investor_van' : 'festival_surge');
      }
    }

    // 1. Player movement + physical AABB wall/furniture collision + customer cylinder separation
    let ix = this.joystickVec.x;
    let iy = this.joystickVec.y;
    if (ix * ix + iy * iy < 0.01) {
      ix = (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight') ? 1 : 0) -
        (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft') ? 1 : 0);
      iy = (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown') ? 1 : 0) -
        (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp') ? 1 : 0);
    }
    _moveVec.set(ix * 0.78 + iy * 0.62, 0, iy * 0.78 - ix * 0.62);
    if (_moveVec.lengthSq() > 0.001) _moveVec.normalize();

    const moveSpeed = this.sprintActive ? 9.4 : 6.8;
    const damp = 1 - Math.exp(-14 * dt);
    this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, _moveVec.x * moveSpeed, damp);
    this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, _moveVec.z * moveSpeed, damp);

    const candX = this.playerRoot.position.x + this.playerVel.x * dt;
    const candZ = this.playerRoot.position.z + this.playerVel.z * dt;
    const obsSolved = resolveCircleAabbCollision(candX, candZ, PLAYER_RADIUS, this.activeColliders);
    const waitingNpcs = this.customers
      .filter((c) => c.state === 'waiting')
      .map((c) => ({ x: c.root.position.x, z: c.root.position.z }));
    const npcSolved = resolveCustomerOverlap(obsSolved.x, obsSolved.z, PLAYER_RADIUS, waitingNpcs);
    const finalSolved = resolveCircleAabbCollision(npcSolved.x, npcSolved.z, PLAYER_RADIUS, this.activeColliders);

    this.playerRoot.position.x = finalSolved.x;
    this.playerRoot.position.z = finalSolved.z;

    const speed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (this.playerServeAnimTimer > 0) this.playerServeAnimTimer = Math.max(0, this.playerServeAnimTimer - dt);
    this.playerSquashImpact = THREE.MathUtils.lerp(this.playerSquashImpact, 0, 1 - Math.exp(-12 * dt));

    let playerMode: 'idle' | 'walk' | 'serve' = 'idle';
    if (speed > 0.18) {
      playerMode = 'walk';
      const targetYaw = Math.atan2(this.playerVel.x, this.playerVel.z);
      let diff = targetYaw - this.playerVisual.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerVisual.rotation.y += diff * (1 - Math.exp(-14 * dt));
      this.playerDist += speed * dt;
      this.playerAnimator?.play('Walk', 0.12);

      this.stepDustTimer -= dt * (this.sprintActive ? 1.85 : 1.0);
      if (this.stepDustTimer <= 0) {
        this.stepDustTimer = 0.15;
        this.vfx.spawnBurst(
          this.playerRoot.position.x,
          0.12,
          this.playerRoot.position.z,
          this.sprintActive ? ['#38bdf8', '#fde047'] : ['#e6c59c', '#d6b085'],
          2,
          0.9,
          1.1,
          4.0,
          0.34,
        );
      }
    } else if (this.playerServeAnimTimer > 0) {
      playerMode = 'serve';
      this.playerAnimator?.play('Serve', 0.1);
    } else {
      this.stepDustTimer = 0;
      this.playerAnimator?.play('Idle', 0.16);
    }
    this.playerAnimator?.update(dt * (speed > 0.18 ? (this.sprintActive ? 1.48 : 1.18) : 1.0));
    const pPose = computeProceduralPose({
      mode: playerMode,
      timeSec: this.elapsedSec,
      carryCount: this.carriedChai,
      sprint: this.sprintActive,
      serveProgress: 1 - this.playerServeAnimTimer / 0.55,
      impatienceRatio: 1,
    });
    this.playerAnimator?.applyProcedural(pPose, 1);

    const sq = computeSquashScale(this.playerSquashImpact);
    this.playerVisual.scale.set(sq.sx, sq.sy, sq.sz);
    this.playerVisual.position.y = pPose.rootBounceY;
    this.playerVisual.rotation.x = THREE.MathUtils.lerp(this.playerVisual.rotation.x, pPose.rootPitchX, 1 - Math.exp(-12 * dt));

    // Smooth squash-pop + walking bob on carried tray items
    this.carryPopScale = THREE.MathUtils.lerp(this.carryPopScale, 1, 1 - Math.exp(-12 * dt));
    this.carryAnchor.scale.setScalar(this.carryPopScale);
    this.carryAnchor.position.y = 0.96 + (speed > 0.18 ? Math.sin(this.elapsedSec * 14) * 0.045 : 0);

    // 2. Customer spawning & queue-compacted walking
    const activeCount = this.customers.filter((c) => c.state !== 'leaving').length;
    if (activeCount < this.maxQueue) {
      this.spawnTimer -= dt * (this.economy.festivalRemaining > 0 ? 2 : 1);
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 2.4;
        this.spawnCustomer(false);
      }
    }

    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      let cMode: 'idle' | 'walk' | 'celebrate' = 'idle';
      if (c.state === 'walking' || c.state === 'leaving') {
        c.urgentRing.visible = false;
        const slot = QUEUE_SLOTS[Math.min(c.slotIndex, QUEUE_SLOTS.length - 1)];
        const target = c.waypoints[0] ?? (c.state === 'walking' ? new THREE.Vector3(slot.x, 0, slot.z) : new THREE.Vector3(11.6, 0, 8.6));
        const dx = target.x - c.root.position.x;
        const dz = target.z - c.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.25) {
          if (c.waypoints.length > 1) {
            c.waypoints.shift();
          } else if (c.state === 'walking') {
            c.waypoints = [];
            c.state = 'waiting';
            c.visual.rotation.set(0, Math.PI, 0);
            c.visual.position.y = 0;
            c.animator?.play('Idle', 0.16);
          } else {
            this.zoneGroup.remove(c.root);
            c.labelEl.remove();
            this.customers.splice(i, 1);
            continue;
          }
        } else {
          const walkSpd = c.celebrateTimer > 0 ? 3.8 : 3.4;
          c.root.position.x += (dx / dist) * walkSpd * dt;
          c.root.position.z += (dz / dist) * walkSpd * dt;
          const targetYaw = Math.atan2(dx, dz);
          let yDiff = targetYaw - c.visual.rotation.y;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          c.visual.rotation.y += yDiff * (1 - Math.exp(-12 * dt));
          if (c.celebrateTimer > 0) {
            c.celebrateTimer = Math.max(0, c.celebrateTimer - dt);
            cMode = 'celebrate';
            c.animator?.play('Celebrate', 0.14);
          } else {
            cMode = 'walk';
            c.animator?.play('Walk', 0.14);
          }
        }
      } else {
        c.animator?.play('Idle', 0.18);
        c.patience -= dt;
        const pRatio = Math.max(0, c.patience / Math.max(1, c.maxPatience));
        if (c.patience < 11 && c.patience > 0) {
          c.urgentRing.visible = true;
          const pulse = 0.92 + Math.sin(this.elapsedSec * 10) * 0.18;
          c.urgentRing.scale.setScalar(pulse);
        } else {
          c.urgentRing.visible = false;
        }
        if (c.patience <= 0) {
          c.urgentRing.visible = false;
          const vacated = c.slotIndex;
          c.state = 'leaving';
          c.waypoints = [new THREE.Vector3(3.1, 0, 8.6), new THREE.Vector3(11.6, 0, 8.6)];
          c.labelEl.textContent = 'Too slow!';
          c.labelEl.classList.add('angry');
          this.audio.playSfx('sfx_customer_angry', 0.5);
          this.vfx.spawnBurst(c.root.position.x, 0.8, c.root.position.z, ['#ef4444', '#fb923c'], 7, 2.2, 3.2);
          this.compactCustomerQueue(vacated);
        }
        c.animator?.update(dt);
        const cPose = computeProceduralPose({
          mode: cMode,
          timeSec: this.elapsedSec + c.bobPhase,
          carryCount: 0,
          sprint: false,
          serveProgress: 0,
          impatienceRatio: pRatio,
        });
        c.animator?.applyProcedural(cPose, 1);
        c.visual.position.y = cPose.rootBounceY;
        continue;
      }
      c.animator?.update(dt);
      const cPose = computeProceduralPose({
        mode: cMode,
        timeSec: this.elapsedSec + c.bobPhase,
        carryCount: 0,
        sprint: false,
        serveProgress: 0,
        impatienceRatio: 1,
      });
      c.animator?.applyProcedural(cPose, 1);
      c.visual.position.y = cPose.rootBounceY;
    }

    // 3. Brew / craft pickup at production station with thick radial progress halo
    if (this.playerRoot.position.distanceTo(BREW_POS) < 2.2 && this.carriedChai < this.maxCarry) {
      this.brewTimer += dt * (1 + (this.boilerLevel - 1) * 0.6);
      const frac = Math.min(1, this.brewTimer / 0.4);
      if (this.brewProgressMesh) {
        this.brewProgressMesh.visible = true;
        this.brewProgressMesh.scale.setScalar(0.55 + frac * 0.52);
        this.brewProgressMesh.rotation.z = this.elapsedSec * 2.4;
      }
      if (this.brewTimer >= 0.4) {
        this.brewTimer = 0;
        this.carriedChai++;
        this.playerSquashImpact = 0.22;
        this.rebuildCarryVisuals();
        this.vfx.spawnBurst(BREW_POS.x, 0.7, BREW_POS.z, ['#fde047', '#fb923c', '#fff7eb'], 6, 2.2, 3.2);
        this.vfx.spawnShockwave(BREW_POS.x, BREW_POS.z, '#f59e0b', 1.85);
        this.audio.playSfx('sfx_chai_pour', 0.45);
      }
    } else {
      this.brewTimer = 0;
      if (this.brewProgressMesh) this.brewProgressMesh.visible = false;
    }

    // 4. Serve waiting customer
    if (this.playerRoot.position.distanceTo(SERVE_POS) < 2.4 && this.carriedChai > 0) {
      this.serveTimer += dt;
      if (this.serveTimer >= 0.3) {
        this.serveTimer = 0;
        if (this.serveFrontCustomer(true)) {
          this.carriedChai--;
          this.playerSquashImpact = 0.16;
          this.rebuildCarryVisuals();
        }
      }
    }

    // 5. Cash stack pickup with flying rupee coin arc burst
    if (this.cashStacks.length > 0 && this.playerRoot.position.distanceTo(CASH_TRAY_POS) < 2.4) {
      let total = 0;
      let big = false;
      for (const cs of this.cashStacks) {
        total += cs.amount;
        if (cs.isVip) big = true;
        this.zoneGroup.remove(cs.root);
      }
      this.cashStacks = [];
      this.economy.rupees += total;
      this.economy.lifetimeRupees += total;
      this.audio.playSfx(big || total >= 200 ? 'sfx_cash_stack_big' : 'sfx_cash_pickup', 0.72);
      this.spawnRupeeArcBurst(CASH_TRAY_POS, big ? 10 : 6);
      this.spawnFloater(CASH_TRAY_POS, `+${formatINR(total)}`, '#4ade80');
      this.trauma = Math.min(1, this.trauma + (big ? 0.35 : 0.16));
    }

    // 6. Staff automation
    const sMult = this.economy.staffSpeedRemaining > 0 ? 1.5 : 1.0;
    if (this.hasChaiMaster) {
      this.masterTimer += dt * sMult;
      if (this.masterTimer >= 1.75) {
        this.masterTimer = 0;
        this.serveFrontCustomer(false);
      }
    }
    if (this.hasCashier && this.cashStacks.length > 0) {
      this.cashierTimer += dt * sMult;
      if (this.cashierTimer >= 1.35) {
        this.cashierTimer = 0;
        const cs = this.cashStacks.pop()!;
        this.zoneGroup.remove(cs.root);
        this.economy.rupees += cs.amount;
        this.economy.lifetimeRupees += cs.amount;
        this.spawnFloater(CASH_TRAY_POS, `+${formatINR(cs.amount)}`, '#86efac');
      }
    }
    if (this.hasDeliveryRider) {
      this.riderTimer += dt * sMult;
      if (this.riderTimer >= 4.2) {
        this.riderTimer = 0;
        const z = getZoneById(this.economy.activeZoneId);
        const burst = Math.round(z.basePayout * 3.5 * getGlobalIncomeMultiplier(this.economy));
        this.economy.rupees += burst;
        this.economy.lifetimeRupees += burst;
        this.audio.playSfx('sfx_scooter_deliver', 0.45);
        this.spawnFloater(new THREE.Vector3(5.3, 1.8, 4.7), `DELIVERY +${formatINR(burst)}`, '#38bdf8');
      }
    }

    // 7. Glowing Floor Upgrade Pads continuous ₹ drain (persisted cleanly in padProgress)
    this.padTickCooldown = Math.max(0, this.padTickCooldown - dt);
    this.drainCoinTimer = Math.max(0, this.drainCoinTimer - dt);
    for (const pad of this.activePads) {
      if (pad.done) continue;
      // Animate floating beacon arrow & pad glow
      pad.beaconArrow.position.y = 0.72 + Math.sin(this.elapsedSec * 3.6 + pad.def.x) * 0.14;
      pad.beaconArrow.rotation.y += dt * 2.2;
      pad.ringMat.emissiveIntensity = 0.62 + Math.sin(this.elapsedSec * 4.2) * 0.22;

      const dist = Math.hypot(
        this.playerRoot.position.x - pad.def.x,
        this.playerRoot.position.z - pad.def.z,
      );
      if (dist < 1.95) {
        const res = stepPadDrain(this.economy.rupees, pad.def.cost, pad.paid, dt);
        if (res.spent > 0) {
          pad.beaconArrow.rotation.y += dt * 6.5;
          pad.beaconArrow.position.y = 0.85 + Math.sin(this.elapsedSec * 12) * 0.14;
          if (this.drainCoinTimer <= 0) {
            this.drainCoinTimer = 0.085;
            this.vfx.spawnArcStream(
              new THREE.Vector3(this.playerRoot.position.x, 1.25, this.playerRoot.position.z),
              new THREE.Vector3(pad.def.x, 0.22, pad.def.z),
              '#facc15',
              1,
              null,
              1.05,
              0.26,
              true,
            );
          }
          this.economy.rupees = res.newRupees;
          pad.paid = res.newPaid;
          this.economy.padProgress[pad.def.id] = res.newPaid;
          this.updatePadDomLabel(pad.labelEl, pad.def, pad.paid);
          if (this.padTickCooldown <= 0) {
            this.padTickCooldown = 0.14;
            this.audio.playSfx('sfx_pad_drain_tick', 0.4);
          }
          if (res.completed) {
            pad.done = true;
            delete this.economy.padProgress[pad.def.id];
            this.zoneGroup.remove(pad.root);
            pad.labelEl.remove();
            if (!this.economy.purchasedPads.includes(pad.def.id)) {
              this.economy.purchasedPads.push(pad.def.id);
            }
            this.trauma = Math.min(1, this.trauma + 0.35);
            this.spawnFloater(new THREE.Vector3(pad.def.x, 1.5, pad.def.z), `UNLOCKED ${pad.def.label}!`, '#fde047');
            const isZoneGate = pad.def.type === 'next_zone';
            this.applyPadUnlockEffect(pad.def, false);
            this.saveEconomy();
            if (isZoneGate) break;
          }
        }
      }
    }

    // 8. Stage environment, GLB staff workers, vehicle rotors, cash stacks, steam & pooled VFX
    stepZoneAnimations(this.zoneHooks, this.elapsedSec, dt);
    this.vfx.update(dt, this.elapsedSec, this.activeEvent === 'festival_surge');
    this.stepStreetTraffic(dt);
    if (this.garageRotor) {
      this.garageRotor.rotation.y += dt * 11.0;
    }
    for (const sr of this.staffRoots) {
      sr.animator?.update(dt * sMult);
      const sPose = computeProceduralPose({
        mode: sr.mode,
        timeSec: this.elapsedSec * sMult + sr.phase,
        carryCount: 0,
        sprint: false,
        serveProgress: ((this.elapsedSec * sMult + sr.phase) % 1.0),
        impatienceRatio: 1,
      });
      sr.animator?.applyProcedural(sPose, 1);
      sr.root.position.y = Math.abs(Math.sin(this.elapsedSec * 4.2 + sr.phase)) * 0.03;
    }
    for (const cs of this.cashStacks) {
      cs.bobPhase += dt * 3;
      cs.root.rotation.y += dt * 0.55;
      cs.root.position.y += Math.sin(cs.bobPhase) * 0.0008;
    }
    for (const puff of this.steamPuffs) {
      puff.phase = (puff.phase + dt * 0.55) % 1;
      puff.mesh.position.set(
        puff.basePos.x + Math.sin(puff.phase * Math.PI * 2) * 0.14,
        puff.basePos.y + puff.phase * 1.15,
        puff.basePos.z + Math.cos(puff.phase * Math.PI * 2) * 0.08,
      );
      const s = 0.7 + puff.phase * 1.15;
      puff.mesh.scale.setScalar(s);
      (puff.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - puff.phase) * 0.55;
    }
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const bp = this.burstParticles[i];
      bp.life -= dt;
      if (bp.life <= 0) {
        this.zoneGroup.remove(bp.mesh);
        this.burstParticles.splice(i, 1);
        continue;
      }
      if (bp.attractToPlayer) {
        const tgtX = this.playerRoot.position.x;
        const tgtY = 1.05;
        const tgtZ = this.playerRoot.position.z;
        bp.mesh.position.x = THREE.MathUtils.lerp(bp.mesh.position.x, tgtX, 1 - Math.exp(-12 * dt));
        bp.mesh.position.y = THREE.MathUtils.lerp(bp.mesh.position.y, tgtY, 1 - Math.exp(-10 * dt));
        bp.mesh.position.z = THREE.MathUtils.lerp(bp.mesh.position.z, tgtZ, 1 - Math.exp(-12 * dt));
      } else {
        bp.vel.y -= 9.5 * dt;
        bp.mesh.position.addScaledVector(bp.vel, dt);
        if (bp.mesh.position.y < 0.08) {
          bp.mesh.position.y = 0.08;
          bp.vel.y *= -0.35;
        }
      }
      bp.mesh.rotation.x += bp.rotSpeed * dt;
      bp.mesh.rotation.y += bp.rotSpeed * dt;
      const scale = Math.max(0.05, bp.life / bp.maxLife);
      bp.mesh.scale.setScalar(scale);
    }
  }

  private buildStreetTraffic(): void {
    // Warm-cache cash bundle GLB so first customer serve pops cash immediately
    loadNormalizedGlb('./assets/models/props/cash_stack_inr.glb', 0.52).catch(() => {});
    const specs = [
      { url: './assets/models/vehicles/garage_02_auto_rickshaw.glb', h: 1.75, x: -7.5, z: 9.0, dir: 1, speed: 4.2, phase: 0 },
      { url: './assets/models/zones/kirana/delivery_scooter.glb', h: 1.35, x: 7.5, z: 10.15, dir: -1, speed: 5.1, phase: 1.7 },
    ];
    for (const sp of specs) {
      const holder = new THREE.Group();
      holder.position.set(sp.x, 0.02, sp.z);
      holder.rotation.y = sp.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(holder);
      this.trafficVehicles.push({ root: holder, dir: sp.dir, speed: sp.speed, phase: sp.phase });
      loadNormalizedGlb(sp.url, sp.h)
        .then((m) => {
          if (this.destroyed) return;
          holder.add(m);
        })
        .catch(() => {});
    }
  }

  private stepStreetTraffic(dt: number): void {
    for (const tv of this.trafficVehicles) {
      tv.root.position.x += tv.dir * tv.speed * dt;
      tv.root.position.y = 0.02 + Math.abs(Math.sin(this.elapsedSec * 14 + tv.phase)) * 0.028;
      if (tv.dir > 0 && tv.root.position.x > 18) tv.root.position.x = -18;
      else if (tv.dir < 0 && tv.root.position.x < -18) tv.root.position.x = 18;
    }
  }

  private serveFrontCustomer(byPlayer: boolean): boolean {
    const waiting = this.customers
      .filter((c) => c.state === 'waiting')
      .sort((a, b) => a.slotIndex - b.slotIndex)[0];
    if (!waiting) return false;
    const vacatedSlot = waiting.slotIndex;
    waiting.state = 'leaving';
    waiting.celebrateTimer = 0.9;
    waiting.urgentRing.visible = false;
    waiting.waypoints = [new THREE.Vector3(3.1, 0, 8.6), new THREE.Vector3(11.6, 0, 8.6)];
    waiting.labelEl.innerHTML = '<span>Shukriya!</span>';
    waiting.labelEl.classList.add('happy');
    this.compactCustomerQueue(vacatedSlot);

    const z = getZoneById(this.economy.activeZoneId);
    const vipMult = waiting.isVip ? 5 : 1;
    const boilerMult = 1 + (this.boilerLevel - 1) * 0.5;
    const payout = Math.round(z.basePayout * vipMult * boilerMult * getGlobalIncomeMultiplier(this.economy));
    const throwFrom = byPlayer ? this.playerRoot.position : new THREE.Vector3(-1.2, 0, -1.6);
    this.vfx.spawnArcStream(
      new THREE.Vector3(throwFrom.x, 1.35, throwFrom.z),
      new THREE.Vector3(waiting.root.position.x, 1.35, waiting.root.position.z),
      '#f59e0b',
      1,
      null,
      1.25,
      0.3,
      false,
    );
    this.vfx.spawnShockwave(waiting.root.position.x, waiting.root.position.z, waiting.isVip ? '#facc15' : '#4ade80', waiting.isVip ? 2.8 : 1.9);
    this.vfx.spawnBurst(
      waiting.root.position.x,
      0.7,
      waiting.root.position.z,
      waiting.isVip ? ['#facc15', '#fb923c', '#fff'] : ['#4ade80', '#fde047'],
      waiting.isVip ? 12 : 6,
    );
    this.spawnCashStack(payout, waiting.isVip);
    this.economy.chaisServed++;
    if (byPlayer) {
      this.playerServeAnimTimer = 0.55;
      this.playerSquashImpact = 0.2;
      this.audio.playSfx('sfx_kulhad_clink', 0.6);
      this.audio.playSfx('sfx_customer_happy', 0.55);
    }
    if (waiting.isVip) this.trauma = Math.min(1, this.trauma + 0.45);
    return true;
  }

  private updateCameraAndLabels(dt: number): void {
    const damp = 1 - Math.exp(-6.5 * dt);
    const vw = this.mountEl.clientWidth || window.innerWidth;
    const vh = Math.max(1, this.mountEl.clientHeight || window.innerHeight);
    const portraitScale = vw / vh < 0.85 ? 1.32 : 1.0;

    const targetFov = this.phase === 'playing' && this.sprintActive ? 42 : 38;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 1 - Math.exp(-8 * dt));
      this.camera.updateProjectionMatrix();
    }

    if (this.phase === 'title') {
      const sway = Math.sin(this.elapsedSec * 0.55) * 0.22;
      _camDesired.set((5.4 + sway) * portraitScale, 4.7 * portraitScale, 8.7 * portraitScale);
      this.camera.position.lerp(_camDesired, damp);
      this.camera.lookAt(-0.3, 2.0, -1.6);
    } else {
      _camTarget.set(this.playerRoot.position.x, 0.85, this.playerRoot.position.z - 1.1);
      _camDesired.set(
        _camTarget.x + 8.6 * portraitScale,
        10.4 * portraitScale,
        _camTarget.z + 9.4 * portraitScale,
      );
      this.camera.position.lerp(_camDesired, damp);
      if (this.trauma > 0.005) {
        const shake = this.trauma * this.trauma * 0.45;
        this.camera.position.x += (Math.random() - 0.5) * shake;
        this.camera.position.y += (Math.random() - 0.5) * shake;
        this.trauma = Math.max(0, this.trauma - dt * 1.9);
      }
      this.camera.lookAt(_camTarget);
    }

    const w = this.mountEl.clientWidth || window.innerWidth;
    const h = this.mountEl.clientHeight || window.innerHeight;
    const showLabels = this.phase === 'playing';
    this.labelsEl.style.display = showLabels ? 'block' : 'none';
    if (!showLabels) return;

    const placeEl = (el: HTMLDivElement, pos: THREE.Vector3, yOffset = 0) => {
      _projVec.set(pos.x, pos.y + yOffset, pos.z).project(this.camera);
      if (_projVec.z < -1 || _projVec.z > 1) {
        el.style.opacity = '0';
        return;
      }
      const sx = (_projVec.x * 0.5 + 0.5) * w;
      const sy = (-_projVec.y * 0.5 + 0.5) * h;
      if (sx < 28 || sx > w - 28 || sy < 78 || sy > h - 84) {
        el.style.opacity = '0';
        return;
      }
      el.style.opacity = '1';
      el.style.transform = `translate3d(${sx.toFixed(0)}px, ${sy.toFixed(0)}px, 0) translate(-50%, -100%)`;
    };

    for (const s of this.stationLabels) placeEl(s.el, s.pos, 0.25);
    for (const p of this.activePads) {
      if (!p.done) {
        const near = this.playerRoot.position.distanceTo(p.root.position) < 3.6;
        p.labelEl.classList.toggle('expanded', near || p.paid > 0);
        placeEl(p.labelEl, p.root.position, 0.55);
      }
    }
    for (const c of this.customers) {
      if (c.slotIndex === 0 || c.state === 'leaving') {
        placeEl(c.labelEl, c.root.position, c.isVip ? 2.45 : 2.1);
      } else {
        c.labelEl.style.opacity = '0';
      }
    }

    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      f.pos.y += dt * 1.4;
      if (f.life <= 0) {
        f.el.remove();
        this.floaters.splice(i, 1);
      } else {
        placeEl(f.el, f.pos, 0);
        f.el.style.opacity = String(Math.min(1, f.life * 1.5));
      }
    }
  }

  private startLoop(): void {
    const afterDraw = (cb: () => void) => {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.destroyed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (this.destroyed) return;
      const now = performance.now();
      const dt = clampDelta((now - this.lastTickMs) / 1000);
      this.lastTickMs = now;
      this.elapsedSec += dt;

      if (this.phase === 'playing') {
        this.stepSimulation(dt);
      } else if (this.phase === 'title') {
        this.playerAnimator?.play('Idle', 0.16);
        this.playerAnimator?.update(dt);
        this.playerAnimator?.applyProcedural(
          computeProceduralPose({ mode: 'idle', timeSec: this.elapsedSec, carryCount: 0, sprint: false, serveProgress: 0, impatienceRatio: 1 }),
          1,
        );
        for (const c of this.customers) {
          c.animator?.play('Idle', 0.16);
          c.animator?.update(dt);
        }
        stepZoneAnimations(this.zoneHooks, this.elapsedSec, dt);
        this.vfx.update(dt, this.elapsedSec, this.activeEvent === 'festival_surge');
        this.stepStreetTraffic(dt);
        if (this.garageRotor) {
          this.garageRotor.rotation.y += dt * 11.0;
        }
        for (const puff of this.steamPuffs) {
          puff.phase = (puff.phase + dt * 0.55) % 1;
          puff.mesh.position.set(
            puff.basePos.x + Math.sin(puff.phase * Math.PI * 2) * 0.14,
            puff.basePos.y + puff.phase * 1.15,
            puff.basePos.z + Math.cos(puff.phase * Math.PI * 2) * 0.08,
          );
          puff.mesh.scale.setScalar(0.7 + puff.phase * 1.15);
          (puff.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - puff.phase) * 0.55;
        }
      }
      this.updateCameraAndLabels(dt);
      this.renderer.render(this.scene, this.camera);

      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.14) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
      this.saveAccum += dt;
      if (this.saveAccum >= 5.0 && this.phase === 'playing') {
        this.saveAccum = 0;
        this.saveEconomy();
      }

      if (this.isSoftwareGl) afterDraw(tick);
      else this.frameId = requestAnimationFrame(tick);
    };
    tick();
  }

  private emitHud(): void {
    const zone = getZoneById(this.economy.activeZoneId);
    let eventLabel: string | null = null;
    if (this.activeEvent === 'vip_rush') eventLabel = 'VIP RUSH — 5x CASH!';
    else if (this.activeEvent === 'festival_surge') eventLabel = 'DIWALI SURGE — 2x FOOTFALL!';
    else if (this.activeEvent === 'investor_van') eventLabel = 'INVESTOR VAN CASH DROP!';

    const mult = getGlobalIncomeMultiplier(this.economy);
    const activeEventMult = this.activeEvent === 'vip_rush' ? 5 : 1;
    const staffBonus =
      (this.hasChaiMaster ? zone.basePayout * 0.45 : 0) +
      (this.hasCashier ? zone.basePayout * 0.55 : 0) +
      (this.hasDeliveryRider ? zone.basePayout * 0.85 : 0);
    const incomePerSec = Math.round((this.economy.passivePerSec + staffBonus) * mult * activeEventMult);

    this.onHudUpdate({
      phase: this.phase,
      economy: this.economy,
      zoneName: zone.name,
      stageNumber: zone.stageNumber,
      carryCount: this.carriedChai,
      maxCarry: this.maxCarry,
      carryIcon: zone.carryIcon,
      activeEventLabel: eventLabel,
      activeEventRemaining: this.activeEventTimer,
      pendingIpoEquity: calculatePendingIpoEquity(this.economy.lifetimeRupees),
      incomeMultiplier: mult,
      incomePerSec,
      sprintActive: this.sprintActive,
      modelsLoadedCount: this.modelsLoadedCount,
    });
  }

  private saveEconomy(): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.economy));
    } catch {}
  }

  private loadSavedEconomy(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<EconomyState>;
      this.economy = { ...createInitialEconomy(), ...parsed };
      if (!this.economy.padProgress) this.economy.padProgress = {};
      this.economy.passivePerSec = recalculatePassivePerSec(this.economy.purchasedPads);
    } catch {}
  }
}
