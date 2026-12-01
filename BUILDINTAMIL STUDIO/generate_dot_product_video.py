"""Generate the 6:45 (405s) Episode 1 Dot Product storyboard video with vector visuals and audio cues."""

from __future__ import annotations

import argparse
import math
import os
import subprocess
import time
import wave
from dataclasses import dataclass
from typing import Callable

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Logical canvas size (16:9), rendered at AA_SCALE and downsampled for crisp anti-aliased vectors.
W, H = 1280, 720
AA_SCALE = 2
RW, RH = W * AA_SCALE, H * AA_SCALE

TOTAL_DURATION = 405.0  # 06:45 exact storyboard time synopsis

# Semantic palette (RGB tuples)
BG_PAGE = (11, 15, 25)
BG_PANEL = (15, 22, 37)
BG_STAGE = (9, 14, 26)
BORDER = (34, 48, 72)
GRID_MINOR = (20, 30, 48)
GRID_MAJOR = (38, 56, 86)

TEXT_FG = (241, 245, 249)
TEXT_MUTED = (148, 163, 184)
TEXT_DIM = (100, 116, 139)

CYAN = (34, 211, 238)       # Reference Vector A (Forward / Normal / Track)
AMBER = (251, 191, 36)      # Target Vector B (Player / Sun / Car)
EMERALD = (52, 211, 153)    # Positive / Safe / Boost
CORAL = (248, 113, 113)     # Negative / Danger / Bug
VIOLET = (167, 139, 250)    # 90 deg Orthogonal / Neutral
BLUE = (59, 130, 246)       # Player / Accent
GOLD = (250, 204, 21)       # Star / Sun

# Layout geometry in logical 1280x720 coordinates
STAGE_BOX = (24, 68, 836, 646)  # x1, y1, x2, y2 (812 x 578)
CX = (STAGE_BOX[0] + STAGE_BOX[2]) // 2  # 430
CY = (STAGE_BOX[1] + STAGE_BOX[3]) // 2  # 357
RADIUS = 155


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
    BeatInfo(0, "01", "HOOK", "1. The Blind Guard", 0.0, 30.0,
             "Distance alone cannot tell front from back. Games need direction alignment."),
    BeatInfo(1, "02", "SCORE", "2. Alignment Score", 30.0, 105.0,
             "Think of Dot Product as an alignment meter: +1 same, 0 at 90°, -1 opposite."),
    BeatInfo(2, "03", "SHADOW", "3. Flashlight Shadow", 105.0, 180.0,
             "Dot Product is B's shadow on A. Always normalize directions (length = 1)!"),
    BeatInfo(3, "04", "FORMULA", "4. Multiply & Add", 180.0, 255.0,
             "No sin() or cos() needed: a·b = ax·bx + ay·by (just 2 multiplies, 1 add)."),
    BeatInfo(4, "05", "3 GAMES", "5. 1 Formula, 3 Genres", 255.0, 360.0,
             "Swap what A and B mean to build Stealth AI, Sun Shaders, and Wrong-Way UI."),
    BeatInfo(5, "06", "SNEAK", "6. Play Test & Ep.2", 360.0, 405.0,
             "Next episode: use Dot Product with wall normals for smooth Bounce & Slide!"),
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
    return (s(box[0]), s(box[1]), s(box[2]), s(box[3]))


class Fonts:
    def __init__(self) -> None:
        base = r"C:\Windows\Fonts"
        self.sans_reg = os.path.join(base, "segoeui.ttf")
        self.sans_bold = os.path.join(base, "segoeuib.ttf")
        self.mono_bold = os.path.join(base, "consolab.ttf")
        self.mono_reg = os.path.join(base, "consola.ttf")
        self._cache: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}

    def get(self, kind: str, size: int) -> ImageFont.FreeTypeFont:
        key = (kind, size)
        if key not in self._cache:
            path = {
                "reg": self.sans_reg,
                "bold": self.sans_bold,
                "mono": self.mono_reg,
                "monob": self.mono_bold,
            }[kind]
            self._cache[key] = ImageFont.truetype(path, s(size))
        return self._cache[key]


def build_base_frame(fonts: Fonts) -> Image.Image:
    """Pre-render static background, grid, and panel chrome at 2x resolution."""
    img = Image.new("RGB", (RW, RH), BG_PAGE)
    d = ImageDraw.Draw(img, "RGBA")

    # Top synopsis bar background
    d.rectangle(srect((0, 0, W, 62)), fill=BG_PANEL)
    d.line((0, s(62), RW, s(62)), fill=BORDER, width=s(1.5))

    # Studio Brand Badge
    d.rounded_rectangle(srect((24, 13, 224, 49)), radius=s(6), fill=(21, 32, 54), outline=BORDER, width=s(1))
    d.text((s(34), s(21)), "BUILDINTAMIL STUDIO", font=fonts.get("bold", 12), fill=CYAN)
    d.text((s(182), s(21)), "EP.01", font=fonts.get("monob", 12), fill=AMBER)

    # Left stage container + grid
    d.rounded_rectangle(srect(STAGE_BOX), radius=s(10), fill=BG_STAGE, outline=BORDER, width=s(1.5))
    x1, y1, x2, y2 = STAGE_BOX
    step = 44
    for gx in range(CX % step, x2, step):
        if gx > x1:
            d.line((s(gx), s(y1 + 2), s(gx), s(y2 - 2)), fill=GRID_MINOR, width=s(1))
    for gy in range(CY % step, y2, step):
        if gy > y1:
            d.line((s(x1 + 2), s(gy), s(x2 - 2), s(gy)), fill=GRID_MINOR, width=s(1))
    # Major axes
    d.line((s(x1 + 4), s(CY), s(x2 - 4), s(CY)), fill=GRID_MAJOR, width=s(1.5))
    d.line((s(CX), s(y1 + 4), s(CX), s(y2 - 4)), fill=GRID_MAJOR, width=s(1.5))

    # Right panel cards chrome
    for box in ((852, 68, 1256, 148), (852, 158, 1256, 296), (852, 306, 1256, 530), (852, 540, 1256, 646)):
        d.rounded_rectangle(srect(box), radius=s(10), fill=BG_PANEL, outline=BORDER, width=s(1.5))

    # Bottom caption bar chrome
    d.rounded_rectangle(srect((24, 656, 1256, 708)), radius=s(8), fill=BG_PANEL, outline=BORDER, width=s(1.5))
    d.rounded_rectangle(srect((36, 668, 108, 696)), radius=s(5), fill=(26, 40, 68))
    d.text((s(45), s(675)), "SCRIPT", font=fonts.get("monob", 12), fill=CYAN)

    return img


def draw_arrow(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    color: tuple[int, int, int],
    width: float = 4.0,
    head: float = 14.0,
    glow: bool = True,
) -> None:
    dx, dy = x2 - x1, y2 - y1
    dist = math.hypot(dx, dy)
    if dist < 3.0:
        return
    ang = math.atan2(dy, dx)
    hx = x2 - math.cos(ang) * (head * 0.65)
    hy = y2 - math.sin(ang) * (head * 0.65)

    if glow:
        d.line((s(x1), s(y1), s(hx), s(hy)), fill=color + (55,), width=s(width * 2.5))
    d.line((s(x1), s(y1), s(hx), s(hy)), fill=color + (255,), width=s(width))

    p1 = (s(x2), s(y2))
    p2 = (s(x2 - math.cos(ang - 0.40) * head), s(y2 - math.sin(ang - 0.40) * head))
    p3 = (s(x2 - math.cos(ang + 0.40) * head), s(y2 - math.sin(ang + 0.40) * head))
    d.polygon([p1, p2, p3], fill=color + (255,))


def draw_dashed_line(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    color: tuple[int, int, int, int],
    width: float = 2.0,
    dash: float = 8.0,
    gap: float = 6.0,
) -> None:
    dx, dy = x2 - x1, y2 - y1
    dist = math.hypot(dx, dy)
    if dist < 1.0:
        return
    ux, uy = dx / dist, dy / dist
    pos = 0.0
    while pos < dist:
        end = min(dist, pos + dash)
        d.line(
            (s(x1 + ux * pos), s(y1 + uy * pos), s(x1 + ux * end), s(y1 + uy * end)),
            fill=color,
            width=s(width),
        )
        pos += dash + gap


def draw_dashed_circle(
    d: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    r: float,
    color: tuple[int, int, int, int],
    width: float = 1.6,
    segments: int = 48,
) -> None:
    for i in range(0, segments, 2):
        a0 = (i / segments) * math.tau
        a1 = ((i + 1) / segments) * math.tau
        d.line(
            (
                s(cx + math.cos(a0) * r),
                s(cy + math.sin(a0) * r),
                s(cx + math.cos(a1) * r),
                s(cy + math.sin(a1) * r),
            ),
            fill=color,
            width=s(width),
        )


def draw_wrapped_text(
    d: ImageDraw.ImageDraw,
    x: float,
    y: float,
    max_w: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, ...],
    line_h: float = 20.0,
) -> None:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        bbox = d.textbbox((0, 0), cand, font=font)
        if bbox[2] - bbox[0] <= s(max_w):
            cur = cand
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    for i, line in enumerate(lines[:3]):
        d.text((s(x), s(y + i * line_h)), line, font=font, fill=fill)


def draw_angle_arc(
    d: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    r: float,
    a0: float,
    a1: float,
    color: tuple[int, int, int],
) -> None:
    # Draw shortest arc between a0 and a1
    diff = (a1 - a0 + math.pi) % math.tau - math.pi
    steps = max(8, int(abs(diff) * 18))
    pts = []
    for i in range(steps + 1):
        ang = a0 + diff * (i / steps)
        pts.append((s(cx + math.cos(ang) * r), s(cy + math.sin(ang) * r)))
    if len(pts) > 1:
        d.line(pts, fill=color + (230,), width=s(2.5))


def draw_chrome_hud(
    d: ImageDraw.ImageDraw,
    fonts: Fonts,
    t: float,
    beat: BeatInfo,
    dot_val: float,
    angle_deg: float,
    badge_text: str,
    badge_color: tuple[int, int, int],
    caption: str,
) -> None:
    # Top 6-Beat Time Synopsis bar (x = 238 .. 1126, width = 888)
    x_start = 238.0
    total_w = 888.0
    for b in BEATS:
        seg_x1 = x_start + (b.start / TOTAL_DURATION) * total_w
        seg_x2 = x_start + (b.end / TOTAL_DURATION) * total_w - 4.0
        active = b.index == beat.index
        done = t >= b.end

        if active:
            fill = (24, 48, 78)
            outline = CYAN
            lbl_col = TEXT_FG
            time_col = CYAN
        elif done:
            fill = (16, 40, 38)
            outline = EMERALD
            lbl_col = EMERALD
            time_col = EMERALD
        else:
            fill = (18, 25, 42)
            outline = BORDER
            lbl_col = TEXT_MUTED
            time_col = TEXT_DIM

        d.rounded_rectangle(srect((seg_x1, 11, seg_x2, 46)), radius=s(5), fill=fill, outline=outline, width=s(1.2))
        seg_w = seg_x2 - seg_x1
        short_num = str(b.index + 1)
        txt = f"{short_num} {b.short_label}" if seg_w > 54 else b.short_label
        d.text((s(seg_x1 + 7), s(15)), txt, font=fonts.get("bold", 11), fill=lbl_col)
        d.text((s(seg_x1 + 7), s(30)), fmt_time(b.start), font=fonts.get("mono", 10), fill=time_col)

        # Progress fill bar directly below chapter pills
        d.rectangle(srect((seg_x1, 50, seg_x2, 55)), fill=(25, 35, 56))
        if done:
            d.rectangle(srect((seg_x1, 50, seg_x2, 55)), fill=EMERALD)
        elif active:
            frac = clamp((t - b.start) / (b.end - b.start), 0.0, 1.0)
            px = seg_x1 + (seg_x2 - seg_x1) * frac
            d.rectangle(srect((seg_x1, 50, px, 55)), fill=CYAN)

    # Top-right clock
    d.text((s(1140), s(20)), f"{fmt_time(t)} / {fmt_time(TOTAL_DURATION)}", font=fonts.get("monob", 15), fill=TEXT_FG)

    # Avoid signed "-0.00" flicker near 90 degrees
    disp_dot = 0.0 if abs(dot_val) < 0.005 else dot_val

    # Card 1: Beat Title + Live Status Badge
    d.text((s(870), s(82)), beat.title, font=fonts.get("bold", 19), fill=TEXT_FG)
    d.text((s(870), s(112)), f"TIME {fmt_time(beat.start)} - {fmt_time(beat.end)}", font=fonts.get("mono", 12), fill=TEXT_MUTED)
    bw = d.textbbox((0, 0), badge_text, font=fonts.get("monob", 12))[2] / AA_SCALE + 18
    d.rounded_rectangle(srect((1240 - bw, 108, 1240, 134)), radius=s(6), fill=badge_color + (40,), outline=badge_color, width=s(1.2))
    d.text((s(1240 - bw + 9), s(114)), badge_text, font=fonts.get("monob", 12), fill=badge_color)

    # Card 2: Big Live Dot Readout + Alignment Meter [-1 .. +1]
    d.text((s(870), s(170)), "DOT PRODUCT  (a · b)", font=fonts.get("bold", 12), fill=TEXT_MUTED)
    dot_col = EMERALD if disp_dot > 0.12 else (CORAL if disp_dot < -0.12 else VIOLET)
    sign = "+" if disp_dot >= 0 else ""
    d.text((s(870), s(192)), f"{sign}{disp_dot:.2f}", font=fonts.get("monob", 40), fill=dot_col)

    d.text((s(1098), s(170)), "ANGLE θ", font=fonts.get("bold", 12), fill=TEXT_MUTED)
    d.text((s(1098), s(196)), f"{int(round(angle_deg)):3d}°", font=fonts.get("monob", 30), fill=TEXT_FG)

    # Gauge bar [-1 .. +1]
    gx1, gx2, gy = 872, 1236, 260
    d.rounded_rectangle(srect((gx1, gy, gx2, gy + 10)), radius=s(5), fill=(26, 36, 58))
    mid_x = (gx1 + gx2) / 2
    d.line((s(mid_x), s(gy - 4), s(mid_x), s(gy + 14)), fill=VIOLET, width=s(2))
    norm_u = clamp((dot_val + 1.0) / 2.0, 0.0, 1.0)
    mx = lerp(gx1, gx2, norm_u)
    if dot_val >= 0:
        d.rectangle(srect((mid_x, gy + 1, mx, gy + 9)), fill=EMERALD)
    else:
        d.rectangle(srect((mx, gy + 1, mid_x, gy + 9)), fill=CORAL)
    d.ellipse(srect((mx - 8, gy - 3, mx + 8, gy + 13)), fill=dot_col, outline=TEXT_FG, width=s(1.5))

    d.text((s(gx1), s(274)), "-1.0 Opposite", font=fonts.get("mono", 11), fill=CORAL)
    d.text((s(mid_x - 16), s(274)), "0.0", font=fonts.get("mono", 11), fill=VIOLET)
    d.text((s(gx2 - 74), s(274)), "+1.0 Same", font=fonts.get("mono", 11), fill=EMERALD)

    # Card 4: Key Visual Takeaway
    d.text((s(870), s(552)), "CORE INSIGHT", font=fonts.get("bold", 12), fill=CYAN)
    draw_wrapped_text(d, 870, 575, 366, beat.takeaway, fonts.get("reg", 15), TEXT_FG, line_h=22)

    # Bottom Narration Cue
    d.text((s(122), s(672)), caption, font=fonts.get("reg", 16), fill=TEXT_FG)

    # Stage Beat Watermark Label
    d.rounded_rectangle(srect((38, 82, 315, 110)), radius=s(6), fill=(16, 24, 42, 220), outline=BORDER, width=s(1))
    d.text((s(49), s(89)), f"BEAT {beat.code}  •  {beat.title[3:].upper()}", font=fonts.get("monob", 12), fill=TEXT_MUTED)


def draw_beat_intro_overlay(d: ImageDraw.ImageDraw, fonts: Fonts, beat: BeatInfo, local_t: float) -> None:
    """Clean 1.8s floating chapter banner at the top of the vector stage."""
    if local_t > 2.2:
        return
    alpha_t = min(local_t / 0.35, 1.0) * (1.0 - max(0.0, (local_t - 1.7) / 0.5))
    a = int(clamp(alpha_t, 0.0, 1.0) * 235)
    if a < 8:
        return
    bx1, by1, bx2, by2 = CX - 220, 122, CX + 220, 174
    d.rounded_rectangle(srect((bx1, by1, bx2, by2)), radius=s(10), fill=(17, 26, 46, a), outline=CYAN + (a,), width=s(1.5))
    txt = f"{beat.title}   ({fmt_time(beat.start)} – {fmt_time(beat.end)})"
    tw = d.textbbox((0, 0), txt, font=fonts.get("bold", 16))[2] / AA_SCALE
    d.text((s(CX - tw / 2), s(138)), txt, font=fonts.get("bold", 16), fill=TEXT_FG + (a,))


# Precompute unit sphere normal grid for Beat 5B (Lighting Shader)
SPHERE_R = 112
_ys, _xs = np.mgrid[-SPHERE_R * AA_SCALE : SPHERE_R * AA_SCALE, -SPHERE_R * AA_SCALE : SPHERE_R * AA_SCALE]
_nx = _xs / float(SPHERE_R * AA_SCALE)
_ny = _ys / float(SPHERE_R * AA_SCALE)
_r2 = _nx * _nx + _ny * _ny
SPHERE_MASK = _r2 <= 1.0
SPHERE_NZ = np.sqrt(np.maximum(0.0, 1.0 - _r2))
SPHERE_NX = _nx
SPHERE_NY = _ny


def render_shaded_sphere(img: Image.Image, cx: int, cy: int, lx: float, ly: float, lz: float) -> None:
    """Shade a sphere directly using real dot(N, L) shader math via NumPy."""
    ndotl = np.maximum(0.0, SPHERE_NX * lx + SPHERE_NY * ly + SPHERE_NZ * lz)
    # Half-vector specular
    hx, hy, hz = lx, ly, lz + 1.0
    hn = math.sqrt(hx * hx + hy * hy + hz * hz) or 1.0
    ndoth = np.maximum(0.0, (SPHERE_NX * hx + SPHERE_NY * hy + SPHERE_NZ * hz) / hn)
    spec = np.power(ndoth, 28.0) * 0.45

    ambient = 0.10
    lit = ambient + 0.85 * ndotl
    r = np.clip((26 * lit + 250 * ndotl * 0.35 + 255 * spec), 0, 255).astype(np.uint8)
    g = np.clip((65 * lit + 190 * ndotl * 0.55 + 245 * spec), 0, 255).astype(np.uint8)
    b = np.clip((130 * lit + 95 * ndotl * 0.35 + 210 * spec), 0, 255).astype(np.uint8)

    patch = np.zeros((SPHERE_NX.shape[0], SPHERE_NX.shape[1], 4), dtype=np.uint8)
    patch[:, :, 0] = r
    patch[:, :, 1] = g
    patch[:, :, 2] = b
    patch[:, :, 3] = np.where(SPHERE_MASK, 255, 0).astype(np.uint8)

    sph = Image.fromarray(patch, "RGBA")
    img.paste(sph, (s(cx) - sph.width // 2, s(cy) - sph.height // 2), sph)


def render_beat_frame(base: Image.Image, fonts: Fonts, t: float, out_size: tuple[int, int] = (1920, 1080)) -> tuple[Image.Image, dict]:
    """Render one full frame at time t (seconds)."""
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    beat = BEATS[-1]
    for b in BEATS:
        if b.start <= t < b.end:
            beat = b
            break
    lt = t - beat.start

    dot_val = 1.0
    angle_deg = 0.0
    badge_text = "ACTIVE"
    badge_col = CYAN
    caption = ""

    # ------------------------------------------------------------------
    # BEAT 1 (0:00 - 0:30): THE HOOK — BLIND GUARD PROBLEM
    # ------------------------------------------------------------------
    if beat.index == 0:
        cone_rad = math.radians(80)
        thresh = math.cos(cone_rad / 2.0)
        use_dot_cone = lt >= 14.0

        # Choreograph player path: front approach (0..7), sneak behind (7..14 broken), sneak behind fixed (14..22), step into cone (22..30)
        if lt < 7.0:
            ang = lerp(-0.25, 0.15, smoothstep(lt / 7.0))
            dist = lerp(RADIUS * 1.45, RADIUS * 0.85, smoothstep(lt / 7.0))
            caption = "In most games, you test if a player is close: Distance < Radius."
        elif lt < 14.0:
            u = smoothstep((lt - 7.0) / 7.0)
            ang = lerp(math.pi * 0.85, math.pi * 0.96, u)
            dist = lerp(RADIUS * 1.45, RADIUS * 0.78, u)
            caption = "BUG: Sneak right behind the guard's back... Circle detection STILL catches you!"
        elif lt < 22.5:
            u = smoothstep((lt - 14.0) / 8.5)
            ang = lerp(math.pi * 0.80, -math.pi * 0.85, u)
            dist = lerp(RADIUS * 1.35, RADIUS * 0.76, math.sin(u * math.pi) * 0.8 + 0.2)
            caption = "Flip to Dot Product Cone: sneak along the exact same back path — 100% SAFE!"
        else:
            u = smoothstep((lt - 22.5) / 7.5)
            ang = lerp(-math.pi * 0.70, -0.18, u)
            dist = RADIUS * 0.88
            caption = "Step into the front cone (dot > cos 40°), and the guard instantly spots you!"

        px = CX + math.cos(ang) * dist
        py = CY + math.sin(ang) * dist
        dot_val = math.cos(ang)
        angle_deg = abs(math.degrees(math.atan2(math.sin(ang), math.cos(ang))))
        in_range = dist < RADIUS * 1.15
        spotted = (in_range and dot_val > thresh) if use_dot_cone else in_range

        # Draw zone
        zone_r = RADIUS * 1.15
        if not use_dot_cone:
            fill_c = CORAL + (48,) if spotted else BLUE + (28,)
            edge_c = CORAL if spotted else BLUE
            d.ellipse(srect((CX - zone_r, CY - zone_r, CX + zone_r, CY + zone_r)), fill=fill_c, outline=edge_c, width=s(2.5))
            if spotted and lt >= 9.0:
                pulse = 1.0 + 0.08 * math.sin(t * 14.0)
                d.ellipse(srect((CX - zone_r * pulse, CY - zone_r * pulse, CX + zone_r * pulse, CY + zone_r * pulse)), outline=CORAL + (130,), width=s(2))
        else:
            fill_c = CORAL + (55,) if spotted else EMERALD + (32,)
            edge_c = CORAL if spotted else EMERALD
            d.pieslice(srect((CX - zone_r, CY - zone_r, CX + zone_r, CY + zone_r)), -40, 40, fill=fill_c, outline=edge_c, width=s(2.5))

        # Arrows
        draw_arrow(d, CX, CY, CX + RADIUS * 0.9, CY, CYAN, width=4.5)
        draw_arrow(d, CX, CY, px, py, CORAL if spotted else AMBER, width=3.0)

        # Guard & Player nodes
        d.ellipse(srect((CX - 14, CY - 14, CX + 14, CY + 14)), fill=CYAN, outline=TEXT_FG, width=s(2))
        d.text((s(CX - 22), s(CY + 20)), "Guard A", font=fonts.get("bold", 13), fill=CYAN)

        p_col = CORAL if spotted else EMERALD
        d.ellipse(srect((px - 11, py - 11, px + 11, py + 11)), fill=p_col, outline=TEXT_FG, width=s(2))
        d.text((s(px - 22), s(py - 28)), "Player", font=fonts.get("bold", 13), fill=p_col)

        badge_text = "SPOTTED!" if spotted else "SAFE / HIDDEN"
        badge_col = CORAL if spotted else EMERALD

        # Card 3: Comparison
        d.text((s(870), s(318)), "DETECTION COMPARISON", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        c1_outline = CORAL if not use_dot_cone else BORDER
        c2_outline = EMERALD if use_dot_cone else BORDER
        d.rounded_rectangle(srect((870, 344, 1238, 422)), radius=s(8), fill=(35, 22, 32) if not use_dot_cone else (18, 25, 40), outline=c1_outline, width=s(1.5))
        d.text((s(884), s(354)), "1. Circle Check:  dist < R", font=fonts.get("bold", 14), fill=CORAL if not use_dot_cone else TEXT_MUTED)
        d.text((s(884), s(380)), "Fails! Catches players standing behind.", font=fonts.get("reg", 13), fill=TEXT_MUTED)

        d.rounded_rectangle(srect((870, 434, 1238, 514)), radius=s(8), fill=(18, 38, 38) if use_dot_cone else (18, 25, 40), outline=c2_outline, width=s(1.5))
        d.text((s(884), s(444)), "2. Dot Cone:  dot(A, B) > cos(40°)", font=fonts.get("bold", 14), fill=EMERALD if use_dot_cone else TEXT_MUTED)
        d.text((s(884), s(470)), "Checks front facing cone only!", font=fonts.get("reg", 13), fill=TEXT_FG if use_dot_cone else TEXT_MUTED)

    # ------------------------------------------------------------------
    # BEAT 2 (0:30 - 1:45): ALIGNMENT SCORE (-1 TO +1)
    # ------------------------------------------------------------------
    elif beat.index == 1:
        # Choreography over 75s
        if lt < 12.0:
            ang = ease_in_out(lt, 2.0, 10.0, -0.35, 0.0)
            caption = "Strip away the game art. Look at two unit arrows: Cyan A and Yellow B."
        elif lt < 28.0:
            ang = ease_in_out(lt, 12.0, 22.0, 0.0, -math.pi / 2)
            caption = "Rotate B up to 90°: zero overlap! The alignment score lands on exactly 0.00."
        elif lt < 44.0:
            ang = ease_in_out(lt, 28.0, 38.0, -math.pi / 2, -math.pi)
            caption = "Point B completely opposite (180°): the alignment score hits -1.00."
        elif lt < 62.0:
            ang = ease_in_out(lt, 44.0, 60.0, -math.pi, -math.tau)
            caption = "Keep orbiting past 270° (0.00 again!) all the way back to +1.00."
        else:
            ang = ease_in_out(lt, 62.0, 72.0, 0.0, -0.60)
            caption = "No math jargon yet: Dot Product simply scores how aligned two directions are."

        draw_dashed_circle(d, CX, CY, RADIUS, BORDER + (200,), width=2.0)

        # Landmark dots on unit circle
        for lm_ang, lm_lbl, lm_col in ((0.0, "+1", EMERALD), (-math.pi / 2, "0", VIOLET), (math.pi, "-1", CORAL), (math.pi / 2, "0", VIOLET)):
            lx = CX + math.cos(lm_ang) * (RADIUS + 26)
            ly = CY + math.sin(lm_ang) * (RADIUS + 26)
            d.text((s(lx - 10), s(ly - 8)), lm_lbl, font=fonts.get("monob", 14), fill=lm_col)

        bx, by = math.cos(ang), math.sin(ang)
        dot_val = bx
        angle_deg = abs(math.degrees(math.atan2(by, bx)))

        # Orthogonal right-angle box when near 90°
        if abs(dot_val) < 0.07:
            sq = 22
            sy = -1 if by < 0 else 1
            d.line((s(CX + sq), s(CY), s(CX + sq), s(CY + sq * sy), s(CX), s(CY + sq * sy)), fill=VIOLET, width=s(2.5))

        arc_col = EMERALD if dot_val > 0.15 else (CORAL if dot_val < -0.15 else VIOLET)
        draw_angle_arc(d, CX, CY, 44, 0.0, ang, arc_col)
        draw_arrow(d, CX, CY, CX + RADIUS, CY, CYAN, width=5.0)
        draw_arrow(d, CX, CY, CX + bx * RADIUS, CY + by * RADIUS, AMBER, width=5.0)

        d.text((s(CX + RADIUS + 12), s(CY + 14)), "A", font=fonts.get("bold", 15), fill=CYAN)
        d.text((s(CX + bx * (RADIUS + 14) - 6), s(CY + by * (RADIUS + 14) - 10)), "B", font=fonts.get("bold", 15), fill=AMBER)

        if dot_val > 0.2:
            badge_text, badge_col = "SAME DIRECTION", EMERALD
        elif dot_val < -0.2:
            badge_text, badge_col = "OPPOSITE", CORAL
        else:
            badge_text, badge_col = "90° BLIND SPOT", VIOLET

        # Card 3: 3 Landmark Locks
        d.text((s(870), s(318)), "THE 3 LANDMARK ANGLES", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        rows = [
            ("0°   (Same Way)", "+1.00", abs(dot_val - 1.0) < 0.12, EMERALD),
            ("90°  (Perpendicular)", "0.00", abs(dot_val) < 0.12, VIOLET),
            ("180° (Opposite)", "-1.00", abs(dot_val + 1.0) < 0.12, CORAL),
        ]
        for idx, (r_lbl, r_val, hit, r_col) in enumerate(rows):
            ry = 348 + idx * 58
            d.rounded_rectangle(srect((870, ry, 1238, ry + 48)), radius=s(7), fill=r_col + (35,) if hit else (18, 25, 40), outline=r_col if hit else BORDER, width=s(1.5))
            d.text((s(886), s(ry + 14)), r_lbl, font=fonts.get("bold", 14), fill=TEXT_FG if hit else TEXT_MUTED)
            d.text((s(1172), s(ry + 14)), r_val, font=fonts.get("monob", 15), fill=r_col)

    # ------------------------------------------------------------------
    # BEAT 3 (1:45 - 3:00): FLASHLIGHT SHADOW (PROJECTION)
    # ------------------------------------------------------------------
    elif beat.index == 2:
        norm_on = lt >= 58.0
        if lt < 20.0:
            ang = ease_in_out(lt, 2.0, 18.0, -0.45, -1.15)
            blen = 1.0
            caption = "Imagine a flashlight shining straight down onto A: it casts a shadow!"
        elif lt < 40.0:
            ang = ease_in_out(lt, 20.0, 36.0, -1.15, -2.45)
            blen = 1.0
            caption = "At 90°, the shadow shrinks to a single dot (0). Past 90°, it flips negative!"
        elif lt < 58.0:
            ang = -0.60
            blen = ease_in_out(lt, 40.0, 50.0, 1.0, 1.65)
            caption = "TRAP: Stretch B longer (1.65×) and the shadow shoots past +1.0 — breaking thresholds!"
        else:
            ang = ease_in_out(lt, 58.0, 72.0, -0.60, -0.35)
            blen = ease_in_out(lt, 58.0, 63.0, 1.65, 1.0)
            caption = "FIX: Call B.normalized (length = 1) so the shadow always stays cleanly in [-1, +1]."

        bx, by = math.cos(ang) * blen, math.sin(ang) * blen
        dot_val = bx
        angle_deg = abs(math.degrees(math.atan2(by, bx)))

        # Flashlight rays top banner
        for rx in range(CX - 180, CX + 200, 44):
            draw_arrow(d, rx, 138, rx, 174, (253, 224, 71), width=2.0, head=7.0, glow=False)
        d.text((s(CX - 76), s(114)), "FLASHLIGHT RAYS", font=fonts.get("monob", 12), fill=GOLD)

        draw_dashed_circle(d, CX, CY, RADIUS, BORDER + (180,), width=1.6)
        # Extended axis guideline
        d.line((s(CX - RADIUS * 1.45), s(CY), s(CX + RADIUS * 1.55), s(CY)), fill=GRID_MAJOR, width=s(2))

        tx, ty = CX + bx * RADIUS, CY + by * RADIUS
        sx = CX + bx * RADIUS

        # Vertical drop shadow ray
        draw_dashed_line(d, tx, ty, sx, CY, TEXT_MUTED + (200,), width=2.2)

        # Glowing Shadow segment
        sh_col = EMERALD if dot_val >= 0 else CORAL
        if abs(dot_val) > 1.02:
            sh_col = AMBER
        d.line((s(CX), s(CY), s(sx), s(CY)), fill=sh_col + (75,), width=s(20))
        d.line((s(CX), s(CY), s(sx), s(CY)), fill=sh_col + (255,), width=s(10))

        draw_arrow(d, CX, CY, CX + RADIUS, CY, CYAN, width=4.0)
        draw_arrow(d, CX, CY, tx, ty, AMBER, width=4.5)
        d.ellipse(srect((sx - 6, CY - 6, sx + 6, CY + 6)), fill=sh_col, outline=TEXT_FG, width=s(1.5))
        d.text((s(clamp(sx - 44, 50, 710)), s(CY + 20)), f"Shadow = {dot_val:+.2f}", font=fonts.get("monob", 14), fill=sh_col)

        is_bug = blen > 1.05
        badge_text = "BUG: |B| > 1" if is_bug else ("B.normalized" if norm_on else "PROJECTION")
        badge_col = CORAL if is_bug else (EMERALD if norm_on else CYAN)

        # Card 3: Length & Formula Proof
        d.text((s(870), s(318)), "GEOMETRIC FORMULA", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((870, 344, 1238, 404)), radius=s(7), fill=(18, 26, 44), outline=BORDER, width=s(1))
        d.text((s(886), s(356)), "a · b  =  |A| × |B| × cos(θ)", font=fonts.get("monob", 16), fill=TEXT_FG)
        d.text((s(886), s(380)), f"= 1.00 × {blen:.2f} × cos({int(round(angle_deg))}°)", font=fonts.get("mono", 12), fill=TEXT_MUTED)

        # Vector B length bar
        d.text((s(870), s(422)), f"Vector |B| Length:  {blen:.2f}", font=fonts.get("bold", 14), fill=CORAL if is_bug else AMBER)
        d.rounded_rectangle(srect((870, 448, 1238, 464)), radius=s(5), fill=(25, 34, 52))
        bw_len = clamp(blen / 1.75, 0.0, 1.0) * 368
        d.rounded_rectangle(srect((870, 448, 870 + bw_len, 464)), radius=s(5), fill=CORAL if is_bug else EMERALD)
        # Unit marker at 1.0
        u1x = 870 + (1.0 / 1.75) * 368
        d.line((s(u1x), s(442), s(u1x), s(470)), fill=CYAN, width=s(2))
        d.text((s(u1x - 12), s(474)), "1.0", font=fonts.get("mono", 11), fill=CYAN)
        if norm_on:
            d.rounded_rectangle(srect((870, 494, 1238, 522)), radius=s(6), fill=EMERALD + (35,), outline=EMERALD, width=s(1))
            d.text((s(886), s(500)), "FIX APPLIED: Vector B.normalized", font=fonts.get("monob", 13), fill=EMERALD)

    # ------------------------------------------------------------------
    # BEAT 4 (3:00 - 4:15): MULTIPLY & ADD (ax*bx + ay*by)
    # ------------------------------------------------------------------
    elif beat.index == 3:
        ax_m, ay_m = 0.80, 0.60  # Math coordinates (Y up)
        if lt < 18.0:
            ang = ease_in_out(lt, 2.0, 16.0, -0.64, -0.35)
            caption = "Tilt A to (0.8, 0.6) on the grid. Forget angles — look at X and Y coordinates!"
        elif lt < 45.0:
            ang = ease_in_out(lt, 18.0, 42.0, -0.35, -2.21)
            caption = "Multiply matching axes: (ax × bx) + (ay × by). Watch the two bars add up!"
        elif lt < 62.0:
            # Special cancellation angle: perpendicular to (0.8, 0.6) is (-0.6, 0.8) => math angle ~126.87 deg => screen -2.214 rad
            ang = ease_in_out(lt, 45.0, 52.0, -2.21, -2.2143)
            caption = "Magic check at 90°: (+0.48) + (-0.48) cancels out to EXACTLY 0.00!"
        else:
            ang = ease_in_out(lt, 62.0, 72.0, -2.2143, -0.95)
            caption = "2 multiplies + 1 add. Zero cos() calls — that's why games run it effortlessly!"

        bx_m = math.cos(ang)
        by_m = -math.sin(ang)  # Convert screen Y-down to math Y-up
        term_x = ax_m * bx_m
        term_y = ay_m * by_m
        dot_val = term_x + term_y
        angle_deg = math.degrees(math.acos(clamp(dot_val, -1.0, 1.0)))

        a_tip = (CX + ax_m * RADIUS, CY - ay_m * RADIUS)
        b_tip = (CX + bx_m * RADIUS, CY - by_m * RADIUS)

        draw_dashed_circle(d, CX, CY, RADIUS, BORDER + (150,), width=1.5)
        draw_dashed_line(d, a_tip[0], a_tip[1], a_tip[0], CY, CYAN + (130,), width=1.8)
        draw_dashed_line(d, a_tip[0], a_tip[1], CX, a_tip[1], CYAN + (130,), width=1.8)
        draw_dashed_line(d, b_tip[0], b_tip[1], b_tip[0], CY, AMBER + (130,), width=1.8)
        draw_dashed_line(d, b_tip[0], b_tip[1], CX, b_tip[1], AMBER + (130,), width=1.8)

        draw_arrow(d, CX, CY, a_tip[0], a_tip[1], CYAN, width=4.5)
        draw_arrow(d, CX, CY, b_tip[0], b_tip[1], AMBER, width=4.5)

        a_lbl_x = CX + ax_m * (RADIUS + 26) - 24
        a_lbl_y = CY - ay_m * (RADIUS + 24) - 8
        b_lbl_x = clamp(CX + bx_m * (RADIUS + 34) - 54, 44, 675)
        b_lbl_y = clamp(CY - by_m * (RADIUS + 24) - 8, 118, 616)
        d.text((s(a_lbl_x), s(a_lbl_y)), f"A=({ax_m:.1f}, {ay_m:.1f})", font=fonts.get("monob", 13), fill=CYAN)
        d.text((s(b_lbl_x), s(b_lbl_y)), f"B=({bx_m:.2f}, {by_m:.2f})", font=fonts.get("monob", 13), fill=AMBER)

        badge_text = "ORTHOGONAL 0!" if abs(dot_val) < 0.04 else "2 MUL + 1 ADD"
        badge_col = VIOLET if abs(dot_val) < 0.04 else CYAN

        # Card 3: Live Multiply & Add Visual Bars
        disp_sum = 0.0 if abs(dot_val) < 0.005 else dot_val
        sum_col = EMERALD if disp_sum > 0.02 else (CORAL if disp_sum < -0.02 else VIOLET)
        d.text((s(870), s(318)), "COMPONENT MULTIPLY & ADD", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        items = [
            (f"ax·bx = {ax_m:.2f} × {bx_m:+.2f}", term_x, CYAN, 348),
            (f"ay·by = {ay_m:.2f} × {by_m:+.2f}", term_y, AMBER, 404),
            ("SUM   = a·b", disp_sum, sum_col, 464),
        ]
        for lbl, val, col, ry in items:
            d.text((s(870), s(ry)), lbl, font=fonts.get("mono", 13), fill=TEXT_FG)
            d.text((s(1174), s(ry)), f"{val:+.2f}", font=fonts.get("monob", 14), fill=col)
            # Zero-centered horizontal bar
            bx1, bx2, by0 = 870, 1236, ry + 22
            d.rounded_rectangle(srect((bx1, by0, bx2, by0 + 12)), radius=s(4), fill=(24, 34, 54))
            mid = (bx1 + bx2) / 2
            d.line((s(mid), s(by0 - 2), s(mid), s(by0 + 14)), fill=TEXT_MUTED, width=s(1.5))
            bar_w = clamp(val, -1.0, 1.0) * ((bx2 - bx1) / 2)
            if bar_w >= 0:
                d.rectangle(srect((mid, by0 + 1, mid + bar_w, by0 + 11)), fill=col)
            else:
                d.rectangle(srect((mid + bar_w, by0 + 1, mid, by0 + 11)), fill=col)

    # ------------------------------------------------------------------
    # BEAT 5 (4:15 - 6:00): 1 FORMULA, 3 GAME GENRES (35s each)
    # ------------------------------------------------------------------
    elif beat.index == 4:
        sub_idx = 0 if lt < 35.0 else (1 if lt < 70.0 else 2)
        st = lt - sub_idx * 35.0

        # 5A: Stealth Vision Cone
        if sub_idx == 0:
            fov_deg = 70.0 + 35.0 * math.sin(st * 0.28)
            fov_rad = math.radians(fov_deg)
            thresh = math.cos(fov_rad / 2.0)
            ang = ease_in_out(st, 0.0, 35.0, -2.4, 2.2)
            dot_val = math.cos(ang)
            angle_deg = abs(math.degrees(math.atan2(math.sin(ang), math.cos(ang))))
            caught = dot_val > thresh

            cone_r = RADIUS * 1.2
            d.pieslice(
                srect((CX - cone_r, CY - cone_r, CX + cone_r, CY + cone_r)),
                -fov_deg / 2,
                fov_deg / 2,
                fill=CORAL + (55,) if caught else EMERALD + (30,),
                outline=CORAL if caught else EMERALD,
                width=s(2.5),
            )
            px = CX + math.cos(ang) * RADIUS * 0.95
            py = CY + math.sin(ang) * RADIUS * 0.95
            draw_arrow(d, CX, CY, CX + RADIUS * 0.85, CY, CYAN, width=4.0)
            draw_arrow(d, CX, CY, px, py, CORAL if caught else AMBER, width=3.0)
            d.ellipse(srect((CX - 12, CY - 12, CX + 12, CY + 12)), fill=CYAN)
            d.ellipse(srect((px - 10, py - 10, px + 10, py + 10)), fill=CORAL if caught else EMERALD)

            badge_text = "IN CONE!" if caught else "OUTSIDE FOV"
            badge_col = CORAL if caught else EMERALD
            caption = "Genre 1 — Stealth AI: compare dot(Forward, ToPlayer) against cos(FOV / 2)."
            eq_txt = f"dot > cos({int(round(fov_deg / 2))}°) = {thresh:.2f}"
            g_metric = f"FOV: {int(round(fov_deg))}°  |  {'DETECTED' if caught else 'SAFE'}"

        # 5B: Sun & Shader Lighting
        elif sub_idx == 1:
            ang = ease_in_out(st, 0.0, 35.0, -0.35, -math.tau - 0.35)
            lx, ly, lz = math.cos(ang) * 0.92, math.sin(ang) * 0.92, 0.38
            render_shaded_sphere(img, CX, CY, lx, ly, lz)

            # Fixed surface normal N at upper-right rim (45 deg)
            nx, ny = 0.707, -0.707
            sx, sy = CX + nx * SPHERE_R, CY + ny * SPHERE_R
            draw_arrow(d, sx, sy, sx + nx * 62, sy + ny * 62, CYAN, width=3.5)
            draw_arrow(d, sx, sy, sx + lx * 62, sy + ly * 62, AMBER, width=3.0)

            sun_x, sun_y = CX + math.cos(ang) * (RADIUS * 1.18), CY + math.sin(ang) * (RADIUS * 1.18)
            d.ellipse(srect((sun_x - 18, sun_y - 18, sun_x + 18, sun_y + 18)), fill=GOLD + (65,))
            d.ellipse(srect((sun_x - 12, sun_y - 12, sun_x + 12, sun_y + 12)), fill=GOLD, outline=TEXT_FG, width=s(1.5))
            d.text((s(sun_x - 18), s(sun_y - 34)), "Sun L", font=fonts.get("bold", 12), fill=GOLD)
            d.text((s(sx + nx * 66), s(sy + ny * 66 - 6)), "Normal N", font=fonts.get("bold", 12), fill=CYAN)

            raw_dot = nx * math.cos(ang) + ny * math.sin(ang)
            dot_val = max(0.0, raw_dot)
            angle_deg = math.degrees(math.acos(clamp(raw_dot, -1.0, 1.0)))
            badge_text = f"LIT {int(round(dot_val * 100))}%" if dot_val > 0.05 else "NIGHT SIDE"
            badge_col = GOLD if dot_val > 0.05 else BLUE
            caption = "Genre 2 — 3D Lighting Shaders: surface brightness is literally max(0, dot(Normal, Sun))."
            eq_txt = "Light = max(0, dot(N, L))"
            g_metric = f"Pixel Brightness: {int(round(dot_val * 100))}%"

        # 5C: Racing Wrong-Way Check
        else:
            trk_ang = -0.38
            tx_v, ty_v = math.cos(trk_ang), math.sin(trk_ang)
            # Draw diagonal road
            d.line((s(CX - tx_v * 260), s(CY - ty_v * 260), s(CX + tx_v * 260), s(CY + ty_v * 260)), fill=(28, 38, 58), width=s(94))
            draw_dashed_line(d, CX - tx_v * 240, CY - ty_v * 240, CX + tx_v * 240, CY + ty_v * 240, TEXT_MUTED + (140,), width=2.5, dash=18, gap=14)

            if st < 11.0:
                car_ang = trk_ang + 0.35 * math.sin(st * 1.4)
            elif st < 25.0:
                car_ang = ease_in_out(st, 11.0, 17.0, trk_ang, trk_ang + math.pi)
            else:
                car_ang = ease_in_out(st, 25.0, 32.0, trk_ang + math.pi, trk_ang)

            cx_v, cy_v = math.cos(car_ang), math.sin(car_ang)
            dot_val = tx_v * cx_v + ty_v * cy_v
            angle_deg = math.degrees(math.acos(clamp(dot_val, -1.0, 1.0)))
            ok = dot_val >= 0.0

            draw_arrow(d, CX, CY, CX + tx_v * RADIUS, CY + ty_v * RADIUS, CYAN, width=4.0)
            draw_arrow(d, CX, CY, CX + cx_v * RADIUS * 0.85, CY + cy_v * RADIUS * 0.85, EMERALD if ok else CORAL, width=4.5)
            d.text((s(CX + tx_v * RADIUS + 10), s(CY + ty_v * RADIUS)), "Track T", font=fonts.get("bold", 13), fill=CYAN)

            if not ok:
                d.rounded_rectangle(srect((CX - 115, 130, CX + 115, 172)), radius=s(8), fill=CORAL + (210,))
                d.text((s(CX - 82), s(141)), "WRONG WAY!", font=fonts.get("monob", 22), fill=(255, 255, 255))

            badge_text = "FORWARD OK" if ok else "WRONG WAY!"
            badge_col = EMERALD if ok else CORAL
            caption = "Genre 3 — Racing Games: if dot(CarForward, TrackDir) < 0, flash WRONG WAY!"
            eq_txt = "wrongWay = dot(Car, Track) < 0"
            g_metric = "Status: BOOST ENABLED" if ok else "Status: TURN AROUND!"

        # Card 3: 3-Genre Selector
        d.text((s(870), s(318)), "ONE LINE -> 3 GAME GENRES", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        genres = [
            ("5A  Stealth Vision Cone", "4:15", sub_idx == 0),
            ("5B  Sun / Shader Lighting", "4:50", sub_idx == 1),
            ("5C  Racing Wrong-Way UI", "5:25", sub_idx == 2),
        ]
        for idx, (g_name, g_ts, active) in enumerate(genres):
            ry = 342 + idx * 42
            d.rounded_rectangle(srect((870, ry, 1238, ry + 34)), radius=s(6), fill=CYAN + (32,) if active else (18, 25, 40), outline=CYAN if active else BORDER, width=s(1.2))
            d.text((s(884), s(ry + 8)), g_name, font=fonts.get("bold", 13), fill=TEXT_FG if active else TEXT_MUTED)
            d.text((s(1184), s(ry + 8)), g_ts, font=fonts.get("mono", 12), fill=CYAN if active else TEXT_DIM)

        d.rounded_rectangle(srect((870, 472, 1238, 520)), radius=s(6), fill=(18, 28, 48), outline=BORDER, width=s(1))
        d.text((s(884), s(478)), eq_txt, font=fonts.get("monob", 13), fill=AMBER)
        d.text((s(884), s(498)), g_metric, font=fonts.get("mono", 12), fill=TEXT_FG)

    # ------------------------------------------------------------------
    # BEAT 6 (6:00 - 6:45): SNEAK CHALLENGE + EPISODE 2 TEASER
    # ------------------------------------------------------------------
    else:
        if lt < 28.0:
            # Sneak puzzle replay: guard sweeps front-right (-50°..+50°), player sneaks around behind (-145°) to reach Goal!
            guard_ang = 0.85 * math.sin(lt * 0.65 - 0.8)
            fov_deg = 75.0
            fov_rad = math.radians(fov_deg)
            thresh = math.cos(fov_rad / 2.0)

            u = smoothstep(lt / 24.0)
            # Safe stealth path behind guard: starts bottom-right (+1.65 rad) -> bottom-left (+2.55) -> back (-2.60) -> top-left goal (-2.35 rad)
            path_ang = lerp(1.65, 3.93, u)  # 3.93 rad == -2.35 rad (top-left behind guard)
            path_r = lerp(RADIUS * 1.15, RADIUS * 1.05, math.sin(u * math.pi) * 0.5 + 0.5)
            px = CX + math.cos(path_ang) * path_r
            py = CY + math.sin(path_ang) * path_r
            gx_star, gy_star = CX + math.cos(3.93) * RADIUS, CY + math.sin(3.93) * RADIUS

            dist_g = math.hypot(px - CX, py - CY) or 1.0
            gfx, gfy = math.cos(guard_ang), math.sin(guard_ang)
            dot_val = gfx * ((px - CX) / dist_g) + gfy * ((py - CY) / dist_g)
            angle_deg = math.degrees(math.acos(clamp(dot_val, -1.0, 1.0)))
            cone_r = RADIUS * 1.25
            spotted = (dist_g < cone_r) and (dot_val > thresh)
            won = (not spotted) and (lt >= 23.5)

            d.pieslice(
                srect((CX - cone_r, CY - cone_r, CX + cone_r, CY + cone_r)),
                math.degrees(guard_ang) - fov_deg / 2,
                math.degrees(guard_ang) + fov_deg / 2,
                fill=CORAL + (48,) if spotted else EMERALD + (34,),
                outline=CORAL if spotted else EMERALD,
                width=s(2.5),
            )
            draw_arrow(d, CX, CY, CX + gfx * RADIUS * 0.9, CY + gfy * RADIUS * 0.9, CYAN, width=4.0)
            d.ellipse(srect((CX - 12, CY - 12, CX + 12, CY + 12)), fill=CYAN)

            # Goal star
            d.ellipse(srect((gx_star - 16, gy_star - 16, gx_star + 16, gy_star + 16)), fill=GOLD + (70,))
            d.ellipse(srect((gx_star - 10, gy_star - 10, gx_star + 10, gy_star + 10)), fill=EMERALD if won else GOLD, outline=TEXT_FG, width=s(1.5))
            d.text((s(gx_star - 18), s(gy_star - 36)), "GOAL" if not won else "WIN!", font=fonts.get("bold", 12), fill=EMERALD if won else GOLD)

            # Player
            p_col = CORAL if spotted else (EMERALD if won else BLUE)
            d.ellipse(srect((px - 10, py - 10, px + 10, py + 10)), fill=p_col, outline=TEXT_FG, width=s(2))
            d.text((s(px - 20), s(py + 18)), "Player", font=fonts.get("bold", 12), fill=TEXT_FG)

            badge_text = "SPOTTED!" if spotted else ("GOAL REACHED!" if won else "STEALTH SAFE")
            badge_col = CORAL if spotted else EMERALD
            caption = "Final Play Test: stay in the guard's blind spot (dot < cos 37.5°) to win!"

            d.text((s(870), s(318)), "STEALTH MISSION LOG", font=fonts.get("bold", 12), fill=TEXT_MUTED)
            d.rounded_rectangle(srect((870, 344, 1238, 434)), radius=s(7), fill=(18, 36, 38), outline=EMERALD, width=s(1.2))
            d.text((s(886), s(356)), f"Guard Threshold:  {thresh:.2f}", font=fonts.get("monob", 14), fill=TEXT_FG)
            d.text((s(886), s(382)), f"Current dot(G, P): {dot_val:+.2f}", font=fonts.get("monob", 14), fill=CORAL if spotted else EMERALD)
            d.text((s(886), s(408)), "Result: UNDETECTED!" if not won else "MISSION COMPLETE!", font=fonts.get("bold", 13), fill=GOLD if won else EMERALD)
        else:
            # 6:28 - 6:45: Episode 2 Teaser — Wall Reflection & Bounce
            wall_y = CY + 65
            d.line((s(CX - 250), s(wall_y), s(CX + 250), s(wall_y)), fill=TEXT_MUTED, width=s(5))
            draw_arrow(d, CX, wall_y, CX, wall_y - 110, CYAN, width=4.0)
            d.text((s(CX + 10), s(wall_y - 110)), "Wall Normal N", font=fonts.get("bold", 13), fill=CYAN)

            # Incoming V & Reflected R
            vx, vy = 155, 115
            draw_arrow(d, CX - vx, wall_y - vy, CX, wall_y, AMBER, width=4.5)
            prog = smoothstep((lt - 28.0) / 8.0)
            draw_arrow(d, CX, wall_y, CX + vx * prog, wall_y - vy * prog, EMERALD, width=4.5)
            # Wall slide arrow
            draw_arrow(d, CX, wall_y, CX + vx * prog, wall_y, VIOLET, width=3.5)

            d.text((s(CX - vx - 18), s(wall_y - vy - 20)), "Incoming V", font=fonts.get("bold", 13), fill=AMBER)
            d.text((s(CX + vx - 20), s(wall_y - vy - 20)), "Bounce R", font=fonts.get("bold", 13), fill=EMERALD)
            d.text((s(CX + vx - 30), s(wall_y + 14)), "Wall Slide", font=fonts.get("bold", 13), fill=VIOLET)

            dot_val = -0.60
            angle_deg = 127.0
            badge_text = "EP.02 TEASER"
            badge_col = VIOLET
            caption = "Next Episode: Use Dot Product to bounce bullets & slide smoothly along walls!"

            d.text((s(870), s(318)), "COMING IN EPISODE 2", font=fonts.get("bold", 12), fill=VIOLET)
            d.rounded_rectangle(srect((870, 344, 1238, 456)), radius=s(7), fill=(26, 22, 46), outline=VIOLET, width=s(1.2))
            d.text((s(886), s(358)), "R = V - 2 * dot(V, N) * N", font=fonts.get("monob", 15), fill=EMERALD)
            d.text((s(886), s(390)), "Subscribe to BuildInTamil Studio", font=fonts.get("bold", 14), fill=TEXT_FG)
            d.text((s(886), s(418)), "buildintamil@gmail.com", font=fonts.get("mono", 13), fill=CYAN)

    draw_beat_intro_overlay(d, fonts, beat, lt)
    draw_chrome_hud(d, fonts, t, beat, dot_val, angle_deg, badge_text, badge_col, caption)

    out = img if out_size == (RW, RH) else img.resize(out_size, Image.Resampling.BILINEAR)
    return out, {"beat": beat.index, "dot": dot_val}


def synthesize_audio(wav_path: str, duration: float = TOTAL_DURATION, sr: int = 44100) -> None:
    """Create a subtle ambient pulse + crisp UI chime track synchronized to the 6-beat timeline."""
    n_samples = int(duration * sr)
    t_arr = np.arange(n_samples, dtype=np.float32) / sr

    # Soft C-minor / Eb ambient bed (very gentle -26 dB)
    bed = (
        0.022 * np.sin(2 * np.pi * 130.81 * t_arr)
        + 0.015 * np.sin(2 * np.pi * 196.00 * t_arr)
        + 0.010 * np.sin(2 * np.pi * 233.08 * t_arr)
    )
    # Slow breathing LFO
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

    # Chapter transition chimes at exact time synopsis boundaries
    for ts, fq in ((0.05, 523.25), (30.0, 587.33), (105.0, 659.25), (180.0, 783.99), (255.0, 659.25), (290.0, 698.46), (325.0, 783.99), (360.0, 880.00)):
        add_chime(ts, fq, dur=0.55, amp=0.14)

    # Key pedagogical cues
    add_chime(11.5, 311.13, dur=0.22, amp=0.12)   # Beat 1 bug alert
    add_chime(14.0, 659.25, dur=0.35, amp=0.12)   # Beat 1 fixed cone
    add_chime(52.0, 587.33, dur=0.40, amp=0.12)   # Beat 2 90 deg lock
    add_chime(68.0, 440.00, dur=0.40, amp=0.12)   # Beat 2 180 deg lock
    add_chime(152.0, 349.23, dur=0.35, amp=0.12)  # Beat 3 un-normalized warning
    add_chime(163.0, 783.99, dur=0.45, amp=0.13)  # Beat 3 normalized fix
    add_chime(231.0, 659.25, dur=0.50, amp=0.13)  # Beat 4 90 deg cancellation
    add_chime(383.5, 1046.5, dur=0.65, amp=0.15)  # Beat 6 goal reached!

    # Smooth fade in/out
    fade = int(1.0 * sr)
    audio[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
    audio[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main() -> None:
    parser = argparse.ArgumentParser(description="Render Episode 1 Dot Product storyboard video.")
    parser.add_argument("--fps", type=int, default=24, help="Output video FPS (default: 24)")
    parser.add_argument("--res", choices=["720p", "1080p", "1440p"], default="1080p", help="Output resolution (default: 1080p)")
    parser.add_argument("--out", default="Ep01_DotProduct_VisualStoryboard_1080p.mp4", help="Output MP4 path")
    parser.add_argument("--preview-dir", default="", help="If set, render 6 keyframe PNGs only and exit")
    args = parser.parse_args()

    out_size = {"720p": (1280, 720), "1080p": (1920, 1080), "1440p": (2560, 1440)}[args.res]
    fonts = Fonts()
    base = build_base_frame(fonts)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        samples = [
            ("beat1_hook.png", 12.0),
            ("beat2_score.png", 52.0),
            ("beat3_shadow.png", 156.0),
            ("beat4_formula.png", 232.0),
            ("beat5_lighting.png", 304.0),
            ("beat6_sneak.png", 384.5),
        ]
        for fname, ts in samples:
            frame, _ = render_beat_frame(base, fonts, ts, out_size=out_size)
            p = os.path.join(args.preview_dir, fname)
            frame.save(p)
            print("Saved preview:", p)
        return

    t0 = time.time()
    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    tmp_video = os.path.join(out_dir, "_tmp_video_only.mp4")
    tmp_audio = os.path.join(out_dir, "_tmp_audio.wav")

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
        frame, _ = render_beat_frame(base, fonts, ts, out_size=out_size)
        writer.send(np.asarray(frame))
        if idx > 0 and idx % (args.fps * 60) == 0:
            print(f"Rendered {idx}/{total_frames} frames ({fmt_time(ts)} / {fmt_time(TOTAL_DURATION)}) in {time.time() - t0:.1f}s", flush=True)

    writer.close()

    print("Synthesizing audio track...")
    synthesize_audio(tmp_audio, TOTAL_DURATION)

    print("Muxing audio + video...")
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            ffmpeg_exe,
            "-y",
            "-i",
            tmp_video,
            "-i",
            tmp_audio,
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-movflags",
            "+faststart",
            "-shortest",
            args.out,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    for tmp in (tmp_video, tmp_audio):
        if os.path.exists(tmp):
            os.remove(tmp)

    print(f"Done! {args.out} ({out_size[0]}x{out_size[1]}, {TOTAL_DURATION:.0f}s @ {args.fps}fps) built in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
