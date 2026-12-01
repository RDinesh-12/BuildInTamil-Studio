"""Dub Episode 2 (06:30 Quaternions Visual Storyboard) with Arjun & Karthik Multi-Speaker Tanglish TTS.

Works both with cached WAVs dropped into ep02_main_2speaker_clips/ (from Google AI Studio Playground
using Riko/Brio or Arjun/Karthik) or directly via GEMINI_API_KEY in 9 Free-Tier-safe calls.
"""

from __future__ import annotations

from dub_common import BeatCue, Turn, run_2speaker_dub_pipeline

CUES: list[BeatCue] = [
    BeatCue(
        index=0,
        slug="cue01_beat1_hook",
        start_sec=0.20,
        end_sec=29.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="exasperated, lively young Chennai Tamil gamer groaning at frozen controls",
                tts_text="<groan> டேய் Karthik! Space jet-அ நேரா மேல 90 degrees தூக்கினா, rudder-உம் roll-உம் ஒரே மாதிரி சுத்தி control lock ஆகுதே!",
                screen_text="Arjun: Dei Karthik! Space jet-a nera mela 90° thookuna, rudder & roll ore maari suthi control lock aaguthe!",
            ),
            Turn(
                speaker="Karthik",
                style="amused, confident Chennai Tamil indie game developer smiling",
                tts_text="<chuckle> அதான் Euler Gimbal Lock! ஒரே click-ல Quaternion on பண்ணு — 90 degrees-லயும் மூணு controls unlock ஆகுது பாரு! Maths பயமில்லாம இத visual-ஆ decode பண்ணலாம்!",
                screen_text="Karthik: Adhaan Euler Gimbal Lock! Quaternion on panna 90°-layum controls unlock aaguthu! Textbook maths illaama decode pannalam!",
            ),
        ],
    ),
    BeatCue(
        index=1,
        slug="cue02_beat2a_chain",
        start_sec=30.20,
        end_sec=54.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="confused, curious Chennai gamer squinting at the 3D rings",
                tts_text="டேய் வெறும் X, Y, Z numbers தானே, இதுல எப்படி ஒரு steering direction காணாம போகும்?",
                screen_text="Arjun: Dei verum X, Y, Z numbers thaane, idhula eppadi oru steering direction kaanama pogum?",
            ),
            Turn(
                speaker="Karthik",
                style="clear, warm Chennai indie dev explaining step by step",
                tts_text="Parent-to-Child Chain தான் காரணம்! Outer Green Yaw ring-க்குள்ள Red Pitch, அதுக்குள்ள Blue Roll தொங்குது — ஒரு ring சுத்தினா உள்ள இருக்கிற rings-உம் சேர்ந்து சுத்தும்!",
                screen_text="Karthik: Parent-to-Child Chain thaan kaaranam! Outer Green -> Red Pitch -> Inner Blue Roll — oru ring suthuna ulla irukura ellaam suthum!",
            ),
        ],
    ),
    BeatCue(
        index=2,
        slug="cue03_beat2b_collapse",
        start_sec=55.00,
        end_sec=104.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="building intrigue as the middle red ring pitches to 90 degrees",
                tts_text="இப்போ பாரு! Middle Red ring-அ 90 degrees மேல tilt பண்றோம் — உள்ள இருந்த Blue ring வெளி Green ring மேலயே flat-ஆ fold ஆயிடுச்சு!",
                screen_text="Karthik: Middle Red ring 90° pona udane Blue ring veli Green ring melaye flat-aa fold aagiduchu!",
            ),
            Turn(
                speaker="Arjun",
                style="shocked, energetic Chennai gamer reacting to 100 percent overlap",
                tts_text="ஐயையோ! Right box-ல Overlap 100 percent காட்டுது! ரெண்டு arrows-உம் ஒரே line ஆயிடுச்சே!",
                screen_text="Arjun: Aiyaiyo! Overlap 100% kaatuthu! Rendu arrows-um ore line aagiduchae!",
            ),
            Turn(
                speaker="Karthik",
                style="reassuring teacher voice brightening as pitch unfolds back to 15 degrees",
                tts_text="<short pause> Correct! 3D-ல இருந்து 2D lock ஆயிட்டோம்! இப்போ Pitch-அ 15 degrees கீழ இறக்கினதும் blue ring பிரிஞ்சு 3rd axis திரும்ப வருது பாத்தியா?",
                screen_text="Karthik: 2D lock aayitom! Pitch 15° keela erakkunathum Blue ring pirinji 3rd axis thirumba varuthu!",
            ),
            Turn(
                speaker="Arjun",
                style="relieved realization",
                tts_text="ஓஹோ! அப்போ இந்த nested ring chain-ஏ தான் bug-ஆ!",
                screen_text="Arjun: Oho! Appo indha nested ring chain-e dhaan bug-aa!",
            ),
        ],
    ),
    BeatCue(
        index=3,
        slug="cue04_beat3a_skewer",
        start_sec=105.20,
        end_sec=139.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="enthusiastic Chennai dev showing the golden skewer fix",
                tts_text="Exactly! அதான் மூணு rings-அயும் delete பண்ணிடுவோம்! 250-வருஷம் பழைய Euler's Rotation Theorem படி, 3D-ல எந்த pose-க்குப் போகவும் ஒரே ஒரு Golden Skewer குச்சி போதும்!",
                screen_text="Karthik: Moonu rings delete pannuvom! Euler Rotation Theorem: 3D rotation-ku ore oru Golden Skewer stick podhum!",
            ),
            Turn(
                speaker="Arjun",
                style="delighted, amazed Chennai gamer",
                tts_text="வாவ்! Rings-ஏ இல்ல! Barbecue stick மாதிரி ஒரு golden skewer u வழியா plane 360 degrees neat-ஆ சுத்துது!",
                screen_text="Arjun: Wow! Rings-e illa! Barbecue stick maari golden skewer u vazhiyaa ship 360° smooth-aa suthuthu!",
            ),
        ],
    ),
    BeatCue(
        index=4,
        slug="cue05_beat3b_tilt",
        start_sec=140.00,
        end_sec=179.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="excited, smooth storytelling tone as skewer tilts across 3D",
                tts_text="இப்போ இந்த skewer stick-அ 3D space-ல எங்க வேணாலும் tilt பண்றோம் பாரு — sideways, diagonal, தலைகீழா — ஒரு jerk கூட இல்ல!",
                screen_text="Karthik: Skewer stick-a 3D space-la enga venaalum tilt pannunga — sideways, diagonal, upside down — zero jerk!",
            ),
            Turn(
                speaker="Arjun",
                style="curious, thoughtful question",
                tts_text="Parent rings இல்லாததால Gimbal Lock வாய்ப்பே இல்ல! சரி... வெறும் axis plus spin angle இருந்தா போதும்னா, Unity ஏன் 4 numbers காட்டுது?",
                screen_text="Arjun: Zero Gimbal Lock! Aana verum axis + angle podhumna, Unity yen 4 numbers kaatuthu?",
            ),
            Turn(
                speaker="Karthik",
                style="warm chuckle transitioning to Beat 4",
                tts_text="<chuckle> சூப்பர் கேள்வி! அந்த 4 numbers ரகசியம் இப்போ open பண்ணலாம்!",
                screen_text="Karthik: Super kelvi! Andha 4 numbers ragasiyam ippo open pannalam!",
            ),
        ],
    ),
    BeatCue(
        index=5,
        slug="cue06_beat4_xyzw",
        start_sec=180.20,
        end_sec=254.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="funny exasperated sigh about 4D textbook math",
                tts_text="<sigh> Quaternion-னா 4D hyper-sphere-னு textbook-ல படிச்சு மண்டை காய்ஞ்சிடுச்சு டா — நிஜமாவே இது அவ்வளவு கஷ்டமா?",
                screen_text="Arjun: Quaternion-na 4D hyper-sphere nu padichu mandai kaanjiduchu da — nijamave avlo kashtamaa?",
            ),
            Turn(
                speaker="Karthik",
                style="warm, encouraging Chennai indie dev explaining x, y, z, w bars",
                tts_text="ஹஹ, சும்மா பயம் காட்டுவாங்க! Purple jet சுத்தும்போது right side 4 live bars-அ பாரு: first மூணு x, y, z வெறும் நம்ம golden skewer எந்த 3D direction-ல point பண்ணுதுன்னு காட்டுது! நாலாவது w தான் Twist Dial — cos of theta by 2!",
                screen_text="Karthik: Summa bayam kaattuvaanga! (x,y,z) = skewer direction; w = cos(theta/2) = Twist Dial! 4 live bars slide aaguthu paaru!",
            ),
            Turn(
                speaker="Arjun",
                style="excited discovery noticing w hitting +1, 0, -1",
                tts_text="<short pause> ஹே, அந்த amber w bar-அ பாரு: 0 degrees-ல plus 1, 180-ல exact 0, 360-ல minus 1 ஆகுது!",
                screen_text="Arjun: Hey, amber w bar paaru: 0°-la +1, 180°-la 0, 360°-la -1 aaguthu!",
            ),
            Turn(
                speaker="Karthik",
                style="satisfied explanation setting up Beat 5",
                tts_text="Double-cover magic! Plus q-வும் minus q-வும் ஒரே 3D orientation தான் — இது அடுத்த camera bug-அ எப்படி save பண்ணுதுன்னு பாரு!",
                screen_text="Karthik: Double-cover magic (+q & -q = same pose)! Idhu camera bug-a eppadi save pannuthu paaru!",
            ),
        ],
    ),
    BeatCue(
        index=6,
        slug="cue07_beat5a_wobble",
        start_sec=255.20,
        end_sec=299.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="groaning at dizzy camera spinning bug in games",
                tts_text="<groan> இன்னொரு எரிச்சல் bug டா! Enemy பக்கத்துலயே 50 degrees-ல இருக்கான் — camera லேசா திருப்பினா screen 310 degrees தலைகீழா சுத்துது!",
                screen_text="Arjun: Enemy pakkathulaye 50°-la irukkaan — camera thirupina screen 310° thalaikeezhaa suthuthu!",
            ),
            Turn(
                speaker="Karthik",
                style="explaining the -155 to +155 wrap bug clearly",
                tts_text="Red trail பாரு Arjun! Target minus 155-ல இருந்து plus 155 வரைக்கும் Euler Lerp count பண்ணும்போது, short 50 degree gap போகாம, zero வழியா 310 degrees பெரிய loop அடிக்குது!",
                screen_text="Karthik: Target -155° to +155° Euler Lerp count pannumbodhu 50° gap pogaama zero vazhiyaa 310° loop adikkuthu!",
            ),
        ],
    ),
    BeatCue(
        index=7,
        slug="cue08_beat5b_slerp",
        start_sec=300.20,
        end_sec=344.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="triumphant, crisp fix tone as emerald Slerp arc activates",
                tts_text="இப்போ ஒரே line: Euler Lerp தூக்கிட்டு Quaternion Slerp போடு! Screen green ஆகி, clean-ஆ 50 degrees shortest arc-ல glide ஆகுது பாரு!",
                screen_text="Karthik: Quaternion.Slerp podu! Screen green aagi clean-aa 50° shortest arc-la glide aaguthu paaru!",
            ),
            Turn(
                speaker="Arjun",
                style="mind-blown realization connecting back to Episode 1 Dot Product",
                tts_text="டேய் wait! Slerp எப்படி short வழி எடுக்குது... நம்ம Episode 1 Dot Product check பண்ணுதா?!",
                screen_text="Arjun: Dei wait! Slerp eppadi short path edukuthu... Episode 1 Dot Product check pannuthaa?!",
            ),
            Turn(
                speaker="Karthik",
                style="proud, hyped smile",
                tts_text="Bingo! Dot negative இருந்தா sign flip பண்ணி எப்பவுமே shortest path எடுக்கும்!",
                screen_text="Karthik: Bingo! Dot negative irundha sign flip panni eppovume shortest path edukkum!",
            ),
        ],
    ),
    BeatCue(
        index=8,
        slug="cue09_beat6_rules",
        start_sec=345.20,
        end_sec=389.20,
        turns=[
            Turn(
                speaker="Karthik",
                style="confident summary delivering the 3 Golden Unity Rules",
                tts_text="So 3 Golden Rules: code-ல rotations-அ Quaternions-ஆவே store & multiply பண்ணுங்க, AngleAxis-la spin பண்ணுங்க, Slerp-ல blend பண்ணுங்க — Inspector-ல மட்டும் தான் X-Y-Z!",
                screen_text="Karthik: 3 Golden Rules: Code-la Quaternions store/multiply, AngleAxis spin, Slerp blend; XYZ in Inspector only!",
            ),
            Turn(
                speaker="Arjun",
                style="curious, pointing at the Episode 3 30fps vs 144fps teaser bars",
                tts_text="<short pause> ஹே screen-la paaru: 30 FPS-ல slow-ஆவும் 144 FPS-ல fast-aavum ஒரே code ஓடுதே, இதென்ன புது bug?",
                screen_text="Arjun: Hey screen-la paaru: 30 FPS-la slow-aavum 144 FPS-la fast-aavum ore code oduthe, idhenna pudhu bug?",
            ),
            Turn(
                speaker="Karthik",
                style="warm, energetic outro CTA",
                tts_text="அதான் Episode 3 secret! Subscribe பண்ணி ready-aa irunga — next video-ல solve pannalam!",
                screen_text="Karthik: Adhaan Episode 3 secret! Subscribe panni ready-aa irunga — next video-la solve pannalam!",
            ),
        ],
    ),
]


if __name__ == "__main__":
    run_2speaker_dub_pipeline(
        cues=CUES,
        default_video="Ep02_Quaternions_VisualStoryboard_1080p.mp4",
        default_out="Ep02_Quaternions_ArjunKarthik_1080p.mp4",
        default_clip_dir="ep02_main_2speaker_clips",
        default_srt_out="Ep02_Quaternions_ArjunKarthik_Subtitles.srt",
        description="Dub Episode 2 (06:30 Quaternions) with 2-Speaker Tanglish voices.",
    )
