# Bharat Tycoon: Chai to IPO — Godot 4.3 Project Scaffolding

## Folder Architecture
```text
bharat_tycoon_chai_to_ipo/
├── project.godot                   # Godot 4.3 Mobile Renderer config & Autoloads
├── export_presets.cfg              # Android AAB ARM64 preset (< 75 MB target)
├── autoload/                       # Singleton state managers
│   ├── EventBus.gd                 # Decoupled global signal hub
│   ├── EconomyManager.gd           # Rupees (₹), Gems, Founder Equity (%), offline cap
│   ├── SaveManager.gd              # Encrypted offline JSON save + offline clock delta
│   └── GameManager.gd              # Zone unlocks, IPO prestige, status garage & live-ops
├── scenes/
│   ├── main/Main.tscn              # Root scene: World + IsometricCamera + CanvasLayer HUD
│   ├── zones/ChaiTapriZone.tscn    # Zone 1 interactive diorama with floor pads & queue slots
│   └── entities/Player.tscn        # CharacterBody3D protagonist with brass kettle prop
├── scripts/
│   ├── player/PlayerController.gd  # One-handed floating joystick + WASD movement & carry stack
│   ├── camera/IsometricCameraRig.gd# Fixed 45° isometric camera with zoom-out & trauma shake
│   ├── systems/FloorUpgradePad.gd  # Walk-on cash drain pads with visual fill ring & unlock tween
│   ├── systems/CustomerAI.gd       # Queueing, patience ring, VIP 5x bonus & cash drop
│   ├── systems/StaffWorkerAI.gd    # Automated Chai Master, Cashier, Delivery Rider, Manager
│   ├── systems/RiskEventManager.gd # VIP Rush, 10s Deal Negotiation, Diwali/Holi Festival Surge
│   ├── systems/GarageController.gd # Status vehicles: Cycle -> Auto -> Bullet -> SUV -> Helicopter
│   └── ui/
│       ├── FloatingJoystick.gd     # Dynamic touch anchor virtual thumbstick
│       └── HUDController.gd        # Tabular Rupee/Gem/Equity HUD + event alerts
├── resources/
│   ├── ZoneData.gd                 # Custom Resource schema for scaling business zones
│   └── zones/zone_01_chai_tapri.tres
├── shaders/
│   └── stylized_gradient_lit.gdshader # Lightweight flat/gradient vertex shader for mobile 60 FPS
└── docs/
    ├── GDD.md                      # Complete Game Design Document
    ├── LEVEL_DESIGN.md             # 4 Zones + Dalal Street IPO spatial blueprints
    └── ASSET_BIBLE.md              # Polycount, LOD, texture atlas & audio budgets
```

## Mobile 60 FPS & < 75 MB APK Rules
1. **Shared Gradient Atlas**: 90% of environment props share a single 256×256 sRGB palette lookup texture (`palette_bharat_256.png`) via UV pinning — zero per-prop PBR texture bloat.
2. **Draw Call Budget**: Keep total draw calls under 85 per frame using `MultiMeshInstance3D` for cobblestones, marigolds, kulhads, cash stacks, and trees.
3. **Cold Boot < 5s**: Preload only Zone 1 (`ChaiTapriZone.tscn`); stream Zones 2–4 asynchronously via `ResourceLoader.load_threaded_request()`.
