import React, { useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderTree,
  Images,
  Layers,
  X,
} from 'lucide-react';
import { CONCEPT_PLATES, ConceptCategory, ConceptPlate } from '../data/conceptPlates';
import { GODOT_PROJECT_NAME, GODOT_SCAFFOLD_FILES } from '../data/godotScaffold';
import { ConceptPlateArtwork } from './ConceptPlateArtwork';

export type StudioTab = 'gdd' | 'levels_assets' | 'concept_art' | 'godot';

interface Props {
  open: boolean;
  initialTab: StudioTab;
  onClose: () => void;
}

const CATEGORY_FILTERS: { id: 'all' | ConceptCategory; label: string }[] = [
  { id: 'all', label: 'All (22)' },
  { id: 'zones', label: 'Zones & Key Art' },
  { id: 'characters', label: 'Characters' },
  { id: 'garage', label: 'Status Garage' },
  { id: 'props', label: 'Assets' },
  { id: 'events_ui', label: 'Events & UI' },
];

export const ProductionStudioModal: React.FC<Props> = ({ open, initialTab, onClose }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [artFilter, setArtFilter] = useState<'all' | ConceptCategory>('all');
  const [lightboxPlate, setLightboxPlate] = useState<ConceptPlate | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string>(GODOT_SCAFFOLD_FILES[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  React.useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  const filteredPlates = useMemo(() => {
    if (artFilter === 'all') return CONCEPT_PLATES;
    return CONCEPT_PLATES.filter((p) => p.category === artFilter);
  }, [artFilter]);

  const selectedFile = useMemo(
    () => GODOT_SCAFFOLD_FILES.find((f) => f.path === selectedFilePath) ?? GODOT_SCAFFOLD_FILES[0],
    [selectedFilePath]
  );

  if (!open) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedPath(selectedFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
  };

  const handleDownloadGodotZip = async () => {
    setZipBusy(true);
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder(GODOT_PROJECT_NAME)!;
      for (const file of GODOT_SCAFFOLD_FILES) {
        rootFolder.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${GODOT_PROJECT_NAME}_godot4.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#140f0c] text-[#faf4eb] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Bharat Tycoon Production Bible and Godot 4 Scaffolding"
    >
      {/* Clean Single-Row Studio Header */}
      <header className="flex items-center justify-between gap-6 px-6 py-4 border-b border-white/10 bg-[#1a130f] shrink-0">
        <div className="flex items-center gap-6 min-w-0">
          <h2 className="font-display text-lg font-bold tracking-tight text-[#faf4eb] whitespace-nowrap shrink-0">
            Bharat Tycoon Studio
          </h2>

          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Production documentation sections">
            {[
              { id: 'gdd' as const, label: 'GDD & Economy', icon: BookOpen },
              { id: 'levels_assets' as const, label: 'Levels & Assets', icon: Layers },
              { id: 'concept_art' as const, label: 'Concept Art (22)', icon: Images },
              { id: 'godot' as const, label: 'Godot 4 Project', icon: FolderTree },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#f59e0b] text-[#1a130f] font-semibold'
                      : 'text-[#d6c5b3] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          aria-label="Back to 3D Game"
        >
          <X className="w-4 h-4" />
          <span>Back to Game</span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'gdd' && (
          <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
            <section className="space-y-4">
              <p className="text-xs text-[#f59e0b] font-medium">
                Production Specification · Godot 4.3 Mobile Renderer · Under 75 MB APK/AAB
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
                Game Design Document: Bharat Tycoon — Chai to IPO
              </h1>
              <p className="text-[#d6c5b3] text-base leading-relaxed max-w-3xl">
                Start with a single roadside chai tapri and ₹500 in your pocket. Serve impatient customers, reinvest
                physical cash stacks into bustling Indian businesses—from a neighborhood Kirana store to a Surat
                textile hub and a Bengaluru tech park—negotiate Shark-style investor deals, and ring the Dalal Street
                IPO bell to become India’s richest tycoon.
              </p>
            </section>

            {/* Core Pillar Summary Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-white/10 py-6">
              <div>
                <div className="text-xs text-[#a89582]">Genre &amp; Camera</div>
                <div className="mt-1 font-display text-lg font-bold text-white">3D Arcade-Idle</div>
                <div className="text-xs text-[#d6c5b3] mt-1">45° isometric follow rig, one-handed joystick</div>
              </div>
              <div>
                <div className="text-xs text-[#a89582]">Target Hardware</div>
                <div className="mt-1 font-display text-lg font-bold text-white tabular-nums">60 FPS · SD 680</div>
                <div className="text-xs text-[#d6c5b3] mt-1">30+ FPS budget 3GB RAM, &lt; 5s cold boot</div>
              </div>
              <div>
                <div className="text-xs text-[#a89582]">Offline Architecture</div>
                <div className="mt-1 font-display text-lg font-bold text-white tabular-nums">2h – 6h Cap</div>
                <div className="text-xs text-[#d6c5b3] mt-1">100% playable offline with encrypted JSON save</div>
              </div>
              <div>
                <div className="text-xs text-[#a89582]">Target Package Size</div>
                <div className="mt-1 font-display text-lg font-bold text-white tabular-nums">~42 MB / 75 MB</div>
                <div className="text-xs text-[#d6c5b3] mt-1">Shared 256×256 gradient atlas &amp; ETC2/ASTC</div>
              </div>
            </section>

            {/* Core Gameplay Loop */}
            <section className="space-y-5">
              <h2 className="font-display text-2xl font-bold text-white">01. Core Gameplay Loop &amp; Session Pacing</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    step: '01. Active Hustle (0–3 Min)',
                    body: 'Floating thumbstick movement drives high early-game retention: brew masala chai, serve queued commuters, and vacuum physical ₹500 cash stacks.',
                  },
                  {
                    step: '02. Expand & Upgrade Pads',
                    body: 'Walk onto glowing floor pads to smoothly drain cash—spawning twin brass boilers, stools, marigold canopies, spice aisles, looms, and server pods.',
                  },
                  {
                    step: '03. Hire & Automate Staff',
                    body: 'Recruit Chai Masters, Cashiers, Delivery Riders, and Unicorn CTOs so earlier zones generate continuous passive ₹/sec while you expand.',
                  },
                  {
                    step: '04. Active Risk Events (2–4 Min)',
                    body: 'VIP Rush (5× payout timer), 10-second Shark-style Deal Negotiation pitch slider, and Diwali / Holi / Cricket Match Day 2× Festival Surges.',
                  },
                ].map((item) => (
                  <div key={item.step} className="p-5 rounded-xl bg-[#1e1713] border border-white/10">
                    <h3 className="font-display text-base font-bold text-[#f59e0b]">{item.step}</h3>
                    <p className="mt-2 text-sm text-[#d6c5b3] leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Economy & India-First Monetization */}
            <section className="space-y-5">
              <h2 className="font-display text-2xl font-bold text-white">
                02. Three-Currency Economy &amp; UPI-Friendly Monetization
              </h2>
              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#1e1713] text-[#a89582] border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Currency / Tier</th>
                      <th className="py-3 px-4 font-semibold">Source &amp; Pricing</th>
                      <th className="py-3 px-4 font-semibold">Gameplay Sink &amp; Multiplier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-[#e7dccf]">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#86efac]">Rupees (₹) — Soft</td>
                      <td className="py-3 px-4">Customers, deliveries, Investor Van, offline idle</td>
                      <td className="py-3 px-4">Floor pads, staff hiring, zone unlocks, Status Garage</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#38bdf8]">Gems — Hard</td>
                      <td className="py-3 px-4">Achievements, 7-day calendar, UPI packs (₹49 / ₹99 / ₹249)</td>
                      <td className="py-3 px-4">Instant timers, manager boosts, Golden Kettle skins</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#facc15]">Founder Equity (%) — Prestige</td>
                      <td className="py-3 px-4">Ringing the Dalal Street IPO Bell (Prestige Reset)</td>
                      <td className="py-3 px-4 tabular-nums">+15% permanent global income per 1% equity held</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-white">Starter Hustle Pack</td>
                      <td className="py-3 px-4 tabular-nums">₹29 (UPI-friendly entry)</td>
                      <td className="py-3 px-4">2× Permanent Speed + 100 Gems + Golden Kettle skin</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-white">Remove Forced Ads / VIP Pass</td>
                      <td className="py-3 px-4 tabular-nums">₹79 / ₹149</td>
                      <td className="py-3 px-4">Zero interstitials, 6h offline cap, 1.5× permanent cash</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'levels_assets' && (
          <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
            <section className="space-y-3">
              <p className="text-xs text-[#f59e0b] font-medium">
                Level Design Blueprint · 4 Expandable Business Zones + Dalal Street IPO Landmark
              </p>
              <h1 className="font-display text-3xl font-extrabold text-white">
                Levels, Spatial Grid &amp; 3D Asset Bible
              </h1>
              <p className="text-sm text-[#d6c5b3] max-w-3xl leading-relaxed">
                Every business zone shares a unified 1.0m modular grid with 2.5m minimum navigation corridors for
                effortless one-handed floating-joystick movement and instant visual clarity under a 45° isometric camera.
              </p>
            </section>

            {/* Zone Progression Table */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-white">01. Zone Progression &amp; Unlock Blueprint</h2>
              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#1e1713] text-[#a89582] border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4">Business Zone</th>
                      <th className="py-3 px-4">Unlock Cost</th>
                      <th className="py-3 px-4">Key Stations &amp; Props</th>
                      <th className="py-3 px-4">Staff Roles</th>
                      <th className="py-3 px-4">Tri / Draw Budget</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-[#e7dccf] tabular-nums">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#f59e0b]">1. Roadside Chai Tapri</td>
                      <td className="py-3 px-4">₹0 (Start ₹500)</td>
                      <td className="py-3 px-4">Brass samovar, kulhad stack, stools, marigold toran</td>
                      <td className="py-3 px-4">Chai Master, Cashier</td>
                      <td className="py-3 px-4">6,800 tris · 18 DC</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#10b981]">2. Bazaar Kirana Store</td>
                      <td className="py-3 px-4">₹1,400</td>
                      <td className="py-3 px-4">Masala spice shelves, grain sacks, brass weighing scale</td>
                      <td className="py-3 px-4">Cashier, Delivery Rider</td>
                      <td className="py-3 px-4">8,200 tris · 22 DC</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#ec4899]">3. Surat Textile Hub</td>
                      <td className="py-3 px-4">₹6,500</td>
                      <td className="py-3 px-4">Silk bolts, Jacquard power looms, export crate dock</td>
                      <td className="py-3 px-4">Loom Weaver, Export Mgr</td>
                      <td className="py-3 px-4">10,400 tris · 26 DC</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#06b6d4]">4. Bengaluru Tech Park</td>
                      <td className="py-3 px-4">₹22,000</td>
                      <td className="py-3 px-4">Cloud server pods, glass collab bay, brew kiosk</td>
                      <td className="py-3 px-4">Dev Lead, Unicorn CTO</td>
                      <td className="py-3 px-4">11,200 tris · 28 DC</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#facc15]">5. Dalal Street IPO Plaza</td>
                      <td className="py-3 px-4">Prestige (₹45K+)</td>
                      <td className="py-3 px-4">Red carpet arch, brass IPO bell, Golden Bull, helipad</td>
                      <td className="py-3 px-4">Conglomerate Board</td>
                      <td className="py-3 px-4">12,500 tris · 20 DC</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Asset Spec Matrix */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-white">02. 3D Asset &amp; Status Garage Specifications</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-xl bg-[#1e1713] border border-white/10 space-y-2">
                  <h3 className="font-display font-bold text-white">Characters &amp; Rigs</h3>
                  <p className="text-xs text-[#d6c5b3] leading-relaxed">
                    Founder (1,240 tris, 18 bones, CarryStackAnchor socket). Customers (680 tris) and Staff (760 tris)
                    share a 10-bone walk skeleton with instanced color swaps.
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-[#1e1713] border border-white/10 space-y-2">
                  <h3 className="font-display font-bold text-white">Status Garage Vehicles</h3>
                  <p className="text-xs text-[#d6c5b3] leading-relaxed">
                    Hero Cycle (420T) → Auto-Rickshaw (1,150T) → Royal Bullet Bike (980T) → Executive SUV (1,350T) →
                    Tycoon Helicopter + H-Pad (1,650T).
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-[#1e1713] border border-white/10 space-y-2">
                  <h3 className="font-display font-bold text-white">Shaders &amp; Audio</h3>
                  <p className="text-xs text-[#d6c5b3] leading-relaxed">
                    Custom `stylized_gradient_lit.gdshader` using one 256×256 sRGB palette atlas (18 KB). Procedural
                    Web Audio / OGG Vorbis SFX keep audio under 7 MB.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'concept_art' && (
          <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#f59e0b] font-medium">
                  Visual Development Bible · 6 AI-Rendered Low-Poly 3D Dioramas + 16 Isometric Technical Plates
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 [text-wrap:balance]">
                  22 Concept Art Plates
                </h1>
              </div>

              {/* Clean Single-Row Interactive Category Segmented Bar */}
              <div className="flex items-center gap-1 bg-[#1e1713] p-1 rounded-lg border border-white/10 overflow-x-auto shrink-0">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setArtFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      artFilter === cat.id
                        ? 'bg-[#f59e0b] text-[#1a130f] font-semibold'
                        : 'text-[#d6c5b3] hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 22-Plate Responsive Concept Art Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPlates.map((plate) => (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => setLightboxPlate(plate)}
                  className="group text-left rounded-xl overflow-hidden bg-[#1e1713] border border-white/10 hover:border-[#f59e0b]/60 transition-colors flex flex-col focus-visible:outline-2 focus-visible:outline-[#f59e0b]"
                >
                  <div className="aspect-[4/3] w-full bg-[#120d0a] overflow-hidden relative">
                    <ConceptPlateArtwork
                      plate={plate}
                      className="group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#a89582]">
                        <span>{plate.plateNumber}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{plate.categoryLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{plate.medium}</span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-white group-hover:text-[#fde68a] transition-colors">
                        {plate.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#d6c5b3] line-clamp-2 leading-relaxed">{plate.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] font-mono-code text-[#a89582]">
                      <span className="truncate">{plate.polyBudget}</span>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        {plate.palette.slice(0, 4).map((hex) => (
                          <span
                            key={hex}
                            className="w-3 h-3 rounded-sm border border-white/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'godot' && (
          <div className="h-full min-h-[560px] max-w-7xl mx-auto px-6 py-6 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#f59e0b] font-medium">
                  Scaffolded on disk at /godot_project/{GODOT_PROJECT_NAME}/ · {GODOT_SCAFFOLD_FILES.length} Files Ready
                </p>
                <h1 className="font-display text-2xl font-extrabold text-white mt-0.5">
                  Godot 4.3 Project Scaffolding ({GODOT_PROJECT_NAME})
                </h1>
              </div>

              <button
                type="button"
                onClick={handleDownloadGodotZip}
                disabled={zipBusy}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a130f] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>{zipBusy ? 'Packaging ZIP...' : 'Download Godot 4 Project (.zip)'}</span>
              </button>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[480px]">
              {/* File Tree Sidebar */}
              <div className="lg:col-span-4 rounded-xl bg-[#1a1410] border border-white/10 overflow-y-auto max-h-[600px] p-3 space-y-1">
                {GODOT_SCAFFOLD_FILES.map((file) => {
                  const active = file.path === selectedFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedFilePath(file.path)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono-code flex items-center gap-2 transition-colors ${
                        active
                          ? 'bg-[#f59e0b]/20 text-[#fde68a] font-semibold'
                          : 'text-[#d6c5b3] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0 text-[#f59e0b]" />
                      <span className="truncate">{file.path}</span>
                    </button>
                  );
                })}
              </div>

              {/* Code Preview Pane */}
              <div className="lg:col-span-8 rounded-xl bg-[#120e0c] border border-white/10 flex flex-col overflow-hidden max-h-[600px]">
                <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-white/10 bg-[#1a1410]">
                  <div className="min-w-0">
                    <div className="font-mono-code text-xs font-semibold text-[#fde68a] truncate">
                      {GODOT_PROJECT_NAME}/{selectedFile.path}
                    </div>
                    <div className="text-xs text-[#a89582] truncate mt-0.5">{selectedFile.summary}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-xs font-medium text-white whitespace-nowrap shrink-0"
                  >
                    {copiedPath === selectedFile.path ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#86efac]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy File</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="flex-1 overflow-auto p-4 text-xs leading-relaxed font-mono-code text-[#f3e8da] whitespace-pre">
                  {selectedFile.content}
                </pre>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Concept Art Full-Screen Lightbox Inspector */}
      {lightboxPlate && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxPlate(null)}
        >
          <div
            className="w-full max-w-5xl rounded-2xl bg-[#1a130f] border border-white/15 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lg:col-span-8 bg-[#0e0a08] aspect-[4/3] lg:aspect-auto flex items-center justify-center">
              <ConceptPlateArtwork plate={lightboxPlate} className="w-full h-full object-contain" />
            </div>
            <div className="lg:col-span-4 p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-[#f59e0b] font-medium">
                    {lightboxPlate.plateNumber} · {lightboxPlate.categoryLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxPlate(null)}
                    aria-label="Close plate preview"
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-display text-xl font-bold text-white">{lightboxPlate.title}</h3>
                <p className="text-sm text-[#d6c5b3] leading-relaxed">{lightboxPlate.description}</p>

                <div className="space-y-2.5 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <div className="text-[#a89582]">Camera &amp; Framing</div>
                    <div className="text-white mt-0.5">{lightboxPlate.cameraSpec}</div>
                  </div>
                  <div>
                    <div className="text-[#a89582]">Performance &amp; Poly Budget</div>
                    <div className="text-white font-mono-code mt-0.5">{lightboxPlate.polyBudget}</div>
                  </div>
                  <div>
                    <div className="text-[#a89582]">Godot 4 Scene / Script Path</div>
                    <div className="text-[#fde68a] font-mono-code mt-0.5">{lightboxPlate.godotRef}</div>
                  </div>
                  <div>
                    <div className="text-[#a89582] mb-1.5">Color Swatches</div>
                    <div className="flex items-center gap-2">
                      {lightboxPlate.palette.map((hex) => (
                        <div key={hex} className="flex flex-col items-center gap-1">
                          <span
                            className="w-7 h-7 rounded-md border border-white/15"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="text-[10px] font-mono-code text-[#a89582]">{hex}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLightboxPlate(null)}
                className="w-full py-2.5 rounded-lg bg-[#f59e0b] text-[#1a130f] font-semibold text-sm hover:bg-[#fbbf24] transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
