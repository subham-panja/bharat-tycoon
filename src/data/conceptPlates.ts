export type ConceptCategory =
  | 'zones'
  | 'characters'
  | 'garage'
  | 'props'
  | 'events_ui';

export interface ConceptPlate {
  id: string;
  plateNumber: string;
  title: string;
  category: ConceptCategory;
  categoryLabel: string;
  medium: 'AI 3D Concept Render' | 'Isometric Technical Plate';
  imageSrc?: string;
  svgKind?:
    | 'founder_rig'
    | 'staff_sheet'
    | 'customers_vip'
    | 'garage_cycle_auto'
    | 'garage_bullet_suv'
    | 'garage_helicopter'
    | 'props_tapri'
    | 'props_kirana'
    | 'props_surat'
    | 'props_tech'
    | 'event_vip_rush'
    | 'event_shark_deal'
    | 'event_festival_surge'
    | 'ui_mobile_hud'
    | 'ui_calendar_monetization'
    | 'tech_shader_budget';
  cameraSpec: string;
  polyBudget: string;
  godotRef: string;
  palette: string[];
  description: string;
}

export const CONCEPT_PLATES: ConceptPlate[] = [
  {
    id: 'plate_01_key_art',
    plateNumber: 'Plate 01',
    title: 'Chai to IPO — Key Art Panorama',
    category: 'zones',
    categoryLabel: 'Key Art & Zones',
    medium: 'AI 3D Concept Render',
    imageSrc: '/src/assets/images/concept_key_art_hero_1797332286678.jpg',
    cameraSpec: '16:9 Golden-Hour Wide Three-Quarter Vista',
    polyBudget: 'Hero Key Art · 28K Promo Scene',
    godotRef: 'res://scenes/main/Main.tscn',
    palette: ['#F59E0B', '#1B8A8F', '#C85A32', '#15803D', '#FACC15'],
    description:
      'Flagship promotional and title-screen visual language establishing the ascent from a marigold-draped roadside chai tapri and green-yellow auto-rickshaw up a vibrant Indian avenue to the Bengaluru tech towers and Dalal Street skyline.',
  },
  {
    id: 'plate_02_chai_tapri',
    plateNumber: 'Plate 02',
    title: 'Zone 1: Roadside Chai Tapri Diorama',
    category: 'zones',
    categoryLabel: 'Key Art & Zones',
    medium: 'AI 3D Concept Render',
    imageSrc: '/src/assets/images/concept_zone_chai_tapri_1797332285681.jpg',
    cameraSpec: '45° Isometric Gameplay Camera · Ortho Size 14.5',
    polyBudget: 'Zone Budget: 6,800 tris · 18 draw calls',
    godotRef: 'res://scenes/zones/ChaiTapriZone.tscn',
    palette: ['#1B8A8F', '#F59E0B', '#C2653B', '#16A34A', '#FF8C1A'],
    description:
      'Starter ₹500 business zone featuring corrugated teal tin awning, glowing brass samovar with rising steam puffs, stacked clay kulhad cups, colorful stools, marigold toran, and walk-on golden upgrade floor pads.',
  },
  {
    id: 'plate_03_kirana_store',
    plateNumber: 'Plate 03',
    title: 'Zone 2: Bazaar Kirana Store Diorama',
    category: 'zones',
    categoryLabel: 'Key Art & Zones',
    medium: 'AI 3D Concept Render',
    imageSrc: '/src/assets/images/concept_zone_kirana_store_1797332286624.jpg',
    cameraSpec: '45° Isometric Gameplay Camera · Warm Afternoon Key',
    polyBudget: 'Zone Budget: 8,200 tris · 22 draw calls',
    godotRef: 'res://scenes/zones/KiranaStoreZone.tscn',
    palette: ['#DC2626', '#F4E7D3', '#9C6234', '#10B981', '#F59E0B'],
    description:
      'Neighborhood general store expansion with red-and-cream striped awning, burlap grain sacks, tiered spice & snack shelves, brass weighing scale, wooden billing counter, and parked delivery scooter.',
  },
  {
    id: 'plate_04_surat_textile',
    plateNumber: 'Plate 04',
    title: 'Zone 3: Surat Silk & Textile Hub',
    category: 'zones',
    categoryLabel: 'Key Art & Zones',
    medium: 'AI 3D Concept Render',
    imageSrc: '/src/assets/images/concept_zone_surat_textile_1797332287792.jpg',
    cameraSpec: '45° Isometric Cutaway Hall · Sandstone Rim Light',
    polyBudget: 'Zone Budget: 10,400 tris · 26 draw calls',
    godotRef: 'res://scenes/zones/SuratTextileZone.tscn',
    palette: ['#DFA874', '#DB2777', '#1B8A8F', '#2563EB', '#FACC15'],
    description:
      'Mid-game wholesale scaling hub featuring sandstone arches, jewel-toned magenta/gold/royal-blue silk fabric bolts, mechanical Jacquard weaving looms, mannequin display podium, and export loading ramp.',
  },
  {
    id: 'plate_05_bengaluru_tech',
    plateNumber: 'Plate 05',
    title: 'Zone 4: Bengaluru Tech Park Campus',
    category: 'zones',
    categoryLabel: 'Key Art & Zones',
    medium: 'AI 3D Concept Render',
    imageSrc: '/src/assets/images/concept_zone_bengaluru_tech_1797332288248.jpg',
    cameraSpec: '45° Isometric Architectural Daylight',
    polyBudget: 'Zone Budget: 11,200 tris · 28 draw calls',
    godotRef: 'res://scenes/zones/BengaluruTechZone.tscn',
    palette: ['#C85A32', '#06B6D4', '#4D8B31', '#E2E8F0', '#F59E0B'],
    description:
      'Late-game unicorn campus blending warm terracotta louvers with sleek glass collaboration pods, glowing cloud server racks, solar rooftop garden, artisanal brew bar, and EV courtyard.',
  },
  {
    id: 'plate_06_ipo_dalal_street',
    plateNumber: 'Plate 06',
    title: 'Endgame: Dalal Street IPO Bell Plaza',
    category: 'zones',
    categoryLabel: 'Key Art & Zones',
    medium: 'AI 3D Concept Render',
    imageSrc: '/src/assets/images/concept_ipo_dalal_street_1797332291703.jpg',
    cameraSpec: '45° Celebratory Prestige Vista · Sunset Rim',
    polyBudget: 'Prestige Plaza: 12,500 tris · Instanced Confetti',
    godotRef: 'res://scenes/zones/DalalStreetIPO.tscn',
    palette: ['#FACC15', '#DC2626', '#F4E7D3', '#1E3A8A', '#FF8C1A'],
    description:
      'Prestige reset landmark inspired by Mumbai Dalal Street: red carpet runway, hanging brass IPO Bell arch, faceted Golden Bull statue, celebratory marigold garlands, executive SUVs, and rooftop corporate helipad.',
  },
  {
    id: 'plate_07_founder_rig',
    plateNumber: 'Plate 07',
    title: 'Protagonist Founder Turnaround & Kettle Rig',
    category: 'characters',
    categoryLabel: 'Characters & Staff',
    medium: 'Isometric Technical Plate',
    svgKind: 'founder_rig',
    cameraSpec: 'Orthographic Front / 3/4 / Back Character Sheet',
    polyBudget: '1,240 tris · 18 bones · 1 Gradient Atlas',
    godotRef: 'res://scenes/entities/Player.tscn',
    palette: ['#EA580C', '#FFF7ED', '#C68652', '#F4B942', '#334155'],
    description:
      'Readable top-down silhouette with saffron Nehru vest over crisp cream kurta, detachable brass masala kettle & kulhad carry stack socket (`CarryStackAnchor`) supporting up to 6 stacked items.',
  },
  {
    id: 'plate_08_staff_sheet',
    plateNumber: 'Plate 08',
    title: 'Automated Staff Archetypes Lineup',
    category: 'characters',
    categoryLabel: 'Characters & Staff',
    medium: 'Isometric Technical Plate',
    svgKind: 'staff_sheet',
    cameraSpec: '4-Role Silhouette Readability Comparison',
    polyBudget: '760 tris each · Shared 10-bone Walk Rig',
    godotRef: 'res://scripts/systems/StaffWorkerAI.gd',
    palette: ['#F59E0B', '#10B981', '#EC4899', '#06B6D4', '#F4E7D3'],
    description:
      'Color-coded silhouette hats and props so players identify roles instantly at 45° zoom: Chai Master (saffron apron), Cashier (emerald ledger), Delivery Rider (orange helmet/box), and Unicorn Manager (cyan tablet).',
  },
  {
    id: 'plate_09_customers_vip',
    plateNumber: 'Plate 09',
    title: 'Customer Personas & VIP Politician/Celebrity',
    category: 'characters',
    categoryLabel: 'Characters & Staff',
    medium: 'Isometric Technical Plate',
    svgKind: 'customers_vip',
    cameraSpec: 'Queue Readability & Overhead Patience Ring Spec',
    polyBudget: '680 tris (Regular) · 920 tris (VIP w/ Halo)',
    godotRef: 'res://scripts/systems/CustomerAI.gd',
    palette: ['#FEFCE8', '#F59E0B', '#0EA5E9', '#EC4899', '#FACC15'],
    description:
      'Regular commuters, students, and sari shoppers contrasted against the unmistakable VIP Rush guest wearing crisp white kurta, saffron shawl, dark sunglasses, and a spinning golden 5× bonus halo.',
  },
  {
    id: 'plate_10_garage_cycle_auto',
    plateNumber: 'Plate 10',
    title: 'Status Garage Tier 1–2: Hero Cycle & Auto-Rickshaw',
    category: 'garage',
    categoryLabel: 'Status Garage',
    medium: 'Isometric Technical Plate',
    svgKind: 'garage_cycle_auto',
    cameraSpec: 'Isometric 3/4 Curb Showcase · Grounded Shadow',
    polyBudget: 'Cycle: 420 tris · Auto-Rickshaw: 1,150 tris',
    godotRef: 'res://scripts/systems/GarageController.gd',
    palette: ['#15803D', '#FACC15', '#DC2626', '#1F2024', '#E2E8F0'],
    description:
      'Early-game street prestige upgrades parked along the HQ street curb: crimson tubular Hero Cycle (+10% income) graduating to the iconic green-and-yellow 3-wheel Auto-Rickshaw (+20% income).',
  },
  {
    id: 'plate_11_garage_bullet_suv',
    plateNumber: 'Plate 11',
    title: 'Status Garage Tier 3–4: Royal Bullet & Executive SUV',
    category: 'garage',
    categoryLabel: 'Status Garage',
    medium: 'Isometric Technical Plate',
    svgKind: 'garage_bullet_suv',
    cameraSpec: 'Isometric 3/4 Metallic Specular Rim Study',
    polyBudget: 'Bullet Bike: 980 tris · Executive SUV: 1,350 tris',
    godotRef: 'res://scripts/systems/GarageController.gd',
    palette: ['#DC2626', '#E2E8F0', '#1F2024', '#FACC15', '#7DD3FC'],
    description:
      'Mid-to-late status symbols showcasing high-contrast roughness pairing (chrome exhausts & gold grilles at 0.18 roughness vs matte rubber tires at 0.90) parked outside your growing business block.',
  },
  {
    id: 'plate_12_garage_helicopter',
    plateNumber: 'Plate 12',
    title: 'Status Garage Tier 5: Helipad & Tycoon Helicopter',
    category: 'garage',
    categoryLabel: 'Status Garage',
    medium: 'Isometric Technical Plate',
    svgKind: 'garage_helicopter',
    cameraSpec: '45° Elevated Pad Framing · Animated Rotor Hub',
    polyBudget: 'Helicopter + Helipad: 1,650 tris · 2 draw calls',
    godotRef: 'res://scripts/systems/GarageController.gd',
    palette: ['#1B8A8F', '#FACC15', '#3B3634', '#7DD3FC', '#F59E0B'],
    description:
      'Ultimate conglomerate prestige vehicle perched on an illuminated golden-ring H-pad with spinning main and tail rotors, granting +120% permanent status multiplier.',
  },
  {
    id: 'plate_13_props_tapri',
    plateNumber: 'Plate 13',
    title: 'Chai Tapri Modular Props & Brass Boiler Kit',
    category: 'props',
    categoryLabel: 'Asset Sheets',
    medium: 'Isometric Technical Plate',
    svgKind: 'props_tapri',
    cameraSpec: 'Modular 1m Grid Kitbash Sheet',
    polyBudget: 'Boiler: 520 tris · Kulhad Stack: 180 tris · Pad: 96 tris',
    godotRef: 'res://scenes/zones/ChaiTapriZone.tscn',
    palette: ['#F4B942', '#C2653B', '#9C6234', '#1B8A8F', '#FF8C1A'],
    description:
      'Lathe-spun brass tea samovar, tiered terracotta kulhad cups, timber counter segments, marigold toran garland segments, and glowing walk-on upgrade pad ring meshes.',
  },
  {
    id: 'plate_14_props_kirana',
    plateNumber: 'Plate 14',
    title: 'Kirana Store Spice Racks, Sacks & Brass Scale Kit',
    category: 'props',
    categoryLabel: 'Asset Sheets',
    medium: 'Isometric Technical Plate',
    svgKind: 'props_kirana',
    cameraSpec: 'Modular 1m Grid Kitbash Sheet',
    polyBudget: 'Spice Rack: 640 tris · Grain Sack: 160 tris · Scale: 310 tris',
    godotRef: 'res://scenes/zones/KiranaStoreZone.tscn',
    palette: ['#DFA874', '#DC2626', '#16A34A', '#F59E0B', '#5D371C'],
    description:
      'Instanced masala glass jars, bulging basmati burlap sacks, striped shopfront awning modules, wooden billing desk, and dual-pan brass balance scale.',
  },
  {
    id: 'plate_15_props_surat',
    plateNumber: 'Plate 15',
    title: 'Surat Textile Looms, Silk Bolts & Export Crates',
    category: 'props',
    categoryLabel: 'Asset Sheets',
    medium: 'Isometric Technical Plate',
    svgKind: 'props_surat',
    cameraSpec: 'Modular Industrial Heritage Kit Sheet',
    polyBudget: 'Power Loom: 860 tris · Silk Bolts: 220 tris · Crates: 140 tris',
    godotRef: 'res://scenes/zones/SuratTextileZone.tscn',
    palette: ['#DB2777', '#2563EB', '#FACC15', '#1B8A8F', '#DFA874'],
    description:
      'Animated mechanical Jacquard weaving looms with scrolling silk cloth planes, stacked jewel-tone textile rolls, sandstone columns, and stamped export wooden crates.',
  },
  {
    id: 'plate_16_props_tech',
    plateNumber: 'Plate 16',
    title: 'Bengaluru Tech Server Pods, Espresso Bar & Palms',
    category: 'props',
    categoryLabel: 'Asset Sheets',
    medium: 'Isometric Technical Plate',
    svgKind: 'props_tech',
    cameraSpec: 'Modern Indian Tech Architecture Kit Sheet',
    polyBudget: 'Server Pod: 480 tris · Glass Wall: 64 tris · Palm: 320 tris',
    godotRef: 'res://scenes/zones/BengaluruTechZone.tscn',
    palette: ['#06B6D4', '#C85A32', '#1F2024', '#4D8B31', '#7DD3FC'],
    description:
      'Emissive cyan/gold cloud compute racks, terracotta architectural louvers, tinted low-overdraw glass partitions, espresso brew counter, and instanced tropical courtyard palms.',
  },
  {
    id: 'plate_17_event_vip_rush',
    plateNumber: 'Plate 17',
    title: 'Risk Event Concept: VIP Rush & 5× Payout Burst',
    category: 'events_ui',
    categoryLabel: 'Risk Events & UI',
    medium: 'Isometric Technical Plate',
    svgKind: 'event_vip_rush',
    cameraSpec: 'Gameplay Alert Framing & Overhead Timer Ring',
    polyBudget: 'Pooled 24-particle Gold Sparkle Burst',
    godotRef: 'res://scripts/systems/RiskEventManager.gd',
    palette: ['#FACC15', '#DC2626', '#16A34A', '#FFF7ED', '#1B1410'],
    description:
      'Every 2–4 minutes a VIP celebrity or politician enters the queue with a 25-second radial timer ring; prioritizing them triggers a 45ms hitstop, camera trauma pulse, and 5× stacked rupee payout.',
  },
  {
    id: 'plate_18_event_shark_deal',
    plateNumber: 'Plate 18',
    title: 'Risk Event Concept: Shark-Style Deal Negotiation UI',
    category: 'events_ui',
    categoryLabel: 'Risk Events & UI',
    medium: 'Isometric Technical Plate',
    svgKind: 'event_shark_deal',
    cameraSpec: '10-Second Interactive Pitch Slider Overlay',
    polyBudget: 'Zero-Texture Vector UI · < 15 KB',
    godotRef: 'res://scripts/systems/RiskEventManager.gd',
    palette: ['#10B981', '#F59E0B', '#DC2626', '#1E293B', '#FAF4EB'],
    description:
      'High-tension 10-second timing mini-game where players lock a sweeping valuation needle inside the golden sweet spot to win a 2.4× angel cash injection + 12 Gems.',
  },
  {
    id: 'plate_19_event_festival_surge',
    plateNumber: 'Plate 19',
    title: 'Live-Ops Event: Diwali Diya & Holi Festival Surge',
    category: 'events_ui',
    categoryLabel: 'Risk Events & UI',
    medium: 'Isometric Technical Plate',
    svgKind: 'event_festival_surge',
    cameraSpec: 'Warm Sky Shift + Instanced Marigold/Color Petals',
    polyBudget: 'Zero Extra Lights · Uniform Color Ramp Shift',
    godotRef: 'res://shaders/stylized_gradient_lit.gdshader',
    palette: ['#FF8C1A', '#EC4899', '#FACC15', '#8B5CF6', '#10B981'],
    description:
      'Seasonal & cyclic festival surges (Diwali, Holi, Cricket Match Day) smoothly shift directional key warmth and horizon fog while spawning 2× customer footfall and pooled petal/confetti particles.',
  },
  {
    id: 'plate_20_ui_mobile_hud',
    plateNumber: 'Plate 20',
    title: 'Mobile HUD & One-Handed Floating Joystick Spec',
    category: 'events_ui',
    categoryLabel: 'Risk Events & UI',
    medium: 'Isometric Technical Plate',
    svgKind: 'ui_mobile_hud',
    cameraSpec: '9:16 Android Portrait Ergonomics (>= 85% Clear Playfield)',
    polyBudget: 'Single CanvasLayer · 6 Draw Calls UI',
    godotRef: 'res://scripts/ui/FloatingJoystick.gd',
    palette: ['#F59E0B', '#16A34A', '#06B6D4', '#1B1410', '#FAF4EB'],
    description:
      'Thumb-zone ergonomic layout: top perimeter currency cluster (Rupees ₹, Gems, Founder Equity %), unobstructed center playfield, dynamic lower-half floating joystick, and quick boost triggers.',
  },
  {
    id: 'plate_21_ui_calendar_monetization',
    plateNumber: 'Plate 21',
    title: '7-Day Login Calendar & India-First UPI Store Flow',
    category: 'events_ui',
    categoryLabel: 'Risk Events & UI',
    medium: 'Isometric Technical Plate',
    svgKind: 'ui_calendar_monetization',
    cameraSpec: 'Retention & Hybrid Monetization Wireframe',
    polyBudget: 'UPI ₹29–₹249 Tiers + Optional Rewarded Ads',
    godotRef: 'res://autoload/EconomyManager.gd',
    palette: ['#F59E0B', '#16A34A', '#3B82F6', '#7C3AED', '#FAF4EB'],
    description:
      'Hybrid India-first monetization layout pairing escalating 7-day login rewards (Day 1 ₹5K, Day 3 Scooter Speed, Day 7 Rare Manager) with ₹29 Starter Hustle Pack, ₹79 Remove Ads, and Armored Investor Van rewarded drops.',
  },
  {
    id: 'plate_22_tech_shader_budget',
    plateNumber: 'Plate 22',
    title: 'Vertex-Gradient Shader Palette & <75MB APK Blueprint',
    category: 'events_ui',
    categoryLabel: 'Asset Sheets',
    medium: 'Isometric Technical Plate',
    svgKind: 'tech_shader_budget',
    cameraSpec: 'Godot 4 Mobile Renderer Technical Pipeline',
    polyBudget: 'Target AAB: ~42 MB / 75 MB Max · 60 FPS SD680',
    godotRef: 'res://shaders/stylized_gradient_lit.gdshader',
    palette: ['#F59E0B', '#1B8A8F', '#C85A32', '#15803D', '#EC4899'],
    description:
      'Single 256×256 sRGB palette atlas + custom Godot 4 height-gradient toon shader (`stylized_gradient_lit.gdshader`) delivering vibrant stylized lighting at <85 draw calls and under 5s cold boot on 3GB RAM devices.',
  },
];
