# Stage-by-Stage Modular 3D Model Asset Sheet (Image-to-GLB Pipeline)

**Purpose:** This manifest splits every game element by **Stage** into clean **modular units** so you can convert each single reference image directly into lightweight mobile `.glb` meshes (via **Tripo3D, Meshy, Rodin, Hunyuan3D, or Trellis**) before importing into Godot 4 (`assets/models/`).

### Modular Grouping Rule
- **Humans / Characters:** Always **1 standalone character per image** in strict front-facing **T-pose** (empty hands, no props) for clean Mixamo / Blender auto-rigging.
- **Empty Building Shells:** Always **1 standalone empty structure** (walls, canopy, sign, floor slab only — zero furniture or clutter inside) in a clean **3/4 angle** so you can place upgrade pads and racks dynamically inside Godot!
- **Grouped Stations & Loaded Racks:** Shelves, spice racks, brewing counters, and server banks are kept together as **1 unified modular prop** (e.g., an entire stocked Kirana grocery rack in one image, NOT individual jars) to minimize draw calls and maintain 60 FPS on budget Android phones!
- **Standalone Props & Vehicles:** Independent objects (vehicles, stools, investor van, bronze bull, IPO bell stage, upgrade pad) are **1 clean 3/4-angle image each**.

---

## 0. Mobile `.glb` Conversion & Blender Export Settings

Apply these settings to EVERY generated `.glb` before placing it into `assets/models/`:
1. **Polycount Decimation:**
   - Characters (T-pose): **1,000 – 1,400 triangles**
   - Empty Building Shells: **3,500 – 5,500 triangles**
   - Grouped Racks / Brewing Stations / Looms: **800 – 1,800 triangles**
   - Vehicles: **1,200 – 2,200 triangles**
   - Small Props (Stool, Cash Stack, Pad): **120 – 400 triangles**
2. **Textures:** Bake down to `512×512` (or `256×256` for small props) PNG/JPEG albedo, no 4K PBR normal/roughness bloat.
3. **Origin & Scale:** Center X/Z at `0, 0`, rest lowest vertex cleanly on `Y = 0` (floor contact). Character height = `1.65m` in Godot meters.
4. **Compression:** Export glTF Binary (`.glb`) with **Draco mesh compression** enabled so each asset averages `150 KB – 450 KB`.

---

## 1. Characters — T-Pose Humanoids (`concept/3d_refs/characters/`)

| Asset ID | Status | Reference Image (`concept/3d_refs/...`) | Target Godot `.glb` | Pose & Notes |
| :--- | :---: | :--- | :--- | :--- |
| `char_01_founder` | **READY** | `characters/char_01_founder_tpose.png` | `assets/models/characters/founder.glb` | Symmetrical T-pose, white kurta + saffron vest, empty hands |
| `char_02_chai_master` | **READY** | `characters/char_02_chai_master_tpose.png` | `assets/models/characters/staff_chai_master.glb` | Symmetrical T-pose, blue shirt + striped red apron, empty hands |
| `char_03_cashier` | Batch 2 Prompt Below | `characters/char_03_cashier_tpose.png` | `assets/models/characters/staff_cashier.glb` | T-pose, glasses, green plaid shirt, empty hands |
| `char_04_delivery_rider` | Batch 2 Prompt Below | `characters/char_04_delivery_rider_tpose.png` | `assets/models/characters/staff_delivery_rider.glb` | T-pose, orange/teal helmet & delivery jacket, backpack attached |
| `char_05_tech_manager` | Batch 2 Prompt Below | `characters/char_05_tech_manager_tpose.png` | `assets/models/characters/staff_manager.glb` | T-pose, navy blazer + glasses, empty hands |
| `char_06_vip_politician` | Batch 2 Prompt Below | `characters/char_06_vip_politician_tpose.png` | `assets/models/characters/vip_politician.glb` | T-pose, crisp white kurta + marigold garland + dark sunglasses |
| `char_07_customer_base` | Batch 2 Prompt Below | `characters/char_07_customer_tpose.png` | `assets/models/characters/customer_base.glb` | Neutral Indian commuter T-pose (reuse w/ shader tint swaps) |

---

## 2. Stage 1 — Roadside Chai Tapri (`concept/3d_refs/stage_01_chai_tapri/`)

| Asset ID | Type | Status | Reference Image | Target Godot `.glb` |
| :--- | :--- | :---: | :--- | :--- |
| `s1_01_tapri_empty_shell` | Empty Structure (3/4) | **READY** | `stage_01_chai_tapri/s1_01_tapri_empty_shell_3q.png` | `assets/models/zones/tapri/tapri_shell.glb` |
| `s1_02_chai_boiler_station` | Grouped Counter Unit (3/4) | **READY** | `stage_01_chai_tapri/s1_02_chai_boiler_station_3q.png` | `assets/models/zones/tapri/boiler_station.glb` |
| `s1_03_plastic_stool_set` | Standalone Prop (3/4) | Batch 2 Prompt | `stage_01_chai_tapri/s1_03_plastic_stool_3q.png` | `assets/models/zones/tapri/plastic_stool.glb` |
| `s1_04_bun_maska_case` | Grouped Counter Unit (3/4) | Batch 2 Prompt | `stage_01_chai_tapri/s1_04_bun_maska_case_3q.png` | `assets/models/zones/tapri/snack_case.glb` |

---

## 3. Stage 2 — Bazaar Kirana Store (`concept/3d_refs/stage_02_kirana_store/`)

| Asset ID | Type | Status | Reference Image | Target Godot `.glb` |
| :--- | :--- | :---: | :--- | :--- |
| `s2_01_kirana_empty_shell` | Empty Building Shell (3/4) | **READY** | `stage_02_kirana_store/s2_01_kirana_empty_shell_3q.png` | `assets/models/zones/kirana/kirana_shell.glb` |
| `s2_02_kirana_loaded_rack` | Full Stocked Rack Unit (3/4) | **READY** | `stage_02_kirana_store/s2_02_kirana_loaded_rack_3q.png` | `assets/models/zones/kirana/kirana_rack.glb` |
| `s2_03_grain_sacks_cluster` | Grouped Sacks Cluster (3/4) | Batch 2 Prompt | `stage_02_kirana_store/s2_03_grain_sacks_3q.png` | `assets/models/zones/kirana/grain_sacks.glb` |
| `s2_04_billing_counter` | Grouped Counter + Scale (3/4) | Batch 2 Prompt | `stage_02_kirana_store/s2_04_billing_counter_3q.png` | `assets/models/zones/kirana/billing_counter.glb` |
| `s2_05_delivery_scooter` | Standalone Vehicle (3/4) | Batch 2 Prompt | `stage_02_kirana_store/s2_05_delivery_scooter_3q.png` | `assets/models/zones/kirana/delivery_scooter.glb` |

---

## 4. Stage 3 — Surat Textile & Silk Hub (`concept/3d_refs/stage_03_surat_textile/`)

| Asset ID | Type | Status | Target Godot `.glb` | Batch 2 Single-Object Prompt |
| :--- | :--- | :---: | :--- | :--- |
| `s3_01_surat_empty_atrium` | Empty Sandstone Arches Shell (3/4) | Prompt Ready | `assets/models/zones/surat/surat_shell.glb` | *Single isolated low-poly 3D empty sandstone Indian archway textile hall L-shaped cutaway shell with SURAT TEXTILE signage and tiled floor, 100% empty interior, NO looms, NO racks, NO people, 3/4 isometric angle on pure #FFFFFF white background* |
| `s3_02_jacquard_power_loom` | Standalone Machine (3/4) | Prompt Ready | `assets/models/zones/surat/jacquard_loom.glb` | *Single isolated low-poly 3D Indian Jacquard silk power loom machine weaving a magenta-and-gold brocade silk roll, mechanical side gears, compact blocky mobile game style, 3/4 angle on pure #FFFFFF white background* |
| `s3_03_silk_rolls_rack` | Full Stocked Silk Rack (3/4) | Prompt Ready | `assets/models/zones/surat/silk_rack.glb` | *Single isolated low-poly 3D wooden showroom display rack completely stocked with stacked magenta, gold, peacock-blue, and emerald Indian silk fabric rolls as one unified prop, 3/4 angle on pure #FFFFFF white background* |
| `s3_04_export_crates_stack` | Grouped Cargo Crates (3/4) | Prompt Ready | `assets/models/zones/surat/export_crates.glb` | *Single isolated low-poly 3D cluster of 4 stacked wooden textile export shipping crates strapped together as one unified warehouse prop, 3/4 angle on pure #FFFFFF white background* |

---

## 5. Stage 4 — Bengaluru Tech Park (`concept/3d_refs/stage_04_bengaluru_tech/`)

| Asset ID | Type | Status | Target Godot `.glb` | Batch 2 Single-Object Prompt |
| :--- | :--- | :---: | :--- | :--- |
| `s4_01_tech_empty_tower` | Empty Glass Office Shell (3/4) | Prompt Ready | `assets/models/zones/bengaluru/tech_shell.glb` | *Single isolated low-poly 3D modern teal-cyan glass Bengaluru tech office cutaway shell with rooftop helipad markings and terrace planters, completely empty interior floors, NO desks, NO servers, NO cars, NO people, 3/4 isometric angle on pure #FFFFFF white background* |
| `s4_02_server_rack_bank` | Grouped 3-Rack Server Unit (3/4) | Prompt Ready | `assets/models/zones/bengaluru/server_bank.glb` | *Single isolated low-poly 3D cluster of three sleek dark-slate cloud server racks side-by-side with glowing cyan and emerald LED indicator strips as one unified module, 3/4 angle on pure #FFFFFF white background* |
| `s4_03_startup_desk_pod` | Grouped 4-Seat Desk Pod (3/4) | Prompt Ready | `assets/models/zones/bengaluru/desk_pod.glb` | *Single isolated low-poly 3D modern startup office workstation quad desk with 4 monitors, keyboards, and ergonomic chairs grouped as one unified module, 3/4 angle on pure #FFFFFF white background* |

---

## 6. Stage 5 — Dalal Street IPO Plaza (`concept/3d_refs/stage_05_dalal_street_ipo/`)

| Asset ID | Type | Status | Target Godot `.glb` | Batch 2 Single-Object Prompt |
| :--- | :--- | :---: | :--- | :--- |
| `s5_01_exchange_empty_facade` | Empty Heritage Building (3/4) | Prompt Ready | `assets/models/zones/ipo/exchange_facade.glb` | *Single isolated low-poly 3D curved sandstone heritage Dalal Street Stock Exchange facade with glowing green LED stock ticker banner reading BHARAT TYCOON +240%, NO bell stage, NO bull, NO people, 3/4 angle on pure #FFFFFF white background* |
| `s5_02_golden_ipo_bell_stage` | Standalone Hero Stage (3/4) | Prompt Ready | `assets/models/zones/ipo/ipo_bell_stage.glb` | *Single isolated low-poly 3D red-carpeted ceremonial wooden podium holding a grand ornate golden brass Dalal Street IPO Bell in a gilded arch frame, 3/4 angle on pure #FFFFFF white background* |
| `s5_03_bronze_bull_statue` | Standalone Statue (3/4) | Prompt Ready | `assets/models/zones/ipo/bronze_bull.glb` | *Single isolated low-poly 3D charging bronze Stock Market Bull statue on a sandstone pedestal, stylized crisp facets, 3/4 angle on pure #FFFFFF white background* |

---

## 7. Shared Garage Vehicles & Gameplay Props (`concept/3d_refs/shared_vehicles_props/`)

| Asset ID | Type | Status | Reference Image | Target Godot `.glb` |
| :--- | :--- | :---: | :--- | :--- |
| `veh_01_hero_cycle` | Garage Tier 1 (3/4) | **READY** | `shared_vehicles_props/veh_01_hero_cycle_3q.png` | `assets/models/vehicles/garage_01_cycle.glb` |
| `veh_02_auto_rickshaw` | Garage Tier 2 (3/4) | **READY** | `shared_vehicles_props/veh_02_auto_rickshaw_3q.png` | `assets/models/vehicles/garage_02_auto_rickshaw.glb` |
| `veh_03_royal_bullet` | Garage Tier 3 (3/4) | **READY** | `shared_vehicles_props/veh_03_royal_bullet_3q.png` | `assets/models/vehicles/garage_03_bullet_bike.glb` |
| `veh_04_executive_suv` | Garage Tier 4 (3/4) | **READY** | `shared_vehicles_props/veh_04_executive_suv_3q.png` | `assets/models/vehicles/garage_04_executive_suv.glb` |
| `veh_05_tycoon_helicopter` | Garage Tier 5 (3/4) | **READY** | `shared_vehicles_props/veh_05_tycoon_helicopter_3q.png` | `assets/models/vehicles/garage_05_helicopter.glb` |
| `prop_01_investor_van` | Event Vehicle (3/4) | Batch 2 Prompt | `shared_vehicles_props/prop_01_investor_van_3q.png` | `assets/models/props/investor_van.glb` |
| `prop_02_cash_stack` | Currency Prop (3/4) | Batch 2 Prompt | `shared_vehicles_props/prop_02_cash_stack_3q.png` | `assets/models/props/cash_stack_inr.glb` |
| `prop_03_floor_pad` | Upgrade Pad (3/4) | Built in Godot Mesh | *(Procedural beveled quad + shader)* | `assets/models/props/floor_upgrade_pad.glb` |

> **Need the next visual batch?** Just ask *"Generate Batch 2 3D refs for Stage 3–5 or remaining T-pose characters"* and we can render the next set of 6 isolated pure-white 3/4 & T-pose PNGs directly into their stage folders!
