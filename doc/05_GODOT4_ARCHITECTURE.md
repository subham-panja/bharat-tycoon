# Godot 4.3 Technical Architecture: Bharat Tycoon — Chai to IPO

This document explains the root-level Godot 4.3 project scaffold, autoload architecture, scene tree layout, rendering optimizations, and Android AAB export pipeline.

---

## 1. Project Folder Structure (Root Level)

```text
/
├── project.godot                      # Godot 4.3 Mobile Renderer config, autoloads, portrait viewport
├── export_presets.cfg                 # Android AAB (ARM64 + ARMv7) export preset (< 75 MB)
├── autoload/                          # Global singletons registered in project.godot
│   ├── EventBus.gd                    # Decoupled pub/sub signal hub
│   ├── EconomyManager.gd              # ₹ Rupees, Gems, Equity %, INR formatter, offline calc
│   ├── SaveManager.gd                 # Offline JSON persistence + timestamp offline delta
│   └── GameManager.gd                 # Zone unlocks, Status Garage tiers, achievements, streak
├── scenes/
│   ├── main/Main.tscn                 # Entry scene: Sun, Player, IsoCamera, ZoneManager, RiskMgr, HUD
│   ├── zones/                         # 4 business zones + Dalal Street IPO Prestige Plaza
│   │   ├── ChaiTapriZone.tscn
│   │   ├── KiranaStoreZone.tscn
│   │   ├── SuratTextileZone.tscn
│   │   ├── BengaluruTechZone.tscn
│   │   └── DalalStreetIPOZone.tscn
│   ├── entities/                      # Reusable character prefabs
│   │   ├── Player.tscn
│   │   ├── Customer.tscn
│   │   └── StaffWorker.tscn
│   └── ui/                            # Portrait 1080x1920 HUD & menu scenes
│       ├── HomeMenu.tscn
│       └── GameplayHUD.tscn
├── scripts/
│   ├── player/PlayerController.gd     # Floating joystick + keyboard movement + sprint/carry
│   ├── camera/IsometricCameraRig.gd   # 45° ortho follow, smooth unlock zoom-out, trauma shake
│   ├── systems/
│   │   ├── ZoneManager.gd             # Runtime zone streaming & switching
│   │   ├── FloorUpgradePad.gd         # Continuous ₹ drain pad + spring-back unlock animation
│   │   ├── CustomerAI.gd              # Queueing, patience timer, VIP 5x payout
│   │   ├── StaffWorkerAI.gd           # Automated worker income cycles + speed boost
│   │   ├── RiskEventManager.gd        # 2–4 min scheduler: VIP Rush, Deal Negotiation, Festival
│   │   └── GarageController.gd        # Swaps visible Cycle → Auto → Bullet → SUV → Helicopter
│   └── ui/
│       ├── FloatingJoystick.gd        # One-handed touch virtual thumbstick
│       ├── HUDController.gd           # Reactive currency bar & event banner
│       └── DealNegotiationUI.gd       # 10-second investor slider mini-game
├── resources/
│   ├── ZoneData.gd                    # Custom Resource schema for business zones
│   ├── VehicleData.gd                 # Custom Resource schema for garage status vehicles
│   └── zones/zone_01..04.tres         # Data-driven zone tuning assets
├── shaders/
│   └── stylized_gradient_lit.gdshader # Lightweight 2-band stylized lighting + rim + festival tint
├── assets/                            # Import targets for 3D .glb, 256px atlas, .ogg audio, SVG icon
├── concept/                           # 12 high-resolution visual concept renders + CONCEPT_INDEX.md
└── doc/                               # Complete GDD, Level Design, Asset Bible, Prompts & Architecture
```

---

## 2. Signal-Driven Autoload Graph

All gameplay modules avoid tight node coupling by communicating through **`EventBus.gd`**:

- `currency_changed(rupees, gems, founder_equity)` → updates `HUDController.gd` reactively.
- `pad_purchased(pad_id, zone_id, cost)` → triggers `SaveManager.save_game()` and updates passive income.
- `zone_unlocked(zone_id)` → tells `ZoneManager.gd` to stream the next zone and triggers camera zoom-out.
- `vehicle_unlocked(vehicle_tier, vehicle_name)` → tells `GarageController.gd` to reveal the new status vehicle.
- `risk_event_started / risk_event_ended` → drives `HUDController.gd` banner, `DealNegotiationUI.gd` modal, VIP spawner, and Diwali lighting tint.
- `camera_shake_requested(trauma)` / `camera_focus_requested(target_pos, zoom_delta, duration)` → consumed by `IsometricCameraRig.gd`.

---

## 3. Mobile Renderer & Performance Configuration

Configured directly in `project.godot`:
- **Renderer:** `rendering/renderer/rendering_method="mobile"` (Vulkan Mobile / GLES3 fallback).
- **Viewport:** `1080×1920` portrait (`canvas_items` stretch, `expand` aspect, `emulate_touch_from_mouse=true` for desktop testing).
- **Textures:** `textures/vram_compression/import_etc2_astc=true` for Android GPU bandwidth efficiency.
- **Shadows:** Single `DirectionalLight3D` at `1024×1024` shadow map (`soft_shadow_filter_quality=1`), `msaa_3d=1` (2x MSAA).
- **Shader:** `shaders/stylized_gradient_lit.gdshader` uses lightweight diffuse stepping and hemisphere ambient lighting—zero expensive screen-space reflections or volumetric fog.

---

## 4. Opening & Exporting in Godot 4.3+

1. Launch **Godot 4.3+** and click **Import** → select `/project.godot`.
2. Press **F5** to run `scenes/main/Main.tscn` (WASD / Arrow keys or mouse drag emulate the floating joystick).
3. To build the Android Play Store package:
   - Install Godot Android Export Templates + OpenJDK 17 + Android SDK.
   - Open **Project → Export → Android (Google Play AAB)**.
   - Note that `export_presets.cfg` automatically excludes `doc/*,concept/*` so high-res concept images never bloat the `< 75 MB` AAB.
