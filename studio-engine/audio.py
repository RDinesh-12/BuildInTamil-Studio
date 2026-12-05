"""Dynamic Auto-Sync Music + SFX Engine for BuildInTamil Studio."""
import json, os, re, subprocess, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(42)

# 1. Read project settings & story.js beats
cfg = {"styleMode": "anime", "musicStyle": "auto"}
if os.path.exists("work/project.json"):
    with open("work/project.json", "r", encoding="utf-8") as f:
        cfg.update(json.load(f))

story_txt = open("web/story.js", "r", encoding="utf-8").read() if os.path.exists("web/story.js") else ""
m_tot = re.search(r"TOTAL\s*=\s*(\d+)", story_txt)
TOTAL = int(m_tot.group(1)) if m_tot else 300
DUR = TOTAL / 30.0
N = int(DUR * SR)

m_shots = re.search(r"export const SHOTS\s*=\s*(\[[\s\S]*?\]);", story_txt)
SHOTS = json.loads(m_shots.group(1)) if m_shots else []

def load_voice():
    if not os.path.exists("voice.mp3"):
        return np.zeros(N, np.float32)
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True
    ).stdout
    v = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(N, np.float32)
    out[:min(N, len(v))] = v[:N]
    return out

def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[:j - i] * gain

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- Music Bed ----------------
music = np.zeros(N, np.float32)
style = cfg.get("musicStyle", "auto")
if style == "auto":
    style = "anime_synth" if cfg.get("styleMode") == "anime" else "cartoon_march"

BPM = 124 if style == "anime_synth" else (86 if style == "lofi" else 110)
beat = 60.0 / BPM
prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62]), (52, [52, 56, 59])]

def synth_pad(fs, dur, bright=1400):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        s += np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)
    a = np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.1).clip(0)
    return lp_fast((s * a).astype(np.float32), bright) / len(fs)

def drum(kind):
    if kind == "kick":
        n = int(0.28 * SR); t = np.arange(n) / SR; f = 50 + 95 * np.exp(-t * 32)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)).astype(np.float32)
    n = int(0.14 * SR); t = np.arange(n) / SR
    return hp_fast((rng.standard_normal(n) * np.exp(-t * 32) * 0.55).astype(np.float32), 350)

bar = 0; tt = 0.0
while tt < DUR - 0.2:
    root, ch = prog[bar % 4]
    place(music, synth_pad([midi(m) for m in ch], beat * 4 * 0.95, 2200 if style == "anime_synth" else 1200), tt, 0.14)
    for b in range(4):
        tb = tt + b * beat
        if tb >= DUR - 0.1: break
        place(music, drum("kick" if b % 2 == 0 else "snare"), tb, 0.50 if b % 2 == 0 else 0.28)
    bar += 1; tt += beat * 4

# ---------------- Auto Beat-Synced SFX ----------------
sfx = np.zeros(N, np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def whoosh(d=0.4):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1600) * np.sin(np.pi * t / d) ** 2 * 0.65).astype(np.float32)
def impact_boom():
    d = 1.1; n = int(d * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * 46 * t * np.exp(-t * 1.2)) * np.exp(-t * 2.5) * 1.3
    hit = lp_fast(noise(d), 1000) * np.exp(-t * 9) * 0.9
    return (sub + hit).astype(np.float32)

for s in SHOTS:
    t0 = s.get("a", 0) / 30.0
    if s.get("impact"):
        place(sfx, impact_boom(), t0, 0.95)
    elif t0 > 0.1:
        place(sfx, whoosh(0.35), max(0, t0 - 0.1), 0.45)

# ---------------- Mix & Duck under Voice ----------------
voice = load_voice()
if np.max(np.abs(voice)) > 1e-4:
    ve = np.abs(voice); k = int(0.05 * SR)
    ve = np.convolve(ve, np.ones(k) / k, "same")
    duck = 1 - 0.45 * np.clip(ve / (ve.max() * 0.25), 0, 1)
    mix = voice + music * duck * 0.9 + sfx * 0.55
else:
    mix = music * 0.8 + sfx * 0.65

mix = np.tanh(mix * 0.95) / np.tanh(0.95)
fade = min(len(mix), int(0.04 * SR))
mix[-fade:] *= np.linspace(1, 0, fade)
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open("mix_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"audio.py ok | style={style} | dur={DUR:.2f}s | shots={len(SHOTS)}")
