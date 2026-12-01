"""Dub Episode 1 (06:45 Dot Product Visual Storyboard) with Arjun & Karthik Multi-Speaker Tanglish TTS.

Reuses Arjun & Karthik custom Chennai voices from short01_clips/voices.json and
fits the entire 6:45 2-speaker episode into 10 Free-Tier-safe calls.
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
                style="exasperated, lively Chennai gamer groaning about sneaking behind a guard",
                tts_text="<groan> டேய் Karthik! Stealth game-ல guard பின்னாடி போனாலும், circle alarm எப்பவுமே என்னை catch பண்ணுதே?!",
                screen_text="Arjun: Dei Karthik! Stealth game-la guard pinnaadi ponalum, circle alarm eppovume enna catch pannuthe?!",
            ),
            Turn(
                speaker="Karthik",
                style="amused, confident Chennai indie game dev smiling casually",
                tts_text="<chuckle> Beginner distance circle bug டா! Dot Product cone on பண்ணு — பின்னாடி safe, முன்னாடி வந்தா மட்டும் SPOTTED! Games-ல 90 percent இதுதான் hero!",
                screen_text="Karthik: Beginner distance circle bug da! Dot Product cone on pannu — pinnaadi safe, munnaadi SPOTTED!",
            ),
        ],
    ),
    BeatCue(
        index=1,
        slug="cue02_beat2a_score",
        start_sec=30.20,
        end_sec=57.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="skeptical, squinting at math terms",
                tts_text="Dot Product-னா scary textbook algebra தானே? எதுக்கு இதெல்லாம் game-ல போடுறீங்க?",
                screen_text="Arjun: Dot Product-na scary textbook algebra thaane? Edhukku game-la podureenga?",
            ),
            Turn(
                speaker="Karthik",
                style="warm, clear Chennai developer pointing at the two arrows on screen",
                tts_text="Maths மறந்துடு! Screen-ல Cyan arrow A, Yellow arrow B மட்டும் பாரு: 90 degrees-ல overlap இல்லாததால alignment score exact 0 காட்டுது!",
                screen_text="Karthik: Maths marandhudu! Cyan A & Yellow B paarunga: 90°-la overlap illa, alignment score = 0!",
            ),
        ],
    ),
    BeatCue(
        index=2,
        slug="cue03_beat2b_opposite",
        start_sec=58.00,
        end_sec=104.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="guiding viewer as Yellow arrow swings to 180 degrees and back around",
                tts_text="இப்போ Yellow B அப்படியே 180 degrees opposite-க்கு திருப்பு — score minus 1 தொட்டுடுச்சு! திருப்பி 270 தாண்டி same direction வந்ததும் plus 1!",
                screen_text="Karthik: Yellow B 180° opposite pona score -1! Thirumbi 270° thaandi same direction vandha +1!",
            ),
            Turn(
                speaker="Arjun",
                style="excited realization lighting up",
                tts_text="ஓஹோ! அப்போ plus 1-னா same direction, 0-னா 90 degrees, minus 1-னா opposite-ஆ? Alignment meter மாதிரியா?",
                screen_text="Arjun: Oho! +1 same direction, 0 at 90°, -1 opposite — alignment meter maariya?!",
            ),
            Turn(
                speaker="Karthik",
                style="proud, clear confirmation",
                tts_text="Exact-ஆ! இதுதான் Dot Product-ஓட entire intuition!",
                screen_text="Karthik: Exact-aa! Idhudhaan Dot Product intuition!",
            ),
        ],
    ),
    BeatCue(
        index=3,
        slug="cue04_beat3a_shadow",
        start_sec=105.20,
        end_sec=144.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="curious gamer leaning in",
                tts_text="ஆனா ஏன் இது plus 1-ல இருந்து minus 1 வரை அழகா மாறுது?",
                screen_text="Arjun: Aana yen idhu +1 lerndhu -1 vara azhagaa maaruthu?",
            ),
            Turn(
                speaker="Karthik",
                style="vivid storyteller explaining the overhead flashlight visual",
                tts_text="மேல இருந்து bright flashlight Cyan A மேல அடிக்குதுன்னு imagine பண்ணு! Yellow B சாயும்போது அதோட glowing shadow A மேல விழுகும் — 90-ல shadow 0, பின்னாடி போனா negative shadow!",
                screen_text="Karthik: Mela bright flashlight Cyan A mela adikkuthu! Yellow B shadow +1 to 0 (at 90°), pinnaadi negative!",
            ),
        ],
    ),
    BeatCue(
        index=4,
        slug="cue05_beat3b_norm",
        start_sec=145.00,
        end_sec=179.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="alarmed reaction seeing the vector stretch past +1",
                tts_text="<short pause> ஹே alert! Vector B-ய 1.65x நீளமாக்கினா shadow plus 1-அ தாண்டி guard system break ஆகுதே!",
                screen_text="Arjun: Hey alert! Vector B 1.65x aana shadow +1 thaandi guard logic break aaguthe!",
            ),
            Turn(
                speaker="Karthik",
                style="confident developer showing .normalized fix",
                tts_text="Classic beginner trap! அதான் vector length எப்பவுமே 1 இருக்க dot normalized போடணும் — இப்போ பாரு shadow neat-ஆ minus 1 to plus 1 lock ஆயிடுச்சு!",
                screen_text="Karthik: Classic trap! Always call .normalized (length = 1) — shadow -1 to +1 lock aayiduchu!",
            ),
        ],
    ),
    BeatCue(
        index=5,
        slug="cue06_beat4_formula",
        start_sec=180.20,
        end_sec=254.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="thinking about game performance",
                tts_text="Code-ல angle கண்டுபிடிக்க sine cosine function போடணும்னா game slow ஆகாதா டா?",
                screen_text="Arjun: Code-la angle-ku sin() cos() function potta game slow aagaadha da?",
            ),
            Turn(
                speaker="Karthik",
                style="enthusiastic dev revealing the 1-line multiply-and-add secret",
                tts_text="சூப்பர் கேள்வி! Zero sine, zero cosine! Cyan A-வ (0.8, 0.6) grid-ல வச்சு x-அ x கூடவும், y-ய y கூடவும் multiply பண்ணி add பண்ணா போதும்! Bottom bars பாரு!",
                screen_text="Karthik: Zero sin/cos! a.b = ax*bx + ay*by! Bottom cyan & amber bars slide aaguthu paaru!",
            ),
            Turn(
                speaker="Arjun",
                style="amazed watching -0.48 + 0.48 hit zero at 90 degrees",
                tts_text="<short pause> வாவ்! 90 degrees-ல minus 0.48 plus 0.48 cancel ஆகி 0 வருது! வெறும் ரெண்டு multiply, ஒரு add!",
                screen_text="Arjun: Wow! 90°-la -0.48 + 0.48 = 0! Verum 2 multiplies & 1 add!",
            ),
            Turn(
                speaker="Karthik",
                style="smiling",
                tts_text="அதான் GPUs frame-க்கு million தடவை இத ஓட்டுது!",
                screen_text="Karthik: Adhaan GPUs per frame million times idha run pannuthu!",
            ),
        ],
    ),
    BeatCue(
        index=6,
        slug="cue07_beat5a_stealth_sun",
        start_sec=255.20,
        end_sec=324.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="excited, asking for real game genres",
                tts_text="சரி, ஒரே formula 3 game genres-ல எப்படி work ஆகுது?",
                screen_text="Arjun: Seri, ore formula 3 game genres-la eppadi work aaguthu?",
            ),
            Turn(
                speaker="Karthik",
                style="crisp presenter pacing cleanly across Stealth AI and 3D Sunlight Shader",
                tts_text="Genre 1 Stealth AI: Guard forward dot player direction greater than cos FOV by 2 போட்டா instant vision cone! <short pause> Genre 2: 3D Sunlight Shaders! Sphere மேல pixel normal-உம் Sun light-உம் dot எடுக்குது — same side bright, 0 கீழ night shadow!",
                screen_text="Karthik: 1. Stealth AI vision cone! 2. 3D Sunlight Shaders (pixel Normal dot Sun = bright vs shadow)!",
            ),
            Turn(
                speaker="Arjun",
                style="amazed realization",
                tts_text="Stealth-உம் 3D lighting-உம் ஒரே code-ஆ?!",
                screen_text="Arjun: Stealth-um 3D lighting-um ore code-aa?!",
            ),
        ],
    ),
    BeatCue(
        index=7,
        slug="cue08_beat5b_racing",
        start_sec=325.00,
        end_sec=359.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="energetic showcase of Racing Wrong-Way UI",
                tts_text="Genre 3: Racing games! Car forward vector dot track direction check பண்ணு! 90 degrees தாண்டி opposite போனா dot zero-க்கு கீழ போகும் — screen-ல உடனே WRONG WAY blink ஆகும்! நேரா திருப்பினா boost ready!",
                screen_text="Karthik: 3. Racing UI: dot below 0 means WRONG WAY! Turn forward -> boost ready!",
            ),
            Turn(
                speaker="Arjun",
                style="impressed grin",
                tts_text="செம்ம smart டா!",
                screen_text="Arjun: Semma smart da!",
            ),
        ],
    ),
    BeatCue(
        index=8,
        slug="cue09_beat6a_playtest",
        start_sec=360.20,
        end_sec=387.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="tense playful stealth commentary hugging the guard blind spot",
                tts_text="இப்போ guard live sweep பண்றான் பாரு — blind spot-ல பின்னாடியே ஒளிஞ்சு ஓடி... கோல்ட் star தொட்டுட்டோம்!",
                screen_text="Arjun: Guard live sweep panraan paaru — blind spot-la pinnaadi olinju odi... Gold Star thottutom!",
            ),
            Turn(
                speaker="Karthik",
                style="triumphant victory tone",
                tts_text="Mission complete! One line dot product வெச்சு full stealth clear!",
                screen_text="Karthik: Mission complete! 1 line Dot Product vechu full stealth clear!",
            ),
        ],
    ),
    BeatCue(
        index=9,
        slug="cue10_beat6b_outro",
        start_sec=388.00,
        end_sec=404.50,
        turns=[
            Turn(
                speaker="Karthik",
                style="warm, hyped Episode 2 outro teaser",
                tts_text="Next episode-ல wall bounce and smooth player slide இதே Dot Product-ல எப்படி பண்றதுன்னு பாக்கலாம்! BuildInTamil Studio-க்கு subscribe பண்ணுங்க!",
                screen_text="Karthik: Next episode-la wall bounce & smooth slide paakalam! Subscribe to BuildInTamil Studio!",
            ),
        ],
    ),
]


if __name__ == "__main__":
    run_2speaker_dub_pipeline(
        cues=CUES,
        default_video="Ep01_DotProduct_VisualStoryboard_1080p.mp4",
        default_out="Ep01_DotProduct_Tanglish_1080p.mp4",
        default_clip_dir="ep01_ak_clips",
        default_srt_out="Ep01_DotProduct_ArjunKarthik_Subtitles.srt",
        description="Dub Episode 1 (06:45 Dot Product) with 2-Speaker Tanglish voices.",
    )
