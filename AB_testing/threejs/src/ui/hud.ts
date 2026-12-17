import {
  LOGIN_REWARDS,
  VEHICLES,
  ZONES,
  calculatePendingIpoEquity,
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
  private titleRupeesVal!: HTMLElement;
  private titleGemsVal!: HTMLElement;
  private rupeesVal!: HTMLElement;
  private rateVal!: HTMLElement;
  private gemsVal!: HTMLElement;
  private equityVal!: HTMLElement;
  private carryVal!: HTMLElement;
  private carryImg!: HTMLImageElement;
  private stageVal!: HTMLElement;
  private eventBanner!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private boostBtn!: HTMLButtonElement;
  private sprintBtn!: HTMLButtonElement;

  // Floating joystick
  private joyZone!: HTMLElement;
  private joyMoveCue!: HTMLElement;
  private joyCueDismissed = false;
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
    this.clearJoystick();
    this.dealOffer = offer;
    this.dealCursor = 0.1;
    this.dealDir = 1;
    this.dealTimer = 10;
    this.modal = 'deal';
    this.renderModal();
    this.startDealLoop();
  }

  public openIpoModal(): void {
    this.clearJoystick();
    this.modal = 'ipo';
    this.renderModal();
  }

  public update(snap: HudSnapshot): void {
    this.titleEl.hidden = snap.phase !== 'title';
    this.playHudEl.hidden = snap.phase === 'title';
    this.pauseEl.hidden = snap.phase !== 'paused';
    if (snap.phase !== 'playing' || this.modal !== 'none') {
      this.clearJoystick();
    }

    const inrText = formatINR(snap.economy.rupees);
    const gemsText = String(Math.round(snap.economy.gems));
    this.titleRupeesVal.textContent = inrText;
    this.titleGemsVal.textContent = gemsText;

    this.rupeesVal.textContent = inrText;
    this.rateVal.textContent = `+${formatINR(snap.incomePerSec)}/s`;
    this.gemsVal.textContent = gemsText;
    this.equityVal.textContent = `${Math.round(snap.economy.founderEquityPct)}%`;
    this.carryVal.textContent = `${snap.carryCount}/${snap.maxCarry}`;
    if (this.carryImg.getAttribute('src') !== snap.carryIcon) {
      this.carryImg.src = snap.carryIcon;
    }
    this.stageVal.textContent = `Stage ${snap.stageNumber}: ${snap.zoneName}`;

    if (snap.economy.boost2xRemaining > 0) {
      const m = Math.floor(snap.economy.boost2xRemaining / 60);
      const s = Math.floor(snap.economy.boost2xRemaining % 60);
      this.boostBtn.classList.add('active');
      this.boostBtn.querySelector('.boost-sub')!.textContent = `${m}:${s.toString().padStart(2, '0')}`;
    } else {
      this.boostBtn.classList.remove('active');
      this.boostBtn.querySelector('.boost-sub')!.textContent = 'CASH';
    }

    this.sprintBtn.classList.toggle('active', snap.sprintActive);
    this.sprintBtn.textContent = snap.sprintActive ? '⚡ SPRINT ON' : '⚡ SPRINT';

    if (snap.activeEventLabel) {
      this.eventBanner.hidden = false;
      this.eventBanner.textContent = `★ ${snap.activeEventLabel} (${Math.ceil(snap.activeEventRemaining)}s)`;
    } else {
      this.eventBanner.hidden = true;
    }

    this.muteBtn.textContent = this.world.audio.bgmMuted ? '🔇' : '🔊';
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- 1. TITLE / HOME MENU OVERLAY (Concept 01 layout) -->
      <section class="overlay-title" id="screen-title" aria-label="Home Menu">
        <div class="title-top-bar">
          <div class="title-currency-pill">
            <img src="./assets/ui/icons/icon_rupee_coin.png" alt="" />
            <span id="title-val-rupees" class="tabular">₹500</span>
          </div>
          <div class="title-currency-pill">
            <img src="./assets/ui/icons/icon_gem.png" alt="" />
            <span id="title-val-gems" class="tabular">25</span>
          </div>
        </div>

        <div class="title-crest-wrap">
          <div class="title-crest">
            <svg class="crest-arch-svg" viewBox="0 0 360 156" aria-hidden="true">
              <defs>
                <linearGradient id="crestNavy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#223452" />
                  <stop offset="100%" stop-color="#131f34" />
                </linearGradient>
                <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#ffe57f" />
                  <stop offset="50%" stop-color="#f4b400" />
                  <stop offset="100%" stop-color="#d97706" />
                </linearGradient>
              </defs>
              <path
                d="M180,8 C206,28 242,32 276,44 C312,56 322,74 342,84 C322,96 312,116 276,126 C242,136 208,140 180,150 C152,140 118,136 84,126 C48,116 38,96 18,84 C38,74 48,56 84,44 C118,32 154,28 180,8 Z"
                fill="url(#crestNavy)"
                stroke="url(#crestGold)"
                stroke-width="6"
                stroke-linejoin="round"
              />
              <path
                d="M180,18 C203,35 236,39 266,50 C296,60 306,75 324,84 C306,93 296,109 266,118 C236,127 204,130 180,140 C156,130 124,127 94,118 C64,109 54,93 36,84 C54,75 64,60 94,50 C124,39 157,35 180,18 Z"
                fill="none"
                stroke="#facc15"
                stroke-opacity="0.45"
                stroke-width="2"
              />
              <circle cx="180" cy="24" r="3" fill="#fde047" />
              <circle cx="52" cy="84" r="3" fill="#fde047" />
              <circle cx="308" cy="84" r="3" fill="#fde047" />
            </svg>
            <div class="crest-content">
              <h1>BHARAT<br />TYCOON</h1>
              <div class="title-ribbon">CHAI TO IPO</div>
            </div>
          </div>
        </div>

        <div class="title-bottom-area">
          <div class="title-bottom-cta">
            <button type="button" class="btn-play-hero" id="btn-play" data-start="true">PLAY ▶</button>
            <div class="title-hint">Drag Joystick or WASD to Move · Esc / P to Pause</div>
          </div>

          <div class="title-dock" role="toolbar" aria-label="Home Shortcuts">
            <button type="button" class="home-dock-btn" id="title-btn-zones">
              <img src="./assets/ui/icons/icon_zones_map.png" alt="" />
              <span>Zones</span>
            </button>
            <button type="button" class="home-dock-btn" id="title-btn-garage">
              <img src="./assets/ui/icons/icon_garage_auto.png" alt="" />
              <span>Garage</span>
            </button>
            <button type="button" class="home-dock-btn" id="title-btn-calendar">
              <img src="./assets/ui/icons/icon_calendar_7day.png" alt="" />
              <span>Calendar</span>
            </button>
            <button type="button" class="home-dock-btn" id="title-btn-deal">
              <img src="./assets/ui/icons/icon_vip_crown.png" alt="" />
              <span>Pitch Deal</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 2. ACTIVE GAMEPLAY HUD (Concepts 03 & 14 layout) -->
      <div class="hud-layer" id="hud-playing" hidden>
        <div class="joystick-capture" id="joystick-capture" aria-hidden="true">
          <div class="joy-move-cue" id="joy-move-cue">Touch & drag anywhere to move</div>
          <div class="joy-base" id="joy-base" hidden>
            <div class="joy-knob" id="joy-knob"></div>
          </div>
        </div>

        <div class="hud-top-stack">
          <div class="hud-top">
            <div class="currency-cluster" aria-label="Player Currencies">
              <div class="stat-chip rupee" title="Rupees">
                <img src="./assets/ui/icons/icon_rupee_coin.png" alt="" />
                <div class="stat-stack">
                  <span id="val-rupees" class="tabular">₹500</span>
                  <small id="val-rate" class="tabular">+₹0/s</small>
                </div>
              </div>
              <div class="stat-chip gem" title="Gems">
                <img src="./assets/ui/icons/icon_gem.png" alt="" />
                <div class="stat-stack">
                  <span id="val-gems" class="tabular">25</span>
                  <small>Gems</small>
                </div>
              </div>
              <div class="stat-chip equity" title="Founder Equity">
                <img src="./assets/ui/icons/icon_founder_equity.png" alt="" />
                <div class="stat-stack">
                  <span id="val-equity" class="tabular">0%</span>
                  <small>Equity</small>
                </div>
              </div>
              <div class="stat-chip carry" title="Carrying Tray">
                <img id="val-carry-icon" src="./assets/ui/icons/icon_chai_kulhad.png" alt="" />
                <div class="stat-stack">
                  <span id="val-carry" class="tabular">0/6</span>
                  <small>Tray</small>
                </div>
              </div>
            </div>

            <div class="top-right-cluster">
              <button type="button" class="icon-btn" id="btn-mute" aria-label="Toggle Audio" tabindex="-1">🔊</button>
              <button type="button" class="icon-btn" id="btn-pause" aria-label="Pause Game" tabindex="-1">❚❚</button>
            </div>
          </div>

          <div class="stage-ribbon" id="val-stage">Stage 1: Roadside Chai Tapri</div>
          <div class="event-banner" id="event-banner" hidden>★ VIP RUSH — 5x CASH!</div>
        </div>

        <div class="hud-right-rail">
          <button type="button" class="boost-pill" id="btn-boost" aria-label="Activate 2x Cash Boost">
            <img src="./assets/ui/icons/icon_2x_boost.png" alt="" />
            <div>
              <strong>2x</strong>
              <span class="boost-sub">CASH</span>
            </div>
          </button>
          <button type="button" class="sprint-pill" id="btn-sprint" aria-label="Toggle Sprint Speed">
            ⚡ SPRINT
          </button>
        </div>

        <div class="hud-bottom-dock" role="toolbar" aria-label="Tycoon Actions">
          <button type="button" class="dock-btn tile-blue" id="btn-zones">
            <img src="./assets/ui/icons/icon_zones_map.png" alt="" />
            <span>Zones</span>
          </button>
          <button type="button" class="dock-btn tile-amber" id="btn-garage">
            <img src="./assets/ui/icons/icon_garage_auto.png" alt="" />
            <span>Garage</span>
          </button>
          <button type="button" class="dock-btn tile-teal" id="btn-calendar">
            <img src="./assets/ui/icons/icon_calendar_7day.png" alt="" />
            <span>7-Day</span>
          </button>
          <button type="button" class="dock-btn tile-purple" id="btn-deal">
            <img src="./assets/ui/icons/icon_vip_crown.png" alt="" />
            <span>Pitch Deal</span>
          </button>
          <button type="button" class="dock-btn tile-gold" id="btn-ipo">
            <img src="./assets/ui/icons/icon_ipo_bell.png" alt="" />
            <span>IPO</span>
          </button>
        </div>
      </div>

      <!-- 3. PAUSE MENU MODAL -->
      <section class="modal-backdrop" id="screen-pause" hidden aria-label="Pause Menu">
        <div class="modal-card">
          <div class="modal-header">
            <h2>GAME PAUSED</h2>
            <button type="button" class="close-x" id="btn-pause-close" aria-label="Resume">✕</button>
          </div>
          <p class="modal-sub">Your Chai Tapri empire waits for you.</p>
          <div class="modal-stack">
            <button type="button" class="btn-primary" id="btn-resume">RESUME GAME</button>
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
    this.titleRupeesVal = this.root.querySelector('#title-val-rupees')!;
    this.titleGemsVal = this.root.querySelector('#title-val-gems')!;
    this.rupeesVal = this.root.querySelector('#val-rupees')!;
    this.rateVal = this.root.querySelector('#val-rate')!;
    this.gemsVal = this.root.querySelector('#val-gems')!;
    this.equityVal = this.root.querySelector('#val-equity')!;
    this.carryVal = this.root.querySelector('#val-carry')!;
    this.carryImg = this.root.querySelector('#val-carry-icon')!;
    this.stageVal = this.root.querySelector('#val-stage')!;
    this.eventBanner = this.root.querySelector('#event-banner')!;
    this.muteBtn = this.root.querySelector('#btn-mute')!;
    this.boostBtn = this.root.querySelector('#btn-boost')!;
    this.sprintBtn = this.root.querySelector('#btn-sprint')!;
    this.joyZone = this.root.querySelector('#joystick-capture')!;
    this.joyMoveCue = this.root.querySelector('#joy-move-cue')!;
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
    this.root.querySelector('#btn-pause-close')!.addEventListener('click', () => {
      this.world.setPhase('playing');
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

    const openZones = () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'zones';
      this.renderModal();
    };
    const openGarage = () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'garage';
      this.renderModal();
    };
    const openCalendar = () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'calendar';
      this.renderModal();
    };
    const openDeal = () => {
      this.world.triggerRiskEvent('deal_negotiation');
    };

    this.root.querySelector('#btn-zones')!.addEventListener('click', openZones);
    this.root.querySelector('#title-btn-zones')!.addEventListener('click', openZones);
    this.root.querySelector('#btn-garage')!.addEventListener('click', openGarage);
    this.root.querySelector('#title-btn-garage')!.addEventListener('click', openGarage);
    this.root.querySelector('#btn-calendar')!.addEventListener('click', openCalendar);
    this.root.querySelector('#title-btn-calendar')!.addEventListener('click', openCalendar);
    this.root.querySelector('#btn-deal')!.addEventListener('click', openDeal);
    this.root.querySelector('#title-btn-deal')!.addEventListener('click', openDeal);

    this.boostBtn.addEventListener('click', () => {
      this.world.activate2xBoost();
    });
    this.sprintBtn.addEventListener('click', () => {
      this.world.toggleSprint();
    });
    this.root.querySelector('#btn-ipo')!.addEventListener('click', () => {
      this.world.audio.playSfx('sfx_ui_tap', 0.5);
      this.modal = 'ipo';
      this.renderModal();
    });
  }

  private clearJoystick(): void {
    this.joyPointerId = null;
    if (this.joyBase) this.joyBase.hidden = true;
    if (this.joyKnob) this.joyKnob.style.transform = 'translate(-50%, -50%)';
    this.world.setJoystickVector(0, 0);
  }

  private dismissMoveCue(): void {
    if (this.joyCueDismissed) return;
    this.joyCueDismissed = true;
    if (this.joyMoveCue) this.joyMoveCue.hidden = true;
  }

  private bindJoystick(): void {
    setTimeout(() => this.dismissMoveCue(), 3500);
    const maxR = 52;
    this.joyZone.addEventListener('pointerdown', (e) => {
      if (this.world.phase !== 'playing' || this.modal !== 'none') return;
      this.dismissMoveCue();
      this.joyPointerId = e.pointerId;
      try {
        this.joyZone.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic events without active pointer capture
      }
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
      this.clearJoystick();
    };
    this.joyZone.addEventListener('pointerup', endJoy);
    this.joyZone.addEventListener('pointercancel', endJoy);
    window.addEventListener('blur', () => this.clearJoystick());
    window.addEventListener('keydown', (e) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        this.dismissMoveCue();
      }
    });
  }

  private closeModal(): void {
    cancelAnimationFrame(this.dealRaf);
    this.modal = 'none';
    this.modalEl.hidden = true;
  }

  private getDayIcon(day: number): string {
    if (day === 1 || day === 6) return './assets/ui/icons/icon_rupee_coin.png';
    if (day === 2 || day === 5) return './assets/ui/icons/icon_gem.png';
    if (day === 3) return './assets/ui/icons/icon_garage_auto.png';
    if (day === 4) return './assets/ui/icons/icon_founder_equity.png';
    return './assets/ui/icons/icon_vip_crown.png';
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
      const nextClaimable = LOGIN_REWARDS.find((r) => !eco.claimedLoginDays.includes(r.day));
      const cards = LOGIN_REWARDS.map((r) => {
        const claimed = eco.claimedLoginDays.includes(r.day);
        const isCurrent = nextClaimable?.day === r.day;
        return `
          <button
            type="button"
            class="day-tile ${claimed ? 'claimed' : ''} ${isCurrent ? 'current' : ''} ${r.day === 7 ? 'day-7' : ''}"
            data-day="${r.day}"
            ${claimed ? 'disabled' : ''}
          >
            <span class="day-kicker">DAY ${r.day}</span>
            <img src="${this.getDayIcon(r.day)}" alt="" />
            <strong>${r.label}</strong>
            <small>${claimed ? '✓ Claimed' : isCurrent ? 'Ready!' : 'Available'}</small>
          </button>
        `;
      }).join('');
      this.modalEl.innerHTML = `
        <div class="modal-card wide calendar-modal">
          <div class="ornate-trim"></div>
          <div class="modal-header">
            <h2><span class="accent-saffron">7-DAY</span> LOGIN REWARDS</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <div class="day-grid">${cards}</div>
          <button type="button" class="btn-orange" id="btn-claim-next" ${nextClaimable ? '' : 'disabled'}>
            ${nextClaimable ? `CLAIM REWARD (DAY ${nextClaimable.day})` : 'ALL 7 DAYS CLAIMED'}
          </button>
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
      this.modalEl.querySelector('#btn-claim-next')?.addEventListener('click', () => {
        if (nextClaimable && this.world.claimLoginDay(nextClaimable.day, nextClaimable.rupees, nextClaimable.gems)) {
          this.renderModal();
        }
      });
    } else if (this.modal === 'deal') {
      this.modalEl.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <h2>DEAL NEGOTIATION</h2>
            <div class="header-right">
              <span class="deal-timer-badge tabular" id="deal-timer">⏱ 10.0s</span>
              <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
            </div>
          </div>
          <p class="modal-sub">Lock the white needle inside <strong>SWEET SPOT</strong> for <strong>3x ${formatINR(this.dealOffer)}</strong>!</p>
          <div class="deal-sweet-label">SWEET SPOT</div>
          <div class="deal-track">
            <div class="deal-sweet"></div>
            <div class="deal-needle" id="deal-needle"></div>
          </div>
          <div class="deal-ticks">
            <span>LOW</span>
            <span>OPTIMAL</span>
            <span>HIGH</span>
          </div>
          <button type="button" class="btn-primary" id="btn-lock-deal">LOCK DEAL</button>
        </div>
      `;
      this.modalEl.querySelector('#btn-lock-deal')!.addEventListener('click', () => {
        const res = evaluateDealSlider(this.dealCursor);
        this.world.resolveDealResult(this.dealOffer, res.success, res.multiplier);
        this.closeModal();
      });
    } else if (this.modal === 'ipo') {
      const pending = calculatePendingIpoEquity(eco.lifetimeRupees);
      const eligible = pending > 0;
      this.modalEl.innerHTML = `
        <div class="modal-card ipo-modal">
          <div class="modal-header">
            <h2>DALAL STREET IPO 🔔</h2>
            <button type="button" class="close-x" id="modal-close" aria-label="Close">✕</button>
          </div>
          <div class="ipo-crest-badge">
            <span class="ipo-spark">✦</span>
            <strong>+${eligible ? pending : 0}% Founder Equity</strong>
            <span class="ipo-spark">✦</span>
          </div>
          <p class="ipo-subline">LISTING DAY BONUS · BOMBAY STOCK EXCHANGE</p>
          <p class="modal-sub center">Lifetime Earnings: ${formatINR(eco.lifetimeRupees)} (Min ₹50K · +15% per 1% Equity)</p>
          <button type="button" class="btn-gold-bell" id="btn-ring-ipo" ${eligible ? '' : 'disabled'}>🔔 RING IPO BELL</button>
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
      if (timerEl) timerEl.textContent = `⏱ ${Math.max(0, this.dealTimer).toFixed(1)}s`;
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
