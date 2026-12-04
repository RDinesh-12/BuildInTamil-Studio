---
name: playgama-publishing
description: >-
  Complete Playgama HTML5 / WebGL game publishing checklist and media kit standard.
  Activate whenever the user asks to prepare, package, or publish a game for Playgama
  (including SDK integration, Vite/WebGL build packaging, Developer Console covers,
  screenshots, and MP4 trailer/gameplay videos).
---

# Playgama Publishing & Media Kit Standard

Whenever preparing a game for **Playgama** (`developer.playgama.com`), **ALWAYS** ship both the compliant game build ZIP **and** the complete Developer Console media kit — do not leave any upload box empty unless the user explicitly asks for code-only output.

---

## 1. Mandatory Developer Console Media Deliverables

Place all release deliverables inside `<project>/playgama-release/` and reference them in `PLAYGAMA_SUBMISSION_KIT.md`:

| Console Slot | Format / Rules | Standard Deliverable |
| :--- | :--- | :--- |
| **Game Archive (ZIP)** | `.zip`, root must contain `index.html`, `<= 300 MB`, Latin filenames | `playgama-release/<slug>-playgama.zip` |
| **Cover — Square `1:1`** | `.png` / `.jpeg` / `.mpeg` | `playgama-release/icon_512x512.png` (or `1024x1024`) |
| **Cover — Portrait `9:16`** | `.png` / `.jpeg` / `.mpeg`, **`1080x1920`** | `playgama-release/cover_portrait_1080x1920.png` |
| **Cover — Landscape `16:9`** | `.png` / `.jpeg` / `.mpeg`, `>= 1280px` wide (`1280x720` or `1920x1080`) | `playgama-release/cover_1280x720.png` |
| **Screenshots** | `.jpg` or `.png`, `< 10 MB` each | `playgama-release/screenshots/*.png` (`3–5` peak gameplay & mode shots) |
| **Trailer** | Horizontal `.mp4` (`16:9`, H.264 `yuv420p` + AAC audio), `< 200 MB` | `playgama-release/<slug>_trailer_1280x720.mp4` (`15–25s`) |
| **Gameplay Videos** | `.mp4` (H.264 `yuv420p` + AAC audio), `< 200 MB` | `playgama-release/<slug>_gameplay_1280x720.mp4` (`12–20s` uninterrupted gameplay) |

**Visual QA Rule:** Always inspect generated cover PNGs and screenshots via `read_file` to verify zero clipped text, zero aspect-ratio distortion, and balanced padding.

---

## 2. Playgama Bridge SDK Technical Checklist (HTML5 / Vite / React / Canvas)

1. **Zero Pre-Initialization Calls:**
   - Load `./playgama-bridge.js` in `<head>` (via `@playgama/bridge/vite` `{ mode: 'local' }`) and place `playgama-bridge-config.json` next to `index.html`.
   - **Never** read `bridge.platform.*`, `bridge.device.*`, `bridge.storage.*`, `bridge.advertisement.*`, or call `bridge.setGameLoadingProgress()` before `await bridge.initialize()` completes (`bridge.isInitialized === true`). Guard every helper with a strict initialization check so zero `"Before using the SDK you must initialize it"` console errors occur.
2. **Lifecycle & Audio / Pause Compliance:**
   - Send `bridge.platform.sendMessage('game_ready')` strictly **once** after `bridge.initialize()`, cloud storage hydration, and asset preloading finish.
   - Track `gameplay_started` / `gameplay_stopped` idempotently so duplicate signals never fire.
   - Read `bridge.platform.isAudioEnabled` on startup and subscribe to:
     - `audio_state_changed`
     - `pause_state_changed`
     - `visibility_state_changed` (plus browser `visibilitychange`)
   - Keep platform/ad mute state **separate** from user audio settings so ads/tab switches never overwrite manual SFX/Music mute preferences.
3. **Zero External Requests:**
   - Bundle all fonts locally (`@fontsource/*`) — never load `fonts.googleapis.com` or `fonts.gstatic.com`.
   - Strip third-party studio SDKs (e.g., `gstatic.com` Playground scripts) and third-party analytics.
   - Exclude raw/unused design candidate folders so archive size stays lean.
4. **Storage & Monetization:**
   - Hydrate saves once at startup via `bridge.storage.get(keys, true)` and persist meaningful updates via `bridge.storage.set(...)` (use `localStorage` fallback only when standalone outside hosted portals).
   - Wire **Interstitial Ads** at natural breakpoints (`Restart`, `Main Menu` from Game Over), respecting `minimumDelayBetweenInterstitial` in `playgama-bridge-config.json` (never hardcode custom JS cooldowns, and skip immediately after a Rewarded Ad on the same summary screen).
   - Wire **Rewarded Ads** using `rewarded_state_changed` (grant reward **only** when `'rewarded'` state fires before `'closed'`), and hide Rewarded Ad UI in hosted portals if `isRewardedSupported === false`.
   - Show **Banner Ads** only on static menus (`START` / `GAME_OVER`) and call `hideBanner()` when active gameplay begins.
5. **Responsive & Adaptive Controls:**
   - Support desktop, mobile portrait (`360x640`), mobile landscape, and `1:1` square iframes with zero scrollbars and safe-area insets (`env(safe-area-inset-*)` + `bridge.device.safeArea`).
   - Adapt control hints for touch vs desktop (never show `"Press Esc"` or keyboard prompts on mobile).

---

## 3. Final Verification Gate Before Delivery

1. Run TypeScript check (`tsc --noEmit`) and production build (`npm run package:playgama`).
2. Verify ZIP root contains `index.html`, `playgama-bridge.js`, and `playgama-bridge-config.json`, and scan built JS/CSS/HTML for forbidden external URLs.
3. Generate all 3 cover ratios (`1:1`, `9:16` `1080x1920`, `16:9`), screenshots, Trailer MP4, and Gameplay MP4 (using `imageio_ffmpeg` + Pillow/NumPy when native `ffmpeg` is not on `PATH`).
4. Boot a preview server and verify in browser: `0` console errors, `0` failed/404 requests, `0` external requests, and responsive desktop/mobile/square layouts.
