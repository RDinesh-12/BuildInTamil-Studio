"""Shared audio, 1-call Audio-First TTS, DP silence splitting, UI chrome, and thumbnail helpers for BuildInTamil Studio."""

from __future__ import annotations

import argparse
import base64
import json
import math
import os
import re
import subprocess
import sys
import time
import wave
from dataclasses import dataclass
from typing import Callable

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

# ---------------------------------------------------------------------------
# Shared Resolution & Color Palette
# ---------------------------------------------------------------------------

SHORT_W, SHORT_H = 1080, 1920
SHORT_AA = 1.5
SHORT_RW, SHORT_RH = int(round(SHORT_W * SHORT_AA)), int(round(SHORT_H * SHORT_AA))
SHORT_STAGE = (56, 360, 1024, 1120)
SHORT_CX, SHORT_CY = 540, 720

MAIN_W, MAIN_H = 1280, 720
MAIN_AA = 2
MAIN_RW, MAIN_RH = MAIN_W * MAIN_AA, MAIN_H * MAIN_AA
MAIN_STAGE = (24, 68, 836, 646)
MAIN_CX = (MAIN_STAGE[0] + MAIN_STAGE[2]) // 2
MAIN_CY = (MAIN_STAGE[1] + MAIN_STAGE[3]) // 2

SR = 44100
SHORT_FPS = 30
MAIN_FPS = 24

BG_PAGE = (10, 14, 24)
BG_PANEL = (15, 22, 37)
BG_STAGE = (9, 14, 26)
BORDER = (34, 48, 72)
GRID_MINOR = (20, 30, 48)
GRID_MAJOR = (38, 56, 86)

TEXT_FG = (248, 250, 252)
TEXT_MUTED = (148, 163, 184)
TEXT_DIM = (100, 116, 139)

CYAN = (34, 211, 238)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
CORAL = (248, 113, 113)
VIOLET = (167, 139, 250)
MAGENTA = (244, 114, 182)
BLUE = (59, 130, 246)
GOLD = (250, 204, 21)


# ---------------------------------------------------------------------------
# Core Data Structures & Math Helpers
# ---------------------------------------------------------------------------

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


def fmt_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000.0))
    s_tot, ms_rem = divmod(ms, 1000)
    m_tot, s_rem = divmod(s_tot, 60)
    h_tot, min_rem = divmod(m_tot, 60)
    return f"{h_tot:02d}:{min_rem:02d}:{s_rem:02d},{ms_rem:03d}"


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


@dataclass(frozen=True)
class BeatInfo:
    index: int
    code: str
    short_label: str
    title: str
    start: float
    end: float
    takeaway: str


@dataclass(frozen=True)
class BeatCue:
    index: int
    slug: str
    start_sec: float
    end_sec: float
    turns: list[Turn]


class Fonts:
    """Windows font loader parameterized cleanly by anti-aliasing scale factor."""

    def __init__(self, scale: float = 1.0) -> None:
        base = r"C:\Windows\Fonts"
        self.scale = scale
        self.paths = {
            "black": os.path.join(base, "seguibl.ttf"),
            "bold": os.path.join(base, "segoeuib.ttf"),
            "reg": os.path.join(base, "segoeui.ttf"),
            "mono": os.path.join(base, "consola.ttf"),
            "monob": os.path.join(base, "consolab.ttf"),
        }
        self._cache: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}

    def get(self, kind: str, size: int) -> ImageFont.FreeTypeFont:
        key = (kind, size)
        if key not in self._cache:
            self._cache[key] = ImageFont.truetype(self.paths[kind], int(round(size * self.scale)))
        return self._cache[key]


def scale_val(v: float, aa: float) -> int:
    return int(round(v * aa))


def scale_rect(box: tuple[float, float, float, float], aa: float) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = box
    return (scale_val(min(x0, x1), aa), scale_val(min(y0, y1), aa), scale_val(max(x0, x1), aa), scale_val(max(y0, y1), aa))


def draw_wrapped_text(
    d: ImageDraw.ImageDraw,
    x: float,
    y: float,
    max_w: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, ...],
    aa: float = 1.0,
    lh: float = 22.0,
    max_lines: int = 3,
) -> None:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        if d.textbbox((0, 0), cand, font=font)[2] <= scale_val(max_w, aa):
            cur = cand
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    for i, ln in enumerate(lines[:max_lines]):
        d.text((scale_val(x, aa), scale_val(y + i * lh, aa)), ln, font=font, fill=fill)


def draw_arrow(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    color: tuple[int, int, int],
    aa: float = 2.0,
    width: float = 3.0,
    head_len: float = 11.0,
) -> None:
    d.line((scale_val(x1, aa), scale_val(y1, aa), scale_val(x2, aa), scale_val(y2, aa)), fill=color, width=scale_val(width, aa))
    ang = math.atan2(y2 - y1, x2 - x1)
    for delta in (2.55, -2.55):
        hx = x2 + head_len * math.cos(ang + delta)
        hy = y2 + head_len * math.sin(ang + delta)
        d.line((scale_val(x2, aa), scale_val(y2, aa), scale_val(hx, aa), scale_val(hy, aa)), fill=color, width=scale_val(width, aa))


def draw_progress_bar(
    d: ImageDraw.ImageDraw,
    x: float,
    y: float,
    w: float,
    h: float,
    frac: float,
    bg_col: tuple[int, int, int],
    fg_col: tuple[int, int, int],
    aa: float = 2.0,
) -> None:
    frac = clamp(frac, 0.0, 1.0)
    d.rounded_rectangle(scale_rect((x, y, x + w, y + h), aa), radius=scale_val(h * 0.45, aa), fill=bg_col)
    if frac > 0.02:
        d.rounded_rectangle(scale_rect((x, y, x + w * frac, y + h), aa), radius=scale_val(h * 0.45, aa), fill=fg_col)


def draw_packet_dots(
    d: ImageDraw.ImageDraw,
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    col: tuple[int, int, int],
    phase: float,
    aa: float = 2.0,
    count: int = 3,
    radius: float = 4.5,
) -> None:
    for i in range(count):
        u = (phase + i / float(count)) % 1.0
        px = lerp(x1, x2, u)
        py = lerp(y1, y2, u)
        d.ellipse(scale_rect((px - radius, py - radius, px + radius, py + radius), aa), fill=col)


# ---------------------------------------------------------------------------
# Voice Verification, Voice Design, & Resilient 1-Call Audio-First TTS
# ---------------------------------------------------------------------------

def _short_err(exc: BaseException, limit: int = 140) -> str:
    lines = [ln.strip() for ln in str(exc).splitlines() if ln.strip()]
    return (lines[0] if lines else type(exc).__name__)[:limit]


def _voice_accessible(client, voice_id: str) -> bool:
    if not voice_id:
        return False
    if not str(voice_id).startswith("voice_"):
        return True
    try:
        client.voices.get(id=voice_id, timeout=15.0)
        return True
    except Exception as exc:
        print(f"  Voice {voice_id} unavailable on active key ({_short_err(exc, 90)}).", flush=True)
        return False


def ensure_chennai_voices(client, clip_dir: str, force_create: bool = False) -> dict[str, str]:
    vfile = os.path.join(clip_dir, "voices.json")
    if not force_create and os.path.exists(vfile):
        with open(vfile, "r", encoding="utf-8") as f:
            data = json.load(f)
        if _voice_accessible(client, data.get("Arjun", "")) and _voice_accessible(client, data.get("Karthik", "")):
            return data

    # Search sibling clip folders for previously verified project voices
    if not force_create:
        root_dir = os.path.dirname(os.path.dirname(os.path.abspath(clip_dir)))
        for cand_sub in os.listdir(root_dir) if os.path.isdir(root_dir) else []:
            for nested in (cand_sub, os.path.join(cand_sub, "ep03_short01_clips"), os.path.join(cand_sub, "short_clips")):
                sv = os.path.join(root_dir, nested, "voices.json")
                if os.path.exists(sv):
                    try:
                        with open(sv, "r", encoding="utf-8") as f:
                            data = json.load(f)
                        if _voice_accessible(client, data.get("Arjun", "")) and _voice_accessible(client, data.get("Karthik", "")):
                            with open(vfile, "w", encoding="utf-8") as out_f:
                                json.dump(data, out_f, indent=2)
                            return data
                    except Exception:
                        pass

    personas = {
        "Arjun": (
            "Chennai Gamer Arjun",
            "An expressive 23-year-old Chennai Tamil male gamer, lively and curious, speaking fast conversational Tamil mixed naturally with English gaming words.",
        ),
        "Karthik": (
            "Chennai Dev Karthik",
            "A warm, witty 26-year-old Chennai Tamil male indie game developer, friendly storyteller tone, clear Tamil rhythm with crisp English technical words.",
        ),
    }
    fallbacks = {"Arjun": "Puck", "Karthik": "Charon"}
    result: dict[str, str] = {}

    try:
        listed = client.voices.list(type_=["prompted"], page_size=50, timeout=15.0)
        by_name = {getattr(v, "display_name", ""): getattr(v, "id", "") for v in (getattr(listed, "voices", None) or [])}
        for name, (disp, _) in personas.items():
            if by_name.get(disp):
                print(f"Reusing existing custom voice for {name}: {by_name[disp]}", flush=True)
                result[name] = by_name[disp]
    except Exception as exc:
        print(f"  Skipping custom voice list lookup ({_short_err(exc, 80)}).", flush=True)

    for name, (disp, prompt) in personas.items():
        if name in result:
            continue
        try:
            print(f"Designing custom Chennai voice for {name}...", flush=True)
            v = client.voices.create(
                store=True,
                timeout=60.0,
                voice={
                    "model": "gemini-3.8-flash-tts",
                    "type": "prompted",
                    "display_name": disp,
                    "gender": "male",
                    "language_code": "ta-IN",
                    "prompted": {"input": prompt},
                },
            )
            vid = getattr(v, "id", None)
            if not vid:
                raise RuntimeError("voices.create returned empty voice id")
            result[name] = vid
        except Exception as exc:
            print(f"  Voice Design fallback for {name} ({_short_err(exc, 90)}) -> {fallbacks[name]}", flush=True)
            result[name] = fallbacks[name]

    with open(vfile, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    return result


def _strip_tags(text: str) -> str:
    return re.sub(r"<[^>]+>", " ", text)


def _spoken_weight(turns: list[Turn]) -> float:
    chars = sum(len(" ".join(_strip_tags(tr.tts_text).split())) for tr in turns)
    return float(max(20, chars + max(0, len(turns) - 1) * 18))


def build_combined_turns(groups: list, pause_tag: str = "<long pause>") -> tuple[list[Turn], list[float]]:
    combined: list[Turn] = []
    weights: list[float] = []
    for gi, grp in enumerate(groups):
        weights.append(_spoken_weight(grp.turns))
        for ti, tr in enumerate(grp.turns):
            txt = tr.tts_text.strip()
            if gi < len(groups) - 1 and ti == len(grp.turns) - 1 and pause_tag:
                txt = f"{txt} {pause_tag}"
            combined.append(Turn(speaker=tr.speaker, style=tr.style, tts_text=txt, screen_text=tr.screen_text))
    return combined, weights


def _write_pcm_or_wav(raw_bytes: bytes, out_wav: str, sample_rate: int = 24000) -> None:
    if raw_bytes[:4] == b"RIFF":
        with open(out_wav, "wb") as f:
            f.write(raw_bytes)
        return
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(raw_bytes)


def _write_float44k_wav(samples: np.ndarray, out_wav: str) -> None:
    arr = np.asarray(samples, dtype=np.float32)
    peak = float(np.max(np.abs(arr))) if len(arr) else 0.0
    if peak > 0.96:
        arr = arr * (0.94 / peak)
    pcm = np.clip(arr * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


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
        data = np.interp(
            np.linspace(0.0, 1.0, n_out, endpoint=False),
            np.linspace(0.0, 1.0, len(data), endpoint=False),
            data,
        ).astype(np.float32)
    peak = float(np.max(np.abs(data))) if len(data) else 0.0
    if peak > 1e-4:
        data = data * (0.90 / peak)
    return data


def synth_turns_to_wav(
    client,
    slug: str,
    turns: list[Turn],
    voices: dict[str, str],
    out_wav: str,
    model: str = "gemini-3.8-flash-tts",
    use_stream: bool = False,
) -> None:
    if os.path.exists(out_wav):
        print(f"Using cached {os.path.basename(out_wav)}", flush=True)
        return

    content_items = [
        {
            "type": "text",
            "text": tr.tts_text,
            "annotations": [{"type": "speech_metadata", "speaker": tr.speaker, "style": tr.style}],
        }
        for tr in turns
    ]
    speaker_list = [{"speaker": sp, "voice": voices[sp]} for sp in ("Arjun", "Karthik")]

    candidates = [model] + (["gemini-3.8-flash-lite-tts"] if model == "gemini-3.8-flash-tts" else [])
    last_err: Exception | None = None

    for cur_model in candidates:
        for attempt in range(1, 3):
            try:
                mode_lbl = "stream" if use_stream else "unary"
                print(f"Synthesizing {slug} ({len(turns)} turns, {mode_lbl}) with {cur_model}...", flush=True)
                if use_stream:
                    stream = client.interactions.create(
                        model=cur_model,
                        input=[{"type": "user_input", "content": content_items}],
                        response_format={"type": "audio"},
                        generation_config={"speech_config": {"speakers": speaker_list}},
                        stream=True,
                    )
                    pcm_buf = bytearray()
                    for ev in stream:
                        ev_type = getattr(ev, "event_type", None)
                        if ev_type == "error":
                            err_obj = getattr(ev, "error", None)
                            raise RuntimeError(getattr(err_obj, "message", None) or "SSE error event")
                        if ev_type == "step.delta":
                            delta = getattr(ev, "delta", None)
                            if getattr(delta, "type", None) == "audio" and getattr(delta, "data", None):
                                pcm_buf.extend(base64.b64decode(delta.data))
                    if pcm_buf:
                        _write_pcm_or_wav(bytes(pcm_buf), out_wav, sample_rate=24000)
                        return
                    print(f"  [{cur_model}] empty stream for {slug}, falling back to unary...", flush=True)

                res = client.interactions.create(
                    model=cur_model,
                    input=[{"type": "user_input", "content": content_items}],
                    response_format={"type": "audio"},
                    generation_config={"speech_config": {"speakers": speaker_list}},
                )
                if not res.output_audio or not res.output_audio.data:
                    raise RuntimeError(f"Empty audio for {slug}")
                with open(out_wav, "wb") as f:
                    f.write(base64.b64decode(res.output_audio.data))
                return
            except Exception as exc:
                last_err = exc
                msg = str(exc)
                low = msg.lower()
                print(f"  [{cur_model}] {slug} error: {_short_err(exc, 160)}", flush=True)
                if any(k in low for k in ("not found", "permission", "does not exist", "404", "403", "401")):
                    raise
                if use_stream and attempt == 1 and "429" not in msg and "RESOURCE_EXHAUSTED" not in msg:
                    use_stream = False
                    print(f"  Retrying {slug} on {cur_model} (unary)...", flush=True)
                    continue
                if use_stream:
                    use_stream = False
                if "429" in msg or "RESOURCE_EXHAUSTED" in msg:
                    if "perday" in low or "rpd" in low:
                        break
                    if attempt == 1:
                        print("  Waiting 35s for RPM window...", flush=True)
                        time.sleep(35)
                        continue
                break

    raise last_err if last_err else RuntimeError(f"Failed synthesizing {slug}")


def synth_with_voice_fallback(
    client,
    clip_dir: str,
    voices: dict[str, str],
    item,
    wav_path: str,
    model: str,
    turns_override: list[Turn] | None = None,
    use_stream: bool = False,
) -> dict[str, str]:
    turns = turns_override if turns_override is not None else item.turns
    slug = item if isinstance(item, str) else item.slug
    try:
        synth_turns_to_wav(client, slug, turns, voices, wav_path, model=model, use_stream=use_stream)
    except Exception as exc:
        low = str(exc).lower()
        if any(k in low for k in ("not found", "permission", "voice", "403", "404")):
            print("Voices unavailable — refreshing Arjun & Karthik voices on active key...", flush=True)
            voices = ensure_chennai_voices(client, clip_dir, force_create=True)
            synth_turns_to_wav(client, slug, turns, voices, wav_path, model=model, use_stream=use_stream)
        else:
            raise
    return voices


def _trim_silence_edges(seg: np.ndarray, pad_sec: float = 0.14) -> np.ndarray:
    if len(seg) < int(0.4 * SR):
        return seg
    win = int(0.02 * SR)
    hop = int(0.01 * SR)
    n_fr = max(1, (len(seg) - win) // hop + 1)
    rms = np.array([float(np.sqrt(np.mean(seg[i * hop : i * hop + win] ** 2))) for i in range(n_fr)], dtype=np.float32)
    thresh = max(0.012, float(np.percentile(rms, 90)) * 0.08)
    active = np.where(rms > thresh)[0]
    if len(active) == 0:
        return seg
    i0 = max(0, int(active[0] * hop - pad_sec * SR))
    i1 = min(len(seg), int(active[-1] * hop + win + pad_sec * SR))
    trimmed = seg[i0:i1].copy()
    fade = min(int(0.006 * SR), len(trimmed) // 8)
    if fade > 1:
        ramp = np.linspace(0.0, 1.0, fade, dtype=np.float32)
        trimmed[:fade] *= ramp
        trimmed[-fade:] *= ramp[::-1]
    return trimmed


def split_wav_by_weights(raw_wav: str, out_wavs: list[str], weights: list[float]) -> list[float]:
    data = wav_to_float44k(raw_wav)
    n_seg = len(out_wavs)
    total_dur = len(data) / float(SR)
    if n_seg <= 1:
        trimmed = _trim_silence_edges(data)
        _write_float44k_wav(trimmed, out_wavs[0])
        return [len(trimmed) / float(SR)]

    hop = int(0.01 * SR)
    win = int(0.025 * SR)
    n_fr = max(1, (len(data) - win) // hop + 1)
    rms = np.array([float(np.sqrt(np.mean(data[i * hop : i * hop + win] ** 2))) for i in range(n_fr)], dtype=np.float32)
    floor = max(1e-4, float(np.percentile(rms, 8)))
    thresh = max(0.012, min(0.048, floor * 3.2))

    valleys: list[tuple[float, float]] = []
    in_sil = False
    s0 = 0
    for i, val in enumerate(rms):
        if val <= thresh and not in_sil:
            in_sil = True
            s0 = i
        elif val > thresh and in_sil:
            in_sil = False
            dur = (i - s0) * 0.01
            if dur >= 0.06:
                valleys.append(((s0 + i) * 0.5 * 0.01, dur))
    if in_sil:
        dur = (len(rms) - s0) * 0.01
        if dur >= 0.06:
            valleys.append(((s0 + len(rms)) * 0.5 * 0.01, dur))

    k_smooth = max(1, int(0.12 / 0.01))
    s_rms = np.convolve(rms, np.ones(k_smooth, dtype=np.float32) / float(k_smooth), mode="same")
    for base_t in np.arange(1.2, max(1.5, total_dur - 1.0), 0.8):
        lo = int((base_t - 0.35) / 0.01)
        hi = min(len(s_rms), int((base_t + 0.35) / 0.01))
        if hi > lo:
            best_i = lo + int(np.argmin(s_rms[lo:hi]))
            t_v = best_i * 0.01
            if not any(abs(t_v - vt) < 0.15 for vt, _ in valleys):
                valleys.append((t_v, 0.03))
    valleys = sorted((t_v, d_v) for t_v, d_v in valleys if 1.2 < t_v < total_dur - 1.2)

    tot_w = max(1.0, float(sum(weights)))
    exp_durs = [total_dur * (w / tot_w) for w in weights]
    cum_frac = []
    acc_w = 0.0
    for w in weights[:-1]:
        acc_w += w
        cum_frac.append(acc_w / tot_w)

    m = len(valleys)
    n_bounds = n_seg - 1
    if m < n_bounds:
        cuts = [total_dur * cf for cf in cum_frac]
    else:
        INF = 1e12
        dp = np.full((n_bounds, m), INF, dtype=np.float64)
        back = np.full((n_bounds, m), -1, dtype=np.int32)

        for j, (t_j, d_j) in enumerate(valleys):
            if t_j < max(1.5, 0.42 * exp_durs[0]):
                continue
            step_err = abs(t_j - exp_durs[0]) / max(3.0, exp_durs[0])
            glob_err = abs(t_j / total_dur - cum_frac[0]) * 4.5
            dp[0, j] = step_err + glob_err - min(d_j, 1.5) * 1.45

        for b in range(1, n_bounds):
            min_seg = max(1.5, 0.42 * exp_durs[b])
            for j, (t_j, d_j) in enumerate(valleys):
                glob_err = abs(t_j / total_dur - cum_frac[b]) * 4.5
                sil_bonus = min(d_j, 1.5) * 1.45
                best_cost = INF
                best_p = -1
                for p in range(j):
                    if dp[b - 1, p] >= INF * 0.5:
                        continue
                    seg_d = t_j - valleys[p][0]
                    if seg_d < min_seg:
                        break
                    cost = dp[b - 1, p] + abs(seg_d - exp_durs[b]) / max(3.0, exp_durs[b]) + glob_err - sil_bonus
                    if cost < best_cost:
                        best_cost = cost
                        best_p = p
                dp[b, j] = best_cost
                back[b, j] = best_p

        best_final = INF
        best_last = -1
        last_exp = exp_durs[-1]
        min_last = max(1.5, 0.40 * last_exp)
        for j in range(m):
            if dp[n_bounds - 1, j] >= INF * 0.5:
                continue
            seg_d = total_dur - valleys[j][0]
            if seg_d < min_last:
                continue
            cost = dp[n_bounds - 1, j] + abs(seg_d - last_exp) / max(3.0, last_exp)
            if cost < best_final:
                best_final = cost
                best_last = j

        if best_last < 0:
            cuts = [total_dur * cf for cf in cum_frac]
        else:
            idxs = [0] * n_bounds
            cur_idx = best_last
            for b in range(n_bounds - 1, -1, -1):
                idxs[b] = cur_idx
                cur_idx = int(back[b, cur_idx])
            cuts = [valleys[idx][0] for idx in idxs]

    edges = [0.0] + cuts + [total_dur]
    durs: list[float] = []
    for k, out_p in enumerate(out_wavs):
        i0 = max(0, int(round(edges[k] * SR)))
        i1 = min(len(data), int(round(edges[k + 1] * SR)))
        trimmed = _trim_silence_edges(data[i0:i1])
        _write_float44k_wav(trimmed, out_p)
        durs.append(len(trimmed) / float(SR))
    return durs


def synth_groups_batched(
    client,
    clip_dir: str,
    voices: dict[str, str],
    groups: list,
    n_calls: int,
    model: str,
    batch_prefix: str,
) -> dict[str, str]:
    wav_paths = [os.path.join(clip_dir, f"{g.slug}.wav") for g in groups]
    if all(os.path.exists(p) for p in wav_paths):
        for p in wav_paths:
            print(f"Using cached {os.path.basename(p)}", flush=True)
        return voices

    n_calls = max(1, min(len(groups), n_calls))
    if n_calls >= len(groups):
        for idx, (grp, wav_p) in enumerate(zip(groups, wav_paths)):
            if not os.path.exists(wav_p):
                voices = synth_with_voice_fallback(client, clip_dir, voices, grp, wav_p, model)
                if idx < len(groups) - 1:
                    time.sleep(5.0)
            else:
                print(f"Using cached {os.path.basename(wav_p)}", flush=True)
        return voices

    if n_calls == 1:
        batches = [(groups, wav_paths, f"{batch_prefix}_all_raw")]
    else:
        chunk_size = math.ceil(len(groups) / n_calls)
        batches = []
        for bi in range(0, len(groups), chunk_size):
            batches.append((groups[bi : bi + chunk_size], wav_paths[bi : bi + chunk_size], f"{batch_prefix}_part{len(batches) + 1}_raw"))

    for bi, (sub_g, sub_w, raw_slug) in enumerate(batches):
        if all(os.path.exists(p) for p in sub_w):
            continue
        raw_wav = os.path.join(clip_dir, f"{raw_slug}.wav")
        turns, weights = build_combined_turns(sub_g, pause_tag="<long pause>")
        use_stream = len(turns) >= 4
        if not os.path.exists(raw_wav):
            voices = synth_with_voice_fallback(
                client,
                clip_dir,
                voices,
                raw_slug,
                raw_wav,
                model,
                turns_override=turns,
                use_stream=use_stream,
            )
            if bi < len(batches) - 1:
                time.sleep(5.0)
        durs = split_wav_by_weights(raw_wav, sub_w, weights)
        for grp, d_sec in zip(sub_g, durs):
            print(f"  Split {grp.slug}.wav -> {d_sec:.2f}s", flush=True)
    return voices


def _init_tts_client(clip_dir: str, force_create: bool = False):
    if not os.environ.get("GEMINI_API_KEY"):
        print("ERROR: GEMINI_API_KEY is not set in this shell.", file=sys.stderr)
        print("Run in PowerShell:  $env:GEMINI_API_KEY = 'YOUR_KEY'", file=sys.stderr)
        raise SystemExit(2)

    for stm in (sys.stdout, sys.stderr):
        if hasattr(stm, "reconfigure"):
            try:
                stm.reconfigure(encoding="utf-8", errors="replace")
            except Exception:
                pass

    from google import genai
    from google.genai._gaos.utils.retries import RetryConfig

    client = genai.Client(http_options={"api_version": "v1beta", "timeout": 300000})
    no_retry = RetryConfig("none", None, False)
    client.interactions.sdk_configuration.retry_config = no_retry
    if hasattr(client.voices, "sdk_configuration"):
        client.voices.sdk_configuration.retry_config = no_retry
    voices = ensure_chennai_voices(client, clip_dir, force_create=force_create)
    return client, voices


# ---------------------------------------------------------------------------
# 16:9 Main Storyboard Chrome & Renderer
# ---------------------------------------------------------------------------

def build_main_base(fonts: Fonts, ep_tag: str = "EP.04") -> Image.Image:
    aa = MAIN_AA
    img = Image.new("RGB", (MAIN_RW, MAIN_RH), BG_PAGE)
    d = ImageDraw.Draw(img, "RGBA")

    d.rectangle(scale_rect((0, 0, MAIN_W, 56), aa), fill=(12, 18, 32))
    d.line((0, scale_val(56, aa), MAIN_RW, scale_val(56, aa)), fill=BORDER, width=scale_val(1.5, aa))
    d.rounded_rectangle(scale_rect((18, 12, 224, 44), aa), radius=scale_val(7, aa), fill=(26, 20, 44), outline=MAGENTA, width=scale_val(1.4, aa))
    d.text((scale_val(30, aa), scale_val(20, aa)), "BUILDINTAMIL STUDIO", font=fonts.get("bold", 13), fill=CYAN)
    d.text((scale_val(182, aa), scale_val(21, aa)), ep_tag, font=fonts.get("monob", 12), fill=MAGENTA)

    d.rounded_rectangle(scale_rect(MAIN_STAGE, aa), radius=scale_val(14, aa), fill=BG_STAGE, outline=BORDER, width=scale_val(1.8, aa))
    sx0, sy0, sx1, sy1 = MAIN_STAGE
    step = 44
    for gx in range(MAIN_CX % step, sx1, step):
        if gx > sx0:
            d.line((scale_val(gx, aa), scale_val(sy0 + 2, aa), scale_val(gx, aa), scale_val(sy1 - 2, aa)), fill=GRID_MINOR, width=scale_val(1, aa))
    for gy in range(MAIN_CY % step, sy1, step):
        if gy > sy0:
            d.line((scale_val(sx0 + 2, aa), scale_val(gy, aa), scale_val(sx1 - 2, aa), scale_val(gy, aa)), fill=GRID_MINOR, width=scale_val(1, aa))

    d.rounded_rectangle(scale_rect((852, 68, 1256, 150), aa), radius=scale_val(12, aa), fill=BG_PANEL, outline=BORDER, width=scale_val(1.5, aa))
    d.rounded_rectangle(scale_rect((852, 160, 1256, 294), aa), radius=scale_val(12, aa), fill=BG_PANEL, outline=BORDER, width=scale_val(1.5, aa))
    d.rounded_rectangle(scale_rect((852, 304, 1256, 530), aa), radius=scale_val(12, aa), fill=BG_PANEL, outline=BORDER, width=scale_val(1.5, aa))
    d.rounded_rectangle(scale_rect((852, 540, 1256, 646), aa), radius=scale_val(12, aa), fill=BG_PANEL, outline=BORDER, width=scale_val(1.5, aa))

    d.rounded_rectangle(scale_rect((24, 658, 1256, 706), aa), radius=scale_val(10, aa), fill=(14, 21, 36), outline=BORDER, width=scale_val(1.4, aa))
    d.rounded_rectangle(scale_rect((38, 668, 108, 696), aa), radius=scale_val(6, aa), fill=(26, 46, 80))
    d.text((scale_val(48, aa), scale_val(674, aa)), "SCRIPT", font=fonts.get("monob", 13), fill=CYAN)
    return img


def draw_panel_cards(
    d: ImageDraw.ImageDraw,
    fonts: Fonts,
    heading: str,
    rows: list[tuple[str, str, tuple[int, int, int]]],
    active_idx: int,
    aa: float = MAIN_AA,
) -> None:
    d.text((scale_val(870, aa), scale_val(318, aa)), heading, font=fonts.get("bold", 12), fill=TEXT_MUTED)
    for i, (title, sub, col) in enumerate(rows):
        ry = 344 + i * 60
        is_act = i == active_idx or active_idx < 0
        fill = (20, 32, 52) if is_act else BG_PANEL
        d.rounded_rectangle(scale_rect((870, ry, 1238, ry + 50), aa), radius=scale_val(8, aa), fill=fill, outline=col if is_act else BORDER, width=scale_val(1.4, aa))
        d.text((scale_val(884, aa), scale_val(ry + 8, aa)), title, font=fonts.get("bold", 13), fill=col if is_act else TEXT_MUTED)
        d.text((scale_val(884, aa), scale_val(ry + 28, aa)), sub, font=fonts.get("reg", 12), fill=TEXT_FG if is_act else TEXT_DIM)


def draw_main_chrome(
    d: ImageDraw.ImageDraw,
    fonts: Fonts,
    t: float,
    total_dur: float,
    beat: BeatInfo,
    beats: list[BeatInfo],
    m1: tuple[str, str, tuple[int, int, int]],
    m2: tuple[str, str, tuple[int, int, int]],
    m3: tuple[str, str, tuple[int, int, int]],
    badge_text: str,
    badge_col: tuple[int, int, int],
    caption: str,
) -> None:
    aa = MAIN_AA
    x_start, total_w = 238.0, 888.0
    for b in beats:
        seg_x1 = x_start + (b.start / total_dur) * total_w
        seg_x2 = x_start + (b.end / total_dur) * total_w - 4.0
        active = b.index == beat.index
        done = t >= b.end
        fill = (28, 38, 68) if active else ((16, 40, 38) if done else (18, 25, 42))
        outline = MAGENTA if active else (EMERALD if done else BORDER)
        lbl_col = TEXT_FG if active else (EMERALD if done else TEXT_MUTED)
        time_col = CYAN if active else (EMERALD if done else TEXT_DIM)

        d.rounded_rectangle(scale_rect((seg_x1, 11, seg_x2, 46), aa), radius=scale_val(5, aa), fill=fill, outline=outline, width=scale_val(1.2, aa))
        seg_w = seg_x2 - seg_x1
        txt = f"{b.index + 1} {b.short_label}" if seg_w > 54 else b.short_label
        d.text((scale_val(seg_x1 + 7, aa), scale_val(15, aa)), txt, font=fonts.get("bold", 11), fill=lbl_col)
        d.text((scale_val(seg_x1 + 7, aa), scale_val(30, aa)), fmt_time(b.start), font=fonts.get("mono", 10), fill=time_col)

        d.rectangle(scale_rect((seg_x1, 50, seg_x2, 55), aa), fill=(25, 35, 56))
        if done:
            d.rectangle(scale_rect((seg_x1, 50, seg_x2, 55), aa), fill=EMERALD)
        elif active:
            frac = clamp((t - b.start) / max(1.0, b.end - b.start), 0.0, 1.0)
            d.rectangle(scale_rect((seg_x1, 50, seg_x1 + (seg_x2 - seg_x1) * frac, 55), aa), fill=CYAN)

    d.text((scale_val(1140, aa), scale_val(20, aa)), f"{fmt_time(t)} / {fmt_time(total_dur)}", font=fonts.get("monob", 15), fill=TEXT_FG)

    d.text((scale_val(870, aa), scale_val(80, aa)), beat.title, font=fonts.get("bold", 19), fill=TEXT_FG)
    d.text((scale_val(870, aa), scale_val(112, aa)), f"TIME {fmt_time(beat.start)} - {fmt_time(beat.end)}", font=fonts.get("mono", 12), fill=TEXT_MUTED)
    bw = max(112, len(badge_text) * 9 + 20)
    d.rounded_rectangle(scale_rect((1238 - bw, 106, 1238, 134), aa), radius=scale_val(6, aa), fill=badge_col + (34,), outline=badge_col, width=scale_val(1.4, aa))
    d.text((scale_val(1248 - bw, aa), scale_val(113, aa)), badge_text, font=fonts.get("monob", 12), fill=badge_col)

    d.text((scale_val(870, aa), scale_val(170, aa)), "ENGINE TELEMETRY", font=fonts.get("bold", 12), fill=TEXT_MUTED)
    for idx, (lbl, val, col) in enumerate((m1, m2, m3)):
        mx1 = 870 + idx * 124
        d.rounded_rectangle(scale_rect((mx1, 198, mx1 + 116, 280), aa), radius=scale_val(8, aa), fill=(11, 17, 30), outline=BORDER, width=scale_val(1, aa))
        d.text((scale_val(mx1 + 10, aa), scale_val(208, aa)), lbl, font=fonts.get("reg", 12), fill=TEXT_MUTED)
        d.text((scale_val(mx1 + 10, aa), scale_val(234, aa)), val, font=fonts.get("bold", 20), fill=col)

    d.text((scale_val(870, aa), scale_val(552, aa)), "CORE TAKEAWAY", font=fonts.get("bold", 12), fill=CYAN)
    draw_wrapped_text(d, 870, 578, 366, beat.takeaway, fonts.get("reg", 14), TEXT_FG, aa=aa, lh=22.0)

    d.rounded_rectangle(scale_rect((38, 82, 390, 114), aa), radius=scale_val(6, aa), fill=(13, 21, 38, 220), outline=BORDER, width=scale_val(1, aa))
    sub_t = beat.title.split(". ", 1)[1].upper() if ". " in beat.title else beat.title.upper()
    d.text((scale_val(52, aa), scale_val(92, aa)), f"BEAT {beat.code}  •  {sub_t}", font=fonts.get("mono", 12), fill=CYAN)

    draw_wrapped_text(d, 122, 673, 1110, caption, fonts.get("reg", 16), TEXT_FG, aa=aa, lh=21.0, max_lines=2)


def synthesize_main_audio(
    wav_path: str,
    total_dur: float,
    beats: list[BeatInfo],
    sub_splits: dict[int, float] | None = None,
    sr: int = SR,
) -> None:
    sub_splits = sub_splits or {}
    n_samples = int(total_dur * sr)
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

    freqs = (523.25, 659.25, 493.88, 659.25, 783.99, 880.0)
    for b in beats:
        add_chime(b.start + 0.05, freqs[b.index % len(freqs)])
        if b.index in sub_splits:
            add_chime(b.start + sub_splits[b.index], 783.99, amp=0.11)
        elif b.index == 0:
            add_chime(b.start + (b.end - b.start) * 0.50, 587.33, amp=0.11)

    fade = min(int(1.0 * sr), max(1, n_samples // 4))
    audio[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
    audio[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def run_main_storyboard(
    default_beats: list[BeatInfo],
    render_beat_fn: Callable[[Image.Image, Fonts, float, float, list[BeatInfo], dict[int, float], tuple[int, int]], Image.Image],
    ep_tag: str,
    default_out: str,
    preview_prefix: str,
    description: str,
) -> None:
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--fps", type=int, default=MAIN_FPS)
    parser.add_argument("--res", choices=["720p", "1080p", "1440p"], default="1080p")
    parser.add_argument("--out", default=default_out)
    parser.add_argument("--timings-json", default="", help="Optional Audio-First beat timings JSON")
    parser.add_argument("--preview-dir", default="")
    args = parser.parse_args()

    beats = list(default_beats)
    total_dur = float(beats[-1].end)
    sub_splits: dict[int, float] = {}
    if args.timings_json:
        with open(args.timings_json, "r", encoding="utf-8") as f:
            payload = json.load(f)
        total_dur = float(payload["total_duration"])
        by_idx = {int(b["index"]): b for b in payload.get("beats", [])}
        updated: list[BeatInfo] = []
        for b in beats:
            meta = by_idx.get(b.index)
            if meta:
                updated.append(BeatInfo(b.index, b.code, b.short_label, b.title, float(meta["start"]), float(meta["end"]), b.takeaway))
                if meta.get("sub_split") is not None:
                    sub_splits[b.index] = float(meta["sub_split"])
            else:
                updated.append(b)
        beats = updated

    out_size = {"720p": (1280, 720), "1080p": (1920, 1080), "1440p": (2560, 1440)}[args.res]
    fonts = Fonts(scale=MAIN_AA)
    base = build_main_base(fonts, ep_tag=ep_tag)

    if args.preview_dir:
        os.makedirs(args.preview_dir, exist_ok=True)
        for b in beats:
            ts = b.start + 0.55 * (b.end - b.start)
            im = render_beat_fn(base, fonts, ts, total_dur, beats, sub_splits, out_size)
            p = os.path.join(args.preview_dir, f"{preview_prefix}_b{b.index + 1}_{b.short_label.lower().replace(' ', '_')}.png")
            im.save(p)
            print("Saved preview:", p)
        return

    t0 = time.time()
    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    tmp_v = os.path.join(out_dir, f"_tmp_{preview_prefix}_v.mp4")
    tmp_a = os.path.join(out_dir, f"_tmp_{preview_prefix}_a.wav")

    total_frames = int(round(total_dur * args.fps))
    writer = imageio_ffmpeg.write_frames(
        tmp_v,
        out_size,
        fps=args.fps,
        codec="libx264",
        pix_fmt_in="rgb24",
        pix_fmt_out="yuv420p",
        macro_block_size=1,
        output_params=["-crf", "15", "-preset", "fast", "-profile:v", "high", "-movflags", "+faststart"],
    )
    writer.send(None)
    for fi in range(total_frames):
        ts = fi / float(args.fps)
        frame = render_beat_fn(base, fonts, ts, total_dur, beats, sub_splits, out_size)
        writer.send(np.asarray(frame))
    writer.close()

    synthesize_main_audio(tmp_a, total_dur, beats, sub_splits)
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            ffmpeg_exe, "-y", "-i", tmp_v, "-i", tmp_a,
            "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
            "-movflags", "+faststart", "-shortest", args.out,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for p in (tmp_v, tmp_a):
        if os.path.exists(p):
            os.remove(p)
    print(f"Done! {args.out} ({out_size[0]}x{out_size[1]}, {total_dur:.1f}s @ {args.fps}fps) built in {time.time() - t0:.1f}s")


# ---------------------------------------------------------------------------
# 9:16 Situation-First Shorts Chrome & Pipeline
# ---------------------------------------------------------------------------

def build_short_base(fonts: Fonts, cta_text: str) -> Image.Image:
    aa = SHORT_AA
    img = Image.new("RGB", (SHORT_RW, SHORT_RH), BG_PAGE)
    d = ImageDraw.Draw(img, "RGBA")

    d.rounded_rectangle(scale_rect((56, 150, 290, 186), aa), radius=scale_val(6, aa), fill=(18, 28, 48), outline=BORDER, width=scale_val(1.2, aa))
    d.text((scale_val(70, aa), scale_val(159, aa)), "BUILDINTAMIL", font=fonts.get("bold", 15), fill=CYAN)

    d.rounded_rectangle(scale_rect(SHORT_STAGE, aa), radius=scale_val(16, aa), fill=BG_STAGE, outline=BORDER, width=scale_val(2, aa))
    x1, y1, x2, y2 = SHORT_STAGE
    step = 54
    for gx in range(SHORT_CX % step, x2, step):
        if gx > x1:
            d.line((scale_val(gx, aa), scale_val(y1 + 3, aa), scale_val(gx, aa), scale_val(y2 - 3, aa)), fill=GRID_MINOR, width=scale_val(1, aa))
    for gy in range(SHORT_CY % step, y2, step):
        if gy > y1:
            d.line((scale_val(x1 + 3, aa), scale_val(gy, aa), scale_val(x2 - 3, aa), scale_val(gy, aa)), fill=GRID_MINOR, width=scale_val(1, aa))

    d.rounded_rectangle(scale_rect((56, 1148, 1024, 1418), aa), radius=scale_val(14, aa), fill=BG_PANEL, outline=BORDER, width=scale_val(1.6, aa))
    d.rounded_rectangle(scale_rect((56, 1438, 1024, 1510), aa), radius=scale_val(12, aa), fill=(18, 36, 56), outline=CYAN, width=scale_val(1.5, aa))
    d.text((scale_val(80, aa), scale_val(1462, aa)), cta_text, font=fonts.get("bold", 18), fill=TEXT_FG)
    return img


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
    aa = SHORT_AA
    for i, sc in enumerate(scenes):
        px1 = 304 + i * 244
        px2 = px1 + 232
        active = i == scene.index
        done = t >= timelines[i][1]
        col = CYAN if active else (EMERALD if done else BORDER)
        d.rounded_rectangle(scale_rect((px1, 150, px2, 186), aa), radius=scale_val(6, aa), fill=(20, 36, 62) if active else BG_PANEL, outline=col, width=scale_val(1.4, aa))
        d.text((scale_val(px1 + 14, aa), scale_val(159, aa)), sc.tab_label, font=fonts.get("bold", 15), fill=TEXT_FG if (active or done) else TEXT_MUTED)

    d.text((scale_val(56, aa), scale_val(206, aa)), scene.hook_l1, font=fonts.get("black", 50), fill=TEXT_FG)
    d.text((scale_val(56, aa), scale_val(268, aa)), scene.hook_l2, font=fonts.get("black", 56), fill=scene.hook_l2_col)

    d.rounded_rectangle(scale_rect((80, 382, 360, 426), aa), radius=scale_val(8, aa), fill=(18, 28, 48), outline=badge_col, width=scale_val(1.5, aa))
    d.text((scale_val(96, aa), scale_val(392, aa)), badge_txt, font=fonts.get("monob", 18), fill=badge_col)

    d.rounded_rectangle(scale_rect((620, 380, 1000, 446), aa), radius=scale_val(10, aa), fill=(16, 25, 44), outline=BORDER, width=scale_val(1.5, aa))
    d.text((scale_val(638, aa), scale_val(389, aa)), stat_left[0], font=fonts.get("monob", 13), fill=TEXT_MUTED)
    d.text((scale_val(638, aa), scale_val(409, aa)), stat_left[1], font=fonts.get("monob", 22), fill=stat_left[2])
    d.line((scale_val(812, aa), scale_val(390, aa), scale_val(812, aa), scale_val(436, aa)), fill=BORDER, width=scale_val(1.5, aa))
    d.text((scale_val(826, aa), scale_val(389, aa)), stat_right[0], font=fonts.get("monob", 13), fill=TEXT_MUTED)
    d.text((scale_val(826, aa), scale_val(409, aa)), stat_right[1], font=fonts.get("monob", 22), fill=stat_right[2])

    dur = max(0.5, cur_t1 - cur_t0)
    lt = clamp(t - cur_t0, 0.0, dur)
    turn = pick_active_turn(scene, lt, dur)
    sp_col = AMBER if turn.speaker == "Arjun" else CYAN
    sp_tag = "ARJUN (GAMER)" if turn.speaker == "Arjun" else "KARTHIK (DEV)"
    d.rounded_rectangle(scale_rect((82, 1170, 310, 1210), aa), radius=scale_val(8, aa), fill=sp_col + (35,), outline=sp_col, width=scale_val(1.5, aa))
    d.text((scale_val(98, aa), scale_val(1179, aa)), sp_tag, font=fonts.get("bold", 17), fill=sp_col)
    draw_wrapped_text(d, 82, 1232, 910, turn.screen_text, fonts.get("bold", 33), TEXT_FG, aa=aa, lh=44.0, max_lines=4)


def _synthesize_short_sfx(total_dur: float, timelines: list[tuple[float, float, SceneSpec]]) -> np.ndarray:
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


def write_short_srt(timelines: list[tuple[float, float, SceneSpec]], path: str) -> None:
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
            lines.append(f"{idx}\n{fmt_srt_time(s0)} --> {fmt_srt_time(max(s0 + 0.5, s1))}\n{tr.screen_text}\n")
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
    batch_prefix: str,
    description: str,
    cta_text: str,
) -> None:
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--out", default=default_out, help="Output 9:16 MP4 path")
    parser.add_argument("--clip-dir", default=default_clip_dir, help="Directory to cache scene WAVs")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--calls", type=int, default=1, help="TTS API calls: 1 (combined+split) or 3 (per-scene)")
    parser.add_argument("--preview-dir", default="", help="Render vertical keyframe PNGs only and exit")
    args = parser.parse_args()

    fonts = Fonts(scale=SHORT_AA)
    base = build_short_base(fonts, cta_text)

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
    missing = [f"{sc.slug}.wav" for sc in scenes if not os.path.exists(os.path.join(args.clip_dir, f"{sc.slug}.wav"))]
    if missing:
        print(f"Found {len(scenes) - len(missing)}/{len(scenes)} WAVs in {args.clip_dir}/; missing: {missing}")
        client, voices = _init_tts_client(args.clip_dir)
        synth_groups_batched(client, args.clip_dir, voices, scenes, n_calls=args.calls, model=args.model, batch_prefix=batch_prefix)

    scene_wavs: list[np.ndarray] = []
    timelines = []
    cur_t = 0.0
    gap = 0.35

    for sc in scenes:
        wav_path = os.path.join(args.clip_dir, f"{sc.slug}.wav")
        arr = wav_to_float44k(wav_path)
        dur = len(arr) / float(SR) + gap
        scene_wavs.append(arr)
        timelines.append((cur_t, cur_t + dur, sc))
        cur_t += dur

    total_dur = cur_t + 0.5
    print(f"Total synced Tanglish Short duration: {total_dur:.2f}s", flush=True)

    mix = _synthesize_short_sfx(total_dur, timelines)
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

    total_frames = int(round(total_dur * SHORT_FPS))
    writer = imageio_ffmpeg.write_frames(
        tmp_vid,
        (SHORT_W, SHORT_H),
        fps=SHORT_FPS,
        codec="libx264",
        pix_fmt_in="rgb24",
        pix_fmt_out="yuv420p",
        macro_block_size=1,
        output_params=["-crf", "15", "-preset", "fast", "-profile:v", "high", "-movflags", "+faststart"],
    )
    writer.send(None)
    t_start = time.time()
    for fi in range(total_frames):
        ts = fi / float(SHORT_FPS)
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
    write_short_srt(timelines, srt_out)
    print(f"Done! {args.out} ({total_dur:.1f}s @ {SHORT_FPS}fps, 1080x1920) built in {time.time() - t_start:.1f}s")
    print(f"Captions saved: {srt_out}")


# ---------------------------------------------------------------------------
# Main Episode 1-Call Audio-First Dubbing & Real-Time SRT
# ---------------------------------------------------------------------------

def write_romanized_srt(cues: list[BeatCue], out_path: str) -> None:
    blocks = []
    idx = 1
    for cue in cues:
        dur = cue.end_sec - cue.start_sec
        weights = [max(1, len(tr.tts_text)) for tr in cue.turns]
        tot = float(sum(weights))
        acc = 0.0
        for tr, w in zip(cue.turns, weights):
            s0 = cue.start_sec + dur * (acc / tot)
            s1 = cue.start_sec + dur * ((acc + w) / tot) - 0.12
            acc += w
            blocks.append(f"{idx}\n{fmt_srt_time(s0)} --> {fmt_srt_time(max(s0 + 0.6, s1))}\n{tr.screen_text}\n")
            idx += 1
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(blocks))


def build_audio_first_timeline(
    cues: list[BeatCue],
    cue_durs: list[float],
    beat_groups: list[tuple[int, list[int]]],
) -> tuple[list[BeatCue], dict]:
    cue_to_beat: dict[int, int] = {}
    for b_idx, c_list in beat_groups:
        for ci in c_list:
            cue_to_beat[ci] = b_idx

    actual_cues: list[BeatCue] = []
    cur_t = 0.25
    for idx, (cue, dur) in enumerate(zip(cues, cue_durs)):
        actual_cues.append(BeatCue(index=cue.index, slug=cue.slug, start_sec=cur_t, end_sec=cur_t + dur, turns=cue.turns))
        same_beat = idx + 1 < len(cues) and cue_to_beat.get(idx) == cue_to_beat.get(idx + 1)
        cur_t += dur + (0.40 if same_beat else 0.65)
    total_dur = cur_t + 0.8

    beats_payload = []
    for gi, (b_idx, c_list) in enumerate(beat_groups):
        b_start = 0.0 if gi == 0 else actual_cues[c_list[0]].start_sec - 0.25
        if gi + 1 < len(beat_groups):
            next_c0 = beat_groups[gi + 1][1][0]
            b_end = actual_cues[next_c0].start_sec - 0.25
        else:
            b_end = total_dur
        sub_split = (actual_cues[c_list[1]].start_sec - b_start) if len(c_list) >= 2 else None
        beats_payload.append({
            "index": b_idx,
            "start": round(b_start, 3),
            "end": round(b_end, 3),
            "sub_split": round(sub_split, 3) if sub_split is not None else None,
        })

    return actual_cues, {"total_duration": round(total_dur, 3), "beats": beats_payload}


def run_2speaker_dub_pipeline(
    cues: list[BeatCue],
    default_video: str,
    default_out: str,
    default_clip_dir: str,
    default_srt_out: str,
    batch_prefix: str,
    description: str,
    beat_groups: list[tuple[int, list[int]]] | None = None,
    default_video_script: str = "",
) -> None:
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--video", default=default_video, help="Input/synced 1080p storyboard MP4")
    parser.add_argument("--out", default=default_out, help="Output dubbed 1080p MP4")
    parser.add_argument("--clip-dir", default=default_clip_dir, help="Cache dir for Beat WAV clips")
    parser.add_argument("--srt-out", default=default_srt_out, help="Output Romanized Tanglish CC SRT")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--calls", type=int, default=1, help="TTS API calls: 1 (streamed), 2 (halves), or N (per-cue)")
    parser.add_argument("--video-script", default=default_video_script, help="Visual generator supporting --timings-json")
    parser.add_argument("--no-rerender-video", action="store_true", help="Keep fixed video instead of Audio-First re-render")
    parser.add_argument("--fresh-voices", action="store_true", help="Design fresh Arjun & Karthik voices on active key")
    parser.add_argument("--check-script", action="store_true", help="Validate timing budgets and word counts")
    parser.add_argument("--export-srt", action="store_true", help="Export YouTube CC SRT only and exit")
    args = parser.parse_args()

    if args.check_script:
        for cue in cues:
            slot = cue.end_sec - cue.start_sec
            words = sum(len(t.tts_text.split()) for t in cue.turns)
            est_sec = words / 2.05 + max(0, len(cue.turns) - 1) * 0.65
            flag = "OK" if est_sec <= slot - 1.5 else "TIGHT!"
            print(f"[{cue.index + 1:02d}] {cue.start_sec:6.2f}s -> {cue.end_sec:6.2f}s (slot {slot:4.1f}s | {len(cue.turns)} turns | {words:3d}w | est {est_sec:4.1f}s) [{flag}]")
        return

    write_romanized_srt(cues, args.srt_out)
    print(f"Saved subtitles: {args.srt_out}")
    if args.export_srt:
        return

    os.makedirs(args.clip_dir, exist_ok=True)
    missing_cues = [f"{c.slug}.wav" for c in cues if not os.path.exists(os.path.join(args.clip_dir, f"{c.slug}.wav"))]
    if missing_cues:
        print(f"Found {len(cues) - len(missing_cues)}/{len(cues)} cached WAVs in {args.clip_dir}/; synthesizing in {args.calls} call(s)...")
        client, voices = _init_tts_client(args.clip_dir, force_create=args.fresh_voices)
        synth_groups_batched(client, args.clip_dir, voices, cues, n_calls=args.calls, model=args.model, batch_prefix=batch_prefix)

    cue_samples = [wav_to_float44k(os.path.join(args.clip_dir, f"{c.slug}.wav")) for c in cues]
    cue_durs = [len(s) / float(SR) for s in cue_samples]

    audio_first = bool(beat_groups and args.video_script and os.path.exists(args.video_script) and not args.no_rerender_video)
    video_to_mux = args.video
    if audio_first:
        actual_cues, timings_payload = build_audio_first_timeline(cues, cue_durs, beat_groups)
        timings_path = os.path.join(args.clip_dir, "beat_timings.json")
        with open(timings_path, "w", encoding="utf-8") as f:
            json.dump(timings_payload, f, indent=2)
        print(f"Audio-First Auto-Sync: rendering {timings_payload['total_duration']:.1f}s 1080p visuals matching real voices...")
        subprocess.run(
            [sys.executable, args.video_script, "--timings-json", timings_path, "--out", video_to_mux],
            check=True,
        )
        write_romanized_srt(actual_cues, args.srt_out)
        print(f"Updated real-time subtitles: {args.srt_out}")
    else:
        actual_cues = cues

    out_dir = os.path.dirname(os.path.abspath(args.out))
    stem = os.path.splitext(os.path.basename(args.out))[0]
    bg_wav = os.path.join(out_dir, f"_tmp_{stem}_bg.wav")
    mix_wav = os.path.join(out_dir, f"_tmp_{stem}_mix.wav")
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    subprocess.run(
        [ffmpeg_exe, "-y", "-i", video_to_mux, "-vn", "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", bg_wav],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(bg_wav, "rb") as wf:
        bg_pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    voice_track = np.zeros_like(bg_pcm)
    cursor_end = 0
    spoken_total = 0.0

    for cue, samples, dur in zip(actual_cues, cue_samples, cue_durs):
        start_idx = max(int(cue.start_sec * SR), cursor_end + int(0.18 * SR) if cursor_end > 0 else int(cue.start_sec * SR))
        if start_idx < len(voice_track):
            use_n = min(len(samples), len(voice_track) - start_idx)
            voice_track[start_idx : start_idx + use_n] += samples[:use_n]
            cursor_end = start_idx + use_n
            spoken_total += use_n / float(SR)

        if not audio_first:
            slot = cue.end_sec - cue.start_sec
            if dur > slot + 0.4:
                print(f"  Note: {cue.slug} audio ({dur:.1f}s) slightly exceeded slot ({slot:.1f}s).")

    win = max(1, int(0.35 * SR))
    speech_energy = np.convolve(np.abs(voice_track), np.ones(win, dtype=np.float32) / float(win), mode="same")
    duck = np.clip(speech_energy / 0.025, 0.0, 1.0)
    bg_gain = 1.15 - 0.80 * duck
    mix = bg_pcm * bg_gain
    print(f"Spoken dialogue coverage: {spoken_total:.1f}s / {len(voice_track) / float(SR):.1f}s", flush=True)

    final_mix = np.clip(mix + voice_track, -0.98, 0.98)
    pcm = (final_mix * 32767.0).astype(np.int16)
    with wave.open(mix_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    print(f"Muxing Arjun + Karthik Tanglish audio -> {args.out}")
    subprocess.run(
        [
            ffmpeg_exe, "-y", "-i", video_to_mux, "-i", mix_wav,
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", "-shortest", args.out,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for tmp in (bg_wav, mix_wav):
        if os.path.exists(tmp):
            os.remove(tmp)
    print(f"Done! Saved: {args.out}")


# ---------------------------------------------------------------------------
# Universal Human-Free Thumbnail Compositor (16:9, 9:16, 1:1)
# ---------------------------------------------------------------------------

def _center_cover_resize(src: Image.Image, tw: int, th: int, x_bias: float = 0.5) -> Image.Image:
    sw, sh = src.size
    scale = max(tw / float(sw), th / float(sh))
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    resized = src.resize((nw, nh), Image.Resampling.LANCZOS)
    ox = int(round(clamp((nw - tw) * x_bias, 0.0, max(0.0, nw - tw))))
    oy = int(round((nh - th) * 0.5))
    return resized.crop((ox, oy, ox + tw, oy + th))


def render_universal_thumbnails(
    bg_path: str,
    out_dir: str,
    prefix: str,
    tag_top: str,
    hook_l1: str,
    hook_l2: str,
    hook_l2_col: tuple[int, int, int],
    hook_l3: str,
    pill_text: str,
    pill_col: tuple[int, int, int],
    sub_line: str,
    accent_col: tuple[int, int, int] = CYAN,
) -> list[str]:
    os.makedirs(out_dir, exist_ok=True)
    raw = Image.open(bg_path).convert("RGB")
    raw = ImageEnhance.Contrast(raw).enhance(1.12)
    fonts = Fonts(scale=1.0)
    saved: list[str] = []

    specs = [
        ("16x9", 1280, 720, 0.68, (64, 52)),
        ("9x16", 1080, 1920, 0.72, (64, 190)),
        ("1x1", 1080, 1080, 0.70, (64, 96)),
    ]

    for ratio_name, tw, th, x_bias, (pad_x, pad_y) in specs:
        canvas = _center_cover_resize(raw, tw, th, x_bias=x_bias).convert("RGBA")

        # Directional vignette over text zone so overlays stay ultra-legible
        grad = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        gd = ImageDraw.Draw(grad)
        if ratio_name == "16x9":
            for x in range(int(tw * 0.66)):
                alpha = int(218 * (1.0 - (x / (tw * 0.66)) ** 1.35))
                gd.line([(x, 0), (x, th)], fill=(8, 12, 22, alpha))
        else:
            band_h = int(th * (0.48 if ratio_name == "9x16" else 0.56))
            for y in range(band_h):
                alpha = int(224 * (1.0 - (y / float(band_h)) ** 1.3))
                gd.line([(0, y), (tw, y)], fill=(8, 12, 22, alpha))
        canvas = Image.alpha_composite(canvas, grad)
        d = ImageDraw.Draw(canvas, "RGBA")

        scale_t = 1.0 if ratio_name == "16x9" else (1.06 if ratio_name == "9x16" else 0.94)
        f_tag = fonts.get("monob", int(22 * scale_t))
        f_big = fonts.get("black", int(74 * scale_t))
        f_med = fonts.get("black", int(56 * scale_t))
        f_pill = fonts.get("monob", int(26 * scale_t))

        overlay = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay, "RGBA")

        # Top pill badge (composited properly onto separate RGBA overlay)
        tw_badge = max(240, int(od.textbbox((0, 0), tag_top, font=f_tag)[2] + 38))
        od.rounded_rectangle((pad_x, pad_y, pad_x + tw_badge, pad_y + 42), radius=9, fill=(14, 22, 38, 225), outline=accent_col + (255,), width=2)

        y_cur = pad_y + 62
        y_pill = y_cur + int((84 + 84 + (76 if hook_l3 else 0)) * scale_t)
        pw = max(280, int(od.textbbox((0, 0), pill_text, font=f_pill)[2] + 46))
        od.rounded_rectangle((pad_x, y_pill + 6, pad_x + pw, y_pill + 62), radius=12, fill=pill_col + (54,), outline=pill_col + (255,), width=3)

        sy = th - 76 if ratio_name == "16x9" else (th - 150 if ratio_name == "9x16" else th - 84)
        if sub_line:
            od.rounded_rectangle((pad_x, sy - 10, tw - pad_x, sy + 42), radius=10, fill=(10, 15, 28, 220), outline=BORDER + (255,), width=2)

        canvas = Image.alpha_composite(canvas, overlay).convert("RGB")
        d = ImageDraw.Draw(canvas)

        d.text((pad_x + 18, pad_y + 9), tag_top, font=f_tag, fill=accent_col)

        d.text((pad_x + 3, y_cur + 3), hook_l1, font=f_big, fill=(0, 0, 0))
        d.text((pad_x, y_cur), hook_l1, font=f_big, fill=TEXT_FG)
        y_cur += int(84 * scale_t)

        d.text((pad_x + 3, y_cur + 3), hook_l2, font=f_big, fill=(0, 0, 0))
        d.text((pad_x, y_cur), hook_l2, font=f_big, fill=hook_l2_col)
        y_cur += int(84 * scale_t)

        if hook_l3:
            d.text((pad_x + 3, y_cur + 3), hook_l3, font=f_med, fill=(0, 0, 0))
            d.text((pad_x, y_cur), hook_l3, font=f_med, fill=TEXT_FG)

        d.text((pad_x + 22, y_pill + 19), pill_text, font=f_pill, fill=pill_col)

        if sub_line:
            max_sub_w = tw - 2 * pad_x - 36
            f_sub = fonts.get("bold", 26)
            for sz in range(int(26 * scale_t), 14, -1):
                cand_f = fonts.get("bold", sz)
                if d.textbbox((0, 0), sub_line, font=cand_f)[2] <= max_sub_w:
                    f_sub = cand_f
                    break
            d.text((pad_x + 18, sy + 2), sub_line, font=f_sub, fill=TEXT_FG)

        out_p = os.path.join(out_dir, f"{prefix}_{ratio_name}.jpg")
        canvas.save(out_p, quality=94, optimize=True)
        saved.append(out_p)
        print(f"Saved thumbnail: {out_p} ({tw}x{th})")
    return saved
