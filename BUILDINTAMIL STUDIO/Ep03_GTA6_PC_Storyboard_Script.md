# Episode 3 Industry Special — GTA 6 PC Porting Storyboard Script (`05:30` / `330s`, Zero-Dead-Air Edition)

**Video:** `Ep03_GTA6_PCPorting_VisualStoryboard_1080p.mp4` (`1920x1080`, `24 fps`)  
**Voices:** `Arjun` (`voice_qprsljp95nv5` / `Riko`) + `Karthik` (`voice_er1oevfdntb8` / `Brio`)  
**API Cost:** **1 streamed API call** via `dub_ep03_gta6_pc.py` (auto-split into 9 Beat WAVs & auto-synced to 1080p visuals — or `--calls 2` / `--calls 9` / drop Playground `.wav` clips into `ep03_main_2speaker_clips\`).  
**Upgraded Pacing:** Every beat now fills **85–95% of its visual timeline** with natural live commentary reacting to the on-screen animations — no empty visual-only tail!

---

## Beat-by-Beat Dialogue & Save Filenames

### 1. `cue01_beat1_status.wav` (`00:00.2 - 00:29.5` | Malware Alert & Timeline)
* **Arjun** *(hyped, impatient gamer)*:
  ```text
  <groan> Machan Karthik! GTA 6 PC free repack 180GB link vandhuruchu — download podava?!
  ```
* **Karthik** *(urgent dev warning)*:
  ```text
  டேய் stop! அது malware virus exe! November 19 PS5 Xbox-ல மட்டும் launch — official PC build இல்ல!
  ```
* **Arjun** *(surprised gamer spotting lower timeline)*:
  ```text
  அச்சோ! அப்போ கீழ Q1 2027 date உண்மையா?
  ```
* **Karthik** *(steady tech guide)*:
  ```text
  GamesBeat report Q1 2027 rumor இருக்கு! ஏன் late ஆகுதுன்னு பாக்கலாம்!
  ```

### 2. `cue02_beat2_memory.wav` (`00:30.2 - 01:29.5` | Unified Console RAM vs Split PC VRAM)
* **Arjun** *(confused gamer)*:
  ```text
  Unity, Unreal மாதிரி export click பண்ணி exe கொடுக்க வேண்டியதுதானே — Rockstar எதுக்கு ஒரு வருஷம் காக்க வைக்குது?
  ```
* **Karthik** *(pointing to top green PS5 unified GDDR6 diagram)*:
  ```text
  Rockstar custom RAGE engine! First barrier: Memory! மேல green box பாரு — PS5 Xbox-ல CPU, GPU ரெண்டுக்கும் ஒரே Unified GDDR6 RAM pool — zero-copy direct pointers!
  ```
* **Arjun** *(reacting live as bottom red PCIe split diagram lights up)*:
  ```text
  ஆனா கீழ red diagram பாரு டா! PC-ல System RAM தனி, GPU VRAM தனி — நடுவுல PCIe bus bridge இருக்கே!
  ```
* **Karthik** *(narrating the animating 8GB VRAM scalability bar)*:
  ```text
  அதான் problem! PC-ல 8GB முதல் 24GB வரை நூறு GPUs! கீழ 8GB bar red ஆகுது பாரு — Vice City textures PCIe வழியா split பண்ணி budget-ல stream பண்ணாதான் crash ஆகாது!
  ```
* **Arjun** *(bridging naturally into Beat 3)*:
  ```text
  ஓஹோ, memory rebuild-ஏ இவ்ளோ பெரிய engine வேலையா! சரி, அதுக்கப்புறம் next technical issue என்ன?
  ```

### 3. `cue03_beat3a_shaders.wav` (`01:30.2 - 01:59.5` | Why PC Games Stutter Day 1)
* **Arjun** *(annoyed PC gamer)*:
  ```text
  சில PC games launch day-ல டக்கு டக்குன்னு freeze ஆகுதே — அதான் Shader Stutter-ஆ?
  ```
* **Karthik** *(explaining PS5 binary vs PC drivers)*:
  ```text
  Yes! Left PS5-ல ஒரே AMD RDNA 2 GPU, so studio-லயே shaders pre-baked; zero launch stutter! ஆனா right card பாரு —
  ```
* **Arjun** *(spotting the 85ms red oscilloscope spike)*:
  ```text
  அய்யோ Nvidia, AMD, Intel ஆயிரம் driver combos-ல red oscilloscope graph 85ms spike அடிக்குதே!
  ```

### 4. `cue04_beat3b_pso.wav` (`02:00.0 - 02:29.5` | Async DX12 PSO Caching Fix)
* **Karthik** *(reassuring)*:
  ```text
  அதான் Rockstar PC team extra months எடுத்து Async PSO Shader Cache architecture build பண்ணுவாங்க! இப்போ கீழ green graph line பாரு!
  ```
* **Arjun** *(amazed at the flat 8.4ms line)*:
  ```text
  செம! அந்த red spike மொத்தமா மறைஞ்சு 60 FPS green line-க்கு கீழ 8.4 millisecond flat-ஆ ஓடுது டா!
  ```
* **Karthik** *(wrap into storage)*:
  ```text
  நீ play பண்றதுக்கு முன்னாடியே loading screen-ல shaders cache ஆயிடும்! அடுத்து 200GB storage பாக்கலாம்!
  ```

### 5. `cue05_beat4a_directstorage.wav` (`02:30.2 - 02:59.5` | 200GB+ DirectStorage NVMe)
* **Arjun** *(curious)*:
  ```text
  200GB மேல பெரிய Vice City map-ல car full speed-ஆ ஓட்டும்போது buildings pop-in இல்லாம எப்படி load ஆகுது?
  ```
* **Karthik** *(pointing to DirectStorage packet flow)*:
  ```text
  Console custom chip போல, PC-ல Windows DirectStorage API போடுவாங்க! Screen dots பாரு — NVMe SSD-ல இருந்து CPU bypass ஆகி GPU decompression வேகமா நடக்குது!
  ```
* **Arjun** *(reacting to zero pop-in block)*:
  ```text
  அதானா fast chase-ல கூட textures crystal clear-ஆ instant load ஆகுது!
  ```

### 6. `cue06_beat4b_threads.wav` (`03:00.0 - 03:29.5` | CPU Multi-Core Threads & Euphoria)
* **Karthik** *(pointing to the bottom multi-core bars)*:
  ```text
  இப்போ கீழ blue CPU Scheduler பாரு! Console fixed 7 Zen 2 cores-ல மட்டும் traffic AI, Euphoria physics ஓடும்!
  ```
* **Arjun** *(checking P-core / E-core bars)*:
  ```text
  அப்போ என் 24-core PC-ல இந்த P-core, E-core bars எல்லாம் waste ஆகாம full power தருமா டா?
  ```
* **Karthik** *(confident reply into Beat 5)*:
  ```text
  கண்டிப்பா! 4 threads முதல் 24 plus hybrid PC cores வரை balance ஆக job queue முழுசா rewrite பண்ணுவாங்க — அடுத்து features பாரு!
  ```

### 7. `cue07_beat5_pctech.wav` (`03:30.2 - 04:29.5` | Ultrawide, DXR, DLSS & Unlocked FPS)
* **Arjun** *(excited)*:
  ```text
  அப்போ இவ்ளோ hard work பண்ணி வர்ற PC version visual features-லயும் வேற level-ல இருக்குமா டா?
  ```
* **Karthik** *(pointing to top 21:9 ultrawide diagram)*:
  ```text
  100 percent! Top box பாரு — console-ல 16 by 9 view மட்டும்; ஆனா PC 21 by 9 and 32 by 9 ultrawide monitors-க்கு HUD stretch ஆகாம இருக்க camera projection matrix தனித்தனியா math பண்ணுவாங்க!
  ```
* **Arjun** *(spotting bottom left upscalers & DXR)*:
  ```text
  வாவ்! கீழ left-ல Nvidia DLSS Frame Gen, AMD FSR 3, XeSS அப்புறம் Ultra DXR Ray Tracing கூட இருக்கே!
  ```
* **Karthik** *(pointing to bottom right controls & dt-safe physics)*:
  ```text
  Yes! Right purple box பாரு — raw mouse aim curves, BattlEye anti-cheat, அப்புறம் 30 FPS console physics-அ 144 plus FPS unlocked PC-ல break ஆகாம dt-safe math decoupling சேர்ப்பாங்க!
  ```
* **Arjun** *(closing Beat 5 cleanly)*:
  ```text
  சூப்பர் டா — இது வெறும் port இல்ல, total next-gen engine upgrade! சரி இப்போ PC gamers நாம என்ன பண்ணனும்?
  ```

### 8. `cue08_beat6a_checklist.wav` (`04:30.2 - 05:04.5` | Safe Gamer Checklist)
* **Karthik** *(card 1)*:
  ```text
  Final PC Gamer Checklist! Screen மூணு rules பாருங்க! Card one: Rockstar, Steam, Epic தவிர எந்த fake exe link-உம் click பண்ணாதீங்க!
  ```
* **Arjun** *(card 2)*:
  ```text
  Card two super useful டா — old hard disk வேணாம், fast PCIe 4.0 NVMe SSD போட்டு 200GB plus free space ready வைக்கணும்!
  ```
* **Karthik** *(card 3)*:
  ```text
  Exactly! Card three: blurry Day-1 stutter இல்லாத clean DirectX 12 port வர Q1 2027 official announcements வரை பொறுமையா wait பண்ணுங்க!
  ```

### 9. `cue09_beat6b_outro.wav` (`05:05.0 - 05:29.2` | Episode 4 Math Hook & Subscribe)
* **Arjun** *(pointing to Episode 4 card)*:
  ```text
  மச்சான், கீழ violet box பாரு! 30 FPS vs 144 FPS code epdi speed drift aaguthu-nu adutha math episode-ல சொல்லு டா!
  ```
* **Karthik** *(warm channel signoff)*:
  ```text
  Done டா! Episode 1 Dot Product, Episode 2 Quaternions பாருங்க — BuildInTamil Studio subscribe பண்ணி comments-ல அடுத்து என்ன video வேணும்னு போடுங்க!
  ```
