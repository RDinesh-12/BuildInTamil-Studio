"""Build Breaking News 9:16 Short: GTA 6 Overheating PS5 + Teen PC Port Ban + Patch 1.003."""

from __future__ import annotations

import math
import os
import sys

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from studio_common import (
    AMBER,
    BORDER,
    CORAL,
    CYAN,
    EMERALD,
    SHORT_AA as AA,
    SHORT_H as H,
    SHORT_W as W,
    TEXT_FG,
    TEXT_MUTED,
    VIOLET,
    Fonts,
    SceneSpec,
    Turn,
    clamp,
    draw_progress_bar,
    draw_short_chrome,
    run_short_pipeline,
    scale_rect as sr,
    scale_val as sv,
)

SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_console_doomsday",
        tab_label="1. MELTDOWN",
        hook_l1="GTA 6 MELTS PS5?!",
        hook_l2="REPAIRS CLOSED!",
        hook_l2_col=CORAL,
        fallback_dur=13.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="shocked, loud Chennai gamer panicking over overheating consoles",
                tts_text="<gasp> மச்சான்! GTA 6 விளையாடுனா PS5-உம் Xbox-உம் வெடிக்குதாம் — repair shops எல்லாம் 2027 வரை closed-ஆ?!",
                screen_text="Arjun: Machan! GTA 6 aaduna PS5 & Xbox overheat aaguthaam — repair shops 2027 vara closed-aa?!",
            ),
            Turn(
                speaker="Karthik",
                style="calm dev explaining Modibox surge and 270W liquid metal failure",
                tts_text="டேய் உண்மைதான்! Modibox repair center overbooked! GTA 6 270 watts load போடும்போது old PS5 liquid metal ஒதுங்கி hotspot 105 degree தாண்டி shutdown ஆகுது!",
                screen_text="Karthik: Unmaithaan! Modibox full! 270W+ load-la aging PS5 liquid metal shift aagi 105C trip aaguthu!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_teen_port_dmca",
        tab_label="2. TEEN PORT",
        hook_l1="15YO PC PORT",
        hook_l2="NUKED BY TAKE-TWO!",
        hook_l2_col=AMBER,
        fallback_dur=13.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="amazed gamer asking about the viral Project Leonida kid",
                tts_text="சரி Discord-ல 15 வயசு பையன் ஒருத்தன் leaked Xbox build வச்சு GTA 6 PC port பண்ணானே — அது என்னாச்சு?",
                screen_text="Arjun: Discord-la oru 15yo paiyan Project Leonida GTA 6 PC port pannaaney — ennaachu?",
            ),
            Turn(
                speaker="Karthik",
                style="explaining DMCA purge and clone malware warning",
                tts_text="Take-Two DMCA போட்டு GitHub 3,000 forks-உம் 180K Discord server-உம் delete பண்ணிட்டாங்க! ஆனா அவன் Linux-ல dead இல்லன்னு போஸ்ட் போட்டுருக்கான்!",
                screen_text="Karthik: Take-Two DMCA-la 3,000+ GitHub forks & 180K Discord nuked! Ippo Linux update twist solraan!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_patch_save_tips",
        tab_label="3. PATCH 1003",
        hook_l1="PATCH 1.003 OUT!",
        hook_l2="PROTECT CONSOLE!",
        hook_l2_col=EMERALD,
        fallback_dur=13.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="eager asking about new update and how to avoid console heat",
                tts_text="அப்புறம் 1.003 update-ல அந்த Xbox 120Hz Quick Resume FPS glitch fix ஆயிடுச்சா டா?",
                screen_text="Arjun: 1.003 update-la Xbox 120Hz Quick Resume FPS exploit fix aayiduchaa da?",
            ),
            Turn(
                speaker="Karthik",
                style="crisp wrap up with 3 gamer survival rules",
                tts_text="ஆமா 100 plus fixes வந்தாச்சு! Fans dust clean பண்ணி 15cm space விடுங்க — full hardware secret நம்ம channel video-ல பாருங்க!",
                screen_text="Karthik: Aamaa 100+ fixes out! Keep 15cm airflow & watch full thermal breakdown on our channel!",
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

    if scene.index == 0:
        pulse = 0.5 + 0.5 * math.sin(t * 7.0)
        d.rounded_rectangle(sr((96, 480, 984, 742), AA), radius=sv(16, AA), fill=(46, 18, 28), outline=CORAL, width=sv(3.0, AA))
        d.text((sv(132, AA), sv(512, AA)), "MODIBOX REPAIR BACKLOG", font=fonts.get("monob", 22), fill=AMBER)
        d.text((sv(132, AA), sv(554, AA)), "PS5 & XBOX OVERHEAT", font=fonts.get("black", 42), fill=TEXT_FG)
        draw_progress_bar(d, 132, 628, 816, 26, 0.94, (24, 14, 24), CORAL, aa=AA)
        d.text((sv(132, AA), sv(674, AA)), "Bookings closed till 2027 • 270W+ GTA 6 load!", font=fonts.get("bold", 23), fill=AMBER)

        d.rounded_rectangle(sr((96, 782, 522, 1044), AA), radius=sv(14, AA), fill=(36, 18, 30), outline=AMBER, width=sv(2.0, AA))
        d.text((sv(126, AA), sv(812, AA)), "PS5 LIQUID METAL", font=fonts.get("monob", 20), fill=AMBER)
        d.text((sv(126, AA), sv(856, AA)), f"105C+ HOTSPOT", font=fonts.get("black", 38), fill=(int(200 + 55 * pulse), 70, 75))
        d.text((sv(126, AA), sv(922, AA)), "Dry spot -> mid-game", font=fonts.get("bold", 22), fill=TEXT_FG)
        d.text((sv(126, AA), sv(958, AA)), "instant shutdowns!", font=fonts.get("bold", 22), fill=CORAL)

        d.rounded_rectangle(sr((558, 782, 984, 1044), AA), radius=sv(14, AA), fill=(18, 28, 48), outline=CYAN, width=sv(2.0, AA))
        d.text((sv(588, AA), sv(812, AA)), "XBOX SERIES X|S", font=fonts.get("monob", 20), fill=CYAN)
        d.text((sv(588, AA), sv(856, AA)), "PSU & BOOT SURGE", font=fonts.get("black", 34), fill=AMBER)
        d.text((sv(588, AA), sv(922, AA)), "Long Leonida play", font=fonts.get("bold", 22), fill=TEXT_FG)
        d.text((sv(588, AA), sv(958, AA)), "exposes clogged vents!", font=fonts.get("bold", 22), fill=TEXT_MUTED)

        badge_txt, badge_col = "THERMAL CRISIS", CORAL
        stat_l, stat_r = ("PEAK POWER", "270W+", CORAL), ("BACKLOG", "2027+", AMBER)

    elif scene.index == 1:
        d.rounded_rectangle(sr((96, 480, 984, 710), AA), radius=sv(16, AA), fill=(26, 20, 44), outline=AMBER, width=sv(2.6, AA))
        d.text((sv(132, AA), sv(512, AA)), "PROJECT LEONIDA (AGE 15 DEV)", font=fonts.get("monob", 22), fill=AMBER)
        d.text((sv(132, AA), sv(554, AA)), "NOTREXED PC PORT", font=fonts.get("black", 42), fill=TEXT_FG)
        d.text((sv(132, AA), sv(626, AA)), "Static recompile of leaked Xbox build!", font=fonts.get("bold", 24), fill=CYAN)

        rows = [
            ("GITHUB: 3,000+ FORKS WIPED", "Take-Two DMCA strike cleared repos!", CORAL),
            ("DISCORD: 180,000 MEMBERS GONE", "Server nuked over weekend takedown", AMBER),
            ("TWIST: 'LEONIDA NOT DEAD'", "Dev hints native Linux experiment!", VIOLET),
        ]
        for ri, (rt, rs, rcol) in enumerate(rows):
            ry = 736 + ri * 116
            d.rounded_rectangle(sr((96, ry, 984, ry + 96), AA), radius=sv(12, AA), fill=(16, 24, 42), outline=rcol, width=sv(2.0, AA))
            d.text((sv(130, AA), sv(ry + 14, AA)), rt, font=fonts.get("bold", 24), fill=rcol)
            d.text((sv(130, AA), sv(ry + 50, AA)), rs, font=fonts.get("reg", 21), fill=TEXT_FG)

        badge_txt, badge_col = "DMCA STRIKE", AMBER
        stat_l, stat_r = ("FORKS HIT", "3,000+", CORAL), ("DISCORD", "180K X", AMBER)

    else:
        d.rounded_rectangle(sr((96, 480, 984, 720), AA), radius=sv(16, AA), fill=(16, 40, 38), outline=EMERALD, width=sv(2.6, AA))
        d.text((sv(132, AA), sv(512, AA)), "TITLE UPDATE 1.003.000", font=fonts.get("monob", 22), fill=EMERALD)
        d.text((sv(132, AA), sv(554, AA)), "100+ FIXES LIVE NOW!", font=fonts.get("black", 40), fill=TEXT_FG)
        d.text((sv(132, AA), sv(626, AA)), "Killed Xbox 120Hz Quick Resume FPS glitch!", font=fonts.get("bold", 24), fill=AMBER)

        tips = [
            ("1. 15CM REAR AIRFLOW", "Never trap PS5/Xbox inside tight cabinets!", CYAN),
            ("2. INSTALL PATCH 1.003", "Fixes Catering Truck, Ch.3 & storms bugs", EMERALD),
            ("3. SKIP FAKE 'LEONIDA' ZIPS", "Avoid copycat malware links!", CORAL),
        ]
        for ti, (tt, ts, tcol) in enumerate(tips):
            ty = 744 + ti * 112
            d.rounded_rectangle(sr((96, ty, 984, ty + 94), AA), radius=sv(12, AA), fill=(16, 26, 44), outline=tcol, width=sv(1.8, AA))
            d.text((sv(130, AA), sv(ty + 14, AA)), tt, font=fonts.get("bold", 24), fill=tcol)
            d.text((sv(130, AA), sv(ty + 48, AA)), ts, font=fonts.get("reg", 21), fill=TEXT_FG)

        badge_txt, badge_col = "PATCH LIVE", EMERALD
        stat_l, stat_r = ("UPDATE", "1.003", EMERALD), ("SIZE", "1-2.3GB", CYAN)

    draw_short_chrome(d, fonts, t, cur_t0, cur_t1, scene, SCENES, timelines, badge_txt, badge_col, stat_l, stat_r)
    return img.resize((W, H), Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_short_pipeline(
        scenes=SCENES,
        render_frame_fn=render_frame,
        preview_specs=[
            ("ep3b_s_1_meltdown.png", 5.5),
            ("ep3b_s_2_teenport.png", 18.0),
            ("ep3b_s_3_patch.png", 32.0),
        ],
        default_out="Ep03B_GTA6_Thermal_Short_1080x1920.mp4",
        default_clip_dir="short_clips",
        srt_filename="Ep03B_GTA6_Thermal_Short_Captions.srt",
        batch_prefix="ep03b_short",
        description="Build GTA 6 Thermal + Teen Port + Patch 1.003 Tanglish Short (1 API call).",
        cta_text="FULL HARDWARE & PATCH BREAKDOWN VIDEO ON CHANNEL ↓",
    )
