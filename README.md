# Bharat Tycoon: Chai to IPO — Multi-Stack A/B Testing Suite

An Indian-themed 3D Hybrid-Casual Idle Business Tycoon built across **four independent technology stacks** using the exact same shared 3D `.glb` models, ElevenLabs `.ogg` audio library, and glossy `.png` UI icons so you can benchmark visual quality, controls, APK footprint, and developer ergonomics side-by-side.

## Root Repository Layout

```text
/
├── assets/                     # Single source of truth shared by all 4 stacks
│   ├── models/                 # 38 real glTF 2.0 (.glb) 3D models (characters, props, 5 vehicles, 5 zones)
│   ├── audio/                  # 35 real ElevenLabs .ogg tracks (6 BGM + 29 SFX)
│   └── ui/                     # 16 transparent 512x512 PNG icons + app_icon.svg
├── AB_testing/                 # 4 competing full implementations (100% equal feature parity)
│   ├── godot/                  # Stack 1: Godot 4.3 3D Engine (GDScript) -> godot-bharat-tycoon.apk
│   ├── kotlin/                 # Stack 2: Native Android Kotlin + Jetpack Compose + Google Filament/SceneView 3D -> kotlin-bharat-tycoon.apk
│   ├── threejs/                # Stack 3: Three.js + TypeScript + Vite WebGL -> Live GitHub Pages
│   └── flutter_flame/          # Stack 4 (Bonus): Flutter + Flame Engine -> flutter-flame-bharat-tycoon.apk
├── docs/                       # Game Design Document, Level/Assets specs, ElevenLabs sound.md, and concept art
└── .github/workflows/          # Automated CI/CD building all 3 APKs & deploying Three.js to GitHub Pages
```

## Shared Core Gameplay Across All 4 Stacks

Every implementation delivers the full **Chai to IPO** arcade-idle tycoon loop:
1. **Free Movement + Floating Joystick** (plus WASD/Arrow keys on Web): Move your Indian founder freely around the courtyard.
2. **Brew → Queue → Serve → Collect Cash**: Stand beside the Brass Samovar to brew Masala Chai into clay kulhads, serve waiting NPC customers before their patience runs out, and pick up physical rupee stacks (`₹`).
3. **Glowing Locked Floor Upgrade Pads**: Walk onto green floor pads to drain `₹` and unlock stools, upgraded kettles, and hireable automated staff (**Chai Master**, **Cashier**, **Delivery Rider**, **Manager**).
4. **5 Indian Business Zones**: Expand from Mumbai **Chai Tapri** → Jaipur **Kirana Supermart** → **Surat Textile Hub** → **Bengaluru Tech Park** → **Dalal Street IPO**.
5. **Status Garage**: Upgrade your ride parked beside your business (**Atlas Cycle → Bajaj Auto-Rickshaw → Royal Bullet 350 → Executive SUV → Corporate Chopper**) for permanent speed and profit bonuses.
6. **Active Risk Events & Meta Systems**: VIP Politician Rush (5x payout), Diwali Festival Surge (2x footfall + festival BGM), Investor Van + Shark Deal Slider Mini-Game, 7-Day Hustle Login Streak, and **Ring the IPO Bell** Prestige Reset for permanent Founder Equity multipliers.
7. **Complete UI Flow**: Home Menu, Gameplay HUD (rupees, `₹/s`, boost timers, risk alerts, bottom dock), Pause Menu (Resume, BGM/SFX toggles, Main Menu, Reset Save), and persistent save state.

## A/B Stack Comparison

| Stack | Folder | Renderer / UI | 3D `.glb` Support | CI Deliverable |
| :--- | :--- | :--- | :--- | :--- |
| **Godot 4.3** | `AB_testing/godot/` | Forward+/Mobile 3D + Godot Control UI | All 38 `.glb` models normalized to `Y=0` | `godot-bharat-tycoon.apk` |
| **Native Kotlin** | `AB_testing/kotlin/` | Google Filament (`SceneView 2.2.1`) + Jetpack Compose | All 38 `.glb` models via `sourceSets` | `kotlin-bharat-tycoon.apk` |
| **Three.js Web** | `AB_testing/threejs/` | Three.js WebGL2 (`GLTFLoader` + `RoomEnvironment`) + HTML/CSS HUD | All 38 `.glb` models | **GitHub Pages** live site + web artifact |
| **Flutter + Flame** | `AB_testing/flutter_flame/` | Flame Engine 2.5D Isometric Canvas + Flutter Material Overlays | Real `.ogg` audio + `.png` icons + native Flame `JoystickComponent` | `flutter-flame-bharat-tycoon.apk` |

## Running Locally

### Three.js Web (`AB_testing/threejs`)
```bash
cd AB_testing/threejs
npm install
npm test
npm run dev      # http://localhost:3000
npm run build    # outputs standalone dist/
```

### Godot 4.3 (`AB_testing/godot`)
Open `AB_testing/godot/project.godot` in Godot 4.3+ and press **F5** (or export the pre-configured `Android APK` preset).

### Native Kotlin + Filament 3D (`AB_testing/kotlin`)
Open `AB_testing/kotlin` in Android Studio Ladybug+ (JDK 17) or run:
```bash
cd AB_testing/kotlin
gradle :app:testDebugUnitTest :app:assembleRelease
```

### Flutter + Flame (`AB_testing/flutter_flame`)
```bash
cd AB_testing/flutter_flame
flutter pub get
flutter test
flutter run
```

## Automated CI/CD (`.github/workflows/build-and-deploy.yml`)

Every push to `main` / `master` automatically runs four parallel jobs:
- `build-godot-apk` → uploads `godot-bharat-tycoon.apk`
- `build-kotlin-apk` → uploads `kotlin-bharat-tycoon.apk`
- `build-flutter-apk` → uploads `flutter-flame-bharat-tycoon.apk`
- `deploy-threejs-pages` → runs unit tests, builds `dist/`, and deploys directly to **GitHub Pages** (enable *Settings → Pages → Source: GitHub Actions* on your repository).
