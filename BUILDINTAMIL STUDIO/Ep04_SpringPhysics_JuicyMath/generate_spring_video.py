"""Render Episode 4 (04:30): Unity Spring Physics (F = -kx - cv) — Why Pro Games Feel 'Juicy' & Bouncy."""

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
    MAIN_AA as AA,
    MAIN_RH as RH,
    MAIN_RW as RW,
    MAGENTA,
    TEXT_DIM,
    TEXT_FG,
    TEXT_MUTED,
    VIOLET,
    BeatInfo,
    Fonts,
    clamp,
    draw_arrow,
    draw_main_chrome,
    draw_panel_cards,
    lerp,
    run_main_storyboard,
    scale_rect as sr,
    scale_val as sv,
)

BEATS: list[BeatInfo] = [
    BeatInfo(0, "01", "WHY JUICY", "1. Robotic Lerp vs Juicy Spring", 0.0, 45.0,
             "Linear moves stop like dead bricks; Hooke's spring velocity carries momentum & smooth overshoot."),
    BeatInfo(1, "02", "FORCE LAW", "2. Inside F = -kx - cv", 45.0, 100.0,
             "-kx pulls toward target; -cv opposes speed like oil shock absorbers so it stops without bouncing forever."),
    BeatInfo(2, "03", "DAMPING", "3. Underdamped, Critical & Over", 100.0, 165.0,
             "Tune stiffness k & damping ratio zeta: <1 bouncy UI, =1 snappy gun recoil, >1 heavy doors!"),
    BeatInfo(3, "04", "UNITY C#", "4. Unity C# & Substep Stability", 165.0, 235.0,
             "Semi-Implicit Euler (update v BEFORE x) with small dt substeps never explodes even at 30 FPS!"),
    BeatInfo(4, "05", "PRO USES", "5. 4 Game Uses + Subscribe", 235.0, 270.0,
             "Apply one SpringFloat to jump squash, recoil, UI popups & HP trails — drop our C# file in Unity!"),
]


def simulate_spring_trace(
    stiffness_k: float,
    zeta: float,
    duration: float = 3.0,
    fps: float = 60.0,
    substeps: int = 2,
    explicit_bug: bool = False,
) -> list[tuple[float, float, float]]:
    """Return [(t, x, v), ...] integrating x from 0.0 -> 1.0 using Semi-Implicit (or Explicit) Euler."""
    dt = 1.0 / (fps * max(1, substeps))
    n = int(round(duration * fps * max(1, substeps)))
    c = 2.0 * zeta * math.sqrt(max(1e-6, stiffness_k))
    x, v = 0.0, 0.0
    target = 1.0
    out: list[tuple[float, float, float]] = [(0.0, 0.0, 0.0)]
    for step in range(1, n + 1):
        a = -stiffness_k * (x - target) - c * v
        if explicit_bug:
            new_x = clamp(x + v * dt, -3.5, 4.5)
            new_v = clamp(v + a * dt, -30.0, 30.0)
            x, v = new_x, new_v
        else:
            v += a * dt
            x += v * dt
        if step % max(1, substeps) == 0:
            out.append((step * dt, x, v))
    return out


def sample_spring_at(trace: list[tuple[float, float, float]], local_t: float) -> tuple[float, float]:
    if not trace:
        return 1.0, 0.0
    cycle_t = local_t % trace[-1][0]
    for i in range(1, len(trace)):
        if trace[i][0] >= cycle_t:
            t0, x0, v0 = trace[i - 1]
            t1, x1, v1 = trace[i]
            u = (cycle_t - t0) / max(1e-6, t1 - t0)
            return lerp(x0, x1, u), lerp(v0, v1, u)
    return trace[-1][1], trace[-1][2]


def draw_spring_coil(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    coils: int = 8,
    amp: float = 16.0,
    col: tuple[int, int, int] = CYAN,
) -> None:
    dx, dy = x2 - x1, y2 - y1
    dist = max(1.0, math.hypot(dx, dy))
    ux, uy = dx / dist, dy / dist
    nx, ny = -uy, ux
    pts: list[tuple[float, float]] = [(x1, y1)]
    lead = min(22.0, dist * 0.14)
    pts.append((x1 + ux * lead, y1 + uy * lead))
    steps = coils * 2
    for i in range(steps):
        frac = lead + (dist - 2 * lead) * ((i + 0.5) / steps)
        sign = 1.0 if i % 2 == 0 else -1.0
        pts.append((x1 + ux * frac + nx * sign * amp, y1 + uy * frac + ny * sign * amp))
    pts.append((x2 - ux * lead, y2 - uy * lead))
    pts.append((x2, y2))
    for i in range(len(pts) - 1):
        d.line((sv(pts[i][0], AA), sv(pts[i][1], AA), sv(pts[i + 1][0], AA), sv(pts[i + 1][1], AA)), fill=col, width=sv(2.6, AA))


_TRACE_UNDER = simulate_spring_trace(140.0, 0.28, duration=2.4, fps=60.0)
_TRACE_CRIT = simulate_spring_trace(140.0, 1.00, duration=2.4, fps=60.0)
_TRACE_OVER = simulate_spring_trace(140.0, 2.15, duration=2.4, fps=60.0)
_TRACE_EXPLODE = simulate_spring_trace(260.0, 0.08, duration=1.8, fps=14.0, substeps=1, explicit_bug=True)


def render_beat_frame(
    base: Image.Image,
    fonts: Fonts,
    t: float,
    total_dur: float,
    beats: list[BeatInfo],
    sub_splits: dict[int, float],
    out_size: tuple[int, int] = (1920, 1080),
) -> Image.Image:
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    beat = beats[-1]
    for b in beats:
        if b.start <= t < b.end:
            beat = b
            break
    dur = max(1.0, beat.end - beat.start)
    lt = t - beat.start

    # BEAT 1: FLAT LINEAR VS JUICY SPRING OVERSHOOT
    if beat.index == 0:
        cycle = t % 2.4
        lin_u = clamp(cycle / 0.55, 0.0, 1.0)
        spr_x, _ = sample_spring_at(_TRACE_UNDER, cycle)
        caption = "Linear MoveTowards dies at the finish line; Spring physics carries real momentum and bounces back!"
        badge_text, badge_col = "DEAD VS JUICY", CYAN

        # Top lane: Robotic Linear UI Scale / Slide
        d.rounded_rectangle(sr((66, 146, 794, 344), AA), radius=sv(12, AA), fill=(36, 20, 32), outline=CORAL, width=sv(1.8, AA))
        d.text((sv(92, AA), sv(164, AA)), "LINEAR / BASIC MOVE  —  FEELS STIFF & ROBOTIC", font=fonts.get("bold", 15), fill=CORAL)
        d.line((sv(120, AA), sv(262, AA), sv(490, AA), sv(262, AA)), fill=BORDER, width=sv(3.0, AA))
        lx = lerp(120.0, 460.0, lin_u)
        d.rounded_rectangle(sr((lx - 26, 228, lx + 26, 296), AA), radius=sv(10, AA), fill=CORAL, outline=TEXT_FG, width=sv(1.6, AA))
        d.text((sv(120, AA), sv(310, AA)), "Sudden velocity stop (v crashes to 0 instantly!)", font=fonts.get("reg", 13), fill=TEXT_MUTED)
        # Button preview scale
        bs1 = 22.0 + 28.0 * lin_u
        d.rounded_rectangle(sr((630 - bs1 * 1.4, 250 - bs1 * 0.7, 630 + bs1 * 1.4, 250 + bs1 * 0.7), AA), radius=sv(10, AA), fill=(52, 24, 38), outline=CORAL, width=sv(2.0, AA))
        d.text((sv(594, AA), sv(240, AA)), "PLAY", font=fonts.get("bold", 16), fill=TEXT_FG)

        # Bottom lane: Juicy Underdamped Spring
        d.rounded_rectangle(sr((66, 372, 794, 592), AA), radius=sv(12, AA), fill=(14, 34, 42), outline=EMERALD, width=sv(1.8, AA))
        d.text((sv(92, AA), sv(390, AA)), "SECOND-ORDER SPRING  —  ALIVE, SNAP & OVERSHOOT!", font=fonts.get("bold", 15), fill=EMERALD)
        d.line((sv(120, AA), sv(492, AA), sv(490, AA), sv(492, AA)), fill=BORDER, width=sv(3.0, AA))
        d.line((sv(460, AA), sv(444, AA), sv(460, AA), sv(540, AA)), fill=EMERALD + (120,), width=sv(2.0, AA))
        sx = lerp(120.0, 460.0, spr_x)
        draw_spring_coil(d, 96, 492, sx - 26, 492, coils=7, amp=11.0, col=CYAN)
        d.rounded_rectangle(sr((sx - 26, 458, sx + 26, 526), AA), radius=sv(10, AA), fill=EMERALD, outline=TEXT_FG, width=sv(1.8, AA))
        d.text((sv(120, AA), sv(552, AA)), f"Position: {spr_x * 100:.0f}% (smooth elastic settle around 100%!)", font=fonts.get("monob", 13), fill=CYAN)

        bs2 = clamp(22.0 + 28.0 * spr_x, 8.0, 68.0)
        d.rounded_rectangle(sr((630 - bs2 * 1.4, 480 - bs2 * 0.7, 630 + bs2 * 1.4, 480 + bs2 * 0.7), AA), radius=sv(12, AA), fill=(18, 52, 48), outline=EMERALD, width=sv(2.2, AA))
        d.text((sv(594, AA), sv(470, AA)), "PLAY!", font=fonts.get("bold", 16), fill=EMERALD)

        m1 = ("Linear", "0 BOUNCE", CORAL)
        m2 = ("Spring", f"{spr_x * 100:.0f}%", EMERALD)
        m3 = ("Feel", "JUICY!", CYAN)
        draw_panel_cards(d, fonts, "WHY SPRING BEATS LERP", [
            ("1. Real Momentum", "Velocity v carries over across frames", CYAN),
            ("2. Natural Overshoot", "Pushes past target then settles clean", EMERALD),
            ("3. Retargetable Mid-Air", "Mouse leaves early? Never snaps or jerks!", AMBER),
        ], 1)

    # BEAT 2: INSIDE HOOKE'S LAW (F = -kx - cv) WITH LIVE FORCE ARROWS
    elif beat.index == 1:
        x_val, v_val = sample_spring_at(_TRACE_UNDER, t)
        disp = x_val - 1.0  # signed offset from equilibrium
        f_spring = -140.0 * disp
        f_damp = -2.0 * 0.28 * math.sqrt(140.0) * v_val
        f_net = f_spring + f_damp
        split_sec = sub_splits.get(1, dur * 0.45)
        focus_damp = lt >= split_sec
        caption = (
            "Term 2 (-c*v) acts like oil in a car shock absorber — bleeding off kinetic energy so bounce settles!"
            if focus_damp
            else "Term 1 (-k*x) is Hooke's Spring Force: stretch further from target, stronger pull snaps it back!"
        )
        badge_text, badge_col = ("-cv DAMPER", AMBER) if focus_damp else ("-kx SPRING", CYAN)

        # Equation Banner
        d.rounded_rectangle(sr((66, 144, 794, 232), AA), radius=sv(12, AA), fill=(16, 24, 44), outline=CYAN, width=sv(1.8, AA))
        d.text((sv(94, AA), sv(162, AA)), "THE COMPLETE SPRING FORCE EQUATION", font=fonts.get("bold", 13), fill=TEXT_MUTED)
        d.text((sv(94, AA), sv(186, AA)), "Acceleration =  -k * (pos - target)   -   c * velocity", font=fonts.get("monob", 22), fill=TEXT_FG)

        # Interactive Spring Rig Stage
        d.rounded_rectangle(sr((66, 254, 794, 476), AA), radius=sv(12, AA), fill=(12, 19, 34), outline=BORDER, width=sv(1.6, AA))
        anchor_x = 126.0
        eq_x = 480.0
        cur_x = eq_x + disp * 210.0
        d.line((sv(eq_x, AA), sv(278, AA), sv(eq_x, AA), sv(452, AA)), fill=EMERALD + (150,), width=sv(2.0, AA))
        d.text((sv(eq_x - 36, AA), sv(274, AA)), "TARGET (x=0)", font=fonts.get("monob", 11), fill=EMERALD)

        # Anchor block + coil + moving cube
        d.rectangle(sr((anchor_x - 24, 326, anchor_x, 404), AA), fill=BORDER, outline=TEXT_MUTED, width=sv(1.5, AA))
        draw_spring_coil(d, anchor_x, 365, cur_x - 30, 365, coils=9, amp=18.0, col=CYAN)
        d.rounded_rectangle(sr((cur_x - 30, 335, cur_x + 30, 395), AA), radius=sv(10, AA), fill=(24, 54, 76), outline=TEXT_FG, width=sv(2.0, AA))
        d.text((sv(cur_x - 14, AA), sv(356, AA)), "MASS", font=fonts.get("monob", 12), fill=TEXT_FG)

        # Live Force Arrows above and below mass
        sp_len = clamp(f_spring * 1.1, -160.0, 160.0)
        if abs(sp_len) > 8.0:
            draw_arrow(d, cur_x, 322, cur_x + sp_len, 322, CYAN, aa=AA, width=3.5)
            d.text((sv(cur_x + sp_len * 0.5 - 32, AA), sv(300, AA)), "-k * x", font=fonts.get("monob", 13), fill=CYAN)

        dm_len = clamp(f_damp * 1.4, -150.0, 150.0)
        if abs(dm_len) > 8.0:
            draw_arrow(d, cur_x, 412, cur_x + dm_len, 412, AMBER, aa=AA, width=3.5)
            d.text((sv(cur_x + dm_len * 0.5 - 32, AA), sv(422, AA)), "-c * v", font=fonts.get("monob", 13), fill=AMBER)

        # Bottom Split Explainer Cards
        d.rounded_rectangle(sr((66, 494, 418, 594), AA), radius=sv(10, AA), fill=(14, 30, 46), outline=CYAN if not focus_damp else BORDER, width=sv(1.6, AA))
        d.text((sv(88, AA), sv(508, AA)), "STIFFNESS  k  (-k * x)", font=fonts.get("bold", 15), fill=CYAN)
        d.text((sv(88, AA), sv(536, AA)), "High k = Tight fast snap (gun sight)", font=fonts.get("reg", 13), fill=TEXT_FG)
        d.text((sv(88, AA), sv(560, AA)), "Low k  = Soft lazy float (menu card)", font=fonts.get("reg", 13), fill=TEXT_MUTED)

        d.rounded_rectangle(sr((442, 494, 794, 594), AA), radius=sv(10, AA), fill=(32, 24, 34), outline=AMBER if focus_damp else BORDER, width=sv(1.6, AA))
        d.text((sv(464, AA), sv(508, AA)), "DAMPING  c  (-c * v)", font=fonts.get("bold", 15), fill=AMBER)
        d.text((sv(464, AA), sv(536, AA)), "Resists current velocity direction", font=fonts.get("reg", 13), fill=TEXT_FG)
        d.text((sv(464, AA), sv(560, AA)), "c = 0 -> oscillates forever without stop!", font=fonts.get("reg", 13), fill=CORAL)

        m1 = ("Disp x", f"{disp:+.2f}", CYAN)
        m2 = ("Vel v", f"{v_val:+.1f}", AMBER)
        m3 = ("Net F", f"{f_net:+.0f}", EMERALD)
        draw_panel_cards(d, fonts, "2 FORCES IN EVERY SPRING", [
            ("1. -k * (x - target)", "Pulls position home like rubber band", CYAN),
            ("2. -c * velocity", "Friction shock absorber bleeds energy", AMBER),
            ("3. Semi-Implicit Integration", "v += a * dt;  x += v * dt", VIOLET),
        ], 1 if focus_damp else 0)

    # BEAT 3: DAMPING RATIO (ZETA): UNDERDAMPED vs CRITICAL vs OVERDAMPED
    elif beat.index == 2:
        split_sec = sub_splits.get(2, dur * 0.52)
        show_formula = lt >= split_sec
        caption = (
            "Trick: Use c = 2 * zeta * sqrt(k)! Now designers pick Stiffness & Damping Ratio 0.2..1.5 smoothly!"
            if show_formula
            else "Same stiffness k=140, 3 damping ratios: <1 bounces (UI), =1 stops crispest (recoil), >1 drags sluggishly!"
        )
        badge_text, badge_col = ("c = 2*z*sqrt(k)", VIOLET) if show_formula else ("3 ZETA MODES", EMERALD)

        # Waveform Comparison Plot
        d.rounded_rectangle(sr((66, 144, 794, 444), AA), radius=sv(12, AA), fill=(12, 18, 32), outline=BORDER, width=sv(1.6, AA))
        d.text((sv(90, AA), sv(162, AA)), "SAME STIFFNESS (k = 140), CHANGING ONLY DAMPING RATIO (zeta)", font=fonts.get("bold", 14), fill=CYAN)

        gx1, gx2 = 110.0, 750.0
        gy_zero, gy_one = 408.0, 256.0
        d.line((sv(gx1, AA), sv(gy_zero, AA), sv(gx2, AA), sv(gy_zero, AA)), fill=BORDER, width=sv(1.5, AA))
        d.line((sv(gx1, AA), sv(gy_one, AA), sv(gx2, AA), sv(gy_one, AA)), fill=EMERALD + (120,), width=sv(1.5, AA))
        d.text((sv(gx1, AA), sv(gy_one - 20, AA)), "TARGET = 1.0", font=fonts.get("monob", 11), fill=EMERALD)

        series = [
            (_TRACE_UNDER, CORAL, "zeta = 0.28 (Underdamped)"),
            (_TRACE_CRIT, EMERALD, "zeta = 1.00 (Critically Damped)"),
            (_TRACE_OVER, CYAN, "zeta = 2.15 (Overdamped)"),
        ]
        play_frac = clamp((t % 2.4) / 2.2, 0.05, 1.0)
        for tr_list, scol, _ in series:
            max_i = max(2, int(len(tr_list) * play_frac))
            pts = []
            for ti, xv, _ in tr_list[:max_i]:
                px = gx1 + (ti / 2.4) * (gx2 - gx1)
                py = gy_zero - xv * (gy_zero - gy_one)
                pts.append((px, clamp(py, 194.0, 430.0)))
            for i in range(len(pts) - 1):
                d.line((sv(pts[i][0], AA), sv(pts[i][1], AA), sv(pts[i + 1][0], AA), sv(pts[i + 1][1], AA)), fill=scol, width=sv(3.0, AA))
            cx, cy = pts[-1]
            d.ellipse(sr((cx - 6, cy - 6, cx + 6, cy + 6), AA), fill=scol, outline=TEXT_FG, width=sv(1.4, AA))

        # Bottom Cards / Formula Reveal
        cards = [
            ("zeta < 1  (0.3 - 0.6)", "Bouncy Overshoot • UI Popups, Coins, Cartoony Jump!", CORAL),
            ("zeta = 1  (Exact Critical)", "Zero Overshoot + Fastest Snap • Gun Recoil, Follow Cam!", EMERALD),
            ("zeta > 1  (1.5+ Heavy)", "Thick Viscous Drag • Heavy Blast Doors, Menu Dimmer!", CYAN),
        ]
        for ci, (ct, cs, ccol) in enumerate(cards):
            cy0 = 462 + ci * 44
            d.rounded_rectangle(sr((66, cy0, 504 if show_formula else 794, cy0 + 36), AA), radius=sv(8, AA), fill=(18, 28, 46), outline=ccol, width=sv(1.3, AA))
            d.text((sv(84, AA), sv(cy0 + 9, AA)), f"{ct}:  {cs}" if not show_formula else ct, font=fonts.get("bold", 13), fill=ccol)

        if show_formula:
            d.rounded_rectangle(sr((522, 462, 794, 586), AA), radius=sv(12, AA), fill=(26, 20, 44), outline=VIOLET, width=sv(1.8, AA))
            d.text((sv(540, AA), sv(480, AA)), "DESIGNER SHORTCUT", font=fonts.get("monob", 12), fill=VIOLET)
            d.text((sv(540, AA), sv(510, AA)), "c = 2 * zeta * sqrt(k)", font=fonts.get("monob", 18), fill=TEXT_FG)
            d.text((sv(540, AA), sv(546, AA)), "No guesswork on c!", font=fonts.get("reg", 13), fill=AMBER)

        m1 = ("UI Bounce", "z=0.35", CORAL)
        m2 = ("FPS Cam", "z=1.00", EMERALD)
        m3 = ("Door", "z=2.15", CYAN)
        draw_panel_cards(d, fonts, "WHEN TO USE EACH ZETA", [
            ("1. Underdamped (z < 1)", "Playful elastic feedback & juice", CORAL),
            ("2. Critical (z = 1)", "Crispest stop with 0 wobble", EMERALD),
            ("3. Overdamped (z > 1)", "Heavy mechanical & water weight", CYAN),
        ], 1)

    # BEAT 4: UNITY C# IMPLEMENTATION + EXPLICIT EULER EXPLOSION BUG
    elif beat.index == 3:
        split_sec = sub_splits.get(3, dur * 0.50)
        show_bug = lt >= split_sec
        caption = (
            "Never use Naive Explicit Euler! Semi-Implicit (update v BEFORE x) + 4ms substep stops 30 FPS explosions!"
            if show_bug
            else "Only 10 lines of clean Unity C# handles ANY stiffness, damping ratio & frame rate smoothly!"
        )
        badge_text, badge_col = ("STABLE MATH", EMERALD) if show_bug else ("UNITY C# CODE", CYAN)

        # Left Code Panel
        d.rounded_rectangle(sr((66, 144, 468, 594), AA), radius=sv(12, AA), fill=(11, 16, 28), outline=CYAN, width=sv(1.8, AA))
        d.text((sv(88, AA), sv(164, AA)), "SpringFloat.cs  (UNITY C# READY)", font=fonts.get("monob", 14), fill=CYAN)
        code_lines = [
            ("public void Step(float target, float dt) {", AMBER),
            ("  float c = 2f * zeta * Mathf.Sqrt(k);", TEXT_FG),
            ("  while (dt > 0f) {", EMERALD),
            ("    float h = Mathf.Min(dt, 0.004f);", EMERALD),
            ("    float a = -k * (x - target) - c * v;", CYAN),
            ("    v += a * h;  // 1. Velocity FIRST!", MAGENTA),
            ("    x += v * h;  // 2. Then Position!", MAGENTA),
            ("    dt -= h;", TEXT_MUTED),
            ("  }", EMERALD),
            ("}", AMBER),
        ]
        for li, (ln, lcol) in enumerate(code_lines):
            d.text((sv(84, AA), sv(206 + li * 36, AA)), ln, font=fonts.get("monob", 13), fill=lcol)

        # Right Stability Comparison Plot
        d.rounded_rectangle(sr((488, 144, 794, 594), AA), radius=sv(12, AA), fill=(26, 18, 32) if show_bug else (14, 24, 42), outline=CORAL if show_bug else BORDER, width=sv(1.6, AA))
        d.text((sv(508, AA), sv(164, AA)), "30 FPS STABILITY CHECK", font=fonts.get("bold", 15), fill=CORAL if show_bug else TEXT_FG)
        d.text((sv(508, AA), sv(192, AA)), "Red: Naive Explicit (Explodes!)", font=fonts.get("reg", 13), fill=CORAL)
        d.text((sv(508, AA), sv(216, AA)), "Green: Semi-Implicit + 4ms h", font=fonts.get("reg", 13), fill=EMERALD)

        px1, px2, py_mid = 510.0, 770.0, 410.0
        d.line((sv(px1, AA), sv(py_mid, AA), sv(px2, AA), sv(py_mid, AA)), fill=BORDER, width=sv(1.5, AA))
        pts_exp = []
        for ti, xv, _ in _TRACE_EXPLODE:
            pts_exp.append((px1 + (ti / 1.8) * (px2 - px1), clamp(py_mid - xv * 34.0, 250.0, 565.0)))
        for i in range(len(pts_exp) - 1):
            d.line((sv(pts_exp[i][0], AA), sv(pts_exp[i][1], AA), sv(pts_exp[i + 1][0], AA), sv(pts_exp[i + 1][1], AA)), fill=CORAL, width=sv(2.6, AA))

        pts_ok = []
        for ti, xv, _ in _TRACE_CRIT:
            pts_ok.append((px1 + (ti / 2.4) * (px2 - px1), clamp(py_mid - xv * 56.0, 260.0, 560.0)))
        for i in range(len(pts_ok) - 1):
            d.line((sv(pts_ok[i][0], AA), sv(pts_ok[i][1], AA), sv(pts_ok[i + 1][0], AA), sv(pts_ok[i + 1][1], AA)), fill=EMERALD, width=sv(3.0, AA))

        m1 = ("Lines", "10 C#", CYAN)
        m2 = ("Substep", "4 ms", EMERALD)
        m3 = ("Stability", "100%", EMERALD)
        draw_panel_cards(d, fonts, "AVOID THE 2 SPRING BUGS", [
            ("1. Update v BEFORE x", "Semi-Implicit conserves damping", MAGENTA),
            ("2. Clamp / Substep h <= 4ms", "Protects 30 FPS & alt-tab spikes", EMERALD),
            ("3. Same Code for Anything", "Floats, Vector3, Colors & Scale!", CYAN),
        ], 0 if not show_bug else 1)

    # BEAT 5: 4 PRO GAME DEV USES + CHANNEL CTA
    else:
        caption = "Drop SpringJuicer.cs into Unity for juicy jumps, weapon recoil, UI cards & HP trails — Subscribe!"
        badge_text, badge_col = "PRO TOOLKIT", EMERALD

        sx, _ = sample_spring_at(_TRACE_UNDER, t)
        cx_s, _ = sample_spring_at(_TRACE_CRIT, t)
        quads = [
            (72, 148, "1. JUMP LAND SQUASH", f"Scale Y: {lerp(0.68, 1.0, sx):.2f} -> Elastic recover!", CYAN, sx),
            (440, 148, "2. FPS WEAPON RECOIL", f"Kick Snap: {lerp(1.0, 0.0, cx_s):.2f} (Critically Damped)", EMERALD, cx_s),
            (72, 304, "3. MENU CARD POPUP", f"Overshoot Scale: {sx * 100:.0f}% pop feel", MAGENTA, sx),
            (440, 304, "4. GHOST HP BAR TRAIL", f"Smooth white damage lag follow", AMBER, cx_s),
        ]
        for qx, qy, qt, qs, qcol, qv in quads:
            d.rounded_rectangle(sr((qx, qy, qx + 346, qy + 136), AA), radius=sv(10, AA), fill=(16, 26, 44), outline=qcol, width=sv(1.6, AA))
            d.text((sv(qx + 18, AA), sv(qy + 16, AA)), qt, font=fonts.get("bold", 15), fill=qcol)
            d.text((sv(qx + 18, AA), sv(qy + 46, AA)), qs, font=fonts.get("reg", 13), fill=TEXT_FG)
            bar_x = clamp(qv, 0.0, 1.25) / 1.25
            d.rounded_rectangle(sr((qx + 18, qy + 88, qx + 324, qy + 108), AA), radius=sv(6, AA), fill=(10, 16, 28))
            d.rounded_rectangle(sr((qx + 18, qy + 88, qx + 18 + 306 * bar_x, qy + 108), AA), radius=sv(6, AA), fill=qcol)

        d.rounded_rectangle(sr((72, 462, 786, 594), AA), radius=sv(12, AA), fill=(26, 20, 44), outline=VIOLET, width=sv(1.8, AA))
        d.text((sv(96, AA), sv(482, AA)), "INCLUDED IN EPISODE 4 TOOLKIT + NEXT EPISODE", font=fonts.get("monob", 13), fill=VIOLET)
        d.text((sv(96, AA), sv(512, AA)), "Next Ep: 500 Enemies Lag Fix (Spatial Hash O(1) Grid)!", font=fonts.get("bold", 21), fill=TEXT_FG)
        d.text((sv(96, AA), sv(550, AA)), "Watch Ep.1 Dot Product • Ep.2 Quaternions • Ep.3 GTA 6 PC • Subscribe!", font=fonts.get("reg", 14), fill=CYAN)

        m1 = ("Script", "READY", EMERALD)
        m2 = ("Formula", "-kx-cv", CYAN)
        m3 = ("Channel", "SUB NOW", MAGENTA)
        draw_panel_cards(d, fonts, "BUILDINTAMIL STUDIO", [
            ("Weekly Game Math", "Ep.1 Dot • Ep.2 Quat • Ep.4 Spring", CYAN),
            ("Copy SpringJuicer.cs", "Ready for any Unity C# project", EMERALD),
            ("Drop Topic in Comments", "What math bug broke your game?", MAGENTA),
        ], -1)

    draw_main_chrome(d, fonts, t, total_dur, beat, beats, m1, m2, m3, badge_text, badge_col, caption)
    return img if out_size == (RW, RH) else img.resize(out_size, Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_main_storyboard(
        default_beats=BEATS,
        render_beat_fn=render_beat_frame,
        ep_tag="EP.04",
        default_out="Ep04_SpringPhysics_VisualStoryboard_1080p.mp4",
        preview_prefix="ep4",
        description="Render Episode 4 (Unity Spring Physics F = -kx - cv) visual storyboard.",
    )
