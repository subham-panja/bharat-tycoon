# Concept Art Gallery Index: Bharat Tycoon — Chai to IPO

This folder contains **13 planned visual concept renders** covering the full player journey: Home Screen, Key Art, Gameplay HUD, Menus & Mini-Games, all 5 Stages/Zones, Characters & VIPs, Lifestyle Garage Vehicles, and Risk Events. All images are excluded from Android export builds via `export_presets.cfg` to keep the final APK/AAB under 75 MB.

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

## Visual Consistency Checklist
- **Camera Grammar:** All stages (`05`–`09`) use a fixed 45° isometric perspective matching `IsometricCameraRig.gd`.
- **Palette Cohesion:** Every render follows the shared Indian palette documented in `doc/03_ASSET_BIBLE.md` (Saffron, Marigold Gold, Rupee Emerald, Bazaar Teal, Sandstone).
- **UI Legibility:** Mobile portrait concepts (`01`, `03`, `04`) reserve safe-area padding for notch/navigation bars and one-handed thumbstick ergonomics.
