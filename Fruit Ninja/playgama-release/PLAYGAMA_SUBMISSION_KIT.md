# Playgama Publishing & Submission Kit — Fruit Breeze

## 1. Ready-to-Upload Files
- **Game Archive (ZIP):** `playgama-release/fruit-breeze-playgama.zip`
  - Root contains `index.html`, `playgama-bridge.js`, `playgama-bridge-config.json`, and `assets/`.
  - Zero external CDN requests (Fraunces + Nunito fonts & Playgama Bridge v2.4.4 bundled locally).
  - Uncompressed build folder: `dist-playgama/`.
- **Cover Images:**
  - **Square 1:1 (512x512):** `playgama-release/icon_512x512.png`
  - **Portrait 9:16 (1080x1920):** `playgama-release/cover_portrait_1080x1920.png`
  - **Landscape 16:9 (1280x720):** `playgama-release/cover_1280x720.png`
- **Gameplay Screenshots (1280x720 PNG, < 10 MB):** `playgama-release/screenshots/`
  - `01_morning_garden_slice.png`
  - `02_combo_gust_sunset.png`
  - `03_twilight_golden_fruit.png`
  - `04_arcade_power_frenzy.png`
  - `05_moonlit_zen_sanctuary.png`
- **Horizontal Trailer Video (1280x720 MP4, < 200 MB):** `playgama-release/fruit_breeze_trailer_1280x720.mp4`
- **Gameplay Video (1280x720 MP4, < 200 MB):** `playgama-release/fruit_breeze_gameplay_1280x720.mp4`

---

## 2. Playgama Developer Console Metadata (`Add Game`)
- **Title:** `Fruit Breeze`
- **Engine:** `HTML5 / Custom (React + TypeScript + Canvas)`
- **Tagline / Hook:** `Graceful fruit slicing across evolving watercolor gardens.`
- **Genre:** `Arcade`
- **Supported Devices:** `Desktop`, `Mobile`, `Tablet`
- **Supported Screen Orientations:** `Landscape`, `Portrait` (responsive full-viewport + safe-area support)
- **Languages:** `English (en)`, `Russian (ru)`, `Spanish (es)`

### Short Description
> Slice sun-ripened fruit across tranquil watercolor countryside gardens! Master Classic, Arcade 60s Blitz, and Zen 90s modes, chain multi-fruit combos, catch Frost/Frenzy/2X power fruits, and unlock custom Breeze Blades.

### Full Description
> Step into a tranquil hand-painted countryside garden in **Fruit Breeze** — a tactile watercolor fruit-slicing arcade game built for crisp mouse and multi-touch swipes.
>
> **Three Distinct Modes:**
> - **Classic:** 3 blossom lives, smoky Ember Bombs, and rewarded Second Wind revives.
> - **Arcade 60s Blitz:** Fast-paced 60-second rush with Frost Freeze, Blossom Frenzy, and 2X Sunburst power fruits plus end-of-round bonus badges.
> - **Zen 90s Rush:** Pure relaxing fruit-slicing flow with zero bombs and zero penalties.
>
> **Features:**
> - Accurate swept-segment & multi-touch slicing with true cross-section fruit halves and watercolor juice splatters
> - Seasonal garden transformations every 200 points (Morning, Sunset, Lantern Twilight, Moonlit Bamboo)
> - Unlock 6 Breeze Blades in the Blade Dojo by earning Garden Petals & completing rotating missions
> - Cloud saves, global leaderboards, achievements, and adaptive performance modes (`Auto`, `High`, `Smooth`)

### How to Play
> Swipe your finger or drag your mouse across airborne fruit to slice them along your cut angle. Chain 3+ fruits in a single swipe for Combo Gust bonuses, hit dead-center for Perfect Slices (+5), avoid smoky Ember Bombs, and slice special Power Fruits for Frost Freeze, Blossom Frenzy, and Double Points!

### Tags
`arcade`, `fruit`, `slicing`, `casual`, `relaxing`, `watercolor`, `high-score`, `mobile-friendly`

---

## 3. Declared Playgama Bridge SDK Modules
Check these in the Playgama Developer Console submission checklist:
- **Platform Lifecycle:** `game_ready`, `gameplay_started`, `gameplay_stopped`, `platform.language`, `platform.isAudioEnabled`, `AUDIO_STATE_CHANGED`, `PAUSE_STATE_CHANGED`, `VISIBILITY_STATE_CHANGED`
- **Cloud Storage:** `storage.get` / `storage.set` (`fruit_breeze_save_v2`)
- **Advertising:**
  - **Interstitial:** Placements `restart`, `menu_return` (`minimumDelayBetweenInterstitial: 60`)
  - **Rewarded:** Placements `second_wind` (Classic revive), `double_petals` (2x Game Over Petals)
  - **Banner:** Bottom menu banner (`main_menu`, `game_over`, hidden immediately during gameplay)
- **Leaderboards:** `classic_best` (main), `arcade_best`, `zen_best`
- **Achievements:** `first_slice`, `combo_5`, `golden_hunter`, `sunset_garden`, `blade_collector`
- **Social:** `social.share` (with Web Share / Clipboard fallback)
- **Safe Area:** `game.adaptToSafeArea: true` + CSS `env(safe-area-inset-*)`
