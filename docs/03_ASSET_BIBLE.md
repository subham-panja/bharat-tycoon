# 3D Asset Bible & Technical Art Spec: Bharat Tycoon — Chai to IPO

**Art Direction:** Stylized Low-Poly 3D, vibrant sunlit Indian color palette, beveled geometric silhouettes, zero photorealistic noise, flat/gradient vertex shading via `shaders/stylized_gradient_lit.gdshader`.  
**Performance Target:** Locked **60 FPS** on Snapdragon 680 / Helio G85 (4GB RAM), **30+ FPS** on 3GB RAM devices, **< 75 MB** total APK/AAB.

---

## 1. Master Color Palette (`palette_bharat_256.png`)

All 3D environment meshes, characters, and vehicles sample UV-mapped gradient swatches from a single `256×256` sRGB PNG atlas so entire zones batch cleanly into minimal draw calls:

| Swatch Name | Hex Code | Primary Usage |
| :--- | :--- | :--- |
| **Tapri Saffron** | `#FF7A1A` | Awnings, Founder vest, Diwali highlights, primary CTA |
| **Chai Amber** | `#C46A28` | Brewed tea, terracotta kulhads, warm wood trim |
| **Marigold Gold** | `#F4B400` | Garlands, brass samovar kettle, VIP halo, IPO Bell |
| **Rupee Emerald** | `#16A34A` | Cash stacks, glowing floor upgrade pads, stock ticker |
| **Bazaar Teal** | `#0E7490` | Kirana walls, auto-rickshaw accents, Bengaluru glass |
| **Surat Magenta** | `#B81D68` | Silk bolts, festive awnings, Holi particles |
| **Sandstone Cream** | `#E6C29F` | Courtyard plinths, heritage facades, stucco walls |
| **Road Asphalt** | `#3B3F46` | Street curbs, tires, shadow base tones |
| **Royal Indigo** | `#1E293B` | UI panels, VIP suit jackets, dark metallic trim |

---

## 2. Rendering & Triangle Budgets

| Category | Max Triangles / Asset | Active Instances | Shared Material |
| :--- | :--- | :--- | :--- |
| **Player (Founder)** | 1,400 tris | 1 | `mat_bharat_palette.tres` |
| **Staff Worker (4 roles)** | 1,000 tris | 4–8 | `mat_bharat_palette.tres` |
| **Customer / VIP** | 850 tris | 10–18 (pooled) | `mat_bharat_palette.tres` |
| **Garage Vehicle (5 tiers)** | 1,600–2,400 tris | 1 active | `mat_bharat_palette.tres` |
| **Zone Core Building** | 4,500–6,500 tris | 1 active | `mat_bharat_palette.tres` |
| **Modular Props (Crate, Stool, Kettle)** | 120–450 tris | Instanced via MultiMesh | `mat_bharat_palette.tres` |
| **Total Visible Scene Budget** | **<= 32,000 tris** | **< 55 Draw Calls** | Single directional sun + hemisphere shader |

---

## 3. Character & Staff Manifest (`assets/models/characters/`)
*Visual Reference: `concept/10_characters_staff_vip_lineup.jpg`*

1. **`founder.glb`** — Energetic young Indian entrepreneur in rolled-sleeve white kurta, saffron Nehru waistcoat (upgradable to Golden Kettle skin / Executive Suit at late stages), dark trousers, sneakers. Includes carry-stack socket on chest/hands.
2. **`staff_chai_master.glb`** — Cheerful tapri master in striped apron holding a steaming brass kettle.
3. **`staff_cashier.glb`** — Sharp Kirana/retail cashier with glasses, ledger tablet, and collared shirt.
4. **`staff_delivery_rider.glb`** — Express courier wearing an orange/teal helmet and insulated backpack.
5. **`staff_manager.glb`** — Bengaluru tech lead / executive in tailored blazer carrying a laptop.
6. **`customer_base.glb`** — 3 tint-swapped street & office commuter variants (college student, office worker, bazaar shopper) sharing one rig (`Walk`, `IdleWait`, `HappyExit`, `AngryExit`).
7. **`vip_politician.glb`** — Crisp white kurta-pajama + marigold garland + dark sunglasses + rotating golden overhead halo ring.

---

## 4. Lifestyle & Status Garage Vehicles (`assets/models/vehicles/`)
*Visual Reference: `concept/11_status_garage_vehicles.jpg`*

| Tier | File Name | Visual Notes | Tri Budget |
| :--- | :--- | :--- | :--- |
| 1 | `garage_01_cycle.glb` | Classic black steel Hero roadster bicycle with front basket & brass bell | 1,100 |
| 2 | `garage_02_auto_rickshaw.glb` | Iconic black-and-yellow three-wheeler auto with marigold tassel | 1,650 |
| 3 | `garage_03_bullet_bike.glb` | Royal cruiser motorcycle with chrome tank & upright handlebars | 1,850 |
| 4 | `garage_04_executive_suv.glb` | Glossy white/gold luxury SUV with roof rack & LED headlights | 2,100 |
| 5 | `garage_05_helicopter.glb` | Sleek gold-and-navy corporate helicopter with animated rotor blades | 2,400 |

---

## 5. Risk Event & Interactive Props (`assets/models/props/`)
*Visual Reference: `concept/12_risk_events_diwali_investor_van.jpg`*

- **`investor_van.glb`** — Armored white-and-emerald cash drop van with roof beacon and glowing `₹` emblem on side doors.
- **`cash_stack_inr.glb`** — Stacked emerald/gold rupee note bundle (instanced via `MultiMeshInstance3D` for zero-GC cash piles).
- **`floor_upgrade_pad.glb`** — Beveled square emerald/gold glowing floor frame with floating progress fill shader.
- **`festival_diwali_kit.glb`** — String fairy lights, marigold toran garlands, and warm glowing clay diyas toggled on during Diwali Festival Surge.

---

## 6. Build Size Budget Breakdown (< 75 MB APK/AAB)

| Component | Target Size | Compression / Notes |
| :--- | :--- | :--- |
| Godot 4.3 Android Export Template (ARM64 + ARMv7) | ~24.0 MB | Strip unused 2D physics / XR / OpenXR modules |
| 3D `.glb` Meshes & Animations | ~6.5 MB | Draco/quantized vertex attributes, shared skeleton |
| Palette Atlas & UI Textures (ETC2/ASTC) | ~4.5 MB | Single 256×256 3D atlas + crisp SVG/atlas UI icons |
| Audio BGM + SFX (`.ogg` Vorbis) | ~5.0 MB | 96 kbps mono SFX, 112 kbps looping BGM |
| GDScript, Shaders, Resources & Metadata | ~2.0 MB | Lightweight text/binary `.tres` resources |
| **Total Estimated Build Size** | **~42.0 MB** | **33 MB safety margin under the 75 MB cap** |
