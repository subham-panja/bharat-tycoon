# Concept Art & 3D Reference Gallery Index: Bharat Tycoon — Chai to IPO

This folder contains **13 full visual concept renders** plus **11 single-object 3D-ready PNG references** (organized by stage inside `concept/3d_refs/`) for Image-to-3D `.glb` modeling. All files in `concept/` are automatically excluded from Android AAB exports via `export_presets.cfg`.

---

## 1. Full Scene, UI & Cast Concept Art (`concept/`)

| # | File | Category | Aspect | Linked Godot Scene / System |
| :-: | :--- | :--- | :-: | :--- |
| 01 | `01_home_screen_title_ui.jpg` | Home / Title Screen UI | 9:16 | `scenes/ui/HomeMenu.tscn` |
| 02 | `02_key_art_chai_to_ipo_panorama.jpg` | Storefront / Splash Key Art | 16:9 | Marketing / Store Banner |
| 03 | `03_gameplay_hud_mobile.jpg` | Active Gameplay & HUD | 9:16 | `scenes/main/Main.tscn`, `scenes/ui/GameplayHUD.tscn` |
| 04 | `04_menus_calendar_deal_ipo_ui.jpg` | Menus (7-Day, Deal Slider, IPO) | 9:16 | `scripts/ui/DealNegotiationUI.gd`, `autoload/GameManager.gd` |
| 05 | `05_stage_01_chai_tapri.jpg` | Stage 1: Roadside Chai Tapri | 1:1 | `scenes/zones/ChaiTapriZone.tscn` |
| 06 | `06_stage_02_kirana_store.jpg` | Stage 2: Bazaar Kirana Store | 1:1 | `scenes/zones/KiranaStoreZone.tscn` |
| 07 | `07_stage_03_surat_textile_hub.jpg` | Stage 3: Surat Textile Hub | 1:1 | `scenes/zones/SuratTextileZone.tscn` |
| 08 | `08_stage_04_bengaluru_tech_park.jpg` | Stage 4: Bengaluru Tech Park | 1:1 | `scenes/zones/BengaluruTechZone.tscn` |
| 09 | `09_stage_05_dalal_street_ipo.jpg` | Stage 5: Dalal Street IPO Plaza | 1:1 | `scenes/zones/DalalStreetIPOZone.tscn` |
| 10 | `10_characters_staff_vip_lineup.jpg` | Founder, Staff & VIP Cast | 16:9 | `scenes/entities/Player.tscn`, `StaffWorker.tscn`, `Customer.tscn` |
| 11 | `11_status_garage_vehicles.jpg` | Lifestyle & Status Garage | 16:9 | `scripts/systems/GarageController.gd`, `resources/VehicleData.gd` |
| 12 | `12_risk_events_diwali_investor_van.jpg` | Risk Events (Diwali + Van) | 16:9 | `scripts/systems/RiskEventManager.gd` |
| 14 | `14_gameplay_kirana_automation.jpg` | Stage 2 Kirana Gameplay & Automation | 9:16 | `scenes/zones/KiranaStoreZone.tscn`, `scripts/systems/StaffWorkerAI.gd` |

---

## 2. Stage-Shuffled Single-Object 3D References (`concept/3d_refs/`)

Clean `1024×1024` isolated PNGs on `#FFFFFF` ready for Image-to-3D `.glb` generation (full stage breakdown & Batch 2 prompts in `doc/06_3D_MODEL_ASSET_SHEET.md`):

- **Characters (Strict T-Pose):**
  - `3d_refs/characters/char_01_founder_tpose.png`
  - `3d_refs/characters/char_02_chai_master_tpose.png`
- **Stage 1 — Chai Tapri (3/4 Angle Modular):**
  - `3d_refs/stage_01_chai_tapri/s1_01_tapri_empty_shell_3q.png` *(Empty stall structure)*
  - `3d_refs/stage_01_chai_tapri/s1_02_chai_boiler_station_3q.png` *(Grouped kettle + burner + kulhads unit)*
- **Stage 2 — Kirana Store (3/4 Angle Modular):**
  - `3d_refs/stage_02_kirana_store/s2_01_kirana_empty_shell_3q.png` *(Empty shop structure)*
  - `3d_refs/stage_02_kirana_store/s2_02_kirana_loaded_rack_3q.png` *(Complete stocked grocery & spice rack)*
- **Shared Status Garage Vehicles (3/4 Angle Single Objects):**
  - `3d_refs/shared_vehicles_props/veh_01_hero_cycle_3q.png`
  - `3d_refs/shared_vehicles_props/veh_02_auto_rickshaw_3q.png`
  - `3d_refs/shared_vehicles_props/veh_03_royal_bullet_3q.png`
  - `3d_refs/shared_vehicles_props/veh_04_executive_suv_3q.png`
  - `3d_refs/shared_vehicles_props/veh_05_tycoon_helicopter_3q.png`
- **Ready Stage Drop Folders for Batch 2:** `3d_refs/stage_03_surat_textile/`, `3d_refs/stage_04_bengaluru_tech/`, `3d_refs/stage_05_dalal_street_ipo/`.

---

## 3. UI PNG Icons & ElevenLabs Sound Guide
- **Transparent `512×512` PNG UI Icons (16 icons):** `assets/ui/icons/` (see `assets/ui/icons/ICONS_INDEX.md`)
- **ElevenLabs Audio Prompts & Laptop Generator Script:** `doc/sound.md`
