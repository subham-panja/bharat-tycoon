import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AudioEngine } from './audio';
import { loadNormalizedGlb } from './modelLoader';
import {
  EconomyState,
  GamePhase,
  PadDefinition,
  VEHICLES,
  ZoneId,
  calculatePendingIpoEquity,
  createInitialEconomy,
  formatINR,
  getGlobalIncomeMultiplier,
  getPadsForZone,
  getZoneById,
  stepPadDrain,
} from './rules';

export interface HudSnapshot {
  phase: GamePhase;
  economy: EconomyState;
  zoneName: string;
  stageNumber: number;
  carryCount: number;
  maxCarry: number;
  activeEventLabel: string | null;
  activeEventRemaining: number;
  pendingIpoEquity: number;
  incomeMultiplier: number;
  modelsLoadedCount: number;
}

interface CustomerActor {
  root: THREE.Group;
  slotIndex: number;
  state: 'walking' | 'waiting' | 'leaving';
  isVip: boolean;
  patience: number;
  maxPatience: number;
  bobPhase: number;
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
  labelEl: HTMLDivElement;
}

const BREW_POS = new THREE.Vector3(-2.7, 0, -1.5);
const SERVE_POS = new THREE.Vector3(1.5, 0, -1.1);
const CASH_TRAY_POS = new THREE.Vector3(3.5, 0, 0.7);
const QUEUE_SLOTS = [
  new THREE.Vector3(1.5, 0, 1.5),
  new THREE.Vector3(1.5, 0, 3.1),
  new THREE.Vector3(1.5, 0, 4.7),
  new THREE.Vector3(1.5, 0, 6.3),
  new THREE.Vector3(3.1, 0, 6.3),
  new THREE.Vector3(4.7, 0, 6.3),
];

const SAVE_KEY = 'bharat_tycoon_threejs_v1';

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
  private diwaliRoot: THREE.Group | null = null;
  private investorVanRoot: THREE.Group | null = null;

  private customers: CustomerActor[] = [];
  private cashStacks: CashStackItem[] = [];
  private activePads: ActivePad[] = [];
  private staffRoots: THREE.Group[] = [];
  private stationLabels: Array<{ pos: THREE.Vector3; el: HTMLDivElement }> = [];
  private floaters: Array<{ pos: THREE.Vector3; el: HTMLDivElement; life: number }> = [];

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
  private titleOrbitAngle = 0.72;
  private lastTickMs = performance.now();
  private hudEmitAccum = 0;
  private saveAccum = 0;
  private padTickCooldown = 0;
  private modelsLoadedCount = 0;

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
    this.scene.fog = new THREE.Fog('#f7d5a8', 28, 66);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const aspect = (mountEl.clientWidth || window.innerWidth) / (mountEl.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.5, 140);
    this.camera.position.set(13, 14.5, 15);
    this.camera.lookAt(0, 0.8, 0);

    // Warm golden Indian key sun + cool azure sky hemisphere fill
    this.hemiLight = new THREE.HemisphereLight('#fff4df', '#7a6352', 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffe4b5', 1.9);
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

    const rimLight = new THREE.DirectionalLight('#7dd3fc', 0.45);
    rimLight.position.set(-14, 10, -12);
    this.scene.add(rimLight);

    this.scene.add(this.zoneGroup);

    // Player rig
    this.playerRoot.position.set(0, 0, 3.6);
    this.playerVisual.add(this.carryAnchor);
    this.carryAnchor.position.set(0, 0.95, 0.55);
    this.playerRoot.add(this.playerVisual);
    this.addContactShadow(this.playerRoot, 0.65);
    this.scene.add(this.playerRoot);

    this.loadPlayerModel();
    this.buildAmbientIndianStreet();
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
      const drop = Math.max(800, Math.round(getZoneById(this.economy.activeZoneId).basePayout * 22 * getGlobalIncomeMultiplier(this.economy)));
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
    this.spawnFloater(this.playerRoot.position, `${success ? 'DEAL LOCKED!' : 'PARTIAL DEAL'} +${formatINR(reward)}`, success ? '#4ade80' : '#fbbf24');
    if (success) this.trauma = Math.min(1, this.trauma + 0.4);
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
    this.economy.unlockedZones = ['zone_01_chai_tapri'];
    this.economy.activeZoneId = 'zone_01_chai_tapri';
    this.audio.playSfx('sfx_ipo_bell_ring', 0.9);
    this.trauma = 0.7;
    this.loadZone('zone_01_chai_tapri');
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

  private async loadPlayerModel(): Promise<void> {
    try {
      const founder = await loadNormalizedGlb('./assets/models/characters/founder.glb', 1.72);
      this.playerVisual.add(founder);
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
    // Extended warm outer ground plane so terrain never floats in void
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ color: '#cfa67c', roughness: 0.95 }),
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.06;
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    // Asphalt road strip along +Z curb
    const roadTex = this.createRoadTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 6.2),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.92 }),
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.015, 11.2);
    road.receiveShadow = true;
    this.scene.add(road);

    // Surrounding Indian bazaar buildings & neem trees for horizon depth
    const facadeColors = ['#e7c39c', '#d9a474', '#e0b794', '#c59c76'];
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) <= 1) continue;
      const bGroup = new THREE.Group();
      const h = 4.6 + ((Math.abs(i) * 1.7) % 3);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, h, 4.8),
        new THREE.MeshStandardMaterial({ color: facadeColors[Math.abs(i) % facadeColors.length], roughness: 0.85 }),
      );
      body.position.y = h * 0.5;
      const cornice = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 0.4, 5.2),
        new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 }),
      );
      cornice.position.y = h + 0.2;
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.22, 1.3),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#0e7490' : '#ea580c', roughness: 0.65 }),
      );
      awning.position.set(0, 2.3, 2.7);
      awning.rotation.x = 0.24;
      bGroup.add(body, cornice, awning);
      bGroup.position.set(i * 7.8, 0, -13.5);
      this.scene.add(bGroup);
    }

    // Stylized low-poly Neem trees framing left/right street edges
    const treeCoords = [
      [-12.8, -5.5], [-13.2, 4.2], [12.8, -5.2], [13.2, 4.5], [-10.5, -10.5], [10.5, -10.5],
    ];
    for (const [tx, tz] of treeCoords) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.34, 2.2, 7),
        new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.9 }),
      );
      trunk.position.y = 1.1;
      const crown1 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.45, 0),
        new THREE.MeshStandardMaterial({ color: '#2e7d32', roughness: 0.82 }),
      );
      crown1.position.set(0, 2.9, 0);
      const crown2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.05, 0),
        new THREE.MeshStandardMaterial({ color: '#43a047', roughness: 0.8 }),
      );
      crown2.position.set(0.6, 3.6, 0.3);
      tree.add(trunk, crown1, crown2);
      tree.position.set(tx, 0, tz);
      this.scene.add(tree);
    }
  }

  private loadZone(zoneId: ZoneId): void {
    // Cleanup previous zone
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

    this.boilerLevel = 1;
    this.maxQueue = 4;
    this.hasChaiMaster = false;
    this.hasCashier = false;
    this.hasDeliveryRider = false;
    this.diwaliRoot = null;
    this.investorVanRoot = null;

    const zone = getZoneById(zoneId);

    // Sunlit courtyard tile slab
    const tileTex = this.createCourtyardTileTexture(zone.groundColor);
    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(22.5, 0.2, 18.5),
      new THREE.MeshStandardMaterial({ map: tileTex, color: '#ffffff', roughness: 0.86 }),
    );
    courtyard.position.set(0, -0.1, -0.8);
    courtyard.receiveShadow = true;
    this.zoneGroup.add(courtyard);

    // Interactive station pads (Brew / Serve / Cash)
    this.addStationRing(BREW_POS, '#f59e0b', zone.stageNumber === 1 ? 'BREW CHAI' : 'PICKUP');
    this.addStationRing(SERVE_POS, '#22c55e', 'SERVE');
    this.addStationRing(CASH_TRAY_POS, '#eab308', 'CASH');

    // Garage anchor
    this.garageAnchor = new THREE.Group();
    this.garageAnchor.position.set(-7.6, 0, 5.8);
    this.zoneGroup.add(this.garageAnchor);
    this.refreshGarageModel();

    // Load real GLB zone architecture & props
    this.populateZoneGlbs(zoneId);

    // Load glowing floor upgrade pads
    const padDefs = getPadsForZone(zone);
    for (const def of padDefs) {
      if (this.economy.purchasedPads.includes(def.id)) {
        this.applyPadUnlockEffect(def, true);
        continue;
      }
      this.createUpgradePad(def);
    }

    // Reset player near center opening facing stall
    this.playerRoot.position.set(0, 0, 3.6);
    this.playerVisual.rotation.y = Math.PI;

    if (this.phase === 'playing') {
      this.audio.playBgm(zone.bgmPath);
    }
    // Pre-spawn 2 customers right away so gameplay feels alive immediately
    this.spawnCustomer(false);
    this.spawnCustomer(false);
  }

  private populateZoneGlbs(zoneId: ZoneId): void {
    const placements: Array<{ url: string; pos: [number, number, number]; h: number; yaw: number }> = [];
    if (zoneId === 'zone_01_chai_tapri') {
      placements.push(
        { url: './assets/models/zones/tapri/bamboo_canopy.glb', pos: [0, 0, -3.5], h: 4.1, yaw: 0 },
        { url: './assets/models/zones/tapri/brass_samovar_kettle.glb', pos: [-2.7, 0, -2.9], h: 1.35, yaw: 0.3 },
        { url: './assets/models/zones/tapri/clay_kulhad_stack.glb', pos: [-0.6, 0, -2.7], h: 0.92, yaw: 0 },
        { url: './assets/models/zones/tapri/snack_jar.glb', pos: [1.5, 0, -2.7], h: 0.92, yaw: -0.2 },
        { url: './assets/models/zones/tapri/plastic_stool.glb', pos: [-3.7, 0, 0.7], h: 0.72, yaw: 0.2 },
        { url: './assets/models/zones/tapri/plastic_stool.glb', pos: [-2.3, 0, 1.4], h: 0.72, yaw: -0.35 },
      );
    } else if (zoneId === 'zone_02_kirana_store') {
      placements.push(
        { url: './assets/models/zones/kirana/kirana_counter.glb', pos: [0, 0, -2.9], h: 1.45, yaw: 0 },
        { url: './assets/models/zones/kirana/spice_shelf.glb', pos: [-3.4, 0, -4.7], h: 2.75, yaw: 0 },
        { url: './assets/models/zones/kirana/rice_dal_sacks.glb', pos: [3.4, 0, -4.2], h: 1.4, yaw: -0.35 },
        { url: './assets/models/zones/kirana/brass_scale.glb', pos: [0.5, 1.05, -2.8], h: 0.62, yaw: 0 },
        { url: './assets/models/zones/kirana/delivery_scooter.glb', pos: [6.4, 0, 4.1], h: 1.45, yaw: -0.6 },
      );
    } else if (zoneId === 'zone_03_surat_textile') {
      placements.push(
        { url: './assets/models/zones/surat/textile_arch.glb', pos: [0, 0, -5.4], h: 4.8, yaw: 0 },
        { url: './assets/models/zones/surat/jacquard_loom.glb', pos: [-3.3, 0, -2.4], h: 2.05, yaw: 0.2 },
        { url: './assets/models/zones/surat/silk_rolls.glb', pos: [3.3, 0, -2.6], h: 2.2, yaw: -0.3 },
        { url: './assets/models/zones/surat/shipping_crate.glb', pos: [-5.1, 0, 2.2], h: 1.45, yaw: 0.25 },
      );
    } else if (zoneId === 'zone_04_bengaluru_tech') {
      placements.push(
        { url: './assets/models/zones/bengaluru/tech_tower_facade.glb', pos: [0, 0, -6.2], h: 6.2, yaw: 0 },
        { url: './assets/models/zones/bengaluru/server_rack.glb', pos: [-3.7, 0, -2.7], h: 2.4, yaw: 0.25 },
        { url: './assets/models/zones/bengaluru/coffee_kiosk.glb', pos: [3.6, 0, -2.6], h: 2.2, yaw: -0.25 },
        { url: './assets/models/zones/bengaluru/helipad_ring.glb', pos: [7.2, 0.02, 4.8], h: 0.32, yaw: 0 },
      );
    } else {
      placements.push(
        { url: './assets/models/zones/ipo/ipo_rotunda.glb', pos: [0, 0, -6.2], h: 5.6, yaw: 0 },
        { url: './assets/models/zones/ipo/led_ticker.glb', pos: [0, 3.9, -3.8], h: 1.2, yaw: 0 },
        { url: './assets/models/zones/ipo/ipo_bell.glb', pos: [0, 0, -1.7], h: 2.4, yaw: 0 },
        { url: './assets/models/zones/ipo/bull_statue.glb', pos: [-4.6, 0, 2.4], h: 1.85, yaw: 0.6 },
      );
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

    // Preload hidden Diwali kit & Investor Van for risk events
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
    const group = new THREE.Group();
    group.position.set(def.x, 0.02, def.z);
    this.zoneGroup.add(group);

    // Immediate visible emerald rim while GLB loads
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.15, 0.06, 20),
      new THREE.MeshStandardMaterial({
        color: '#22c55e',
        emissive: '#16a34a',
        emissiveIntensity: 0.45,
        roughness: 0.35,
      }),
    );
    ring.position.y = 0.03;
    group.add(ring);

    loadNormalizedGlb('./assets/models/props/floor_upgrade_pad.glb', 0.36)
      .then((m) => {
        if (this.destroyed) return;
        group.add(m);
        this.modelsLoadedCount++;
      })
      .catch(() => {});

    const el = document.createElement('div');
    el.className = 'world-pad-label';
    el.innerHTML = `<strong>${def.label}</strong><span>${formatINR(def.cost)}</span>`;
    this.labelsEl.appendChild(el);

    this.activePads.push({ def, paid: 0, done: false, root: group, labelEl: el });
  }

  private addStationRing(pos: THREE.Vector3, hex: string, title: string): void {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.12, 28),
      new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.03, pos.z);
    this.zoneGroup.add(ring);

    const el = document.createElement('div');
    el.className = 'world-station-tag';
    el.textContent = title;
    this.labelsEl.appendChild(el);
    this.stationLabels.push({ pos: new THREE.Vector3(pos.x, 0.6, pos.z), el });
  }

  private refreshGarageModel(): void {
    while (this.garageAnchor.children.length > 0) {
      this.garageAnchor.remove(this.garageAnchor.children[0]);
    }
    const v = VEHICLES[this.economy.garageTier - 1];
    if (!v) return;
    loadNormalizedGlb(v.glbPath, v.targetHeight)
      .then((m) => {
        if (this.destroyed) return;
        m.rotation.y = 0.55;
        this.garageAnchor.add(m);
        this.modelsLoadedCount++;
      })
      .catch(() => {});
  }

  private spawnCustomer(isVip: boolean): void {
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
    root.position.set(-2 + Math.random() * 8, 0, 10.6);
    this.addContactShadow(root, 0.55);
    this.zoneGroup.add(root);

    const glb = isVip
      ? './assets/models/characters/vip_politician.glb'
      : './assets/models/characters/customer_base.glb';
    loadNormalizedGlb(glb, isVip ? 1.85 : 1.68)
      .then((m) => {
        if (this.destroyed) return;
        root.add(m);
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
      root.add(halo);
    }

    const labelEl = document.createElement('div');
    labelEl.className = isVip ? 'world-order-bubble vip' : 'world-order-bubble';
    labelEl.innerHTML = `<img src="./assets/ui/icons/icon_chai_kulhad.png" alt="" /><span>${isVip ? 'VIP 5x' : 'Chai'}</span>`;
    this.labelsEl.appendChild(labelEl);

    this.customers.push({
      root,
      slotIndex,
      state: 'walking',
      isVip,
      patience: 28,
      maxPatience: 28,
      bobPhase: Math.random() * Math.PI * 2,
      labelEl,
    });
  }

  private spawnCashStack(amount: number, isVip: boolean): void {
    const idx = this.cashStacks.length;
    const root = new THREE.Group();
    root.position.set(
      CASH_TRAY_POS.x + ((idx % 3) - 1) * 0.55,
      0.02 + Math.floor(idx / 3) * 0.16,
      CASH_TRAY_POS.z + ((idx % 2) - 0.5) * 0.35,
    );
    this.zoneGroup.add(root);
    loadNormalizedGlb('./assets/models/props/cash_stack_inr.glb', 0.42)
      .then((m) => {
        if (this.destroyed) return;
        m.rotation.y = (Math.random() - 0.5) * 0.4;
        root.add(m);
        this.modelsLoadedCount++;
      })
      .catch(() => {});
    this.cashStacks.push({ root, amount, isVip, bobPhase: Math.random() * 6 });
  }

  private rebuildCarryVisuals(): void {
    while (this.carryAnchor.children.length > 0) {
      this.carryAnchor.remove(this.carryAnchor.children[0]);
    }
    for (let i = 0; i < this.carriedChai; i++) {
      const cupHolder = new THREE.Group();
      cupHolder.position.y = i * 0.2;
      this.carryAnchor.add(cupHolder);
      loadNormalizedGlb('./assets/models/zones/tapri/clay_kulhad_stack.glb', 0.28)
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
      this.economy.passivePerSec += def.passiveBonus;
      if (!silent) this.audio.playSfx('sfx_pad_unlock_pop', 0.75);
    } else if (def.type === 'seating') {
      this.maxQueue = 6;
      this.economy.passivePerSec += def.passiveBonus;
      loadNormalizedGlb('./assets/models/zones/tapri/plastic_stool.glb', 0.72).then((m) => {
        m.position.set(-4.3, 0, 2.3);
        this.zoneGroup.add(m);
      });
      if (!silent) this.audio.playSfx('sfx_pad_unlock_pop', 0.75);
    } else if (def.type === 'chai_master') {
      this.hasChaiMaster = true;
      this.economy.passivePerSec += def.passiveBonus;
      if (!silent) this.economy.staffHired++;
      this.spawnStaffGlb('./assets/models/characters/staff_chai_master.glb', -1.2, -1.6, 0);
      if (!silent) this.audio.playSfx('sfx_hire_staff', 0.8);
    } else if (def.type === 'cashier') {
      this.hasCashier = true;
      this.economy.passivePerSec += def.passiveBonus;
      if (!silent) this.economy.staffHired++;
      this.spawnStaffGlb('./assets/models/characters/staff_cashier.glb', 3.7, -0.6, -0.4);
      if (!silent) this.audio.playSfx('sfx_hire_staff', 0.8);
    } else if (def.type === 'rider') {
      this.hasDeliveryRider = true;
      this.economy.passivePerSec += def.passiveBonus;
      if (!silent) this.economy.staffHired++;
      this.spawnStaffGlb('./assets/models/characters/staff_delivery_rider.glb', 5.3, 4.7, -0.6);
      if (!silent) this.audio.playSfx('sfx_hire_staff', 0.8);
    } else if (def.type === 'next_zone' && zone.nextZoneId) {
      if (!this.economy.unlockedZones.includes(zone.nextZoneId)) {
        this.economy.unlockedZones.push(zone.nextZoneId);
      }
      if (!silent) {
        this.audio.playSfx('sfx_zone_unlock_fanfare', 0.85);
        this.economy.activeZoneId = zone.nextZoneId;
        this.loadZone(zone.nextZoneId);
      }
    } else if (def.type === 'ipo_bell' && !silent) {
      this.onOpenIpoModal();
    }
  }

  private spawnStaffGlb(url: string, x: number, z: number, yaw: number): void {
    const holder = new THREE.Group();
    holder.position.set(x, 0, z);
    holder.rotation.y = yaw;
    this.addContactShadow(holder, 0.55);
    this.zoneGroup.add(holder);
    this.staffRoots.push(holder);
    loadNormalizedGlb(url, 1.7)
      .then((m) => {
        if (this.destroyed) return;
        holder.add(m);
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
    this.floaters.push({ pos: worldPos.clone().add(new THREE.Vector3(0, 2.0, 0)), el, life: 1.15 });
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

  private createCourtyardTileTexture(baseHex: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(92, 54, 24, 0.16)';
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
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    return tex;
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
    // Timers & passive income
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

    // Active risk event countdown
    if (this.activeEvent) {
      this.activeEventTimer -= dt;
      if (this.activeEventTimer <= 0) {
        if (this.activeEvent === 'festival_surge') {
          if (this.diwaliRoot) this.diwaliRoot.visible = false;
          this.scene.background = new THREE.Color('#f7d5a8');
          if (this.scene.fog instanceof THREE.Fog) this.scene.fog.color.set('#f7d5a8');
          this.sunLight.color.set('#ffe4b5');
          this.audio.playBgm(getZoneById(this.economy.activeZoneId).bgmPath);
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

    // 1. Player movement (Floating Joystick OR WASD/Arrow keys)
    let ix = this.joystickVec.x;
    let iy = this.joystickVec.y;
    if (ix * ix + iy * iy < 0.01) {
      ix = (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight') ? 1 : 0) -
        (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft') ? 1 : 0);
      iy = (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown') ? 1 : 0) -
        (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp') ? 1 : 0);
    }
    // Screen-to-isometric world direction
    _moveVec.set(ix * 0.78 + iy * 0.62, 0, iy * 0.78 - ix * 0.62);
    if (_moveVec.lengthSq() > 0.001) _moveVec.normalize();

    const moveSpeed = 6.8;
    const damp = 1 - Math.exp(-14 * dt);
    this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, _moveVec.x * moveSpeed, damp);
    this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, _moveVec.z * moveSpeed, damp);
    this.playerRoot.position.x = THREE.MathUtils.clamp(this.playerRoot.position.x + this.playerVel.x * dt, -9.8, 9.8);
    this.playerRoot.position.z = THREE.MathUtils.clamp(this.playerRoot.position.z + this.playerVel.z * dt, -7.2, 8.8);

    const speed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (speed > 0.18) {
      const targetYaw = Math.atan2(this.playerVel.x, this.playerVel.z);
      let diff = targetYaw - this.playerVisual.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerVisual.rotation.y += diff * (1 - Math.exp(-14 * dt));
      this.playerDist += speed * dt;
      const bob = Math.abs(Math.sin(this.playerDist * 5.0));
      this.playerVisual.position.y = bob * 0.14;
      this.playerVisual.scale.set(1 + bob * 0.05, 1 - bob * 0.05, 1 + bob * 0.05);
    } else {
      this.playerVisual.position.y = THREE.MathUtils.lerp(this.playerVisual.position.y, 0, damp);
      this.playerVisual.scale.lerp(new THREE.Vector3(1, 1, 1), damp);
    }

    // 2. Customer spawning & queue walking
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
      if (c.state === 'walking' || c.state === 'leaving') {
        const target = c.state === 'walking' ? QUEUE_SLOTS[c.slotIndex] : new THREE.Vector3(11.5, 0, 10.6);
        const dx = target.x - c.root.position.x;
        const dz = target.z - c.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.25) {
          if (c.state === 'walking') {
            c.state = 'waiting';
            c.root.rotation.y = Math.PI;
            c.root.position.y = 0;
          } else {
            this.zoneGroup.remove(c.root);
            c.labelEl.remove();
            this.customers.splice(i, 1);
            continue;
          }
        } else {
          c.root.position.x += (dx / dist) * 3.5 * dt;
          c.root.position.z += (dz / dist) * 3.5 * dt;
          c.root.rotation.y = Math.atan2(dx, dz);
          c.bobPhase += dt * 9;
          c.root.position.y = Math.abs(Math.sin(c.bobPhase)) * 0.09;
        }
      } else {
        c.patience -= dt;
        if (c.patience <= 0) {
          c.state = 'leaving';
          c.labelEl.textContent = 'Too slow!';
          c.labelEl.classList.add('angry');
          this.audio.playSfx('sfx_customer_angry', 0.5);
        }
      }
    }

    // 3. Brew Chai pickup at kettle station
    if (this.playerRoot.position.distanceTo(BREW_POS) < 2.2 && this.carriedChai < this.maxCarry) {
      this.brewTimer += dt * (1 + (this.boilerLevel - 1) * 0.6);
      if (this.brewTimer >= 0.4) {
        this.brewTimer = 0;
        this.carriedChai++;
        this.rebuildCarryVisuals();
        this.audio.playSfx('sfx_chai_pour', 0.45);
      }
    } else {
      this.brewTimer = 0;
    }

    // 4. Serve waiting customer
    if (this.playerRoot.position.distanceTo(SERVE_POS) < 2.4 && this.carriedChai > 0) {
      this.serveTimer += dt;
      if (this.serveTimer >= 0.3) {
        this.serveTimer = 0;
        if (this.serveFrontCustomer(true)) {
          this.carriedChai--;
          this.rebuildCarryVisuals();
        }
      }
    }

    // 5. Cash stack pickup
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

    // 7. Glowing Floor Upgrade Pads continuous ₹ drain
    this.padTickCooldown = Math.max(0, this.padTickCooldown - dt);
    for (const pad of this.activePads) {
      if (pad.done) continue;
      const dist = Math.hypot(
        this.playerRoot.position.x - pad.def.x,
        this.playerRoot.position.z - pad.def.z,
      );
      if (dist < 1.95) {
        const res = stepPadDrain(this.economy.rupees, pad.def.cost, pad.paid, dt);
        if (res.spent > 0) {
          this.economy.rupees = res.newRupees;
          pad.paid = res.newPaid;
          const rem = Math.max(0, pad.def.cost - pad.paid);
          pad.labelEl.innerHTML = `<strong>${pad.def.label}</strong><span>${formatINR(rem)}</span>`;
          if (this.padTickCooldown <= 0) {
            this.padTickCooldown = 0.14;
            this.audio.playSfx('sfx_pad_drain_tick', 0.4);
          }
          if (res.completed) {
            pad.done = true;
            this.zoneGroup.remove(pad.root);
            pad.labelEl.remove();
            this.economy.purchasedPads.push(pad.def.id);
            this.trauma = Math.min(1, this.trauma + 0.35);
            this.spawnFloater(new THREE.Vector3(pad.def.x, 1.5, pad.def.z), `UNLOCKED ${pad.def.label}!`, '#fde047');
            this.applyPadUnlockEffect(pad.def, false);
            this.saveEconomy();
          }
        }
      }
    }

    // 8. Gentle idle bob on staff & cash stacks
    const t = performance.now() * 0.004;
    for (let i = 0; i < this.staffRoots.length; i++) {
      this.staffRoots[i].position.y = Math.abs(Math.sin(t + i)) * 0.06;
    }
    for (const cs of this.cashStacks) {
      cs.bobPhase += dt * 3;
      cs.root.rotation.y += dt * 0.4;
    }
  }

  private serveFrontCustomer(byPlayer: boolean): boolean {
    const waiting = this.customers.find((c) => c.state === 'waiting');
    if (!waiting) return false;
    waiting.state = 'leaving';
    waiting.labelEl.innerHTML = '<span>Shukriya!</span>';
    waiting.labelEl.classList.add('happy');
    const z = getZoneById(this.economy.activeZoneId);
    const vipMult = waiting.isVip ? 5 : 1;
    const boilerMult = 1 + (this.boilerLevel - 1) * 0.5;
    const payout = Math.round(z.basePayout * vipMult * boilerMult * getGlobalIncomeMultiplier(this.economy));
    this.spawnCashStack(payout, waiting.isVip);
    this.economy.chaisServed++;
    if (byPlayer) {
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
    const portraitScale = vw / vh < 0.85 ? 1.38 : 1.0;

    if (this.phase === 'title') {
      this.titleOrbitAngle += dt * 0.22;
      _camDesired.set(
        Math.sin(this.titleOrbitAngle) * 16.5 * portraitScale,
        12.5 * portraitScale,
        Math.cos(this.titleOrbitAngle) * 16.5 * portraitScale,
      );
      this.camera.position.lerp(_camDesired, damp);
      this.camera.lookAt(0, 1.0, -1.5);
    } else {
      _camTarget.set(this.playerRoot.position.x, 0.8, this.playerRoot.position.z - 1.2);
      _camDesired.set(
        _camTarget.x + 10.5 * portraitScale,
        13.5 * portraitScale,
        _camTarget.z + 11.5 * portraitScale,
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

    // Project 3D world labels cleanly onto screen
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
      el.style.opacity = '1';
      el.style.transform = `translate3d(${sx.toFixed(0)}px, ${sy.toFixed(0)}px, 0) translate(-50%, -100%)`;
    };

    for (const s of this.stationLabels) placeEl(s.el, s.pos, 0.25);
    for (const p of this.activePads) {
      if (!p.done) placeEl(p.labelEl, p.root.position, 1.15);
    }
    for (const c of this.customers) placeEl(c.labelEl, c.root.position, c.isVip ? 2.45 : 2.1);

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
      const dt = Math.min((now - this.lastTickMs) / 1000, 0.05);
      this.lastTickMs = now;

      if (this.phase === 'playing') {
        this.stepSimulation(dt);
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

    this.onHudUpdate({
      phase: this.phase,
      economy: this.economy,
      zoneName: zone.name,
      stageNumber: zone.stageNumber,
      carryCount: this.carriedChai,
      maxCarry: this.maxCarry,
      activeEventLabel: eventLabel,
      activeEventRemaining: this.activeEventTimer,
      pendingIpoEquity: calculatePendingIpoEquity(this.economy.lifetimeRupees),
      incomeMultiplier: getGlobalIncomeMultiplier(this.economy),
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
    } catch {}
  }
}
