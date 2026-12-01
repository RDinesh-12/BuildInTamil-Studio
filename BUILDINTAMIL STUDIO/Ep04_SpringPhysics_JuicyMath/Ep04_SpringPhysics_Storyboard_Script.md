# Episode 4 Storyboard Script — Unity Spring Physics (`F = -kx - cv`, `04:30`)

**Voices:** `Arjun` (Chennai Gamer / Junior Dev) + `Karthik` (Chennai Dev)  
**API Cost:** **1 streamed call** (`python dub_spring_physics.py --calls 1`, auto-splits into 8 WAVs & renders synced `1080p` video).

1. **`cue01_why_juicy.wav`** (`00:00.2 – 00:44.5`) — Flat `MoveTowards` / `Lerp` dead brick vs bouncy AAA spring overshoot (`Juice`)
2. **`cue02_hookes_spring.wav`** (`00:45.2 – 01:11.5`) — Cyan Hooke's Spring Force `-k * (x - target)` pulling cube back toward equilibrium
3. **`cue03_damper_force.wav`** (`01:12.0 – 01:39.5`) — Amber `-c * v` oil shock-absorber damper resisting velocity so bounce settles
4. **`cue04_three_zetas.wav`** (`01:40.2 – 02:13.5`) — 3 Damping Ratio modes live race: Underdamped (`<1`), Critical (`=1`), Overdamped (`>1`)
5. **`cue05_zeta_formula.wav`** (`02:14.0 – 02:44.5`) — Designer shortcut `c = 2 * zeta * sqrt(k)` (tune `k` & `zeta` without guessing!)
6. **`cue06_unity_code.wav`** (`02:45.2 – 03:19.5`) — Clean 10-line Unity C# `Step(target, dt)` snippet works on floats, `Vector3`, UI scale & colors
7. **`cue07_euler_bug.wav`** (`03:20.0 – 03:54.5`) — Explicit Euler energy explosion vs Semi-Implicit (`v` FIRST then `x`) + `4ms` substeps at 30 FPS
8. **`cue08_pro_uses_outro.wav`** (`03:55.2 – 04:29.2`) — Jump squash, FPS weapon recoil, menu popup, ghost HP trail + `SpringJuicer.cs` + Ep.5 Spatial Grid teaser
