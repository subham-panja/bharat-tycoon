# Production Game Design Document: Bharat Tycoon — Chai to IPO

**Version:** 1.0 (Godot 4.3 Mobile Production Blueprint)  
**Genre:** Hybrid-Casual 3D Arcade-Idle & Business Simulation  
**Target Platforms:** Android (Primary — API 24+, ARM64/ARMv7), iOS (Secondary)  
**Target Build Size:** < 75 MB APK/AAB (Budgeted at ~42 MB)  
**Visual Reference:** See `concept/CONCEPT_INDEX.md` for all 12 art direction & UI mockups.

---

## 1. Product Vision & Audience Pillars

**Bharat Tycoon: Chai to IPO** transforms the iconic Indian entrepreneurial journey—from pouring cutting chai on a busy street corner with ₹500 to ringing the Dalal Street IPO bell—into a tactile, ultra-responsive 3D arcade-idle tycoon game.

### Core Design Pillars
1. **Instant One-Hand Tactility:** Within 5 seconds of cold boot, the player moves freely with a floating thumbstick, brews cutting chai, serves impatient street customers, and scoops physical green-and-gold ₹ cash stacks.
2. **Authentic Indian Escalation:** Every business zone is instantly recognizable, aspirational, and culturally grounded: Roadside Chai Tapri → Bazaar Kirana Store → Surat Textile Hub → Bengaluru Tech Park → Dalal Street IPO Plaza.
3. **Active Hustle Meets Idle Depth:** Minutes 0–3 reward constant movement; minutes 3–15 unlock staff automation and floor upgrades; minutes 15+ shift into multi-zone empire management, high-stakes risk events, and prestige IPO scaling.
4. **Budget-Android Performance First:** Flat/gradient vertex-shaded low-poly 3D, a single shared 256×256 color-ramp palette, and strict draw-call budgeting keep frame rates locked at 60 FPS on Snapdragon 680 / Helio G85 devices.

---

## 2. Core Gameplay Loop & Progression Curves

### Micro-Loop (0–3 Minutes — Active Arcade Hustle)
1. **Collect Supplies:** Walk through the supply zone (milk cans, Assam tea sacks, kulhad crates) to stack items visually in the founder's arms.
2. **Brew & Serve:** Step behind the counter; items transfer automatically into the brass kettle / counter and serve waiting customers.
3. **Collect Physical Cash:** Customers drop bundled ₹ rupee stacks in the pickup tray; walking over them vacuums bills toward the player with rising-pitch audio and subtle screen shake.
4. **Step on Glowing Floor Pads:** Standing on a glowing emerald/gold pad drains ₹ smoothly (at `max(cost * 0.85, 120)/s`) until complete, popping new equipment, seating, or staff into the scene with a spring-back scale animation.

### Meso-Loop (3–20 Minutes — Automation & Risk Events)
- **Staff Roles (`StaffWorkerAI.gd`):**
  - **Chai Master:** Automates brewing & serving cycles at the counter.
  - **Cashier:** Auto-collects counter cash and increases customer checkout throughput.
  - **Delivery Rider:** Dispatches scooter/bike orders for burst ₹ payouts every cycle.
  - **Manager:** Multiplies local zone income and keeps offline production running efficiently.
- **Active Risk Events (`RiskEventManager.gd`, every 120–240 seconds):**
  - **VIP Rush (25s timer):** Celebrity or local politician arrives with a golden halo and exclamation marker. Serving before timeout yields **5x base cash** + camera punch.
  - **Deal Negotiation (10s modal — `DealNegotiationUI.gd`):** Shark-style angel investor or wholesale supplier pitches a deal. Stop the oscillating needle inside the emerald sweet spot (`0.42–0.58`) for a **3x payout** (miss still grants 0.5x consolation).
  - **Festival Surge (45s timer):** Diwali (warm lantern/diya night tint), Holi (color powder bursts), or Cricket Match Day doubles customer spawn rate and applies a **2x footfall revenue multiplier**.

### Macro-Loop (20+ Minutes — Zone Unlocks & IPO Prestige)
| Stage | Business Zone | Unlock Cost | Base Customer Payout | Revenue Milestone to Next |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Roadside Chai Tapri | Starter (₹500 cash) | ₹35 | ₹5,000 |
| 2 | Bazaar Kirana Store | ₹5,000 | ₹180 | ₹75,000 |
| 3 | Surat Textile Hub | ₹75,000 | ₹1,450 | ₹15,00,000 (₹15 L) |
| 4 | Bengaluru Tech Park | ₹15,00,000 (₹15 L) | ₹18,000 | ₹10,00,00,000 (₹10 Cr) |
| 5 | Dalal Street IPO Plaza | ₹10,00,00,000 (₹10 Cr) | Prestige Trigger | Ring IPO Bell → Permanent Founder Equity % |

---

## 3. Economy, Indian Number Formatting & Offline Math

### Currencies (`EconomyManager.gd`)
- **Rupees (`₹`) — Soft Currency:** Primary progression loop currency. Formatted using authentic Indian numbering:
  - `< 1,000`: `₹500`
  - `1,000 – 99,999`: `₹12.5K`
  - `1,00,000 – 99,99,999` (Lakhs): `₹4.50 L`
  - `>= 1,00,00,000` (Crores): `₹1.25 Cr`
- **Gold Coins / Gems — Hard Currency:** Earned from milestones, 7-day calendar, and UPI IAP packs. Spent on permanent manager upgrades, instant speed timers, and founder/kettle cosmetics.
- **Founder Equity (`%`) — Prestige Currency:** Awarded upon ringing the IPO bell based on lifetime earnings (`floor(sqrt(lifetime_rupees / 1e7) * 5)`). Each `1%` Founder Equity adds `+15%` permanent global income multiplier (`1.0 + equity * 0.15`).

### Global Multiplier Formula
```text
TotalMultiplier = (1.0 + FounderEquityPct * 0.15)
                * (HasVIPPass ? 1.5 : 1.0)
                * (Ad2xBoostActive ? 2.0 : 1.0)
                * (FestivalSurgeActive ? 2.0 : 1.0)
                * (1.0 + GaragePrestigeBonus)
```

### Offline Play & Earnings Cap
- 100% offline-playable with encrypted local save (`user://bharat_tycoon_save.json`).
- Offline production runs at **50% of active passive income/sec**, capped at **2 hours (7,200s)** by default.
- Cap expands up to **6 hours (21,600s)** via Manager upgrades, Tycoon VIP Pass, or watching a rewarded ad on return (**2x Double Offline Earnings** modal).

---

## 4. Monetization Strategy (India-First Hybrid)

### Rewarded Video Ads (Opt-In High-Value)
| Placement | Trigger | Reward |
| :--- | :--- | :--- |
| **2x Revenue Boost** | Persistent HUD button | 2x all ₹ income for 10 minutes |
| **Investor Van Drop** | Armored van parks outside zone every 4–6 mins | Instant lump sum (`180s` of current passive income) |
| **Double Offline Earnings** | Welcome-back modal (`> 5 mins` away) | 2x collected offline ₹ |
| **Staff Speed Surge** | Staff HUD icon | +50% movement & cycle speed for 5 minutes |

### Controlled Interstitials
- **Zero forced ads during the first 10 minutes** of total playtime.
- Thereafter capped at **1 interstitial per 4–5 minutes**, triggered strictly at natural transitions (switching business zones, closing the 7-day calendar). Never interrupts active joystick movement.

### Localized UPI-Friendly In-App Purchases
| SKU | Price (INR) | Contents |
| :--- | :--- | :--- |
| `starter_hustle_pack` | **₹29** | 2x Permanent Walk Speed + 100 Gems + Golden Kettle Skin |
| `remove_forced_ads` | **₹79** | Permanently disables interstitials (rewarded ads stay opt-in) |
| `tycoon_vip_pass` | **₹149** | No forced ads + 2x offline cap + 1.5x permanent income multiplier |
| `gems_small` | **₹49** | 120 Gems |
| `gems_medium` | **₹99** | 300 Gems |
| `gems_large` | **₹249** | 900 Gems |

---

## 5. Retention & Live-Ops Hooks

### 7-Day Login Calendar
- **Day 1:** ₹5,000 Cash Injection
- **Day 2:** 30 Gems
- **Day 3:** Scooter Speed Boost (+35% movement for 24h)
- **Day 4:** ₹25,000 Cash Drop
- **Day 5:** 75 Gems
- **Day 6:** 2x Revenue Ticket (30 mins)
- **Day 7:** Rare Manager Unlock (Permanent +25% Zone Automation)

### Lifestyle & Status Garage (`GarageController.gd`)
Visible vehicles parked outside every business HQ that grant cumulative prestige bonuses:
1. **Hero Cycle** — ₹1,500 (+5% prestige bonus)
2. **Auto-Rickshaw** — ₹7,500 (+12% prestige bonus)
3. **Royal Bullet Bike** — ₹25,000 (+25% prestige bonus)
4. **Executive SUV** — ₹1.00 L (+50% prestige bonus)
5. **Tycoon Helicopter** — ₹5.00 L (+125% prestige bonus)

### Milestone Achievements
- *First ₹10K* ("Tapri Hustler") → 15 Gems
- *Serve 500 Chais* ("Cutting Chai Legend") → 25 Gems
- *Hire 10 Staff* ("Job Creator") → 40 Gems
- *Earn ₹1 Crore* ("Crorepati Founder") → 100 Gems
- *Ring the IPO Bell* ("Dalal Street Icon") → 250 Gems

---

## 6. Controls, Camera & UX Standards
- **Floating Virtual Joystick (`FloatingJoystick.gd`):** Appears anywhere under the player's thumb on the lower 70% of the screen (`max_radius = 92px`, `deadzone = 0.12`).
- **Orthographic Isometric Camera (`IsometricCameraRig.gd`):** 45° pitch (`rotation_degrees = Vector3(-45, 45, 0)`), ortho size `14.5` (smooth zoom-out to `16.5` on new zone/area unlock), decaying trauma screen shake on cash bursts and VIP payouts.
- **Target KPIs:** D1 Retention >= 42%, D7 Retention >= 15%, Session Length 8–12 mins, Cold Boot < 5s, Crash-free rate >= 99.5%.
