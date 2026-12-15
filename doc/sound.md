# ElevenLabs Audio & Sound Effects Generation Guide (`sound.md`)

**Project:** Bharat Tycoon: Chai to IPO (Godot 4.3 Mobile)  
**Target Audio Footprint:** `<= 5.0 MB` total inside `assets/audio/` (keeps Android AAB under 75 MB)  
**Export Format for Godot 4:** `.ogg` (Ogg Vorbis) — `96 kbps` Mono `44.1 kHz` for SFX & Voice barks; `112 kbps` Stereo `44.1 kHz` for looping BGM/Ambience.

---

## 1. Recommended ElevenLabs Settings (Web UI or API)

- **Sound Effects Endpoint:** ElevenLabs **Sound Effects (v2)** (`https://elevenlabs.io/sound-effects` or `POST /v1/sound-generation`)
- **Prompt Influence:** `0.45 – 0.65` for crisp arcade-idle game SFX; `0.35` for natural street ambiences
- **Loudness Normalization:** Normalize final `.ogg` files to `-14 LUFS` (SFX) and `-18 LUFS` (BGM) so UI ticks never clip on phone speakers.
- **Zero Leading Silence:** Trim silence at start (`< 10 ms`) before importing into Godot 4 so rapid cash pickups feel instant.

---

## 2. Core Gameplay & UI SFX (`assets/audio/sfx/`)

Copy-paste these exact prompts into **ElevenLabs Sound Effects**:

| Target Filename | Duration | Influence | ElevenLabs Prompt |
| :--- | :---: | :---: | :--- |
| `sfx_cash_pickup.ogg` | `0.6s` | `0.60` | Crisp tactile mobile game rupee coin and paper cash pickup chime, bright ascending marimba and metallic coin sparkle, clean dry studio sound, no reverb tail |
| `sfx_cash_stack_big.ogg` | `1.2s` | `0.60` | Satisfying cascade of crisp paper banknotes riffling followed by a bright golden brass jackpot shimmer, upbeat casual tycoon mobile game reward sound |
| `sfx_pad_drain_tick.ogg` | `0.5s` | `0.65` | Short snappy wooden marimba and soft coin click tick for rapid upgrade meter spending in a mobile arcade game, clean minimal pop |
| `sfx_pad_unlock_pop.ogg` | `1.4s` | `0.55` | Rewarding low-end thump pop followed by a sparkling celebratory brass chime and wooden construction snap, mobile tycoon building unlock sound |
| `sfx_ui_tap.ogg` | `0.5s` | `0.65` | Clean soft tactile wooden marimba UI button click for a bright casual mobile game, warm friendly pop |
| `sfx_ui_error.ogg` | `0.6s` | `0.60` | Gentle playful double low woodblock bonk indicating not enough cash in a casual mobile game, non-harsh |
| `sfx_chai_pour.ogg` | `1.5s` | `0.50` | Hot tea pouring briskly from a metal kettle into a small terracotta clay cup with gentle boiling kettle steam hiss, cozy Indian street chai stall Foley |
| `sfx_kulhad_clink.ogg` | `0.7s` | `0.55` | Two small dry terracotta clay cups gently clinking together as tea is served on a wooden counter, crisp close-mic Foley |
| `sfx_customer_happy.ogg` | `0.9s` | `0.55` | Cheerful bright two-note acoustic kalimba chime with subtle sparkle confirming a happy served customer in a casual mobile game |
| `sfx_customer_angry.ogg` | `1.0s` | `0.55` | Short comical annoyed downward brass trombone wah sound effect when an impatient customer leaves in a cartoon tycoon game |

---

## 3. Stage-Specific Foley & Automation SFX (`assets/audio/sfx/`)

| Stage | Target Filename | Duration | Influence | ElevenLabs Prompt |
| :---: | :--- | :---: | :---: | :--- |
| Stage 2 | `sfx_kirana_scale.ogg` | `0.9s` | `0.55` | Vintage brass grocer weighing scale metallic clink followed by a quick paper grocery bag rustle, bright clean game Foley |
| Stage 2 | `sfx_scooter_deliver.ogg` | `1.6s` | `0.50` | Cheerful small Indian delivery scooter quick double horn beep beep followed by light zippy moped engine revving away |
| Stage 3 | `sfx_surat_loom.ogg` | `2.0s` | `0.50` | Rhythmic clean mechanical wooden and steel textile power loom shuttle clacking smoothly in a busy Indian fabric workshop, seamless loop feel |
| Stage 3 | `sfx_silk_crate.ogg` | `1.0s` | `0.55` | Heavy wooden export shipping crate thudding neatly onto a stone floor followed by a crisp packing tape zip |
| Stage 4 | `sfx_tech_server_hum.ogg` | `2.5s` | `0.45` | Subtle futuristic glowing cloud server rack soft electronic power-up chime and clean humming data beeps, modern sleek startup game SFX |
| Stage 4 | `sfx_hire_staff.ogg` | `1.2s` | `0.60` | Upbeat energetic whistle chirp and triumphant rising xylophone triad celebrating hiring a new employee in a tycoon game |
| Stage 5 | `sfx_ipo_bell_ring.ogg` | `3.5s` | `0.55` | Grand resonant heavy golden brass stock exchange IPO bell struck three loud ringing times followed by roaring cheering crowd applause and celebratory confetti pop |
| Shared | `sfx_zone_unlock_fanfare.ogg` | `2.8s` | `0.55` | Vibrant celebratory Indian fusion mobile game victory fanfare with bright sitar flourish, energetic dholak drum roll, and shimmering golden chimes |

---

## 4. Risk Events & Status Garage SFX (`assets/audio/sfx/`)

| Feature | Target Filename | Duration | Influence | ElevenLabs Prompt |
| :--- | :--- | :---: | :---: | :--- |
| VIP Rush | `sfx_vip_horn.ogg` | `1.8s` | `0.55` | Attention-grabbing royal Indian brass shehnai short dramatic fanfare combined with a sleek luxury car horn, urgent VIP arrival game alert |
| Deal Slider | `sfx_deal_tick.ogg` | `0.5s` | `0.65` | Crisp suspenseful game-show timer tick click for a 10-second investor negotiation gauge |
| Deal Win | `sfx_deal_success.ogg` | `1.6s` | `0.55` | Exciting game-show deal-locked ding chime followed by a bold cash register ka-ching and triumphant chord |
| Deal Miss | `sfx_deal_miss.ogg` | `1.1s` | `0.55` | Soft muted buzzer thud with small consolation coin chime, friendly casual mobile game |
| Diwali Surge | `sfx_festival_diwali.ogg` | `2.5s` | `0.50` | Festive Indian Diwali celebration burst with bright sparkling firework crackles, joyful dhol beats, and warm celebratory bells |
| Investor Van | `sfx_investor_van.ogg` | `2.0s` | `0.50` | Armored cash delivery van screeching smoothly to a stop, metallic back doors swinging open, and heavy stacks of cash tumbling out |
| Garage Tier 1 | `sfx_veh_cycle_bell.ogg` | `0.8s` | `0.60` | Classic metallic Indian roadster bicycle double tring-tring brass bell ring, bright crisp street sound |
| Garage Tier 2 | `sfx_veh_auto_horn.ogg` | `1.3s` | `0.55` | Iconic Indian yellow-black auto-rickshaw friendly pep-pep horn and light two-stroke putt-putt idle |
| Garage Tier 3 | `sfx_veh_bullet_rev.ogg` | `1.8s` | `0.55` | Deep iconic single-cylinder Royal Bullet cruiser motorcycle dug-dug-dug thump exhaust revving once proudly |
| Garage Tier 4 | `sfx_veh_suv_lock.ogg` | `1.2s` | `0.55` | Luxury executive SUV sleek electronic keyfob chirp-chirp unlock followed by a refined low V6 engine purr |
| Garage Tier 5 | `sfx_veh_heli_blades.ogg` | `2.5s` | `0.50` | Sleek executive corporate helicopter turbine spooling up with smooth rhythmic rotor blade whoosh-whoosh |

---

## 5. Ambient Loops & Stage Music (`assets/audio/bgm/`)

Generate with **ElevenLabs Music / Sound Effects (Loopable 15–22s)** and crossfade-loop in Audacity/FFmpeg:

| Target Filename | Duration | ElevenLabs Prompt |
| :--- | :---: | :--- |
| `bgm_stage1_tapri.ogg` | `20s` | Upbeat cozy Indian street morning acoustic groove, light rhythmic tabla beat, cheerful plucked acoustic guitar and warm bansuri flute melody, sunny playful mobile tycoon game background music, seamless loop, no vocals |
| `bgm_stage2_kirana.ogg` | `20s` | Lively bustling Indian bazaar instrumental loop, playful dholak percussion, bright mandolin and melodic sitar hooks, upbeat casual simulation game music, no vocals |
| `bgm_stage3_surat.ogg` | `20s` | Energetic stylish Gujarati-inspired modern folk fusion instrumental, crisp rhythmic percussion, bright santoor and uplifting bassline, prosperous business tycoon game loop, no vocals |
| `bgm_stage4_bengaluru.ogg` | `20s` | Clean upbeat modern Bengaluru startup tech-park lo-fi groove, bright marimba synths, subtle tabla hi-hat rhythm, inspiring optimistic productivity beat, seamless loop, no vocals |
| `bgm_festival_surge.ogg` | `18s` | High-energy celebratory Indian festival rush instrumental with driving dhol drums, joyful brass and shehnai riff, exciting double-speed arcade fever mode music, no vocals |
| `amb_indian_street.ogg` | `15s` | Soft pleasant warm daytime Indian neighborhood street ambience, distant gentle chatter, soft occasional scooter hum, subtle sparrows chirping, clean background bed |

---

## 6. Optional Short Character Voice Barks (`assets/audio/voice/`)

Use **ElevenLabs Text-to-Speech (Multilingual v2)** with an **Indian English / Hinglish** voice (`Stability: 0.45`, `Similarity: 0.75`, `Style: 0.35`):

| Filename | Character | Spoken Line |
| :--- | :--- | :--- |
| `vo_founder_chai.ogg` | Founder (Energetic young Indian male) | `"Garam cutting chai, ready!"` |
| `vo_founder_upgrade.ogg` | Founder | `"Full power! Business booming!"` |
| `vo_master_brew.ogg` | Chai Master (Warm Indian uncle) | `"Arre wah, kadak masala chai!"` |
| `vo_vip_arrive.ogg` | VIP Politician (Booming charismatic Indian male) | `"Namaste! Quick service, full bonus!"` |
| `vo_shark_deal.ogg` | Angel Investor (Sharp business tone) | `"Make your pitch — ten seconds on the clock!"` |
| `vo_ipo_ring.ogg` | Exchange Announcer | `"Congratulations! Bharat Tycoon is now listed on Dalal Street!"` |

---

## 7. Automated Laptop Generation Script (ElevenLabs API + FFmpeg → Godot `.ogg`)

Save this script on your laptop as `generate_audio.py`, set `ELEVENLABS_API_KEY`, and run `python generate_audio.py` to generate and compress all core SFX straight into `assets/audio/sfx/`:

```python
import os
import subprocess
import requests

API_KEY = os.environ["ELEVENLABS_API_KEY"]
OUT_DIR = "assets/audio/sfx"
os.makedirs(OUT_DIR, exist_ok=True)

SFX_QUEUE = [
    ("sfx_cash_pickup", 0.6, 0.60, "Crisp tactile mobile game rupee coin and paper cash pickup chime, bright ascending marimba and metallic coin sparkle, clean dry studio sound"),
    ("sfx_cash_stack_big", 1.2, 0.60, "Satisfying cascade of crisp paper banknotes riffling followed by a bright golden brass jackpot shimmer, upbeat casual tycoon mobile game reward sound"),
    ("sfx_pad_drain_tick", 0.5, 0.65, "Short snappy wooden marimba and soft coin click tick for rapid upgrade meter spending in a mobile arcade game"),
    ("sfx_pad_unlock_pop", 1.4, 0.55, "Rewarding low-end thump pop followed by a sparkling celebratory brass chime and wooden construction snap, mobile tycoon building unlock sound"),
    ("sfx_chai_pour", 1.5, 0.50, "Hot tea pouring briskly from a metal kettle into a small terracotta clay cup with gentle boiling kettle steam hiss"),
    ("sfx_vip_horn", 1.8, 0.55, "Attention-grabbing royal Indian brass shehnai short dramatic fanfare combined with a sleek luxury car horn, VIP arrival game alert"),
    ("sfx_deal_success", 1.6, 0.55, "Exciting game-show deal-locked ding chime followed by a bold cash register ka-ching and triumphant chord"),
    ("sfx_festival_diwali", 2.5, 0.50, "Festive Indian Diwali celebration burst with bright sparkling firework crackles, joyful dhol beats, and warm celebratory bells"),
    ("sfx_investor_van", 2.0, 0.50, "Armored cash delivery van screeching smoothly to a stop, metallic back doors swinging open, and heavy stacks of cash tumbling out"),
    ("sfx_ipo_bell_ring", 3.5, 0.55, "Grand resonant heavy golden brass stock exchange IPO bell struck three loud ringing times followed by roaring cheering crowd applause"),
]

for name, duration, influence, prompt in SFX_QUEUE:
    print(f"Generating {name}...")
    resp = requests.post(
        "https://api.elevenlabs.io/v1/sound-generation",
        headers={"xi-api-key": API_KEY, "Content-Type": "application/json"},
        json={"text": prompt, "duration_seconds": duration, "prompt_influence": influence},
        timeout=60,
    )
    resp.raise_for_status()
    mp3_path = os.path.join(OUT_DIR, f"{name}.mp3")
    ogg_path = os.path.join(OUT_DIR, f"{name}.ogg")
    with open(mp3_path, "wb") as f:
        f.write(resp.content)
    # Convert to mobile-optimized mono 96kbps OGG Vorbis with trimmed leading silence
    subprocess.run([
        "ffmpeg", "-y", "-i", mp3_path,
        "-af", "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-14:TP=-1.5",
        "-ac", "1", "-ar", "44100", "-c:a", "libvorbis", "-b:a", "96k", ogg_path
    ], check=True)
    os.remove(mp3_path)

print("Done! Drop generated .ogg files directly into Godot 4 assets/audio/sfx/.")
```
