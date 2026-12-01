"""Dub News Special: GTA 6 Console Doomsday + Teen PC Port Ban + Patch 1.003 (1-call Audio-First)."""

from __future__ import annotations

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from studio_common import BeatCue, Turn, run_2speaker_dub_pipeline

CUES: list[BeatCue] = [
    BeatCue(
        index=0,
        slug="cue01_doomsday",
        start_sec=0.20,
        end_sec=44.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="panicked, shocked Chennai gamer reacting to viral PS5 failure news",
                tts_text="<gasp> மச்சான்! GTA 6 விளையாடினா PS5-உம் Xbox-உம் வெடிக்குதாம் — repair shops எல்லாம் bookings closed-ஆ?!",
                screen_text="Arjun: Machan! GTA 6 aaduna PS5 & Xbox overheat aaguthaam — repair shops closed-aa?!",
            ),
            Turn(
                speaker="Karthik",
                style="calm tech storyteller clarifying the Modibox report accurately",
                tts_text="Relax! Modibox repair center-ல PS5, Xbox repairs surge ஆகி 2027 வரை backlog போனது உண்மைதான்!",
                screen_text="Karthik: Relax! Modibox repair center-la PS5/Xbox surge aagi 2027 vara backlog ponadhu unmaithaan!",
            ),
            Turn(
                speaker="Arjun",
                style="pointing at the pulsing 270W power draw meter on screen",
                tts_text="அய்யோ கீழ meter பாரு — GTA 6 மட்டும் ஏன் 270 watts plus power இழுக்குது?",
                screen_text="Arjun: Ayyo keela meter paaru — GTA 6 mattum yen 270W+ izhukuthu?",
            ),
            Turn(
                speaker="Karthik",
                style="explaining why sustained Vice City RT load exposes old wear",
                tts_text="GTA 6 hardware கெடுக்கல — dense crowds அப்புறம் ray tracing 270W heat தரும்போது பழைய dust அம்பலமாகுது! உள்ள பாக்கலாம்!",
                screen_text="Karthik: GTA 6 hardware kedukkala — 270W RT heat old dust & wear expose pannuthu!",
            ),
        ],
    ),
    BeatCue(
        index=1,
        slug="cue02_thermal_ps5",
        start_sec=45.20,
        end_sec=71.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="curious looking at the green vs red APU cross-section diagrams",
                tts_text="மேல 72 degree smooth-ன்னு காட்டுது — கீழ ஏன் 105C hotspot-ன்னு red ஆகுது?",
                screen_text="Arjun: Mela 72C smooth kaatuthu — keela yen 105C hotspot nu red aaguthu?",
            ),
            Turn(
                speaker="Karthik",
                style="explaining PS5 liquid metal displacement clearly",
                tts_text="Sony PS5-ல போட்ட liquid metal years கழிச்சு ஒதுங்கி APU-ல dry spot விழுந்தா 105C trip ஆகி console shutdown ஆகும்; SSD error கூட வரும்!",
                screen_text="Karthik: Aging PS5 liquid metal shift aagi dry spot vizhuntha 105C trip & SSD error varum!",
            ),
        ],
    ),
    BeatCue(
        index=2,
        slug="cue03_thermal_xbox",
        start_sec=72.00,
        end_sec=99.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="surprised checking the Xbox Series X|S column on the right",
                tts_text="அப்போ liquid metal இல்லாத Xbox Series X அப்புறம் S-ல கூட repairs ஏன் டா திடீர்னு எகிறிச்சு?",
                screen_text="Arjun: Appo liquid metal illaadha Xbox Series X|S-la kooda repairs yen sudden-aa yerichu?",
            ),
            Turn(
                speaker="Karthik",
                style="clear hardware dev breakdown of Xbox PSU and dust accumulation",
                tts_text="Month-க்கு பத்து வந்த Xbox cases இப்போ daily flood ஆகுதாம்! Thick heatsink fins-ல dust சேர்ந்து power supply PSU thermal stress-ஆல freeze அல்லது boot loop ஆகுது!",
                screen_text="Karthik: Month-ku 10 vandha Xbox cases ippo daily flood! Dust vents & PSU thermal stress-aala boot loop aaguthu!",
            ),
        ],
    ),
    BeatCue(
        index=3,
        slug="cue04_leonida_dmca",
        start_sec=100.20,
        end_sec=128.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="excited switching topic to the viral 15-year-old PC port drama",
                tts_text="சரி டா இன்னொரு crazy news! 15 வயசு பையன் ஒருத்தன் Xbox leak வச்சு GTA 6 PC port பண்ணிட்டானா — உண்மையா?",
                screen_text="Arjun: Machan innoru crazy news! 15yo paiyan Xbox leak vachu GTA 6 PC port pannitaanaa — unmaiyaa?",
            ),
            Turn(
                speaker="Karthik",
                style="factual breakdown of Cyberleek, NotRexed, Project Leonida, and Take-Two DMCA",
                tts_text="ஆமா Cyberleek leaked Xbox files-அ வச்சு NotRexed என்ற 15-year-old dev Project Leonida static recompile start பண்ணான்! உடனே Take-Two DMCA போட்டு GitHub 3,000 plus forks-உம் 180K Discord server-உம் wipe பண்ணிட்டாங்க!",
                screen_text="Karthik: Cyberleek leak vachu NotRexed (15yo) Project Leonida pottaan — Take-Two DMCA-la 3,000+ forks & 180K Discord wiped!",
            ),
        ],
    ),
    BeatCue(
        index=4,
        slug="cue05_leonida_twist",
        start_sec=129.00,
        end_sec=154.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="curious reading the violet 'Leonida Not Dead' card",
                tts_text="அச்சோ! அப்போ school, internet pressure தாங்காம அந்தப் பையன் total-ஆ quit பண்ணிட்டானா?",
                screen_text="Arjun: Acho! Appo school & pressure-naala andha paiyan total-aa quit pannitaanaa?",
            ),
            Turn(
                speaker="Karthik",
                style="warning gamers against clone scams while noting the Linux twist",
                tts_text="First quit-ன்னு சொன்னான், ஆனா அப்புறம் Leonida is not dead, native Linux try பண்றோம்னு update போட்டான்! Important warning: இந்த பேர்ல வர்ற எந்த fake zip-உம் click பண்ணாதீங்க — malware!",
                screen_text="Karthik: Later 'Leonida is not dead' (Linux experiment) sonnaan — aana indha perla varra fake zips malware!",
            ),
        ],
    ),
    BeatCue(
        index=5,
        slug="cue06_patch_quickresume",
        start_sec=155.20,
        end_sec=182.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="intrigued checking the yellow Title Update 1.003 Quick Resume box",
                tts_text="இப்போ official news! Title Update 1.003.000-ல Rockstar அந்த Xbox Quick Resume FPS exploit-அ close பண்ணிட்டாங்கன்னு சொல்றாங்களே — அது என்ன glitch டா?",
                screen_text="Arjun: Patch 1.003.000-la Xbox Quick Resume FPS exploit close pannitaangalaam — enna glitch adhu?",
            ),
            Turn(
                speaker="Karthik",
                style="connecting Xbox 120Hz resume bug straight to game dev math",
                tts_text="Players Xbox Quick Resume plus 120Hz trick போட்டு 30 FPS cap-அ break பண்ணாங்க — ஆனா animations speed drift ஆச்சு! Patch 1.003 அதை fixed incorrect framerate note-ஓட close பண்ணிடுச்சு!",
                screen_text="Karthik: Quick Resume + 120Hz trick-la 30 FPS unlock aagi animations speed drift aachu — Patch 1.003 closed it!",
            ),
        ],
    ),
    BeatCue(
        index=6,
        slug="cue07_patch_fixes",
        start_sec=183.00,
        end_sec=209.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="reading the 4 bright green fix cards at the bottom",
                tts_text="கீழ பாரு — 100 plus fixes-ல Catering Truck mission loop, Chapter 3 Jason Lucia switch bug-உம் சரியாயிடுச்சா?",
                screen_text="Arjun: 100+ fixes-la Catering Truck duplicate bug & Ch.3 Jason/Lucia swap bug ellaam fixed-aa?",
            ),
            Turn(
                speaker="Karthik",
                style="listing the weather storms and first-person phone fixes",
                tts_text="Yes! அதோட Leonida hurricanes, rain storms வராத weather bug அப்புறம் phone first-person camera lock bug கூட 1 to 2.3GB patch-ல fix பண்ணிட்டாங்க! Mission stuck இருந்தா game close பண்ணி relaunch பண்ணுங்க!",
                screen_text="Karthik: Yes! Stuck weather storms & FP phone camera lock fixed (1.1-2.3GB). Relaunch game after updating!",
            ),
        ],
    ),
    BeatCue(
        index=7,
        slug="cue08_protect_ep4hook",
        start_sec=210.20,
        end_sec=239.20,
        turns=[
            Turn(
                speaker="Arjun",
                style="helpful wrap checking the console protection rules and Spring Physics teaser",
                tts_text="Okay gamers: rear airflow 15cm free விடுங்க, two times shutdown ஆனா service பாருங்க — மச்சான் கீழ next video violet box super-ஆ இருக்கே!",
                screen_text="Arjun: Rear airflow 15cm vidunga, Update 1.003 podunga — machan next Spring Physics video super-aa irukke!",
            ),
            Turn(
                speaker="Karthik",
                style="energetic channel signoff introducing Episode 4 Unity Spring Physics",
                tts_text="ஆமா டா! Episode 4-ல Unity games ஏன் robotic-ஆ இல்லாம Juicy & Bouncy-ஆ feel ஆகுதுன்னு Spring Physics math பாக்கலாம் — BuildInTamil Studio subscribe பண்ணி comments-ல console temps போடுங்க!",
                screen_text="Karthik: Next Ep.4: Unity Spring Physics (F = -kx - cv)! Subscribe BuildInTamil Studio!",
            ),
        ],
    ),
]

BEAT_GROUPS = [
    (0, [0]),
    (1, [1, 2]),
    (2, [3, 4]),
    (3, [5, 6]),
    (4, [7]),
]

if __name__ == "__main__":
    run_2speaker_dub_pipeline(
        cues=CUES,
        default_video="Ep03B_GTA6_Thermal_Patch_Storyboard_1080p.mp4",
        default_out="Ep03B_GTA6_Thermal_Patch_ArjunKarthik_1080p.mp4",
        default_clip_dir="main_clips",
        default_srt_out="Ep03B_GTA6_Thermal_Subtitles.srt",
        batch_prefix="ep03b_main",
        description="Dub GTA 6 Thermal + Teen PC Port Ban + Patch 1.003 with 1-call Audio-First Sync.",
        beat_groups=BEAT_GROUPS,
        default_video_script=os.path.join(os.path.dirname(os.path.abspath(__file__)), "generate_gta6_news_video.py"),
    )
