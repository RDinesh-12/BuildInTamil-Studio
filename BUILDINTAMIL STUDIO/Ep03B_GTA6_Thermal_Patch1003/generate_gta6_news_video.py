"""Render Episode 3B News Special (04:00): GTA 6 Overheating PS5 + 15yo PC Port Ban + Patch 1.003.000."""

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
    BG_PANEL,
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
    draw_packet_dots,
    draw_panel_cards,
    draw_progress_bar,
    run_main_storyboard,
    scale_rect as sr,
    scale_val as sv,
)

BEATS: list[BeatInfo] = [
    BeatInfo(0, "01", "DOOMSDAY", "1. Console Doomsday Surge", 0.0, 45.0,
             "Repair shops like Modibox stopped taking new 2026 console orders as GTA 6 pushes hardware to 270W+."),
    BeatInfo(1, "02", "THERMAL", "2. Liquid Metal & Heat Failures", 45.0, 100.0,
             "GTA 6 isn't malicious — 270W+ ray-traced loads expose dry/shifted PS5 liquid metal and dusty Xbox PSUs."),
    BeatInfo(2, "03", "LEONIDA", "3. 15yo PC Port vs Take-Two", 100.0, 155.0,
             "Take-Two nuked 15-year-old NotRexed's GitHub (3,000+ forks) & 180K Discord — yet Linux work claims live on."),
    BeatInfo(3, "04", "PATCH 1.003", "4. Update 1.003 & Quick Resume", 155.0, 210.0,
             "Patch 1.003.000 fixed 100+ blockers & closed the Xbox 120Hz Quick Resume FPS glitch that warped speed."),
    BeatInfo(4, "05", "PROTECT", "5. Save Your Console + Next Ep", 210.0, 240.0,
             "Keep 15cm rear airflow, watch for early thermal shutdowns, install Patch 1.003 & prep for Ep.4 Spring Math!"),
]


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

    # BEAT 1: CONSOLE DOOMSDAY & REPAIR SHOP BACKLOG
    if beat.index == 0:
        watts = 215 + int(62 * (0.5 + 0.5 * math.sin(t * 2.2)))
        caption = "Repair shop Modibox paused 2026 orders until 2027 — GTA 6 pushes PS5 & Xbox past 270W+ nonstop!"
        badge_text, badge_col = "REPAIR SURGE", CORAL

        d.rounded_rectangle(sr((66, 146, 794, 326), AA), radius=sv(12, AA), fill=(42, 18, 28), outline=CORAL, width=sv(2.0, AA))
        d.text((sv(92, AA), sv(166, AA)), "CONSOLE DOOMSDAY • HARDWARE STRESS REPORT", font=fonts.get("monob", 13), fill=AMBER)
        d.text((sv(92, AA), sv(196, AA)), "MODIBOX REPAIR CENTER: BOOKINGS HALTED", font=fonts.get("bold", 23), fill=TEXT_FG)
        d.text((sv(92, AA), sv(234, AA)), "Overwhelmed with overheating PS5 & Xbox units — queue delayed into 2027!", font=fonts.get("reg", 15), fill=TEXT_FG)
        draw_progress_bar(d, 92, 276, 670, 24, 0.94, (22, 14, 24), CORAL, aa=AA)
        d.text((sv(104, AA), sv(280, AA)), "WORKSHOP CAPACITY: 100% FULL (NEW 2026 ORDERS CLOSED)", font=fonts.get("monob", 13), fill=TEXT_FG)

        # Power Draw & Xbox Surge Cards
        d.rounded_rectangle(sr((66, 356, 418, 590), AA), radius=sv(12, AA), fill=(22, 26, 46), outline=AMBER, width=sv(1.6, AA))
        d.text((sv(90, AA), sv(376, AA)), "GTA 6 POWER DRAW SPIKES", font=fonts.get("bold", 15), fill=AMBER)
        d.text((sv(90, AA), sv(418, AA)), f"{watts}W+ APU", font=fonts.get("black", 42), fill=CORAL if watts > 265 else AMBER)
        d.text((sv(90, AA), sv(482, AA)), "Normal game: ~200W", font=fonts.get("reg", 14), fill=TEXT_MUTED)
        d.text((sv(90, AA), sv(510, AA)), "GTA 6 Vice City: 270W+ Peak!", font=fonts.get("bold", 15), fill=CORAL)
        d.text((sv(90, AA), sv(544, AA)), "Sustained crowds + RT load", font=fonts.get("reg", 13), fill=CYAN)

        d.rounded_rectangle(sr((442, 356, 794, 590), AA), radius=sv(12, AA), fill=(18, 28, 46), outline=CYAN, width=sv(1.6, AA))
        d.text((sv(466, AA), sv(376, AA)), "WHO IS FAILING MOST?", font=fonts.get("bold", 15), fill=CYAN)
        rows = [
            ("PS5 Orig / Slim", "Dry liquid metal hotspots", CORAL),
            ("Xbox Series X|S", "Spiked from ~10/mo surge", AMBER),
            ("Not a Bug/Virus", "Exposes aging cooling!", EMERALD),
        ]
        for ri, (rt, rs, rcol) in enumerate(rows):
            ry = 414 + ri * 54
            d.rounded_rectangle(sr((466, ry, 770, ry + 44), AA), radius=sv(7, AA), fill=(12, 19, 34), outline=rcol, width=sv(1.2, AA))
            d.text((sv(480, AA), sv(ry + 6, AA)), rt, font=fonts.get("bold", 13), fill=rcol)
            d.text((sv(480, AA), sv(ry + 24, AA)), rs, font=fonts.get("reg", 12), fill=TEXT_FG)

        m1 = ("Peak Load", f"{watts}W", CORAL)
        m2 = ("Queue", "2027+", AMBER)
        m3 = ("Consoles", "PS5/XBX", CYAN)
        draw_panel_cards(d, fonts, "WEEKEND VIRAL HARDWARE NEWS", [
            ("1. Repair Shops Maxed", "Modibox halted new 2026 jobs", CORAL),
            ("2. Heavy Silicon Stress", "Ray tracing + dense NPC crowds", AMBER),
            ("3. Latent Wear Exposed", "Old paste & clogged vents fail", CYAN),
        ], 0)

    # BEAT 2: THERMAL ENGINEERING — LIQUID METAL POOLING VS HEALTHY COOLING
    elif beat.index == 1:
        split_sec = sub_splits.get(1, dur * 0.48)
        show_xbox = lt >= split_sec
        caption = (
            "Xbox Series X|S units also jumped in PSU/boot shutdown failures during long Leonida sessions!"
            if show_xbox
            else "On aging PS5 consoles, shifted liquid metal leaves bare silicon spots -> sudden 105C+ trips & SSD faults!"
        )
        badge_text, badge_col = ("XBOX SPIKE", AMBER) if show_xbox else ("LIQUID METAL", CORAL)

        # Healthy Cooling Top Box
        d.rounded_rectangle(sr((66, 144, 794, 336), AA), radius=sv(12, AA), fill=(14, 34, 40), outline=EMERALD, width=sv(1.8, AA))
        d.text((sv(90, AA), sv(162, AA)), "HEALTHY APU CONTACT  —  EVEN THERMAL TRANSFER", font=fonts.get("bold", 15), fill=EMERALD)
        d.rounded_rectangle(sr((104, 208, 390, 296), AA), radius=sv(8, AA), fill=(20, 48, 56), outline=EMERALD, width=sv(1.5, AA))
        d.text((sv(124, AA), sv(226, AA)), "Smooth Liquid Metal Film", font=fonts.get("bold", 15), fill=TEXT_FG)
        d.text((sv(124, AA), sv(256, AA)), "APU Temp: 72C Stable", font=fonts.get("mono", 14), fill=EMERALD)
        draw_arrow(d, 394, 252, 466, 252, EMERALD, aa=AA)
        draw_packet_dots(d, 398, 252, 462, 252, CYAN, (t * 0.8) % 1.0, aa=AA, count=3)
        d.rounded_rectangle(sr((472, 208, 764, 296), AA), radius=sv(8, AA), fill=(18, 42, 60), outline=CYAN, width=sv(1.5, AA))
        d.text((sv(494, AA), sv(226, AA)), "Vapor Chamber / Blower", font=fonts.get("bold", 15), fill=CYAN)
        d.text((sv(494, AA), sv(256, AA)), "270W Heat Safely Exhausted", font=fonts.get("reg", 13), fill=TEXT_FG)

        # Degraded Vertical Hotspot Box
        d.rounded_rectangle(sr((66, 364, 794, 594), AA), radius=sv(12, AA), fill=(42, 18, 28), outline=CORAL, width=sv(1.8, AA))
        d.text((sv(90, AA), sv(380, AA)), "STRESSED / DRY APU  —  WHY GTA 6 TRIGGERS SHUTDOWNS", font=fonts.get("bold", 15), fill=CORAL)

        pulse = 0.5 + 0.5 * math.sin(t * 7.0)
        d.rounded_rectangle(sr((104, 422, 418, 558), AA), radius=sv(10, AA), fill=(28, 16, 30), outline=AMBER, width=sv(1.5, AA))
        d.text((sv(122, AA), sv(436, AA)), "DRY EXPOSED DIE SPOT", font=fonts.get("monob", 14), fill=CORAL)
        hot_col = (int(200 + 55 * pulse), 56, 64)
        d.ellipse(sr((130, 474, 206, 536), AA), fill=hot_col, outline=AMBER, width=sv(2.0, AA))
        d.text((sv(144, AA), sv(496, AA)), "105C!", font=fonts.get("monob", 15), fill=TEXT_FG)
        d.text((sv(222, AA), sv(478, AA)), "Liquid metal pooled", font=fonts.get("reg", 13), fill=TEXT_FG)
        d.text((sv(222, AA), sv(500, AA)), "off silicon corner!", font=fonts.get("reg", 13), fill=AMBER)

        d.rounded_rectangle(sr((446, 422, 764, 558), AA), radius=sv(10, AA), fill=(26, 20, 40), outline=VIOLET if show_xbox else CORAL, width=sv(1.5, AA))
        d.text((sv(466, AA), sv(436, AA)), "SYMPTOMS REPORTED", font=fonts.get("monob", 14), fill=AMBER)
        syms = [
            "• Instant mid-mission power off",
            "• SSD controller heat faults",
            "• Boot loops & Xbox PSU trips",
            "• Dust blocking heatsink fins",
        ]
        for si, stxt in enumerate(syms):
            d.text((sv(466, AA), sv(464 + si * 22, AA)), stxt, font=fonts.get("reg", 13), fill=TEXT_FG)

        m1 = ("Hotspot", "105C+", CORAL)
        m2 = ("PS5 Paste", "LIQUID", AMBER)
        m3 = ("Xbox X|S", "PSU/HEAT", VIOLET if show_xbox else TEXT_MUTED)
        draw_panel_cards(d, fonts, "THERMAL PHYSICS BREAKDOWN", [
            ("1. 270W Thermal Spike", "Sustained Vice City RT shaders", CORAL),
            ("2. Shifted Liquid Metal", "Leaves dry high-temp hotspot", AMBER),
            ("3. Dust & Old PSUs", "Xbox trips after long sessions", VIOLET),
        ], 2 if show_xbox else 1)

    # BEAT 3: PROJECT LEONIDA (15-YEAR-OLD UNOFFICIAL PC PORT TAKEDOWN)
    elif beat.index == 2:
        split_sec = sub_splits.get(2, dur * 0.50)
        linux_twist = lt >= split_sec
        caption = (
            "Wait — NotRexed just claimed 'Leonida is not dead', hinting at behind-the-scenes Linux work!"
            if linux_twist
            else "Take-Two DMCA'd 15yo NotRexed's leaked-Xbox 'Project Leonida' PC port: 3,000+ GitHub forks & 180K Discord gone!"
        )
        badge_text, badge_col = ("NOT DEAD?!", VIOLET) if linux_twist else ("DMCA NUKED", CORAL)

        steps = [
            (72, "XBOX LEAK", "Cyberleek dump online", AMBER),
            (318, "TEEN DEV (15)", "NotRexed: Project Leonida", CYAN),
            (564, "TAKE-TWO DMCA", "3K Forks + 180K Discord!", CORAL),
        ]
        draw_arrow(d, 286, 232, 314, 232, AMBER, aa=AA)
        draw_arrow(d, 532, 232, 560, 232, CORAL, aa=AA)
        for nx, ntitle, nsub, ncol in steps:
            d.rounded_rectangle(sr((nx, 152, nx + 216, 306), AA), radius=sv(10, AA), fill=(18, 26, 44), outline=ncol, width=sv(1.8, AA))
            d.text((sv(nx + 16, AA), sv(172, AA)), ntitle, font=fonts.get("monob", 15), fill=ncol)
            d.text((sv(nx + 16, AA), sv(208, AA)), nsub, font=fonts.get("bold", 14), fill=TEXT_FG)
            d.rounded_rectangle(sr((nx + 16, 250, nx + 198, 286), AA), radius=sv(6, AA), fill=ncol + (35,), outline=ncol, width=sv(1.1, AA))
            d.text((sv(nx + 28, AA), sv(260, AA)), "STATIC RECOMP" if "DEV" in ntitle else ("RAW ASSETS" if "LEAK" in ntitle else "SHUT DOWN!"), font=fonts.get("monob", 12), fill=ncol)

        # Lower Status Box
        box_col = VIOLET if linux_twist else CORAL
        d.rounded_rectangle(sr((66, 338, 794, 592), AA), radius=sv(12, AA), fill=(24, 18, 42) if linux_twist else (36, 18, 30), outline=box_col, width=sv(1.8, AA))
        d.text((sv(92, AA), sv(360, AA)), "WHAT ACTUALLY HAPPENED TO PROJECT LEONIDA?", font=fonts.get("bold", 15), fill=box_col)
        facts = [
            ("3,000+ GitHub Forks Purged", "Take-Two issued swift DMCA takedown across mirrored repos.", CORAL),
            ("180,000-Member Discord Deleted", "15-year-old cited school, sports & toxic internet chaos while quitting.", AMBER),
            ("Plot Twist: 'Leonida Is Not Dead!'", "NotRexed later teased native Linux porting experiments behind the scenes.", VIOLET),
        ]
        for fi, (ft, fs, fcol) in enumerate(facts):
            fy = 402 + fi * 60
            active_f = (fi == 2 and linux_twist) or (fi < 2 and not linux_twist)
            d.rounded_rectangle(sr((92, fy, 768, fy + 50), AA), radius=sv(8, AA), fill=(22, 30, 52) if active_f else (14, 20, 34), outline=fcol if active_f else BORDER, width=sv(1.3, AA))
            d.text((sv(110, AA), sv(fy + 8, AA)), ft, font=fonts.get("bold", 14), fill=fcol)
            d.text((sv(110, AA), sv(fy + 27, AA)), fs, font=fonts.get("reg", 12), fill=TEXT_FG)

        m1 = ("Dev Age", "15 YRS", CYAN)
        m2 = ("GitHub", "3,000+X", CORAL)
        m3 = ("Discord", "180K X", AMBER)
        draw_panel_cards(d, fonts, "WHY FANS SHOULDN'T TRUST IT", [
            ("1. Built on Leaked Code", "Illegal Xbox build -> instant DMCA", CORAL),
            ("2. Unplayable Pre-Alpha", "Missing shaders, crashes & risks", AMBER),
            ("3. Fake Clone Malware", "Scammers copy the repo name!", MAGENTA),
        ], 2)

    # BEAT 4: TITLE UPDATE 1.003.000 & XBOX QUICK RESUME FPS BUG
    elif beat.index == 3:
        split_sec = sub_splits.get(3, dur * 0.48)
        show_fixes = lt >= split_sec
        caption = (
            "100+ fixes in 1.003.000: Catering Truck loop, Ch.3 switch lock, hurricanes weather & phone FP camera bug!"
            if show_fixes
            else "Xbox 120Hz Quick Resume exploit bypassed the 30 FPS cap — making animations run at wrong speed! Patched!"
        )
        badge_text, badge_col = ("100+ FIXES", EMERALD) if show_fixes else ("FPS EXPLOIT", AMBER)

        # Quick Resume FPS Box
        d.rounded_rectangle(sr((66, 144, 794, 356), AA), radius=sv(12, AA), fill=(26, 24, 46), outline=AMBER if not show_fixes else BORDER, width=sv(1.8, AA))
        d.text((sv(90, AA), sv(162, AA)), "PATCH 1.003.000 (TITLE 930.087.001) • XBOX QUICK RESUME FIX", font=fonts.get("bold", 14), fill=AMBER)

        d.rounded_rectangle(sr((92, 202, 420, 326), AA), radius=sv(8, AA), fill=(42, 20, 30), outline=CORAL, width=sv(1.4, AA))
        d.text((sv(112, AA), sv(216, AA)), "THE 120Hz QUICK RESUME BUG", font=fonts.get("monob", 13), fill=CORAL)
        d.text((sv(112, AA), sv(244, AA)), "Unlocked 30 FPS Cap -> Broken Time!", font=fonts.get("bold", 14), fill=TEXT_FG)
        d.text((sv(112, AA), sv(270, AA)), "Animations & physics sped up abnormally", font=fonts.get("reg", 12), fill=AMBER)
        d.text((sv(112, AA), sv(292, AA)), "because game tick assumed fixed 30 FPS!", font=fonts.get("reg", 12), fill=TEXT_MUTED)

        draw_arrow(d, 424, 264, 456, 264, EMERALD, aa=AA)
        d.rounded_rectangle(sr((460, 202, 768, 326), AA), radius=sv(8, AA), fill=(16, 40, 38), outline=EMERALD, width=sv(1.4, AA))
        d.text((sv(480, AA), sv(216, AA)), "ROCKSTAR PATCH NOTE", font=fonts.get("monob", 13), fill=EMERALD)
        d.text((sv(480, AA), sv(244, AA)), "\"Fixed incorrect framerate on Xbox", font=fonts.get("reg", 13), fill=TEXT_FG)
        d.text((sv(480, AA), sv(266, AA)), "Series X|S after resuming game.\"", font=fonts.get("reg", 13), fill=TEXT_FG)
        d.text((sv(480, AA), sv(294, AA)), "SIZE: 1.1 GB - 2.3 GB", font=fonts.get("monob", 13), fill=CYAN)

        # Bottom 4 Big Bug Fixes
        d.rounded_rectangle(sr((66, 382, 794, 594), AA), radius=sv(12, AA), fill=(14, 26, 42), outline=EMERALD if show_fixes else CYAN, width=sv(1.6, AA))
        d.text((sv(90, AA), sv(400, AA)), "HEADLINE FIXES AMONG 100+ PATCH NOTES", font=fonts.get("bold", 15), fill=EMERALD if show_fixes else CYAN)
        grid = [
            (92, 438, "Catering Truck Blocker", "Duplicate truck mission freeze fixed", CYAN),
            (448, 438, "Ch.3 Switch Lockout", "Jason & Lucia swap restored post-'Missing Tourists'", EMERALD),
            (92, 514, "Stuck Leonida Weather", "Hurricanes, rain & storms trigger again", AMBER),
            (448, 514, "Phone Camera Glitch", "First-person phone view-lock squashed", MAGENTA),
        ]
        for gx, gy, gt, gs, gcol in grid:
            d.rounded_rectangle(sr((gx, gy, gx + 322, gy + 64), AA), radius=sv(8, AA), fill=(18, 28, 48), outline=gcol, width=sv(1.3, AA))
            d.text((sv(gx + 14, AA), sv(gy + 10, AA)), gt, font=fonts.get("bold", 13), fill=gcol)
            d.text((sv(gx + 14, AA), sv(gy + 32, AA)), gs, font=fonts.get("reg", 12), fill=TEXT_FG)

        m1 = ("Patch", "1.003", EMERALD)
        m2 = ("Fixes", "100+", CYAN)
        m3 = ("Size", "1-2.3GB", AMBER)
        draw_panel_cards(d, fonts, "WHY PATCH 1.003 MATTERS", [
            ("1. Closes FPS Exploit", "Locks stable console tick rate", AMBER),
            ("2. Unblocks Storylines", "Relaunch game if mission stuck", EMERALD),
            ("3. Audio & Crash Polish", "Reduces soft locks & audio drift", CYAN),
        ], 1 if show_fixes else 0)

    # BEAT 5: HARDWARE SURVIVAL GUIDE & EPISODE 4 SPRING PHYSICS HOOK
    else:
        caption = "Keep rear airflow clear, install Patch 1.003, never run Leonida zips — next up: Unity Spring Physics math!"
        badge_text, badge_col = "STAY SAFE", EMERALD

        d.rounded_rectangle(sr((66, 144, 794, 412), AA), radius=sv(12, AA), fill=(14, 30, 42), outline=EMERALD, width=sv(1.8, AA))
        d.text((sv(92, AA), sv(166, AA)), "CONSOLE & PC GAMER SURVIVAL GUIDE (DEC 2026)", font=fonts.get("bold", 16), fill=EMERALD)
        rules = [
            ("1. CLEAR VENTS & 15CM AIRFLOW", "Don't trap PS5/Xbox inside tight TV cabinets — clean dust intake monthly!", CYAN),
            ("2. CATCH EARLY SHUTDOWNS FAST", "2+ random power-offs in GTA 6 = get thermal paste/liquid metal checked now!", AMBER),
            ("3. UPDATE TO 1.003 & AVOID 'LEONIDA' EXES", "Install official console patch; leaked Teen PC port clones hide stealers!", CORAL),
        ]
        for ri, (rt, rs, rcol) in enumerate(rules):
            ry = 208 + ri * 64
            d.rounded_rectangle(sr((92, ry, 768, ry + 52), AA), radius=sv(8, AA), fill=(18, 28, 46), outline=rcol, width=sv(1.3, AA))
            d.text((sv(110, AA), sv(ry + 8, AA)), rt, font=fonts.get("bold", 14), fill=rcol)
            d.text((sv(110, AA), sv(ry + 28, AA)), rs, font=fonts.get("reg", 13), fill=TEXT_FG)

        d.rounded_rectangle(sr((66, 434, 794, 594), AA), radius=sv(12, AA), fill=(26, 20, 44), outline=VIOLET, width=sv(1.8, AA))
        d.text((sv(92, AA), sv(454, AA)), "COMING NEXT ON BUILDINTAMIL STUDIO (UNITY MATH)", font=fonts.get("monob", 13), fill=VIOLET)
        d.text((sv(92, AA), sv(486, AA)), "Spring Physics (F = -kx - cv): Why Pro Games Feel 'Juicy'!", font=fonts.get("bold", 21), fill=TEXT_FG)
        d.text((sv(92, AA), sv(526, AA)), "Real Unity C# math + live oscillator visual demo • Subscribe & turn on bell!", font=fonts.get("reg", 15), fill=CYAN)

        m1 = ("Update", "1.003", EMERALD)
        m2 = ("Clearance", "15cm+", CYAN)
        m3 = ("Channel", "SUB NOW", MAGENTA)
        draw_panel_cards(d, fonts, "BUILDINTAMIL STUDIO", [
            ("Weekly Tech + Math", "Real game news + engine math", CYAN),
            ("Watch Ep.3 PC Port", "Why GTA 6 PC waits for Q1 2027", EMERALD),
            ("buildintamil@gmail.com", "Comment your console temps below!", MAGENTA),
        ], -1)

    draw_main_chrome(d, fonts, t, total_dur, beat, beats, m1, m2, m3, badge_text, badge_col, caption)
    return img if out_size == (RW, RH) else img.resize(out_size, Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_main_storyboard(
        default_beats=BEATS,
        render_beat_fn=render_beat_frame,
        ep_tag="NEWS",
        default_out="Ep03B_GTA6_Thermal_Patch_Storyboard_1080p.mp4",
        preview_prefix="ep3b",
        description="Render GTA 6 Console Doomsday + Teen PC Port Ban + Patch 1.003 video.",
    )
