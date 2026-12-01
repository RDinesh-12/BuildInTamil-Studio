# Episode 2: Gimbal Lock vs Quaternions — Voiceover Script (`06:30` / `390s`)

- **Video:** `Ep02_Quaternions_VisualStoryboard_1080p.mp4` (`1920×1080`, `24 fps`)
- **Captions:** `Ep02_Quaternions_Captions.srt` (12 compact cues aligned to exact beats)
- **Voiceover Command:** `python add_gemini_voiceover.py --video Ep02_Quaternions_VisualStoryboard_1080p.mp4 --srt Ep02_Quaternions_Captions.srt --cache-dir ep02_voiceover_clips --voice Kore --out Ep02_Quaternions_1080p_WithVoiceover.mp4`

## Beat Breakdown
1. **`[00:00 – 00:30]` The Broken Space Jet:** Pitch up to `90°` → `GIMBAL LOCK!` → flip to `Quaternion OK`.
2. **`[00:30 – 01:45]` Nested Rings Trap:** Outer Yaw → Middle Pitch → Inner Roll parent-child fold at `90°`.
3. **`[01:45 – 03:00]` 1 Skewer Instead of 3:** Single golden Axis Skewer `u` + spin angle `θ`.
4. **`[03:00 – 04:15]` Inside `(x, y, z, w)`:** Skewer `(x,y,z)` + `w = cos(θ/2)` live bar reveal.
5. **`[04:15 – 05:45]` `Lerp` Wobble vs `Slerp`:** `-155° -> +155°` 310° loop bug vs `50°` shortest great-circle arc.
6. **`[05:45 – 06:30]` Unity Cheat Sheet & Ep. 3 Teaser:** Free 3D flight + `30 FPS vs 144 FPS` teaser.
