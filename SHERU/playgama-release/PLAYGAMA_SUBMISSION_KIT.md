# SHERU — Playgama Publishing & Store Submission Kit

## 1. Store Listing Metadata
- **Game Title:** Sheru — Roar For Love
- **Primary Genre / Category:** Action / Beat 'Em Up / Platformer Shooter
- **Target Age Rating:** 12+ (Stylized 16-bit action combat, no realistic gore)
- **Supported Platforms:** Desktop Browser, Mobile Touch Portrait & Landscape, Playgama WebView

### Short Description (Store Summary)
Take control of **Sheru**! Master your Steel Sabre, Combat Knife, and scarce tactical firearms across **8 crime-syndicate zones** and **8 intense boss fights** to rescue Rani from **Don Kaal**.

### Full Description (Playgama Catalog Page)
During a calm golden evening in Market Boulevard, **Don Kaal** ambushes Sheru and abducts Rani to the top of the Syndicate Penthouse. Fight back through 8 Escalating Zones to save her!

**Key Features:**
- **Kinetic Hybrid Combat:** Chain sweeping 3-hit Sabre & Titanium Katana combos, fast bleed-inflicting Combat Knife flurries, Ground Slides, and crisp tactical gunplay (Gold Pistol, Syndicate SMG, Heavy Shotgun, AP Marksman Rifle) with exact muzzle projectile ballistics.
- **Tactical Ammo & Evade Intelligence:** Sub-NPCs don't drop free ammo—lead with blades and conserve scarce bullets for shielded Riot Enforcers and agile zone bosses that react with acrobatics, backsteps, and Shadow Steps!
- **8 Escalating Boss Zones & Memory Flashbacks:** Battle from **Golden Market** (`Kala Cheetah`), **Lantern Skyway** (`Shadow Stalker`), **Neon Metro** (`Iron Rhino`), **Overpass Viaduct** (`Steel Warden`), **Crimson Docks** (`Viper Queen`), **Sunken Refinery** (`Venom Striker`), **Syndicate Fortress** (`Royal Guardian`), up to **Crimson Penthouse** (`Don Kaal`). Each boss defeat unlocks a wordless memory cinema of Sheru & Rani before advancing.
- **Full-Screen Center Tracking Camera:** Dynamically fills portrait, landscape, and desktop displays 100% edge-to-edge while keeping Sheru dead-center at locked 60 FPS.

---

## 2. Controls Reference
### Desktop (Keyboard)
- **Move / Aim / Crouch:** `A` `D` or `Left` / `Right` (`W`/`Up`, `S`/`Down`)
- **Jump / Double Jump:** `Space` or `W` / `Up`
- **Sword / Knife Melee:** `Z` or `J` (`+Up` Uppercut, `+Down` air Dive Slash)
- **Fire Tactical Gun:** `X` or `K` (`Q` / `E` Cycle Firearms)
- **Toggle / Drop Secondary Knife:** `F` / `Tab` (Toggle), `G` (Drop)
- **Dodge Roll (Counter Buff):** `Shift`, `C`, or `L`
- **Pause / Menu:** `Esc`

### Mobile Touch
- **Bottom-Left Floating Thumbstick:** Smooth movement & crouch/aim (stays anchored off-center while the full-screen camera tracks Sheru in center view)
- **Bottom-Right Action Cluster:** `JUMP`, `SWORD/KNIFE`, `GUN`, `DODGE`

---

## 3. Packaged Deliverables (`playgama-release/`)
| Asset | Filename | Spec | Status |
|---|---|---|---|
| **Game Archive** | `sheru-bhai-playgama.zip` | Vite `dist/` root (`index.html`, `./playgama-bridge.js`, `./playgama-bridge-config.json`, pruned 73 sprites + MP3s + bundled WOFF2 fonts) | Ready |
| **1:1 Square Cover** | `cover_800x800.png` | `800 × 800` PNG | Ready |
| **16:9 Landscape Cover** | `cover_1920x1080.png` | `1920 × 1080` PNG | Ready |
| **9:16 Portrait Cover** | `cover_portrait_1080x1920.png` | `1080 × 1920` PNG | Ready |
| **Gameplay Screenshots** | `screenshots/shot_01..06.png` | `1280 × 720` in-engine frames (`Z1`, `Z3`, `Z5`, `Z8`, Cutscene, Start Menu) | Ready |
| **Trailer Video** | `sheru_trailer_1280x720.mp4` | `1280 × 720`, 30 fps H.264/AAC (2.69 MB) | Ready |
| **Gameplay Video** | `sheru_gameplay_1280x720.mp4` | `1280 × 720`, 30 fps H.264/AAC (2.60 MB) | Ready |
