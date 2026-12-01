# Episode 2 — Complete Storyboarded Tanglish Script (`06:30` / `390s`)
**Video:** `Ep02_Quaternions_VisualStoryboard_1080p.mp4` (`1920×1080`, `24 fps`)  
**Topic:** Why 3D Games Hate X-Y-Z Angles (`Gimbal Lock vs Quaternions`)  
**Quota-Safe Design:** Pacings calibrated to **~2.0 words/sec** (measured from `voice_er1oevfdntb8`: `36 words = 17.1s`) across **9 synced cues** (`< 10 requests/day` Gemini Free Tier limit!).

**Ready Files:**
- **Gemini TTS Dubbing SRT (`9` cues, `ta-IN`):** `Ep02_Quaternions_Tanglish_TTS.srt`
- **YouTube CC Subtitles (`9` cues, Romanized Tanglish):** `Ep02_Quaternions_Tanglish_Subtitles.srt`

---

## Storyboard Overview (`9` Synced Cues Across `6` Beats)

| Cue | Timecode (`Slot`) | Visual Section & HUD Badge | Est. Speech |
| :--- | :--- | :--- | :--- |
| **Cue 01** | `00:00.2 – 00:29.5` (`29.3s`) | **Beat 1:** Broken Space Jet (`GIMBAL LOCK!` → `QUATERNION OK`) | `~24s` |
| **Cue 02** | `00:30.2 – 00:54.5` (`24.3s`) | **Beat 2A:** Parent-to-Child Nested Rings (`HIERARCHY`) | `~19s` |
| **Cue 03** | `00:55.0 – 01:44.5` (`49.5s`) | **Beat 2B:** `90°` Flat Collapse (`Overlap 100%`) → `15°` Unfold Recovery | `~38s` |
| **Cue 04** | `01:45.2 – 02:19.5` (`34.3s`) | **Beat 3A:** 3 Rings Deleted → 1 Golden Skewer `u` (`360°` Spin) | `~26s` |
| **Cue 05** | `02:20.0 – 02:59.5` (`39.5s`) | **Beat 3B:** Skewer Tilts Anywhere in 3D Space (`540°`, Zero Lock) | `~28s` |
| **Cue 06** | `03:00.2 – 04:14.5` (`74.3s`) | **Beat 4:** Inside `(x, y, z, w)` Bars + Double-Cover (`+1` to `-1`) | `~50s` |
| **Cue 07** | `04:15.2 – 04:59.5` (`44.3s`) | **Beat 5A:** Camera Flip Bug — `Euler Lerp` (`310° LOOP` Wobble) | `~30s` |
| **Cue 08** | `05:00.2 – 05:44.5` (`44.3s`) | **Beat 5B:** `Quaternion.Slerp` Smooth `50° ARC` (Dot Product Flip) | `~28s` |
| **Cue 09** | `05:45.2 – 06:29.2` (`44.0s`) | **Beat 6:** Unity 3-Rule Cheat Sheet + `Ep.3 Teaser` (`30 vs 144 FPS`) | `~29s` |

---

## Scene-by-Scene Storyboard & Script

### BEAT 1 (`00:00 – 00:30`) — Cue 01 (`29.3s` slot)
- **Visual Choreography:**
  - `00:00–00:08`: Jet pitches nose straight UP from `15°` to `90°`, turns Coral red at lock.
  - `00:08–00:19`: Yaw (`20° -> 95°`) & Roll (`0° -> 75°`) spin the jet around the EXACT SAME vertical axis (`GIMBAL LOCK!`).
  - `00:19–00:30`: Flips emerald `QUATERNION OK` — all 3 controls move freely again!
- **Tanglish (Read-Aloud):**
  > "Imagine pannunga — Unity-la X, Y, Z Euler angles pottu oru 3D space jet fly panreenga! Nose-a nera mela 90 degrees thookunathum, Green Yaw-um Blue Roll-um overlap aagi ore maari suthuthu — idhaan Gimbal Lock! Aana ore switch-la Quaternion on pannunga: moonu controls-um unlock aaguthu! Textbook maths illaama idha inniku visual-aa paakalam!"
- **Gemini TTS (`ta-IN`):**
  > Imagine பண்ணுங்க — Unity-ல X, Y, Z Euler angles போட்டு ஒரு 3D space jet fly பண்றீங்க! Nose-அ நேரா மேல 90 degrees தூக்கினதும், Green Yaw-உம் Blue Roll-உம் overlap ஆகி ஒரே மாதிரி சுத்துது — இதான் Gimbal Lock! ஆனா ஒரே switch-ல Quaternion on பண்ணுங்க: மூணு controls-உம் unlock ஆகுது! Textbook maths இல்லாம இத இன்னைக்கு visual-ஆ பாக்கலாம்!

---

### BEAT 2 (`00:30 – 01:45`) — Cue 02 (`24.3s`) & Cue 03 (`49.5s`)

#### Cue 02 (`00:30.2 – 00:54.5`) — Parent-to-Child Chain
- **Visual Choreography:** Chime at `00:30`. Naked 3 gimbal rings tilt upward with right card `PARENT -> CHILD CHAIN`.
- **Tanglish (Read-Aloud):**
  > "First question — verum X, Y, Z numbers thaane, idhula yen steering lock aaganum? Reason: Parent-to-Child Chain! Computer rotations-a onnukku appuram onna pannum. Outer Green ring mela Middle Red ring, adhukulla Inner Blue ring thooki potrukku!"
- **Gemini TTS (`ta-IN`):**
  > First question — வெறும் X, Y, Z numbers தானே, இதுல ஏன் steering lock ஆகணும்? Reason: Parent-to-Child Chain! Computer rotations-அ ஒண்ணுக்கு அப்புறம் ஒண்ணா பண்ணும். Outer Green ring மேல Middle Red ring, அதுக்குள்ள Inner Blue ring தொங்கிட்டு இருக்கு!

#### Cue 03 (`00:55.0 – 01:44.5`) — `90°` Overlap & `15°` Unfold
- **Visual Choreography:**
  - `00:55–01:24`: Middle Red at `90°` forces dashed Amber Roll flat onto Green Yaw (`Overlap: 100%`, `2 (LOCK)`).
  - `01:25–01:44`: Pitch unfolds to `15°`; ring turns Blue (`3 FREE`).
- **Tanglish (Read-Aloud):**
  > "Ippo thaan trap-e nadakkuthu! Middle Red ring-a 90 degrees mela tilt panrom — ulla vertical-aa irundha Blue ring, veli Green ring melaye flat-aa fold aagiduchu! Right meter-la Overlap 100 percent kaatuthu paarunga! Rendu arrows-um ore axis-la maati 2D-yaa lock aagiduchu. ... Ippo Pitch-a 15 degrees keela erakkunathum blue ring pirinji 3rd axis thirumba varuthu! So bug engine-la illa — indha nested ring chain thaan thappu!"
- **Gemini TTS (`ta-IN`):**
  > இப்போ தான் trap-ஏ நடக்குது! Middle Red ring-அ 90 degrees மேல tilt பண்றோம் — உள்ள vertical-ஆ இருந்த Blue ring, வெளி Green ring மேலயே flat-ஆ fold ஆயிடுச்சு! Right meter-ல Overlap 100 percent காட்டுது பாருங்க! ரெண்டு arrows-உம் ஒரே axis-ல மாட்டி 2D-யா lock ஆயிடுச்சு. <short pause> இப்போ Pitch-அ 15 degrees கீழ இறக்கினதும் blue ring பிரிஞ்சு 3rd axis திரும்ப வருது! So bug engine-ல இல்ல — இந்த nested ring chain தான் தப்பு!

---

### BEAT 3 (`01:45 – 03:00`) — Cue 04 (`34.3s`) & Cue 05 (`39.5s`)

#### Cue 04 (`01:45.2 – 02:19.5`) — One Golden Skewer
- **Visual Choreography:** Chime at `01:45`. All 3 rings disappear; bright golden skewer `u` pierces straight through cyan ship spinning `0° -> 360°`.
- **Tanglish (Read-Aloud):**
  > "Indha moonu rings-ayum delete pannidunga! Euler's Rotation Theorem enna solluthuna: 3D-la endha angle-ku poganumnaalum 3 rings theva illa! Ore oru golden skewer kuchi-ya jet naduvula sorugi, theta angle-ku twist panna podhum! Paarunga — rings-e illa, golden skewer u vazhiyaa ship smooth-aa 360 degrees suthuthu!"
- **Gemini TTS (`ta-IN`):**
  > இந்த மூணு rings-அயும் delete பண்ணிடுங்க! Euler's Rotation Theorem என்ன சொல்லுதுன்னா: 3D-ல எந்த angle-க்கு போகணும்னாலும் 3 rings தேவையில்ல! ஒரே ஒரு golden skewer குச்சிய jet நடுவுல சொருகி, theta angle-க்கு twist பண்ணா போதும்! பாருங்க — rings-ஏ இல்ல, golden skewer u வழியா ship smooth-aa 360 degrees சுத்துது!

#### Cue 05 (`02:20.0 – 02:59.5`) — Tilt Anywhere in 3D Space
- **Visual Choreography:** Golden skewer tilts dynamically across 3D (`ax_yaw +0.55 -> -0.85`, `ax_pitch +0.45 -> +0.80`) while spinning `540°`.
- **Tanglish (Read-Aloud):**
  > "Ippo indha skewer stick-a 3D space-la enga venaalum tilt panrom paarunga — side-la, mela, thalaikeezha — aana eppovume smooth! Right-side vector u live-aa maaruthu, oru jerk kooda illa! Yen-na inga outer ring, inner ring nu hierarchy-ye kedayaathu! Idhaan Axis-Angle secret... aana game engines idha yen 4 numbers-aa store pannuthu?"
- **Gemini TTS (`ta-IN`):**
  > இப்போ இந்த skewer stick-அ 3D space-ல எங்க வேணாலும் tilt பண்றோம் பாருங்க — side-ல, மேல, தலைகீழா — ஆனா எப்பவுமே smooth! Right-side vector u live-ஆ மாறுது, ஒரு jerk கூட இல்ல! ஏன்னா இங்க outer ring, inner ring-னு hierarchy-யே கிடையாது! இதான் Axis-Angle secret... ஆனா game engines இத ஏன் 4 numbers-ஆ store பண்ணுது?

---

### BEAT 4 (`03:00 – 04:15`) — Cue 06 (`74.3s`)
- **Visual Choreography:**
  - `03:00–03:45`: Violet jet spins `0° -> 360°`; `x, y, z, w` live horizontal bars animate cleanly.
  - `03:45–04:15`: Angle sweeps `360° -> 90°`, highlighting `w = +1 (0°) -> 0 (180°) -> -1 (360°)` double-cover.
- **Tanglish (Read-Aloud):**
  > "Quaternion-na 4D hyper-sphere nu bayappadatheenga! Indha 4 numbers namma golden skewer data-va thaan pack pannirukku. First moonu numbers x, y, z — skewer endha 3D direction-la point pannuthu nu kaatuthu. Naalaavathu number w thaan Twist Dial — cos of theta by 2! Purple jet suthumbodhu andha 4 live bars-a paarunga — zero 4D guesswork! ... Ippo w bar-a mattum paarunga: 0 degrees-la w plus 1, 180 degrees-la w exact 0, 360 degrees-la w minus 1! Adhaavathu plus q-vum minus q-vum physical-aa ore rotation thaan! Idhu adutha bug-a eppadi solve pannuthu paarunga!"
- **Gemini TTS (`ta-IN`):**
  > Quaternion-னா 4D hyper-sphere-னு பயப்படாதீங்க! இந்த 4 numbers நம்ம golden skewer data-வ தான் pack பண்ணிருக்கு. First மூணு numbers x, y, z — skewer எந்த 3D direction-ல point பண்ணுதுன்னு காட்டுது. நாலாவது number w தான் Twist Dial — cos of theta by 2! Purple jet சுத்தும்போது அந்த 4 live bars-அ பாருங்க — zero 4D guesswork! <short pause> இப்போ w bar-அ மட்டும் பாருங்க: 0 degrees-ல w plus 1, 180 degrees-ல w exact 0, 360 degrees-ல w minus 1! அதாவது plus q-வும் minus q-வும் physical-ஆ ஒரே rotation தான்! இது அடுத்த bug-அ எப்படி solve பண்ணுதுன்னு பாருங்க!

---

### BEAT 5 (`04:15 – 05:45`) — Cue 07 (`44.3s`) & Cue 08 (`44.3s`)

#### Cue 07 (`04:15.2 – 04:59.5`) — Euler Lerp `310°` Wobble
- **Visual Choreography:** Chime at `04:15`. Red jet swings backwards through `0°` (`310° LOOP`, `EULER WOBBLE!`) instead of taking the `50°` gap.
- **Tanglish (Read-Aloud):**
  > "Real games-la varra inoru classic bug paarunga! Enemy pakkathulaye 50 degrees thoorathula nikkiraan — start yaw minus 155, target yaw plus 155! Aana normal Euler Lerp code potta, ship short path pogaama minus 155 lerndhu zero vazhiyaa plus 155 varaikkum 310 degrees suthi poguthu! Red trail paarunga — player camera thalaikeezha suthura glitch idhaan!"
- **Gemini TTS (`ta-IN`):**
  > Real games-ல வர்ற இன்னொரு classic bug பாருங்க! Enemy பக்கத்துலயே 50 degrees தூரத்துல நிக்கிறான் — start yaw minus 155, target yaw plus 155! ஆனா normal Euler Lerp code போட்டா, ship short path போகாம minus 155-ல இருந்து zero வழியா plus 155 வரைக்கும் 310 degrees சுத்தி போகுது! Red trail பாருங்க — player camera தலைகீழா சுத்துற glitch இதான்!

#### Cue 08 (`05:00.2 – 05:44.5`) — `Quaternion.Slerp` `50°` Arc
- **Visual Choreography:** Chime at `05:00`. Flips green `SLERP SMOOTH`; emerald path glides clean `50° ARC` directly to ghost arrow.
- **Tanglish (Read-Aloud):**
  > "Ippo ore line code `Quaternion.Slerp`-ku maathunga! Screen emerald-aa maariduchu! Andha 310 degree wobble kaanama poi, ship clean-aa 50 degrees shortest arc-la direct-aa target-ku glide aaguthu! Internally Unity rendu Quaternions-oda Dot Product check panni, negative irundha automatic-aa flip panni shortest path edukkum! Episode 1 Dot Product inga thaan hidden hero!"
- **Gemini TTS (`ta-IN`):**
  > இப்போ ஒரே line code Quaternion.Slerp-க்கு மாத்துங்க! Screen emerald-ஆ மாறிடுச்சு! அந்த 310 degree wobble காணாம போய், ship clean-ஆ 50 degrees shortest arc-ல direct-ஆ target-க்கு glide ஆகுது! Internally Unity ரெண்டு Quaternions-ஓட Dot Product check பண்ணி, negative இருந்தா automatic-ஆ flip பண்ணி shortest path எடுக்கும்! Episode 1 Dot Product இங்க தான் hidden hero!

---

### BEAT 6 (`05:45 – 06:30`) — Cue 09 (`44.0s`)
- **Visual Choreography:**
  - `05:45–06:12`: Continuous 3D barrel rolls (`ZERO LOCK!`) + 3-Rule Cheat Sheet.
  - `06:12–06:30`: `EP.03 TEASER`: `30 FPS` (`50%`) lagging behind `144 FPS` (`96%`), `1 - exp(-speed * dt)` card.
- **Tanglish (Read-Aloud):**
  > "Golden Cheat Sheet! Code-la eppovume rotations-a Quaternions-aave store & multiply pannunga, AngleAxis-la spin pannunga, Slerp-la blend pannunga! Inspector-la kaatura X-Y-Z verum humans padikka mattum thaan. ... Adutha Episode 3-la: ore code 30 FPS-la slow-aavum 144 FPS monitor-la fast-aavum yen oduthu nu paakalam! BuildInTamil Studio-ku subscribe pannunga!"
- **Gemini TTS (`ta-IN`):**
  > Golden Cheat Sheet! Code-ல எப்பவுமே rotations-அ Quaternions-ஆவே store & multiply பண்ணுங்க, AngleAxis-ல spin பண்ணுங்க, Slerp-ல blend பண்ணுங்க! Inspector-ல காட்டுற X-Y-Z வெறும் humans படிக்க மட்டும் தான். <short pause> அடுத்த Episode 3-ல: ஒரே code 30 FPS-ல slow-ஆவும் 144 FPS monitor-ல fast-ஆவும் ஏன் ஓடுதுன்னு பாக்கலாம்! BuildInTamil Studio-க்கு subscribe பண்ணுங்க!
