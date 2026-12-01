"""Generate neural AI voiceover from Ep01_DotProduct_Captions.srt using Gemini 3.8 TTS
(or built-in Windows TTS with --offline) and mux it cleanly onto Ep01_DotProduct_VisualStoryboard.mp4.
"""

from __future__ import annotations

import argparse
import base64
import io
import os
import re
import subprocess
import sys
import time
import wave
from dataclasses import dataclass

import imageio_ffmpeg
import numpy as np

SR = 44100
DEFAULT_STYLE = "clear, energetic, engaging YouTube tech and game development narrator"


@dataclass(frozen=True)
class Cue:
    index: int
    start_sec: float
    end_sec: float
    text: str


def parse_srt_time(ts: str) -> float:
    m = re.match(r"(\d+):(\d+):(\d+),(\d+)", ts.strip())
    if not m:
        raise ValueError(f"Invalid SRT timestamp: {ts!r}")
    h, mi, se, ms = map(int, m.groups())
    return h * 3600.0 + mi * 60.0 + se + ms / 1000.0


def parse_srt(path: str) -> list[Cue]:
    with open(path, "r", encoding="utf-8") as f:
        raw = f.read().strip()
    blocks = re.split(r"\r?\n\r?\n", raw)
    cues: list[Cue] = []
    for blk in blocks:
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        idx = int(lines[0])
        t0_s, t1_s = lines[1].split("-->")
        text = " ".join(lines[2:])
        cues.append(Cue(idx, parse_srt_time(t0_s), parse_srt_time(t1_s), text))
    return cues


def wav_bytes_to_float44k(wav_bytes: bytes) -> np.ndarray:
    """Decode arbitrary PCM WAV bytes to mono float32 normalized at 44100 Hz."""
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        fr = wf.getframerate()
        frames = wf.readframes(wf.getnframes())

    if sw == 2:
        data = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 4:
        data = np.frombuffer(frames, dtype=np.int32).astype(np.float32) / 2147483648.0
    elif sw == 1:
        data = (np.frombuffer(frames, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
    else:
        raise ValueError(f"Unsupported WAV sample width: {sw}")

    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)

    if fr != SR and len(data) > 1:
        n_out = int(round(len(data) * SR / float(fr)))
        x_old = np.linspace(0.0, 1.0, len(data), endpoint=False)
        x_new = np.linspace(0.0, 1.0, n_out, endpoint=False)
        data = np.interp(x_new, x_old, data).astype(np.float32)

    # Gentle fade edges (8ms) and peak normalize to 0.88
    fade = min(int(0.008 * SR), len(data) // 4)
    if fade > 0:
        data[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        data[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    peak = float(np.max(np.abs(data))) if len(data) else 0.0
    if peak > 1e-4:
        data = data * (0.88 / peak)
    return data


def synth_gemini_cue(client, cue: Cue, voice: str, style: str, model: str, retries: int = 2) -> bytes:
    last_err: Exception | None = None
    candidates = [model]
    if model == "gemini-3.8-flash-tts":
        candidates.append("gemini-3.8-flash-lite-tts")

    for cur_model in candidates:
        for attempt in range(1, retries + 1):
            try:
                interaction = client.interactions.create(
                    model=cur_model,
                    input=[
                        {
                            "type": "user_input",
                            "content": [
                                {
                                    "type": "text",
                                    "text": cue.text,
                                    "annotations": [
                                        {
                                            "type": "speech_metadata",
                                            "style": style,
                                        }
                                    ],
                                }
                            ],
                        }
                    ],
                    response_format={"type": "audio"},
                    generation_config={
                        "speech_config": [
                            {"voice": voice},
                        ]
                    },
                )
                if not interaction.output_audio or not interaction.output_audio.data:
                    raise RuntimeError(f"No audio returned for cue #{cue.index}")
                return base64.b64decode(interaction.output_audio.data)
            except Exception as exc:
                last_err = exc
                msg = str(exc)
                retry_after = None
                raw_res = getattr(exc, "raw_response", None) or getattr(exc, "response", None)
                if raw_res is not None and hasattr(raw_res, "headers"):
                    ra = raw_res.headers.get("retry-after")
                    if ra and str(ra).isdigit():
                        retry_after = int(ra)

                print(f"  [{cur_model}] Cue {cue.index:02d} error (attempt {attempt}/{retries}): {msg.splitlines()[0][:180]}", flush=True)
                is_quota = ("429" in msg) or ("RESOURCE_EXHAUSTED" in msg) or ("quota" in msg.lower())
                is_daily = ("perday" in msg.lower()) or ("rpd" in msg.lower()) or (retry_after is not None and retry_after > 90)
                if is_daily:
                    print(f"  Daily/long quota reached on {cur_model} (retry-after={retry_after}s).", flush=True)
                    break

                is_transient = is_quota or ("503" in msg) or ("500" in msg) or ("timeout" in msg.lower())
                if attempt < retries and is_transient:
                    wait_s = min(65, retry_after) if retry_after else 30
                    print(f"  Waiting {wait_s}s before retry...", flush=True)
                    time.sleep(wait_s)
                    continue
                break

        if cur_model != candidates[-1]:
            print(f"  Trying fallback model {candidates[-1]}...", flush=True)

    raise last_err if last_err else RuntimeError(f"Failed cue #{cue.index}")


def synth_windows_offline_cue(cue: Cue, voice_name: str, tmp_wav: str) -> bytes:
    """Fallback offline voiceover using built-in Windows WinRT SpeechSynthesizer."""
    safe_text = cue.text.replace("'", "''")
    safe_voice = voice_name.replace("'", "''")
    safe_wav = tmp_wav.replace("'", "''")
    ps_script = (
        "Add-Type -AssemblyName System.Runtime.WindowsRuntime; "
        "$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { "
        "$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and "
        "$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]; "
        "$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]; "
        "$s = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new(); "
        f"$v = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object {{ $_.DisplayName -eq '{safe_voice}' }} | Select-Object -First 1; "
        "if ($v) { $s.Voice = $v }; "
        "$s.Options.SpeakingRate = 1.05; "
        f"$op = $s.SynthesizeTextToStreamAsync('{safe_text}'); "
        "$stream = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null, @($op)).GetAwaiter().GetResult(); "
        f"$fs = [System.IO.File]::Create('{safe_wav}'); "
        "$rs = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream); "
        "$rs.CopyTo($fs); $fs.Dispose(); $rs.Dispose(); $s.Dispose()"
    )
    subprocess.run(["powershell", "-NoProfile", "-Command", ps_script], check=True)
    with open(tmp_wav, "rb") as f:
        return f.read()


def main() -> None:
    parser = argparse.ArgumentParser(description="Add synced AI voiceover to Ep01_DotProduct_VisualStoryboard.mp4")
    parser.add_argument("--video", default="Ep01_DotProduct_VisualStoryboard.mp4", help="Input storyboard MP4")
    parser.add_argument("--srt", default="Ep01_DotProduct_Captions.srt", help="Synced SRT cues file")
    parser.add_argument("--out", default="Ep01_DotProduct_WithVoiceover.mp4", help="Output MP4 with voiceover")
    parser.add_argument("--voice", default="Kore", help="Gemini voice (e.g. Kore, Aoede, Puck, Charon) or Windows voice with --offline")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--style", default=DEFAULT_STYLE, help="Gemini speech_metadata style instruction")
    parser.add_argument("--cache-dir", default="voiceover_clips", help="Directory to cache per-cue WAV clips")
    parser.add_argument("--delay", type=float, default=6.0, help="Seconds to pause between API TTS calls (default: 6s)")
    parser.add_argument("--offline", action="store_true", help="Use offline Windows SpeechSynthesizer for all cues")
    parser.add_argument("--offline-fill", action="store_true", help="Use offline Windows TTS only for uncached remaining cues")
    parser.add_argument("--check-srt", action="store_true", help="Validate SRT cue timings and exit")
    args = parser.parse_args()

    cues = parse_srt(args.srt)
    if not cues:
        raise SystemExit(f"No cues found in {args.srt}")

    if args.check_srt:
        for c in cues:
            print(f"[{c.index:02d}] {c.start_sec:6.2f}s -> {c.end_sec:6.2f}s ({c.end_sec - c.start_sec:4.1f}s): {c.text}")
        print(f"Total cues: {len(cues)}")
        return

    client = None
    needs_api = (not args.offline) and any(
        not os.path.exists(os.path.join(args.cache_dir, f"cue_{c.index:02d}_{args.voice}.wav"))
        and not (args.offline_fill and os.path.exists(os.path.join(args.cache_dir, f"cue_{c.index:02d}_win.wav")))
        for c in cues
    )
    if needs_api:
        if not os.environ.get("GEMINI_API_KEY"):
            print("ERROR: GEMINI_API_KEY environment variable is not set.", file=sys.stderr)
            print("Set it in PowerShell:  $env:GEMINI_API_KEY = 'YOUR_KEY'", file=sys.stderr)
            print("Or run with --offline to test timing using built-in Windows voices.", file=sys.stderr)
            raise SystemExit(2)
        try:
            from google import genai
            from google.genai._gaos.utils.retries import RetryConfig
        except ImportError:
            print("ERROR: google-genai package not installed. Run:  pip install -U google-genai", file=sys.stderr)
            raise SystemExit(2)
        client = genai.Client(http_options={"api_version": "v1beta", "timeout": 60000})
        # Disable hidden SDK exponential sleep so 429/quota errors report visibly right away
        client.interactions.sdk_configuration.retry_config = RetryConfig("none", None, False)

    os.makedirs(args.cache_dir, exist_ok=True)
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    # Extract existing ambient/chime audio from storyboard MP4 so we can duck it gently under voiceover
    out_dir = os.path.dirname(os.path.abspath(args.out))
    bg_wav = os.path.join(out_dir, "_tmp_bg_audio.wav")
    mix_wav = os.path.join(out_dir, "_tmp_voiced_mix.wav")
    subprocess.run(
        [ffmpeg_exe, "-y", "-i", args.video, "-vn", "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", bg_wav],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    with wave.open(bg_wav, "rb") as wf:
        bg_pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    # Keep ambient bed subtle (-6 dB) under voiceover
    mix = bg_pcm * 0.45
    voice_track = np.zeros_like(mix)

    cursor_end = 0
    for c in cues:
        gemini_clip = os.path.join(args.cache_dir, f"cue_{c.index:02d}_{args.voice}.wav")
        win_clip = os.path.join(args.cache_dir, f"cue_{c.index:02d}_win.wav")
        clip_path = win_clip if args.offline else gemini_clip

        if os.path.exists(clip_path):
            print(f"Using cached cue {c.index:02d}/{len(cues)} ({c.start_sec:.1f}s)", flush=True)
            with open(clip_path, "rb") as f:
                wav_bytes = f.read()
        elif not args.offline and args.offline_fill and os.path.exists(win_clip):
            print(f"Using cached offline cue {c.index:02d}/{len(cues)} ({c.start_sec:.1f}s)", flush=True)
            with open(win_clip, "rb") as f:
                wav_bytes = f.read()
        else:
            print(f"Synthesizing cue {c.index:02d}/{len(cues)} ({c.start_sec:.1f}s)...", flush=True)
            if args.offline:
                tmp_win = os.path.join(args.cache_dir, "_tmp_win.wav")
                wav_bytes = synth_windows_offline_cue(c, args.voice if args.voice != "Kore" else "Microsoft Mark", tmp_win)
                if os.path.exists(tmp_win):
                    os.remove(tmp_win)
                with open(clip_path, "wb") as f:
                    f.write(wav_bytes)
            else:
                try:
                    wav_bytes = synth_gemini_cue(client, c, args.voice, args.style, args.model)
                    with open(clip_path, "wb") as f:
                        f.write(wav_bytes)
                    if args.delay > 0 and c.index < len(cues):
                        time.sleep(args.delay)
                except Exception as exc:
                    if args.offline_fill:
                        print(f"  Falling back to offline Windows voice for cue {c.index:02d}...", flush=True)
                        tmp_win = os.path.join(args.cache_dir, "_tmp_win.wav")
                        wav_bytes = synth_windows_offline_cue(c, "Microsoft Mark", tmp_win)
                        if os.path.exists(tmp_win):
                            os.remove(tmp_win)
                        with open(win_clip, "wb") as f:
                            f.write(wav_bytes)
                    else:
                        if os.path.exists(bg_wav):
                            os.remove(bg_wav)
                        print(f"\nStopped at cue {c.index:02d}/{len(cues)}: {exc}", file=sys.stderr)
                        print("Your completed clips remain safely cached in voiceover_clips/.", file=sys.stderr)
                        print("Options: wait for quota reset and re-run, add billing in AI Studio, or run with --offline-fill.", file=sys.stderr)
                        raise SystemExit(1)

        samples = wav_bytes_to_float44k(wav_bytes)
        start_idx = max(int(c.start_sec * SR), cursor_end + int(0.15 * SR) if cursor_end > 0 else int(c.start_sec * SR))
        if start_idx >= len(voice_track):
            break
        avail = len(voice_track) - start_idx
        use_n = min(len(samples), avail)
        voice_track[start_idx : start_idx + use_n] += samples[:use_n]
        cursor_end = start_idx + use_n

        slot_dur = c.end_sec - c.start_sec
        clip_dur = len(samples) / float(SR)
        if clip_dur > slot_dur + 0.4:
            print(f"  Note: cue {c.index:02d} audio ({clip_dur:.1f}s) slightly exceeded slot ({slot_dur:.1f}s).")

    final_mix = np.clip(mix + voice_track, -0.98, 0.98)
    pcm = (final_mix * 32767.0).astype(np.int16)
    with wave.open(mix_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    print(f"Muxing final voiced video -> {args.out}")
    subprocess.run(
        [
            ffmpeg_exe,
            "-y",
            "-i",
            args.video,
            "-i",
            mix_wav,
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            args.out,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    for p in (bg_wav, mix_wav):
        if os.path.exists(p):
            os.remove(p)

    print("Done! Saved:", args.out)


if __name__ == "__main__":
    main()
