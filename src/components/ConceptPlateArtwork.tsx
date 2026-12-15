import React, { useState } from 'react';
import { ConceptPlate } from '../data/conceptPlates';

interface Props {
  plate: ConceptPlate;
  className?: string;
}

export const ConceptPlateArtwork: React.FC<Props> = ({ plate, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (plate.imageSrc && !imgFailed) {
    return (
      <img
        src={plate.imageSrc}
        alt={plate.title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full bg-[#1e1612] flex items-center justify-center overflow-hidden ${className}`}>
      <VectorConceptSheet kind={plate.svgKind ?? 'founder_rig'} palette={plate.palette} title={plate.title} />
    </div>
  );
};

interface VectorProps {
  kind: NonNullable<ConceptPlate['svgKind']>;
  palette: string[];
  title: string;
}

const IsoGridBackdrop: React.FC<{ bgFrom: string; bgTo: string; id: string }> = ({ bgFrom, bgTo, id }) => (
  <>
    <defs>
      <linearGradient id={`bg_${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={bgFrom} />
        <stop offset="100%" stopColor={bgTo} />
      </linearGradient>
      <pattern id={`grid_${id}`} width="40" height="23.1" patternUnits="userSpaceOnUse">
        <path d="M20 0 L40 11.55 L20 23.1 L0 11.55 Z" fill="none" stroke="rgba(255,244,224,0.06)" strokeWidth="0.8" />
      </pattern>
    </defs>
    <rect width="640" height="480" fill={`url(#bg_${id})`} />
    <rect width="640" height="480" fill={`url(#grid_${id})`} />
  </>
);

const VectorConceptSheet: React.FC<VectorProps> = ({ kind, palette, title }) => {
  const c0 = palette[0] ?? '#F59E0B';
  const c1 = palette[1] ?? '#1B8A8F';
  const c2 = palette[2] ?? '#C85A32';
  const c3 = palette[3] ?? '#16A34A';
  const c4 = palette[4] ?? '#FACC15';

  return (
    <svg
      viewBox="0 0 640 480"
      className="w-full h-full block select-none"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      {kind === 'founder_rig' && (
        <>
          <IsoGridBackdrop id="founder" bgFrom="#2b1e16" bgTo="#16100d" />
          {/* Three turnaround pedestals: Front, 3/4 Iso, Side */}
          {[140, 320, 500].map((cx, idx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="382" rx="68" ry="20" fill="rgba(0,0,0,0.42)" />
              <ellipse cx={cx} cy="378" rx="62" ry="17" fill="#3a281d" stroke="#f59e0b" strokeWidth="1.5" strokeOpacity="0.45" />
              {/* Legs */}
              <rect x={cx - 22} y="302" width="16" height="72" rx="6" fill="#334155" />
              <rect x={cx + 6} y="302" width="16" height="72" rx="6" fill="#1e293b" />
              {/* Kurta */}
              <polygon points={`${cx - 34},220 ${cx + 34},220 ${cx + 42},312 ${cx - 42},312`} fill="#fff7ed" />
              {/* Saffron Nehru Vest */}
              <polygon points={`${cx - 34},218 ${cx + 34},218 ${cx + 36},286 ${cx - 36},286`} fill={c0} />
              <polygon points={`${cx},218 ${cx + 34},218 ${cx + 36},286 ${cx},286`} fill="#c2410c" opacity="0.45" />
              {/* Head & Hair */}
              <polygon points={`${cx - 22},156 ${cx + 22},156 ${cx + 26},198 ${cx},212 ${cx - 26},198`} fill="#c68652" />
              <path d={`M${cx - 25} 166 Q${cx} 134 ${cx + 25} 166 L${cx + 20} 174 L${cx - 20} 174 Z`} fill="#1c1917" />
              {/* Brass Kettle prop on center & right */}
              {idx >= 1 && (
                <g transform={`translate(${cx + 42}, 256)`}>
                  <path d="M-16 24 L-12 -2 L12 -2 L16 24 Z" fill={c3} stroke="#78350f" strokeWidth="1.5" />
                  <ellipse cx="0" cy="-2" rx="12" ry="4" fill="#fde047" />
                  <path d="M12 6 L26 -4" stroke="#f4b942" strokeWidth="5" strokeLinecap="round" />
                  <circle cx="28" cy="-14" r="6" fill="#fffaf0" opacity="0.7" />
                  <circle cx="34" cy="-28" r="9" fill="#fffaf0" opacity="0.5" />
                </g>
              )}
              <text x={cx} y="424" textAnchor="middle" fill="#d6c5b3" fontSize="13" fontFamily="monospace">
                {idx === 0 ? 'FRONT VIEW' : idx === 1 ? '3/4 HERO + KETTLE' : 'CARRY STACK RIG'}
              </text>
            </g>
          ))}
          {/* Joint callout lines */}
          <line x1="358" y1="256" x2="430" y2="128" stroke="#f59e0b" strokeDasharray="4 4" strokeWidth="1.2" />
          <text x="435" y="124" fill="#fde68a" fontSize="12" fontFamily="monospace">CarryStackAnchor (Max 6)</text>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">FOUNDER CHARACTER TURNAROUND · 1,240 TRIS</text>
        </>
      )}

      {kind === 'staff_sheet' && (
        <>
          <IsoGridBackdrop id="staff" bgFrom="#1e242b" bgTo="#13171c" />
          {[
            { x: 105, name: 'CHAI MASTER', col: c0, prop: 'Boiler Ladle' },
            { x: 248, name: 'CASHIER', col: c1, prop: 'Rupee Ledger' },
            { x: 392, name: 'DELIVERY RIDER', col: c2, prop: 'Courier Box' },
            { x: 535, name: 'TECH MANAGER', col: c3, prop: 'KPI Tablet' },
          ].map((role) => (
            <g key={role.name}>
              <ellipse cx={role.x} cy="356" rx="48" ry="15" fill="rgba(0,0,0,0.45)" />
              <polygon points={`${role.x - 26},235 ${role.x + 26},235 ${role.x + 32},346 ${role.x - 32},346`} fill={role.col} />
              <rect x={role.x - 16} y="254" width="32" height="58" rx="4" fill="#fff7ed" opacity="0.9" />
              <circle cx={role.x} cy="196" r="24" fill="#ba7947" />
              <path d={`M${role.x - 24} 184 Q${role.x} 162 ${role.x + 24} 184 Z`} fill={role.col} />
              <rect x={role.x - 42} y="388" width="84" height="22" rx="4" fill="rgba(255,255,255,0.08)" />
              <text x={role.x} y="403" textAnchor="middle" fill="#faf4eb" fontSize="10" fontWeight="700">{role.name}</text>
              <text x={role.x} y="428" textAnchor="middle" fill="#a8a29e" fontSize="11" fontFamily="monospace">{role.prop}</text>
            </g>
          ))}
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">AUTOMATED STAFF ROLES · COLOR-CODED SILHOUETTES</text>
        </>
      )}

      {kind === 'customers_vip' && (
        <>
          <IsoGridBackdrop id="cust" bgFrom="#251923" bgTo="#140e14" />
          {[
            { x: 120, label: 'COMMUTER', col: c2, vip: false },
            { x: 255, label: 'SARI SHOPPER', col: c3, vip: false },
            { x: 390, label: 'STUDENT', col: '#10b981', vip: false },
            { x: 525, label: 'VIP 5x GUEST', col: c0, vip: true },
          ].map((p) => (
            <g key={p.label}>
              <ellipse cx={p.x} cy="364" rx={p.vip ? 58 : 44} ry={p.vip ? 18 : 13} fill={p.vip ? 'rgba(250,204,21,0.28)' : 'rgba(0,0,0,0.4)'} />
              {p.vip && (
                <>
                  <ellipse cx={p.x} cy="132" rx="34" ry="10" fill="none" stroke="#facc15" strokeWidth="5" />
                  <text x={p.x} y="106" textAnchor="middle" fill="#facc15" fontSize="15" fontWeight="800">5× BONUS</text>
                </>
              )}
              <polygon points={`${p.x - 24},232 ${p.x + 24},232 ${p.x + 32},356 ${p.x - 32},356`} fill={p.col} />
              {p.vip && <path d={`M${p.x - 26} 238 L${p.x + 28} 296 L${p.x + 14} 308 L${p.x - 30} 252 Z`} fill="#f59e0b" />}
              <circle cx={p.x} cy="194" r="23" fill="#b77544" />
              {p.vip && <rect x={p.x - 16} y="188" width="32" height="9" rx="2" fill="#18181b" />}
              {/* Patience ring */}
              <circle cx={p.x} cy="152" r="10" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
              <path d={`M${p.x} 142 A10 10 0 1 1 ${p.x - 8} 158`} fill="none" stroke={p.vip ? '#facc15' : '#22c55e'} strokeWidth="3" />
              <text x={p.x} y="410" textAnchor="middle" fill="#faf4eb" fontSize="11" fontWeight="700">{p.label}</text>
            </g>
          ))}
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">CUSTOMER QUEUE ARCHETYPES &amp; VIP RUSH SILHOUETTE</text>
        </>
      )}

      {kind === 'garage_cycle_auto' && (
        <>
          <IsoGridBackdrop id="g12" bgFrom="#1c2721" bgTo="#111714" />
          {/* Left: Hero Cycle */}
          <g transform="translate(155, 290)">
            <ellipse cx="0" cy="64" rx="92" ry="22" fill="rgba(0,0,0,0.4)" />
            <circle cx="-54" cy="36" r="28" fill="none" stroke="#1f2024" strokeWidth="7" />
            <circle cx="54" cy="36" r="28" fill="none" stroke="#1f2024" strokeWidth="7" />
            <path d="M-54 36 L-8 -10 L44 -10 L54 36 M-8 -10 L10 36 L-54 36" fill="none" stroke={c2} strokeWidth="6" strokeLinejoin="round" />
            <path d="M44 -10 L40 -34 L56 -38" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
            <text x="0" y="108" textAnchor="middle" fill="#faf4eb" fontSize="13" fontWeight="700">TIER 1 · HERO CYCLE (420 TRIS)</text>
          </g>
          {/* Right: Iconic Green & Yellow Indian Auto-Rickshaw */}
          <g transform="translate(455, 275)">
            <ellipse cx="0" cy="78" rx="126" ry="30" fill="rgba(0,0,0,0.45)" />
            {/* Auto yellow canopy */}
            <polygon points="-84,-24 62,-24 88,18 -92,18" fill={c1} />
            <polygon points="62,-24 88,18 52,18 32,-24" fill="#eab308" />
            {/* Auto green lower hull */}
            <polygon points="-92,18 98,18 106,54 -96,54" fill={c0} />
            {/* Windshield */}
            <polygon points="36,-16 74,-16 86,16 44,16" fill="#7dd3fc" opacity="0.85" />
            {/* Headlight & Wheels */}
            <circle cx="102" cy="36" r="9" fill="#fef08a" />
            <circle cx="76" cy="58" r="18" fill="#18181b" stroke="#64748b" strokeWidth="3" />
            <circle cx="-58" cy="58" r="18" fill="#18181b" stroke="#64748b" strokeWidth="3" />
            <text x="0" y="122" textAnchor="middle" fill="#faf4eb" fontSize="13" fontWeight="700">TIER 2 · AUTO-RICKSHAW (1,150 TRIS)</text>
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">STATUS GARAGE TIERS 1–2 · STREET HUSTLE UPGRADES</text>
        </>
      )}

      {kind === 'garage_bullet_suv' && (
        <>
          <IsoGridBackdrop id="g34" bgFrom="#241c1b" bgTo="#131012" />
          {/* Left: Royal Bullet Bike */}
          <g transform="translate(165, 290)">
            <ellipse cx="0" cy="64" rx="102" ry="24" fill="rgba(0,0,0,0.45)" />
            <circle cx="-58" cy="34" r="30" fill="none" stroke="#18181b" strokeWidth="11" />
            <circle cx="60" cy="34" r="30" fill="none" stroke="#18181b" strokeWidth="11" />
            <rect x="-32" y="6" width="66" height="32" rx="6" fill="#cbd5e1" />
            <path d="M-26 -14 Q16 -34 44 -6 L28 12 L-24 12 Z" fill={c0} />
            <rect x="-76" y="28" width="96" height="9" rx="4" fill="#e2e8f0" />
            <circle cx="70" cy="-6" r="10" fill="#fef08a" />
            <text x="0" y="108" textAnchor="middle" fill="#faf4eb" fontSize="13" fontWeight="700">TIER 3 · ROYAL BULLET (980 TRIS)</text>
          </g>
          {/* Right: Executive SUV */}
          <g transform="translate(455, 285)">
            <ellipse cx="0" cy="68" rx="142" ry="28" fill="rgba(0,0,0,0.5)" />
            <polygon points="-112,8 -82,-42 46,-42 82,8" fill="#334155" />
            <polygon points="-76,-34 38,-34 66,4 -96,4" fill={c4} opacity="0.72" />
            <rect x="-124" y="4" width="248" height="46" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="2" />
            <rect x="114" y="16" width="12" height="24" rx="2" fill={c3} />
            <circle cx="-74" cy="52" r="22" fill="#0f172a" stroke="#94a3b8" strokeWidth="4" />
            <circle cx="74" cy="52" r="22" fill="#0f172a" stroke="#94a3b8" strokeWidth="4" />
            <text x="0" y="112" textAnchor="middle" fill="#faf4eb" fontSize="13" fontWeight="700">TIER 4 · EXECUTIVE SUV (1,350 TRIS)</text>
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">STATUS GARAGE TIERS 3–4 · METALLIC SPECULAR STUDY</text>
        </>
      )}

      {kind === 'garage_helicopter' && (
        <>
          <IsoGridBackdrop id="g5" bgFrom="#12242c" bgTo="#0d151c" />
          {/* Rooftop Helipad */}
          <ellipse cx="320" cy="348" rx="196" ry="56" fill="#334155" stroke={c1} strokeWidth="6" />
          <ellipse cx="320" cy="348" rx="146" ry="40" fill="none" stroke={c1} strokeWidth="3" strokeDasharray="12 8" />
          <text x="320" y="362" textAnchor="middle" fill="#facc15" fontSize="48" fontWeight="800" opacity="0.55">H</text>
          {/* Corporate Helicopter */}
          <g transform="translate(320, 232)">
            {/* Skids */}
            <path d="M-76 92 L96 92 M-42 64 L-52 92 M46 64 L56 92" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
            {/* Tail Boom */}
            <polygon points="-64,-6 -210,-16 -222,-46 -196,-48 -182,-18 -64,18" fill={c0} />
            <circle cx="-206" cy="-34" r="18" fill="none" stroke={c1} strokeWidth="4" />
            {/* Fuselage & Cockpit */}
            <ellipse cx="14" cy="14" rx="112" ry="52" fill={c0} />
            <path d="M22 -34 Q112 -32 122 14 Q112 46 22 44 Z" fill={c3} opacity="0.82" />
            <rect x="-80" y="6" width="176" height="10" fill={c1} />
            {/* Spinning Main Rotor */}
            <rect x="-12" y="-62" width="24" height="28" fill="#cbd5e1" />
            <ellipse cx="0" cy="-62" rx="220" ry="14" fill="rgba(250,204,21,0.22)" stroke={c1} strokeWidth="2.5" />
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">STATUS GARAGE TIER 5 · TYCOON HELICOPTER (+120% BONUS)</text>
        </>
      )}

      {kind === 'props_tapri' && (
        <>
          <IsoGridBackdrop id="ptapri" bgFrom="#2a1d15" bgTo="#18110d" />
          {/* 4 Modular Asset Cards inside Plate */}
          {/* 1. Brass Boiler */}
          <g transform="translate(150, 200)">
            <ellipse cx="0" cy="64" rx="54" ry="16" fill="rgba(0,0,0,0.35)" />
            <path d="M-36 56 L-44 0 L-22 -36 L22 -36 L44 0 L36 56 Z" fill={c0} />
            <ellipse cx="0" cy="-36" rx="22" ry="7" fill="#fef08a" />
            <circle cx="0" cy="-58" r="11" fill="#fffaf0" opacity="0.7" />
            <circle cx="14" cy="-78" r="15" fill="#fffaf0" opacity="0.45" />
            <text x="0" y="96" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">BRASS SAMOVAR (520T)</text>
          </g>
          {/* 2. Kulhad Cup Pyramid */}
          <g transform="translate(340, 210)">
            {[-28, 0, 28].map((ox) => (
              <polygon key={ox} points={`${ox - 12},48 ${ox + 12},48 ${ox + 16},12 ${ox - 16},12`} fill={c1} stroke="#7c2d12" strokeWidth="1" />
            ))}
            {[-14, 14].map((ox) => (
              <polygon key={ox} points={`${ox - 12},12 ${ox + 12},12 ${ox + 16},-24 ${ox - 16},-24`} fill={c1} stroke="#7c2d12" strokeWidth="1" />
            ))}
            <polygon points="-12,-24 12,-24 16,-60 -16,-60" fill="#d97745" stroke="#7c2d12" strokeWidth="1" />
            <text x="0" y="86" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">KULHAD STACK (180T)</text>
          </g>
          {/* 3. Glowing Floor Pad */}
          <defs>
            <linearGradient id="padGlow" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g transform="translate(520, 224)">
            <ellipse cx="0" cy="24" rx="64" ry="26" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" strokeWidth="5" />
            <ellipse cx="0" cy="24" rx="42" ry="16" fill="#f59e0b" opacity="0.45" />
            <rect x="-56" y="-44" width="112" height="68" fill="url(#padGlow)" opacity="0.45" />
            <text x="0" y="72" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">FLOOR PAD (96T)</text>
          </g>
          {/* 4. Marigold Toran Strip */}
          <g transform="translate(320, 386)">
            <path d="M-240 -26 Q-120 20 0 -26 Q120 20 240 -26" fill="none" stroke="#15803d" strokeWidth="5" />
            {Array.from({ length: 13 }).map((_, i) => {
              const x = -240 + i * 40;
              const y = -26 + Math.sin((i % 6) * (Math.PI / 6)) * 22;
              return <circle key={i} cx={x} cy={y} r="10" fill={i % 2 === 0 ? c4 : '#facc15'} />;
            })}
            <text x="0" y="40" textAnchor="middle" fill="#d6c5b3" fontSize="12" fontFamily="monospace">MODULAR MARIGOLD TORAN INSTANCED GARLAND</text>
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">ZONE 1 ASSET SHEET · CHAI TAPRI MODULAR PROPS</text>
        </>
      )}

      {kind === 'props_kirana' && (
        <>
          <IsoGridBackdrop id="pkirana" bgFrom="#261c17" bgTo="#16100d" />
          {/* Spice Rack */}
          <g transform="translate(170, 240)">
            <rect x="-78" y="-104" width="156" height="172" rx="6" fill="#5d371c" />
            {[0, 1, 2].map((r) => (
              <g key={r}>
                <rect x="-68" y={-90 + r * 54} width="136" height="8" fill="#9c6234" />
                {[0, 1, 2, 3].map((c) => (
                  <rect
                    key={c}
                    x={-58 + c * 34}
                    y={-122 + r * 54}
                    width="22"
                    height="32"
                    rx="4"
                    fill={[c1, c2, c3, '#facc15'][(r + c) % 4]}
                  />
                ))}
              </g>
            ))}
            <text x="0" y="106" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">MASALA SHELF (640T)</text>
          </g>
          {/* Grain Sacks */}
          <g transform="translate(360, 270)">
            <ellipse cx="-26" cy="24" rx="34" ry="44" fill={c0} />
            <ellipse cx="26" cy="30" rx="36" ry="42" fill="#cfa06e" />
            <ellipse cx="0" cy="-8" rx="32" ry="38" fill="#e5be91" />
            <text x="0" y="102" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">BASMATI SACKS (160T)</text>
          </g>
          {/* Brass Weighing Scale */}
          <g transform="translate(520, 260)">
            <rect x="-36" y="48" width="72" height="14" rx="3" fill="#9c6234" />
            <rect x="-6" y="-44" width="12" height="92" fill="#f4b942" />
            <rect x="-64" y="-42" width="128" height="7" fill="#f4b942" />
            <path d="M-56 -35 L-72 8 L-40 8 Z" fill="none" stroke="#fde047" strokeWidth="2" />
            <path d="M56 -35 L40 8 L72 8 Z" fill="none" stroke="#fde047" strokeWidth="2" />
            <ellipse cx="-56" cy="10" rx="22" ry="6" fill="#f4b942" />
            <ellipse cx="56" cy="10" rx="22" ry="6" fill="#f4b942" />
            <text x="0" y="100" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">BRASS SCALE (310T)</text>
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">ZONE 2 ASSET SHEET · KIRANA STORE PROPS &amp; RACKS</text>
        </>
      )}

      {kind === 'props_surat' && (
        <>
          <IsoGridBackdrop id="psurat" bgFrom="#261922" bgTo="#150f16" />
          {/* Power Loom Isometric Box */}
          <g transform="translate(200, 250)">
            <polygon points="-96,26 0,72 96,26 0,-20" fill="#1b8a8f" />
            <polygon points="-96,26 0,72 0,14 -96,-32" fill="#136a6e" />
            <polygon points="96,26 0,72 0,14 96,-32" fill="#22a5ab" />
            <polygon points="-64,-12 0,18 64,-12 0,-42" fill={c0} />
            <rect x="-80" y="-76" width="12" height="60" fill="#dfa874" />
            <rect x="68" y="-76" width="12" height="60" fill="#dfa874" />
            <rect x="-80" y="-78" width="160" height="12" fill="#facc15" />
            <text x="0" y="114" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">JACQUARD POWER LOOM (860T)</text>
          </g>
          {/* Stacked Silk Bolts */}
          <g transform="translate(475, 250)">
            {[
              { y: 26, col: c0 },
              { y: -4, col: c1 },
              { y: -34, col: c2 },
              { y: -64, col: '#10b981' },
            ].map((b) => (
              <g key={b.y}>
                <rect x="-78" y={b.y} width="156" height="24" rx="12" fill={b.col} />
                <ellipse cx="76" cy={b.y + 12} rx="8" ry="12" fill="#fff7ed" opacity="0.4" />
              </g>
            ))}
            <text x="0" y="96" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">SILK FABRIC BOLTS (220T)</text>
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">ZONE 3 ASSET SHEET · SURAT TEXTILE LOOMS &amp; SILK</text>
        </>
      )}

      {kind === 'props_tech' && (
        <>
          <IsoGridBackdrop id="ptech" bgFrom="#132229" bgTo="#0d1419" />
          {/* Glowing Server Racks */}
          {[135, 225, 315].map((x, idx) => (
            <g key={x} transform={`translate(${x}, 250)`}>
              <rect x="-32" y="-110" width="64" height="184" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="2" />
              {[0, 1, 2, 3, 4].map((slot) => (
                <rect
                  key={slot}
                  x="-22"
                  y={-94 + slot * 32}
                  width="44"
                  height="10"
                  rx="2"
                  fill={slot === idx ? '#facc15' : c0}
                />
              ))}
            </g>
          ))}
          <text x="225" y="370" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">CLOUD SERVER PODS (480T)</text>
          {/* Terracotta Pavilion + Palm */}
          <g transform="translate(495, 250)">
            <rect x="-72" y="-92" width="144" height="164" rx="4" fill={c1} />
            <rect x="-56" y="-66" width="112" height="114" fill={c4} opacity="0.72" />
            <line x1="-56" y1="-20" x2="56" y2="-20" stroke="#1e293b" strokeWidth="3" />
            <line x1="0" y1="-66" x2="0" y2="48" stroke="#1e293b" strokeWidth="3" />
            <text x="0" y="114" textAnchor="middle" fill="#faf4eb" fontSize="12" fontFamily="monospace">TERRACOTTA GLASS BAY</text>
          </g>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">ZONE 4 ASSET SHEET · BENGALURU TECH PARK MODULES</text>
        </>
      )}

      {kind === 'event_vip_rush' && (
        <>
          <IsoGridBackdrop id="evip" bgFrom="#2d1914" bgTo="#160d0b" />
          {/* Red Carpet & Spotlight */}
          <polygon points="150,420 490,420 410,160 230,160" fill={c1} opacity="0.85" />
          <polygon points="175,420 190,420 245,160 238,160" fill={c0} />
          <polygon points="465,420 450,420 395,160 402,160" fill={c0} />
          {/* VIP Figure + Timer */}
          <circle cx="320" cy="200" r="30" fill="#c68652" />
          <rect x="298" y="192" width="44" height="12" rx="3" fill="#18181b" />
          <polygon points="282,238 358,238 368,365 272,365" fill="#fffbeb" />
          <path d="M282 242 L362 320 L344 338 L276 268 Z" fill="#f59e0b" />
          <ellipse cx="320" cy="144" rx="46" ry="12" fill="none" stroke="#facc15" strokeWidth="6" />
          {/* Floating 5x Cash Stacks */}
          <rect x="448" y="210" width="128" height="62" rx="10" fill="#14532d" stroke="#22c55e" strokeWidth="2" />
          <text x="512" y="238" textAnchor="middle" fill="#86efac" fontSize="12" fontWeight="700">VIP RUSH</text>
          <text x="512" y="259" textAnchor="middle" fill="#facc15" fontSize="18" fontWeight="800">5× ₹ PAYOUT</text>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">RISK EVENT CONCEPT · VIP POLITICIAN / CELEBRITY RUSH</text>
        </>
      )}

      {kind === 'event_shark_deal' && (
        <>
          <IsoGridBackdrop id="eshark" bgFrom="#13202a" bgTo="#0c1319" />
          {/* Modal Frame Mockup */}
          <rect x="86" y="88" width="468" height="316" rx="16" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="320" y="132" textAnchor="middle" fill="#facc15" fontSize="20" fontWeight="800">ANGEL INVESTOR PITCH · 10s</text>
          <text x="320" y="158" textAnchor="middle" fill="#cbd5e1" fontSize="13">Lock the needle in the Gold Sweet Spot for 2.4× Seed Cash</text>
          {/* Negotiation Meter Track */}
          <rect x="128" y="206" width="384" height="44" rx="10" fill="#7f1d1d" />
          <rect x="218" y="206" width="204" height="44" fill="#065f46" />
          <rect x="288" y="206" width="64" height="44" fill="#f59e0b" />
          {/* Needle */}
          <polygon points="320,186 332,204 308,204" fill="#ffffff" />
          <rect x="317" y="202" width="6" height="52" fill="#ffffff" />
          {/* Zone Labels */}
          <text x="172" y="274" textAnchor="middle" fill="#fca5a5" fontSize="11" fontFamily="monospace">WALKOUT (0.3×)</text>
          <text x="320" y="274" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="700" fontFamily="monospace">ALL-SHARK (2.4× + 12 GEMS)</text>
          <text x="468" y="274" textAnchor="middle" fill="#fca5a5" fontSize="11" fontFamily="monospace">TOO GREEDY</text>
          {/* CTA Button */}
          <rect x="210" y="314" width="220" height="52" rx="10" fill="#f59e0b" />
          <text x="320" y="346" textAnchor="middle" fill="#1b1410" fontSize="16" fontWeight="800">CLOSE DEAL NOW</text>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">RISK EVENT CONCEPT · SHARK DEAL NEGOTIATION UI</text>
        </>
      )}

      {kind === 'event_festival_surge' && (
        <>
          <IsoGridBackdrop id="efest" bgFrom="#3b1d12" bgTo="#1d0d1a" />
          {/* Warm Festive Burst & Diyas */}
          <circle cx="320" cy="210" r="136" fill="#ff8c1a" opacity="0.16" />
          <circle cx="320" cy="210" r="88" fill="#facc15" opacity="0.22" />
          {/* Clay Diya Lamps */}
          {[140, 320, 500].map((dx) => (
            <g key={dx} transform={`translate(${dx}, 325)`}>
              <path d="M-46 0 Q0 42 46 0 Z" fill="#c2653b" />
              <ellipse cx="0" cy="0" rx="46" ry="11" fill="#9a3412" />
              <path d="M0 -52 Q22 -16 0 -2 Q-22 -16 0 -52 Z" fill="#facc15" />
              <path d="M0 -34 Q11 -12 0 -4 Q-11 -12 0 -34 Z" fill="#fffbeb" />
            </g>
          ))}
          {/* Holi & Confetti Particles */}
          {[
            [110, 120, c1], [190, 160, c2], [260, 110, c3], [390, 125, c4],
            [470, 170, c1], [540, 115, c0], [230, 230, c4], [420, 220, c1],
          ].map(([x, y, col], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={8 + (i % 3) * 4} fill={col as string} opacity="0.82" />
          ))}
          <text x="320" y="422" textAnchor="middle" fill="#fde68a" fontSize="15" fontWeight="700">DIWALI · HOLI · CRICKET MATCH DAY — 2× FOOTFALL &amp; REVENUE</text>
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">LIVE-OPS SURGE · ATMOSPHERIC LIGHTING &amp; PETALS</text>
        </>
      )}

      {kind === 'ui_mobile_hud' && (
        <>
          <IsoGridBackdrop id="uhud" bgFrom="#191614" bgTo="#0e0c0b" />
          {/* Mobile 9:16 Wireframe in Center */}
          <rect x="200" y="54" width="240" height="396" rx="22" fill="#2c221b" stroke="#f59e0b" strokeWidth="2.5" />
          {/* Top Currency Cluster */}
          <rect x="214" y="72" width="128" height="34" rx="8" fill="#14100d" />
          <text x="230" y="94" fill="#86efac" fontSize="14" fontWeight="800" fontFamily="monospace">₹12.4K</text>
          <rect x="350" y="72" width="76" height="34" rx="8" fill="#14100d" />
          <text x="388" y="94" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700" fontFamily="monospace">45 G</text>
          {/* Clear 85% Playfield indicator */}
          <rect x="220" y="122" width="200" height="194" rx="10" fill="rgba(245,158,11,0.08)" stroke="#f59e0b" strokeDasharray="5 5" />
          <text x="320" y="214" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">85%+ UNOBSTRUCTED</text>
          <text x="320" y="234" textAnchor="middle" fill="#d6c5b3" fontSize="11">3D ISOMETRIC PLAYFIELD</text>
          {/* Floating Thumbstick */}
          <circle cx="284" cy="378" r="38" fill="rgba(255,255,255,0.08)" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="298" cy="366" r="16" fill="#f59e0b" />
          {/* Quick Boost Button */}
          <rect x="364" y="354" width="58" height="48" rx="10" fill="#16a34a" />
          <text x="393" y="382" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">2× AD</text>
          {/* Callout Labels */}
          <text x="460" y="94" fill="#d6c5b3" fontSize="12" fontFamily="monospace">← Perimeter HUD</text>
          <text x="460" y="382" fill="#d6c5b3" fontSize="12" fontFamily="monospace">← Rewarded Boost</text>
          <text x="40" y="382" fill="#d6c5b3" fontSize="12" fontFamily="monospace">Floating Joystick →</text>
          <text x="32" y="36" fill="#faf4eb" fontSize="15" fontWeight="700">MOBILE ERGONOMICS · ONE-HANDED HUD WIREFRAME</text>
        </>
      )}

      {kind === 'ui_calendar_monetization' && (
        <>
          <IsoGridBackdrop id="umon" bgFrom="#1d1824" bgTo="#110e16" />
          {/* Top Row: 7-Day Login Calendar */}
          <text x="48" y="92" fill="#fde68a" fontSize="13" fontWeight="700" fontFamily="monospace">7-DAY LOGIN RETENTION STREAK</text>
          {['D1 ₹5K', 'D2 25G', 'D3 SPEED', 'D4 ₹15K', 'D5 60G', 'D6 ₹35K', 'D7 MGR'].map((lbl, idx) => (
            <g key={lbl} transform={`translate(${48 + idx * 78}, 108)`}>
              <rect width="70" height="72" rx="8" fill={idx === 6 ? '#7c3aed' : idx === 0 ? '#16a34a' : '#272033'} stroke="#f59e0b" strokeOpacity={idx === 6 ? 0.9 : 0.35} />
              <text x="35" y="42" textAnchor="middle" fill="#faf4eb" fontSize="10" fontWeight="700">{lbl}</text>
            </g>
          ))}
          {/* Bottom Row: UPI-Friendly IAP Packs */}
          <text x="48" y="232" fill="#86efac" fontSize="13" fontWeight="700" fontFamily="monospace">UPI-FRIENDLY HYBRID MONETIZATION TIERS</text>
          {[
            { x: 48, title: 'STARTER HUSTLE', price: '₹29', sub: '2× Speed + 100G', col: '#16a34a' },
            { x: 236, title: 'NO FORCED ADS', price: '₹79', sub: 'Zero Interstitials', col: '#2563eb' },
            { x: 424, title: 'TYCOON VIP PASS', price: '₹149', sub: '6h Cap + 1.5× Cash', col: '#d97706' },
          ].map((pack) => (
            <g key={pack.title} transform={`translate(${pack.x}, 250)`}>
              <rect width="170" height="162" rx="12" fill="#231c2e" stroke={pack.col} strokeWidth="2" />
              <text x="85" y="38" textAnchor="middle" fill="#faf4eb" fontSize="12" fontWeight="700">{pack.title}</text>
              <text x="85" y="88" textAnchor="middle" fill="#facc15" fontSize="30" fontWeight="800" fontFamily="monospace">{pack.price}</text>
              <text x="85" y="132" textAnchor="middle" fill="#cbd5e1" fontSize="11">{pack.sub}</text>
            </g>
          ))}
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">LIVE-OPS RETENTION &amp; INDIA-FIRST UPI STORE FLOW</text>
        </>
      )}

      {kind === 'tech_shader_budget' && (
        <>
          <IsoGridBackdrop id="tshad" bgFrom="#171b21" bgTo="#0e1115" />
          {/* Left: 256x256 Shared Gradient Palette Atlas */}
          <text x="48" y="96" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">MASTER PALETTE ATLAS (256×256 sRGB · 18 KB)</text>
          <g transform="translate(48, 112)">
            {['#F59E0B', '#FF8C1A', '#C2653B', '#1B8A8F', '#15803D', '#DC2626', '#EC4899', '#06B6D4'].map((hex, i) => (
              <g key={hex} transform={`translate(${(i % 4) * 66}, ${Math.floor(i / 4) * 66})`}>
                <rect width="60" height="60" rx="6" fill={hex} />
                <text x="30" y="35" textAnchor="middle" fill="#18120e" fontSize="10" fontWeight="700" fontFamily="monospace">{hex}</text>
              </g>
            ))}
          </g>
          {/* Right: APK Size Breakdown Bar (< 75 MB cap) */}
          <text x="348" y="96" fill="#86efac" fontSize="12" fontWeight="700" fontFamily="monospace">ANDROID AAB BUDGET (42 MB / 75 MB CAP)</text>
          {[
            { y: 120, label: 'Godot 4 Mobile Core', mb: '18 MB', w: 130, col: '#38bdf8' },
            { y: 164, label: 'Low-Poly 3D Zones (.glb)', mb: '11 MB', w: 85, col: '#f59e0b' },
            { y: 208, label: 'UI & Palette Atlases', mb: '6 MB', w: 50, col: '#10b981' },
            { y: 252, label: 'OGG SFX & Music Loops', mb: '7 MB', w: 58, col: '#ec4899' },
          ].map((row) => (
            <g key={row.label} transform={`translate(348, ${row.y})`}>
              <text x="0" y="0" fill="#e2e8f0" fontSize="11">{row.label}</text>
              <rect x="0" y="10" width="244" height="14" rx="4" fill="#273140" />
              <rect x="0" y="10" width={row.w} height="14" rx="4" fill={row.col} />
              <text x="244" y="0" textAnchor="end" fill="#facc15" fontSize="11" fontFamily="monospace">{row.mb}</text>
            </g>
          ))}
          {/* Bottom Performance KPI strip */}
          <rect x="48" y="318" width="544" height="106" rx="12" fill="#1e2530" stroke="#334155" />
          {[
            { x: 138, val: '60 FPS', lbl: 'Snapdragon 680' },
            { x: 320, val: '< 85', lbl: 'Draw Calls / Frame' },
            { x: 502, val: '< 4.2s', lbl: 'Cold Boot Target' },
          ].map((k) => (
            <g key={k.lbl}>
              <text x={k.x} y="366" textAnchor="middle" fill="#facc15" fontSize="24" fontWeight="800" fontFamily="monospace">{k.val}</text>
              <text x={k.x} y="394" textAnchor="middle" fill="#cbd5e1" fontSize="12">{k.lbl}</text>
            </g>
          ))}
          <text x="32" y="42" fill="#faf4eb" fontSize="16" fontWeight="700">TECHNICAL BLUEPRINT · SHADER ATLAS &amp; APK BUDGET</text>
        </>
      )}
    </svg>
  );
};
