"""Shared engine for Episode 2 9:16 (1080x1920) Situation-First Tanglish Shorts."""

from __future__ import annotations

import argparse
import base64
import json
import math
import os
import subprocess
import sys
import time
import wave
from dataclasses import dataclass
from typing import Callable

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
AA = 1.5
RW, RH = int(round(W * AA)), int(round(H * AA))
SR = 44100
FPS = 30

BG_PAGE = (10, 14, 24)
BG_PANEL = (15, 22, 37)
BG_STAGE = (9, 14, 26)
BORDER = (34, 48, 72)
GRID_MINOR = (20, 30, 48)
GRID_MAJOR = (38, 56, 86)

TEXT_FG = (248, 250, 252)
TEXT_MUTED = (148, 163, 184)
CYAN = (34, 211, 238)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
CORAL = (248, 113, 113)
VIOLET = (167, 139, 250)
BLUE = (59, 130, 246)
GOLD = (250, 204, 21)

STAGE = (56, 360, 1024, 1120)
CX = 540
CY = 720


def s(v: float) -> int:
    return int(round(v * AA))


def srect(box: tuple[float, float, float, float]) -> tuple[int, int, int, int]:
    return (s(box[0]), s(box[1]), s(box[2]), s(box[3]))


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


@dataclass(frozen=True)
class Turn:
    speaker: str
    style: str
    tts_text: str
    screen_text: str


@dataclass(frozen=True)
class SceneSpec:
    index: int
    slug: str
    tab_label: str
    hook_l1: str
    hook_l2: str
    hook_l2_col: tuple[int, int, int]
    turns: list[Turn]
    fallback_dur: float


class Fonts:
    def __init__(self) -> None:
        base = r"C:\Windows\Fonts"
        self.paths = {
            "black": os.path.join(base, "seguibl.ttf"),
            "bold": os.path.join(base, "segoeuib.ttf"),
            "reg": os.path.join(base, "segoeui.ttf"),
            "monob": os.path.join(base, "consolab.ttf"),
        }
        self._cache: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}

    def get(self, kind: str, size: int) -> ImageFont.FreeTypeFont:
        key = (kind, size)
        if key not in self._cache:
            self._cache[key] = ImageFont.truetype(self.paths[kind], s(size))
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


def proj3_short(v: tuple[float, float, float], cam_yaw: float = -0.45, cam_pitch: float = 0.34, scale: float = 780.0) -> tuple[float, float, float]:
    c = rot_y(v, cam_yaw)
    c = rot_x(c, cam_pitch)
    z_cam = 4.2 - c[2]
    f = scale / max(1.2, z_cam)
    return (CX + c[0] * f, CY - c[1] * f, c[2])


def draw_3d_floor_short(d: ImageDraw.ImageDraw, cam_yaw: float, cam_pitch: float) -> None:
    for g in (-1.5, -0.75, 0.0, 0.75, 1.5):
        a = proj3_short((g, -1.05, -1.5), cam_yaw, cam_pitch)
        b = proj3_short((g, -1.05, 1.5), cam_yaw, cam_pitch)
        d.line((s(a[0]), s(a[1]), s(b[0]), s(b[1])), fill=GRID_MAJOR + (110,), width=s(1.6))
        c = proj3_short((-1.5, -1.05, g), cam_yaw, cam_pitch)
        e = proj3_short((1.5, -1.05, g), cam_yaw, cam_pitch)
        d.line((s(c[0]), s(c[1]), s(e[0]), s(e[1])), fill=GRID_MAJOR + (110,), width=s(1.6))


def ring_pts(fn: Callable[[float, float], tuple[float, float, float]], r: float, segs: int = 56) -> list[tuple[float, float, float]]:
    return [fn((i / segs) * math.tau, r) for i in range(segs + 1)]


def draw_3d_ring_short(
    d: ImageDraw.ImageDraw,
    pts: list[tuple[float, float, float]],
    color: tuple[int, int, int],
    width: float,
    cam_yaw: float,
    cam_pitch: float,
    dashed: bool = False,
) -> None:
    proj = [proj3_short(p, cam_yaw, cam_pitch) for p in pts]
    step = 2 if dashed else 1
    for i in range(0, len(proj) - 1, step):
        p0, p1 = proj[i], proj[i + 1]
        d.line((s(p0[0]), s(p0[1]), s(p1[0]), s(p1[1])), fill=color + (235,), width=s(width))


def draw_3d_line_short(
    d: ImageDraw.ImageDraw,
    p1: tuple[float, float, float],
    p2: tuple[float, float, float],
    color: tuple[int, int, int],
    width: float,
    cam_yaw: float,
    cam_pitch: float,
    arrow: bool = False,
) -> None:
    a = proj3_short(p1, cam_yaw, cam_pitch)
    b = proj3_short(p2, cam_yaw, cam_pitch)
    d.line((s(a[0]), s(a[1]), s(b[0]), s(b[1])), fill=color + (245,), width=s(width))
    if arrow:
        dx, dy = b[0] - a[0], b[1] - a[1]
        if math.hypot(dx, dy) > 6.0:
            ang = math.atan2(dy, dx)
            hd = 18.0
            q1 = (s(b[0]), s(b[1]))
            q2 = (s(b[0] - math.cos(ang - 0.42) * hd), s(b[1] - math.sin(ang - 0.42) * hd))
            q3 = (s(b[0] - math.cos(ang + 0.42) * hd), s(b[1] - math.sin(ang + 0.42) * hd))
            d.polygon([q1, q2, q3], fill=color + (255,))


def draw_ship_short(
    d: ImageDraw.ImageDraw,
    rot_fn: Callable[[tuple[float, float, float]], tuple[float, float, float]],
    cam_yaw: float,
    cam_pitch: float,
    rgb_base: tuple[int, int, int],
) -> None:
    verts = [
        (0.0, 0.0, 1.12),      # 0: nose
        (-0.88, -0.04, -0.58), # 1: left wing
        (0.88, -0.04, -0.58),  # 2: right wing
        (0.0, 0.06, -0.44),    # 3: spine back
        (0.0, 0.46, -0.56),    # 4: fin top
        (0.0, -0.18, -0.24),   # 5: belly
    ]
    wverts = [rot_fn(v) for v in verts]
    pverts = [proj3_short(w, cam_yaw, cam_pitch) for w in wverts]
    faces = [(0, 1, 3), (0, 3, 2), (0, 2, 5), (0, 5, 1), (3, 4, 0), (1, 5, 2)]
    l_dir = norm3((0.45, 0.78, 0.42))

    tris = []
    for f in faces:
        avg_z = (pverts[f[0]][2] + pverts[f[1]][2] + pverts[f[2]][2]) / 3.0
        a, b, c = wverts[f[0]], wverts[f[1]], wverts[f[2]]
        e1 = (b[0] - a[0], b[1] - a[1], b[2] - a[2])
        e2 = (c[0] - a[0], c[1] - a[1], c[2] - a[2])
        n = norm3((e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]))
        lit = 0.42 + 0.58 * abs(n[0] * l_dir[0] + n[1] * l_dir[1] + n[2] * l_dir[2])
        col = tuple(int(clamp(ch * lit, 0, 255)) for ch in rgb_base) + (235,)
        tris.append((avg_z, f, col))

    for _, f, col in sorted(tris, key=lambda x: x[0]):
        poly = [(s(pverts[idx][0]), s(pverts[idx][1])) for idx in f]
        d.polygon(poly, fill=col, outline=TEXT_FG + (190,), width=s(2.0))

    draw_3d_line_short(d, rot_fn((0.0, 0.0, 1.12)), rot_fn((0.0, 0.0, 1.48)), CYAN, 5.0, cam_yaw, cam_pitch, arrow=True)


def draw_skewered_ship_short(
    d: ImageDraw.ImageDraw,
    axis: tuple[float, float, float],
    q: tuple[float, float, float, float],
    ship_col: tuple[int, int, int],
    cam_yaw: float,
    cam_pitch: float,
) -> None:
    front_sign = 1.0 if proj3_short(axis, cam_yaw, cam_pitch)[2] >= 0.0 else -1.0
    back_end = (-front_sign * axis[0] * 1.62, -front_sign * axis[1] * 1.62, -front_sign * axis[2] * 1.62)
    front_mid = (front_sign * axis[0] * 0.28, front_sign * axis[1] * 0.28, front_sign * axis[2] * 0.28)
    front_end = (front_sign * axis[0] * 1.62, front_sign * axis[1] * 1.62, front_sign * axis[2] * 1.62)
    draw_3d_line_short(d, (0.0, 0.0, 0.0), back_end, AMBER, 5.5, cam_yaw, cam_pitch, arrow=(front_sign < 0.0))
    draw_ship_short(d, lambda v: q_rot_vec(q, v), cam_yaw, cam_pitch, ship_col)
    draw_3d_line_short(d, front_mid, front_end, AMBER, 6.0, cam_yaw, cam_pitch, arrow=(front_sign > 0.0))


# --- Gemini Chennai Voice & Multi-Speaker TTS ---
def ensure_chennai_voices(client, clip_dir: str, force_create: bool = False) -> dict[str, str]:
    vfile = os.path.join(clip_dir, "voices.json")
    if not force_create and os.path.exists(vfile):
        with open(vfile, "r", encoding="utf-8") as f:
            return json.load(f)

    short1_voices = os.path.join(os.path.dirname(os.path.abspath(clip_dir)), "short01_clips", "voices.json")
    if not force_create and os.path.exists(short1_voices):
        with open(short1_voices, "r", encoding="utf-8") as f:
            data = json.load(f)
        with open(vfile, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        print("Reused Arjun & Karthik voices from short01_clips/voices.json", flush=True)
        return data

    personas = {
        "Arjun": (
            "Chennai Gamer Arjun",
            "An expressive 23-year-old Chennai Tamil male gamer, lively and dramatic, speaking fast conversational Tamil mixed naturally with English gaming words.",
        ),
        "Karthik": (
            "Chennai Dev Karthik",
            "A warm, witty 26-year-old Chennai Tamil male indie game developer, friendly storyteller tone, clear Tamil rhythm with crisp English technical words.",
        ),
    }
    fallbacks = {"Arjun": "Puck", "Karthik": "Charon"}
    result: dict[str, str] = {}
    for name, (disp, prompt) in personas.items():
        try:
            print(f"Designing custom Chennai voice for {name}...", flush=True)
            v = client.voices.create(
                store=True,
                voice={
                    "model": "gemini-3.8-flash-tts",
                    "type": "prompted",
                    "display_name": disp,
                    "gender": "male",
                    "language_code": "ta-IN",
                    "prompted": {"input": prompt},
                },
            )
            result[name] = v.id
        except Exception as exc:
            print(f"  Voice Design fallback for {name} ({str(exc).splitlines()[0][:90]}) -> {fallbacks[name]}", flush=True)
            result[name] = fallbacks[name]

    with open(vfile, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    return result


def synth_scene_dialogue(client, scene: SceneSpec, voices: dict[str, str], out_wav: str, model: str = "gemini-3.8-flash-tts") -> None:
    if os.path.exists(out_wav):
        print(f"Using cached {os.path.basename(out_wav)}", flush=True)
        return

    content_items = [
        {
            "type": "text",
            "text": tr.tts_text,
            "annotations": [{"type": "speech_metadata", "speaker": tr.speaker, "style": tr.style}],
        }
        for tr in scene.turns
    ]
    speaker_list = [{"speaker": sp, "voice": voices[sp]} for sp in ("Arjun", "Karthik")]

    candidates = [model] + (["gemini-3.8-flash-lite-tts"] if model == "gemini-3.8-flash-tts" else [])
    last_err: Exception | None = None

    for cur_model in candidates:
        for attempt in range(1, 3):
            try:
                print(f"Synthesizing {scene.slug} with {cur_model}...", flush=True)
                res = client.interactions.create(
                    model=cur_model,
                    input=[{"type": "user_input", "content": content_items}],
                    response_format={"type": "audio"},
                    generation_config={"speech_config": {"speakers": speaker_list}},
                )
                if not res.output_audio or not res.output_audio.data:
                    raise RuntimeError(f"Empty audio for {scene.slug}")
                with open(out_wav, "wb") as f:
                    f.write(base64.b64decode(res.output_audio.data))
                return
            except Exception as exc:
                last_err = exc
                msg = str(exc)
                print(f"  [{cur_model}] {scene.slug} error: {msg.splitlines()[0][:160]}", flush=True)
                if "429" in msg or "RESOURCE_EXHAUSTED" in msg:
                    if "perday" in msg.lower() or "rpd" in msg.lower():
                        break
                    if attempt == 1:
                        print("  Waiting 35s for RPM window...", flush=True)
                        time.sleep(35)
                        continue
                break

    raise last_err if last_err else RuntimeError(f"Failed synthesizing {scene.slug}")


def wav_to_float44k(path: str) -> np.ndarray:
    with wave.open(path, "rb") as wf:
        ch, sw, fr = wf.getnchannels(), wf.getsampwidth(), wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    if sw == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    else:
        data = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    if fr != SR and len(data) > 1:
        n_out = int(round(len(data) * SR / float(fr)))
        data = np.interp(np.linspace(0.0, 1.0, n_out, endpoint=False), np.linspace(0.0, 1.0, len(data), endpoint=False), data).astype(np.float32)
    peak = float(np.max(np.abs(data))) if len(data) else 0.0
    if peak > 1e-4:
        data = data * (0.90 / peak)
    return data


# --- UI Layout Helpers ---
def build_short_base(fonts: Fonts, cta_text: str = "FULL EP.2 VIDEO (QUATERNIONS) IN PINNED COMMENT  ↓") -> Image.Image:
    img = Image.new("RGB", (RW, RH), BG_PAGE)
    d = ImageDraw.Draw(img, "RGBA")

    d.rounded_rectangle(srect((56, 150, 290, 186)), radius=s(6), fill=(18, 28, 48), outline=BORDER, width=s(1.2))
    d.text((s(70), s(159)), "BUILDINTAMIL", font=fonts.get("bold", 15), fill=CYAN)

    d.rounded_rectangle(srect(STAGE), radius=s(16), fill=BG_STAGE, outline=BORDER, width=s(2))
    x1, y1, x2, y2 = STAGE
    step = 54
    for gx in range(CX % step, x2, step):
        if gx > x1:
            d.line((s(gx), s(y1 + 3), s(gx), s(y2 - 3)), fill=GRID_MINOR, width=s(1))
    for gy in range(CY % step, y2, step):
        if gy > y1:
            d.line((s(x1 + 3), s(gy), s(x2 - 3), s(gy)), fill=GRID_MINOR, width=s(1))
    d.line((s(x1 + 5), s(CY), s(x2 - 5), s(CY)), fill=GRID_MAJOR, width=s(1.6))
    d.line((s(CX), s(y1 + 5), s(CX), s(y2 - 5)), fill=GRID_MAJOR, width=s(1.6))

    d.rounded_rectangle(srect((56, 1148, 916, 1418)), radius=s(14), fill=BG_PANEL, outline=BORDER, width=s(1.6))
    d.rounded_rectangle(srect((56, 1438, 916, 1510)), radius=s(12), fill=(18, 36, 56), outline=CYAN, width=s(1.5))
    d.text((s(80), s(1462)), cta_text, font=fonts.get("bold", 18), fill=TEXT_FG)
    return img


def draw_wrapped(d: ImageDraw.ImageDraw, x: float, y: float, max_w: float, text: str, font: ImageFont.FreeTypeFont, fill: tuple[int, ...], lh: float = 44.0) -> None:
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
    for i, ln in enumerate(lines[:5]):
        d.text((s(x), s(y + i * lh)), ln, font=font, fill=fill)


def pick_active_turn(scene: SceneSpec, local_t: float, scene_dur: float) -> Turn:
    weights = [max(1, len(tr.tts_text)) for tr in scene.turns]
    tot = float(sum(weights))
    acc = 0.0
    for tr, w in zip(scene.turns, weights):
        seg_end = scene_dur * ((acc + w) / tot)
        if local_t <= seg_end:
            return tr
        acc += w
    return scene.turns[-1]


def draw_short_chrome(
    d: ImageDraw.ImageDraw,
    fonts: Fonts,
    t: float,
    cur_t0: float,
    cur_t1: float,
    scene: SceneSpec,
    scenes: list[SceneSpec],
    timelines: list[tuple[float, float, SceneSpec]],
    badge_txt: str,
    badge_col: tuple[int, int, int],
    stat_left: tuple[str, str, tuple[int, int, int]],
    stat_right: tuple[str, str, tuple[int, int, int]],
) -> None:
    # Top 3 scene tabs
    for i, sc in enumerate(scenes):
        px1 = 304 + i * 244
        px2 = px1 + 232
        active = i == scene.index
        done = t >= timelines[i][1]
        col = CYAN if active else (EMERALD if done else BORDER)
        d.rounded_rectangle(srect((px1, 150, px2, 186)), radius=s(6), fill=(20, 36, 62) if active else BG_PANEL, outline=col, width=s(1.4))
        d.text((s(px1 + 14), s(159)), sc.tab_label, font=fonts.get("bold", 15), fill=TEXT_FG if (active or done) else TEXT_MUTED)

    d.text((s(56), s(206)), scene.hook_l1, font=fonts.get("black", 50), fill=TEXT_FG)
    d.text((s(56), s(268)), scene.hook_l2, font=fonts.get("black", 56), fill=scene.hook_l2_col)

    # Top inside stage HUD
    d.rounded_rectangle(srect((80, 382, 344, 426)), radius=s(8), fill=(18, 28, 48), outline=badge_col, width=s(1.5))
    d.text((s(96), s(392)), badge_txt, font=fonts.get("monob", 18), fill=badge_col)

    d.rounded_rectangle(srect((620, 380, 1000, 446)), radius=s(10), fill=(16, 25, 44), outline=BORDER, width=s(1.5))
    d.text((s(638), s(389)), stat_left[0], font=fonts.get("monob", 13), fill=TEXT_MUTED)
    d.text((s(638), s(409)), stat_left[1], font=fonts.get("monob", 22), fill=stat_left[2])
    d.line((s(812), s(390), s(812), s(436)), fill=BORDER, width=s(1.5))
    d.text((s(826), s(389)), stat_right[0], font=fonts.get("monob", 13), fill=TEXT_MUTED)
    d.text((s(826), s(409)), stat_right[1], font=fonts.get("monob", 22), fill=stat_right[2])

    # Skit subtitle box
    dur = max(0.5, cur_t1 - cur_t0)
    lt = clamp(t - cur_t0, 0.0, dur)
    turn = pick_active_turn(scene, lt, dur)
    sp_col = AMBER if turn.speaker == "Arjun" else CYAN
    sp_tag = "ARJUN (GAMER)" if turn.speaker == "Arjun" else "KARTHIK (DEV)"
    d.rounded_rectangle(srect((82, 1170, 310, 1210)), radius=s(8), fill=sp_col + (35,), outline=sp_col, width=s(1.5))
    d.text((s(98), s(1179)), sp_tag, font=fonts.get("bold", 17), fill=sp_col)
    draw_wrapped(d, 82, 1232, 800, turn.screen_text, fonts.get("bold", 33), TEXT_FG, lh=44.0)


def synthesize_sfx_bed(total_dur: float, timelines: list[tuple[float, float, SceneSpec]]) -> np.ndarray:
    n = int(round(total_dur * SR))
    t_arr = np.arange(n, dtype=np.float32) / SR
    bed = (0.018 * np.sin(2 * np.pi * 130.81 * t_arr) + 0.012 * np.sin(2 * np.pi * 196.0 * t_arr)).astype(np.float32)

    def chime(ts: float, fq: float, dur: float = 0.38, amp: float = 0.14) -> None:
        i0 = int(ts * SR)
        i1 = min(n, i0 + int(dur * SR))
        if i1 <= i0:
            return
        lt = np.arange(i1 - i0, dtype=np.float32) / SR
        env = np.exp(-lt * 8.0) * np.minimum(1.0, lt / 0.01)
        bed[i0:i1] += amp * env * np.sin(2 * np.pi * fq * lt)

    freqs = (523.25, 659.25, 783.99)
    for t0, _, sc in timelines:
        chime(t0 + 0.05, freqs[sc.index % len(freqs)])
    return bed


def write_srt(timelines: list[tuple[float, float, SceneSpec]], path: str) -> None:
    def fts(sec: float) -> str:
        ms = int(round(sec * 1000))
        s_tot, ms_rem = divmod(ms, 1000)
        m_tot, s_rem = divmod(s_tot, 60)
        h_tot, min_rem = divmod(m_tot, 60)
        return f"{h_tot:02d}:{min_rem:02d}:{s_rem:02d},{ms_rem:03d}"

    lines = []
    idx = 1
    for t0, t1, sc in timelines:
        dur = t1 - t0
        weights = [max(1, len(tr.tts_text)) for tr in sc.turns]
        tot = float(sum(weights))
        acc = 0.0
        for tr, w in zip(sc.turns, weights):
            s0 = t0 + dur * (acc / tot)
            s1 = t0 + dur * ((acc + w) / tot) - 0.1
            acc += w
            lines.append(f"{idx}\n{fts(s0)} --> {fts(max(s0 + 0.5, s1))}\n{tr.speaker}: {tr.screen_text}\n")
            idx += 1
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def run_short_pipeline(
    scenes: list[SceneSpec],
    render_frame_fn: Callable[[Image.Image, Fonts, float, list[tuple[float, float, SceneSpec]]], Image.Image],
    preview_specs: list[tuple[str, float]],
    default_out: str,
    default_clip_dir: str,
    srt_filename: str,
    description: str,
) -> None:
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--out", default=default_out, help="Output 9:16 MP4 path")
    parser.add_argument("--clip-dir", default=default_clip_dir, help="Directory to cache scene WAVs")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--preview-dir", default="", help="Render vertical keyframe PNGs only and exit")
    args = parser.parse_args()

    fonts = Fonts()
    base = build_short_base(fonts)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        timelines: list[tuple[float, float, SceneSpec]] = []
        acc_t = 0.0
        for sc in scenes:
            timelines.append((acc_t, acc_t + sc.fallback_dur, sc))
            acc_t += sc.fallback_dur
        for name, ts in preview_specs:
            im = render_frame_fn(base, fonts, ts, timelines)
            p = os.path.join(args.preview_dir, name)
            im.save(p)
            print("Saved preview:", p)
        return

    os.makedirs(args.clip_dir, exist_ok=True)
    need_tts = any(not os.path.exists(os.path.join(args.clip_dir, f"{sc.slug}.wav")) for sc in scenes)
    client = None
    voices: dict[str, str] = {}
    if need_tts:
        if not os.environ.get("GEMINI_API_KEY"):
            print("ERROR: GEMINI_API_KEY is not set in this shell.", file=sys.stderr)
            print("Run in PowerShell:  $env:GEMINI_API_KEY = 'YOUR_KEY'", file=sys.stderr)
            raise SystemExit(2)

        from google import genai
        from google.genai._gaos.utils.retries import RetryConfig

        client = genai.Client(http_options={"api_version": "v1beta", "timeout": 60000})
        client.interactions.sdk_configuration.retry_config = RetryConfig("none", None, False)
        voices = ensure_chennai_voices(client, args.clip_dir)

    scene_wavs: list[np.ndarray] = []
    timelines = []
    cur_t = 0.0
    gap = 0.35

    for idx, sc in enumerate(scenes):
        wav_path = os.path.join(args.clip_dir, f"{sc.slug}.wav")
        if not os.path.exists(wav_path):
            synth_scene_dialogue(client, sc, voices, wav_path, model=args.model)
            if idx < len(scenes) - 1:
                time.sleep(3.0)
        else:
            print(f"Using cached {os.path.basename(wav_path)}", flush=True)
        arr = wav_to_float44k(wav_path)
        dur = len(arr) / float(SR) + gap
        scene_wavs.append(arr)
        timelines.append((cur_t, cur_t + dur, sc))
        cur_t += dur

    total_dur = cur_t + 0.5
    print(f"Total synced Tanglish Short duration: {total_dur:.2f}s", flush=True)

    mix = synthesize_sfx_bed(total_dur, timelines)
    for arr, (t0, _, _) in zip(scene_wavs, timelines):
        i0 = int(t0 * SR)
        use_n = min(len(arr), len(mix) - i0)
        mix[i0 : i0 + use_n] += arr[:use_n]
    mix = np.clip(mix, -0.98, 0.98)

    out_dir = os.path.dirname(os.path.abspath(args.out))
    stem = os.path.splitext(os.path.basename(args.out))[0]
    tmp_vid = os.path.join(out_dir, f"_tmp_{stem}_v.mp4")
    tmp_aud = os.path.join(out_dir, f"_tmp_{stem}_a.wav")

    pcm = (mix * 32767.0).astype(np.int16)
    with wave.open(tmp_aud, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    total_frames = int(round(total_dur * FPS))
    writer = imageio_ffmpeg.write_frames(
        tmp_vid,
        (W, H),
        fps=FPS,
        codec="libx264",
        pix_fmt_in="rgb24",
        pix_fmt_out="yuv420p",
        macro_block_size=1,
        output_params=["-crf", "15", "-preset", "fast", "-profile:v", "high", "-movflags", "+faststart"],
    )
    writer.send(None)
    t_start = time.time()
    for fi in range(total_frames):
        ts = fi / float(FPS)
        frame = render_frame_fn(base, fonts, ts, timelines)
        writer.send(np.asarray(frame))
    writer.close()

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            ffmpeg_exe, "-y", "-i", tmp_vid, "-i", tmp_aud,
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", "-shortest", args.out,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for tmp in (tmp_vid, tmp_aud):
        if os.path.exists(tmp):
            os.remove(tmp)

    srt_out = os.path.join(out_dir, srt_filename)
    write_srt(timelines, srt_out)
    print(f"Done! {args.out} ({total_dur:.1f}s @ {FPS}fps, 1080x1920) built in {time.time() - t_start:.1f}s")
    print(f"Captions saved: {srt_out}")
