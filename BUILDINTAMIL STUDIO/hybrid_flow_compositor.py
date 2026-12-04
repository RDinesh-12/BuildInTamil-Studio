"""Hybrid Sparse-Flow Video Compositor & Zero-Credit Host Badge Overlay for BuildInTamil Studio.

Slashes Google Flow video credit consumption by 85%-100%:
  * Splice ONLY 2 high-impact 15s Flow hook/metaphor clips onto your 0-credit 1080p tech/math base video.
  * Preserves uninterrupted continuous 1-call Tanglish voiceover (and optional --sfx-vol Foley blend).
  * Optional --talker-pip renders a crisp, audio-reactive ARJUN + KARTHIK voice equalizer badge
    via compact RGBA rawvideo stream (zero heavy full-frame Python re-rendering!).
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import subprocess
import sys
import wave
from dataclasses import dataclass

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw

from studio_common import AMBER, BORDER, CORAL, CYAN, EMERALD, TEXT_FG, TEXT_MUTED, Fonts, clamp

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


@dataclass(frozen=True)
class VideoProbe:
    width: int
    height: int
    fps: float
    duration: float
    has_audio: bool


@dataclass(frozen=True)
class ClipSlot:
    start_sec: float
    path: str
    sfx_gain: float = 0.22


def probe_media(path: str) -> VideoProbe:
    """Inspect duration, dimensions, frame rate, and audio stream via ffmpeg -i."""
    if not os.path.exists(path):
        raise FileNotFoundError(f"Media file not found: {path}")
    proc = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True, check=False)
    txt = proc.stderr

    dur = 0.0
    m_dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", txt)
    if m_dur:
        h, m, s = int(m_dur.group(1)), int(m_dur.group(2)), float(m_dur.group(3))
        dur = h * 3600 + m * 60 + s

    w, h_px, fps = 1920, 1080, 24.0
    m_vid = re.search(r"Video:.*?(\d{3,4})x(\d{3,4}).*?(\d+(?:\.\d+)?)\s*fps", txt)
    if m_vid:
        w, h_px, fps = int(m_vid.group(1)), int(m_vid.group(2)), float(m_vid.group(3))
    else:
        m_wh = re.search(r"Video:.*?(\d{3,4})x(\d{3,4})", txt)
        if m_wh:
            w, h_px = int(m_wh.group(1)), int(m_wh.group(2))

    has_audio = "Audio:" in txt
    return VideoProbe(width=w, height=h_px, fps=fps, duration=dur, has_audio=has_audio)


def extract_envelope(video_path: str, tmp_wav: str, fps: float, total_frames: int) -> np.ndarray:
    """Extract normalized per-frame audio loudness [0..1] for voice-reactive badge animation."""
    subprocess.run(
        [FFMPEG, "-y", "-i", video_path, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", tmp_wav, "-loglevel", "error"],
        check=True,
    )
    with wave.open(tmp_wav, "rb") as wf:
        sr = wf.getframerate()
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    env = np.zeros(total_frames, dtype=np.float32)
    win = max(1, int(round(sr / fps)))
    for i in range(total_frames):
        s0 = i * win
        s1 = min(len(pcm), s0 + win)
        if s1 > s0:
            rms = float(np.sqrt(np.mean(pcm[s0:s1] ** 2)))
            env[i] = clamp(rms * 5.5, 0.0, 1.0)
    # Smooth exponential release so rings pulse organically
    for i in range(1, total_frames):
        if env[i] < env[i - 1]:
            env[i] = env[i - 1] * 0.78 + env[i] * 0.22
    return env


def _load_speaker_segments(srt_path: str | None) -> list[tuple[float, float, str]]:
    """Parse optional .srt lines prefixed with 'Arjun:' or 'Karthik:' into speaker time spans."""
    if not srt_path or not os.path.exists(srt_path):
        return []
    txt = open(srt_path, "r", encoding="utf-8").read()
    segs: list[tuple[float, float, str]] = []
    blocks = re.split(r"\r?\n\r?\n+", txt.strip())
    ts_re = re.compile(r"(\d+):(\d+):(\d+),(\d+)\s*-->\s*(\d+):(\d+):(\d+),(\d+)")
    for blk in blocks:
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if len(lines) < 3:
            continue
        m = ts_re.search(lines[1])
        if not m:
            continue
        t0 = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3)) + int(m.group(4)) / 1000.0
        t1 = int(m.group(5)) * 3600 + int(m.group(6)) * 60 + int(m.group(7)) + int(m.group(8)) / 1000.0
        body = " ".join(lines[2:]).lower()
        spk = "Arjun" if body.startswith("arjun:") else ("Karthik" if body.startswith("karthik:") else "Both")
        segs.append((t0, t1, spk))
    return segs


def _active_speaker(t: float, amp: float, segs: list[tuple[float, float, str]]) -> str:
    if amp < 0.05:
        return "Idle"
    for t0, t1, spk in segs:
        if t0 <= t <= t1:
            return spk
    return "Arjun" if int(t / 12.0) % 2 == 0 else "Karthik"


def generate_talker_pip_mov(
    video_path: str,
    out_rgba_mov: str,
    fps: float,
    duration: float,
    srt_path: str | None = None,
) -> None:
    """Render compact 340x62 transparent QuickTime/PNG-in-MOV overlay at high speed (~150 FPS)."""
    pw, ph = 340, 62
    total_frames = max(1, int(round(duration * fps)))
    tmp_wav = out_rgba_mov + ".tmp.wav"
    env = extract_envelope(video_path, tmp_wav, fps, total_frames)
    segs = _load_speaker_segments(srt_path)
    fonts = Fonts(1.0)
    f_lbl = fonts.get("monob", 11)
    f_sub = fonts.get("reg", 10)

    cmd = [
        FFMPEG,
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgba",
        "-s",
        f"{pw}x{ph}",
        "-r",
        f"{fps:.3f}",
        "-i",
        "-",
        "-c:v",
        "png",
        "-pix_fmt",
        "rgba",
        out_rgba_mov,
        "-loglevel",
        "error",
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    try:
        for i in range(total_frames):
            t = i / fps
            amp = float(env[i])
            spk = _active_speaker(t, amp, segs)

            img = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
            d = ImageDraw.Draw(img, "RGBA")
            # Frosted pill backing
            d.rounded_rectangle((1, 1, pw - 2, ph - 2), radius=14, fill=(10, 15, 26, 222), outline=(45, 65, 98, 220), width=1)

            # Arjun Avatar Circle (Left)
            a_on = spk in ("Arjun", "Both")
            a_col = AMBER if a_on else (148, 163, 184)
            a_rad = 18 + (int(round(amp * 3)) if a_on else 0)
            ax, ay = 30, ph // 2
            if a_on:
                d.ellipse((ax - a_rad, ay - a_rad, ax + a_rad, ay + a_rad), outline=AMBER + (210,), width=2)
            d.ellipse((ax - 16, ay - 16, ax + 16, ay + 16), fill=(26, 22, 18, 255), outline=a_col + (255,), width=2)
            d.text((ax - 4, ay - 7), "A", font=f_lbl, fill=a_col + (255,))
            d.text((54, 14), "ARJUN", font=f_lbl, fill=a_col + (255,))
            d.text((54, 30), "LIVE" if a_on else "GAMER", font=f_sub, fill=TEXT_MUTED + (235,))

            # Center Live Voice Wave Bars (7 tiny bars pulsing to audio envelope)
            cx0 = 122
            for b in range(7):
                phase = math.sin(t * 14.0 + b * 0.9) * 0.5 + 0.5
                bh = max(4, int(round(4 + amp * 24 * (0.4 + 0.6 * phase))))
                bx = cx0 + b * 11
                by0 = ph // 2 - bh // 2
                b_col = EMERALD if spk == "Karthik" else (AMBER if spk == "Arjun" else CYAN)
                b_col_use = b_col if amp >= 0.05 else (56, 74, 102)
                d.rounded_rectangle((bx, by0, bx + 5, by0 + bh), radius=2, fill=b_col_use + (255,))

            # Karthik Avatar Circle (Right)
            k_on = spk in ("Karthik", "Both")
            k_col = EMERALD if k_on else (148, 163, 184)
            k_rad = 18 + (int(round(amp * 3)) if k_on else 0)
            kx, ky = pw - 30, ph // 2
            if k_on:
                d.ellipse((kx - k_rad, ky - k_rad, kx + k_rad, ky + k_rad), outline=EMERALD + (210,), width=2)
            d.ellipse((kx - 16, ky - 16, kx + 16, ky + 16), fill=(16, 28, 24, 255), outline=k_col + (255,), width=2)
            d.text((kx - 4, ky - 7), "K", font=f_lbl, fill=k_col + (255,))
            d.text((pw - 118, 14), "KARTHIK", font=f_lbl, fill=k_col + (255,))
            d.text((pw - 102, 30), "LIVE" if k_on else "DEV", font=f_sub, fill=TEXT_MUTED + (235,))

            proc.stdin.write(img.tobytes())
    finally:
        proc.stdin.close()
        ret = proc.wait()
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)
        if ret != 0:
            raise RuntimeError(f"Talker badge encoding failed with exit code {ret}")


def parse_clips_arg(clips_arg: str | None, manifest_path: str | None, default_sfx: float) -> list[ClipSlot]:
    slots: list[ClipSlot] = []
    if manifest_path:
        with open(manifest_path, "r", encoding="utf-8") as f:
            raw = json.load(f)
        for item in raw:
            slots.append(ClipSlot(start_sec=float(item["start"]), path=str(item["clip"]), sfx_gain=float(item.get("sfx_gain", default_sfx))))
    if clips_arg:
        for pair in clips_arg.split(","):
            pair = pair.strip()
            if not pair:
                continue
            if "=" not in pair:
                raise ValueError(f"Expected start=clip.mp4, got: {pair}")
            st_s, cpath = pair.split("=", 1)
            slots.append(ClipSlot(start_sec=float(st_s.strip()), path=cpath.strip(), sfx_gain=default_sfx))
    return sorted(slots, key=lambda c: c.start_sec)


def anchor_xy(anchor: str, w: int, h: int) -> tuple[int, int]:
    pw, ph = 340, 62
    if anchor == "stage-tr":
        return (int(w * 0.455), int(h * 0.09))
    if anchor == "top-right":
        return (w - pw - 26, 86)
    if anchor == "bottom-right":
        return (w - pw - 26, h - ph - 82)
    return (int(w * 0.455), int(h * 0.09))


def compose_hybrid(
    base_video: str,
    out_video: str,
    slots: list[ClipSlot],
    talker_pip: bool,
    pip_anchor: str,
    srt_path: str | None,
    dry_run: bool,
) -> None:
    base_info = probe_media(base_video)
    if not base_info.has_audio:
        raise RuntimeError(f"Base video has no audio track: {base_video}")

    clip_infos = [(s, probe_media(s.path)) for s in slots]
    tmp_pip_mov = out_video + ".talker_pip.mov"

    if talker_pip and not dry_run:
        print(f"Rendering 0-credit audio-reactive Arjun/Karthik host badge ({base_info.duration:.1f}s @ {base_info.fps:.0f}fps)...", flush=True)
        generate_talker_pip_mov(base_video, tmp_pip_mov, base_info.fps, base_info.duration, srt_path=srt_path)

    inputs = ["-i", base_video]
    for s, _ in clip_infos:
        inputs.extend(["-i", s.path])
    pip_idx = -1
    if talker_pip:
        pip_idx = 1 + len(clip_infos)
        inputs.extend(["-i", tmp_pip_mov])

    v_filters: list[str] = ["[0:v]setpts=PTS-STARTPTS,format=yuv420p[vbase]"]
    cur_v = "vbase"
    a_mix_labels: list[str] = ["[0:a]"]
    a_filters: list[str] = []

    for i, (slot, cinfo) in enumerate(clip_infos, start=1):
        t0 = max(0.0, slot.start_sec)
        t1 = min(base_info.duration, t0 + max(0.5, cinfo.duration))
        v_tag = f"vclip{i}"
        v_out = f"vstage{i}"
        v_filters.append(
            f"[{i}:v]scale={base_info.width}:{base_info.height}:force_original_aspect_ratio=increase,"
            f"crop={base_info.width}:{base_info.height},fps={base_info.fps:.3f},setsar=1,"
            f"setpts=PTS-STARTPTS+{t0:.3f}/TB,format=yuv420p[{v_tag}]"
        )
        v_filters.append(
            f"[{cur_v}][{v_tag}]overlay=0:0:enable='between(t,{t0:.3f},{t1:.3f})':eof_action=pass[{v_out}]"
        )
        cur_v = v_out

        if cinfo.has_audio and slot.sfx_gain > 0.0:
            delay_ms = int(round(t0 * 1000))
            a_tag = f"asfx{i}"
            a_filters.append(
                f"[{i}:a]atrim=0:{t1 - t0:.3f},asetpts=PTS-STARTPTS,"
                f"volume={slot.sfx_gain:.3f},adelay={delay_ms}|{delay_ms}[{a_tag}]"
            )
            a_mix_labels.append(f"[{a_tag}]")

    if talker_pip:
        px, py = anchor_xy(pip_anchor, base_info.width, base_info.height)
        v_filters.append(f"[{cur_v}]format=rgb24[vrgb];[vrgb][{pip_idx}:v]overlay={px}:{py}:format=rgb:shortest=1,format=yuv420p[vfinal]")
        cur_v = "vfinal"

    all_filters = list(v_filters)
    if len(a_mix_labels) > 1:
        all_filters.extend(a_filters)
        all_filters.append(f"{''.join(a_mix_labels)}amix=inputs={len(a_mix_labels)}:duration=first:dropout_transition=0:normalize=0[afinal]")
        map_audio = "[afinal]"
    else:
        map_audio = "0:a"

    filter_graph = ";".join(all_filters)

    if dry_run:
        print("=== DRY RUN COMPOSITOR PLAN ===")
        print(f"Base: {base_video} ({base_info.width}x{base_info.height}, {base_info.duration:.2f}s @ {base_info.fps:.1f}fps)")
        print(f"Output: {out_video}")
        print(f"Sparse Clips: {len(clip_infos)} | Talker PiP: {talker_pip} ({pip_anchor})")
        print("Filter graph:")
        print(filter_graph)
        return

    out_dir = os.path.dirname(os.path.abspath(out_video))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    cmd = [
        FFMPEG,
        "-y",
        *inputs,
        "-filter_complex",
        filter_graph,
        "-map",
        f"[{cur_v}]",
        "-map",
        map_audio,
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        out_video,
    ]
    print(f"Compositing {out_video}...", flush=True)
    try:
        subprocess.run(cmd, check=True)
    finally:
        if os.path.exists(tmp_pip_mov):
            os.remove(tmp_pip_mov)
    print(f"Done! Built {out_video} ({os.path.getsize(out_video):,} bytes)")


def main() -> None:
    p = argparse.ArgumentParser(description="BuildInTamil Sparse-Flow Hybrid Compositor (85%-100% credit saver).")
    p.add_argument("--base", required=True, help="0-credit base 1080p MP4 (dubbed or storyboard).")
    p.add_argument("--out", required=True, help="Final composed output MP4 path.")
    p.add_argument("--clips", default="", help="Comma-separated start_sec=clip.mp4 overrides (e.g. '0=s01.mp4,60=s05.mp4').")
    p.add_argument("--manifest", default="", help="Optional JSON manifest file of [{start, clip, sfx_gain}].")
    p.add_argument("--sfx-vol", type=float, default=0.22, help="Relative volume (0..1) of Flow ambient SFX under voiceover.")
    p.add_argument("--talker-pip", action="store_true", help="Overlay 0-credit live audio-reactive Arjun/Karthik host badges.")
    p.add_argument("--pip-anchor", default="stage-tr", choices=["stage-tr", "top-right", "bottom-right"], help="Host badge corner placement.")
    p.add_argument("--srt", default="", help="Optional .srt file to sync exact Arjun/Karthik active speaker highlights.")
    p.add_argument("--dry-run", action="store_true", help="Print resolved timeline & filter graph without encoding.")
    args = p.parse_args()

    slots = parse_clips_arg(args.clips, args.manifest or None, args.sfx_vol)
    if not slots and not args.talker_pip:
        raise SystemExit("Pass at least --clips / --manifest OR --talker-pip.")

    compose_hybrid(
        base_video=args.base,
        out_video=args.out,
        slots=slots,
        talker_pip=args.talker_pip,
        pip_anchor=args.pip_anchor,
        srt_path=args.srt or None,
        dry_run=args.dry_run,
    )


if __name__ == "__main__":
    main()
