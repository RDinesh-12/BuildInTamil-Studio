"""Build Ep.4 9:16 Short: Spring Physics (F = -kx - cv) — Why Pro Games Feel 'Juicy' & Bouncy."""

from __future__ import annotations

import math
import os
import sys

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from generate_spring_video import _TRACE_CRIT, _TRACE_UNDER, sample_spring_at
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
    draw_arrow,
    draw_short_chrome,
    lerp,
    run_short_pipeline,
    scale_rect as sr,
    scale_val as sv,
)

SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_dead_vs_juicy",
        tab_label="1. PROBLEM",
        hook_l1="WHY YOUR UNITY",
        hook_l2="GAME FEELS FLAT?!",
        hook_l2_col=CORAL,
        fallback_dur=12.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="frustrated Chennai indie gamer noticing stiff beginner animations",
                tts_text="டேய் Karthik! Celeste, Hollow Knight-ல எல்லாம் UI அப்புறம் jump இவ்ளோ squishy-ஆ bouncy-ஆ feel ஆகுது — என் Unity game மட்டும் dead brick மாதிரி இருக்கு!",
                screen_text="Arjun: Celeste, Hollow Knight UI & jump ivlo bouncy-aa feel aaguthe — en Unity game mattum dead-aa irukke!",
            ),
            Turn(
                speaker="Karthik",
                style="knowing Chennai dev revealing the Lerp mistake immediately",
                tts_text="ஏன்னா நீ வெறும் linear Lerp போடுற! Pro games behind the scenes Spring Physics math பயன்படுத்துறாங்க!",
                screen_text="Karthik: Yenna nee flat Lerp podura! Pro games ellam Spring Physics math use panraanga!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_hookes_law",
        tab_label="2. EQUATION",
        hook_l1="2-LINE SECRET:",
        hook_l2="F = -kx - cv!",
        hook_l2_col=CYAN,
        fallback_dur=13.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="curious gamer looking at the cyan and amber arrows",
                tts_text="Wait, F equals minus k x minus c v — school physics-அ Unity-ல எப்படி போடுறது?",
                screen_text="Arjun: F = -kx - cv — indha school physics formula-va Unity-la eppadi podurathu?",
            ),
            Turn(
                speaker="Karthik",
                style="clear visual walkthrough of stiffness and damping",
                tts_text="Simple! Minus k x-ன்னா target இழுக்குற spring power; minus c v-ன்னா bounce-அ control பண்ற oil damper — velocity carry ஆகுறதால real overshoot வரும்!",
                screen_text="Karthik: -kx pulls target-ku; -cv bounce control pannuthu — real velocity carries juicy overshoot!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_unity_code",
        tab_label="3. UNITY C#",
        hook_l1="4 LINES OF C# =",
        hook_l2="INSTANT GAME JUICE!",
        hook_l2_col=EMERALD,
        fallback_dur=13.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="excited dev seeing the short code lines",
                tts_text="வாவ் ரெண்டே lines — v plus equals a into dt, x plus equals v into dt தானா?!",
                screen_text="Arjun: Wow rende lines: v += a * dt; x += v * dt thaanaa?!",
            ),
            Turn(
                speaker="Karthik",
                style="confident wrap telling viewers to grab the full breakdown",
                tts_text="ஆமா! Low damping-ன்னா bouncy UI, exact one-ன்னா snappy weapon recoil — full Unity C# script Episode 4-ல இருக்கு, பாருங்க!",
                screen_text="Karthik: Aamaa! Low damping = bouncy UI, zeta=1 = snappy recoil! Full Unity code watch Ep.4!",
            ),
        ],
    ),
]


def _draw_coil_vertical_h(d: ImageDraw.ImageDraw, x1: float, y: float, x2: float, col: tuple[int, int, int]) -> None:
    dx = x2 - x1
    pts = [(x1, y), (x1 + dx * 0.12, y)]
    for i in range(10):
        u = 0.14 + 0.72 * ((i + 0.5) / 10.0)
        sy = y + (18.0 if i % 2 == 0 else -18.0)
        pts.append((x1 + dx * u, sy))
    pts.extend([(x1 + dx * 0.88, y), (x2, y)])
    for i in range(len(pts) - 1):
        d.line((sv(pts[i][0], AA), sv(pts[i][1], AA), sv(pts[i + 1][0], AA), sv(pts[i + 1][1], AA)), fill=col, width=sv(3.4, AA))


def render_frame(base: Image.Image, fonts: Fonts, t: float, timelines: list[tuple[float, float, SceneSpec]]) -> Image.Image:
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    cur_t0, cur_t1, scene = timelines[-1]
    for t0, t1, sc in timelines:
        if t0 <= t < t1:
            cur_t0, cur_t1, scene = t0, t1, sc
            break

    if scene.index == 0:
        cycle = t % 2.4
        lin_u = clamp(cycle / 0.55, 0.0, 1.0)
        spr_x, _ = sample_spring_at(_TRACE_UNDER, cycle)

        d.rounded_rectangle(sr((100, 480, 980, 742), AA), radius=sv(16, AA), fill=(38, 18, 30), outline=CORAL, width=sv(2.6, AA))
        d.text((sv(136, AA), sv(510, AA)), "DEAD ROBOTIC LINEAR LERP", font=fonts.get("monob", 22), fill=CORAL)
        d.line((sv(160, AA), sv(640, AA), sv(840, AA), sv(640, AA)), fill=BORDER, width=sv(4.0, AA))
        lx = lerp(180.0, 800.0, lin_u)
        d.rounded_rectangle(sr((lx - 34, 594, lx + 34, 684), AA), radius=sv(12, AA), fill=CORAL, outline=TEXT_FG, width=sv(2.0, AA))
        d.text((sv(160, AA), sv(700, AA)), "Instant lifeless velocity stop!", font=fonts.get("bold", 22), fill=TEXT_MUTED)

        d.rounded_rectangle(sr((100, 780, 980, 1068), AA), radius=sv(16, AA), fill=(14, 36, 42), outline=EMERALD, width=sv(2.6, AA))
        d.text((sv(136, AA), sv(810, AA)), "PRO SPRING OVERSHOOT", font=fonts.get("monob", 22), fill=EMERALD)
        d.line((sv(160, AA), sv(946, AA), sv(840, AA), sv(946, AA)), fill=BORDER, width=sv(4.0, AA))
        d.line((sv(800, AA), sv(888, AA), sv(800, AA), sv(1004, AA)), fill=EMERALD + (140,), width=sv(3.0, AA))
        sx = lerp(180.0, 800.0, spr_x)
        _draw_coil_vertical_h(d, 140, 946, sx - 34, CYAN)
        d.rounded_rectangle(sr((sx - 34, 900, sx + 34, 990), AA), radius=sv(12, AA), fill=EMERALD, outline=TEXT_FG, width=sv(2.0, AA))
        d.text((sv(160, AA), sv(1018, AA)), f"Overshoot & Elastic Snap: {spr_x * 100:.0f}%", font=fonts.get("monob", 22), fill=CYAN)

        badge_txt, badge_col = "GAME FEEL MATH", CORAL
        stat_l, stat_r = ("LINEAR", "FLAT", CORAL), ("SPRING", "JUICY!", EMERALD)

    elif scene.index == 1:
        x_val, v_val = sample_spring_at(_TRACE_UNDER, t)
        disp = x_val - 1.0
        f_sp = -140.0 * disp
        f_dm = -2.0 * 0.28 * math.sqrt(140.0) * v_val

        d.rounded_rectangle(sr((100, 480, 980, 622), AA), radius=sv(16, AA), fill=(16, 26, 46), outline=CYAN, width=sv(2.6, AA))
        d.text((sv(136, AA), sv(504, AA)), "HOOKE'S SPRING + DAMPER", font=fonts.get("monob", 20), fill=TEXT_MUTED)
        d.text((sv(136, AA), sv(542, AA)), "a = -k * (x - target) - c * v", font=fonts.get("monob", 36), fill=TEXT_FG)

        d.rounded_rectangle(sr((100, 650, 980, 1068), AA), radius=sv(16, AA), fill=(12, 18, 32), outline=BORDER, width=sv(2.0, AA))
        eq_x = 640.0
        cx = eq_x + disp * 260.0
        d.line((sv(eq_x, AA), sv(696, AA), sv(eq_x, AA), sv(980, AA)), fill=EMERALD + (140,), width=sv(3.0, AA))
        _draw_coil_vertical_h(d, 150, 830, cx - 36, CYAN)
        d.rounded_rectangle(sr((cx - 36, 790, cx + 36, 870), AA), radius=sv(12, AA), fill=(26, 54, 78), outline=TEXT_FG, width=sv(2.4, AA))

        sp_len = clamp(f_sp * 1.4, -220.0, 220.0)
        if abs(sp_len) > 10.0:
            draw_arrow(d, cx, 756, cx + sp_len, 756, CYAN, aa=AA, width=4.5, head_len=14.0)
            d.text((sv(cx + sp_len * 0.45 - 40, AA), sv(716, AA)), "-k * x", font=fonts.get("monob", 22), fill=CYAN)

        dm_len = clamp(f_dm * 1.8, -200.0, 200.0)
        if abs(dm_len) > 10.0:
            draw_arrow(d, cx, 906, cx + dm_len, 906, AMBER, aa=AA, width=4.5, head_len=14.0)
            d.text((sv(cx + dm_len * 0.45 - 40, AA), sv(922, AA)), "-c * v", font=fonts.get("monob", 22), fill=AMBER)

        d.text((sv(136, AA), sv(1002, AA)), "Cyan pulls back  •  Amber calms bounce!", font=fonts.get("bold", 24), fill=TEXT_FG)
        badge_txt, badge_col = "LIVE FORCES", CYAN
        stat_l, stat_r = ("PULL", "-kx", CYAN), ("DAMPER", "-cv", AMBER)

    else:
        d.rounded_rectangle(sr((100, 480, 980, 770), AA), radius=sv(16, AA), fill=(11, 16, 28), outline=EMERALD, width=sv(2.6, AA))
        d.text((sv(136, AA), sv(510, AA)), "COPY INTO UNITY UPDATE():", font=fonts.get("monob", 22), fill=CYAN)
        lines = [
            ("float c = 2f * zeta * Sqrt(k);", TEXT_FG),
            ("float a = -k * (x - target) - c * v;", AMBER),
            ("v += a * dt;  // Velocity FIRST!", EMERALD),
            ("x += v * dt;  // Then Position!", EMERALD),
        ]
        for li, (ln, lcol) in enumerate(lines):
            d.text((sv(136, AA), sv(558 + li * 48, AA)), ln, font=fonts.get("monob", 27), fill=lcol)

        d.rounded_rectangle(sr((100, 800, 520, 1054), AA), radius=sv(14, AA), fill=(36, 20, 32), outline=CORAL, width=sv(2.0, AA))
        d.text((sv(130, AA), sv(830, AA)), "ZETA = 0.35", font=fonts.get("black", 36), fill=CORAL)
        d.text((sv(130, AA), sv(890, AA)), "Bouncy UI Cards", font=fonts.get("bold", 24), fill=TEXT_FG)
        d.text((sv(130, AA), sv(932, AA)), "Cartoony Jump Squash!", font=fonts.get("reg", 22), fill=TEXT_MUTED)

        d.rounded_rectangle(sr((560, 800, 980, 1054), AA), radius=sv(14, AA), fill=(16, 38, 42), outline=EMERALD, width=sv(2.0, AA))
        d.text((sv(590, AA), sv(830, AA)), "ZETA = 1.00", font=fonts.get("black", 36), fill=EMERALD)
        d.text((sv(590, AA), sv(890, AA)), "Snappy FPS Recoil", font=fonts.get("bold", 24), fill=TEXT_FG)
        d.text((sv(590, AA), sv(932, AA)), "Zero Extra Wobble!", font=fonts.get("reg", 22), fill=TEXT_MUTED)

        badge_txt, badge_col = "UNITY C# READY", EMERALD
        stat_l, stat_r = ("BOUNCY", "z=0.35", CORAL), ("SNAPPY", "z=1.0", EMERALD)

    draw_short_chrome(d, fonts, t, cur_t0, cur_t1, scene, SCENES, timelines, badge_txt, badge_col, stat_l, stat_r)
    return img.resize((W, H), Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_short_pipeline(
        scenes=SCENES,
        render_frame_fn=render_frame,
        preview_specs=[
            ("ep4_s_1_dead_vs_juicy.png", 5.5),
            ("ep4_s_2_hookes_law.png", 17.0),
            ("ep4_s_3_unity_code.png", 32.0),
        ],
        default_out="Ep04_SpringPhysics_Short_1080x1920.mp4",
        default_clip_dir="short_clips",
        srt_filename="Ep04_SpringPhysics_Short_Captions.srt",
        batch_prefix="ep04_short",
        description="Build Episode 4 Spring Physics Tanglish Short (1 API call).",
        cta_text="FULL UNITY EP.4 (C# SCRIPT + DEMO) IN PINNED COMMENT ↓",
    )
