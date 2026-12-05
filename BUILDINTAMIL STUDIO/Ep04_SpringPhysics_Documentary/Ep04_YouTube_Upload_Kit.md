# BuildInTamil Studio — Episode 4 YouTube & Shorts Upload Kit

> **YouTube-Safe Verified:** Zero angled-bracket characters anywhere inside copy-paste titles, descriptions, pinned comments, or tags. All Tag boxes are verified under 500 characters.

---

## 1. Main Full Documentary (`16:9` — `02:45` + Optional `0:05` End Card = `02:50`)

### Title Options (Pick 1 — Top Recommendation First)
1. **Why Your Game UI & Physics Feel Dead Without This One Trick (Spring Physics F = -kx - cv)** *(Recommended — matches Ep.1 & Ep.2 series style)*
2. **Unity Lerp ஏன் Lift மாதிரி Feel ஆகுது? Spring Physics & Damping Explained Visually (Tamil / Tanglish)**
3. **Stop Using Basic Lerp! The Secret Math Behind Juicy Game UI & Cameras (F = -kx - cv)**

### Description (Ready to Copy-Paste)
```text
Ever noticed why a Unity Pause menu or jump pad using simple Lerp feels stiff like an elevator — yet removing smoothing with raw spring math makes it vibrate forever?

In Episode 4 from BuildInTamil, we step inside the frame-by-frame physics loop to see why objects blast past their target at peak speed, how velocity damping (-cv) bleeds excess energy like a precision piston, and how to write a lag-safe SpringFloat in Unity C# without micro-jitter or freeze explosions.

⏱️ Chapters:
0:00 - Why Linear UI Feels Dead & Raw Springs Shake Forever
0:35 - Inside the Engine Loop: Zero Force Still Equals Peak Speed
1:08 - Visual Metaphor: Velocity Braking vs Overdamped Mud
1:35 - Tuning Frequency (Hz) & Damping Ratio (zeta = 0.6) in Unity
1:52 - Crash-Proof C# SpringFloat (unscaledDeltaTime, dt Clamp, Snap)
2:15 - Before vs After Gameplay Test: Lerp vs Undamped vs SpringFloat
2:45 - Subscribe to BuildInTamil

💻 Core Unity Spring Formula:
F = -omega^2 * (x - target) - 2 * zeta * omega * v
Golden Game-Feel Sweet Spot: zeta = 0.55 to 0.65 (1 crisp overshoot, fast settle)
Always use Time.unscaledDeltaTime for Pause UI + clamp dt (max 0.05s) + velocity/distance rest-snap!

📩 Studio Contact: buildintamil@gmail.com

#GameDev #SpringPhysics #GameFeel #Unity3D #UnityTamil #GameMath #IndieGameDev #BuildInTamil #BuildInTamilStudio
```

### Tags (`345` chars — Ready to Paste)
```text
spring physics unity, game feel unity tutorial, damped harmonic oscillator game dev, f = -kx - cv explained, unity lerp vs spring physics, procedural animation unity c#, second order dynamics unity, game dev math tamil, tanglish unity tutorial, ui juice unity, buildintamil, buildintamil studio, indie game dev india, damping ratio 0.6 game feel
```

---

## 2. YouTube Shorts / Instagram Reels (`9:16` Vertical Cut)

### Title Options (Pick 1)
1. **Unity UI & Jump Pad ஏன் Dead-ஆ Feel ஆகுது?! 😱 (Spring Physics Secret!) #Shorts #TamilGameDev**
2. **Lerp விட்டுட்டு இந்த 1 Physics Trick போடுங்க! 🤯 F = -kx - cv #Shorts #GameDevTamil**

### Short Description (Ready to Copy-Paste)
```text
Basic Lerp போட்டா UI robot மாதிரி நிற்கும் — raw spring போட்டா நிக்காம ஆடும்! 😱

Problem position-ல இல்ல… speed-அ brake பண்ணாததுதான்! With one velocity damper (-cv), every UI card, camera recoil, and jump pad snaps cleanly in under half a second.

🎥 Watch the full 4-stage visual documentary on BuildInTamil!

📩 Studio Contact: buildintamil@gmail.com

#Shorts #TamilGameDev #GameDev #UnityTamil #GameFeel #SpringPhysics #IndieGameDev #BuildInTamil #GameMath
```

### Short Tags (Ready to Paste)
```text
tamil game dev shorts, spring physics shorts, unity game feel tamil, unity lerp fix, f = -kx - cv tamil, procedural animation shorts, game math tamil, tanglish coding shorts, buildintamil studio, indie game dev tamil, unity ui animation tutorial
```

---

## 3. Pinned Comment (Boosts Watch Time & Developer Discussion)

```text
What is the worst physics or UI bug you have run into inside Unity — jittering menus, lag spikes blowing up movement, or stiff transitions? Drop it below! 👇

Quick Ep.4 Unity Cheat Sheet:
1. Frequency (Hz) controls snappiness (try 4.0 to 5.5 Hz for UI cards).
2. Damping Ratio (zeta) controls bounce (0.55–0.65 for playful snap, 1.0 for zero overshoot).
3. Clamp dt (0.05s max) + use Time.unscaledDeltaTime so pausing never breaks animations!

Which topic should BuildInTamil break down visually for Ep.5 — Delta Time traps, Object Pooling internals, or Verlets / Ragdolls?
```

---

## 4. Thumbnail Concepts & Copy Text (`16:9` + `9:16`)

### Main YouTube `16:9` Thumbnail
- **Left Visual (`50%`):** Split glowing wave comparison — flat rigid blue stair step (`LERP: DEAD`) & jagged coral spikes (`NO BRAKE: SHAKE`) snapping smoothly into one glowing emerald bounce curve locking onto a bright `"PAUSED"` card.
- **Right Text (`Max 3–4 Big Bold Words`):**
  - Top Kicker: `STOP USING LERP` *(Amber `#FBBF24` badge)*
  - Main Hook Text: `GAME FEEL SECRET` *(Pure white heavy font, heavy black stroke)*
  - Bottom Micro-Formula Badge: `F = -kx - cv` *(Cyan `#22D3EE` chip)*
- **Thumbnail AI Prompt (if regenerating BG):**
  ```text
  Dramatic 16:9 dark kinetic physics lab backdrop (#0C1018): glowing luminous cyan spring coil connected to a brushed aluminum cube sliding along an obsidian glass rail, amber hydraulic piston trail bleeding into a razor-sharp glowing emerald waveform on the right. High-contrast volumetric cyan and amber rim light, shallow depth of field, clean open dark right space for thumbnail title text. No text, no logos, no clutter.
  ```

---

## 5. Complete Pre-Publish Checklist (`YouTube Studio`)

1. **Video File Check (`16:9` Master):** Ensure your `02:45` documentary ends seamlessly into your `5s` **BuildInTamil End Card** (`02:45 – 02:50`), exported `1920x1080 H.264` MP4, loudness normalized around `-14 to -15 LUFS`.
2. **End Screen Elements (`02:45 – 02:50`):** Inside YouTube Studio -> Editor -> End Screen, place **1 Subscribe button** + **1 "Watch Ep.2: Quaternions" / Best for Viewer card** cleanly in the reserved upper-left & upper-right dark zones of the `5s` End Card.
3. **Subtitles / CC Upload:** Upload `.srt` captions (`English` + `Tanglish` CC) so silent viewers & mobile scrollers understand every technical term (`Frequency`, `Damping Ratio`, `unscaledDeltaTime`).
4. **Shorts Linking (`9:16`):** Set **"Related Video"** on the Short pointing straight to your Main `16:9` Ep.4 Documentary.
5. **YouTube Settings:**
   - Category: `Science & Technology` or `Education`
   - Video Language: `Tamil` (Title & Description in Tamil/English mixed)
   - Playlist: Add to **`Game Dev Math & Unity Internals (Tamil)`** alongside Ep.1 (Dot Product) and Ep.2 (Quaternions)
   - Altered / Synthetic Content disclosure: Check `Yes` ONLY if photorealistic AI footage/voices make up realistic scenes (synthetic cartoon/3D animation or technical diagrams typically do not require realism flags, check current YouTube Studio policy on upload).
