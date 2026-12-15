# Bharat Tycoon: Chai to IPO (Godot 4.3 Project)

Hybrid-Casual 3D Arcade-Idle & Business Simulation built for **Godot 4.3+ (Mobile Renderer)** targeting **60 FPS on mid-range Android (Snapdragon 680 / Helio G85)** and **< 75 MB APK/AAB**.

## Project Structure

```text
.
├── project.godot                   # Godot 4.3 Mobile Renderer entry point & Autoloads
├── export_presets.cfg              # Android ARM64 AAB export preset (excludes doc/ & concept/)
├── autoload/                       # Singleton state managers (EventBus, Economy, Save, Game)
├── scenes/
│   ├── main/Main.tscn              # Root scene (Lighting, IsometricCamera, Player, Zones, HUD)
│   ├── ui/                         # HomeMenu.tscn, GameplayHUD.tscn
│   ├── zones/                      # ChaiTapri, KiranaStore, SuratTextile, BengaluruTech, DalalStreetIPO
│   └── entities/                   # Player.tscn, Customer.tscn, StaffWorker.tscn
├── scripts/
│   ├── player/                     # PlayerController.gd
│   ├── camera/                     # IsometricCameraRig.gd
│   ├── systems/                    # FloorUpgradePad, CustomerAI, StaffWorkerAI, RiskEventManager, GarageController, ZoneManager
│   └── ui/                         # FloatingJoystick.gd, HUDController.gd, DealNegotiationUI.gd
├── resources/                      # Typed ZoneData / VehicleData resources (.gd & .tres)
├── shaders/                        # stylized_gradient_lit.gdshader (mobile 60 FPS vertex gradient)
├── assets/                         # Target directories for .glb models, shared palette atlas, audio & UI
├── concept/                        # 12 Concept Art Images (Home, Menu, HUD, 4 Stages, IPO, Characters, Garage, Events)
└── doc/                            # Full GDD, Original Brief, Level Design, Asset Bible & Generation Prompts
```

## Opening in Godot 4.3+
1. Launch **Godot 4.3+** Project Manager and click **Import**.
2. Select `project.godot` at the repository root.
3. Open `scenes/main/Main.tscn` and review documentation under `doc/` and visual targets under `concept/`.
