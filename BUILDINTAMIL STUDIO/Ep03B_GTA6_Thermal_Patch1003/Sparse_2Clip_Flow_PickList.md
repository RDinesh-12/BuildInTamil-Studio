# Sparse `2`-Clip Google Flow Pick List — Ep.03B (`108` -> `~14` Credits = `87% Saved`)

> **Why generate only `2` Flow clips instead of `16`?**  
> Keep your **continuous `1`-call Tanglish voiceover + telemetry/patch breakdowns** (`0` Flow credits) as the crisp backbone, and spend Flow credits ONLY on the **`2` highest-retention dramatic hooks** (`0:00` Thermal Shutdown + `1:00` Liquid Metal Drip)!

## Only Generate These `2` Silent/SFX Clips in Google Flow (`16:9`, `15s` each)

1. **`flow_s01_overheat.mp4`** -> Paste into **`00:00 – 00:15`** *(Pattern-Interrupt Hook)*  
   ```text
   Cinematic close-up inside a dim Chennai gamer room: a white PS5 crammed 2cm against a wooden wall whines like a jet fan playing neon city traffic until an abrupt relay click shuts the TV dead black and a blinking amber-red console light fades out. Fan roar and dead power click SFX only. No floating text, no speech.
   ```
2. **`flow_s05_liquidmetal.mp4`** -> Paste into **`01:00 – 01:15`** *(Unforgettable Hardware Visual)*  
   ```text
   Extreme macro studio probe shot: glossy chrome plate tilting slowly vertical until a heavy silver liquid-metal bead slides downward under gravity, leaving a bare dry oxidized silicon upper corner glowing intense warning orange-red under studio rim light. Crisp metallic tick SFX only. No text.
   ```

## Splice Everything Together (`0` Additional Credits, Full `Arjun + Karthik` Voiceover Preserved!)

Run from `BUILDINTAMIL STUDIO` root after step 1 (`build_gta6_news.ps1`):
```powershell
python hybrid_flow_compositor.py `
  --base Ep03B_GTA6_Thermal_Patch1003\Ep03B_GTA6_Thermal_Patch_ArjunKarthik_1080p.mp4 `
  --out Ep03B_GTA6_Thermal_Patch1003\Ep03B_GTA6_Hybrid_1080p.mp4 `
  --clips "0=flow_s01_overheat.mp4,60=flow_s05_liquidmetal.mp4" `
  --srt Ep03B_GTA6_Thermal_Patch1003\Ep03B_GTA6_Thermal_Subtitles.srt `
  --talker-pip
```
