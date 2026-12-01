"""Build Short #1 (9:16 1080x1920): Situation-first 2-friend Tanglish Stealth Guard skit -> Dot Product.

Step 1: Designs/caches 2 natural Chennai Tamil (ta-IN) voices via Gemini Voice Design (or falls back cleanly)
        and synthesizes 3 multi-speaker Tanglish dialogue scenes using gemini-3.8-flash-tts.
Step 2: Measures exact spoken durations and renders synced 1080x1920 30fps vector visuals + SFX + captions.
"""

from __future__ import annotations

import argparse
import base64
import io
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
R = 235


@dataclass(frozen=True)
class Turn:
    speaker: str       # "Arjun" | "Karthik"
    style: str         # speech_metadata.style
    tts_text: str      # Mixed Tamil script + English words for natural ta-IN phonetics
    screen_text: str   # Crisp Romanized Tanglish subtitle rendered on video


@dataclass(frozen=True)
class SceneSpec:
    index: int
    slug: str
    hook_l1: str
    hook_l2: str
    hook_l2_col: tuple[int, int, int]
    turns: list[Turn]
    fallback_dur: float


SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_situation",
        hook_l1="PINNADI PONAALUM",
        hook_l2="SPOTTED-AA?!",
        hook_l2_col=CORAL,
        fallback_dur=9.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="frustrated, dramatic young Chennai Tamil gamer reacting while playing",
                tts_text="<gasp> டேய் மச்சான்! நான் அந்த guard-க்கு பின்னாடி தானே போனேன்... பின்னாடி கண்ணு வச்சிருக்கானா இவன்?!",
                screen_text="Dei machaan! Guard pinnadi thaane ponen... pinnadi kannu vachirukaana?!",
            ),
            Turn(
                speaker="Karthik",
                style="amused, teasing Chennai Tamil indie developer friend chuckling casually",
                tts_text="<chuckle> அது AI smart இல்லடா! |wait what?!| உன் developer friend பண்ணின beginner mistake!",
                screen_text="Adhu AI smart illa da! Un developer friend pannina beginner mistake!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_reveal",
        hook_l1="1 LINE FIX:",
        hook_l2="DOT PRODUCT",
        hook_l2_col=AMBER,
        fallback_dur=12.5,
        turns=[
            Turn(
                speaker="Karthik",
                style="energetic, natural Chennai Tamil tech storyteller explaining clearly to a friend",
                tts_text="Distance மட்டும் check பண்ணா, இந்த circle-குள்ள எங்க நின்னாலும் மாட்டிப்ப! <short pause> ஆனா ஒரே ஒரு Dot Product formula போட்டா, நீ முன்னாடி இருக்கியா இல்ல பின்னாடி இருக்கியானு engine-க்கு correct-ஆ தெரியும்!",
                screen_text="Circle check-na enga ninnalum maattipa! Dot Product potta: Front vs Back instant-aa theriyum!",
            ),
            Turn(
                speaker="Arjun",
                style="surprised and impressed young Chennai Tamil reaction",
                tts_text="அடேங்கப்பா! ஒரே ஒரு multiplication-லயா?!",
                screen_text="Adengappa! Ore oru multiplication-laya?!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_payoff",
        hook_l1="SAME MATH IN",
        hook_l2="3 GAME GENRES",
        hook_l2_col=CYAN,
        fallback_dur=8.5,
        turns=[
            Turn(
                speaker="Karthik",
                style="warm, punchy Chennai Tamil YouTube Shorts outro",
                tts_text="ஆமாடா! இந்த same math-தான் stealth, sunlight shaders, racing wrong-way எல்லாத்துலயும் work ஆகுது. Full animated video கீழ pinned link-ல இருக்கு—பாத்துட்டு comment பண்ணு!",
                screen_text="Stealth, 3D Sunlight, Wrong-Way UI — ellame same formula! Full Ep.1 below!",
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
    """Design & cache 2 natural Chennai Tamil personas via Voice Design, falling back cleanly."""
    vfile = os.path.join(clip_dir, "voices.json")
    if os.path.exists(vfile):
        with open(vfile, "r", encoding="utf-8") as f:
            return json.load(f)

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
            print(f"  Created {name} -> {v.id}", flush=True)
        except Exception as exc:
            print(f"  Voice Design unavailable for {name} ({str(exc).splitlines()[0][:100]}); using prebuilt {fallbacks[name]}.", flush=True)
            result[name] = fallbacks[name]

    with open(vfile, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    return result


def synth_scene_dialogue(client, scene: SceneSpec, voices: dict[str, str], out_wav: str, model: str = "gemini-3.8-flash-tts") -> None:
    """Synthesize a multi-speaker Tanglish dialogue scene in 1 API call."""
    if os.path.exists(out_wav):
        print(f"Using cached {os.path.basename(out_wav)}", flush=True)
        return

    content_items = [
        {
            "type": "text",
            "text": tr.tts_text,
            "annotations": [
                {
                    "type": "speech_metadata",
                    "speaker": tr.speaker,
                    "style": tr.style,
                }
            ],
        }
        for tr in scene.turns
    ]

    speaker_list = []
    seen = set()
    for tr in scene.turns:
        if tr.speaker not in seen:
            seen.add(tr.speaker)
            speaker_list.append({"speaker": tr.speaker, "voice": voices[tr.speaker]})
    # Multi-speaker config accepts 2 speakers; include both consistently
    for sp in ("Arjun", "Karthik"):
        if sp not in seen:
            speaker_list.append({"speaker": sp, "voice": voices[sp]})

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
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        fr = wf.getframerate()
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

    # Top brand pill inside safe area
    d.rounded_rectangle(srect((56, 150, 340, 186)), radius=s(6), fill=(18, 28, 48), outline=BORDER, width=s(1.2))
    d.text((s(70), s(159)), "BUILDINTAMIL STUDIO", font=fonts.get("bold", 15), fill=CYAN)

    # Central stage card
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

    # Dialogue caption box (leaves right side clear for Shorts buttons & bottom clear for CTA)
    d.rounded_rectangle(srect((56, 1148, 916, 1418)), radius=s(14), fill=BG_PANEL, outline=BORDER, width=s(1.6))

    # Bottom Funnel CTA pill (above Shorts UI caption overlay)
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
SPHERE_NX = _nx
SPHERE_NY = _ny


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


def draw_wrapped(d: ImageDraw.ImageDraw, x: float, y: float, max_w: float, text: str, font: ImageFont.FreeTypeFont, fill: tuple[int, ...], lh: float = 42.0) -> None:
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

    # Top progress pills (3 scenes)
    labels = ["1. BUG", "2. DOT FIX", "3. 3 GAMES"]
    for i, lbl in enumerate(labels):
        px1 = 360 + i * 226
        px2 = px1 + 214
        active = i == scene.index
        done = t >= timelines[i][1]
        col = CYAN if active else (EMERALD if done else BORDER)
        d.rounded_rectangle(srect((px1, 150, px2, 186)), radius=s(6), fill=(20, 36, 62) if active else BG_PANEL, outline=col, width=s(1.4))
        d.text((s(px1 + 14), s(159)), lbl, font=fonts.get("bold", 15), fill=TEXT_FG if (active or done) else TEXT_MUTED)

    # Big 2-line Hook Header
    d.text((s(56), s(206)), scene.hook_l1, font=fonts.get("black", 54), fill=TEXT_FG)
    d.text((s(56), s(268)), scene.hook_l2, font=fonts.get("black", 58), fill=scene.hook_l2_col)

    dot_val = 0.0
    angle_deg = 90.0
    badge_txt = "BUG"
    badge_col = CORAL

    # Scene 1: Broken Circle Stealth Bug
    if scene.index == 0:
        ang = ease_in_out(u, 0.05, 0.55, math.pi * 0.65, math.pi * 0.96)
        dist = ease_in_out(u, 0.05, 0.55, R * 1.25, R * 0.78)
        px = CX + math.cos(ang) * dist
        py = CY + math.sin(ang) * dist
        dot_val = math.cos(ang)
        angle_deg = abs(math.degrees(math.atan2(math.sin(ang), math.cos(ang))))
        spotted = dist < R * 1.15

        zr = R * 1.15
        d.ellipse(srect((CX - zr, CY - zr, CX + zr, CY + zr)), fill=CORAL + (48,) if spotted else BLUE + (28,), outline=CORAL if spotted else BLUE, width=s(3))
        if spotted:
            pulse = 1.0 + 0.07 * math.sin(t * 16.0)
            d.ellipse(srect((CX - zr * pulse, CY - zr * pulse, CX + zr * pulse, CY + zr * pulse)), outline=CORAL + (150,), width=s(2.5))
            d.rounded_rectangle(srect((CX - 125, 456, CX + 125, 504)), radius=s(10), fill=CORAL + (220,))
            d.text((s(CX - 86), s(466)), "SPOTTED?!", font=fonts.get("black", 27), fill=TEXT_FG)

        draw_arrow(d, CX, CY, CX + R * 0.85, CY, CYAN, width=6.0)
        draw_arrow(d, CX, CY, px, py, CORAL if spotted else AMBER, width=4.0)
        d.ellipse(srect((CX - 18, CY - 18, CX + 18, CY + 18)), fill=CYAN, outline=TEXT_FG, width=s(2.5))
        d.text((s(CX - 34), s(CY + 26)), "Guard A", font=fonts.get("bold", 19), fill=CYAN)

        pcol = CORAL if spotted else EMERALD
        d.ellipse(srect((px - 15, py - 15, px + 15, py + 15)), fill=pcol, outline=TEXT_FG, width=s(2.5))
        d.text((s(px - 38), s(py - 40)), "Arjun", font=fonts.get("bold", 19), fill=pcol)
        badge_txt = "BUG: CIRCLE" if spotted else "SNEAKING"
        badge_col = CORAL if spotted else AMBER

    # Scene 2: Flip Circle -> Dot Cone -> Safe Behind -> Caught Front
    elif scene.index == 1:
        cone_deg = 80.0
        thresh = math.cos(math.radians(cone_deg / 2.0))
        if u < 0.22:
            # Show circle turning into dot cone
            ang = math.pi * 0.94
            dist = R * 0.78
            use_cone = u >= 0.10
        elif u < 0.74:
            # Sneak safely BEHIND guard (staying around pi = 180 deg, never crossing 0!)
            ang = ease_in_out(u, 0.22, 0.74, math.pi * 0.76, math.pi * 1.28)
            dist = R * 0.82
            use_cone = True
        else:
            # Step into front cone -> caught!
            ang = ease_in_out(u, 0.74, 0.94, math.pi * 1.28, math.pi * 1.88)
            dist = R * 0.88
            use_cone = True

        px = CX + math.cos(ang) * dist
        py = CY + math.sin(ang) * dist
        dot_val = math.cos(ang)
        angle_deg = abs(math.degrees(math.atan2(math.sin(ang), math.cos(ang))))
        spotted = (dot_val > thresh) if use_cone else True

        zr = R * 1.15
        if not use_cone:
            d.ellipse(srect((CX - zr, CY - zr, CX + zr, CY + zr)), fill=CORAL + (40,), outline=CORAL, width=s(3))
        else:
            d.pieslice(srect((CX - zr, CY - zr, CX + zr, CY + zr)), -40, 40, fill=CORAL + (60,) if spotted else EMERALD + (38,), outline=CORAL if spotted else EMERALD, width=s(3))

        draw_arrow(d, CX, CY, CX + R * 0.9, CY, CYAN, width=6.0)
        draw_arrow(d, CX, CY, px, py, CORAL if spotted else AMBER, width=4.5)
        d.ellipse(srect((CX - 18, CY - 18, CX + 18, CY + 18)), fill=CYAN, outline=TEXT_FG, width=s(2.5))
        pcol = CORAL if spotted else EMERALD
        d.ellipse(srect((px - 15, py - 15, px + 15, py + 15)), fill=pcol, outline=TEXT_FG, width=s(2.5))

        pill_lbl = "CAUGHT! dot > 0.77" if spotted else ("SAFE! dot < 0 (BEHIND)" if dot_val < 0 else "SAFE! OUTSIDE CONE")
        d.rounded_rectangle(srect((CX - 168, 456, CX + 168, 504)), radius=s(10), fill=pcol + (45,), outline=pcol, width=s(2))
        d.text((s(CX - 144), s(468)), pill_lbl, font=fonts.get("monob", 21), fill=pcol)
        badge_txt = "IN CONE" if spotted else "SAFE BLIND SPOT"
        badge_col = CORAL if spotted else EMERALD

    # Scene 3: 3-Genre Showcase Payoff
    else:
        sub = 0 if u < 0.34 else (1 if u < 0.67 else 2)
        if sub == 0:
            # Stealth Cone
            dot_val, angle_deg = 0.88, 28.0
            d.pieslice(srect((CX - R * 1.1, CY - R * 1.1, CX + R * 1.1, CY + R * 1.1)), -38, 38, fill=EMERALD + (45,), outline=EMERALD, width=s(3))
            draw_arrow(d, CX, CY, CX + R * 0.9, CY, CYAN, width=6.0)
            draw_arrow(d, CX, CY, CX + R * 0.78, CY - R * 0.42, AMBER, width=4.5)
            badge_txt, badge_col = "1. STEALTH AI", EMERALD
        elif sub == 1:
            # Real NumPy dot(N, L) Sun Lighting
            ang = lerp(-0.5, -2.1, (u - 0.34) / 0.33)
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
            # Racing Wrong Way
            dot_val, angle_deg = -0.85, 148.0
            draw_arrow(d, CX, CY, CX + R * 0.85, CY - 90, CYAN, width=5.5)
            draw_arrow(d, CX, CY, CX - R * 0.78, CY + 82, CORAL, width=5.5)
            d.rounded_rectangle(srect((CX - 150, 456, CX + 150, 506)), radius=s(10), fill=CORAL + (210,))
            d.text((s(CX - 104), s(466)), "WRONG WAY!", font=fonts.get("black", 28), fill=TEXT_FG)
            badge_txt, badge_col = "3. RACING UI", CORAL

    # Stage HUD row (top inside stage)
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

    # Skit Subtitle Box
    turn = pick_active_turn(scene, lt, dur)
    sp_col = AMBER if turn.speaker == "Arjun" else CYAN
    sp_tag = "ARJUN (PLAYER)" if turn.speaker == "Arjun" else "KARTHIK (DEV)"
    d.rounded_rectangle(srect((82, 1172, 310, 1212)), radius=s(8), fill=sp_col + (35,), outline=sp_col, width=s(1.5))
    d.text((s(98), s(1181)), sp_tag, font=fonts.get("bold", 17), fill=sp_col)
    draw_wrapped(d, 82, 1234, 800, turn.screen_text, fonts.get("bold", 35), TEXT_FG, lh=48.0)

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

    for t0, _, sc in timelines:
        chime(t0 + 0.05, 523.25 if sc.index == 0 else (659.25 if sc.index == 1 else 783.99))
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
    parser = argparse.ArgumentParser(description="Generate Situation-First 2-Speaker Tanglish Short #1 (1080x1920).")
    parser.add_argument("--out", default="Ep01_Short01_Tanglish_1080x1920.mp4", help="Output 9:16 MP4 path")
    parser.add_argument("--clip-dir", default="short01_clips", help="Directory to cache designed voices and scene WAVs")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--preview-dir", default="", help="Render 3 vertical keyframe PNGs only and exit")
    args = parser.parse_args()

    fonts = Fonts()
    base = build_base(fonts)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        timelines = [(0.0, 9.0, SCENES[0]), (9.0, 21.5, SCENES[1]), (21.5, 30.0, SCENES[2])]
        for name, ts in (("s1_bug.png", 4.5), ("s2_fix.png", 14.5), ("s3_genres.png", 26.5)):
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
    print(f"Total synced Tanglish Short duration: {total_dur:.2f}s", flush=True)

    # Assemble audio mix (SFX bed + dialogue)
    mix = synthesize_sfx_bed(total_dur, timelines)
    for arr, (t0, _, _) in zip(scene_wavs, timelines):
        i0 = int(t0 * SR)
        use_n = min(len(arr), len(mix) - i0)
        mix[i0 : i0 + use_n] += arr[:use_n]
    mix = np.clip(mix, -0.98, 0.98)

    out_dir = os.path.dirname(os.path.abspath(args.out))
    tmp_vid = os.path.join(out_dir, "_tmp_short_v.mp4")
    tmp_aud = os.path.join(out_dir, "_tmp_short_a.wav")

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

    srt_out = os.path.join(out_dir, "Ep01_Short01_Tanglish_Captions.srt")
    write_srt(timelines, srt_out)
    print(f"Done! {args.out} ({total_dur:.1f}s @ {FPS}fps, 1080x1920) built in {time.time() - t_start:.1f}s")
    print(f"Captions saved: {srt_out}")


if __name__ == "__main__":
    main()
