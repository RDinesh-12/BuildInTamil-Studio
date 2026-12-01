# Hue Studio — Playgama Storefront Submission Pack

**Developer Studio**: BuildInTamil Studio (`RDinesh-12/BuildInTamil-Studio`)  
**Game Title**: Hue Studio  
**Tagline**: Hand-drawn storybook coloring book, Free Canvas sketchbook, and HD studio artwork exporter.  
**Build Target**: Playgama Bridge v2 (`@playgama/bridge` v2.4.4, `mode: 'local'`)  
**Upload Archive**: `builds/dist-playgama.zip` (`1.94 MB`, `62` ZIP entries)

---

## 1. Playgama Storefront Listing Copy

### Short Description (up to 160 chars)
Color 20 hand-inked storybook worlds, draw freely with Ink Pen & Symmetry, or import your own photos — then export crisp HD PNG, JPG, or printable sheets!

### Full Game Description
Welcome to **Hue Studio**, a cozy creative atelier crafted for players who love hand-drawn illustration, mindful coloring, and open sketching:

- **20 Hand-Drawn Coloring Pages**: Expressive organic dip-pen & pencil illustrations across Animals, Scenes, and Environments — including *Fox Woodland*, *Reef Turtle & Dolphin*, *Cozy Bakery*, *Sakura Teahouse*, *Alpine Pine Peaks*, and *Enchanted Mushroom Glade*.
- **Switchable Ink Aesthetics**: Flip any sheet live between **Dip Pen**, **Pencil**, and **Clean** ink styles, plus decorative frame borders (*Clean*, *Leaves*, *Stars*, *Swirls*) and *4:3 Landscape / 3:4 Portrait* aspect modes.
- **Smart Watertight Studio Tools**: One-tap **Flood Fill** that stays crisp inside ink lines, textured watercolor **Brush**, soft **Airbrush** shading, **Pastel Blend / Smudge**, chisel **Marker**, pressure-tapered **Ink Pen**, **Eraser** (`Paint Only` or `Paint + Ink`), **Eyedropper**, adjustable brush size/opacity, **Stay Inside Lines** lock, **Mirror / 4-Way Mandala Symmetry** across both Catalog & Free Canvas sheets, Undo/Redo, and Zoom/Pan.
- **Free Canvas & Photo-to-Sketch Importer**: Start from blank, grid, or dot-journal paper with **Ink Pen**, **Airbrush**, **Blend**, and **Symmetry**, or convert your own photos into colorable line-art pages.
- **Pip's Magic Hint & Live Matching**: Need a boost? Reveal subtle uncolored zone guides (`Gaps`) or trigger **Pip's Magic Hint** (`Hint`) to auto-fill a tricky zone while climbing toward 3-Star mastery.
- **Automatic Save Progress & Cloud Resume**: Unfinished paintings (including custom edited Catalog ink outlines, all 20 catalog pages, Free Canvas sketches, and imported photos) auto-save cleanly via IndexedDB + Playgama Cloud Storage (`bridge.storage`), displaying **Resume • X%** badges, an **In Progress** Catalog tab, and a one-click **Continue** card on launch.
- **Daily Pick Streak & Calm Zen Mode**: Complete each day's **Daily Pick** for a `+250` studio bonus and multi-day streak tracking, or toggle **Zen** mode in the top bar for distraction-free coloring.
- **Universal HD Artwork Export**: Watch a short ad to save, copy to clipboard, share, or print/save PDF as **Colored Artwork** or **Transparent Ink Line-Art** in **PNG** or **JPG** up to **Ultra 4x** (`2560×1920`) resolution, or download directly from **My Mastery Gallery** and **Saved Free Canvas**.

### Suggested Categories & Tags
- **Primary Category**: Casual / Art & Coloring
- **Secondary Category**: Cozy / Puzzle / Creative
- **Tags**: coloring, painting, drawing, cozy, hand-drawn, sketchbook, art, relaxing, animals, kids-friendly, family

### Controls
- **Desktop**: Left-click / drag to fill, airbrush, blend, brush, or edit outlines; Mouse Wheel / Zoom buttons to zoom; Hold `Space` + drag or toggle Pan tool to move sheet; Shortcuts: `G` Fill, `P` Ink Pen, `B` Brush, `A` Airbrush, `M` Marker, `D` Blend, `E` Eraser, `I` Eyedropper, `Ctrl+Z` / `Ctrl+Y` Undo/Redo, `Esc` Menu/Close.
- **Mobile / Touch**: Touch tap to fill, drag to paint, pinch or use canvas zoom/undo controls, slide bottom Tools & Color drawers.

---

## 2. Included Storefront Visual Assets (`playgama-release-assets/`)

| File | Resolution | Usage |
| :--- | :--- | :--- |
| `playgama_cover_landscape_1920x1080.png` | `1920 × 1080` | Playgama Landscape Cover |
| `playgama_cover_portrait_1080x1920.png` | `1080 × 1920` | Playgama Portrait Cover |
| `playgama_cover_square_1024x1024.png` | `1024 × 1024` | Playgama Square Icon / Tile |
| `screenshots/screenshot_01_title_studio.png` | `1920 × 1080` | Title & Featured Hand-Drawn Pages |
| `screenshots/screenshot_02_fox_woodland_painting.png` | `1920 × 1080` | Active Painting & Studio Tools |
| `screenshots/screenshot_03_sakura_teahouse.png` | `1920 × 1080` | Detailed Storybook Illustration Showcase |
| `screenshots/screenshot_04_catalog_collection.png` | `1920 × 1080` | 20-Page Catalog & Color Preview |
| `screenshots/screenshot_05_export_studio.png` | `1920 × 1080` | HD PNG / JPG / PDF Export Studio Modal |

---

## 3. Technical & Compliance Checklist

- [x] **Local Playgama Bridge v2 SDK**: Bundled locally (`playgama-bridge.js` v2.4.4) via `@playgama/bridge/vite` (`mode: 'local'`) with generated `playgama-bridge-config.json` at ZIP root.
- [x] **Lifecycle Events**: Calls `bridge.initialize()`, flushes `platform.sendMessage('game_ready')` once fonts/assets and bridge are ready, tracks `gameplay_started`, `gameplay_stopped`, and `level_completed`.
- [x] **Audio & Pause Handling**: Listens to `pause_state_changed`, `audio_state_changed`, and `visibility_state_changed`, muting both WebAudio music and procedural SFX immediately (`'playground-mute'` + React `platformPaused` guard) and resuming cleanly.
- [x] **Zero External Network Calls**: All fonts (`@fontsource/fredoka`, `@fontsource/nunito`), audio, textures, and SDK runtime files are bundled inside `dist-playgama/`. Headless Chrome verification recorded `0` external network requests and `0` uncaught JS exceptions.
- [x] **Ads, Storage & Leaderboards**: Rewarded / fallback Interstitial ads gate every artwork export & download (`showAdForExport`), Interstitials also trigger cleanly at artwork-completion transitions with a 45–55s cooldown, optional Rewarded hook powers **Pip's Magic Hint** (`rewarded` event gated), drafts & progress sync via IndexedDB + `bridge.storage` with `localStorage` fallback, and score submits safely via `bridge.leaderboards.setScore`.
- [x] **Packaging Command**: `npm run package:playgama` builds TypeScript (`tsc --noEmit`), compiles Vite `--mode playgama --outDir dist-playgama`, and writes `builds/dist-playgama.zip` with POSIX forward-slash paths.
