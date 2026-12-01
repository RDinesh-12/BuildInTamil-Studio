"""Generate the 05:30 (330s) Episode 3 Industry Special: Is GTA 6 Ported to PC? How Rockstar Ports RAGE (1080p)."""

from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
import time
import wave
from dataclasses import dataclass

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
AA_SCALE = 2
RW, RH = W * AA_SCALE, H * AA_SCALE
TOTAL_DURATION = 330.0  # Default storyboard duration; overridden by --timings-json
SUB_SPLITS: dict[int, float] = {}

BG_PAGE = (11, 15, 25)
BG_PANEL = (15, 22, 37)
BG_STAGE = (9, 14, 26)
BORDER = (34, 48, 72)
GRID_MINOR = (20, 30, 48)
GRID_MAJOR = (38, 56, 86)

TEXT_FG = (241, 245, 249)
TEXT_MUTED = (148, 163, 184)
TEXT_DIM = (100, 116, 139)

CYAN = (34, 211, 238)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
CORAL = (248, 113, 113)
VIOLET = (167, 139, 250)
MAGENTA = (244, 114, 182)
BLUE = (59, 130, 246)

STAGE_BOX = (24, 68, 836, 646)
CX = (STAGE_BOX[0] + STAGE_BOX[2]) // 2  # 430
CY = (STAGE_BOX[1] + STAGE_BOX[3]) // 2  # 357


@dataclass(frozen=True)
class BeatInfo:
    index: int
    code: str
    short_label: str
    title: str
    start: float
    end: float
    takeaway: str


BEATS: list[BeatInfo] = [
    BeatInfo(0, "01", "STATUS", "1. PC Status & Fake Links", 0.0, 30.0,
             "GTA 6 launched Nov 19, 2026 on PS5 & Xbox only. Fake PC downloads are malware!"),
    BeatInfo(1, "02", "MEMORY", "2. Unified RAM vs PC", 30.0, 90.0,
             "Consoles share 1 unified RAM pool; PC splits data across System RAM & GPU VRAM."),
    BeatInfo(2, "03", "SHADERS", "3. Why PC Games Stutter", 90.0, 150.0,
             "PS5 ships pre-baked shaders; PC must async-compile DirectX 12 PSOs for every GPU."),
    BeatInfo(3, "04", "STORAGE", "4. DirectStorage & Threads", 150.0, 210.0,
             "Streaming 200GB+ worlds shifts to Windows DirectStorage & 4-to-24+ CPU thread pools."),
    BeatInfo(4, "05", "PC TECH", "5. Upscalers, 21:9 & FPS", 210.0, 270.0,
             "Ports add DXR Ray Tracing, DLSS/FSR upscaling, ultrawide HUDs & physics decoupling."),
    BeatInfo(5, "06", "LAUNCH", "6. Q1 2027 Outlook & Safe Tips", 270.0, 330.0,
             "Industry reports point to Q1 2027. Stick to official stores & expect heavy NVMe specs!"),
]


def clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, v))


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def smoothstep(t: float) -> float:
    t = clamp(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def ease_in_out(t: float, t0: float, t1: float, v0: float, v1: float) -> float:
    if t1 <= t0:
        return v1
    return lerp(v0, v1, smoothstep((t - t0) / (t1 - t0)))


def fmt_time(sec: float) -> str:
    sec = max(0, int(sec))
    return f"{sec // 60:02d}:{sec % 60:02d}"


def s(v: float) -> int:
    return int(round(v * AA_SCALE))


def srect(box: tuple[float, float, float, float]) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = box
    return (s(min(x0, x1)), s(min(y0, y1)), s(max(x0, x1)), s(max(y0, y1)))


class Fonts:
    def __init__(self) -> None:
        base = r"C:\Windows\Fonts"
        self.paths = {
            "reg": os.path.join(base, "segoeui.ttf"),
            "bold": os.path.join(base, "segoeuib.ttf"),
            "black": os.path.join(base, "seguibl.ttf"),
            "mono": os.path.join(base, "consola.ttf"),
            "monob": os.path.join(base, "consolab.ttf"),
        }
        self._cache: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}

    def get(self, kind: str, size: int) -> ImageFont.FreeTypeFont:
        key = (kind, size)
        if key not in self._cache:
            self._cache[key] = ImageFont.truetype(self.paths[kind], s(size))
        return self._cache[key]


def draw_wrapped_text(
    d: ImageDraw.ImageDraw,
    x: float,
    y: float,
    max_w: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, ...],
    lh: float = 22.0,
    max_lines: int = 3,
) -> None:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        if d.textbbox((0, 0), cand, font=font)[2] <= s(max_w):
            cur = cand
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    for i, ln in enumerate(lines[:max_lines]):
        d.text((s(x), s(y + i * lh)), ln, font=font, fill=fill)


def draw_arrow(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    color: tuple[int, int, int],
    width: float = 3.0,
    head: float = 12.0,
) -> None:
    dx, dy = x2 - x1, y2 - y1
    dist = math.hypot(dx, dy)
    if dist < 4.0:
        return
    ang = math.atan2(dy, dx)
    hx = x2 - math.cos(ang) * (head * 0.65)
    hy = y2 - math.sin(ang) * (head * 0.65)
    d.line((s(x1), s(y1), s(hx), s(hy)), fill=color + (235,), width=s(width))
    p1 = (s(x2), s(y2))
    p2 = (s(x2 - math.cos(ang - 0.44) * head), s(y2 - math.sin(ang - 0.44) * head))
    p3 = (s(x2 - math.cos(ang + 0.44) * head), s(y2 - math.sin(ang + 0.44) * head))
    d.polygon([p1, p2, p3], fill=color + (255,))


def draw_packet_dots(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    color: tuple[int, int, int],
    phase: float,
    count: int = 3,
    radius: float = 5.0,
) -> None:
    for i in range(count):
        p = (phase + i / float(count)) % 1.0
        px = lerp(x1, x2, p)
        py = lerp(y1, y2, p)
        d.ellipse(srect((px - radius, py - radius, px + radius, py + radius)), fill=color, outline=TEXT_FG, width=s(1.2))


def draw_progress_bar(
    d: ImageDraw.ImageDraw,
    x: float,
    y: float,
    w: float,
    h: float,
    frac: float,
    bg_col: tuple[int, int, int],
    fg_col: tuple[int, int, int],
) -> None:
    d.rounded_rectangle(srect((x, y, x + w, y + h)), radius=s(h / 2), fill=bg_col)
    fill_w = clamp(frac, 0.0, 1.0) * w
    if fill_w >= h:
        d.rounded_rectangle(srect((x, y, x + fill_w, y + h)), radius=s(h / 2), fill=fg_col)


def build_base_frame(fonts: Fonts) -> Image.Image:
    img = Image.new("RGB", (RW, RH), BG_PAGE)
    d = ImageDraw.Draw(img, "RGBA")

    d.rectangle(srect((0, 0, W, 62)), fill=BG_PANEL)
    d.line((0, s(62), RW, s(62)), fill=BORDER, width=s(1.5))

    d.rounded_rectangle(srect((24, 13, 224, 49)), radius=s(6), fill=(21, 32, 54), outline=MAGENTA, width=s(1))
    d.text((s(34), s(21)), "BUILDINTAMIL STUDIO", font=fonts.get("bold", 12), fill=CYAN)
    d.text((s(182), s(21)), "EP.03", font=fonts.get("monob", 12), fill=MAGENTA)

    d.rounded_rectangle(srect(STAGE_BOX), radius=s(10), fill=BG_STAGE, outline=BORDER, width=s(1.5))
    x1, y1, x2, y2 = STAGE_BOX
    step = 48
    for gx in range(CX % step, x2, step):
        if gx > x1:
            d.line((s(gx), s(y1 + 2), s(gx), s(y2 - 2)), fill=GRID_MINOR, width=s(1))
    for gy in range(CY % step, y2, step):
        if gy > y1:
            d.line((s(x1 + 2), s(gy), s(x2 - 2), s(gy)), fill=GRID_MINOR, width=s(1))

    for box in ((852, 68, 1256, 148), (852, 158, 1256, 296), (852, 306, 1256, 530), (852, 540, 1256, 646)):
        d.rounded_rectangle(srect(box), radius=s(10), fill=BG_PANEL, outline=BORDER, width=s(1.5))

    d.rounded_rectangle(srect((24, 656, 1256, 708)), radius=s(8), fill=BG_PANEL, outline=BORDER, width=s(1.5))
    d.rounded_rectangle(srect((36, 668, 108, 696)), radius=s(5), fill=(26, 40, 68))
    d.text((s(45), s(675)), "SCRIPT", font=fonts.get("monob", 12), fill=CYAN)
    return img


def draw_beat_intro(d: ImageDraw.ImageDraw, fonts: Fonts, beat: BeatInfo, lt: float) -> None:
    if lt > 2.6:
        return
    alpha = int(235 * (1.0 - max(0.0, (lt - 1.8) / 0.8)))
    d.rounded_rectangle(srect((CX - 235, 130, CX + 235, 198)), radius=s(10), fill=(15, 23, 42, alpha), outline=MAGENTA + (alpha,), width=s(1.5))
    d.text((s(CX - 210), s(142)), f"SECTION {beat.code}  •  RAGE ENGINE TO PC", font=fonts.get("monob", 11), fill=MAGENTA + (alpha,))
    d.text((s(CX - 210), s(162)), beat.title, font=fonts.get("bold", 20), fill=TEXT_FG + (alpha,))


def draw_chrome_hud(
    d: ImageDraw.ImageDraw,
    fonts: Fonts,
    t: float,
    beat: BeatInfo,
    m1: tuple[str, str, tuple[int, int, int]],
    m2: tuple[str, str, tuple[int, int, int]],
    m3: tuple[str, str, tuple[int, int, int]],
    badge_text: str,
    badge_col: tuple[int, int, int],
    caption: str,
) -> None:
    x_start, total_w = 238.0, 888.0
    for b in BEATS:
        seg_x1 = x_start + (b.start / TOTAL_DURATION) * total_w
        seg_x2 = x_start + (b.end / TOTAL_DURATION) * total_w - 4.0
        active = b.index == beat.index
        done = t >= b.end
        fill = (28, 38, 68) if active else ((16, 40, 38) if done else (18, 25, 42))
        outline = MAGENTA if active else (EMERALD if done else BORDER)
        lbl_col = TEXT_FG if active else (EMERALD if done else TEXT_MUTED)
        time_col = CYAN if active else (EMERALD if done else TEXT_DIM)

        d.rounded_rectangle(srect((seg_x1, 11, seg_x2, 46)), radius=s(5), fill=fill, outline=outline, width=s(1.2))
        seg_w = seg_x2 - seg_x1
        txt = f"{b.index + 1} {b.short_label}" if seg_w > 54 else b.short_label
        d.text((s(seg_x1 + 7), s(15)), txt, font=fonts.get("bold", 11), fill=lbl_col)
        d.text((s(seg_x1 + 7), s(30)), fmt_time(b.start), font=fonts.get("mono", 10), fill=time_col)

        d.rectangle(srect((seg_x1, 50, seg_x2, 55)), fill=(25, 35, 56))
        if done:
            d.rectangle(srect((seg_x1, 50, seg_x2, 55)), fill=EMERALD)
        elif active:
            frac = clamp((t - b.start) / (b.end - b.start), 0.0, 1.0)
            d.rectangle(srect((seg_x1, 50, seg_x1 + (seg_x2 - seg_x1) * frac, 55)), fill=CYAN)

    d.text((s(1140), s(20)), f"{fmt_time(t)} / {fmt_time(TOTAL_DURATION)}", font=fonts.get("monob", 15), fill=TEXT_FG)

    d.text((s(870), s(80)), beat.title, font=fonts.get("bold", 19), fill=TEXT_FG)
    d.text((s(870), s(112)), f"TIME {fmt_time(beat.start)} - {fmt_time(beat.end)}", font=fonts.get("mono", 12), fill=TEXT_MUTED)
    bw = max(112, len(badge_text) * 9 + 20)
    d.rounded_rectangle(srect((1238 - bw, 106, 1238, 134)), radius=s(6), fill=badge_col + (34,), outline=badge_col, width=s(1.4))
    d.text((s(1248 - bw), s(113)), badge_text, font=fonts.get("monob", 12), fill=badge_col)

    d.text((s(870), s(170)), "ENGINE TELEMETRY", font=fonts.get("bold", 12), fill=TEXT_MUTED)
    for idx, (lbl, val, col) in enumerate((m1, m2, m3)):
        mx1 = 870 + idx * 124
        d.rounded_rectangle(srect((mx1, 198, mx1 + 116, 280)), radius=s(8), fill=(11, 17, 30), outline=BORDER, width=s(1))
        d.text((s(mx1 + 10), s(208)), lbl, font=fonts.get("reg", 12), fill=TEXT_MUTED)
        d.text((s(mx1 + 10), s(234)), val, font=fonts.get("bold", 20), fill=col)

    d.text((s(870), s(552)), "CORE TAKEAWAY", font=fonts.get("bold", 12), fill=CYAN)
    draw_wrapped_text(d, 870, 578, 366, beat.takeaway, fonts.get("reg", 14), TEXT_FG, lh=22.0)

    d.rounded_rectangle(srect((38, 82, 326, 114)), radius=s(6), fill=(13, 21, 38, 220), outline=BORDER, width=s(1))
    d.text((s(52), s(92)), f"BEAT {beat.code}  •  {beat.title.split('. ', 1)[1].upper()}", font=fonts.get("mono", 12), fill=CYAN)

    draw_wrapped_text(d, 122, 673, 1110, caption, fonts.get("reg", 16), TEXT_FG, lh=21.0, max_lines=2)


def draw_panel_cards(d: ImageDraw.ImageDraw, fonts: Fonts, heading: str, rows: list[tuple[str, str, tuple[int, int, int]]], active_idx: int) -> None:
    d.text((s(870), s(318)), heading, font=fonts.get("bold", 12), fill=TEXT_MUTED)
    for i, (title, sub, col) in enumerate(rows):
        ry = 344 + i * 60
        is_act = i == active_idx or active_idx < 0
        fill = (20, 32, 52) if is_act else (15, 22, 37)
        d.rounded_rectangle(srect((870, ry, 1238, ry + 50)), radius=s(8), fill=fill, outline=col if is_act else BORDER, width=s(1.4))
        d.text((s(884), s(ry + 8)), title, font=fonts.get("bold", 13), fill=col if is_act else TEXT_MUTED)
        d.text((s(884), s(ry + 28)), sub, font=fonts.get("reg", 12), fill=TEXT_FG if is_act else TEXT_DIM)


def render_beat_frame(base: Image.Image, fonts: Fonts, t: float, out_size: tuple[int, int] = (1920, 1080)) -> Image.Image:
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    beat = BEATS[-1]
    for b in BEATS:
        if b.start <= t < b.end:
            beat = b
            break
    lt = t - beat.start
    u = clamp(lt / max(1.0, beat.end - beat.start), 0.0, 1.0)

    # BEAT 1: FAKE PC EXES vs NOV 19 CONSOLE LAUNCH & Q1 2027 REPORT
    if beat.index == 0:
        show_warn = lt < (beat.end - beat.start) * 0.50
        if show_warn:
            caption = "Fake 'GTA 6 PC Free Setup 180GB.exe' links are traps — Rockstar has NOT released any PC build!"
            badge_text, badge_col = "MALWARE ALERT", CORAL
            active_idx = 1
        else:
            caption = "GTA 6 launched Nov 19, 2026 on PS5 & Xbox Series X|S. Reports target Q1 2027 for PC!"
            badge_text, badge_col = "Q1 2027 RUMOR", AMBER
            active_idx = 2

        # Top fake link alert box
        pulse = 0.5 + 0.5 * math.sin(t * 6.0)
        d.rounded_rectangle(srect((66, 146, 794, 294)), radius=s(12), fill=(42, 18, 28) if show_warn else (18, 25, 40), outline=CORAL if show_warn else BORDER, width=s(2.0))
        d.text((s(92), s(166)), "UNOFFICIAL WEB LINKS", font=fonts.get("monob", 13), fill=CORAL)
        d.text((s(92), s(192)), "GTA6_PC_CRACK_180GB.exe", font=fonts.get("monob", 26), fill=TEXT_FG if show_warn else TEXT_MUTED)
        if show_warn:
            d.rounded_rectangle(srect((530, 190, 768, 240)), radius=s(8), fill=(int(180 + 55 * pulse), 40, 58), outline=TEXT_FG, width=s(1.5))
            d.text((s(552), s(204)), "BLOCKED! VIRUS", font=fonts.get("bold", 20), fill=TEXT_FG)
        d.text((s(92), s(246)), "Take-Two active takedowns against leaked file mods — 0 official PC EXEs exist!", font=fonts.get("reg", 15), fill=AMBER if show_warn else TEXT_DIM)

        # Lower timeline nodes
        d.text((s(66), s(336)), "OFFICIAL RELEASE TIMELINE", font=fonts.get("bold", 14), fill=CYAN)
        nodes = [
            (72, "NOV 19, 2026", "PS5 & Xbox X|S", "LAUNCHED!", EMERALD),
            (318, "RIGHT NOW", "PC Version", "NOT ANNOUNCED", CORAL),
            (564, "Q1 2027 (EST)", "GamesBeat Report", "RUMORED PC", AMBER),
        ]
        draw_arrow(d, 286, 444, 314, 444, EMERALD)
        draw_arrow(d, 532, 444, 560, 444, AMBER)
        for nx, dtxt, subt, stxt, ncol in nodes:
            d.rounded_rectangle(srect((nx, 374, nx + 214, 520)), radius=s(10), fill=(16, 26, 44), outline=ncol, width=s(2.0))
            d.text((s(nx + 18), s(392)), dtxt, font=fonts.get("monob", 18), fill=ncol)
            d.text((s(nx + 18), s(426)), subt, font=fonts.get("bold", 16), fill=TEXT_FG)
            d.rounded_rectangle(srect((nx + 18, 464, nx + 196, 500)), radius=s(6), fill=ncol + (35,), outline=ncol, width=s(1.2))
            d.text((s(nx + 32), s(474)), stxt, font=fonts.get("monob", 14), fill=ncol)

        m1 = ("Console", "NOV 19", EMERALD)
        m2 = ("PC Status", "TBA", CORAL)
        m3 = ("Rumor", "Q1 2027", AMBER)
        draw_panel_cards(d, fonts, "LAUNCH REALITY CHECK", [
            ("1. PS5 & Xbox X|S Live", "Launched Nov 19, 2026", EMERALD),
            ("2. Fake PC EXEs", "Malware + leaked mod takedowns", CORAL),
            ("3. Why Does Port Wait?", "Rockstar rebuilds RAGE for PC", CYAN),
        ], active_idx)

    # BEAT 2 (00:30 - 01:30): UNIFIED CONSOLE RAM vs SPLIT PC RAM + VRAM
    elif beat.index == 1:
        phase = (t * 0.65) % 1.0
        show_split = lt >= (beat.end - beat.start) * 0.40
        caption = "PS5 shares 1 unified GDDR6 pool; PC must split assets carefully across System RAM and 8-24GB VRAM!" if show_split else "Why can't Rockstar just click Build for Windows? First barrier: Memory Architecture!"
        badge_text, badge_col = ("VRAM SPLIT", CORAL) if show_split else ("UNIFIED RAM", EMERALD)

        # Console Unified RAM card
        d.rounded_rectangle(srect((66, 144, 794, 328)), radius=s(12), fill=(14, 34, 38), outline=EMERALD, width=s(1.8))
        d.text((s(90), s(160)), "CONSOLE (PS5 / XBOX SERIES X)  —  UNIFIED GDDR6 POOL (16 GB)", font=fonts.get("bold", 15), fill=EMERALD)
        d.rounded_rectangle(srect((94, 204, 244, 294)), radius=s(8), fill=(22, 46, 68), outline=CYAN, width=s(1.5))
        d.text((s(116), s(238)), "AMD Zen 2 CPU", font=fonts.get("bold", 15), fill=CYAN)
        d.rounded_rectangle(srect((320, 204, 540, 294)), radius=s(8), fill=(18, 52, 46), outline=EMERALD, width=s(2.0))
        d.text((s(348), s(230)), "SHARED GDDR6", font=fonts.get("monob", 18), fill=EMERALD)
        d.text((s(348), s(258)), "0-Copy Pointers!", font=fonts.get("reg", 13), fill=TEXT_FG)
        d.rounded_rectangle(srect((616, 204, 766, 294)), radius=s(8), fill=(24, 36, 62), outline=VIOLET, width=s(1.5))
        d.text((s(636), s(238)), "RDNA 2 GPU", font=fonts.get("bold", 15), fill=VIOLET)
        draw_arrow(d, 244, 249, 316, 249, CYAN)
        draw_arrow(d, 616, 249, 544, 249, VIOLET)
        draw_packet_dots(d, 248, 249, 312, 249, EMERALD, phase, count=2, radius=4.5)
        draw_packet_dots(d, 612, 249, 548, 249, EMERALD, phase, count=2, radius=4.5)

        # PC Split RAM + PCIe Bus + VRAM card
        d.rounded_rectangle(srect((66, 360, 794, 594)), radius=s(12), fill=(36, 20, 34), outline=CORAL, width=s(1.8))
        d.text((s(90), s(376)), "PC HARDWARE  —  SPLIT MEMORY ACROSS PCIe BUS", font=fonts.get("bold", 15), fill=CORAL)
        d.rounded_rectangle(srect((94, 420, 290, 514)), radius=s(8), fill=(22, 34, 56), outline=CYAN, width=s(1.5))
        d.text((s(114), s(438)), "System RAM", font=fonts.get("bold", 17), fill=CYAN)
        d.text((s(114), s(468)), "16GB / 32GB / 64GB", font=fonts.get("mono", 13), fill=TEXT_MUTED)

        # PCIe Bottleneck Bridge
        d.rounded_rectangle(srect((338, 434, 514, 500)), radius=s(8), fill=(48, 24, 28), outline=AMBER, width=s(1.6))
        d.text((s(364), s(446)), "PCIe Bus Copy", font=fonts.get("bold", 15), fill=AMBER)
        d.text((s(362), s(470)), "Latency & Budget!", font=fonts.get("reg", 12), fill=CORAL)
        draw_arrow(d, 292, 467, 336, 467, AMBER)
        draw_arrow(d, 516, 467, 562, 467, CORAL)
        draw_packet_dots(d, 294, 467, 560, 467, AMBER, (t * 0.35) % 1.0, count=3, radius=4.5)

        d.rounded_rectangle(srect((566, 420, 766, 514)), radius=s(8), fill=(38, 22, 48), outline=MAGENTA, width=s(1.5))
        d.text((s(584), s(438)), "GPU VRAM", font=fonts.get("bold", 17), fill=MAGENTA)
        d.text((s(584), s(468)), "8GB vs 12GB vs 24GB!", font=fonts.get("mono", 13), fill=CORAL if show_split else TEXT_MUTED)

        vram_load = 0.55 + 0.42 * abs(math.sin(t * 0.7))
        d.text((s(94), s(532)), "8GB VRAM Scalability Test:", font=fonts.get("bold", 13), fill=TEXT_FG)
        draw_progress_bar(d, 290, 534, 476, 16, vram_load, (24, 30, 48), CORAL if vram_load > 0.85 else EMERALD)
        if vram_load > 0.85:
            d.text((s(94), s(558)), "RAGE re-builds texture streaming budgets per VRAM tier so 8GB cards don't crash!", font=fonts.get("reg", 13), fill=AMBER)
        else:
            d.text((s(94), s(558)), "Dynamic texture pool streaming scaled cleanly inside VRAM budget.", font=fonts.get("reg", 13), fill=EMERALD)

        m1 = ("Console", "UNIFIED", EMERALD)
        m2 = ("PC Pool", "SPLIT", CORAL)
        m3 = ("VRAM Bar", f"{int(vram_load * 100)}%", AMBER if vram_load < 0.85 else CORAL)
        draw_panel_cards(d, fonts, "MEMORY RE-ENGINEERING", [
            ("1. Hardware Abstraction", "Replaces fixed PS5/Xbox pools", CYAN),
            ("2. PCIe Asset Upload", "Stream only visible chunks cleanly", AMBER),
            ("3. 8GB -> 24GB Tiers", "Prevents crashes across PC GPUs", MAGENTA),
        ], 2 if show_split else 0)

    # BEAT 3 (01:30 - 02:30): CONSOLE PRE-BAKED SHADERS vs PC DX12 PSO STUTTER
    elif beat.index == 2:
        fixed_pso = lt >= SUB_SPLITS.get(2, (beat.end - beat.start) * 0.50)
        caption = "Rockstar adds Async DX12 PSO Caching so shaders compile ahead of time with smooth 8ms frames!" if fixed_pso else "Consoles ship 1 pre-baked AMD binary. On PC, Nvidia/AMD/Intel drivers cause Shader Stutter!"
        badge_text, badge_col = ("PSO CACHED!", EMERALD) if fixed_pso else ("DX12 STUTTER!", CORAL)

        # Left column: Console 1 Target vs PC Many GPUs
        d.rounded_rectangle(srect((66, 144, 412, 330)), radius=s(10), fill=(16, 36, 40), outline=EMERALD, width=s(1.6))
        d.text((s(86), s(160)), "CONSOLE: 1 GPU TARGET", font=fonts.get("bold", 15), fill=EMERALD)
        d.text((s(86), s(192)), "AMD RDNA 2 Only", font=fonts.get("monob", 19), fill=TEXT_FG)
        d.text((s(86), s(226)), "Shaders compiled at studio!", font=fonts.get("reg", 14), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((86, 268, 392, 308)), radius=s(6), fill=(18, 60, 50), outline=EMERALD, width=s(1.2))
        d.text((s(104), s(280)), "0 ms Compile Stutter on Launch", font=fonts.get("monob", 13), fill=EMERALD)

        d.rounded_rectangle(srect((444, 144, 794, 330)), radius=s(10), fill=(36, 22, 36), outline=AMBER if fixed_pso else CORAL, width=s(1.6))
        d.text((s(464), s(160)), "PC: 1,000+ GPU + DRIVER COMBOS", font=fonts.get("bold", 14), fill=CORAL if not fixed_pso else EMERALD)
        for gi, (gname, gcol) in enumerate([("Nvidia RTX Drivers", EMERALD), ("AMD Radeon Drivers", CORAL), ("Intel Arc Drivers", CYAN)]):
            gy = 194 + gi * 40
            d.rounded_rectangle(srect((464, gy, 774, gy + 32)), radius=s(6), fill=(16, 24, 40), outline=gcol, width=s(1.2))
            d.text((s(480), s(gy + 8)), gname, font=fonts.get("monob", 14), fill=gcol)

        # Frame time oscilloscope graph
        d.rounded_rectangle(srect((66, 356, 794, 594)), radius=s(12), fill=(12, 18, 32), outline=BORDER, width=s(1.5))
        d.text((s(90), s(372)), "REAL-TIME DX12 FRAME TIME GRAPH (LOWER = SMOOTHER)", font=fonts.get("bold", 13), fill=CYAN)
        gx1, gx2, gy_base = 96, 764, 558
        d.line((s(gx1), s(gy_base), s(gx2), s(gy_base)), fill=BORDER, width=s(1.5))
        # Target 16.6ms line
        d.line((s(gx1), s(522), s(gx2), s(522)), fill=EMERALD + (135,), width=s(1.2))
        d.text((s(gx1), s(562)), "60 FPS TARGET LINE (16.6 ms)", font=fonts.get("mono", 11), fill=EMERALD)

        pts = []
        for i in range(48):
            fx = gx1 + (i / 47.0) * (gx2 - gx1)
            phase_i = (i + int(t * 14)) % 48
            spike = 0.0
            if not fixed_pso and phase_i in (11, 27, 41):
                spike = 95.0 if phase_i != 27 else 115.0
            elif fixed_pso and phase_i == 27:
                spike = 6.0
            fy = 536 - spike - 4.0 * math.sin(i * 0.7 + t * 4.0)
            pts.append((fx, clamp(fy, 418.0, gy_base - 4.0)))
        line_col = EMERALD if fixed_pso else CORAL
        for i in range(len(pts) - 1):
            d.line((s(pts[i][0]), s(pts[i][1]), s(pts[i + 1][0]), s(pts[i + 1][1])), fill=line_col, width=s(3.0))

        d.text((s(486), s(372)), "ASYNC PSO CACHE READY!" if fixed_pso else "PSO COMPILE FREEZE! (85ms)", font=fonts.get("monob", 14), fill=line_col)

        m1 = ("PC GPUs", "1000+", CYAN)
        m2 = ("Frame", "8.4 ms" if fixed_pso else "85 ms", line_col)
        m3 = ("Stutter", "FIXED" if fixed_pso else "SPIKING", line_col)
        draw_panel_cards(d, fonts, "DIRECTX 12 SHADERS", [
            ("1. Pre-Baked Binary", "Works only on fixed PS5 silicon", EMERALD),
            ("2. Runtime PSO Stall", "Explodes frames on unseen FX", CORAL),
            ("3. Async Shader Pre-Pass", "Caches DX12 pipelines pre-play", CYAN),
        ], 2 if fixed_pso else 1)

    # BEAT 4 (02:30 - 03:30): 200GB+ DIRECTSTORAGE NVME & CPU MULTI-CORE SCHEDULER
    elif beat.index == 3:
        pc_threads = lt >= SUB_SPLITS.get(3, (beat.end - beat.start) * 0.50)
        caption = "RAGE scales Euphoria Physics & traffic AI across 4 to 24+ PC threads, and maps streaming to DirectStorage!" if pc_threads else "200GB+ Vice City open world streams nonstop via PS5 custom decompression -> Windows DirectStorage!"
        badge_text, badge_col = ("24+ THREADS", CYAN) if pc_threads else ("DIRECTSTORAGE", AMBER)

        # Storage Streaming box
        d.rounded_rectangle(srect((66, 144, 794, 340)), radius=s(12), fill=(15, 24, 42), outline=AMBER, width=s(1.6))
        d.text((s(90), s(160)), "HIGH-SPEED 200GB+ WORLD ASSET STREAMING", font=fonts.get("bold", 15), fill=AMBER)
        steps = [
            (88, "NVMe PCIe SSD", "200GB+ Vice City", CYAN),
            (324, "DirectStorage API", "GPU Decompression", AMBER),
            (562, "Live World Chunks", "0 Pop-In Driving!", EMERALD),
        ]
        draw_arrow(d, 294, 250, 322, 250, CYAN)
        draw_arrow(d, 530, 250, 558, 250, AMBER)
        draw_packet_dots(d, 296, 250, 556, 250, EMERALD, (t * 0.7) % 1.0, count=4, radius=4.5)
        for sx, stitle, ssub, scol in steps:
            d.rounded_rectangle(srect((sx, 202, sx + 204, 302)), radius=s(8), fill=(18, 30, 50), outline=scol, width=s(1.5))
            d.text((s(sx + 16), s(222)), stitle, font=fonts.get("bold", 15), fill=scol)
            d.text((s(sx + 16), s(254)), ssub, font=fonts.get("mono", 13), fill=TEXT_FG)

        # CPU Job System Scheduler box
        d.rounded_rectangle(srect((66, 368, 794, 594)), radius=s(12), fill=(16, 22, 42), outline=CYAN if pc_threads else BORDER, width=s(1.6))
        d.text((s(90), s(384)), "CPU TASK SCHEDULER: EUPHORIA PHYSICS & TRAFFIC AI", font=fonts.get("bold", 15), fill=CYAN)

        d.text((s(90), s(422)), "Console Fixed Pool (7 Accessible Zen 2 Cores)", font=fonts.get("reg", 13), fill=TEXT_MUTED)
        for ci in range(7):
            cx1 = 90 + ci * 96
            load = 0.65 + 0.25 * math.sin(t * 3.0 + ci)
            d.rounded_rectangle(srect((cx1, 446, cx1 + 84, 474)), radius=s(5), fill=(20, 52, 46), outline=EMERALD, width=s(1.2))
            draw_progress_bar(d, cx1 + 6, 460, 72, 8, load, (14, 28, 32), EMERALD)

        d.text((s(90), s(494)), "PC Hybrid Architecture (4 to 24+ P-Cores & E-Cores)", font=fonts.get("reg", 13), fill=TEXT_FG if pc_threads else TEXT_MUTED)
        cols = 12
        for ci in range(cols):
            cx1 = 90 + ci * 56
            is_p = ci < 8
            col = CYAN if is_p else VIOLET
            load = (0.55 + 0.35 * math.sin(t * 3.5 + ci * 0.6)) if pc_threads else 0.35
            d.rounded_rectangle(srect((cx1, 518, cx1 + 48, 566)), radius=s(5), fill=(18, 28, 48), outline=col if pc_threads else BORDER, width=s(1.2))
            d.text((s(cx1 + 10), s(524)), f"{'P' if is_p else 'E'}{ci+1}", font=fonts.get("monob", 11), fill=col)
            draw_progress_bar(d, cx1 + 5, 548, 38, 8, load, (14, 20, 34), col)

        m1 = ("World Size", "200GB+", AMBER)
        m2 = ("I/O Tech", "DStorage", CYAN)
        m3 = ("Threads", "4 - 24+", EMERALD)
        draw_panel_cards(d, fonts, "IO & PHYSICS SCALING", [
            ("1. NVMe DirectStorage", "Bypasses slow CPU zip bottlenecks", AMBER),
            ("2. Dynamic Job Queue", "Scales Euphoria across 4-24+ cores", CYAN),
            ("3. Dense AI Crowds", "Preserves NPC physics at high FPS", VIOLET),
        ], 1 if pc_threads else 0)

    # BEAT 5 (03:30 - 04:30): ULTRAWIDE, DXR / DLSS UPSCALERS & UNLOCKED FPS MATH
    elif beat.index == 4:
        caption = "Rockstar adds DXR Ray Tracing, DLSS/FSR upscalers, 21:9 ultrawide HUDs & unlocked FPS physics decoupling!"
        badge_text, badge_col = "PC EXCLUSIVE", VIOLET

        # Aspect ratio visualizer: 16:9 inside 21:9 ultrawide
        d.rounded_rectangle(srect((66, 144, 794, 346)), radius=s(12), fill=(18, 24, 42), outline=CYAN, width=s(1.6))
        d.text((s(90), s(160)), "21:9 / 32:9 ULTRAWIDE CAMERA & SAFE HUD SCALING", font=fonts.get("bold", 15), fill=CYAN)
        d.rounded_rectangle(srect((100, 198, 760, 316)), radius=s(8), fill=(14, 28, 52), outline=VIOLET, width=s(2.0))
        d.rounded_rectangle(srect((230, 204, 630, 310)), radius=s(4), fill=(20, 44, 66), outline=EMERALD, width=s(1.6))
        d.text((s(348), s(248)), "CONSOLE 16:9 VIEW", font=fonts.get("monob", 15), fill=EMERALD)
        d.text((s(114), s(248)), "21:9 EXTRA", font=fonts.get("mono", 13), fill=VIOLET)
        d.text((s(648), s(248)), "FOV / HUD", font=fonts.get("mono", 13), fill=VIOLET)

        # AI Upscalers & Physics Decoupling
        d.rounded_rectangle(srect((66, 368, 418, 594)), radius=s(10), fill=(16, 32, 42), outline=EMERALD, width=s(1.5))
        d.text((s(88), s(386)), "DXR + AI UPSCALERS", font=fonts.get("bold", 15), fill=EMERALD)
        for ui, (ulbl, ucol) in enumerate([("Nvidia DLSS Frame Gen", EMERALD), ("AMD FSR 3 / XeSS", CORAL), ("Custom Ray Tracing Tiers", AMBER)]):
            uy = 426 + ui * 48
            d.rounded_rectangle(srect((88, uy, 396, uy + 36)), radius=s(6), fill=(14, 22, 36), outline=ucol, width=s(1.2))
            d.text((s(104), s(uy + 10)), ulbl, font=fonts.get("bold", 13), fill=ucol)

        d.rounded_rectangle(srect((442, 368, 794, 594)), radius=s(10), fill=(26, 22, 46), outline=MAGENTA, width=s(1.5))
        d.text((s(464), s(386)), "CONTROLS & FRAME PACING", font=fonts.get("bold", 15), fill=MAGENTA)
        items = [
            ("Mouse Aim Matrices", "Raw Input + Sensitivity Curves", CYAN),
            ("30 FPS -> 144+ FPS", "Decouple Physics from Render dt!", AMBER),
            ("BattlEye / Anti-Cheat", "Rockstar Launcher Verification", MAGENTA),
        ]
        for ii, (it1, it2, icol) in enumerate(items):
            iy = 422 + ii * 54
            d.text((s(464), s(iy)), it1, font=fonts.get("bold", 13), fill=icol)
            d.text((s(464), s(iy + 20)), it2, font=fonts.get("reg", 12), fill=TEXT_FG)

        m1 = ("Aspect", "21:9+", CYAN)
        m2 = ("Upscale", "DLSS/FSR", EMERALD)
        m3 = ("FPS Cap", "144+ Hz", MAGENTA)
        draw_panel_cards(d, fonts, "WHY IT LOOKS BETTER ON PC", [
            ("1. Scalable DXR Pipeline", "Ultra reflections + GI for 40/50 GPUs", EMERALD),
            ("2. Ultrawide Projection", "No stretched UI or broken cutscenes", CYAN),
            ("3. Physics Timestep Fix", "Remember Ep.2 teaser: dt-safe!", AMBER),
        ], -1)

    # BEAT 6 (04:30 - 05:30): Q1 2027 OUTLOOK, SAFE CHECKLIST & EPISODE 4 TEASER
    else:
        caption = "Wait safely for Q1 2027 official announcements! Never run fake cracked exes — Subscribe for Episode 4!"
        badge_text, badge_col = "STAY SAFE", EMERALD

        d.rounded_rectangle(srect((66, 144, 794, 412)), radius=s(12), fill=(14, 30, 42), outline=EMERALD, width=s(1.8))
        d.text((s(92), s(166)), "PC GAMER SURVIVAL CHECKLIST (NOV 2026)", font=fonts.get("bold", 16), fill=EMERALD)
        rules = [
            ("1. ONLY TRUST OFFICIAL LAUNCHERS", "Wait for rockstargames.com, Steam, or Epic — zero leaked EXEs!", CYAN),
            ("2. PREPARE FOR 200GB+ NVMe SSD", "PCIe 4.0 SSD + DirectStorage will matter way more than HDDs.", AMBER),
            ("3. EXPECT REAL DX12 OPTIMIZATION", "Rockstar takes extra months to avoid blurry Day-1 shader stutter.", MAGENTA),
        ]
        for ri, (rt, rs, rcol) in enumerate(rules):
            ry = 208 + ri * 64
            d.rounded_rectangle(srect((92, ry, 768, ry + 52)), radius=s(8), fill=(18, 28, 46), outline=rcol, width=s(1.3))
            d.text((s(110), s(ry + 8)), rt, font=fonts.get("bold", 14), fill=rcol)
            d.text((s(110), s(ry + 28)), rs, font=fonts.get("reg", 13), fill=TEXT_FG)

        d.rounded_rectangle(srect((66, 434, 794, 594)), radius=s(12), fill=(26, 20, 44), outline=VIOLET, width=s(1.8))
        d.text((s(92), s(454)), "COMING NEXT ON BUILDINTAMIL STUDIO", font=fonts.get("monob", 13), fill=VIOLET)
        d.text((s(92), s(486)), "Why Same Lerp Code Runs Slower at 30 FPS vs 144 FPS!", font=fonts.get("bold", 22), fill=TEXT_FG)
        d.text((s(92), s(526)), "Watch Ep.1 (Dot Product) & Ep.2 (Quaternions) • Subscribe for weekly Game Tech!", font=fonts.get("reg", 15), fill=CYAN)

        m1 = ("Target", "Q1 2027", AMBER)
        m2 = ("Storage", "200GB+", CYAN)
        m3 = ("Channel", "SUB NOW", EMERALD)
        draw_panel_cards(d, fonts, "BUILDINTAMIL STUDIO", [
            ("Weekly Tech + Math", "Real industry + engine intuition", CYAN),
            ("Watch Ep.1 & Ep.2", "Dot Product & Quaternions", EMERALD),
            ("buildintamil@gmail.com", "Drop your next topic in comments!", MAGENTA),
        ], -1)

    draw_beat_intro(d, fonts, beat, lt)
    draw_chrome_hud(d, fonts, t, beat, m1, m2, m3, badge_text, badge_col, caption)
    return img if out_size == (RW, RH) else img.resize(out_size, Image.Resampling.BILINEAR)


def synthesize_audio(wav_path: str, duration: float | None = None, sr: int = 44100) -> None:
    if duration is None:
        duration = TOTAL_DURATION
    n_samples = int(duration * sr)
    t_arr = np.arange(n_samples, dtype=np.float32) / sr
    bed = (0.018 * np.sin(2 * np.pi * 130.81 * t_arr) + 0.012 * np.sin(2 * np.pi * 196.0 * t_arr)).astype(np.float32)
    bed *= 0.65 + 0.35 * np.sin(2 * np.pi * 0.25 * t_arr)
    audio = bed.astype(np.float32)

    def add_chime(start_sec: float, freq: float, dur: float = 0.45, amp: float = 0.14) -> None:
        i0 = int(start_sec * sr)
        i1 = min(n_samples, i0 + int(dur * sr))
        if i1 <= i0:
            return
        lt = np.arange(i1 - i0, dtype=np.float32) / sr
        env = np.exp(-lt * 7.5) * np.minimum(1.0, lt / 0.012)
        audio[i0:i1] += amp * env * (np.sin(2 * np.pi * freq * lt) + 0.25 * np.sin(2 * np.pi * freq * 2.0 * lt))

    chime_freqs = (523.25, 659.25, 493.88, 659.25, 783.99, 880.0)
    for b in BEATS:
        add_chime(b.start + 0.05, chime_freqs[b.index % len(chime_freqs)])
        if b.index in SUB_SPLITS:
            add_chime(b.start + SUB_SPLITS[b.index], 783.99, amp=0.11)
        elif b.index == 0:
            add_chime(b.start + (b.end - b.start) * 0.50, 587.33, amp=0.11)

    fade = int(1.0 * sr)
    audio[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
    audio[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def apply_timings_json(path: str) -> None:
    global TOTAL_DURATION, BEATS, SUB_SPLITS
    with open(path, "r", encoding="utf-8") as f:
        payload = json.load(f)
    TOTAL_DURATION = float(payload["total_duration"])
    by_idx = {int(b["index"]): b for b in payload.get("beats", [])}
    new_beats: list[BeatInfo] = []
    new_splits: dict[int, float] = {}
    for b in BEATS:
        meta = by_idx.get(b.index)
        if meta:
            new_beats.append(BeatInfo(b.index, b.code, b.short_label, b.title, float(meta["start"]), float(meta["end"]), b.takeaway))
            if meta.get("sub_split") is not None:
                new_splits[b.index] = float(meta["sub_split"])
        else:
            new_beats.append(b)
    BEATS = new_beats
    SUB_SPLITS = new_splits


def main() -> None:
    parser = argparse.ArgumentParser(description="Render Episode 3 GTA 6 PC Porting storyboard video.")
    parser.add_argument("--fps", type=int, default=24)
    parser.add_argument("--res", choices=["720p", "1080p", "1440p"], default="1080p")
    parser.add_argument("--out", default="Ep03_GTA6_PCPorting_VisualStoryboard_1080p.mp4")
    parser.add_argument("--timings-json", default="", help="Optional Audio-First beat timings JSON")
    parser.add_argument("--preview-dir", default="")
    args = parser.parse_args()

    if args.timings_json:
        apply_timings_json(args.timings_json)

    out_size = {"720p": (1280, 720), "1080p": (1920, 1080), "1440p": (2560, 1440)}[args.res]
    fonts = Fonts()
    base = build_base_frame(fonts)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        names = (
            "ep3_b1_status.png",
            "ep3_b2_memory.png",
            "ep3_b3_shaders.png",
            "ep3_b4_storage.png",
            "ep3_b5_pctech.png",
            "ep3_b6_launch.png",
        )
        for b, fname in zip(BEATS, names):
            ts = b.start + 0.55 * (b.end - b.start)
            im = render_beat_frame(base, fonts, ts, out_size=out_size)
            p = os.path.join(args.preview_dir, fname)
            im.save(p)
            print("Saved preview:", p)
        return

    t0 = time.time()
    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    tmp_video = os.path.join(out_dir, "_tmp_ep3_v.mp4")
    tmp_audio = os.path.join(out_dir, "_tmp_ep3_a.wav")

    total_frames = int(round(TOTAL_DURATION * args.fps))
    writer = imageio_ffmpeg.write_frames(
        tmp_video,
        out_size,
        fps=args.fps,
        codec="libx264",
        pix_fmt_in="rgb24",
        pix_fmt_out="yuv420p",
        macro_block_size=1,
        output_params=["-crf", "15", "-preset", "fast", "-profile:v", "high", "-movflags", "+faststart"],
    )
    writer.send(None)
    for idx in range(total_frames):
        ts = idx / float(args.fps)
        frame = render_beat_frame(base, fonts, ts, out_size=out_size)
        writer.send(np.asarray(frame))
        if idx > 0 and idx % (args.fps * 60) == 0:
            print(f"Rendered {idx}/{total_frames} frames ({fmt_time(ts)} / {fmt_time(TOTAL_DURATION)}) in {time.time() - t0:.1f}s", flush=True)
    writer.close()

    synthesize_audio(tmp_audio, TOTAL_DURATION)
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            ffmpeg_exe, "-y", "-i", tmp_video, "-i", tmp_audio,
            "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
            "-movflags", "+faststart", "-shortest", args.out,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for p in (tmp_video, tmp_audio):
        if os.path.exists(p):
            os.remove(p)
    print(f"Done! {args.out} ({out_size[0]}x{out_size[1]}, {int(TOTAL_DURATION)}s @ {args.fps}fps) built in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
