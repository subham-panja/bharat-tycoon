# Level Design Document: Bharat Tycoon — Chai to IPO

**Grid Standard:** `1.0m × 1.0m` world unit snapping  
**Camera Angle:** Fixed Isometric 3/4 Orthographic (`Pitch: -45°`, `Yaw: 45°`, `Size: 14.5`)  
**Corridor Clearances:** Minimum `2.5m` walkable paths around counters and pads to prevent thumbstick snagging.

---

## 1. Spatial Architecture & Universal Zone Anatomy

Every business zone (`res://scenes/zones/*.tscn`) follows a consistent spatial reading grammar so players immediately understand flow from top-left to bottom-right in portrait `1080×1920` orientation:

1. **North-West / Top Center (`Z: -3m to -7m`):** Hero landmark structure (Tapri canopy, Kirana shopfront, Surat textile arch, Bengaluru glass tower, Dalal Street Exchange).
2. **Center Play Pocket (`Z: -1m to +3m`):** Active hustle loop — supply pickup zone on the left, service counter in the middle, cash stack drop tray on the right, and customer queue lane approaching from `+Z`.
3. **Interactive Upgrade Ring (`Z: +1.5m to +7.0m`):** Glowing emerald/gold floor pads (`FloorUpgradePad.gd`) positioned along natural sightlines so players effortlessly discover the next upgrade.
4. **South-West Corner (`X: -7.5m to -10.5m, Z: +6.0m to +8.5m`):** **Lifestyle & Status Garage Bay** (`GarageController.gd`) where the player's highest owned vehicle (Cycle → Auto → Bullet → SUV → Helicopter) is visibly parked.
5. **Roadside Curb (`Z: +9.0m`):** Event lane where VIP vehicles arrive and the armored **Investor Van** parks during rewarded-ad cash drops.

---

## 2. Stage-by-Stage Level Breakdown

### Stage 1 — Roadside Chai Tapri (`scenes/zones/ChaiTapriZone.tscn`)
- **Concept Reference:** `concept/05_stage_01_chai_tapri.jpg`
- **Footprint:** `18m × 18m` sunlit street corner plinth.
- **Visual Theme:** Warm terracotta & sandstone street tiles, saffron-and-white striped bamboo awning, glowing brass samovar kettle with steam puffs, terracotta kulhad crates, red/blue plastic stools, hand-painted *"CHAI TAPRI"* signboard, and marigold toran garlands.
- **Pacing Goal (0–4 Minutes):** Teach joystick movement, brewing, cash vacuuming, first floor pad upgrade, and hiring the first automated staff member.
- **Upgrade Pads:**
  1. `tapri_kettle_2` — *Brass Boiler Lv.2* (`₹250`, `+₹18/s`)
  2. `tapri_seating_stools` — *Street Seating & Parle-G Jar* (`₹450`, `+₹32/s`)
  3. `tapri_staff_master` — *Hire Chai Master* (`₹600`, `+₹45/s`, spawns `StaffWorker.tscn`)
  4. `tapri_bun_maska` — *Bun Maska & Samosa Counter* (`₹1,800`, `+₹110/s`)
  5. `tapri_zone_gate` — *Unlock Bazaar Kirana Store* (`₹5,000`)

---

### Stage 2 — Bazaar Kirana Store (`scenes/zones/KiranaStoreZone.tscn`)
- **Concept Reference:** `concept/06_stage_02_kirana_store.jpg`
- **Footprint:** `22m × 22m` bustling Indian neighborhood market square.
- **Visual Theme:** Vibrant turquoise & marigold plaster walls, overflowing burlap sacks of basmati rice and yellow dal, colorful masala spice racks, hanging snack sachets, brass weighing scales, and a yellow-and-teal delivery scooter parked outside.
- **Pacing Goal (4–12 Minutes):** Introduce multi-station logistics (shelf restocking + cashier checkout + delivery rider dispatch) and the first Shark-style **Deal Negotiation** mini-game.
- **Upgrade Pads:**
  1. `kirana_spice_aisle` — *Masala & Dal Aisle* (`₹6,000`, `+₹180/s`)
  2. `kirana_staff_cashier` — *Hire Kirana Cashier* (`₹12,000`, `+₹420/s`)
  3. `kirana_delivery_scooter` — *10-Min Scooter Bay* (`₹24,000`, `+₹950/s`)
  4. `kirana_cold_fridge` — *Lassi & Cold Drink Cooler* (`₹42,000`, `+₹1,600/s`)
  5. `kirana_zone_gate` — *Unlock Surat Textile Hub* (`₹75,000`)

---

### Stage 3 — Surat Textile & Silk Hub (`scenes/zones/SuratTextileZone.tscn`)
- **Concept Reference:** `concept/07_stage_03_surat_textile_hub.jpg`
- **Footprint:** `26m × 26m` open-cutaway wholesale fabric warehouse & showroom atrium.
- **Visual Theme:** Warm sandstone archways, jewel-toned magenta, gold, and peacock-blue silk fabric rolls stacked high, humming automated Jacquard power looms, wholesale buyer desks, and export cargo loading bay.
- **Pacing Goal (12–25 Minutes):** Transition from single-cup retail to high-volume B2B wholesale stacks; introduce Floor Manager automation and **Festival Surge (Diwali/Holi)** double-footfall waves.
- **Upgrade Pads:**
  1. `surat_jacquard_loom` — *Jacquard Power Loom* (`₹95,000`, `+₹2,800/s`)
  2. `surat_export_dock` — *Wholesale Export Dock* (`₹2.20 L`, `+₹7,200/s`)
  3. `surat_floor_manager` — *Hire Floor Manager* (`₹4.50 L`, `+₹16,500/s`)
  4. `surat_bridal_salon` — *Royal Banarasi Showroom* (`₹9.00 L`, `+₹34,000/s`)
  5. `surat_zone_gate` — *Unlock Bengaluru Tech Park* (`₹15.00 L`)

---

### Stage 4 — Bengaluru Tech Park (`scenes/zones/BengaluruTechZone.tscn`)
- **Concept Reference:** `concept/08_stage_04_bengaluru_tech_park.jpg`
- **Footprint:** `30m × 30m` modern glass-and-greenery unicorn campus.
- **Visual Theme:** Sunlit reflective cyan glass facade, terraced rooftop gardens with neem/palm trees, glowing server cluster racks, startup demo pitch pods, artisanal cold-brew coffee kiosk, and a rooftop helipad preparation ring.
- **Pacing Goal (25–45 Minutes):** High-velocity Crore-scale income scaling, frequent Angel Investor Deal Negotiations, Tycoon Helicopter unlock, and approaching the ₹10 Crore IPO valuation threshold.
- **Upgrade Pads:**
  1. `blr_server_rack` — *Cloud Server Cluster* (`₹18.00 L`, `+₹48,000/s`)
  2. `blr_hire_cto` — *Hire Principal CTO* (`₹45.00 L`, `+₹1.35 L/s`)
  3. `blr_helipad_unlock` — *Rooftop Helipad & IPO Prep* (`₹1.00 Cr`, `+₹3.50 L/s`)
  4. `blr_global_hq` — *Global FinTech Tower Wing* (`₹4.00 Cr`, `+₹12.00 L/s`)
  5. `blr_ipo_gate` — *Enter Dalal Street IPO Plaza* (`₹10.00 Cr`)

---

### Stage 5 (Endgame / Prestige) — Dalal Street IPO Plaza (`scenes/zones/DalalStreetIPOZone.tscn`)
- **Concept Reference:** `concept/09_stage_05_dalal_street_ipo.jpg`
- **Footprint:** `28m × 28m` ceremonial heritage stock exchange plaza.
- **Visual Theme:** Iconic curved stone-and-glass stock exchange facade, bright emerald LED ticker reading `BHARAT TYCOON +240%`, red carpet leading up to an ornate golden IPO Bell stage, cheering investor crowd, brass bull statue, and executive helicopter pad.
- **Core Mechanic:** Stepping onto `PadRingIPOBell` opens the **IPO Launch Modal**, showing projected permanent **Founder Equity %**, triggers golden confetti + brass bell SFX + camera zoom-out, and cleanly resets zones to Stage 1 with permanent global income multipliers intact.

---

## 3. Customer Queue & Flow Tuning
- **Queue Spacing:** `1.15m` between customers along spline/anchor points facing `-Z`.
- **Base Patience:** `22.0s` (`CustomerAI.gd`). At `< 7s`, an overhead amber patience ring pulses red.
- **VIP Spawn:** Uses the express VIP carpet lane on the right side (`X: +4.5m`) so players spot the golden halo immediately and never lose them in a regular queue.
- **Festival Surge:** Doubles spawn cadence from `2.8s` to `1.4s` and increases concurrent cap from `10` to `18` pooled `Customer.tscn` instances.
