"""Dub Episode 4 (Unity Spring Physics: F = -kx - cv) with Arjun & Karthik 1-Call Audio-First Sync."""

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
        slug="cue01_why_juicy",
        start_sec=0.20,
        end_sec=44.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="frustrated Chennai indie dev comparing flat beginner UI to AAA games",
                tts_text="மச்சான்! Celeste, Hollow Knight-ல UI அப்புறம் jump இவ்ளோ bouncy-ஆ feel ஆகுதே — என் Unity game மட்டும் dead brick மாதிரி இருக்கு!",
                screen_text="Arjun: Pro games-la UI & jump ivlo bouncy-aa feel aaguthe — en Unity game mattum stiff-aa irukke!",
            ),
            Turn(
                speaker="Karthik",
                style="pointing to the top red linear lane vs bottom green spring lane",
                tts_text="மேல red box பாரு! Linear Lerp target வந்தவுடனே velocity zero ஆகி நிக்குது! ஆனா கீழ green box பாரு —",
                screen_text="Karthik: Top red linear move dead-aa nikkuthu! Keela green Spring velocity carry panni overshoot aagi settle aaguthu!",
            ),
            Turn(
                speaker="Arjun",
                style="amazed watching the green button pop past 100% and settle naturally",
                tts_text="ஆமா டா — 114 percent overshoot ஆகி smooth-ஆ settle ஆகுது! இதான் real Game Juice-ஆ?",
                screen_text="Arjun: Aamaa da — smooth overshoot panni settle aaguthu! Idhaan real Game Juice-aa?",
            ),
            Turn(
                speaker="Karthik",
                style="teasing Hooke's Law math clearly",
                tts_text="Yes! ஒரே physics equation: F equals minus k x minus c v! இப்போ உள்ள பாக்கலாம்!",
                screen_text="Karthik: Yes! Ore formula: F = -kx - cv! Inside paakalam!",
            ),
        ],
    ),
    BeatCue(
        index=1,
        slug="cue02_hookes_spring",
        start_sec=45.20,
        end_sec=71.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="looking at the live cyan -k*x force arrow pulling the mass cube",
                tts_text="Wait டா — இந்த animated cube மேல ஒரு cyan arrow minus k x இழுக்குதே, அது என்ன force?",
                screen_text="Arjun: Animated cube mela cyan arrow '-k * x' izhukuthe — adhu enna force?",
            ),
            Turn(
                speaker="Karthik",
                style="explaining stiffness k clearly like a rubber band",
                tts_text="அதான் Hooke's Spring Force! Target-ல இருந்து எவ்வளவு தூரம் x தள்ளிப் போகுதோ, அதுக்கு proportional-ஆ cyan arrow இழுக்கும்! Stiffness k அதிகம்னா tight-ஆ வேகமா snap ஆகும்!",
                screen_text="Karthik: Hooke's Law! Target lerndhu x distance adhigamaana cyan arrow k*x tight-aa snap pannum!",
            ),
        ],
    ),
    BeatCue(
        index=2,
        slug="cue03_damper_force",
        start_sec=72.00,
        end_sec=99.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="noticing the amber -c*v arrow pushing back against speed",
                tts_text="சரி அப்போ கீழ opposite-ஆ காட்டுற amber arrow minus c v என்ன பண்ணுது — c இல்லாம விட்டா என்ன ஆகும்?",
                screen_text="Arjun: Keela amber arrow '-c * v' enna pannuthu — c zero vachaa enna aagum?",
            ),
            Turn(
                speaker="Karthik",
                style="explaining shock absorber damping clearly",
                tts_text="c zero-ன்னா infinite-ஆ ஆடிக்கிட்டே இருக்கும், நிக்காது! Car shock absorber oil மாதிரி minus c v velocity-அ oppose பண்ணி smooth-ஆ நிறுத்தும்!",
                screen_text="Karthik: c=0 na nikkama aadikitte irukkum! Car shock absorber maari -c*v speed-a calm panni stop pannum!",
            ),
        ],
    ),
    BeatCue(
        index=3,
        slug="cue04_three_zetas",
        start_sec=100.20,
        end_sec=133.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="comparing red, green, and cyan curves on the waveform plot",
                tts_text="வாவ் graph-ல மூணு lines பாரு டா! Red line bounce ஆகுது, green super crisp-ஆ நிக்குது, cyan ஏன் ரொம்ப மெதுவா வருது?",
                screen_text="Arjun: Graph-la 3 curves paaru! Red bounces, Green stops crisp, Cyan yen romba slow-aa varuthu?",
            ),
            Turn(
                speaker="Karthik",
                style="teaching Underdamped, Critically Damped, and Overdamped ratios",
                tts_text="Same stiffness-ல மூணு Damping Ratio zeta! Red: Underdamped, zeta less than one — bouncy UI அப்புறம் coins! Green: Critical zeta equal one — zero wobble gun recoil! Cyan: Overdamped — heavy door drag!",
                screen_text="Karthik: 3 Zeta Modes! Red zeta under 1: Bouncy UI; Green zeta=1: Gun Recoil; Cyan zeta above 1: Heavy Door!",
            ),
        ],
    ),
    BeatCue(
        index=4,
        slug="cue05_zeta_formula",
        start_sec=134.00,
        end_sec=164.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="practical Unity dev worry about guessing stiffness and damping numbers",
                tts_text="ஆனா ஒவ்வொரு முறையும் k அப்புறம் c guess பண்ணி value போடும்போது game உடையுதே — easy shortcut இல்லையா?",
                screen_text="Arjun: Ovvoru time k & c guess panni tune pannumbodhu broken aaguthe — easy formula illaiyaa?",
            ),
            Turn(
                speaker="Karthik",
                style="pointing to the violet c = 2 * zeta * sqrt(k) card",
                tts_text="Right violet box பாரு: c equals two times zeta times square root of k! நீ வெறும் Stiffness k-உம் Damping zero point three to one மட்டும் slide பண்ணா போதும் — exact math c automatic-ஆ கிடைக்கும்!",
                screen_text="Karthik: Formula: c = 2 * zeta * Sqrt(k)! Just tune Stiffness k & Zeta 0.3..1.0 — zero guesswork!",
            ),
        ],
    ),
    BeatCue(
        index=5,
        slug="cue06_unity_code",
        start_sec=165.20,
        end_sec=199.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="reading the 10-line C# SpringFloat code on the left panel",
                tts_text="இவ்வளவுதான் C sharp code-ஆ டா?! Left side வெறும் ten lines-ல Step function எழுதியிருக்கே!",
                screen_text="Arjun: Ivvlo thaan Unity C# code-aa da?! Verum 10 lines Step(target, dt) function!",
            ),
            Turn(
                speaker="Karthik",
                style="explaining each line of SpringFloat.Step",
                tts_text="Yes! Step inside-ல first c calculate பண்ணி, a equals minus k into x minus target minus c v போட்டு, v அப்புறம் x-அ update பண்றோம்! Float, Vector3, Color எல்லாத்துக்கும் இதே logic!",
                screen_text="Karthik: Step(target, dt): compute c, calc acceleration a, then update v and x — works on Vector3 & UI!",
            ),
        ],
    ),
    BeatCue(
        index=6,
        slug="cue07_euler_bug",
        start_sec=200.00,
        end_sec=234.50,
        turns=[
            Turn(
                speaker="Arjun",
                style="alarmed spotting the red spiking line on the right 30 FPS chart",
                tts_text="ஆனா right chart-ல red graph ஏன் infinity-க்கு explode ஆகுது — v அப்புறம் x order மாத்தினா break ஆகுமா?!",
                screen_text="Arjun: Right 30 FPS chart-la red line yen explode aaguthu — v & x order maathuna break aagumaa?!",
            ),
            Turn(
                speaker="Karthik",
                style="teaching Semi-Implicit Euler + 4ms substepping cleanly",
                tts_text="Crucial secret! Position x-அ முதல்ல update பண்ணா Explicit Euler energy add பண்ணி 30 FPS-ல explode ஆகும்! Always velocity v FIRST அப்புறம் x, கூட 4 millisecond substep loop போட்டா 100 percent rock solid!",
                screen_text="Karthik: Critical Fix: Update velocity v FIRST (Semi-Implicit Euler) + 4ms substep — never explodes at 30 FPS!",
            ),
        ],
    ),
    BeatCue(
        index=7,
        slug="cue08_pro_uses_outro",
        start_sec=235.20,
        end_sec=269.20,
        turns=[
            Turn(
                speaker="Arjun",
                style="inspired seeing all 4 live bars bouncing in the final beat",
                tts_text="செம டா! Jump land squash, FPS recoil, Menu card popup, HP ghost trail — ஒரே 10-line script-லயா?!",
                screen_text="Arjun: Sema da! Jump squash, FPS recoil, UI popup, HP trail — ore 10-line script-la ya?!",
            ),
            Turn(
                speaker="Karthik",
                style="warm signoff plugging SpringJuicer.cs and Ep.5 Spatial Hash teaser",
                tts_text="Yes! SpringJuicer C sharp file project-ல வச்சிருக்கேன் — copy பண்ணி try பண்ணுங்க! Next episode: 500 enemies lag fix Spatial Hash Grid math — BuildInTamil Studio subscribe பண்ணுங்க!",
                screen_text="Karthik: Copy SpringJuicer.cs! Next Ep: 500 Enemies O(1) Spatial Grid — Subscribe BuildInTamil Studio!",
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
        default_video="Ep04_SpringPhysics_VisualStoryboard_1080p.mp4",
        default_out="Ep04_SpringPhysics_ArjunKarthik_1080p.mp4",
        default_clip_dir="main_clips",
        default_srt_out="Ep04_SpringPhysics_Subtitles.srt",
        batch_prefix="ep04_main",
        description="Dub Episode 4 (Unity Spring Physics F = -kx - cv) with 1-call Audio-First Sync.",
        beat_groups=BEAT_GROUPS,
        default_video_script=os.path.join(os.path.dirname(os.path.abspath(__file__)), "generate_spring_video.py"),
    )
