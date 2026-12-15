import React, { useEffect, useRef, useState } from 'react';
import { Bell, Car, CheckCircle2, Gift, Pause, Play, Sparkles, TrendingUp, X, Zap } from 'lucide-react';
import {
  ACHIEVEMENTS,
  calculateGlobalMultiplier,
  calculatePendingIpoEquity,
  DAILY_REWARDS,
  evaluateNegotiationDeal,
  formatINR,
  GameEconomyState,
  GARAGE_VEHICLES,
  IPO_MIN_LIFETIME_RUPEES,
} from '../game/economy';
import { StudioTab } from './ProductionStudioModal';

interface TitleOverlayProps {
  onStart: () => void;
  onOpenStudio: (tab: StudioTab) => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ onStart, onOpenStudio }) => {
  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-6 sm:p-10">
      {/* Upper-left calm negative-space lockup over live 3D golden-hour Chai Tapri */}
      <div className="max-w-lg pointer-events-auto">
        <div className="rounded-2xl bg-[#1b120d]/85 border border-[#f59e0b]/35 p-6 sm:p-8 shadow-2xl">
          {/* Bespoke inline SVG Emblem & Title Lockup */}
          <svg
            viewBox="0 0 420 118"
            className="w-full max-w-[380px] h-auto block"
            role="img"
            aria-label="Bharat Tycoon: Chai to IPO"
          >
            {/* Brass Kettle & Rising Rupee Crest */}
            <g transform="translate(8, 12)">
              <circle cx="38" cy="46" r="36" fill="#2d1b11" stroke="#f59e0b" strokeWidth="2.5" />
              <path d="M22 62 L26 36 L50 36 L54 62 Z" fill="#f4b942" />
              <path d="M50 42 L64 33" stroke="#f4b942" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="38" cy="36" rx="12" ry="3.5" fill="#fef08a" />
              <path d="M38 28 Q42 18 36 12" fill="none" stroke="#fff7ed" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M46 28 Q50 20 44 15" fill="none" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Display Wordmark */}
            <text
              x="98"
              y="54"
              fill="#fff7ed"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="37"
              letterSpacing="-0.8"
            >
              BHARAT TYCOON
            </text>
            <line x1="98" y1="68" x2="404" y2="68" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.65" />
            <text
              x="98"
              y="95"
              fill="#facc15"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="700"
              fontSize="21"
              letterSpacing="2.2"
            >
              CHAI TO IPO
            </text>
          </svg>

          {/* 3 Clean Menu Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a120d] font-display font-extrabold text-base transition-colors cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start Hustle</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenStudio('concept_art')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#faf4eb] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                GDD &amp; 22 Concept Art
              </button>
              <button
                type="button"
                onClick={() => onOpenStudio('godot')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#fde68a] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Godot 4 Scaffolding
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Single Flat Borderless Control Hint Line */}
      <div className="text-center">
        <p className="text-xs sm:text-sm font-medium text-[#fff7ed] hud-text-stroke">
          WASD / Drag Joystick Move · Walk on Glowing Pads to Build · Space Hustle Boost · D Production Docs · P Pause
        </p>
      </div>
    </div>
  );
};

interface DealModalProps {
  offerCash: number | null;
  onResolve: (cashWon: number, gemsWon: number, headline: string, won: boolean) => void;
}

export const SharkDealModal: React.FC<DealModalProps> = ({ offerCash, onResolve }) => {
  const [needle, setNeedle] = useState(50);
  const [timeLeft, setTimeLeft] = useState(10);
  const needleRef = useRef(50);
  const dirRef = useRef(1);

  useEffect(() => {
    if (offerCash === null) return;
    setTimeLeft(10);
    needleRef.current = 18;
    dirRef.current = 1;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      needleRef.current += dirRef.current * dt * 115;
      if (needleRef.current >= 98) {
        needleRef.current = 98;
        dirRef.current = -1;
      } else if (needleRef.current <= 2) {
        needleRef.current = 2;
        dirRef.current = 1;
      }
      setNeedle(needleRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          const result = evaluateNegotiationDeal(needleRef.current, offerCash);
          onResolve(result.cashWon, result.gemsWon, result.headline, result.outcome !== 'walkout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, [offerCash, onResolve]);

  if (offerCash === null) return null;

  const handleLock = () => {
    const result = evaluateNegotiationDeal(needleRef.current, offerCash);
    onResolve(result.cashWon, result.gemsWon, result.headline, result.outcome !== 'walkout');
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl bg-[#1b1410] border border-[#f59e0b]/50 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#f59e0b]">Shark Pitch Mini-Game</div>
            <h3 className="font-display text-xl font-bold text-white">Angel Investor Deal</h3>
          </div>
          <div className="font-mono-code text-lg font-bold text-[#facc15] tabular-nums">{timeLeft}s</div>
        </div>

        <p className="text-sm text-[#d6c5b3]">
          Base Pool: <strong className="text-[#86efac] tabular-nums">{formatINR(offerCash)}</strong>. Lock the valuation
          needle inside the gold zone for a <strong className="text-[#facc15]">2.4× Jackpot + 12 Gems</strong>!
        </p>

        {/* Negotiation Slider Gauge */}
        <div className="relative h-10 rounded-xl overflow-hidden bg-[#7f1d1d] border border-white/15">
          <div className="absolute inset-y-0 left-[25%] right-[25%] bg-[#065f46]" />
          <div className="absolute inset-y-0 left-[42%] right-[42%] bg-[#f59e0b]" />
          <div
            className="absolute top-0 bottom-0 w-1.5 bg-white shadow-md"
            style={{ left: `calc(${needle}% - 3px)` }}
          />
        </div>

        <div className="flex justify-between text-[11px] font-mono-code text-[#a89582]">
          <span>Walkout 0.3×</span>
          <span className="text-[#facc15] font-semibold">Sweet Spot 2.4×</span>
          <span>Too Greedy</span>
        </div>

        <button
          type="button"
          onClick={handleLock}
          className="w-full py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a120d] font-display font-extrabold text-base transition-colors"
        >
          Sign Term Sheet Now
        </button>
      </div>
    </div>
  );
};

interface EmpireDrawerProps {
  open: boolean;
  economy: GameEconomyState;
  onClose: () => void;
  onBuyVehicle: () => void;
  onClaimDaily: (day: number) => void;
  onClaimAchievement: (id: string) => void;
  onActivateBoost: (kind: 'revenue2x' | 'speed50' | 'investorVan') => void;
  onTriggerEvent: (kind: 'vip_rush' | 'deal_negotiation' | 'festival_surge') => void;
  onTriggerIpo: () => void;
}

export const EmpireManagementModal: React.FC<EmpireDrawerProps> = ({
  open,
  economy,
  onClose,
  onBuyVehicle,
  onClaimDaily,
  onClaimAchievement,
  onActivateBoost,
  onTriggerEvent,
  onTriggerIpo,
}) => {
  const [subTab, setSubTab] = useState<'garage' | 'boosts' | 'rewards' | 'ipo'>('garage');
  if (!open) return null;

  const nextVehicle = GARAGE_VEHICLES.find((v) => v.tier === economy.garageTier + 1);
  const pendingEquity = calculatePendingIpoEquity(economy.lifetimeRupees);
  const ipoProgressPct = Math.min(100, Math.round((economy.lifetimeRupees / IPO_MIN_LIFETIME_RUPEES) * 100));

  const getMetricValue = (metric: (typeof ACHIEVEMENTS)[number]['metric']) => {
    switch (metric) {
      case 'serves': return economy.chaisServed;
      case 'pads': return economy.purchasedPads.length;
      case 'zones': return economy.unlockedZones.length;
      case 'garage': return economy.garageTier;
      case 'deals': return economy.dealsWon;
      case 'lifetime': return Math.floor(economy.lifetimeRupees);
      case 'ipos': return economy.ipoCount;
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl max-h-[86vh] rounded-2xl bg-[#1a130f] border border-white/15 flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto">
            {[
              { id: 'garage' as const, label: 'Status Garage', icon: Car },
              { id: 'boosts' as const, label: 'Boosts & Events', icon: Zap },
              { id: 'rewards' as const, label: '7-Day & Goals', icon: Gift },
              { id: 'ipo' as const, label: 'Dalal St IPO', icon: Bell },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    subTab === t.id ? 'bg-[#f59e0b] text-[#1a120d]' : 'text-[#d6c5b3] hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tycoon Hub"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {subTab === 'garage' && (
            <>
              <div className="text-sm text-[#d6c5b3]">
                Unlock visible status vehicles parked outside your HQ street curb for permanent income multipliers.
              </div>
              <div className="space-y-2.5">
                {GARAGE_VEHICLES.map((v) => {
                  const owned = economy.garageTier >= v.tier;
                  const isNext = nextVehicle?.tier === v.tier;
                  const canAfford = isNext && economy.rupees >= v.cost;
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#231a14] border border-white/10"
                    >
                      <div>
                        <div className="font-display font-bold text-white">
                          Tier {v.tier}. {v.name}
                        </div>
                        <div className="text-xs text-[#a89582]">
                          {v.subtitle} · +{v.incomeBonusPct}% Global Income
                        </div>
                      </div>
                      {owned ? (
                        <span className="text-xs font-semibold text-[#86efac] flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Parked
                        </span>
                      ) : isNext ? (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={onBuyVehicle}
                          className={`px-4 py-2 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap ${
                            canAfford
                              ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a120d]'
                              : 'bg-white/10 text-[#a89582] cursor-not-allowed'
                          }`}
                        >
                          Buy {formatINR(v.cost)}
                        </button>
                      ) : (
                        <span className="text-xs font-mono-code text-[#a89582] tabular-nums">{formatINR(v.cost)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {subTab === 'boosts' && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <h4 className="font-display text-sm font-bold text-[#f59e0b]">Rewarded Boosts &amp; Investor Van</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => onActivateBoost('revenue2x')}
                    className="p-4 rounded-xl bg-[#231a14] border border-white/10 hover:border-[#f59e0b] text-left space-y-1 transition-colors"
                  >
                    <div className="font-semibold text-white text-sm">2× Revenue Boost</div>
                    <div className="text-xs text-[#a89582]">10 min double cash (Simulated Ad)</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onActivateBoost('investorVan')}
                    className="p-4 rounded-xl bg-[#231a14] border border-white/10 hover:border-[#10b981] text-left space-y-1 transition-colors"
                  >
                    <div className="font-semibold text-[#86efac] text-sm">Armored Investor Van</div>
                    <div className="text-xs text-[#a89582]">Instant lump-sum ₹ drop outside HQ</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onActivateBoost('speed50')}
                    className="p-4 rounded-xl bg-[#231a14] border border-white/10 hover:border-[#38bdf8] text-left space-y-1 transition-colors"
                  >
                    <div className="font-semibold text-[#38bdf8] text-sm">+50% Staff Speed</div>
                    <div className="text-xs text-[#a89582]">5 min turbo auto-service across zones</div>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <h4 className="font-display text-sm font-bold text-[#fde68a]">Trigger Active Risk Event</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerEvent('vip_rush');
                      onClose();
                    }}
                    className="p-3.5 rounded-xl bg-[#2a1f16] border border-[#f59e0b]/40 hover:bg-[#36271c] text-left"
                  >
                    <div className="font-semibold text-white text-sm">VIP Rush</div>
                    <div className="text-xs text-[#d6c5b3]">Spawn golden VIP for 5× cash</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onTriggerEvent('deal_negotiation');
                    }}
                    className="p-3.5 rounded-xl bg-[#2a1f16] border border-[#10b981]/40 hover:bg-[#36271c] text-left"
                  >
                    <div className="font-semibold text-white text-sm">Shark Deal Pitch</div>
                    <div className="text-xs text-[#d6c5b3]">Play 10s negotiation slider</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerEvent('festival_surge');
                      onClose();
                    }}
                    className="p-3.5 rounded-xl bg-[#2a1f16] border border-[#ec4899]/40 hover:bg-[#36271c] text-left"
                  >
                    <div className="font-semibold text-white text-sm">Diwali Festival Surge</div>
                    <div className="text-xs text-[#d6c5b3]">2× footfall &amp; warm festival glow</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {subTab === 'rewards' && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-sm font-bold text-[#f59e0b] mb-2.5">7-Day Login Calendar</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DAILY_REWARDS.map((item) => {
                    const claimed = economy.claimedDailyDays.includes(item.day);
                    return (
                      <button
                        key={item.day}
                        type="button"
                        disabled={claimed}
                        onClick={() => onClaimDaily(item.day)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          claimed
                            ? 'bg-white/5 border-white/5 text-[#a89582]'
                            : 'bg-[#231a14] border-[#f59e0b]/40 hover:border-[#f59e0b] text-white'
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-[#f59e0b]">Day {item.day}</div>
                        <div className="text-xs font-bold mt-0.5">{item.rewardText}</div>
                        <div className="text-[11px] mt-1">{claimed ? 'Claimed' : 'Tap to Claim'}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-[#38bdf8] mb-2.5">Milestone Achievements</h4>
                <div className="space-y-2">
                  {ACHIEVEMENTS.map((ach) => {
                    const val = getMetricValue(ach.metric);
                    const done = val >= ach.target;
                    const claimed = economy.claimedAchievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#231a14] border border-white/10"
                      >
                        <div>
                          <div className="text-sm font-semibold text-white">{ach.title}</div>
                          <div className="text-xs text-[#a89582] tabular-nums">
                            Progress: {Math.min(val, ach.target)} / {ach.target} · Reward: {ach.gemReward} Gems
                          </div>
                        </div>
                        {claimed ? (
                          <span className="text-xs text-[#86efac] font-semibold">Claimed</span>
                        ) : (
                          <button
                            type="button"
                            disabled={!done}
                            onClick={() => onClaimAchievement(ach.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                              done ? 'bg-[#38bdf8] text-[#0c141d]' : 'bg-white/10 text-[#a89582] cursor-not-allowed'
                            }`}
                          >
                            {done ? 'Claim' : 'In Progress'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {subTab === 'ipo' && (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-[#241912] border border-[#f59e0b]/45 space-y-3">
                <div className="flex items-center gap-2 text-[#facc15]">
                  <TrendingUp className="w-5 h-5" />
                  <h4 className="font-display text-lg font-bold">Dalal Street IPO Prestige Reset</h4>
                </div>
                <p className="text-sm text-[#d6c5b3] leading-relaxed">
                  Take your Bharat conglomerate public! Reset business zones back to your starter Chai Tapri to earn
                  permanent <strong className="text-[#facc15]">Founder Equity (%)</strong> — each 1% grants +15% global
                  income across every venture forever.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2 tabular-nums">
                  <div className="p-3 rounded-lg bg-black/30">
                    <div className="text-xs text-[#a89582]">Current Equity &amp; Multiplier</div>
                    <div className="font-display text-lg font-bold text-white mt-0.5">
                      {economy.founderEquityPct}% · {calculateGlobalMultiplier(economy).toFixed(2)}×
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-black/30">
                    <div className="text-xs text-[#a89582]">Pending IPO Equity</div>
                    <div className="font-display text-lg font-bold text-[#facc15] mt-0.5">
                      +{pendingEquity}% (+50 Gems)
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs text-[#d6c5b3] tabular-nums">
                    <span>IPO Revenue Readiness</span>
                    <span>
                      {formatINR(economy.lifetimeRupees)} / {formatINR(IPO_MIN_LIFETIME_RUPEES)} ({ipoProgressPct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-black/40 overflow-hidden">
                    <div className="h-full bg-[#f59e0b]" style={{ width: `${ipoProgressPct}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={pendingEquity <= 0}
                  onClick={onTriggerIpo}
                  className={`w-full mt-2 py-3 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-colors ${
                    pendingEquity > 0
                      ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a120d]'
                      : 'bg-white/10 text-[#a89582] cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {pendingEquity > 0
                      ? `Ring Dalal Street IPO Bell (+${pendingEquity}% Equity)`
                      : `Reach ${formatINR(IPO_MIN_LIFETIME_RUPEES)} Lifetime Revenue to Launch IPO`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface PauseModalProps {
  open: boolean;
  economy: GameEconomyState;
  onResume: () => void;
  onOpenStudio: (tab: StudioTab) => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  economy,
  onResume,
  onOpenStudio,
  onReturnTitle,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl bg-[#1a130f] border border-white/15 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center gap-2.5 text-[#f59e0b]">
          <Pause className="w-5 h-5" />
          <h3 className="font-display text-xl font-bold text-white">Game Paused</h3>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center tabular-nums">
          <div className="p-2.5 rounded-lg bg-[#241b15]">
            <div className="text-[11px] text-[#a89582]">Cash</div>
            <div className="font-bold text-sm text-[#86efac]">{formatINR(economy.rupees)}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#241b15]">
            <div className="text-[11px] text-[#a89582]">Served</div>
            <div className="font-bold text-sm text-white">{economy.chaisServed}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#241b15]">
            <div className="text-[11px] text-[#a89582]">Zones</div>
            <div className="font-bold text-sm text-[#facc15]">{economy.unlockedZones.length} / 4</div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a120d] font-display font-extrabold text-sm"
          >
            Resume Hustle
          </button>
          <button
            type="button"
            onClick={() => onOpenStudio('concept_art')}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm"
          >
            GDD &amp; 22 Concept Art
          </button>
          <button
            type="button"
            onClick={() => onOpenStudio('godot')}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#fde68a] font-semibold text-sm"
          >
            Godot 4 Scaffolding
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full py-2 rounded-xl text-[#a89582] hover:text-white text-xs font-medium"
          >
            Back to Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
