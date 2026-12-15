import {
  LOGIN_REWARDS,
  VEHICLES,
  ZONES,
  evaluateDealSlider,
  formatINR,
} from '../game/rules';
import type { BharatTycoonWorld, HudSnapshot } from '../game/world';

type ActiveModal = 'none' | 'zones' | 'garage' | 'calendar' | 'deal' | 'ipo';

export class GameHudController {
  private root: HTMLElement;
  private world: BharatTycoonWorld;
  private modal: ActiveModal = 'none';
  private dealOffer = 2000;
  private dealCursor = 0.5;
  private dealDir = 1;
  private dealTimer = 10;
  private dealRaf = 0;

  // Live HUD refs (mutated directly without re-rendering full DOM at 10Hz)
  private titleEl!: HTMLElement;
  private playHudEl!: HTMLElement;
  private pauseEl!: HTMLElement;
  private modalEl!: HTMLElement;
  private rupeesVal!: HTMLElement;
  private gemsVal!: HTMLElement;
  private equityVal!: HTMLElement;
  private carryVal!: HTMLElement;
  private stageVal!: HTMLElement;
  private eventBanner!: HTMLElement;
  private muteBtn!: HTMLButtonElement;

  // Floating joystick
  private joyZone!: HTMLElement;
  private joyBase!: HTMLElement;
  private joyKnob!: HTMLElement;
  private joyPointerId: number | null = null;
  private joyOrigin = { x: 0, y: 0 };

  constructor(root: HTMLElement, world: BharatTycoonWorld) {
    this.root = root;
    this.world = world;
    this.buildDom();
    this.bindJoystick();
  }

  public openDealModal(offer: number): void {
    this.dealOffer = offer;
    this.dealCursor = 0.1;
    this.dealDir = 1;
    this.dealTimer = 10;
    this.modal = 'deal';
    this.renderModal();
    this.startDealLoop();
  }

  public openIpoModal(): void {
    this.modal = 'ipo';
    this.renderModal();
  }

  public update(snap: HudSnapshot): void {
    this.titleEl.hidden = snap.phase !== 'title';
    this.playHudEl.hidden = snap.phase === 'title';
    this.pauseEl.hidden = snap.phase !== 'paused';

    this.rupeesVal.textContent = formatINR(snap.economy.rupees);
    this.gemsVal.textContent = String(Math.round(snap.economy.gems));
    this.equityVal.textContent = `${Math.round(snap.economy.founderEquityPct)}%`;
    this.carryVal.textContent = `${snap.carryCount}/${snap.maxCarry}`;
    this.stageVal.textContent = `Stage ${snap.stageNumber} · ${snap.zoneName}`;

    if (snap.activeEventLabel) {
      this.eventBanner.hidden = false;
      this.eventBanner.textContent = `${snap.activeEventLabel} (${Math.ceil(snap.activeEventRemaining)}s)`;
    } else {
      this.eventBanner.hidden = true;
    }

    this.muteBtn.textContent = this.world.audio.bgmMuted ? '🔇' : '🔊';
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- 1. TITLE / HOME MENU OVERLAY -->
      <section class="overlay-title" id="screen-title" aria-label="Home Menu">
        <div class="title-card">
          <div class="title-emblem">
            <img src="./assets/ui/icons/icon_brass_kettle.png" alt="Bharat Tycoon Kettle" class="emblem-icon" />
            <div>
              <h1>BHARAT TYCOON</h1>
              <p class="subtitle">CHAI TO IPO</p>
            </div>
          </div>
          <p class="tagline">Start with ₹500 and a roadside chai tapri. Serve customers, hire staff, expand across India, and ring the Dalal Street IPO bell.</p>
          <div class="title-actions">
            <button type="button" class="btn-primary" id="btn-play" data-start="true">PLAY NOW</button>
          </div>
          <div class="title-hint">Drag anywhere for Joystick · WASD / Arrows to Move · Esc / P to Pause</div>
        </div>
      </section>

      <!-- 2. ACTIVE GAMEPLAY HUD -->
      <div class="hud-layer" id="hud-playing" hidden>
        <div class="joystick-capture" id="joystick-capture" aria-hidden="true">
          <div class="joy-base" id="joy-base" hidden>
            <div class="joy-knob" id="joy-knob"></div>
          </div>
        </div>

        <div class="hud-top">
          <div class="currency-cluster" aria-label="Player Currencies">
            <div class="stat-chip rupee" title="Rupees">
              <img src="./assets/ui/icons/icon_rupee_coin.png" alt="" />
              <span id="val-rupees" class="tabular">₹500</span>
            </div>
            <div class="stat-chip gem" title="Gems">
              <img src="./assets/ui/icons/icon_gem.png" alt="" />
              <span id="val-gems" class="tabular">25</span>
            </div>
            <div class="stat-chip equity" title="Founder Equity">
              <img src="./assets/ui/icons/icon_founder_equity.png" alt="" />
              <span id="val-equity" class="tabular">0%</span>
            </div>
            <div class="stat-chip carry" title="Carrying Chai Cups">
              <img src="./assets/ui/icons/icon_chai_kulhad.png" alt="" />
              <span id="val-carry" class="tabular">0/6</span>
            </div>
          </div>

          <div class="top-right-cluster">
            <div class="stage-tag" id="val-stage">Stage 1 · Roadside Chai Tapri</div>
            <button type="button" class="icon-btn" id="btn-mute" aria-label="Toggle Audio" tabindex="-1">🔊</button>
            <button type="button" class="icon-btn" id="btn-pause" aria-label="Pause Game" tabindex="-1">❚❚</button>
          </div>
        </div>

        <div class="event-banner" id="event-banner" hidden>VIP RUSH — 5x CASH!</div>

        <div class="hud-bottom-dock" role="toolbar" aria-label="Tycoon Actions">
          <button type="button" class="dock-btn" id="btn-zones">
            <img src="./assets/ui/icons/icon_zones_map.png" alt="" />
            <span>Zones</span>
          </button>
          <button type="button" class="dock-btn" id="btn-garage">
            <img src="./assets/ui/icons/icon_garage_auto.png" alt="" />
            <span>Garage</span>
          </button>
          <button type="button" class="dock-btn" id="btn-calendar">
            <img src="./assets/ui/icons/icon_calendar_7day.png" alt="" />
            <span>7-Day</span>
          </button>
          <button type="button" class="dock-btn boost" id="btn-boost">
            <img src="./assets/ui/icons/icon_2x_boost.png" alt="" />
            <span>2x Cash</span>
          </button>
          <button type="button" class="dock-btn" id="btn-deal">
            <img src="./assets/ui/icons/icon_vip_crown.png" alt="" />
            <span>Pitch Deal</span>
          </button>
          <button type="button" class="dock-btn ipo" id="btn-ipo">
            <img src="./assets/ui/icons/icon_ipo_bell.png" alt="" />
            <span>IPO</span>
          </button>
        </div>
      </div>

      <!-- 3. PAUSE MENU MODAL -->
      <section class="modal-backdrop" id="screen-pause" hidden aria-label="Pause Menu">
        <div class="modal-card">
          <h2>GAME PAUSED</h2>
          <p class="modal-sub">Your Chai Tapri empire waits for you.</p>
          <div class="modal-stack">
            <button type="button" class="btn-primary" id="btn-resume">Resume Game</button>
            <button type="button" class="btn-secondary" id="btn-toggle-bgm">Toggle Music (BGM)</button>
            <button type="button" class="btn-secondary" id="btn-toggle-sfx">Toggle Sound FX</button>
            <button type="button" class="btn-secondary" id="btn-restart">Restart Run</button>
            <button type="button" class="btn-ghost" id="btn-home">Home Menu</button>
          </div>
        </div>
      </section>

      <!-- 4. FEATURE MODAL CONTAINER (Zones, Garage, 7-Day, Deal, IPO) -->
      <section class="modal-backdrop" id="feature-modal" hidden></section>
    `;

    this.titleEl = this.root.querySelector('#screen-title')!;
    this.playHudEl = this.root.querySelector('#hud-playing')!;
    this.pauseEl = this.root.querySelector('#screen-pause')!;
    this.modalEl = this.root.querySelector('#feature-modal')!;
    this.rupeesVal = this.root.querySelector('#val-rupees')!;
    this.gemsVal = this.root.querySelector('#val-gems')!;
    this.equityVal = this.root.querySelector('#val-equity')!;
    this.carryVal = this.root.querySelector('#val-carry')!;
    this.stageVal = this.root.querySelector('#val-stage')!;
    this.eventBanner = this.root.querySelector('#event-banner')!;
    this.muteBtn = this.root.querySelector('#btn-mute')!;
    this.joyZone = this.root.querySelector('#joystick-capture')!;
    this.joyBase = this.root.querySelector('#joy-base')!;
    this.joyKnob = this.root.querySelector('#joy-knob')!;

    this.root.querySelector('#btn-play')!.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.world.setPhase('playing');
      this.world.audio.playSfx('sfx_ui_tap', 0.6);
    });
    this.root.querySelector('#btn-pause')!.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.world.audio.playSfx('sfx_ui_tap', 0.55);
      this.world.setPhase('paused');
    });
    this.muteBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.world.audio.toggleBgmMute();
      this.muteBtn.textContent = this.world.audio.bgmMuted ? '🔇' : '🔊';
    });
    this.root.querySelector('#btn-resume')!.addEventListener('click', () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.55);
      this.world.setPhase('playing');
    });
    this.root.querySelector('#btn-toggle-bgm')!.addEventListener('click', () => {
      this.world.audio.toggleBgmMute();
    });
    this.root.querySelector('#btn-toggle-sfx')!.addEventListener('click', () => {
      this.world.audio.toggleSfxMute();
    });
    this.root.querySelector('#btn-restart')!.addEventListener('click', () => {
      this.world.resetRun();
    });
    this.root.querySelector('#btn-home')!.addEventListener('click', () => {
      this.modal = 'none';
      this.modalEl.hidden = true;
      this.world.setPhase('title');
    });

    this.root.querySelector('#btn-zones')!.addEventListener('click', () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'zones';
      this.renderModal();
    });
    this.root.querySelector('#btn-garage')!.addEventListener('click', () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'garage';
      this.renderModal();
    });
    this.root.querySelector('#btn-calendar')!.addEventListener('click', () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'calendar';
      this.renderModal();
    });
    this.root.querySelector('#btn-boost')!.addEventListener('click', () => {
      this.world.activate2xBoost();
    });
    this.root.querySelector('#btn-deal')!.addEventListener('click', () => {
      this.world.triggerRiskEvent('deal_negotiation');
    });
    this.root.querySelector('#btn-ipo')!.addEventListener('click', () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'ipo';
      this.renderModal();
    });
  }

  private bindJoystick(): void {
    const maxR = 54;
    this.joyZone.addEventListener('pointerdown', (e) => {
      if (this.world.phase !== 'playing' || this.modal !== 'none') return;
      this.joyPointerId = e.pointerId;
      this.joyZone.setPointerCapture(e.pointerId);
      this.joyOrigin = { x: e.clientX, y: e.clientY };
      this.joyBase.hidden = false;
      this.joyBase.style.left = `${e.clientX}px`;
      this.joyBase.style.top = `${e.clientY}px`;
      this.joyKnob.style.transform = 'translate(-50%, -50%)';
    });
    this.joyZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      const dx = e.clientX - this.joyOrigin.x;
      const dy = e.clientY - this.joyOrigin.y;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxR);
      const nx = dist > 4 ? (dx / dist) * (clamped / maxR) : 0;
      const ny = dist > 4 ? (dy / dist) * (clamped / maxR) : 0;
      this.joyKnob.style.transform = `translate(calc(-50% + ${(nx * maxR).toFixed(1)}px), calc(-50% + ${(ny * maxR).toFixed(1)}px))`;
      this.world.setJoystickVector(nx, ny);
    });
    const endJoy = (e: PointerEvent) => {
      if (e.pointerId !== this.joyPointerId) return;
      this.joyPointerId = null;
      this.joyBase.hidden = true;
      this.world.setJoystickVector(0, 0);
    };
    this.joyZone.addEventListener('pointerup', endJoy);
    this.joyZone.addEventListener('pointercancel', endJoy);
  }

  private closeModal(): void {
    cancelAnimationFrame(this.dealRaf);
    this.modal = 'none';
    this.modalEl.hidden = true;
  }

  private renderModal(): void {
    if (this.modal === 'none') {
      this.modalEl.hidden = true;
      return;
    }
    this.modalEl.hidden = false;
    const eco = this.world.economy;

    if (this.modal === 'zones') {
      const items = ZONES.map((z) => {
        const unlocked = eco.unlockedZones.includes(z.id);
        const active = eco.activeZoneId === z.id;
        return `
          <div class="list-row ${active ? 'active' : ''}">
            <div>
              <strong>Stage ${z.stageNumber}: ${z.name}</strong>
              <small>Base payout ${formatINR(z.basePayout)} · ${z.itemLabel}</small>
            </div>
            <button type="button" class="btn-mini" data-zone="${z.id}" ${active ? 'disabled' : ''}>
              ${active ? 'Active' : unlocked ? 'Travel' : `Unlock ${formatINR(z.unlockCost)}`}
            </button>
          </div>
        `;
      }).join('');
      this.modalEl.innerHTML = `
        <div class="modal-card wide">
          <div class="modal-header">
            <h2>INDIAN BUSINESS ZONES</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <div class="modal-list">${items}</div>
        </div>
      `;
      this.modalEl.querySelectorAll<HTMLButtonElement>('[data-zone]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.world.switchZone(btn.dataset.zone as typeof eco.activeZoneId)) {
            this.closeModal();
          }
        });
      });
    } else if (this.modal === 'garage') {
      const rows = VEHICLES.map((v) => {
        const owned = eco.garageTier >= v.tier;
        const isNext = eco.garageTier + 1 === v.tier;
        return `
          <div class="list-row ${owned ? 'active' : ''}">
            <div>
              <strong>Tier ${v.tier}: ${v.name}</strong>
              <small>+${Math.round(v.prestigeBonus * 100)}% Permanent Prestige Income</small>
            </div>
            <button type="button" class="btn-mini" data-buy-veh="${v.tier}" ${!isNext ? 'disabled' : ''}>
              ${owned ? 'Parked' : isNext ? `Buy ${formatINR(v.cost)}` : 'Locked'}
            </button>
          </div>
        `;
      }).join('');
      this.modalEl.innerHTML = `
        <div class="modal-card wide">
          <div class="modal-header">
            <h2>LIFESTYLE & STATUS GARAGE</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <div class="modal-list">${rows}</div>
        </div>
      `;
      this.modalEl.querySelectorAll<HTMLButtonElement>('[data-buy-veh]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.world.buyNextGarageVehicle()) this.renderModal();
        });
      });
    } else if (this.modal === 'calendar') {
      const cards = LOGIN_REWARDS.map((r) => {
        const claimed = eco.claimedLoginDays.includes(r.day);
        return `
          <button type="button" class="day-tile ${claimed ? 'claimed' : ''}" data-day="${r.day}" ${claimed ? 'disabled' : ''}>
            <span class="day-kicker">DAY ${r.day}</span>
            <strong>${r.label}</strong>
            <small>${claimed ? 'Claimed' : 'Tap to Claim'}</small>
          </button>
        `;
      }).join('');
      this.modalEl.innerHTML = `
        <div class="modal-card wide">
          <div class="modal-header">
            <h2>7-DAY LOGIN REWARDS</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <div class="day-grid">${cards}</div>
        </div>
      `;
      this.modalEl.querySelectorAll<HTMLButtonElement>('[data-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const day = Number(btn.dataset.day);
          const reward = LOGIN_REWARDS.find((r) => r.day === day);
          if (reward && this.world.claimLoginDay(reward.day, reward.rupees, reward.gems)) {
            this.renderModal();
          }
        });
      });
    } else if (this.modal === 'deal') {
      this.modalEl.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <h2>SHARK DEAL NEGOTIATION</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <p class="modal-sub">Stop the needle in the emerald Sweet Spot for <strong>3x ${formatINR(this.dealOffer)}</strong>!</p>
          <div class="deal-track">
            <div class="deal-sweet"></div>
            <div class="deal-needle" id="deal-needle"></div>
          </div>
          <p class="deal-timer" id="deal-timer">10.0s</p>
          <button type="button" class="btn-primary" id="btn-lock-deal">LOCK DEAL!</button>
        </div>
      `;
      this.modalEl.querySelector('#btn-lock-deal')!.addEventListener('click', () => {
        const res = evaluateDealSlider(this.dealCursor);
        this.world.resolveDealResult(this.dealOffer, res.success, res.multiplier);
        this.closeModal();
      });
    } else if (this.modal === 'ipo') {
      const pending = Math.max(0, Math.floor(Math.sqrt(eco.lifetimeRupees / 25000) * 5));
      const eligible = eco.lifetimeRupees >= 50000;
      this.modalEl.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <h2>DALAL STREET IPO</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <p class="modal-sub">Ring the Bombay Stock Exchange bell to reset zones and gain permanent Founder Equity multipliers (+15% income per 1% Equity).</p>
          <div class="ipo-highlight">
            <img src="./assets/ui/icons/icon_ipo_bell.png" alt="" />
            <div>
              <strong>+${eligible ? pending : 0}% Founder Equity</strong>
              <small>Lifetime Earnings: ${formatINR(eco.lifetimeRupees)} (Min ₹50K)</small>
            </div>
          </div>
          <button type="button" class="btn-primary" id="btn-ring-ipo" ${eligible ? '' : 'disabled'}>RING IPO BELL</button>
        </div>
      `;
      this.modalEl.querySelector('#btn-ring-ipo')!.addEventListener('click', () => {
        if (this.world.executeIpoPrestige()) this.closeModal();
      });
    }

    this.modalEl.querySelector('#modal-close')?.addEventListener('click', () => this.closeModal());
  }

  private startDealLoop(): void {
    cancelAnimationFrame(this.dealRaf);
    let last = performance.now();
    const step = () => {
      if (this.modal !== 'deal') return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      this.dealTimer -= dt;
      this.dealCursor += this.dealDir * 1.45 * dt;
      if (this.dealCursor >= 1) {
        this.dealCursor = 1;
        this.dealDir = -1;
      } else if (this.dealCursor <= 0) {
        this.dealCursor = 0;
        this.dealDir = 1;
      }
      const needle = this.modalEl.querySelector<HTMLElement>('#deal-needle');
      const timerEl = this.modalEl.querySelector<HTMLElement>('#deal-timer');
      if (needle) needle.style.left = `${(this.dealCursor * 100).toFixed(1)}%`;
      if (timerEl) timerEl.textContent = `${Math.max(0, this.dealTimer).toFixed(1)}s`;
      if (this.dealTimer <= 0) {
        this.world.resolveDealResult(this.dealOffer, false, 0.5);
        this.closeModal();
        return;
      }
      this.dealRaf = requestAnimationFrame(step);
    };
    this.dealRaf = requestAnimationFrame(step);
  }
}
