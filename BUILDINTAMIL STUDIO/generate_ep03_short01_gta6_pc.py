"""Build Ep.3 Short #1 (9:16 1080x1920): GTA 6 PC Link Vandhurucha?! Fake EXEs & How PC Ports Work.

Situation-First 2-Speaker Tanglish Short featuring Arjun (Gamer) & Karthik (Dev).
"""

from __future__ import annotations

import math
from PIL import Image, ImageDraw

from ep03_studio_common import (
    AMBER,
    BORDER,
    CORAL,
    CYAN,
    EMERALD,
    H,
    TEXT_FG,
    TEXT_MUTED,
    VIOLET,
    W,
    Fonts,
    SceneSpec,
    Turn,
    clamp,
    draw_short_chrome,
    lerp,
    run_short_pipeline,
    s,
    srect,
)

SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_fake_pc_trap",
        tab_label="1. ALERT",
        hook_l1="GTA 6 PC REPACK",
        hook_l2="FREE DOWNLOAD?!",
        hook_l2_col=CORAL,
        fallback_dur=11.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="hyped, excited Chennai gamer about to click a shady link",
                tts_text="<groan> டேய் Karthik! Website-ல GTA 6 PC free repack 180GB link கிடைச்சிருக்கு — download போடவா?!",
                screen_text="Arjun: Dei Karthik! GTA 6 PC free 180GB link kedaichirukku — download podava?!",
            ),
            Turn(
                speaker="Karthik",
                style="urgent, protective Chennai indie dev stopping him immediately",
                tts_text="டேய் stop! November 19 console-ல மட்டும் தான் launch ஆச்சு! Official PC build இன்னும் வரவே இல்ல — அந்த exe 100 percent virus!",
                screen_text="Karthik: Dei stop!! Nov 19 PS5/Xbox-la thaan launch aachu! Official PC exe innum varave illa — adhu virus!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_shader_stutter",
        tab_label="2. PORT",
        hook_l1="WHY PC PORTS",
        hook_l2="TAKE MONTHS?!",
        hook_l2_col=AMBER,
        fallback_dur=12.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="confused Chennai gamer asking why developers can't just click Export",
                tts_text="PS5-லயும் Xbox-லயும் game சூப்பரா ஓடுதே — ஏன் ஒரு Export click பண்ணி PC-க்கு கொடுக்க மாட்டேங்குறாங்க?!",
                screen_text="Arjun: PS5-layum Xbox-layum game super-aa oduthe — yen oru Export click panni PC-ku thara maatenguraanga?!",
            ),
            Turn(
                speaker="Karthik",
                style="clear, energetic Chennai dev explaining DX12 shaders vs PS5",
                tts_text="PS5-ல ஒரே GPU chip, so pre-baked shaders! PC-ல ஆயிரக்கணக்கான Nvidia AMD drivers-க்கு memory split-உம் DX12 shaders-உம் rewrite பண்ணலனா game stutter ஆகி crash ஆகும்!",
                screen_text="Karthik: PS5 ore chip! PC-la RAM/VRAM split & 1000+ GPU DX12 shaders rebuild pannalena game stutter & crash aagum!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_pc_roadmap",
        tab_label="3. WAIT",
        hook_l1="GTA 6 ON PC",
        hook_l2="Q1 2027 REPORT!",
        hook_l2_col=EMERALD,
        fallback_dur=11.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="impressed realization understanding RAGE engine PC work",
                tts_text="ஓ! அதான் Unified RAM, DirectStorage, Ray Tracing எல்லாம் tune பண்ணி விடுறாங்களா — எப்போ வரும்?",
                screen_text="Arjun: Ohh! Adhaan RAM split, DirectStorage, Ray Tracing ellam tune panni viduraangala — eppo varum?",
            ),
            Turn(
                speaker="Karthik",
                style="friendly advisor wrapping up with CTA",
                tts_text="Industry rumors Q1 2027 சொல்றாங்க! Fake crack எதுவும் நம்பாத — full porting engine secret Ep 3-ல பாரு!",
                screen_text="Karthik: Reports Q1 2027 solranga! Stay safe — full RAGE PC porting breakdown watch Ep.3!",
            ),
        ],
    ),
]


def render_frame(base: Image.Image, fonts: Fonts, t: float, timelines: list[tuple[float, float, SceneSpec]]) -> Image.Image:
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    cur_t0, cur_t1, scene = timelines[-1]
    for t0, t1, sc in timelines:
        if t0 <= t < t1:
            cur_t0, cur_t1, scene = t0, t1, sc
            break
    dur = max(0.5, cur_t1 - cur_t0)
    lt = clamp(t - cur_t0, 0.0, dur)
    u = lt / dur

    if scene.index == 0:
        pulse = 0.5 + 0.5 * math.sin(t * 7.0)
        d.rounded_rectangle(srect((100, 485, 980, 740)), radius=s(16), fill=(46, 18, 30), outline=CORAL, width=s(3.0))
        d.text((s(136), s(515)), "FAKE DOWNLOAD DETECTED", font=fonts.get("monob", 24), fill=AMBER)
        d.text((s(136), s(562)), "GTA6_PC_Setup_180GB.exe", font=fonts.get("monob", 38), fill=TEXT_FG)
        d.rounded_rectangle(srect((136, 636, 944, 706)), radius=s(10), fill=(int(180 + 50 * pulse), 42, 62), outline=TEXT_FG, width=s(2.0))
        d.text((s(235), s(653)), "NO OFFICIAL PC EXE — 100% MALWARE!", font=fonts.get("bold", 26), fill=TEXT_FG)

        d.rounded_rectangle(srect((100, 790, 520, 1020)), radius=s(14), fill=(16, 38, 42), outline=EMERALD, width=s(2.0))
        d.text((s(130), s(820)), "CONSOLE LAUNCHED", font=fonts.get("monob", 20), fill=EMERALD)
        d.text((s(130), s(864)), "NOV 19, 2026", font=fonts.get("black", 40), fill=TEXT_FG)
        d.text((s(130), s(930)), "PS5 & Xbox Series X|S", font=fonts.get("bold", 24), fill=EMERALD)

        d.rounded_rectangle(srect((560, 790, 980, 1020)), radius=s(14), fill=(36, 20, 32), outline=CORAL, width=s(2.0))
        d.text((s(590), s(820)), "OFFICIAL PC BUILD", font=fonts.get("monob", 20), fill=CORAL)
        d.text((s(590), s(864)), "NOT OUT YET", font=fonts.get("black", 40), fill=CORAL)
        d.text((s(590), s(930)), "Take-Two takedowns active", font=fonts.get("bold", 22), fill=TEXT_MUTED)

        badge_txt, badge_col = "MALWARE ALERT", CORAL
        stat_l = ("CONSOLE", "NOV 19", EMERALD)
        stat_r = ("PC STATUS", "TBA / FAKE", CORAL)

    elif scene.index == 1:
        # PS5 vs PC shader/memory wall
        d.rounded_rectangle(srect((100, 480, 980, 680)), radius=s(14), fill=(16, 38, 42), outline=EMERALD, width=s(2.0))
        d.text((s(130), s(506)), "PS5 / XBOX: 1 FIXED HARDWARE", font=fonts.get("bold", 24), fill=EMERALD)
        d.text((s(130), s(548)), "• 1 Shared Unified GDDR6 Pool", font=fonts.get("reg", 24), fill=TEXT_FG)
        d.text((s(130), s(592)), "• Pre-Baked RDNA 2 Shaders (0ms Stutter)", font=fonts.get("reg", 24), fill=CYAN)

        d.rounded_rectangle(srect((100, 720, 980, 1060)), radius=s(14), fill=(38, 22, 36), outline=AMBER, width=s(2.0))
        d.text((s(130), s(746)), "PC: 1,000+ GPU & RAM COMBOS", font=fonts.get("bold", 24), fill=AMBER)
        d.text((s(130), s(790)), "• Split System RAM <-> 8-24GB VRAM", font=fonts.get("reg", 23), fill=CORAL)
        d.text((s(130), s(832)), "• Async DX12 PSO Shader Caching", font=fonts.get("reg", 23), fill=AMBER)

        # Animated stutter wave
        gx1, gx2, gy0 = 136, 944, 1004
        d.line((s(gx1), s(gy0), s(gx2), s(gy0)), fill=BORDER, width=s(2.0))
        pts = []
        for i in range(40):
            fx = gx1 + (i / 39.0) * (gx2 - gx1)
            spk = 84.0 if ((i + int(t * 16)) % 14 == 5) else 0.0
            fy = gy0 - 14.0 - spk - 4.0 * math.sin(i + t * 6.0)
            pts.append((fx, clamp(fy, 904.0, gy0 - 4.0)))
        for i in range(len(pts) - 1):
            d.line((s(pts[i][0]), s(pts[i][1]), s(pts[i + 1][0]), s(pts[i + 1][1])), fill=CORAL, width=s(4.0))
        d.text((s(640), s(870)), "85ms PSO SPIKE!", font=fonts.get("monob", 22), fill=CORAL)

        badge_txt, badge_col = "WHY IT WAITS", AMBER
        stat_l = ("CONSOLE", "1 CHIP", EMERALD)
        stat_r = ("PC PORT", "DX12+VRAM", AMBER)

    else:
        d.rounded_rectangle(srect((100, 480, 980, 660)), radius=s(16), fill=(18, 34, 48), outline=EMERALD, width=s(2.5))
        d.text((s(138), s(508)), "EXPECTED PC LAUNCH WINDOW", font=fonts.get("monob", 22), fill=CYAN)
        d.text((s(138), s(550)), "Q1 2027 (GAMESBEAT REPORT)", font=fonts.get("black", 42), fill=AMBER)
        d.text((s(138), s(608)), "Rockstar Official PC Date: Not Announced Yet", font=fonts.get("reg", 22), fill=TEXT_MUTED)

        checklist = [
            ("1. MEMORY & VRAM REBUILD", "Splits 200GB+ assets safely per GPU", CYAN),
            ("2. DIRECTSTORAGE NVMe", "Replaces PS5 hardware decompression", AMBER),
            ("3. DXR + DLSS + 21:9", "Ultrawide scaling & unlocked FPS physics", EMERALD),
        ]
        for ci, (ct, cs, ccol) in enumerate(checklist):
            cy0 = 698 + ci * 120
            d.rounded_rectangle(srect((100, cy0, 980, cy0 + 98)), radius=s(12), fill=(16, 26, 44), outline=ccol, width=s(1.8))
            d.text((s(134), s(cy0 + 14)), ct, font=fonts.get("bold", 25), fill=ccol)
            d.text((s(134), s(cy0 + 52)), cs, font=fonts.get("reg", 22), fill=TEXT_FG)

        badge_txt, badge_col = "WATCH EP.3!", EMERALD
        stat_l = ("TARGET", "Q1 2027", AMBER)
        stat_r = ("PREP SPECS", "NVMe+DX12", EMERALD)

    draw_short_chrome(d, fonts, t, cur_t0, cur_t1, scene, SCENES, timelines, badge_txt, badge_col, stat_l, stat_r)
    return img.resize((W, H), Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_short_pipeline(
        scenes=SCENES,
        render_frame_fn=render_frame,
        preview_specs=[
            ("ep03_s1_1_fake.png", 5.5),
            ("ep03_s1_2_shaders.png", 17.0),
            ("ep03_s1_3_roadmap.png", 28.5),
        ],
        default_out="Ep03_Short01_GTA6PC_Tanglish_1080x1920.mp4",
        default_clip_dir="ep03_short01_clips",
        srt_filename="Ep03_Short01_GTA6PC_Captions.srt",
        description="Generate Episode 3 Short #1 (GTA 6 PC Porting & Fake Links) in Situation-First Tanglish.",
    )
