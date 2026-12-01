"""Generate the 6:30 (390s) Episode 2 video: Gimbal Lock vs Quaternions (1080p vector + 3D stage)."""

from __future__ import annotations

import argparse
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
TOTAL_DURATION = 390.0  # 06:30 exact storyboard time synopsis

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
BLUE = (59, 130, 246)
GOLD = (250, 204, 21)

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
    BeatInfo(0, "01", "HOOK", "1. The Broken Space Jet", 0.0, 30.0,
             "At Pitch = 90°, Euler X-Y-Z rings collide and lose an entire 3D steering axis."),
    BeatInfo(1, "02", "RINGS", "2. Nested Rings Trap", 30.0, 105.0,
             "Euler breaks because 3 rotations happen sequentially in a parent-child chain."),
    BeatInfo(2, "03", "SKEWER", "3. 1 Skewer Instead of 3", 105.0, 180.0,
             "Any 3D orientation is just ONE skewer axis plus ONE twist angle θ—zero lock!"),
    BeatInfo(3, "04", "XYZW", "4. Inside (x, y, z, w)", 180.0, 255.0,
             "(x, y, z) stores the skewer direction; w = cos(θ/2) stores how much you spun."),
    BeatInfo(4, "05", "SLERP", "5. Lerp Wobble vs Slerp", 255.0, 345.0,
             "Euler Lerp loops the long way around; Quaternion.Slerp glides the shortest arc."),
    BeatInfo(5, "06", "RULES", "6. Unity Rules & Ep.3", 345.0, 390.0,
             "Store Quaternions in code, show XYZ in Inspector, and always blend with Slerp!"),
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


# --- 3D Vector & Quaternion Math ---
def norm3(v: tuple[float, float, float]) -> tuple[float, float, float]:
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) or 1.0
    return (v[0] / l, v[1] / l, v[2] / l)


def rot_x(v: tuple[float, float, float], a: float) -> tuple[float, float, float]:
    c, sn = math.cos(a), math.sin(a)
    return (v[0], v[1] * c - v[2] * sn, v[1] * sn + v[2] * c)


def rot_y(v: tuple[float, float, float], a: float) -> tuple[float, float, float]:
    c, sn = math.cos(a), math.sin(a)
    return (v[0] * c + v[2] * sn, v[1], -v[0] * sn + v[2] * c)


def rot_z(v: tuple[float, float, float], a: float) -> tuple[float, float, float]:
    c, sn = math.cos(a), math.sin(a)
    return (v[0] * c - v[1] * sn, v[0] * sn + v[1] * c, v[2])


def apply_euler_yxz(v: tuple[float, float, float], p_deg: float, y_deg: float, r_deg: float) -> tuple[float, float, float]:
    out = rot_z(v, math.radians(r_deg))
    out = rot_x(out, math.radians(p_deg))
    out = rot_y(out, math.radians(y_deg))
    return out


def q_from_axis_angle(axis: tuple[float, float, float], rad: float) -> tuple[float, float, float, float]:
    ux, uy, uz = norm3(axis)
    sn = math.sin(rad / 2.0)
    return (ux * sn, uy * sn, uz * sn, math.cos(rad / 2.0))


def q_mul(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    )


def q_norm(q: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    l = math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) or 1.0
    return (q[0] / l, q[1] / l, q[2] / l, q[3] / l)


def q_rot_vec(q: tuple[float, float, float, float], v: tuple[float, float, float]) -> tuple[float, float, float]:
    qx, qy, qz, qw = q
    uv = (qy * v[2] - qz * v[1], qz * v[0] - qx * v[2], qx * v[1] - qy * v[0])
    uuv = (qy * uv[2] - qz * uv[1], qz * uv[0] - qx * uv[2], qx * uv[1] - qy * uv[0])
    return (v[0] + 2.0 * (qw * uv[0] + uuv[0]), v[1] + 2.0 * (qw * uv[1] + uuv[1]), v[2] + 2.0 * (qw * uv[2] + uuv[2]))


def q_from_euler_yxz(p_deg: float, y_deg: float, r_deg: float) -> tuple[float, float, float, float]:
    qy = q_from_axis_angle((0.0, 1.0, 0.0), math.radians(y_deg))
    qx = q_from_axis_angle((1.0, 0.0, 0.0), math.radians(p_deg))
    qz = q_from_axis_angle((0.0, 0.0, 1.0), math.radians(r_deg))
    return q_norm(q_mul(qy, q_mul(qx, qz)))


def q_slerp(a: tuple[float, float, float, float], b: tuple[float, float, float, float], t: float) -> tuple[float, float, float, float]:
    ax, ay, az, aw = q_norm(a)
    bx, by, bz, bw = q_norm(b)
    dot = ax * bx + ay * by + az * bz + aw * bw
    if dot < 0.0:
        bx, by, bz, bw = -bx, -by, -bz, -bw
        dot = -dot
    if dot > 0.9995:
        return q_norm((ax + t * (bx - ax), ay + t * (by - ay), az + t * (bz - az), aw + t * (bw - aw)))
    th0 = math.acos(clamp(dot, -1.0, 1.0))
    th = th0 * t
    sin0 = math.sin(th0)
    s0 = math.cos(th) - (dot * math.sin(th)) / sin0
    s1 = math.sin(th) / sin0
    return (s0 * ax + s1 * bx, s0 * ay + s1 * by, s0 * az + s1 * bz, s0 * aw + s1 * bw)


def proj3(v: tuple[float, float, float], cam_yaw: float = -0.48, cam_pitch: float = 0.34, scale: float = 540.0) -> tuple[float, float, float]:
    c = rot_y(v, cam_yaw)
    c = rot_x(c, cam_pitch)
    z_cam = 4.3 - c[2]
    f = scale / max(1.2, z_cam)
    return (CX + c[0] * f, CY - c[1] * f, c[2])


def build_base_frame(fonts: Fonts) -> Image.Image:
    img = Image.new("RGB", (RW, RH), BG_PAGE)
    d = ImageDraw.Draw(img, "RGBA")

    d.rectangle(srect((0, 0, W, 62)), fill=BG_PANEL)
    d.line((0, s(62), RW, s(62)), fill=BORDER, width=s(1.5))

    d.rounded_rectangle(srect((24, 13, 224, 49)), radius=s(6), fill=(21, 32, 54), outline=BORDER, width=s(1))
    d.text((s(34), s(21)), "BUILDINTAMIL STUDIO", font=fonts.get("bold", 12), fill=CYAN)
    d.text((s(182), s(21)), "EP.02", font=fonts.get("monob", 12), fill=AMBER)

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


def draw_3d_floor(d: ImageDraw.ImageDraw, cam_yaw: float, cam_pitch: float) -> None:
    for g in (-1.6, -0.8, 0.0, 0.8, 1.6):
        a = proj3((g, -1.05, -1.6), cam_yaw, cam_pitch)
        b = proj3((g, -1.05, 1.6), cam_yaw, cam_pitch)
        d.line((s(a[0]), s(a[1]), s(b[0]), s(b[1])), fill=GRID_MAJOR + (110,), width=s(1.2))
        c = proj3((-1.6, -1.05, g), cam_yaw, cam_pitch)
        e = proj3((1.6, -1.05, g), cam_yaw, cam_pitch)
        d.line((s(c[0]), s(c[1]), s(e[0]), s(e[1])), fill=GRID_MAJOR + (110,), width=s(1.2))


def draw_3d_ring(d: ImageDraw.ImageDraw, pts3: list[tuple[float, float, float]], color: tuple[int, int, int], width: float, cam_yaw: float, cam_pitch: float, dashed: bool = False) -> None:
    pts2 = [proj3(p3, cam_yaw, cam_pitch) for p3 in pts3]
    for i in range(len(pts2) - 1):
        if dashed and i % 2 == 1:
            continue
        d.line((s(pts2[i][0]), s(pts2[i][1]), s(pts2[i + 1][0]), s(pts2[i + 1][1])), fill=color + (230,), width=s(width))


def draw_3d_line(d: ImageDraw.ImageDraw, p1: tuple[float, float, float], p2: tuple[float, float, float], color: tuple[int, int, int], width: float, cam_yaw: float, cam_pitch: float, arrow: bool = False) -> None:
    a = proj3(p1, cam_yaw, cam_pitch)
    b = proj3(p2, cam_yaw, cam_pitch)
    d.line((s(a[0]), s(a[1]), s(b[0]), s(b[1])), fill=color + (65,), width=s(width * 2.2))
    d.line((s(a[0]), s(a[1]), s(b[0]), s(b[1])), fill=color + (255,), width=s(width))
    if arrow:
        ang = math.atan2(b[1] - a[1], b[0] - a[0])
        hs = 13.0
        p_tip = (s(b[0]), s(b[1]))
        p_l = (s(b[0] - math.cos(ang - 0.42) * hs), s(b[1] - math.sin(ang - 0.42) * hs))
        p_r = (s(b[0] - math.cos(ang + 0.42) * hs), s(b[1] - math.sin(ang + 0.42) * hs))
        d.polygon([p_tip, p_l, p_r], fill=color + (255,))


SHIP_VERTS = [
    (0.0, 0.0, 0.94),
    (-0.70, -0.06, -0.58),
    (0.70, -0.06, -0.58),
    (0.0, 0.23, -0.42),
    (0.0, -0.10, -0.52),
]
SHIP_FACES = [
    ((0, 1, 3), 0.95),
    ((0, 3, 2), 0.78),
    ((0, 4, 1), 0.44),
    ((0, 2, 4), 0.36),
    ((1, 4, 3), 0.56),
    ((3, 4, 2), 0.50),
]


def draw_ship(d: ImageDraw.ImageDraw, rot_fn, cam_yaw: float, cam_pitch: float, rgb_base: tuple[int, int, int] = (56, 189, 248)) -> None:
    p2 = [proj3(rot_fn(v), cam_yaw, cam_pitch) for v in SHIP_VERTS]
    sorted_faces = sorted(
        SHIP_FACES,
        key=lambda f: (p2[f[0][0]][2] + p2[f[0][1]][2] + p2[f[0][2]][2]) / 3.0,
    )
    for idxs, shade in sorted_faces:
        poly = [(s(p2[i][0]), s(p2[i][1])) for i in idxs]
        col = (int(rgb_base[0] * shade), int(rgb_base[1] * shade), int(rgb_base[2] * shade), 240)
        d.polygon(poly, fill=col, outline=TEXT_FG + (220,), width=s(1.2))
    nose = rot_fn((0.0, 0.0, 0.94))
    tip = rot_fn((0.0, 0.0, 1.38))
    draw_3d_line(d, nose, tip, CYAN, 3.0, cam_yaw, cam_pitch, arrow=True)


def ring_pts(fn, rad: float, steps: int = 64) -> list[tuple[float, float, float]]:
    return [fn((i / steps) * math.tau, rad) for i in range(steps + 1)]


def draw_wrapped_text(d: ImageDraw.ImageDraw, x: float, y: float, max_w: float, text: str, font: ImageFont.FreeTypeFont, fill: tuple[int, ...], lh: float = 22.0) -> None:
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
    for i, ln in enumerate(lines[:3]):
        d.text((s(x), s(y + i * lh)), ln, font=font, fill=fill)


def draw_chrome_hud(
    d: ImageDraw.ImageDraw,
    fonts: Fonts,
    t: float,
    beat: BeatInfo,
    m1: tuple[str, str],
    m2: tuple[str, str],
    m3: tuple[str, str],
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
        fill = (24, 48, 78) if active else ((16, 40, 38) if done else (18, 25, 42))
        outline = CYAN if active else (EMERALD if done else BORDER)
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

    # Card 1: Beat Title + Status Badge
    d.text((s(870), s(82)), beat.title, font=fonts.get("bold", 19), fill=TEXT_FG)
    d.text((s(870), s(112)), f"TIME {fmt_time(beat.start)} - {fmt_time(beat.end)}", font=fonts.get("mono", 12), fill=TEXT_MUTED)
    bw = d.textbbox((0, 0), badge_text, font=fonts.get("monob", 12))[2] / AA_SCALE + 18
    d.rounded_rectangle(srect((1240 - bw, 108, 1240, 134)), radius=s(6), fill=badge_col + (40,), outline=badge_col, width=s(1.2))
    d.text((s(1240 - bw + 9), s(114)), badge_text, font=fonts.get("monob", 12), fill=badge_col)

    # Card 2: 3-Metric HUD Strip
    d.text((s(870), s(170)), "LIVE ROTATION STATE", font=fonts.get("bold", 12), fill=TEXT_MUTED)
    cols = ((870, m1), (994, m2), (1118, m3))
    for cx_m, (lbl, val) in cols:
        d.rounded_rectangle(srect((cx_m, 198, cx_m + 114, 276)), radius=s(7), fill=(18, 28, 48), outline=BORDER, width=s(1))
        d.text((s(cx_m + 10), s(208)), lbl, font=fonts.get("bold", 11), fill=TEXT_MUTED)
        d.text((s(cx_m + 10), s(234)), val, font=fonts.get("monob", 22), fill=TEXT_FG)

    # Card 4: Core Insight
    d.text((s(870), s(552)), "CORE INSIGHT", font=fonts.get("bold", 12), fill=CYAN)
    draw_wrapped_text(d, 870, 575, 366, beat.takeaway, fonts.get("reg", 15), TEXT_FG, lh=22)

    # Bottom Script Bar
    d.text((s(122), s(672)), caption, font=fonts.get("reg", 16), fill=TEXT_FG)
    d.rounded_rectangle(srect((38, 82, 330, 110)), radius=s(6), fill=(16, 24, 42, 220), outline=BORDER, width=s(1))
    d.text((s(49), s(89)), f"BEAT {beat.code}  •  {beat.title[3:].upper()}", font=fonts.get("monob", 12), fill=TEXT_MUTED)


def draw_beat_intro(d: ImageDraw.ImageDraw, fonts: Fonts, beat: BeatInfo, lt: float) -> None:
    if lt > 2.2:
        return
    a = int(clamp(min(lt / 0.35, 1.0) * (1.0 - max(0.0, (lt - 1.7) / 0.5)), 0.0, 1.0) * 235)
    if a < 8:
        return
    d.rounded_rectangle(srect((CX - 220, 122, CX + 220, 174)), radius=s(10), fill=(17, 26, 46, a), outline=CYAN + (a,), width=s(1.5))
    txt = f"{beat.title}   ({fmt_time(beat.start)} – {fmt_time(beat.end)})"
    tw = d.textbbox((0, 0), txt, font=fonts.get("bold", 16))[2] / AA_SCALE
    d.text((s(CX - tw / 2), s(138)), txt, font=fonts.get("bold", 16), fill=TEXT_FG + (a,))


def draw_skewered_ship(
    d: ImageDraw.ImageDraw,
    axis: tuple[float, float, float],
    q: tuple[float, float, float, float],
    ship_col: tuple[int, int, int],
    cam_yaw: float,
    cam_pitch: float,
) -> None:
    """Draw the golden skewer entering from behind and protruding toward the viewer."""
    front_sign = 1.0 if proj3(axis, cam_yaw, cam_pitch)[2] >= 0.0 else -1.0
    back_end = (-front_sign * axis[0] * 1.65, -front_sign * axis[1] * 1.65, -front_sign * axis[2] * 1.65)
    front_mid = (front_sign * axis[0] * 0.28, front_sign * axis[1] * 0.28, front_sign * axis[2] * 0.28)
    front_end = (front_sign * axis[0] * 1.65, front_sign * axis[1] * 1.65, front_sign * axis[2] * 1.65)
    draw_3d_line(d, (0.0, 0.0, 0.0), back_end, AMBER, 4.0, cam_yaw, cam_pitch, arrow=(front_sign < 0.0))
    draw_ship(d, lambda v: q_rot_vec(q, v), cam_yaw, cam_pitch, ship_col)
    draw_3d_line(d, front_mid, front_end, AMBER, 4.2, cam_yaw, cam_pitch, arrow=(front_sign > 0.0))


def render_beat_frame(base: Image.Image, fonts: Fonts, t: float, out_size: tuple[int, int] = (1920, 1080)) -> Image.Image:
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    beat = BEATS[-1]
    for b in BEATS:
        if b.start <= t < b.end:
            beat = b
            break
    lt = t - beat.start

    cam_yaw = -0.48 + 0.10 * math.sin(t * 0.25)
    cam_pitch = 0.34
    if not (beat.index == 5 and lt >= 27.0):
        draw_3d_floor(d, cam_yaw, cam_pitch)

    m1, m2, m3 = ("Pitch X", "0°"), ("Yaw Y", "0°"), ("Roll Z", "0°")
    badge_text, badge_col = "ACTIVE", CYAN
    caption = ""

    # BEAT 1 (0:00 - 0:30): THE BROKEN SPACE JET
    if beat.index == 0:
        if lt < 8.0:
            p_deg = ease_in_out(lt, 1.0, 7.5, -15.0, -90.0)
            y_deg, r_deg, qmode = 20.0, 0.0, False
            caption = "Fly a 3D space jet with normal X-Y-Z angles... until you pitch straight up to 90°."
        elif lt < 19.0:
            p_deg = -90.0
            qmode = False
            if lt < 13.5:
                y_deg = ease_in_out(lt, 8.0, 13.5, 20.0, 95.0)
                r_deg = 0.0
            else:
                y_deg = 95.0
                r_deg = ease_in_out(lt, 13.5, 19.0, 0.0, 75.0)
            caption = "GIMBAL LOCK! Green Yaw and Blue Roll spin the EXACT SAME WAY — 1 axis is lost!"
        else:
            p_deg, qmode = -90.0, True
            y_deg = ease_in_out(lt, 19.0, 24.5, 0.0, 55.0)
            r_deg = ease_in_out(lt, 24.5, 30.0, 0.0, 80.0)
            caption = "Switch to Quaternions: rudder left/right and wing roll stay completely independent!"

        locked = abs(abs(p_deg) - 90.0) <= 5.0
        draw_3d_ring(d, ring_pts(lambda a, r: rot_y((math.cos(a) * r, 0.0, math.sin(a) * r), math.radians(y_deg)), 1.38), EMERALD, 3.0, cam_yaw, cam_pitch)
        draw_3d_ring(d, ring_pts(lambda a, r: rot_y(rot_x((0.0, math.cos(a) * r, math.sin(a) * r), math.radians(p_deg)), math.radians(y_deg)), 1.18), CORAL, 3.0, cam_yaw, cam_pitch)
        roll_col = AMBER if (locked and not qmode) else BLUE
        draw_3d_ring(d, ring_pts(lambda a, r: apply_euler_yxz((math.cos(a) * r, math.sin(a) * r, 0.0), p_deg, y_deg, r_deg), 0.98), roll_col, 3.5 if locked else 2.5, cam_yaw, cam_pitch, dashed=locked and not qmode)

        if qmode:
            q = q_norm(q_mul(q_from_axis_angle((1, 0, 0), math.radians(p_deg)), q_mul(q_from_axis_angle((0, 1, 0), math.radians(y_deg)), q_from_axis_angle((0, 0, 1), math.radians(r_deg)))))
            draw_ship(d, lambda v: q_rot_vec(q, v), cam_yaw, cam_pitch, (52, 211, 153))
            badge_text, badge_col = "QUATERNION OK", EMERALD
        else:
            draw_ship(d, lambda v: apply_euler_yxz(v, p_deg, y_deg, r_deg), cam_yaw, cam_pitch, (248, 113, 113) if locked else (56, 189, 248))
            badge_text, badge_col = ("GIMBAL LOCK!", CORAL) if locked else ("3 AXES FREE", CYAN)

        m1 = ("Pitch X", f"{int(round(-p_deg))}°")
        m2 = ("Yaw Y", f"{int(round(y_deg))}°")
        m3 = ("Roll Z", f"{int(round(r_deg))}°")

        d.text((s(870), s(318)), "STEERING STATUS", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((870, 344, 1238, 422)), radius=s(8), fill=(35, 22, 32) if (locked and not qmode) else (18, 28, 44), outline=CORAL if (locked and not qmode) else BORDER, width=s(1.5))
        d.text((s(884), s(356)), "Euler XYZ (3 Nested Rings)", font=fonts.get("bold", 14), fill=CORAL if not qmode else TEXT_MUTED)
        d.text((s(884), s(384)), "Locks at Pitch = ±90°!" if not qmode else "Inactive", font=fonts.get("reg", 13), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((870, 434, 1238, 514)), radius=s(8), fill=(18, 38, 38) if qmode else (18, 25, 40), outline=EMERALD if qmode else BORDER, width=s(1.5))
        d.text((s(884), s(446)), "Quaternion (x, y, z, w)", font=fonts.get("bold", 14), fill=EMERALD if qmode else TEXT_MUTED)
        d.text((s(884), s(474)), "All 3 local directions free!", font=fonts.get("reg", 13), fill=TEXT_FG if qmode else TEXT_MUTED)

    # BEAT 2 (0:30 - 1:45): NESTED RINGS TRAP
    elif beat.index == 1:
        if lt < 25.0:
            p_deg = ease_in_out(lt, 2.0, 22.0, 0.0, -90.0)
            y_deg, r_deg = 25.0, 0.0
            caption = "Why did it lock? Euler applies Parent Yaw -> Child Pitch -> Grandchild Roll in order."
        elif lt < 55.0:
            p_deg = -90.0
            y_deg = ease_in_out(lt, 25.0, 40.0, 25.0, 120.0)
            r_deg = ease_in_out(lt, 40.0, 55.0, 0.0, 95.0)
            caption = "Pitching X to 90° folds the Blue Roll ring flat onto the Green Yaw ring!"
        else:
            p_deg = ease_in_out(lt, 55.0, 72.0, -90.0, -15.0)
            y_deg, r_deg = 30.0, 15.0
            caption = "Unfold Pitch back down and your 3rd axis returns. The parent-child chain is the bug."

        locked = abs(abs(p_deg) - 90.0) <= 6.0
        draw_3d_ring(d, ring_pts(lambda a, r: rot_y((math.cos(a) * r, 0.0, math.sin(a) * r), math.radians(y_deg)), 1.42), EMERALD, 3.2, cam_yaw, cam_pitch)
        draw_3d_ring(d, ring_pts(lambda a, r: rot_y(rot_x((0.0, math.cos(a) * r, math.sin(a) * r), math.radians(p_deg)), math.radians(y_deg)), 1.20), CORAL, 3.2, cam_yaw, cam_pitch)
        draw_3d_ring(d, ring_pts(lambda a, r: apply_euler_yxz((math.cos(a) * r, math.sin(a) * r, 0.0), p_deg, y_deg, r_deg), 0.98), AMBER if locked else BLUE, 3.5, cam_yaw, cam_pitch, dashed=locked)

        draw_3d_line(d, (0, -1.45, 0), (0, 1.45, 0), EMERALD, 2.5, cam_yaw, cam_pitch, arrow=True)
        z_ax = apply_euler_yxz((0, 0, 1.25), p_deg, y_deg, r_deg)
        draw_3d_line(d, (-z_ax[0], -z_ax[1], -z_ax[2]), z_ax, AMBER if locked else BLUE, 3.5, cam_yaw, cam_pitch, arrow=True)

        m1 = ("Pitch X", f"{int(round(-p_deg))}°")
        m2 = ("Free Axes", "2 (LOCK)" if locked else "3 FREE")
        m3 = ("Overlap", "100%" if locked else "0%")
        badge_text, badge_col = ("RINGS COLLIDED", CORAL) if locked else ("HIERARCHY", CYAN)

        d.text((s(870), s(318)), "PARENT -> CHILD CHAIN", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        chain = [("1. Outer Green Ring (Yaw Y)", EMERALD), ("2. Middle Red Ring (Pitch X)", CORAL), ("3. Inner Blue Ring (Roll Z)", AMBER if locked else BLUE)]
        for i, (cn, cc) in enumerate(chain):
            ry = 346 + i * 56
            d.rounded_rectangle(srect((870, ry, 1238, ry + 44)), radius=s(7), fill=(18, 28, 46), outline=cc, width=s(1.4))
            d.text((s(886), s(ry + 13)), cn, font=fonts.get("bold", 14), fill=cc)

    # BEAT 3 (1:45 - 3:00): 1 SKEWER INSTEAD OF 3 RINGS
    elif beat.index == 2:
        if lt < 35.0:
            ax_yaw, ax_pitch = 0.55, 0.45
            theta = ease_in_out(lt, 2.0, 34.0, 0.0, 360.0)
            caption = "Delete the 3 rings! Drive ONE golden skewer axis straight through the jet and twist!"
        else:
            ax_yaw = ease_in_out(lt, 35.0, 58.0, 0.55, -0.85)
            ax_pitch = ease_in_out(lt, 35.0, 58.0, 0.45, 0.80)
            theta = ease_in_out(lt, 35.0, 72.0, 0.0, 540.0) % 360.0
            caption = "Tilt the skewer ANYWHERE in 3D space—no parent rings exist, so it NEVER locks!"

        axis = norm3((math.sin(ax_yaw), math.sin(ax_pitch), math.cos(ax_yaw) * math.cos(ax_pitch)))
        q = q_from_axis_angle(axis, math.radians(theta))
        draw_skewered_ship(d, axis, q, (56, 189, 248), cam_yaw, cam_pitch)

        m1 = ("Spin θ", f"{int(round(theta))}°")
        m2 = ("Axis X", f"{axis[0]:+.2f}")
        m3 = ("Axis Y", f"{axis[1]:+.2f}")
        badge_text, badge_col = "1 SKEWER SPIN", EMERALD

        d.text((s(870), s(318)), "AXIS-ANGLE REPRESENTATION", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((870, 346, 1238, 444)), radius=s(8), fill=(18, 32, 48), outline=AMBER, width=s(1.4))
        d.text((s(886), s(360)), f"Skewer u = ({axis[0]:+.2f}, {axis[1]:+.2f}, {axis[2]:+.2f})", font=fonts.get("monob", 14), fill=AMBER)
        d.text((s(886), s(396)), f"Twist Angle θ = {int(round(theta))}°", font=fonts.get("monob", 16), fill=TEXT_FG)
        d.rounded_rectangle(srect((870, 458, 1238, 514)), radius=s(8), fill=(18, 38, 36), outline=EMERALD, width=s(1.2))
        d.text((s(886), s(476)), "Euler's Rotation Theorem: 1 axis + 1 spin!", font=fonts.get("bold", 13), fill=EMERALD)

    # BEAT 4 (3:00 - 4:15): INSIDE (x, y, z, w)
    elif beat.index == 3:
        axis = norm3((0.45, 0.72, 0.53))
        if lt < 45.0:
            theta = ease_in_out(lt, 2.0, 42.0, 0.0, 360.0)
            caption = "Inside a Quaternion: (x, y, z) = skewer direction, and w = cos(θ / 2) = spin amount!"
        else:
            theta = ease_in_out(lt, 45.0, 72.0, 360.0, 90.0)
            caption = "Notice w hits +1 at 0°, 0 at 180°, and -1 at 360° (double-cover). Zero 4D guesswork!"

        q = q_from_axis_angle(axis, math.radians(theta))
        draw_skewered_ship(d, axis, q, (167, 139, 250), cam_yaw, cam_pitch)

        m1 = ("Spin θ", f"{int(round(theta))}°")
        m2 = ("Half θ/2", f"{int(round(theta / 2.0))}°")
        m3 = ("w=cos(θ/2)", f"{q[3]:+.2f}")
        badge_text, badge_col = "(x, y, z, w)", VIOLET

        d.text((s(870), s(318)), "THE 4 QUATERNION NUMBERS", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        q_rows = [("x  (ux · sin θ/2)", q[0], CORAL), ("y  (uy · sin θ/2)", q[1], EMERALD), ("z  (uz · sin θ/2)", q[2], BLUE), ("w  (cos θ/2)", q[3], AMBER)]
        for i, (qlbl, qval, qcol) in enumerate(q_rows):
            ry = 342 + i * 46
            d.text((s(870), s(ry)), qlbl, font=fonts.get("mono", 12), fill=TEXT_FG)
            d.text((s(1174), s(ry)), f"{qval:+.2f}", font=fonts.get("monob", 13), fill=qcol)
            bx1, bx2, by0 = 870, 1236, ry + 18
            d.rounded_rectangle(srect((bx1, by0, bx2, by0 + 10)), radius=s(4), fill=(24, 34, 54))
            mid = (bx1 + bx2) / 2
            d.line((s(mid), s(by0 - 2), s(mid), s(by0 + 12)), fill=TEXT_MUTED, width=s(1.2))
            bw = clamp(qval, -1.0, 1.0) * ((bx2 - bx1) / 2)
            d.rectangle(srect((min(mid, mid + bw), by0 + 1, max(mid, mid + bw), by0 + 10)), fill=qcol)

    # BEAT 5 (4:15 - 5:45): LERP WOBBLE vs SLERP
    elif beat.index == 4:
        start_e = (-25.0, -155.0, 20.0)
        end_e = (-25.0, 155.0, -20.0)
        is_quat = lt >= 45.0
        local_sub = lt if not is_quat else (lt - 45.0)
        u = smoothstep((local_sub % 22.5) / 20.0)

        q_start = q_from_euler_yxz(*start_e)
        q_end = q_from_euler_yxz(*end_e)

        # Draw target direction guide
        ghost_tip = q_rot_vec(q_end, (0.0, 0.0, 1.38))
        draw_3d_line(d, (0, 0, 0), ghost_tip, TEXT_MUTED, 2.0, cam_yaw, cam_pitch, arrow=True)

        # Draw trace trail
        trail_pts = []
        for i in range(45):
            tu = i / 44.0
            if not is_quat:
                tip3 = apply_euler_yxz((0.0, 0.0, 1.38), lerp(start_e[0], end_e[0], tu), lerp(start_e[1], end_e[1], tu), lerp(start_e[2], end_e[2], tu))
            else:
                tip3 = q_rot_vec(q_slerp(q_start, q_end, tu), (0.0, 0.0, 1.38))
            trail_pts.append(proj3(tip3, cam_yaw, cam_pitch))
        for i in range(len(trail_pts) - 1):
            d.line((s(trail_pts[i][0]), s(trail_pts[i][1]), s(trail_pts[i + 1][0]), s(trail_pts[i + 1][1])), fill=(CORAL if not is_quat else EMERALD) + (210,), width=s(3.2))

        if not is_quat:
            cp, cy, cr = lerp(start_e[0], end_e[0], u), lerp(start_e[1], end_e[1], u), lerp(start_e[2], end_e[2], u)
            draw_ship(d, lambda v: apply_euler_yxz(v, cp, cy, cr), cam_yaw, cam_pitch, (248, 113, 113))
            badge_text, badge_col = "EULER WOBBLE!", CORAL
            caption = "Euler Lerp (-155° to +155°) swings wildly 310° the WRONG way around!"
            m1, m2, m3 = ("Blend t", f"{u:.2f}"), ("Yaw", f"{int(round(cy))}°"), ("Path", "310° LOOP")
        else:
            qc = q_slerp(q_start, q_end, u)
            draw_ship(d, lambda v: q_rot_vec(qc, v), cam_yaw, cam_pitch, (52, 211, 153))
            badge_text, badge_col = "SLERP SMOOTH", EMERALD
            caption = "Quaternion.Slerp takes the shortest 50° arc cleanly—zero camera flip!"
            m1, m2, m3 = ("Blend t", f"{u:.2f}"), ("Quat w", f"{qc[3]:+.2f}"), ("Path", "50° ARC")

        d.text((s(870), s(318)), "INTERPOLATION COMPARISON", font=fonts.get("bold", 12), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((870, 344, 1238, 422)), radius=s(8), fill=(35, 22, 32) if not is_quat else (18, 25, 40), outline=CORAL if not is_quat else BORDER, width=s(1.5))
        d.text((s(884), s(356)), "Euler Lerp(A, B, t)", font=fonts.get("bold", 14), fill=CORAL if not is_quat else TEXT_MUTED)
        d.text((s(884), s(384)), "Breaks across -180° / +180° wrap!", font=fonts.get("reg", 13), fill=TEXT_MUTED)
        d.rounded_rectangle(srect((870, 434, 1238, 514)), radius=s(8), fill=(18, 38, 38) if is_quat else (18, 25, 40), outline=EMERALD if is_quat else BORDER, width=s(1.5))
        d.text((s(884), s(446)), "Quaternion.Slerp(qA, qB, t)", font=fonts.get("bold", 14), fill=EMERALD if is_quat else TEXT_MUTED)
        d.text((s(884), s(474)), "Shortest great-circle path every time!", font=fonts.get("reg", 13), fill=TEXT_FG if is_quat else TEXT_MUTED)

    # BEAT 6 (5:45 - 6:30): UNITY RULES & EPISODE 3 TEASER
    else:
        if lt < 27.0:
            # Smooth continuous multi-axis Quaternion flight
            a1 = lt * 0.9
            q = q_norm(q_mul(q_from_axis_angle((0, 1, 0), a1), q_mul(q_from_axis_angle((1, 0, 0), math.sin(lt * 0.7) * 1.4), q_from_axis_angle((0, 0, 1), math.cos(lt * 0.5) * 0.9))))
            draw_3d_ring(d, ring_pts(lambda a, r: (math.cos(a) * r, 0.0, math.sin(a) * r), 1.32), BORDER, 1.5, cam_yaw, cam_pitch, dashed=True)
            draw_ship(d, lambda v: q_rot_vec(q, v), cam_yaw, cam_pitch, (52, 211, 153))
            badge_text, badge_col = "ZERO LOCK!", EMERALD
            caption = "Golden Rule: Store & multiply Quaternions in code; use Euler only in Inspector UI!"
            m1, m2, m3 = ("Quat x", f"{q[0]:+.2f}"), ("Quat y", f"{q[1]:+.2f}"), ("Quat w", f"{q[3]:+.2f}")

            d.text((s(870), s(318)), "DEVELOPER CHEAT SHEET", font=fonts.get("bold", 12), fill=CYAN)
            rules = [("1. Store transform.rotation (Quat)", EMERALD), ("2. Rotate with Quaternion.AngleAxis", CYAN), ("3. Blend smoothly via Quaternion.Slerp", AMBER)]
            for i, (rn, rc) in enumerate(rules):
                ry = 346 + i * 56
                d.rounded_rectangle(srect((870, ry, 1238, ry + 44)), radius=s(7), fill=(18, 28, 46), outline=rc, width=s(1.2))
                d.text((s(884), s(ry + 13)), rn, font=fonts.get("bold", 13), fill=TEXT_FG)
        else:
            # Episode 3 Teaser: 30 FPS vs 144 FPS Lerp Trap
            u = smoothstep((lt - 27.0) / 16.0)
            track_x1, track_x2 = 104, 756
            p30 = 1.0 - (0.88 ** (u * 8.0))
            p144 = 1.0 - (0.88 ** (u * 38.4))
            x30 = lerp(track_x1, track_x2, p30)
            x144 = lerp(track_x1, track_x2, p144)

            d.rounded_rectangle(srect((70, 210, 790, 326)), radius=s(10), fill=(26, 20, 34), outline=CORAL, width=s(1.5))
            d.text((s(92), s(226)), "30 FPS (Naive Fixed Lerp 0.12 / frame)", font=fonts.get("bold", 15), fill=CORAL)
            d.rounded_rectangle(srect((track_x1, 276, track_x2, 288)), radius=s(6), fill=(46, 28, 42))
            d.rounded_rectangle(srect((track_x1, 276, x30, 288)), radius=s(6), fill=(190, 72, 92))
            d.rounded_rectangle(srect((x30 - 18, 264, x30 + 18, 300)), radius=s(6), fill=CORAL, outline=TEXT_FG, width=s(1.5))

            d.rounded_rectangle(srect((70, 366, 790, 482)), radius=s(10), fill=(18, 34, 46), outline=EMERALD, width=s(1.5))
            d.text((s(92), s(382)), "144 FPS (Exact Same Code!)", font=fonts.get("bold", 15), fill=EMERALD)
            d.rounded_rectangle(srect((track_x1, 432, track_x2, 444)), radius=s(6), fill=(24, 48, 52))
            d.rounded_rectangle(srect((track_x1, 432, x144, 444)), radius=s(6), fill=(36, 150, 118))
            d.rounded_rectangle(srect((x144 - 18, 420, x144 + 18, 456)), radius=s(6), fill=EMERALD, outline=TEXT_FG, width=s(1.5))

            badge_text, badge_col = "EP.03 TEASER", VIOLET
            caption = "Next Episode: Why the same Lerp code runs slower on 30Hz vs 144Hz monitors!"
            m1, m2, m3 = ("30 FPS", f"{int(p30*100)}%"), ("144 FPS", f"{int(p144*100)}%"), ("Drift", f"{int(abs(p144-p30)*100)}%")

            d.text((s(870), s(318)), "COMING IN EPISODE 3", font=fonts.get("bold", 12), fill=VIOLET)
            d.rounded_rectangle(srect((870, 344, 1238, 456)), radius=s(7), fill=(26, 22, 46), outline=VIOLET, width=s(1.2))
            d.text((s(886), s(358)), "1 - exp(-speed * dt)", font=fonts.get("monob", 17), fill=EMERALD)
            d.text((s(886), s(392)), "Subscribe to BuildInTamil Studio", font=fonts.get("bold", 14), fill=TEXT_FG)
            d.text((s(886), s(420)), "buildintamil@gmail.com", font=fonts.get("mono", 13), fill=CYAN)

    draw_beat_intro(d, fonts, beat, lt)
    draw_chrome_hud(d, fonts, t, beat, m1, m2, m3, badge_text, badge_col, caption)
    return img if out_size == (RW, RH) else img.resize(out_size, Image.Resampling.BILINEAR)


def synthesize_audio(wav_path: str, duration: float = TOTAL_DURATION, sr: int = 44100) -> None:
    n_samples = int(duration * sr)
    t_arr = np.arange(n_samples, dtype=np.float32) / sr
    bed = (0.020 * np.sin(2 * np.pi * 130.81 * t_arr) + 0.014 * np.sin(2 * np.pi * 196.0 * t_arr) + 0.010 * np.sin(2 * np.pi * 246.94 * t_arr))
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

    for ts, fq in ((0.05, 523.25), (8.0, 311.13), (19.0, 659.25), (30.0, 587.33), (105.0, 659.25), (180.0, 783.99), (255.0, 493.88), (300.0, 783.99), (345.0, 880.0)):
        add_chime(ts, fq)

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
    parser = argparse.ArgumentParser(description="Render Episode 2 Gimbal Lock vs Quaternions video.")
    parser.add_argument("--fps", type=int, default=24)
    parser.add_argument("--res", choices=["720p", "1080p", "1440p"], default="1080p")
    parser.add_argument("--out", default="Ep02_Quaternions_VisualStoryboard_1080p.mp4")
    parser.add_argument("--preview-dir", default="")
    args = parser.parse_args()

    out_size = {"720p": (1280, 720), "1080p": (1920, 1080), "1440p": (2560, 1440)}[args.res]
    fonts = Fonts()
    base = build_base_frame(fonts)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        for fname, ts in (
            ("ep2_b1_lock.png", 12.0),
            ("ep2_b2_rings.png", 60.0),
            ("ep2_b3_skewer.png", 125.0),
            ("ep2_b4_xyzw.png", 205.0),
            ("ep2_b5_slerp.png", 312.0),
            ("ep2_b6_teaser.png", 382.0),
        ):
            im = render_beat_frame(base, fonts, ts, out_size=out_size)
            p = os.path.join(args.preview_dir, fname)
            im.save(p)
            print("Saved preview:", p)
        return

    t0 = time.time()
    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    tmp_video = os.path.join(out_dir, "_tmp_ep2_v.mp4")
    tmp_audio = os.path.join(out_dir, "_tmp_ep2_a.wav")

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
    for tmp in (tmp_video, tmp_audio):
        if os.path.exists(tmp):
            os.remove(tmp)
    print(f"Done! {args.out} ({out_size[0]}x{out_size[1]}, {TOTAL_DURATION:.0f}s @ {args.fps}fps) built in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
