# Google Flow (Veo 3 / 3.1) Zero-Dead-Air Voiceover Prompt Pack — Arjun & Karthik

## Why Visual-Only Gaps Happen (And How to Stop Them Forever)

1. **In Google Flow (`labs.google/fx/tools/flow`):** Each generated clip is **8 seconds**. If your prompt describes a detailed scene + writes only a 1-sentence 3-second line, the last **4–5 seconds play silently**. Even worse, inserting pure visual B-roll clips between dialogue cuts makes the video feel empty.
2. **In Dubbed Storyboards (`dub_ep03_gta6_pc.py`):** If a cue only has 1 short conversation inside a 30s or 60s visual slot, the second half of the animation plays with empty background hum.

### The Golden Rule: "React -> Narrate Visuals -> Bridge"
* Every **8-second Flow clip** must carry **14–18 spoken words** (fills ~`6.5–7.5s` cleanly inside `8.0s`).
* **Never leave B-roll / technical diagrams silent:** Whenever visuals shift to hardware, chips, or graphs, add `Off-screen voiceover narration by Karthik/Arjun:` inside `"..."` so dialogue flows **100% continuously over the visuals**.
* Every beat ends with a **forward bridge question or cue** (`"சரி, அடுத்து storage எப்படி load ஆகுது?"`) so the ear pulls directly into the next shot.
* **Always add:** `no subtitles, no burnt-in text, no watermarks` so Veo doesn't hallucinate garbled screen captions.

---

## PART 1: Master Prompt (Use This in Gemini to Generate Any Zero-Dead-Air Google Flow Series)

Copy and paste this into Gemini whenever you want a brand-new episode or short scripted for **Google Flow** with Arjun & Karthik filling 100% of every clip:

```text
Act as an AI video director and Tanglish screenplay writer for my YouTube channel "BuildInTamil Studio".
Write a complete, sequential scene-by-scene prompt pack for Google Flow (Veo 3 / Veo 3.1) on the topic: [INSERT TOPIC HERE, e.g., GTA 6 PC Porting / 30 FPS vs 144 FPS Math].

LOCKED CHARACTER PROFILES (copy identical visual + voice traits into every shot):
- ARJUN (23-year-old Chennai gamer): Expressive south Indian male with short messy hair, neat light beard, electric-cyan gaming headset around neck, charcoal-violet hoodie, warm RGB desk light. Speaks fast, hyped, curious conversational Chennai Tanglish (Tamil + natural English gaming terms).
- KARTHIK (26-year-old Chennai indie game developer): Calm, sharp south Indian male with glasses, olive-slate tech jacket, dark coding studio with dual monitors. Speaks warmly, clearly, with rhythmic storytelling Chennai Tanglish.

STRICT ZERO-DEAD-AIR AUDIO RULES:
1. Break the entire video into sequential 8-second Google Flow clips (no clip may end in empty visual-only silence).
2. EVERY SINGLE 8-second clip MUST contain 14 to 18 spoken words inside double quotes "..." so voiceover fills 7+ seconds of the 8-second clip.
3. For 3D engine visuals, hardware cutaways, or B-roll clips where neither character is facing camera, explicitly include off-screen continuous narration (e.g., "Voiceover narration (off-screen) by Karthik in warm Chennai Tanglish: \"...\"").
4. Include Arjun reacting directly to what just animated on screen (e.g., "Wait, why did that bar turn red?") followed by Karthik's live explanation and a 3-word bridge hook into the next clip.
5. Output EACH clip ready to paste straight into Google Flow using this exact format:
   [Subject & Action] + [Consistent Character/Set Lock] + [Camera Motion] + [Spoken Dialogue or Off-Screen VO in quotes "..." with Tamil/Tanglish script + exact delivery cues] + [Subtle SFX] + [Negative prompt: no subtitles, no on-screen text overlays, no watermarks].
```

---

## PART 2: Ready-to-Paste 8-Second Google Flow Prompts (Episode 3: GTA 6 PC Porting)

> [!TIP]
> **Tip for Best Consistency in Google Flow:**  
> * Generate **2 reference portrait images** first (one of **Arjun** at a cyan/magenta gaming desk, one of **Karthik** in an amber/blue dev studio) and pin them as Flow **Ingredients (`@Arjun`, `@Karthik`)** so their faces and outfits stay locked across every shot.
> * Notice that **EVEN the B-roll & 3D chip shots below include Off-Screen Voiceover inside `"..."`** — zero silent visual-only shots anywhere!

### Shot 1 (`00:00 – 00:08` | Hook: Fake PC Repack Trap)
```text
Medium close-up of @Arjun, a 23-year-old Chennai male gamer in a charcoal hoodie sitting at a dark neon desk leaning toward a glowing monitor, eyes wide with excitement. Camera slowly pushes in. He gasps sharply in awe and speaks quickly in hyped conversational Chennai Tanglish: "மச்சான் Karthik! GTA 6 PC free 180GB link வந்துருச்சு — இப்பவே download போடவா?!" Subtle keyboard clicks and low synth pulse. Photorealistic 4k cinematic lighting, no subtitles, no burnt-in text, no watermarks.
```

### Shot 2 (`00:08 – 00:16` | Reality Check: Malware & Nov 19 Launch)
```text
Jump cut to medium shot of @Karthik, a 26-year-old Chennai game developer with glasses in a dark slate studio holding up one hand urgently toward camera. Handheld subtle stabilization. He speaks firmly in warm urgent Tamil mixed with English tech words: "டேய் stop! அது malware virus! November 19 PS5 Xbox-ல மட்டும் தான் launch — official PC build இன்னும் இல்ல!" Subtle warning UI chime and room ambience. 4k photorealistic, no subtitles, no text overlays.
```

### Shot 3 (`00:16 – 00:24` | Visual B-Roll + Continuous Arjun Reaction VO)
```text
Close-up cinematic b-roll pan across a sleek glowing PlayStation console and controller resting under neon magenta and cyan rim lights with Q1 2027 calendar glow softly defocused in background. Voiceover narration (off-screen) by Arjun reacting curiously in conversational Chennai Tanglish: "அச்சோ! அப்போ எல்லாரும் சொல்ற Q1 2027 PC release date உண்மையா டா?" Gentle electronic bass swell and distant city ambience. 4k film look, no subtitles, no text on screen.
```

### Shot 4 (`00:24 – 00:32` | Engine Tease + Unified RAM Bridge)
```text
Cinematic macro fly-through inside a dark illuminated motherboard toward a glowing custom silicon processor chip labeled nothing, electric cyan data pulses racing down copper traces. Voiceover narration (off-screen) by Karthik in clear storyteller Chennai Tanglish: "GamesBeat Q1 2027 rumor இருக்கு! ஆனா Rockstar ஏன் ஒரு வருஷம் late ஆக்குதுன்னு custom engine-ல பாக்கலாம்!" Clean sci-fi data hum. Unreal bokeh, no subtitles, no on-screen text.
```

### Shot 5 (`00:32 – 00:40` | Why Not Just Click Export? + Memory Answer)
```text
Medium shot of @Karthik gesturing smoothly beside a translucent holographic diagram of a single glowing green shared memory cube between CPU and GPU silhouettes. Smooth arc tracking shot. Karthik speaks clearly in enthusiastic Tamil-English: "First barrier: Memory! Console-ல CPU, GPU ரெண்டுக்கும் ஒரே Unified GDDR6 RAM pool — zero-copy speed!" Soft holographic chime and studio ambience. 4k, no subtitles, no readable text overlays.
```

### Shot 6 (`00:40 – 00:48` | PC PCIe VRAM Bottleneck Visual + Live VO)
```text
Dynamic camera tracking bright amber data packets squeezing slowly across a narrow glowing PCIe circuit bridge from system memory sticks toward a separate PC graphics card with spinning fans turning warm coral red. Voiceover narration (off-screen) by Arjun surprised in lively Tamil: "அப்போ PC-ல System RAM தனி, 8GB முதல் 24GB VRAM தனியா பிரிஞ்சு நடுவுல traffic jam ஆகுமா?!" Electrical surge SFX and subtle fan whir. 4k, no subtitles.
```

### Shot 7 (`00:48 – 00:56` | Shader Stutter Problem + Oscilloscope Visual VO)
```text
Over-the-shoulder shot of @Arjun playing a high-speed neon night driving scene on an ultrawide PC monitor as the gameplay visibly micro-stutters and freezes briefly on a bright spark effect. Camera tightens on Arjun leaning forward annoyed, speaking fast Tanglish: "Yes டா! சில PC games launch day-ல டக்கு டக்குன்னு freeze ஆகுதே — அதான் Shader Stutter-ஆ?" Mechanical mouse clicks and brief audio stutter blip. 4k, no subtitles.
```

### Shot 8 (`00:56 – 01:04` | Async PSO Caching Fix + Smooth Gameplay VO)
```text
Smooth seamless shot transitioning from glitchy dark wireframe reflections into crystal-clear silky-smooth 60 FPS neon wet-street car chase footage under palm silhouettes. Voiceover narration (off-screen) by Karthik reassuringly in crisp Tamil-English: "ஆமாம்! அதான் Rockstar extra months எடுத்து Async PSO Shader Cache add பண்ணி 8.4ms smooth-ஆ மாத்துவாங்க!" Rich engine purr and smooth synth pad. 4k, no subtitles, no text.
```

### Shot 9 (`01:04 – 01:12` | DirectStorage NVMe & 24-Core CPU Visual + VO)
```text
Macro tracking shot along a glowing PCIe 4.0 M.2 NVMe SSD wafer as streaks of cyan light stream directly into a multi-core processor grid pulsing across 24 tiny lit compute tiles. Voiceover narration (off-screen) by Karthik energetically in Chennai Tanglish: "200GB map-க்கு Windows DirectStorage API-ம், Euphoria physics-க்கு 24-core P-core E-core scheduler-உம் rewrite பண்ணுவாங்க!" Crisp futuristic data rush SFX. 4k, no subtitles.
```

### Shot 10 (`01:12 – 01:20` | Ultrawide 21:9, DLSS, Ray Tracing & 144Hz Hype)
```text
Slow wide dolly pull-back revealing a massive 21:9 curved ultrawide monitor displaying razor-sharp neon sunset reflections on wet asphalt at silky-smooth high frame rate. Voiceover narration (off-screen) by Arjun amazed and hyped in Chennai Tanglish: "செம! Ultrawide projection, DXR Ray Tracing, DLSS Frame Gen-ஓட unlocked 144 FPS வேற level upgrade டா!" Uplifting synth chord crescendo. 4k, no subtitles.
```

### Shot 11 (`01:20 – 01:28` | Safe PC Gamer Checklist)
```text
Medium two-shot of @Karthik and @Arjun leaning together in the neon dev studio, nodding calmly toward camera as soft cyan key light frames them. Slow push-in. Karthik speaks warmly and clearly in conversational Tanglish: "So fake links click பண்ணாதீங்க — fast PCIe 4.0 NVMe SSD ready பண்ணி Q1 2027 official release வரை wait பண்ணுங்க!" Warm studio ambience, soft swoosh. 4k, no subtitles.
```

### Shot 12 (`01:28 – 01:36` | Ep 4 Math Hook & Subscribe Close)
```text
Tight medium close-up of @Arjun smiling brightly and pointing playfully toward the lens while @Karthik grins and waves beside his glowing monitors. Quick energetic finish. Arjun speaks enthusiastically in Tamil: "30 FPS vs 144 FPS math next video-ல பாக்கலாம் — இப்பவே BuildInTamil Studio subscribe பண்ணுங்க டா!" Punchy outro synth sting. 4k, no subtitles, no burnt-in text.
```

---

## PART 3: How to Guarantee Zero Voice Drift (Pro Hybrid Workflow)

Because native Google Flow Veo audio can slightly shift pitch across 12 separate 8-second generations, **here is how pro AI channels combine Google Flow + your exact `Arjun` & `Karthik` voices**:

1. **For Our Updated `05:30` Episode 3 Video (Already Fixed in Your Workspace!):**
   * We just expanded `dub_ep03_gta6_pc.py` so every `30s` / `60s` visual beat now has **85–95% spoken Arjun + Karthik coverage** (instead of ending early and leaving 15–37s of empty visual silence) AND added **smooth synth-bed ducking** in `ep03_studio_common.py`.
2. **If You Render Visuals in Google Flow and Dub with Our `05:30` Script Voices:**
   * Keep **Shots 1–12** as your `~96s` native-voiced Flow highlight cut (ready to upload straight from Flow), **OR** if building a full `05:30` (`330s`) Flow edit to match [dub_ep03_gta6_pc.py](file:///c:/Unity/BuildInTamil-Studio/BUILDINTAMIL%20STUDIO/dub_ep03_gta6_pc.py), either prompt silent Flow B-roll (`"No speech, subtle ambient SFX only, no subtitles"`) padded/edited to `05:30` (`330s`) before running:
     ```powershell
     python dub_ep03_gta6_pc.py --video Flow_Visuals_330s.mp4 --out Ep03_Flow_ArjunKarthik_Final.mp4
     ```
   * Otherwise, for any `8s` Flow B-roll clip, the easiest workflow is: render **Ep03** with `.\build_ep03_gta6.ps1` first, then drop your silent Flow B-roll clips on top of any section inside CapCut / DaVinci / Premiere while keeping the continuous Arjun & Karthik audio track!
