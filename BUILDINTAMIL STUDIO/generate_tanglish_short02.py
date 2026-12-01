"""Build Short #2 (9:16 1080x1920): "School-la Padicha cos(theta) Edhukku Da Use Aaguthu?!"

4-Scene Situation-First Tanglish Short:
  1. School Math Rant (Arjun groans at textbook equation -> Karthik challenges him)
  2. Flashlight Shadow Intuition (No textbook! Overhead light rays cast shadow onto A)
  3. 3 Real Games Showcase (Racing WRONG WAY! -> 3D Shaded Planet -> Stealth Blind Spot)
  4. Payoff + Funnel CTA to full Episode 1 video

Reuses short01_clips/voices.json if present so Arjun & Karthik keep identical channel voices!
"""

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
CY = 725
R = 230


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


SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_school_rant",
        tab_label="1. RANT",
        hook_l1="SCHOOL COS(θ) MATH",
        hook_l2="USELESS-AA?!",
        hook_l2_col=CORAL,
        fallback_dur=8.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="exasperated, funny young Chennai Tamil friend groaning dramatically",
                tts_text="<groan> டேய்! இந்த sine, cosine, cos theta-லாம் school-க்கு அப்புறம் life-ல எங்கடா use ஆகப்போகுது?!",
                screen_text="Dei! Indha sin, cos theta-laam school-ku apparam life-la enga da use aagapoguthu?!",
            ),
            Turn(
                speaker="Karthik",
                style="amused, confident Chennai Tamil indie dev friend smiling casually",
                tts_text="<chuckle> அப்படி நினைச்சியா? |seriously?!| நீ தினமும் விளையாடுற games-ல இதுதான் hero-டா!",
                screen_text="Appadi ninaichiya? Nee dhinamum games-la vilayaadrathu idhuthaan hero da!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_flashlight",
        tab_label="2. SHADOW",
        hook_l1="TEXTBOOK ILLAI...",
        hook_l2="FLASHLIGHT SHADOW!",
        hook_l2_col=AMBER,
        fallback_dur=9.5,
        turns=[
            Turn(
                speaker="Karthik",
                style="energetic, clear Chennai Tamil tech storyteller explaining to a friend",
                tts_text="Textbook formula மறந்துடு! மேல இருந்து ஒரு flashlight அடிச்சா... இந்த shadow-தான் Dot Product! <short pause> ஒரே direction-னா plus one, ninety degree-னா zero!",
                screen_text="Textbook marandhudu! Flashlight adicha varra SHADOW-thaan Dot Product (+1, 0, -1)!",
            ),
            Turn(
                speaker="Arjun",
                style="curious and surprised young Chennai Tamil gamer reaction",
                tts_text="ஓஹோ... சரி இது game-ல எங்க work ஆகுது?",
                screen_text="Oho... sari idhu real game-la enga work aaguthu?!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_three_games",
        tab_label="3. 3 GAMES",
        hook_l1="UNGA FAVORITE GAMES",
        hook_l2="ELLAME IDHUTHAN!",
        hook_l2_col=CYAN,
        fallback_dur=10.5,
        turns=[
            Turn(
                speaker="Karthik",
                style="excited, fast-paced Chennai Tamil presenter showing off cool examples",
                tts_text="Racing game-ல Wrong Way warning, three-D planet sunlight shadows, stealth enemy vision—எல்லாமே இந்த ஒரே cos theta Dot Product-தான்!",
                screen_text="Racing Wrong Way, 3D Sunlight Shadows, Stealth Vision — ellame ore cos(θ) Dot Product!",
            ),
        ],
    ),
    SceneSpec(
        index=3,
        slug="04_payoff",
        tab_label="4. PROOF",
        hook_l1="SCHOOL MATH =",
        hook_l2="GAME MAGIC!",
        hook_l2_col=EMERALD,
        fallback_dur=7.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="amazed, laughing young Chennai Tamil gamer",
                tts_text="<chuckle> அய்யய்யோ... இனிமே math class-அ miss பண்ண மாட்டேன் போல!",
                screen_text="Ayyayyo... inime math class-a miss panna maatten pola!",
            ),
            Turn(
                speaker="Karthik",
                style="warm, punchy Chennai Tamil YouTube Shorts outro",
                tts_text="Full animated video கீழ Related Video-ல இருக்கு—பாத்துட்டு subscribe பண்ணுங்க!",
                screen_text="Full 6-min visual video keezha Related Video-la irukku — Subscribe!",
            ),
        ],
    ),
]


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


def ensure_chennai_voices(client, clip_dir: str) -> dict[str, str]:
    """Reuse Short #1's designed Chennai voices if present, or design & cache them."""
    vfile = os.path.join(clip_dir, "voices.json")
    if os.path.exists(vfile):
        with open(vfile, "r", encoding="utf-8") as f:
            return json.load(f)

    short1_voices = os.path.join(os.path.dirname(os.path.abspath(clip_dir)), "short01_clips", "voices.json")
    if os.path.exists(short1_voices):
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


def build_base(fonts: Fonts) -> Image.Image:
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
    d.line((s(x1 + 5), s(CY), s(x2 - 5), s(CY)), fill=GRID_MAJOR, width=s(1.8))
    d.line((s(CX), s(y1 + 5), s(CX), s(y2 - 5)), fill=GRID_MAJOR, width=s(1.8))

    d.rounded_rectangle(srect((56, 1148, 916, 1418)), radius=s(14), fill=BG_PANEL, outline=BORDER, width=s(1.6))
    d.rounded_rectangle(srect((56, 1438, 916, 1510)), radius=s(12), fill=(18, 36, 56), outline=CYAN, width=s(1.5))
    d.text((s(88), s(1462)), "FULL EP.1 VIDEO IN RELATED VIDEO / PINNED COMMENT  ↓", font=fonts.get("bold", 19), fill=TEXT_FG)
    return img


# Precompute unit sphere normal grid for Scene 3B (3D Lighting Shader)
SPHERE_R = 135
_ys, _xs = np.mgrid[-s(SPHERE_R) : s(SPHERE_R), -s(SPHERE_R) : s(SPHERE_R)]
_nx = _xs / float(s(SPHERE_R))
_ny = _ys / float(s(SPHERE_R))
_r2 = _nx * _nx + _ny * _ny
SPHERE_MASK = _r2 <= 1.0
SPHERE_NZ = np.sqrt(np.maximum(0.0, 1.0 - _r2))
SPHERE_NX, SPHERE_NY = _nx, _ny


def render_shaded_sphere(img: Image.Image, cx: int, cy: int, lx: float, ly: float, lz: float) -> None:
    ndotl = np.maximum(0.0, SPHERE_NX * lx + SPHERE_NY * ly + SPHERE_NZ * lz)
    hx, hy, hz = lx, ly, lz + 1.0
    hn = math.sqrt(hx * hx + hy * hy + hz * hz) or 1.0
    ndoth = np.maximum(0.0, (SPHERE_NX * hx + SPHERE_NY * hy + SPHERE_NZ * hz) / hn)
    spec = np.power(ndoth, 28.0) * 0.45
    lit = 0.10 + 0.85 * ndotl
    r = np.clip((26 * lit + 250 * ndotl * 0.35 + 255 * spec), 0, 255).astype(np.uint8)
    g = np.clip((65 * lit + 190 * ndotl * 0.55 + 245 * spec), 0, 255).astype(np.uint8)
    b = np.clip((130 * lit + 95 * ndotl * 0.35 + 210 * spec), 0, 255).astype(np.uint8)
    patch = np.zeros((SPHERE_NX.shape[0], SPHERE_NX.shape[1], 4), dtype=np.uint8)
    patch[:, :, 0], patch[:, :, 1], patch[:, :, 2] = r, g, b
    patch[:, :, 3] = np.where(SPHERE_MASK, 255, 0).astype(np.uint8)
    sph = Image.fromarray(patch, "RGBA")
    img.paste(sph, (s(cx) - sph.width // 2, s(cy) - sph.height // 2), sph)


def draw_arrow(d: ImageDraw.ImageDraw, x1: float, y1: float, x2: float, y2: float, color: tuple[int, int, int], width: float = 5.0, head: float = 18.0) -> None:
    dx, dy = x2 - x1, y2 - y1
    dist = math.hypot(dx, dy)
    if dist < 4.0:
        return
    ang = math.atan2(dy, dx)
    hx = x2 - math.cos(ang) * (head * 0.65)
    hy = y2 - math.sin(ang) * (head * 0.65)
    d.line((s(x1), s(y1), s(hx), s(hy)), fill=color + (60,), width=s(width * 2.4))
    d.line((s(x1), s(y1), s(hx), s(hy)), fill=color + (255,), width=s(width))
    p1 = (s(x2), s(y2))
    p2 = (s(x2 - math.cos(ang - 0.40) * head), s(y2 - math.sin(ang - 0.40) * head))
    p3 = (s(x2 - math.cos(ang + 0.40) * head), s(y2 - math.sin(ang + 0.40) * head))
    d.polygon([p1, p2, p3], fill=color + (255,))


def draw_dashed_line(d: ImageDraw.ImageDraw, x1: float, y1: float, x2: float, y2: float, color: tuple[int, int, int, int], width: float = 2.5, dash: float = 10.0, gap: float = 8.0) -> None:
    dx, dy = x2 - x1, y2 - y1
    dist = math.hypot(dx, dy)
    if dist < 1.0:
        return
    ux, uy = dx / dist, dy / dist
    pos = 0.0
    while pos < dist:
        end = min(dist, pos + dash)
        d.line((s(x1 + ux * pos), s(y1 + uy * pos), s(x1 + ux * end), s(y1 + uy * end)), fill=color, width=s(width))
        pos += dash + gap


def draw_dashed_circle(d: ImageDraw.ImageDraw, cx: float, cy: float, r: float, color: tuple[int, int, int, int], width: float = 2.0) -> None:
    segs = 48
    for i in range(0, segs, 2):
        a0 = (i / segs) * math.tau
        a1 = ((i + 1) / segs) * math.tau
        d.line((s(cx + math.cos(a0) * r), s(cy + math.sin(a0) * r), s(cx + math.cos(a1) * r), s(cy + math.sin(a1) * r)), fill=color, width=s(width))


def draw_wrapped(d: ImageDraw.ImageDraw, x: float, y: float, max_w: float, text: str, font: ImageFont.FreeTypeFont, fill: tuple[int, ...], lh: float = 46.0) -> None:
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


def render_short_frame(base: Image.Image, fonts: Fonts, t: float, timelines: list[tuple[float, float, SceneSpec]]) -> Image.Image:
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

    # Top 4-scene progress tabs (x = 304..1024 -> 4 pills x 172px)
    for i, sc in enumerate(SCENES):
        px1 = 304 + i * 182
        px2 = px1 + 172
        active = i == scene.index
        done = t >= timelines[i][1]
        col = CYAN if active else (EMERALD if done else BORDER)
        d.rounded_rectangle(srect((px1, 150, px2, 186)), radius=s(6), fill=(20, 36, 62) if active else BG_PANEL, outline=col, width=s(1.4))
        d.text((s(px1 + 12), s(159)), sc.tab_label, font=fonts.get("bold", 14), fill=TEXT_FG if (active or done) else TEXT_MUTED)

    d.text((s(56), s(206)), scene.hook_l1, font=fonts.get("black", 52), fill=TEXT_FG)
    d.text((s(56), s(268)), scene.hook_l2, font=fonts.get("black", 58), fill=scene.hook_l2_col)

    dot_val = 0.0
    angle_deg = 90.0
    badge_txt = "TEXTBOOK?"
    badge_col = CORAL

    # Scene 1: School Textbook Formula Transformation
    if scene.index == 0:
        pulse = 1.0 + 0.03 * math.sin(t * 7.0)
        glow_on = u >= 0.55
        eq_col = CYAN if glow_on else TEXT_MUTED
        card_fill = (20, 34, 58) if glow_on else (28, 22, 32)
        card_out = CYAN if glow_on else CORAL

        d.rounded_rectangle(srect((CX - 340, CY - 115, CX + 340, CY + 95)), radius=s(16), fill=card_fill, outline=card_out, width=s(2.5))
        d.text((s(CX - 282), s(CY - 82)), "SCHOOL TEXTBOOK:", font=fonts.get("bold", 18), fill=CYAN if glow_on else CORAL)
        d.text((s(CX - 282), s(CY - 32)), "a · b = |a| |b| cos(θ)", font=fonts.get("monob", 42), fill=TEXT_FG)

        if not glow_on:
            d.text((s(CX - 282), s(CY + 38)), "Memorize for 5 marks... then forget??", font=fonts.get("reg", 22), fill=CORAL)
            d.text((s(CX + 260), s(CY - 160)), "Zzz...", font=fonts.get("bold", 26), fill=VIOLET)
        else:
            d.text((s(CX - 282), s(CY + 38)), "SECRET POWER OF 90% OF VIDEO GAMES!", font=fonts.get("bold", 21), fill=AMBER)

        dot_val = math.cos(lerp(0.8, 0.2, smoothstep(u)))
        angle_deg = math.degrees(math.acos(dot_val))
        badge_txt = "GAME SECRET!" if glow_on else "BORING MATH?"
        badge_col = CYAN if glow_on else CORAL

    # Scene 2: Flashlight Shadow Projection
    elif scene.index == 1:
        ang = ease_in_out(u, 0.05, 0.85, -0.35, -math.pi * 0.82)
        bx, by = math.cos(ang), math.sin(ang)
        dot_val = bx
        angle_deg = abs(math.degrees(math.atan2(by, bx)))

        # Flashlight rays
        for rx in range(CX - 240, CX + 260, 56):
            draw_arrow(d, rx, 468, rx, 514, GOLD, width=2.5, head=9.0)
        d.text((s(CX - 102), s(442)), "FLASHLIGHT RAYS", font=fonts.get("monob", 18), fill=GOLD)

        draw_dashed_circle(d, CX, CY, R, BORDER + (180,))
        tx, ty = CX + bx * R, CY + by * R
        sx = CX + bx * R
        draw_dashed_line(d, tx, ty, sx, CY, TEXT_MUTED + (210,), width=2.5)

        sh_col = EMERALD if dot_val >= 0 else CORAL
        d.line((s(CX), s(CY), s(sx), s(CY)), fill=sh_col + (85,), width=s(26))
        d.line((s(CX), s(CY), s(sx), s(CY)), fill=sh_col + (255,), width=s(13))
        draw_arrow(d, CX, CY, CX + R, CY, CYAN, width=5.5)
        draw_arrow(d, CX, CY, tx, ty, AMBER, width=6.0)
        d.ellipse(srect((sx - 8, CY - 8, sx + 8, CY + 8)), fill=sh_col, outline=TEXT_FG, width=s(2))
        d.text((s(clamp(sx - 68, 95, 790)), s(CY + 24)), f"Shadow = {dot_val:+.2f}", font=fonts.get("monob", 22), fill=sh_col)

        badge_txt = "SHADOW = DOT!"
        badge_col = EMERALD if dot_val >= 0 else CORAL

    # Scene 3: Rapid 3-Game Showcase (Racing -> 3D Planet -> Stealth Cone)
    elif scene.index == 2:
        sub = 0 if u < 0.33 else (1 if u < 0.67 else 2)
        if sub == 0:
            trk_ang = -0.35
            tx_v, ty_v = math.cos(trk_ang), math.sin(trk_ang)
            d.line((s(CX - tx_v * 340), s(CY - ty_v * 340), s(CX + tx_v * 340), s(CY + ty_v * 340)), fill=(28, 38, 58), width=s(120))
            draw_dashed_line(d, CX - tx_v * 310, CY - ty_v * 310, CX + tx_v * 310, CY + ty_v * 310, TEXT_MUTED + (150,), width=3.5, dash=22, gap=16)
            car_ang = ease_in_out(u, 0.05, 0.22, trk_ang, trk_ang + math.pi * 0.92)
            cx_v, cy_v = math.cos(car_ang), math.sin(car_ang)
            dot_val = tx_v * cx_v + ty_v * cy_v
            angle_deg = math.degrees(math.acos(clamp(dot_val, -1.0, 1.0)))
            ok = dot_val >= 0.0
            draw_arrow(d, CX, CY, CX + tx_v * R, CY + ty_v * R, CYAN, width=5.5)
            draw_arrow(d, CX, CY, CX + cx_v * R * 0.85, CY + cy_v * R * 0.85, EMERALD if ok else CORAL, width=6.5)
            if not ok:
                d.rounded_rectangle(srect((CX - 155, 456, CX + 155, 508)), radius=s(10), fill=CORAL + (215,))
                d.text((s(CX - 108), s(466)), "WRONG WAY!", font=fonts.get("black", 28), fill=TEXT_FG)
            badge_txt, badge_col = "1. RACING UI", CORAL if not ok else EMERALD
        elif sub == 1:
            ang = lerp(-0.4, -2.2, (u - 0.33) / 0.34)
            lx, ly, lz = math.cos(ang) * 0.92, math.sin(ang) * 0.92, 0.38
            render_shaded_sphere(img, CX, CY, lx, ly, lz)
            nx, ny = 0.707, -0.707
            dot_val = max(0.0, nx * math.cos(ang) + ny * math.sin(ang))
            angle_deg = math.degrees(math.acos(clamp(nx * math.cos(ang) + ny * math.sin(ang), -1.0, 1.0)))
            sx_r, sy_r = CX + nx * SPHERE_R, CY + ny * SPHERE_R
            draw_arrow(d, sx_r, sy_r, sx_r + nx * 82, sy_r + ny * 82, CYAN, width=5.0)
            draw_arrow(d, sx_r, sy_r, sx_r + math.cos(ang) * 82, sy_r + math.sin(ang) * 82, AMBER, width=4.5)
            sun_x, sun_y = CX + math.cos(ang) * 230, CY + math.sin(ang) * 230
            d.ellipse(srect((sun_x - 24, sun_y - 24, sun_x + 24, sun_y + 24)), fill=GOLD + (65,))
            d.ellipse(srect((sun_x - 16, sun_y - 16, sun_x + 16, sun_y + 16)), fill=GOLD, outline=TEXT_FG, width=s(2))
            badge_txt, badge_col = "2. 3D LIGHTING", GOLD
        else:
            dot_val, angle_deg = -0.82, 145.0
            d.pieslice(srect((CX - R * 1.1, CY - R * 1.1, CX + R * 1.1, CY + R * 1.1)), -40, 40, fill=EMERALD + (45,), outline=EMERALD, width=s(3))
            draw_arrow(d, CX, CY, CX + R * 0.9, CY, CYAN, width=6.0)
            draw_arrow(d, CX, CY, CX - R * 0.72, CY - R * 0.48, AMBER, width=5.0)
            d.ellipse(srect((CX - 16, CY - 16, CX + 16, CY + 16)), fill=CYAN)
            d.ellipse(srect((CX - R * 0.72 - 14, CY - R * 0.48 - 14, CX - R * 0.72 + 14, CY - R * 0.48 + 14)), fill=EMERALD, outline=TEXT_FG, width=s(2))
            badge_txt, badge_col = "3. STEALTH AI", EMERALD

    # Scene 4: School Math = Game Magic Summary Hub
    else:
        dot_val = 1.0
        angle_deg = 0.0
        badge_txt = "WATCH EP. 1!"
        badge_col = EMERALD

        # Central formula hub + 3 game cards
        d.rounded_rectangle(srect((CX - 190, CY - 180, CX + 190, CY - 90)), radius=s(12), fill=(22, 38, 66), outline=CYAN, width=s(2.5))
        d.text((s(CX - 148), s(CY - 150)), "cos(θ)  /  a · b", font=fonts.get("monob", 30), fill=CYAN)

        cards = [
            (CX - 280, CY + 20, "STEALTH AI", "Vision Cone", EMERALD),
            (CX, CY + 20, "3D SHADERS", "Sun Lighting", GOLD),
            (CX + 280, CY + 20, "RACING UI", "Wrong Way", CORAL),
        ]
        for cx_c, cy_c, t1, t2, col in cards:
            draw_arrow(d, CX, CY - 90, cx_c, cy_c - 48, col, width=4.0, head=13.0)
            d.rounded_rectangle(srect((cx_c - 122, cy_c - 45, cx_c + 122, cy_c + 65)), radius=s(12), fill=(18, 28, 46), outline=col, width=s(2))
            d.text((s(cx_c - 95), s(cy_c - 22)), t1, font=fonts.get("bold", 21), fill=col)
            d.text((s(cx_c - 86), s(cy_c + 16)), t2, font=fonts.get("reg", 19), fill=TEXT_FG)

    # Top inside stage HUD
    d.rounded_rectangle(srect((80, 382, 340, 422)), radius=s(8), fill=(18, 28, 48), outline=badge_col, width=s(1.5))
    d.text((s(96), s(391)), badge_txt, font=fonts.get("monob", 18), fill=badge_col)

    d.rounded_rectangle(srect((665, 380, 1000, 444)), radius=s(10), fill=(16, 25, 44), outline=BORDER, width=s(1.5))
    disp_dot = 0.0 if abs(dot_val) < 0.005 else dot_val
    dcol = EMERALD if disp_dot > 0.1 else (CORAL if disp_dot < -0.1 else VIOLET)
    d.text((s(684), s(392)), f"dot: {disp_dot:+.2f}", font=fonts.get("monob", 28), fill=dcol)
    d.text((s(886), s(397)), f"{int(round(angle_deg)):3d}°", font=fonts.get("monob", 22), fill=TEXT_FG)

    # Bottom alignment bar inside stage
    gx1, gx2, gy = 140, 940, 1068
    d.rounded_rectangle(srect((gx1, gy, gx2, gy + 14)), radius=s(7), fill=(26, 36, 58))
    mid = (gx1 + gx2) / 2
    mx = lerp(gx1, gx2, clamp((disp_dot + 1.0) / 2.0, 0.0, 1.0))
    d.line((s(mid), s(gy - 5), s(mid), s(gy + 19)), fill=VIOLET, width=s(2.5))
    if disp_dot >= 0:
        d.rectangle(srect((mid, gy + 2, mx, gy + 12)), fill=EMERALD)
    else:
        d.rectangle(srect((mx, gy + 2, mid, gy + 12)), fill=CORAL)
    d.ellipse(srect((mx - 11, gy - 4, mx + 11, gy + 18)), fill=dcol, outline=TEXT_FG, width=s(2))
    d.text((s(140), s(1090)), "-1.0 BACK", font=fonts.get("monob", 15), fill=CORAL)
    d.text((s(505), s(1090)), "0.0", font=fonts.get("monob", 15), fill=VIOLET)
    d.text((s(838), s(1090)), "+1.0 FRONT", font=fonts.get("monob", 15), fill=EMERALD)

    # Skit subtitle box
    turn = pick_active_turn(scene, lt, dur)
    sp_col = AMBER if turn.speaker == "Arjun" else CYAN
    sp_tag = "ARJUN (GAMER)" if turn.speaker == "Arjun" else "KARTHIK (DEV)"
    d.rounded_rectangle(srect((82, 1170, 310, 1210)), radius=s(8), fill=sp_col + (35,), outline=sp_col, width=s(1.5))
    d.text((s(98), s(1179)), sp_tag, font=fonts.get("bold", 17), fill=sp_col)
    draw_wrapped(d, 82, 1232, 800, turn.screen_text, fonts.get("bold", 34), TEXT_FG, lh=46.0)

    return img.resize((W, H), Image.Resampling.BILINEAR)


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

    freqs = (523.25, 587.33, 659.25, 783.99)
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


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Situation-First 2-Speaker Tanglish Short #2 (1080x1920).")
    parser.add_argument("--out", default="Ep01_Short02_SchoolMath_Tanglish_1080x1920.mp4", help="Output 9:16 MP4 path")
    parser.add_argument("--clip-dir", default="short02_clips", help="Directory to cache scene WAVs")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--preview-dir", default="", help="Render 4 vertical keyframe PNGs only and exit")
    args = parser.parse_args()

    fonts = Fonts()
    base = build_base(fonts)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        timelines = [(0.0, 8.5, SCENES[0]), (8.5, 18.0, SCENES[1]), (18.0, 28.5, SCENES[2]), (28.5, 36.0, SCENES[3])]
        for name, ts in (("s2_1_rant.png", 3.5), ("s2_2_shadow.png", 13.0), ("s2_3_planet.png", 23.5), ("s2_4_payoff.png", 32.0)):
            im = render_short_frame(base, fonts, ts, timelines)
            p = os.path.join(args.preview_dir, name)
            im.save(p)
            print("Saved preview:", p)
        return

    if not os.environ.get("GEMINI_API_KEY"):
        print("ERROR: GEMINI_API_KEY is not set in this shell.", file=sys.stderr)
        print("Run in PowerShell:  $env:GEMINI_API_KEY = 'YOUR_KEY'", file=sys.stderr)
        raise SystemExit(2)

    from google import genai
    from google.genai._gaos.utils.retries import RetryConfig

    client = genai.Client(http_options={"api_version": "v1beta", "timeout": 60000})
    client.interactions.sdk_configuration.retry_config = RetryConfig("none", None, False)

    os.makedirs(args.clip_dir, exist_ok=True)
    voices = ensure_chennai_voices(client, args.clip_dir)

    scene_wavs: list[np.ndarray] = []
    timelines: list[tuple[float, float, SceneSpec]] = []
    cur_t = 0.0
    gap = 0.35

    for idx, sc in enumerate(SCENES):
        wav_path = os.path.join(args.clip_dir, f"{sc.slug}.wav")
        synth_scene_dialogue(client, sc, voices, wav_path, model=args.model)
        arr = wav_to_float44k(wav_path)
        dur = len(arr) / float(SR) + gap
        scene_wavs.append(arr)
        timelines.append((cur_t, cur_t + dur, sc))
        cur_t += dur
        if idx < len(SCENES) - 1:
            time.sleep(3.0)

    total_dur = cur_t + 0.5
    print(f"Total synced Tanglish Short #2 duration: {total_dur:.2f}s", flush=True)

    mix = synthesize_sfx_bed(total_dur, timelines)
    for arr, (t0, _, _) in zip(scene_wavs, timelines):
        i0 = int(t0 * SR)
        use_n = min(len(arr), len(mix) - i0)
        mix[i0 : i0 + use_n] += arr[:use_n]
    mix = np.clip(mix, -0.98, 0.98)

    out_dir = os.path.dirname(os.path.abspath(args.out))
    tmp_vid = os.path.join(out_dir, "_tmp_short2_v.mp4")
    tmp_aud = os.path.join(out_dir, "_tmp_short2_a.wav")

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
        frame = render_short_frame(base, fonts, ts, timelines)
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

    srt_out = os.path.join(out_dir, "Ep01_Short02_SchoolMath_Captions.srt")
    write_srt(timelines, srt_out)
    print(f"Done! {args.out} ({total_dur:.1f}s @ {FPS}fps, 1080x1920) built in {time.time() - t_start:.1f}s")
    print(f"Captions saved: {srt_out}")


if __name__ == "__main__":
    main()
