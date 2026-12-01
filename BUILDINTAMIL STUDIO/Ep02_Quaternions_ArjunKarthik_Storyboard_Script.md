# Episode 2 Main Video — Arjun & Karthik 2-Speaker Tanglish Storyboard Script (`06:30` / `390s`)

**Target Video:** `Ep02_Quaternions_VisualStoryboard_1080p.mp4` (`1920×1080`, `24 fps`)  
**Voices Used:**
- **Arjun** (`voice_qprsljp95nv5` from `short01_clips/voices.json`) — Lively, funny Chennai Tamil gamer who hits the bugs and asks relatable questions.
- **Karthik** (`voice_er1oevfdntb8` from `short01_clips/voices.json`) — Warm, sharp Chennai Tamil indie dev guiding through the visual proof.

**Why 9 Multi-Speaker Cues:**
1. Every cue matches exact on-screen animation changes inside the `06:30` video.
2. Word counts are calibrated to `~2.0 words/sec` measured on Arjun & Karthik's real Gemini `ta-IN` clips so dialogue finishes cleanly inside every beat window.
3. All `9` cues fit cleanly inside a single `10 requests/day` Gemini Free Tier model limit (`9 < 10`).

---

## Timeline Overview (`9` Synced Banter Cues)

| Cue | Timecode (`Slot`) | Visual Section on Screen | Speakers |
| :--- | :--- | :--- | :--- |
| **Cue 01** | `00:00.2 – 00:29.5` (`29.3s`) | **Beat 1:** Space Jet `90°` `GIMBAL LOCK!` → `QUATERNION OK` | Arjun → Karthik |
| **Cue 02** | `00:30.2 – 00:54.5` (`24.3s`) | **Beat 2A:** Parent-to-Child Rings (`HIERARCHY`) | Arjun → Karthik |
| **Cue 03** | `00:55.0 – 01:44.5` (`49.5s`) | **Beat 2B:** `90°` Ring Overlap `100%` → `15°` Unfold Recovery | Karthik ↔ Arjun |
| **Cue 04** | `01:45.2 – 02:19.5` (`34.3s`) | **Beat 3A:** 3 Rings Deleted → `1 Golden Skewer u` (`360°` Spin) | Karthik → Arjun |
| **Cue 05** | `02:20.0 – 02:59.5` (`39.5s`) | **Beat 3B:** Skewer Tilts Across 3D Space (`Zero Lock`) | Karthik ↔ Arjun |
| **Cue 06** | `03:00.2 – 04:14.5` (`74.3s`) | **Beat 4:** Inside `(x, y, z, w)` Live Bars + Double-Cover (`+1 -> -1`) | Arjun ↔ Karthik |
| **Cue 07** | `04:15.2 – 04:59.5` (`44.3s`) | **Beat 5A:** Camera Flip Bug — `Euler Lerp` (`310° LOOP`) | Arjun → Karthik |
| **Cue 08** | `05:00.2 – 05:44.5` (`44.3s`) | **Beat 5B:** `Quaternion.Slerp` (`50° ARC`) + Ep.1 Dot Product Link | Karthik ↔ Arjun |
| **Cue 09** | `05:45.2 – 06:29.2` (`44.0s`) | **Beat 6:** Unity 3 Rules (`Cheat Sheet`) + `Ep.3 30 vs 144 FPS Teaser` | Karthik ↔ Arjun |

---

## Full Beat-by-Beat Dialogue Script

### BEAT 1: The Broken Space Jet (`00:00.2 – 00:29.5`)
- **Visual Sync:** Jet pitches straight up from `15°` to `90°` (`00:00–00:08`), flashes `GIMBAL LOCK!` while Yaw & Roll spin identically (`00:08–00:19`), then toggles green `QUATERNION OK` (`00:19–00:30`).
- **Arjun** *(exasperated Chennai gamer)*:
  - *Tanglish:* `"Dei Karthik! Space jet-a nera mela 90 degrees thookuna, rudder-um roll-um ore maari suthi control lock aaguthe!"`
  - *Gemini `ta-IN`:* `<groan> டேய் Karthik! Space jet-அ நேரா மேல 90 degrees தூக்கினா, rudder-உம் roll-உம் ஒரே மாதிரி சுத்தி control lock ஆகுதே!`
- **Karthik** *(amused Chennai indie dev)*:
  - *Tanglish:* `"Adhaan Euler Gimbal Lock! Ore click-la Quaternion on pannu — 90°-layum moonu controls unlock aaguthu paaru! Maths bayam illaama idha visual-aa decode pannalam!"`
  - *Gemini `ta-IN`:* `<chuckle> அதான் Euler Gimbal Lock! ஒரே click-ல Quaternion on பண்ணு — 90 degrees-லயும் மூணு controls unlock ஆகுது பாரு! Maths பயமில்லாம இத visual-ஆ decode பண்ணலாம்!`

---

### BEAT 2A: Nested Rings Chain (`00:30.2 – 00:54.5`)
- **Visual Sync:** Beat 2 chime (`00:30`). Jet clears to reveal outer Green (`Yaw Y`), middle Red (`Pitch X`), inner Blue (`Roll Z`) rings rotating in parent-child chain.
- **Arjun** *(confused, squinting at rings)*:
  - *Tanglish:* `"Dei verum X, Y, Z numbers thaane, idhula eppadi oru steering direction kaanama pogum?"`
  - *Gemini `ta-IN`:* `டேய் வெறும் X, Y, Z numbers தானே, இதுல எப்படி ஒரு steering direction காணாம போகும்?`
- **Karthik** *(clear teacher rhythm)*:
  - *Tanglish:* `"Parent-to-Child Chain thaan kaaranam! Outer Green Yaw ring-kulla Red Pitch, adhukulla Blue Roll thonguthu — oru ring suthuna ulla irukura rings-um serndhu suthum!"`
  - *Gemini `ta-IN`:* `Parent-to-Child Chain தான் காரணம்! Outer Green Yaw ring-க்குள்ள Red Pitch, அதுக்குள்ள Blue Roll தொங்குது — ஒரு ring சுத்தினா உள்ள இருக்கிற rings-உம் சேர்ந்து சுத்தும்!`

---

### BEAT 2B: `90°` Flat Overlap & `15°` Unfold (`00:55.0 – 01:44.5`)
- **Visual Sync:** `00:55–01:24` shows Amber dashed Roll colliding 100% flat onto Green Yaw (`2 LOCK`); `01:25–01:44` drops Pitch down to `15°` restoring Blue Roll (`3 FREE`).
- **Karthik** *(building suspense)*:
  - *Tanglish:* `"Ippo paaru! Middle Red ring-a 90 degrees mela tilt panrom — ulla irundha Blue ring veli Green ring melaye flat-aa fold aagiduchu!"`
  - *Gemini `ta-IN`:* `இப்போ பாரு! Middle Red ring-அ 90 degrees மேல tilt பண்றோம் — உள்ள இருந்த Blue ring வெளி Green ring மேலயே flat-ஆ fold ஆயிடுச்சு!`
- **Arjun** *(shocked)*:
  - *Tanglish:* `"Aiyaiyo! Right box-la Overlap 100 percent kaatuthu! Rendu arrows-um ore vertical line aagiduchae!"`
  - *Gemini `ta-IN`:* `ஐயையோ! Right box-ல Overlap 100 percent காட்டுது! ரெண்டு arrows-உம் ஒரே line ஆயிடுச்சே!`
- **Karthik** *(dropping pitch to 15° around `01:25`)*:
  - *Tanglish:* `"Correct! 3D-la irundhu 2D lock aayitom! Ippo Pitch-a 15 degrees keela erakkunathum blue ring pirinji 3rd axis thirumba varuthu paathiya?"`
  - *Gemini `ta-IN`:* `<short pause> Correct! 3D-ல இருந்து 2D lock ஆயிட்டோம்! இப்போ Pitch-அ 15 degrees கீழ இறக்கினதும் blue ring பிரிஞ்சு 3rd axis திரும்ப வருது பாத்தியா?`
- **Arjun** *(aha moment)*:
  - *Tanglish:* `"Oho! Appo indha nested ring chain-e dhaan bug-aa!"`
  - *Gemini `ta-IN`:* `ஓஹோ! அப்போ இந்த nested ring chain-ஏ தான் bug-ஆ!`

---

### BEAT 3A: 1 Golden Skewer Replaces 3 Rings (`01:45.2 – 02:19.5`)
- **Visual Sync:** Beat 3 chime (`01:45`). Nested rings vanish; bright golden skewer `u` pierces straight through cyan ship spinning cleanly `0° -> 360°`.
- **Karthik** *(confident reveal)*:
  - *Tanglish:* `"Exactly! Adhaan moonu rings-ayum delete panniduvom! 250-varusham pazhaya Euler Rotation Theorem padi, 3D-la endha pose-kum ore oru Golden Skewer kuchi podhum!"`
  - *Gemini `ta-IN`:* `Exactly! அதான் மூணு rings-அயும் delete பண்ணிடுவோம்! 250-வருஷம் பழைய Euler's Rotation Theorem படி, 3D-ல எந்த pose-க்குப் போகவும் ஒரே ஒரு Golden Skewer குச்சி போதும்!`
- **Arjun** *(amazed)*:
  - *Tanglish:* `"Wow! Rings-e illa! Barbecue stick maari oru golden skewer u vazhiyaa plane 360 degrees neat-aa suthuthu!"`
  - *Gemini `ta-IN`:* `வாவ்! Rings-ஏ இல்ல! Barbecue stick மாதிரி ஒரு golden skewer u வழியா plane 360 degrees neat-ஆ சுத்துது!`

---

### BEAT 3B: Free Tilt Anywhere in 3D (`02:20.0 – 02:59.5`)
- **Visual Sync:** Skewer `u` tilts smoothly from right-leaning across 3D space (`+0.55 -> -0.85`) while ship spins `540°`.
- **Karthik** *(excited explainer)*:
  - *Tanglish:* `"Ippo indha skewer stick-a 3D space-la enga venaalum tilt panrom paaru — sideways, diagonal, thalaikeezhaa — oru jerk kooda illa!"`
  - *Gemini `ta-IN`:* `இப்போ இந்த skewer stick-அ 3D space-ல எங்க வேணாலும் tilt பண்றோம் பாரு — sideways, diagonal, தலைகீழா — ஒரு jerk கூட இல்ல!`
- **Arjun** *(curious follow-up)*:
  - *Tanglish:* `"Parent rings illaatha naala Gimbal Lock vaippe illa! Seri... verum axis plus spin angle podhumna, Unity yen 4 numbers kaatuthu?"`
  - *Gemini `ta-IN`:* `Parent rings இல்லாததால Gimbal Lock வாய்ப்பே இல்ல! சரி... வெறும் axis plus spin angle இருந்தா போதும்னா, Unity ஏன் 4 numbers காட்டுது?`
- **Karthik** *(chuckle)*:
  - *Tanglish:* `"Super kelvi! Andha 4 numbers ragasiyam ippo open pannalam!"`
  - *Gemini `ta-IN`:* `<chuckle> சூப்பர் கேள்வி! அந்த 4 numbers ரகசியம் இப்போ open பண்ணலாம்!`

---

### BEAT 4: Inside `(x, y, z, w)` (`03:00.2 – 04:14.5`)
- **Visual Sync:** Beat 4 chime (`03:00`). Violet ship spins around skewer; live diverging bars for `x, y, z, w` slide, then sweep back `360° -> 90°` showing `w = +1 -> 0 -> -1`.
- **Arjun** *(playful panic)*:
  - *Tanglish:* `"Quaternion-na 4D hyper-sphere nu textbook-la padichu mandai kaanjiduchu da — nijamave idhu avlo kashtamaa?"`
  - *Gemini `ta-IN`:* `<sigh> Quaternion-னா 4D hyper-sphere-னு textbook-ல படிச்சு மண்டை காய்ஞ்சிடுச்சு டா — நிஜமாவே இது அவ்வளவு கஷ்டமா?`
- **Karthik** *(reassuring breakdown)*:
  - *Tanglish:* `"Haha, summa bayam kaattuvaanga! Purple jet suthumbodhu right side 4 live bars-a paaru: first moonu x, y, z verum namma golden skewer endha 3D direction-la point pannuthu nu kaatuthu! Naalaavathu w thaan Twist Dial — cos of theta by 2!"`
  - *Gemini `ta-IN`:* `ஹஹ, சும்மா பயம் காட்டுவாங்க! Purple jet சுத்தும்போது right side 4 live bars-அ பாரு: first மூணு x, y, z வெறும் நம்ம golden skewer எந்த 3D direction-ல point பண்ணுதுன்னு காட்டுது! நாலாவது w தான் Twist Dial — cos of theta by 2!`
- **Arjun** *(spotting `w` double-cover)*:
  - *Tanglish:* `"Hey, andha amber w bar-a paaru: 0 degrees-la +1, 180-la exact 0, 360-la -1 aaguthu!"`
  - *Gemini `ta-IN`:* `<short pause> ஹே, அந்த amber w bar-அ பாரு: 0 degrees-ல plus 1, 180-ல exact 0, 360-ல minus 1 ஆகுது!`
- **Karthik** *(connecting to Beat 5)*:
  - *Tanglish:* `"Double-cover magic! Plus q-vum minus q-vum ore 3D orientation thaan — idhu adutha camera bug-a eppadi save pannuthu nu paaru!"`
  - *Gemini `ta-IN`:* `Double-cover magic! Plus q-வும் minus q-வும் ஒரே 3D orientation தான் — இது அடுத்த camera bug-அ எப்படி save பண்ணுதுன்னு பாரு!`

---

### BEAT 5A: Camera Flip Bug (`Euler Lerp`) (`04:15.2 – 04:59.5`)
- **Visual Sync:** Beat 5 chime (`04:15`). Red jet loops `310°` backwards across `0°` (`EULER WOBBLE!`).
- **Arjun** *(relatable rant)*:
  - *Tanglish:* `"Inoru erichal bug da! Enemy pakkathulaye 50 degrees-la irukkaan — camera lesa tirupina screen 310 degrees thalaikeezhaa suthuthu!"`
  - *Gemini `ta-IN`:* `<groan> இன்னொரு எரிச்சல் bug டா! Enemy பக்கத்துலயே 50 degrees-ல இருக்கான் — camera லேசா திருப்பினா screen 310 degrees தலைகீழா சுத்துது!`
- **Karthik** *(pointing at red loop)*:
  - *Tanglish:* `"Red trail paaru Arjun! Target -155 lerndhu +155 varaikkum Euler Lerp count pannumbodhu, short 50 degree gap pogaama, zero vazhiyaa 310 degrees periya loop adikkuthu!"`
  - *Gemini `ta-IN`:* `Red trail பாரு Arjun! Target minus 155-ல இருந்து plus 155 வரைக்கும் Euler Lerp count பண்ணும்போது, short 50 degree gap போகாம, zero வழியா 310 degrees பெரிய loop அடிக்குது!`

---

### BEAT 5B: `Quaternion.Slerp` Shortest Arc (`05:00.2 – 05:44.5`)
- **Visual Sync:** Chime (`05:00`). Emerald `SLERP SMOOTH` takes the short `50° ARC` directly to ghost arrow.
- **Karthik** *(satisfying reveal)*:
  - *Tanglish:* `"Ippo ore line: Euler Lerp thookittu Quaternion Slerp podu! Screen green aagi, clean-aa 50 degrees shortest arc-la glide aaguthu paaru!"`
  - *Gemini `ta-IN`:* `இப்போ ஒரே line: Euler Lerp தூக்கிட்டு Quaternion Slerp போடு! Screen green ஆகி, clean-ஆ 50 degrees shortest arc-ல glide ஆகுது பாரு!`
- **Arjun** *(mind-blown Episode 1 callback!)*:
  - *Tanglish:* `"Dei wait! Slerp eppadi short vazhi edukuthu... namma Episode 1 Dot Product check pannuthaa?!"`
  - *Gemini `ta-IN`:* `டேய் wait! Slerp எப்படி short வழி எடுக்குது... நம்ம Episode 1 Dot Product check பண்ணுதா?!`
- **Karthik** *(hyped)*:
  - *Tanglish:* `"Bingo! Dot negative irundha sign flip panni eppovume shortest path edukkum!"`
  - *Gemini `ta-IN`:* `Bingo! Dot negative இருந்தா sign flip பண்ணி எப்பவுமே shortest path எடுக்கும்!`

---

### BEAT 6: Unity Rules & Ep.3 Teaser (`05:45.2 – 06:29.2`)
- **Visual Sync:** Beat 6 chime (`05:45`) barrel rolls (`ZERO LOCK!`) + Cheat Sheet; transitions at `06:12` to `EP.03 TEASER` (`30 FPS` vs `144 FPS` drift bars).
- **Karthik** *(3 Golden Rules)*:
  - *Tanglish:* `"So 3 Golden Rules: code-la rotations-a Quaternions-aave store & multiply pannunga, AngleAxis-la spin pannunga, Slerp-la blend pannunga — Inspector-la mattum thaan X-Y-Z!"`
  - *Gemini `ta-IN`:* `So 3 Golden Rules: code-ல rotations-அ Quaternions-ஆவே store & multiply பண்ணுங்க, AngleAxis-ல spin பண்ணுங்க, Slerp-ல blend பண்ணுங்க — Inspector-ல மட்டும் தான் X-Y-Z!`
- **Arjun** *(spotting Ep.3 teaser bars)*:
  - *Tanglish:* `"Hey screen-la paaru: 30 FPS-la slow-aavum 144 FPS-la fast-aavum ore code oduthe, idhenna pudhu bug?"`
  - *Gemini `ta-IN`:* `<short pause> ஹே screen-ல பாரு: 30 FPS-ல slow-ஆவும் 144 FPS-ல fast-ஆவும் ஒரே code ஓடுதே, இதென்ன புது bug?`
- **Karthik** *(outro CTA)*:
  - *Tanglish:* `"Adhaan Episode 3 secret! Subscribe panni ready-aa irunga — next video-la solve pannalam!"`
  - *Gemini `ta-IN`:* `அதான் Episode 3 secret! Subscribe பண்ணி ready-ஆ இருங்க — next video-ல solve பண்ணலாம்!`

---

## Run Multi-Speaker Dubbing (`Arjun + Karthik` on Main `06:30` Video)
```powershell
cd "c:\Unity\BuildInTamil-Studio\BUILDINTAMIL STUDIO"
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
python dub_ep02_arjun_karthik.py
```
