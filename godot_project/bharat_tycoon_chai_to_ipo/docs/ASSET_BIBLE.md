# Asset Bible & Technical Spec — Bharat Tycoon: Chai to IPO

## Polycount & Draw-Call Budgets (Snapdragon 680 — 60 FPS)
- **Protagonist Founder**: 1,100–1,400 tris, 18 bones, single shared gradient material.
- **Customers & Staff NPCs**: 650–850 tris, GPU-friendly vertex-sway / simple 10-bone walk cycle.
- **Hero Zone Props** (Brass Boiler, Loom, Server Rack, Golden Bull): 450–900 tris each.
- **Status Garage Vehicles**:
  - Cycle (420 tris) · Auto-Rickshaw (1,150 tris) · Bullet Bike (980 tris) · Executive SUV (1,350 tris) · Helicopter (1,650 tris).
- **Texture Budget**:
  - 1× Master Color Palette Atlas (256×256 sRGB, ~18 KB compressed)
  - 1× UI Icon & Signage Atlas (1024×1024 ASTC 4×4, ~1 MB)
  - Total 3D + Audio + Code Package Size Target: **~42 MB compressed AAB** (well below 75 MB cap).

## Procedural & Mobile Audio Manifest
- `sfx_kulhad_serve.ogg` (pitch ±8%), `sfx_cash_stack_pickup.ogg`, `sfx_pad_tick.ogg`, `sfx_pad_complete.ogg`, `sfx_vip_horn.ogg`, `sfx_ipo_bell.ogg`.
