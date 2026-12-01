"""Shared 2-speaker Gemini Tanglish dubbing & Romanized SRT pipeline for full Studio episodes."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
import wave
from dataclasses import dataclass

import imageio_ffmpeg
import numpy as np

from ep02_shorts_common import (
    SR,
    Turn,
    ensure_chennai_voices,
    synth_scene_dialogue,
    wav_to_float44k,
)


@dataclass(frozen=True)
class BeatCue:
    index: int
    slug: str
    start_sec: float
    end_sec: float
    turns: list[Turn]


def fmt_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000.0))
    s_tot, ms_rem = divmod(ms, 1000)
    m_tot, s_rem = divmod(s_tot, 60)
    h_tot, min_rem = divmod(m_tot, 60)
    return f"{h_tot:02d}:{min_rem:02d}:{s_rem:02d},{ms_rem:03d}"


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


def run_2speaker_dub_pipeline(
    cues: list[BeatCue],
    default_video: str,
    default_out: str,
    default_clip_dir: str,
    default_srt_out: str,
    description: str,
) -> None:
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--video", default=default_video, help="Input 1080p storyboard MP4")
    parser.add_argument("--out", default=default_out, help="Output dubbed 1080p MP4")
    parser.add_argument("--clip-dir", default=default_clip_dir, help="Cache dir for Beat WAV clips")
    parser.add_argument("--srt-out", default=default_srt_out, help="Output Romanized Tanglish CC SRT")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--fresh-voices", action="store_true", help="Design fresh Arjun & Karthik voices on active API project")
    parser.add_argument("--check-script", action="store_true", help="Validate timing budgets and word counts without API calls")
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
    need_tts = len(missing_cues) > 0
    client = None
    voices: dict[str, str] = {}
    if need_tts:
        print(f"Found {len(cues) - len(missing_cues)}/{len(cues)} cached WAVs in {args.clip_dir}/; missing: {missing_cues}")
        if not os.environ.get("GEMINI_API_KEY"):
            print("ERROR: GEMINI_API_KEY is not set to synthesize the missing cues above.", file=sys.stderr)
            print("Either save the missing .wav file(s) into that folder, OR set $env:GEMINI_API_KEY = 'YOUR_KEY'.", file=sys.stderr)
            raise SystemExit(2)

        from google import genai
        from google.genai._gaos.utils.retries import RetryConfig

        client = genai.Client(http_options={"api_version": "v1beta", "timeout": 60000})
        client.interactions.sdk_configuration.retry_config = RetryConfig("none", None, False)
        voices = ensure_chennai_voices(client, args.clip_dir, force_create=args.fresh_voices)

    out_dir = os.path.dirname(os.path.abspath(args.out))
    stem = os.path.splitext(os.path.basename(args.out))[0]
    bg_wav = os.path.join(out_dir, f"_tmp_{stem}_bg.wav")
    mix_wav = os.path.join(out_dir, f"_tmp_{stem}_mix.wav")
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    subprocess.run(
        [ffmpeg_exe, "-y", "-i", args.video, "-vn", "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", bg_wav],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(bg_wav, "rb") as wf:
        bg_pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    mix = bg_pcm * 0.42
    voice_track = np.zeros_like(mix)
    cursor_end = 0

    for idx, cue in enumerate(cues):
        wav_path = os.path.join(args.clip_dir, f"{cue.slug}.wav")
        if not os.path.exists(wav_path):
            try:
                synth_scene_dialogue(client, cue, voices, wav_path, model=args.model)
            except Exception as exc:
                msg = str(exc).lower()
                if any(k in msg for k in ("not found", "permission", "voice", "403", "404")):
                    print("Cached voices belong to another project — designing fresh Arjun & Karthik voices on active key...", flush=True)
                    voices = ensure_chennai_voices(client, args.clip_dir, force_create=True)
                    synth_scene_dialogue(client, cue, voices, wav_path, model=args.model)
                else:
                    raise
            if idx < len(cues) - 1:
                time.sleep(6.0)
        else:
            print(f"Using cached {os.path.basename(wav_path)}", flush=True)

        samples = wav_to_float44k(wav_path)
        start_idx = max(int(cue.start_sec * SR), cursor_end + int(0.18 * SR) if cursor_end > 0 else int(cue.start_sec * SR))
        if start_idx < len(voice_track):
            use_n = min(len(samples), len(voice_track) - start_idx)
            voice_track[start_idx : start_idx + use_n] += samples[:use_n]
            cursor_end = start_idx + use_n

        slot = cue.end_sec - cue.start_sec
        dur = len(samples) / float(SR)
        if dur > slot + 0.4:
            print(f"  Note: {cue.slug} audio ({dur:.1f}s) slightly exceeded slot ({slot:.1f}s).")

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
            ffmpeg_exe, "-y", "-i", args.video, "-i", mix_wav,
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
