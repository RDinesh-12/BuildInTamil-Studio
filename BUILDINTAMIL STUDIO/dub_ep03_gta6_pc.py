"""Dub Episode 3 (GTA 6 PC Porting Visual Storyboard) with Arjun & Karthik Multi-Speaker Tanglish TTS.

Defaults to 1 streamed Audio-First API call (auto-split into 9 Beat cues & auto-synced to 1080p visuals).
"""

from __future__ import annotations

from ep03_studio_common import BeatCue, Turn, run_2speaker_dub_pipeline

CUES: list[BeatCue] = [
    BeatCue(
        index=0,
        slug="cue01_beat1_status",
        start_sec=0.20,
        end_sec=29.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="hyped, impatient Chennai gamer almost falling for a fake download",
                tts_text="<groan> Machan Karthik! GTA 6 PC free repack 180GB link vandhuruchu — download podava?!",
                screen_text="Arjun: Machan Karthik! GTA 6 PC free 180GB link vandhuruchu — download podava?!",
            ),
            Turn(
                speaker="Karthik",
                style="urgent, warning Chennai indie dev debunking the fake exe immediately",
                tts_text="டேய் stop! அது malware virus exe! November 19 PS5 Xbox-ல மட்டும் launch — official PC build இல்ல!",
                screen_text="Karthik: Dei stop! Adhu malware exe! Nov 19 PS5/Xbox-la mattum launch — zero official PC build!",
            ),
            Turn(
                speaker="Arjun",
                style="surprised gamer noticing the Q1 2027 node lighting up on the timeline below",
                tts_text="அச்சோ! அப்போ கீழ Q1 2027 date உண்மையா?",
                screen_text="Arjun: Acho! Appo keela Q1 2027 date unmaiyaa?",
            ),
            Turn(
                speaker="Karthik",
                style="steady tech guide teasing the deep engine dive",
                tts_text="GamesBeat report Q1 2027 rumor இருக்கு! ஏன் late ஆகுதுன்னு பாக்கலாம்!",
                screen_text="Karthik: GamesBeat report Q1 2027 rumor irukku! Yen late aaguthu nu paakalam!",
            ),
        ],
    ),
    BeatCue(
        index=1,
        slug="cue02_beat2_memory",
        start_sec=30.20,
        end_sec=89.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="confused Chennai gamer asking why developers cannot just hit Export",
                tts_text="Unity, Unreal மாதிரி export click பண்ணி exe கொடுக்க வேண்டியதுதானே — Rockstar எதுக்கு ஒரு வருஷம் காக்க வைக்குது?",
                screen_text="Arjun: Unity maari export click panni exe thara vendiyadhuthaane — Rockstar yen wait pannuthu?",
            ),
            Turn(
                speaker="Karthik",
                style="clear tech storyteller pointing to the top green PS5 unified GDDR6 pool",
                tts_text="Rockstar custom RAGE engine! First barrier: Memory! மேல green box பாரு — PS5 Xbox-ல CPU, GPU ரெண்டுக்கும் ஒரே Unified GDDR6 RAM pool — zero-copy direct pointers!",
                screen_text="Karthik: Custom RAGE engine! Mela green box-la PS5/Xbox Unified GDDR6 RAM — zero-copy direct pointers!",
            ),
            Turn(
                speaker="Arjun",
                style="observant gamer reacting live as the bottom red PCIe split diagram activates",
                tts_text="ஆனா கீழ red diagram பாரு டா! PC-ல System RAM தனி, GPU VRAM தனி — நடுவுல PCIe bus bridge இருக்கே!",
                screen_text="Arjun: Aana keela PC-la System RAM thani, VRAM thani — naduvula PCIe bus bridge irukke!",
            ),
            Turn(
                speaker="Karthik",
                style="explaining the animating 8GB VRAM meter and scalability tiers",
                tts_text="அதான் problem! PC-ல 8GB முதல் 24GB வரை நூறு GPUs! கீழ 8GB bar red ஆகுது பாரு — Vice City textures PCIe வழியா split பண்ணி budget-ல stream பண்ணாதான் crash ஆகாது!",
                screen_text="Karthik: PC-la 8GB to 24GB VRAM cards! Keela 8GB bar red aaguthu — PCIe vazhiyaa split panni crash illaama stream pannanum!",
            ),
            Turn(
                speaker="Arjun",
                style="enlightened nod bridging to Day-1 frame stutters",
                tts_text="ஓஹோ, memory rebuild-ஏ இவ்ளோ பெரிய engine வேலையா! சரி, அதுக்கப்புறம் next technical issue என்ன?",
                screen_text="Arjun: Oho, memory rebuild-ey ivlo periya engine work-aa! Next technical issue enna?",
            ),
        ],
    ),
    BeatCue(
        index=2,
        slug="cue03_beat3a_shaders",
        start_sec=90.20,
        end_sec=119.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="annoyed PC gamer recalling Day-1 frame stutters",
                tts_text="சில PC games launch day-ல டக்கு டக்குன்னு freeze ஆகுதே — அதான் Shader Stutter-ஆ?",
                screen_text="Arjun: Sila PC games launch day-la freeze aaguthe — adhaan Shader Stutter-aa?",
            ),
            Turn(
                speaker="Karthik",
                style="explaining pre-baked console RDNA 2 binary vs PC driver chaos",
                tts_text="Yes! Left PS5-ல ஒரே AMD RDNA 2 GPU, so studio-லயே shaders pre-baked; zero launch stutter! ஆனா right card பாரு —",
                screen_text="Karthik: Yes! Left PS5 ore AMD RDNA 2 GPU — pre-baked shaders, 0ms stutter! Aana right card —",
            ),
            Turn(
                speaker="Arjun",
                style="alarmed reaction seeing the red oscilloscope spike hit 85ms",
                tts_text="அய்யோ Nvidia, AMD, Intel ஆயிரம் driver combos-ல red oscilloscope graph 85ms spike அடிக்குதே!",
                screen_text="Arjun: Ayyo Nvidia, AMD, Intel 1000+ driver combos-la red graph 85ms spike adikuthu!",
            ),
        ],
    ),
    BeatCue(
        index=3,
        slug="cue04_beat3b_pso",
        start_sec=120.00,
        end_sec=149.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="reassuring developer watching the graph turn bright emerald green",
                tts_text="அதான் Rockstar PC team extra months எடுத்து Async PSO Shader Cache architecture build பண்ணுவாங்க! இப்போ கீழ green graph line பாரு!",
                screen_text="Karthik: Rockstar Async PSO Shader Cache build pannuvaanga! Ippo keela green graph line paaru!",
            ),
            Turn(
                speaker="Arjun",
                style="amazed reaction looking at the flat 8.4ms frame line",
                tts_text="செம! அந்த red spike மொத்தமா மறைஞ்சு 60 FPS green line-க்கு கீழ 8.4 millisecond flat-ஆ ஓடுது டா!",
                screen_text="Arjun: Sema! Red spike mothama maranju 60 FPS line keela 8.4ms flat-aa oduthu da!",
            ),
            Turn(
                speaker="Karthik",
                style="clear wrap into storage streaming",
                tts_text="நீ play பண்றதுக்கு முன்னாடியே loading screen-ல shaders cache ஆயிடும்! அடுத்து 200GB storage பாக்கலாம்!",
                screen_text="Karthik: Play munnaadiye shaders cache aagidum! Aduthu 200GB storage paakalam!",
            ),
        ],
    ),
    BeatCue(
        index=4,
        slug="cue05_beat4a_directstorage",
        start_sec=150.20,
        end_sec=179.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="curious gamer watching the 200GB Vice City streaming blocks",
                tts_text="200GB மேல பெரிய Vice City map-ல car full speed-ஆ ஓட்டும்போது buildings pop-in இல்லாம எப்படி load ஆகுது?",
                screen_text="Arjun: 200GB+ Vice City speed driving-la pop-in illaama eppadi load aaguthu?",
            ),
            Turn(
                speaker="Karthik",
                style="pointing to the green streaming packets hitting DirectStorage API",
                tts_text="Console custom chip போல, PC-ல Windows DirectStorage API போடுவாங்க! Screen dots பாரு — NVMe SSD-ல இருந்து CPU bypass ஆகி GPU decompression வேகமா நடக்குது!",
                screen_text="Karthik: PC-la Windows DirectStorage API! NVMe SSD lerndhu CPU bypass panni fast GPU decompression aaguthu!",
            ),
            Turn(
                speaker="Arjun",
                style="impressed gamer noticing zero pop-in box on the right",
                tts_text="அதானா fast chase-ல கூட textures crystal clear-ஆ instant load ஆகுது!",
                screen_text="Arjun: Adhaana fast chase-la kooda textures instant pop-in illaama load aaguthu!",
            ),
        ],
    ),
    BeatCue(
        index=5,
        slug="cue06_beat4b_threads",
        start_sec=180.00,
        end_sec=209.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="energetic breakdown pointing to the bottom multi-core bars",
                tts_text="இப்போ கீழ blue CPU Scheduler பாரு! Console fixed 7 Zen 2 cores-ல மட்டும் traffic AI, Euphoria physics ஓடும்!",
                screen_text="Karthik: Ippo keela CPU Scheduler paaru! Console 7 cores-la mattum traffic AI & Euphoria physics odum!",
            ),
            Turn(
                speaker="Arjun",
                style="curious gamer checking the P-core and E-core utilization bars",
                tts_text="அப்போ என் 24-core PC-ல இந்த P-core, E-core bars எல்லாம் waste ஆகாம full power தருமா டா?",
                screen_text="Arjun: Appo en 24-core PC-la P-core E-core ellaam waste aagama full power tharumaa da?",
            ),
            Turn(
                speaker="Karthik",
                style="confident dev reply completing Beat 4 cleanly",
                tts_text="கண்டிப்பா! 4 threads முதல் 24 plus hybrid PC cores வரை balance ஆக job queue முழுசா rewrite பண்ணுவாங்க — அடுத்து features பாரு!",
                screen_text="Karthik: Kandippa! 4 to 24+ hybrid threads balance aaga job queue rewrite pannuvaanga — next features!",
            ),
        ],
    ),
    BeatCue(
        index=6,
        slug="cue07_beat5_pctech",
        start_sec=210.20,
        end_sec=269.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="excited PC master-race vibe",
                tts_text="அப்போ இவ்ளோ hard work பண்ணி வர்ற PC version visual features-லயும் வேற level-ல இருக்குமா டா?",
                screen_text="Arjun: Appo ivlo hard work panni varra PC version features-layum vera level-la irukkumaa da?",
            ),
            Turn(
                speaker="Karthik",
                style="walking through the top 21:9 ultrawide diagram",
                tts_text="100 percent! Top box பாரு — console-ல 16 by 9 view மட்டும்; ஆனா PC 21 by 9 and 32 by 9 ultrawide monitors-க்கு HUD stretch ஆகாம இருக்க camera projection matrix தனித்தனியா math பண்ணுவாங்க!",
                screen_text="Karthik: 100%! Top box paaru — console 16:9 mattum; PC 21:9 ultrawide HUD stretch aagama projection matrix maathuvaanga!",
            ),
            Turn(
                speaker="Arjun",
                style="hype reaction noticing the bottom left upscaler and ray tracing cards",
                tts_text="வாவ்! கீழ left-ல Nvidia DLSS Frame Gen, AMD FSR 3, XeSS அப்புறம் Ultra DXR Ray Tracing கூட இருக்கே!",
                screen_text="Arjun: Wow! Bottom left-la Nvidia DLSS Frame Gen, AMD FSR 3 & Ultra DXR Ray Tracing irukke!",
            ),
            Turn(
                speaker="Karthik",
                style="pointing to the bottom right controls and dt physics box",
                tts_text="Yes! Right purple box பாரு — raw mouse aim curves, BattlEye anti-cheat, அப்புறம் 30 FPS console physics-அ 144 plus FPS unlocked PC-ல break ஆகாம dt-safe math decoupling சேர்ப்பாங்க!",
                screen_text="Karthik: Right purple box: Raw mouse aim, BattlEye & 30 to 144+ FPS dt-safe physics math decoupling!",
            ),
            Turn(
                speaker="Arjun",
                style="amazed grin closing the Beat 5 walkthrough right before Beat 6",
                tts_text="சூப்பர் டா — இது வெறும் port இல்ல, total next-gen engine upgrade! சரி இப்போ PC gamers நாம என்ன பண்ணனும்?",
                screen_text="Arjun: Super da — verum port illa, next-gen engine upgrade! Sari ippo PC gamers enna pannanum?",
            ),
        ],
    ),
    BeatCue(
        index=7,
        slug="cue08_beat6a_checklist",
        start_sec=270.20,
        end_sec=304.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="helpful advisor walking through the 3-step PC gamer checklist",
                tts_text="Final PC Gamer Checklist! Screen மூணு rules பாருங்க! Card one: Rockstar, Steam, Epic தவிர எந்த fake exe link-உம் click பண்ணாதீங்க!",
                screen_text="Karthik: Rule 1: Official Rockstar, Steam, Epic mattum — zero fake EXEs!",
            ),
            Turn(
                speaker="Arjun",
                style="practical gamer noting card two about NVMe storage",
                tts_text="Card two super useful டா — old hard disk வேணாம், fast PCIe 4.0 NVMe SSD போட்டு 200GB plus free space ready வைக்கணும்!",
                screen_text="Arjun: Rule 2 useful — old HDD vendaam, fast PCIe 4.0 NVMe SSD & 200GB+ space ready pannanum!",
            ),
            Turn(
                speaker="Karthik",
                style="clear wrap on card three waiting safely for Q1 2027",
                tts_text="Exactly! Card three: blurry Day-1 stutter இல்லாத clean DirectX 12 port வர Q1 2027 official announcements வரை பொறுமையா wait பண்ணுங்க!",
                screen_text="Karthik: Rule 3: Clean DX12 port vara Q1 2027 official news vara porumaiyaa wait pannunga!",
            ),
        ],
    ),
    BeatCue(
        index=8,
        slug="cue09_beat6b_outro",
        start_sec=305.00,
        end_sec=329.20,
        turns=[
            Turn(
                speaker="Arjun",
                style="hyped pointing to the violet Episode 4 teaser card at the bottom",
                tts_text="மச்சான், கீழ violet box பாரு! 30 FPS vs 144 FPS code epdi speed drift aaguthu-nu adutha math episode-ல சொல்லு டா!",
                screen_text="Arjun: Machan keela violet box paaru! 30 vs 144 FPS speed drift next math episode-la sollu!",
            ),
            Turn(
                speaker="Karthik",
                style="warm, confident channel signoff calling viewers to subscribe",
                tts_text="Done டா! Episode 1 Dot Product, Episode 2 Quaternions பாருங்க — BuildInTamil Studio subscribe பண்ணி comments-ல அடுத்து என்ன video வேணும்னு போடுங்க!",
                screen_text="Karthik: Done da! Ep.1 & Ep.2 paarunga — Subscribe BuildInTamil Studio & comment next topic!",
            ),
        ],
    ),
]


BEAT_GROUPS = [
    (0, [0]),
    (1, [1]),
    (2, [2, 3]),
    (3, [4, 5]),
    (4, [6]),
    (5, [7, 8]),
]


if __name__ == "__main__":
    run_2speaker_dub_pipeline(
        cues=CUES,
        default_video="Ep03_GTA6_PCPorting_VisualStoryboard_1080p.mp4",
        default_out="Ep03_GTA6_PCPorting_ArjunKarthik_1080p.mp4",
        default_clip_dir="ep03_main_2speaker_clips",
        default_srt_out="Ep03_GTA6_PC_Subtitles.srt",
        description="Dub Episode 3 (GTA 6 PC Porting) with Arjun & Karthik Tanglish voices.",
        beat_groups=BEAT_GROUPS,
        default_video_script="generate_ep03_gta6_pc_video.py",
    )
