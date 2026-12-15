# Original Game Design Document Brief (Source Prompt)

> Preserved verbatim from the initial project specification for **Bharat Tycoon: Chai to IPO**.

---

## 1. High-Concept Overview

- **Working Title:** Bharat Tycoon: Chai to IPO
- **Genre:** Hybrid-Casual 3D Arcade-Idle & Business Simulation
- **Platform:** Android (Primary, mid-range/budget optimized), iOS (Secondary)
- **Target Audience:** Casual & mid-core mobile gamers (ages 16–38) in India, South Asia, and the global diaspora.
- **Art Style:** Stylized Low-Poly 3D (Isometric / 3/4 top-down camera), vibrant Indian color palette, flat/gradient vertex shading for ultra-lightweight performance.
- **Target Build Size:** Under 75 MB (APK/AAB).

### Elevator Pitch
Start with a single roadside chai tapri and ₹500 in your pocket. Serve impatient customers, reinvest cash stacks into bustling Indian businesses—from a Kirana store to a Surat textile hub and a Bengaluru tech park—negotiate Shark-style investor deals, and ring the IPO bell to become India’s richest tycoon.

---

## 2. Core Gameplay Loop

The game blends active arcade-idle movement (high early-game retention) with automated tycoon management (mid/late-game depth).

- **Active Hustle (0–3 Minutes):** Move your character with a floating virtual joystick to collect supplies, serve customers, and pick up physical cash stacks.
- **Expand & Upgrade:** Walk onto glowing floor pads to spend cash—unlocking new counters, seating, decor, and equipment.
- **Hire & Automate:** Hire staff (Chai Master, Cashier, Delivery Rider, Manager) so businesses generate passive income while you focus on expansion.
- **Active Risk Events (Every 2–4 Minutes):**
  - **VIP Rush:** A celebrity or local politician arrives—serve them before the timer runs out for a 5x cash bonus.
  - **Deal Negotiation:** A quick 10-second slider/choice mini-game to haggle with a supplier or pitch an angel investor.
  - **Festival Surge:** Diwali, Holi, or Cricket Match Day triggers 2x customer footfall.
- **Scale & Prestige (City Unlock / IPO):** Reach the revenue milestone of a business zone to buy the next iconic Indian venture and eventually launch your IPO (Prestige Reset) for permanent Founder Equity multipliers.

---

## 3. Controls & Camera

- **Controls:** One-handed floating joystick for character movement + simple tap UI for hiring, upgrades, and mini-game choices.
- **Camera:** Fixed-angle 3D isometric follow camera (45° pitch) with smooth zoom-out during new area unlocks and subtle screen shake on big cash pickups.
- **Offline Play:** 100% playable offline (offline earnings cap at 2 hours, extendable to 6 hours via upgrades or rewarded ads).

---

## 4. Economy & Currencies

- **Rupees (₹) — Soft Currency:** Earned from customers, deliveries, and offline idle income. Used for all business upgrades, staff hiring, and zone expansions.
- **Gold Coins / Gems — Hard Currency:** Earned sparingly from milestones, achievements, and daily streaks, or purchased via IAP. Used for instant timers, permanent manager boosts, and cosmetic skins.
- **Founder Equity (%) — Prestige Currency:** Earned by taking your conglomerate public (IPO). Grants permanent global income multipliers.

---

## 5. Monetization Strategy (India-First Hybrid)

### A. Rewarded Video Ads (Primary Revenue Driver)
- **2x Revenue Boost:** Watch 1 ad for 10 minutes of 2x cash.
- **Instant Cash Drop (Investor Van):** An armored van parks outside offering a large lump sum of ₹ for watching an ad.
- **Double Offline Earnings:** 2x multiplier when returning to the game.
- **Free Staff Speed Boost:** All workers move 50% faster for 5 minutes.

### B. Interstitial Ads (Controlled)
- Triggered only after the first 10 minutes of play, capped at 1 ad every 4–5 minutes during natural transitions (e.g., switching business zones). Never interrupt active movement.

### C. Localized In-App Purchases (UPI-Friendly Pricing)
- **Starter Hustle Pack (₹29):** 2x Permanent Speed + 100 Gems + Golden Kettle skin.
- **Remove Forced Ads (₹79):** Permanently removes interstitial ads (rewarded ads remain optional).
- **Tycoon VIP Pass (₹149):** No forced ads + 2x offline cap + 1.5x permanent income.
- **Gem Packs:** ₹49, ₹99, ₹249.

---

## 6. Retention & Live-Ops Hooks

- **7-Day Login Calendar:** Escalating rewards (Day 1: ₹5,000, Day 3: Scooter speed boost, Day 7: Rare Manager).
- **Lifestyle & Status Garage:** Players spend surplus cash on visible status symbols parked outside their HQ (Cycle → Auto-Rickshaw → Bullet Bike → SUV → Helicopter).
- **Milestone Achievements:** Short, dopamine-heavy goals ("Serve 500 Chais", "Hire 10 Staff", "Earn ₹1 Crore").

---

## 7. Technical Performance Targets

- **Engine:** Unity (URP - Mobile 3D) or Godot 4 (Mobile Renderer). *(Selected: Godot 4.3 Mobile Renderer)*
- **Frame Rate:** Locked 60 FPS on mid-range Android (e.g., Snapdragon 680 / Helio G85, 4GB RAM) and stable 30+ FPS on budget 3GB RAM devices.
- **Cold Boot Time:** Under 5 seconds.
