import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Car, Pause, Volume2, VolumeX } from 'lucide-react';
import { BharatTycoonEngine, GameShellPhase } from './game/BharatTycoonEngine';
import {
  ACHIEVEMENTS,
  ActiveRiskEvent,
  applyIpoPrestige,
  applyVehiclePurchase,
  calculateEffectivePassivePerSec,
  calculateGlobalMultiplier,
  createInitialGameState,
  DAILY_REWARDS,
  formatINR,
  GameEconomyState,
} from './game/economy';
import { soundEngine } from './game/sound';
import {
  EmpireManagementModal,
  PauseModal,
  SharkDealModal,
  TitleOverlay,
} from './components/GameModals';
import { ProductionStudioModal, StudioTab } from './components/ProductionStudioModal';

const STORAGE_KEY = 'bharat_tycoon_save_v1';

function loadSavedEconomy(): GameEconomyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameEconomyState>;
    return { ...createInitialGameState(), ...parsed };
  } catch {
    return createInitialGameState();
  }
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BharatTycoonEngine | null>(null);

  const [phase, setPhase] = useState<GameShellPhase>('title');
  const [economy, setEconomy] = useState<GameEconomyState>(() => loadSavedEconomy());
  const [activeEvent, setActiveEvent] = useState<ActiveRiskEvent | null>(null);
  const [nearbyPadLabel, setNearbyPadLabel] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('gdd');
  const [empireModalOpen, setEmpireModalOpen] = useState(false);
  const [dealOfferCash, setDealOfferCash] = useState<number | null>(null);

  // Floating virtual joystick state (one-handed pointer/touch drag)
  const [joystickUI, setJoystickUI] = useState<{
    active: boolean;
    ox: number;
    oy: number;
    kx: number;
    ky: number;
  }>({ active: false, ox: 0, oy: 0, kx: 0, ky: 0 });
  const dragPointerId = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  // Mirror game state to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = studioOpen ? 'paused' : phase;
    engineRef.current?.setPhase(studioOpen || empireModalOpen || dealOfferCash !== null ? 'paused' : phase);
  }, [phase, studioOpen, empireModalOpen, dealOfferCash]);

  // Mount Three.js engine ONCE inside isolated ref container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialState = loadSavedEconomy();
    const engine = new BharatTycoonEngine(container, initialState, {
      onStateSync: (nextEcon, evt, padLbl) => {
        setEconomy(nextEcon);
        setActiveEvent(evt);
        setNearbyPadLabel(padLbl);
      },
      onToast: showToast,
      onTriggerDealModal: (offer) => setDealOfferCash(offer),
    });
    engineRef.current = engine;

    // Support ?autostart=1 directly into 'playing'
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setPhase('playing');
      document.body.dataset.state = 'playing';
      engine.setPhase('playing');
    }

    const autosave = window.setInterval(() => {
      try {
        const snap = engine.getSnapshotEconomy();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
      } catch {
        // Ignore storage quota errors
      }
    }, 5000);

    return () => {
      window.clearInterval(autosave);
      engine.dispose();
      engineRef.current = null;
    };
  }, [showToast]);

  const handleStartGame = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    document.body.dataset.state = 'playing';
    setStudioOpen(false);
    setEmpireModalOpen(false);
    setPhase('playing');
    engineRef.current?.setPhase('playing');
    soundEngine.playServeChai(false);
  }, []);

  const handleOpenStudio = useCallback((tab: StudioTab) => {
    setStudioTab(tab);
    setStudioOpen(true);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  // Global keyboard shortcuts (Enter/Space on Title, P/Esc Pause, M Mute, D Docs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'title' && !studioOpen && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleStartGame();
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (studioOpen) {
          setStudioOpen(false);
          return;
        }
        if (empireModalOpen) {
          setEmpireModalOpen(false);
          return;
        }
        if (phase === 'playing') setPhase('paused');
        else if (phase === 'paused') setPhase('playing');
      } else if (e.code === 'KeyM' && !studioOpen) {
        toggleMute();
      } else if (e.code === 'KeyD' && phase !== 'title') {
        setStudioOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, studioOpen, empireModalOpen, handleStartGame, toggleMute]);

  // One-handed Floating Virtual Joystick Handlers on Canvas Container
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing' || studioOpen || empireModalOpen || dealOfferCash !== null) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setJoystickUI({ active: true, ox: e.clientX, oy: e.clientY, kx: 0, ky: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== e.pointerId) return;
    const maxR = 54;
    const dx = e.clientX - joystickUI.ox;
    const dy = e.clientY - joystickUI.oy;
    const dist = Math.hypot(dx, dy);
    const scale = dist > maxR ? maxR / dist : 1;
    const clampedX = dx * scale;
    const clampedY = dy * scale;
    setJoystickUI((prev) => ({ ...prev, kx: clampedX, ky: clampedY }));
    engineRef.current?.setJoystick(clampedX / maxR, clampedY / maxR);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== e.pointerId) return;
    dragPointerId.current = null;
    setJoystickUI({ active: false, ox: 0, oy: 0, kx: 0, ky: 0 });
    engineRef.current?.setJoystick(0, 0);
  };

  // Empire & Modal Actions
  const handleBuyVehicle = () => {
    const current = engineRef.current?.getSnapshotEconomy() ?? economy;
    const res = applyVehiclePurchase(current);
    if (!res.vehicle) return;
    soundEngine.playPadUnlock();
    engineRef.current?.updateEconomyFromUI(res.nextState, 'vehicle');
    showToast(`Parked ${res.vehicle.name} outside HQ! (+${res.vehicle.incomeBonusPct}% Income)`);
  };

  const handleClaimDaily = (day: number) => {
    const reward = DAILY_REWARDS.find((d) => d.day === day);
    const current = engineRef.current?.getSnapshotEconomy() ?? economy;
    if (!reward || current.claimedDailyDays.includes(day)) return;
    const next: GameEconomyState = {
      ...current,
      rupees: current.rupees + (reward.rupees ?? 0),
      lifetimeRupees: current.lifetimeRupees + (reward.rupees ?? 0),
      gems: current.gems + (reward.gems ?? 0),
      staffSpeedBoostSec: current.staffSpeedBoostSec + (reward.speedBoost ? 300 : 0),
      claimedDailyDays: [...current.claimedDailyDays, day],
    };
    soundEngine.playPadUnlock();
    engineRef.current?.updateEconomyFromUI(next, 'deal');
    showToast(`Claimed ${reward.title}: ${reward.rewardText}!`);
  };

  const handleClaimAchievement = (id: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    const current = engineRef.current?.getSnapshotEconomy() ?? economy;
    if (!ach || current.claimedAchievements.includes(id)) return;
    const next: GameEconomyState = {
      ...current,
      gems: current.gems + ach.gemReward,
      claimedAchievements: [...current.claimedAchievements, id],
    };
    soundEngine.playPadUnlock();
    engineRef.current?.updateEconomyFromUI(next);
    showToast(`Achievement Unlocked: +${ach.gemReward} Gems!`);
  };

  const handleActivateBoost = (kind: 'revenue2x' | 'speed50' | 'investorVan') => {
    const current = engineRef.current?.getSnapshotEconomy() ?? economy;
    if (kind === 'revenue2x') {
      const next = { ...current, adRevenueBoostSec: current.adRevenueBoostSec + 600 };
      engineRef.current?.updateEconomyFromUI(next);
      soundEngine.playPadUnlock();
      showToast('2× Revenue Boost active for 10 minutes!');
    } else if (kind === 'speed50') {
      const next = { ...current, staffSpeedBoostSec: current.staffSpeedBoostSec + 300 };
      engineRef.current?.updateEconomyFromUI(next);
      soundEngine.playPadUnlock();
      showToast('Staff Speed +50% active for 5 minutes!');
    } else {
      const drop = Math.max(1200, Math.round(current.rupees * 0.8 + calculateEffectivePassivePerSec(current) * 35));
      const next = {
        ...current,
        rupees: current.rupees + drop,
        lifetimeRupees: current.lifetimeRupees + drop,
      };
      engineRef.current?.updateEconomyFromUI(next, 'deal');
      soundEngine.playCashPickup();
      showToast(`Armored Investor Van dropped ${formatINR(drop)}!`);
    }
  };

  const handleResolveDeal = useCallback(
    (cashWon: number, gemsWon: number, headline: string, won: boolean) => {
      setDealOfferCash(null);
      const current = engineRef.current?.getSnapshotEconomy();
      if (!current) return;
      const next: GameEconomyState = {
        ...current,
        rupees: current.rupees + cashWon,
        lifetimeRupees: current.lifetimeRupees + cashWon,
        gems: current.gems + gemsWon,
        dealsWon: current.dealsWon + (won ? 1 : 0),
      };
      soundEngine.playDealResult(won);
      engineRef.current?.updateEconomyFromUI(next, won ? 'deal' : undefined);
      showToast(`${headline}: +${formatINR(cashWon)}${gemsWon > 0 ? ` · +${gemsWon} Gems` : ''}`);
    },
    [showToast]
  );

  const handleTriggerIpo = () => {
    const current = engineRef.current?.getSnapshotEconomy() ?? economy;
    const res = applyIpoPrestige(current);
    if (res.equityGained <= 0) return;
    soundEngine.playIpoBell();
    engineRef.current?.updateEconomyFromUI(res.nextState, 'ipo');
    setEmpireModalOpen(false);
    showToast(`IPO Bell Rung! Earned +${res.equityGained}% permanent Founder Equity!`);
  };

  const passiveRate = calculateEffectivePassivePerSec(economy);
  const globalMult = calculateGlobalMultiplier(economy);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#1b1410] select-none">
      {/* Isolated WebGL 3D Canvas Container */}
      <div
        ref={mountRef}
        data-testid="game-canvas-container"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Title Screen */}
      {phase === 'title' && !studioOpen && (
        <TitleOverlay onStart={handleStartGame} onOpenStudio={handleOpenStudio} />
      )}

      {/* World-Matched Low-Occlusion Perimeter HUD (>= 85% clear playfield, pointer-events: none) */}
      {phase === 'playing' && !studioOpen && (
        <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-5">
          {/* Top Perimeter Row */}
          <div className="flex items-start justify-between gap-4">
            {/* Top-Left Currency & Passive Income Readout (Custom inline SVG icons, tabular numerals) */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-3">
              {/* Rupees Bank */}
              <div
                data-testid="hud-rupees"
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#1b120d]/90 border border-[#f59e0b]/45 shadow-lg"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
                  <rect x="2" y="5" width="20" height="14" rx="3" fill="#16a34a" stroke="#0b2e17" strokeWidth="1.5" />
                  <rect x="9" y="5" width="6" height="14" fill="#facc15" />
                  <text x="12" y="15.5" textAnchor="middle" fill="#14100c" fontSize="10" fontWeight="800">₹</text>
                </svg>
                <div>
                  <div className="text-[10px] font-semibold tracking-wider text-[#d6c5b3] leading-none">RUPEES</div>
                  <div className="font-display text-xl font-extrabold text-[#86efac] leading-tight tabular-nums">
                    {formatINR(economy.rupees)}
                  </div>
                </div>
                <div className="pl-2 border-l border-white/10 text-[11px] font-mono-code text-[#fde68a] tabular-nums">
                  +{formatINR(passiveRate)}/s
                </div>
              </div>

              {/* Gems & Founder Equity */}
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#1b120d]/90 border border-white/15 shadow-lg">
                <div className="flex items-center gap-1.5">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <polygon points="12,2 21,9 12,22 3,9" fill="#38bdf8" stroke="#0c2638" strokeWidth="1.5" />
                    <polygon points="12,2 16,9 12,22 8,9" fill="#7dd3fc" opacity="0.6" />
                  </svg>
                  <span className="font-mono-code text-sm font-bold text-white tabular-nums">{economy.gems}</span>
                </div>
                <div className="h-4 w-px bg-white/15" />
                <div className="text-xs font-mono-code text-[#facc15] tabular-nums">
                  {economy.founderEquityPct}% EQ · {globalMult.toFixed(1)}×
                </div>
              </div>
            </div>

            {/* Top-Right Compact Utility Controls */}
            <div className="pointer-events-auto flex items-center gap-2 shrink-0">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setEmpireModalOpen(true);
                }}
                aria-label="Open Garage, Boosts and IPO Hub"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a120d] font-bold text-xs shadow-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Car className="w-4 h-4" />
                <span>Tycoon Hub</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleOpenStudio('gdd');
                }}
                aria-label="Open GDD, 22 Concept Art and Godot 4 Project"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1b120d]/90 hover:bg-[#2a1d15] border border-white/15 text-[#fde68a] font-semibold text-xs shadow-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Docs &amp; Godot 4</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  toggleMute();
                }}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="w-9 h-9 rounded-xl bg-[#1b120d]/90 hover:bg-[#2a1d15] border border-white/15 flex items-center justify-center text-white shadow-lg cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setPhase('paused');
                }}
                aria-label="Pause game"
                className="w-9 h-9 rounded-xl bg-[#1b120d]/90 hover:bg-[#2a1d15] border border-white/15 flex items-center justify-center text-white shadow-lg cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center-Top Active Risk Event / Toast Notification (Compact, never blocks playfield) */}
          <div className="flex flex-col items-center gap-2">
            {activeEvent && (
              <div className="px-4 py-2 rounded-xl bg-[#29170d]/95 border border-[#f59e0b] text-center shadow-lg">
                <div className="font-display text-sm font-bold text-[#facc15]">
                  {activeEvent.title} · {Math.ceil(activeEvent.remainingSec)}s
                </div>
                <div className="text-xs text-[#fff7ed]">{activeEvent.subtitle}</div>
              </div>
            )}
            {toastMsg && (
              <div className="px-4 py-1.5 rounded-lg bg-[#143320]/95 border border-[#22c55e]/60 text-xs font-semibold text-[#dcfce7] shadow-lg">
                {toastMsg}
              </div>
            )}
          </div>

          {/* Bottom Safe Margin Status Clue */}
          <div className="flex items-end justify-between gap-4">
            <div className="text-xs font-medium text-[#fff7ed] hud-text-stroke">
              {nearbyPadLabel
                ? `Building: ${nearbyPadLabel}`
                : `Zones ${economy.unlockedZones.length}/4 · Served ${economy.chaisServed} · Drag or WASD to Hustle`}
            </div>
            {(economy.adRevenueBoostSec > 0 || economy.staffSpeedBoostSec > 0) && (
              <div className="px-3 py-1.5 rounded-lg bg-[#1b120d]/90 border border-[#f59e0b]/40 text-xs font-mono-code text-[#facc15] tabular-nums">
                {economy.adRevenueBoostSec > 0 && `2× Cash ${Math.ceil(economy.adRevenueBoostSec)}s `}
                {economy.staffSpeedBoostSec > 0 && `Speed ${Math.ceil(economy.staffSpeedBoostSec)}s`}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Virtual Joystick Visual Indicator */}
      {joystickUI.active && (
        <div
          className="fixed z-20 pointer-events-none"
          style={{ left: joystickUI.ox - 54, top: joystickUI.oy - 54, width: 108, height: 108 }}
        >
          <div className="w-full h-full rounded-full border-2 border-[#f59e0b]/70 bg-[#1b120d]/35 flex items-center justify-center">
            <div
              className="w-11 h-11 rounded-full bg-[#f59e0b] border-2 border-[#fff7ed]/80 shadow-md"
              style={{ transform: `translate(${joystickUI.kx}px, ${joystickUI.ky}px)` }}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <SharkDealModal offerCash={dealOfferCash} onResolve={handleResolveDeal} />

      <EmpireManagementModal
        open={empireModalOpen}
        economy={economy}
        onClose={() => setEmpireModalOpen(false)}
        onBuyVehicle={handleBuyVehicle}
        onClaimDaily={handleClaimDaily}
        onClaimAchievement={handleClaimAchievement}
        onActivateBoost={handleActivateBoost}
        onTriggerEvent={(kind) => engineRef.current?.triggerManualRiskEvent(kind)}
        onTriggerIpo={handleTriggerIpo}
      />

      <PauseModal
        open={phase === 'paused' && !studioOpen && !empireModalOpen}
        economy={economy}
        onResume={() => setPhase('playing')}
        onOpenStudio={handleOpenStudio}
        onReturnTitle={() => {
          setPhase('title');
          document.body.dataset.state = 'title';
        }}
      />

      <ProductionStudioModal
        open={studioOpen}
        initialTab={studioTab}
        onClose={() => setStudioOpen(false)}
      />
    </div>
  );
}
