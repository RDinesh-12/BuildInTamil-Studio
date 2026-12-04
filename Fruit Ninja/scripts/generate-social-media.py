import math
import os
import random
import subprocess
import wave
from dataclasses import dataclass
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSET_DIR = os.path.join(ROOT, "public", "assets")
IMG_DIR = os.path.join(ASSET_DIR, "images")
BGM_PATH = os.path.join(ASSET_DIR, "audio", "bgm_garden_breeze.mp3")
OUT_DIR = os.path.join(ROOT, "social-launch-kit")
os.makedirs(OUT_DIR, exist_ok=True)

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf"
FONT_SANS = r"C:\Windows\Fonts\segoeuib.ttf"

VW, VH = 1080, 1920
FPS = 30
SR = 44100


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def paste_sprite(
    base: Image.Image,
    spr: Image.Image,
    center: tuple[float, float],
    target_h: int,
    angle: float = 0.0,
    shadow: bool = True,
) -> None:
    ratio = spr.width / max(1, spr.height)
    new_w = max(1, int(round(target_h * ratio)))
    im = spr.resize((new_w, max(1, int(target_h))), Image.Resampling.LANCZOS)
    if abs(angle) > 0.5:
        im = im.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    x = int(round(center[0] - im.width / 2))
    y = int(round(center[1] - im.height / 2))
    if shadow:
        alpha = im.getchannel("A")
        sh = Image.new("RGBA", im.size, (45, 71, 50, 0))
        sh.putalpha(alpha.point(lambda a: int(a * 0.25)))
        sh = sh.filter(ImageFilter.GaussianBlur(7))
        base.alpha_composite(sh, (x + 5, y + 8))
    base.alpha_composite(im, (x, y))


def draw_breeze_slash(
    canvas: Image.Image,
    pts: list[tuple[float, float]],
    outer_rgb: tuple[int, int, int],
    max_width: float,
) -> None:
    if len(pts) < 2:
        return
    ov = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    n = len(pts) - 1
    for i in range(n):
        t = (i + 1) / max(1, n)
        taper = math.sin(t * math.pi * 0.92)
        w = max(2, int(max_width * taper))
        a = int(225 * taper)
        d.line([pts[i], pts[i + 1]], fill=(*outer_rgb, a), width=w)
        d.line([pts[i], pts[i + 1]], fill=(255, 252, 240, int(a * 0.92)), width=max(1, int(w * 0.38)))
    ov = ov.filter(ImageFilter.GaussianBlur(0.6))
    canvas.alpha_composite(ov)


# ---------------------------------------------------------------------------
# 1. YouTube High-CTR Thumbnail (1280x720 JPG)
# ---------------------------------------------------------------------------

def build_youtube_thumbnail() -> str:
    w, h = 1280, 720
    bg = Image.open(os.path.join(IMG_DIR, "garden_backdrop_sunset.png")).convert("RGBA")
    bg = bg.resize((w, h), Image.Resampling.LANCZOS)
    bg.alpha_composite(Image.new("RGBA", (w, h), (255, 240, 200, 26)))

    wm = Image.open(os.path.join(IMG_DIR, "fruit_watermelon.png")).convert("RGBA")
    gold = Image.open(os.path.join(IMG_DIR, "fruit_golden.png")).convert("RGBA")
    peach = Image.open(os.path.join(IMG_DIR, "fruit_peach.png")).convert("RGBA")
    df = Image.open(os.path.join(IMG_DIR, "fruit_dragonfruit.png")).convert("RGBA")
    bomb = Image.open(os.path.join(IMG_DIR, "ember_bomb.png")).convert("RGBA")

    # Right-side action cluster: sliced watermelon halves + golden fruit + bomb
    # Top half & bottom half of watermelon
    wm_s = wm.resize((270, int(270 * wm.height / wm.width)), Image.Resampling.LANCZOS)
    ww, wh = wm_s.size
    top_m = Image.new("L", (ww, wh), 0)
    ImageDraw.Draw(top_m).rectangle((0, 0, ww, wh // 2), fill=255)
    wm_top = wm_s.copy()
    wm_top.putalpha(Image.composite(wm_s.getchannel("A"), Image.new("L", (ww, wh), 0), top_m))
    ImageDraw.Draw(wm_top).ellipse((28, wh // 2 - 12, ww - 28, wh // 2 + 12), fill=(242, 107, 122, 250))

    bot_m = Image.new("L", (ww, wh), 0)
    ImageDraw.Draw(bot_m).rectangle((0, wh // 2, ww, wh), fill=255)
    wm_bot = wm_s.copy()
    wm_bot.putalpha(Image.composite(wm_s.getchannel("A"), Image.new("L", (ww, wh), 0), bot_m))
    ImageDraw.Draw(wm_bot).ellipse((28, wh // 2 - 12, ww - 28, wh // 2 + 12), fill=(242, 107, 122, 250))

    paste_sprite(bg, wm_top.rotate(14, expand=True), (890, 235), 240)
    paste_sprite(bg, wm_bot.rotate(-10, expand=True), (925, 425), 240)

    paste_sprite(bg, gold, (1120, 200), 215, angle=-8)
    paste_sprite(bg, df, (705, 535), 215, angle=14)
    paste_sprite(bg, peach, (690, 175), 185, angle=-14)
    paste_sprite(bg, bomb, (1120, 520), 195, angle=10)

    # Big Breeze Blade arc across the sliced watermelon
    slash_pts = [(570 + i * 24, 520 - i * 18 - math.sin(i * 0.22) * 38) for i in range(28)]
    draw_breeze_slash(bg, slash_pts, (118, 199, 192), 34)

    # Left-side bold high-contrast callout card
    card = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle((46, 136, 616, 588), radius=42, fill=(45, 71, 50, 75))
    cd.rounded_rectangle((38, 126, 608, 578), radius=42, fill=(250, 245, 232, 246), outline=(201, 168, 124, 255), width=8)
    bg.alpha_composite(card)

    draw = ImageDraw.Draw(bg)
    f_pill = load_font(FONT_SANS, 26)
    f_title = load_font(FONT_SERIF, 82)
    f_cta = load_font(FONT_SANS, 34)
    f_sub = load_font(FONT_SANS, 25)

    draw.rounded_rectangle((84, 162, 560, 212), radius=24, fill=(232, 168, 56, 255))
    draw.text((322, 187), "NEW HTML5 ARCADE GAME", font=f_pill, fill=(255, 255, 255, 255), anchor="mm")

    draw.text((323, 290), "FRUIT", font=f_title, fill=(45, 71, 50, 255), anchor="mm")
    draw.text((323, 376), "BREEZE", font=f_title, fill=(232, 111, 104, 255), anchor="mm")

    draw.rounded_rectangle((86, 444, 560, 506), radius=30, fill=(45, 71, 50, 255))
    draw.text((323, 475), "PLAY FREE IN BROWSER!", font=f_cta, fill=(250, 245, 232, 255), anchor="mm")
    draw.text((323, 542), "3 Modes • Power Fruits • 6 Blades", font=f_sub, fill=(92, 115, 91, 255), anchor="mm")

    out = os.path.join(OUT_DIR, "youtube_thumbnail_1280x720.jpg")
    bg.convert("RGB").save(out, format="JPEG", quality=93, optimize=True)
    return out


# ---------------------------------------------------------------------------
# 2. Square Social Feed Card (1080x1080 PNG for IG & FB Feeds)
# ---------------------------------------------------------------------------

def build_social_square() -> str:
    s = 1080
    bg = Image.open(os.path.join(IMG_DIR, "garden_backdrop.png")).convert("RGBA")
    min_d = min(bg.width, bg.height)
    l = (bg.width - min_d) // 2
    t = (bg.height - min_d) // 2
    bg = bg.crop((l, t, l + min_d, t + min_d)).resize((s, s), Image.Resampling.LANCZOS)
    bg.alpha_composite(Image.new("RGBA", (s, s), (250, 245, 232, 30)))

    for fn, pos, th, ang in [
        ("fruit_watermelon.png", (215, 780), 300, 14),
        ("fruit_pineapple.png", (875, 255), 290, -12),
        ("fruit_peach.png", (215, 255), 245, 16),
        ("fruit_golden.png", (545, 185), 200, 6),
        ("fruit_dragonfruit.png", (860, 770), 255, -16),
        ("fruit_strawberry.png", (535, 865), 180, 14),
    ]:
        spr = Image.open(os.path.join(IMG_DIR, fn)).convert("RGBA")
        paste_sprite(bg, spr, pos, th, angle=ang)

    slash_pts = [(115 + i * 32, 865 - i * 24 - math.sin(i * 0.2) * 48) for i in range(28)]
    draw_breeze_slash(bg, slash_pts, (118, 199, 192), 34)

    card = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle((118, 368, 974, 716), radius=48, fill=(45, 71, 50, 72))
    cd.rounded_rectangle((110, 358, 966, 706), radius=48, fill=(250, 245, 232, 246), outline=(201, 168, 124, 255), width=8)
    bg.alpha_composite(card)

    draw = ImageDraw.Draw(bg)
    f_pill = load_font(FONT_SANS, 26)
    f_title = load_font(FONT_SERIF, 92)
    f_sub = load_font(FONT_SANS, 30)
    f_cta = load_font(FONT_SANS, 26)

    draw.rounded_rectangle((315, 396, 765, 444), radius=24, fill=(239, 226, 200, 255), outline=(201, 168, 124, 255), width=2)
    draw.text((540, 420), "BUILDINTAMIL STUDIO", font=f_pill, fill=(140, 109, 70, 255), anchor="mm")
    draw.text((540, 520), "FRUIT BREEZE", font=f_title, fill=(45, 71, 50, 255), anchor="mm")
    draw.text((540, 608), "Classic • Arcade 60s • Zen 90s", font=f_sub, fill=(92, 115, 91, 255), anchor="mm")
    draw.text((540, 656), "Play Free Now on Playgama!", font=f_cta, fill=(180, 105, 14, 255), anchor="mm")

    out = os.path.join(OUT_DIR, "social_feed_square_1080x1080.png")
    bg.convert("RGB").save(out, format="PNG", optimize=True)
    return out


# ---------------------------------------------------------------------------
# 3. Vertical 9:16 Reel / Short MP4 (1080x1920, 16s, H.264 + AAC)
# ---------------------------------------------------------------------------

FRUIT_DEF = {
    "watermelon": ("fruit_watermelon.png", 195, (232, 74, 95), (242, 107, 122), 3, 0.85),
    "pineapple": ("fruit_pineapple.png", 225, (246, 201, 69), (252, 225, 125), 3, 0.90),
    "dragonfruit": ("fruit_dragonfruit.png", 165, (223, 75, 130), (249, 239, 244), 3, 1.05),
    "mango": ("fruit_mango.png", 175, (247, 157, 60), (253, 203, 110), 2, 0.98),
    "apple": ("fruit_apple.png", 165, (232, 90, 90), (255, 240, 214), 2, 1.10),
    "peach": ("fruit_peach.png", 165, (244, 151, 142), (255, 214, 196), 2, 1.12),
    "strawberry": ("fruit_strawberry.png", 142, (224, 62, 82), (245, 105, 120), 2, 1.25),
    "golden": ("fruit_golden.png", 175, (249, 200, 70), (255, 245, 192), 25, 1.35),
    "bomb": ("ember_bomb.png", 165, (217, 68, 58), (45, 42, 41), 0, 1.0),
}

THEMES = [
    ("garden_backdrop.png", (255, 240, 180, 18), (118, 199, 192), (250, 218, 221)),
    ("garden_backdrop_sunset.png", (255, 162, 74, 28), (242, 132, 74), (245, 158, 66)),
    ("garden_backdrop_twilight.png", (122, 86, 168, 34), (192, 132, 224), (251, 191, 36)),
    ("garden_backdrop_moonlit.png", (46, 98, 114, 34), (72, 214, 196), (153, 246, 228)),
]


@dataclass
class VFruit:
    kind: str
    x: float
    y: float
    vx: float
    vy: float
    rot: float
    vrot: float
    power: str | None = None
    sliced: bool = False


@dataclass
class VHalf:
    kind: str
    x: float
    y: float
    vx: float
    vy: float
    rot: float
    vrot: float
    cut_angle: float
    side: int
    power: str | None = None


def synth_sfx(duration: float, events: list[tuple[float, str, float]], out_wav: str) -> None:
    n_samples = int(duration * SR)
    buf = np.zeros(n_samples, dtype=np.float32)
    rng = random.Random(99)
    np_rng = np.random.default_rng(99)
    for t_ev, kind, pitch in events:
        i0 = int(t_ev * SR)
        if i0 >= n_samples:
            continue
        if kind == "slice":
            n = min(int(0.14 * SR), n_samples - i0)
            t = np.arange(n) / SR
            env = np.exp(-t * 28.0)
            tone = np.sin(2 * math.pi * (310 * pitch - 140 * t) * t) * 0.25
            noise = np_rng.normal(0, 0.16, n) * np.exp(-t * 22.0)
            buf[i0 : i0 + n] += (tone + noise) * env
        else:
            for ni, freq in enumerate((659.25, 880.0, 1174.66, 1567.98)):
                s0 = i0 + int(ni * 0.055 * SR)
                n = min(int(0.24 * SR), n_samples - s0)
                if n <= 0:
                    continue
                t = np.arange(n) / SR
                buf[s0 : s0 + n] += np.sin(2 * math.pi * freq * t) * np.exp(-t * 10.0) * 0.14
    peak = np.max(np.abs(buf))
    if peak > 0.85:
        buf *= 0.85 / peak
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def build_vertical_reel_mp4() -> str:
    duration = 16.0
    total_frames = int(duration * FPS)
    out_mp4 = os.path.join(OUT_DIR, "fruit_breeze_vertical_reel_1080x1920.mp4")
    tmp_vid = out_mp4 + ".silent.mp4"
    tmp_sfx = out_mp4 + ".sfx.wav"

    bgs = []
    for fn, wash, _, _ in THEMES:
        im = Image.open(os.path.join(IMG_DIR, fn)).convert("RGBA")
        sc = max(VW / im.width, VH / im.height)
        im = im.resize((int(round(im.width * sc)), int(round(im.height * sc))), Image.Resampling.LANCZOS)
        left = (im.width - VW) // 2
        top = (im.height - VH) // 2
        im = im.crop((left, top, left + VW, top + VH))
        im.alpha_composite(Image.new("RGBA", (VW, VH), wash))
        bgs.append(im)

    sprites = {}
    for k, (fn, th, *_) in FRUIT_DEF.items():
        im = Image.open(os.path.join(IMG_DIR, fn)).convert("RGBA")
        sprites[k] = im.resize((max(1, int(round(th * im.width / im.height))), th), Image.Resampling.LANCZOS)

    f_hook = load_font(FONT_SERIF, 60)
    f_sub = load_font(FONT_SANS, 30)
    f_pop = load_font(FONT_SERIF, 48)
    f_hud = load_font(FONT_SANS, 26)
    f_cta = load_font(FONT_SERIF, 54)

    waves = [
        (0.2, [("watermelon", 290, 1950, 90, -1520, None), ("peach", 740, 1960, -80, -1480, None)]),
        (2.8, [("pineapple", 240, 1960, 110, -1560, None), ("dragonfruit", 540, 1960, 10, -1500, None), ("strawberry", 830, 1950, -110, -1470, None)]),
        (5.6, [("golden", -80, 1280, 380, -1080, None), ("mango", 680, 1960, -70, -1480, None), ("bomb", 860, 1960, -90, -1340, None)]),
        (8.6, [("apple", -80, 1220, 380, -1040, "frost"), ("watermelon", 590, 1960, -20, -1500, None), ("apple", 1160, 1260, -390, -1060, "frenzy")]),
        (11.4, [("peach", -80, 1160, 420, -980, None), ("strawberry", 1160, 1180, -420, -980, None), ("dragonfruit", 520, 1960, 20, -1480, "double")]),
        (13.6, [("watermelon", 310, 1950, 70, -1460, None), ("golden", 540, 1950, 0, -1500, None), ("pineapple", 780, 1950, -70, -1460, None)]),
    ]
    slashes = [
        (1.0, 1.38, (180, 1040), (860, 820)),
        (3.65, 4.05, (180, 840), (880, 1020)),
        (6.45, 6.85, (210, 980), (840, 780)),
        (9.45, 9.85, (190, 920), (860, 840)),
        (12.2, 12.6, (180, 850), (870, 960)),
    ]

    fruits: list[VFruit] = []
    halves: list[VHalf] = []
    particles: list[list[float | tuple[int, int, int]]] = []
    splashes: list[list[float | tuple[int, int, int]]] = []
    popups: list[list[float | str | tuple[int, int, int]]] = []
    trail: list[tuple[float, float, float]] = []
    sfx_events: list[tuple[float, str, float]] = []
    rng = random.Random(77)
    score = 0
    frost_t = 0.0
    motes = [[rng.uniform(0, VW), rng.uniform(0, VH), rng.uniform(30, 50), rng.uniform(22, 36), rng.uniform(7, 13)] for _ in range(18)]

    cmd_vid = [
        FFMPEG_EXE, "-y", "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{VW}x{VH}", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", tmp_vid,
    ]
    proc = subprocess.Popen(cmd_vid, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    assert proc.stdin is not None

    dt = 1.0 / FPS
    g = 980.0
    for fi in range(total_frames):
        t_now = fi * dt
        for m in motes:
            m[0] = (m[0] + m[2] * dt) % (VW + 40)
            m[1] = (m[1] + m[3] * dt) % (VH + 40)

        while waves and waves[0][0] <= t_now:
            _, items = waves.pop(0)
            for kind, x, y, vx, vy, pwr in items:
                fruits.append(VFruit(kind, x, y, vx, vy, 0.0, rng.uniform(-2.4, 2.4), pwr))

        sim_dt = dt * (0.48 if frost_t > 0 else 1.0)
        for f in fruits:
            if f.sliced:
                continue
            f.x += f.vx * sim_dt
            f.y += f.vy * sim_dt + 0.5 * g * sim_dt * sim_dt
            f.vy += g * sim_dt
            f.rot += f.vrot * sim_dt

        for t0, t1, p0, p1 in slashes:
            if t0 <= t_now <= t1:
                u = (t_now - t0) / max(0.01, t1 - t0)
                cx = p0[0] + (p1[0] - p0[0]) * u
                cy = p0[1] + (p1[1] - p0[1]) * u
                trail.append((cx, cy, 0.0))
                ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
                for f in fruits:
                    if f.sliced or f.kind == "bomb":
                        continue
                    if math.hypot(f.x - cx, f.y - cy) <= 105:
                        f.sliced = True
                        nx, ny = -math.sin(ang), math.cos(ang)
                        for sd in (-1, 1):
                            halves.append(VHalf(f.kind, f.x + nx * sd * 10, f.y + ny * sd * 10, f.vx + nx * sd * 190, f.vy + ny * sd * 160 - 80, f.rot, sd * 3.0, ang, sd, f.power))
                        _, _, jcol, _, pts, pitch = FRUIT_DEF[f.kind]
                        if f.power == "frost":
                            jcol, pts = (56, 189, 248), 8
                            frost_t = 4.0
                            popups.append([f.x, f.y - 30, "FROST FREEZE!", (2, 132, 199), 0.0, 1.2])
                            sfx_events.append((t_now, "power", 1.0))
                        elif f.power == "frenzy":
                            jcol, pts = (244, 63, 94), 8
                            popups.append([f.x, f.y - 30, "BLOSSOM FRENZY!", (225, 29, 72), 0.0, 1.2])
                            sfx_events.append((t_now, "power", 1.0))
                        elif f.power == "double":
                            jcol, pts = (245, 158, 11), 8
                            popups.append([f.x, f.y - 30, "2X SUNBURST!", (180, 105, 14), 0.0, 1.2])
                            sfx_events.append((t_now, "power", 1.0))
                        else:
                            score += pts + (5 if f.kind == "watermelon" else 0)
                            popups.append([f.x, f.y - 24, f"GOLDEN +{pts}" if f.kind == "golden" else f"+{pts + 5}", (180, 105, 14) if f.kind == "golden" else (45, 71, 50), 0.0, 0.95])
                            sfx_events.append((t_now, "slice", pitch))
                        splashes.append([f.x, f.y, 78.0, jcol, 0.0])
                        for pi in range(18):
                            pa = ang + (pi - 9) * 0.28 + rng.uniform(-0.2, 0.2)
                            ps = rng.uniform(160, 420)
                            particles.append([f.x, f.y, math.cos(pa) * ps, math.sin(pa) * ps - 50, rng.uniform(5, 11), jcol, 0.0, rng.uniform(0.45, 0.85)])

        trail = [(x, y, a + dt) for x, y, a in trail if a + dt < 0.2]
        for h in halves:
            h.x += h.vx * sim_dt
            h.y += h.vy * sim_dt + 0.5 * g * sim_dt * sim_dt
            h.vy += g * sim_dt
            h.rot += h.vrot * sim_dt
        for p in particles:
            p[6] += dt
            p[0] += p[2] * dt
            p[1] += p[3] * dt
            p[3] += 420 * dt
        particles = [p for p in particles if p[6] < p[7]]
        for sp in splashes:
            sp[4] += dt
        splashes = [s for s in splashes if s[4] < 3.0]
        for pop in popups:
            pop[4] += dt
            pop[1] -= 52 * dt
        popups = [p for p in popups if p[4] < p[5]]
        frost_t = max(0.0, frost_t - dt)

        theme_idx = 0 if t_now < 5.0 else 1 if t_now < 8.5 else 2 if t_now < 12.0 else 3
        frame = bgs[theme_idx].copy()

        if frost_t > 0:
            fo = Image.new("RGBA", (VW, VH), (186, 230, 253, 38))
            ImageDraw.Draw(fo).rectangle((8, 8, VW - 8, VH - 8), outline=(56, 189, 248, 130), width=12)
            frame.alpha_composite(fo)

        if splashes:
            so = Image.new("RGBA", (VW, VH), (0, 0, 0, 0))
            sd = ImageDraw.Draw(so)
            for sx, sy, sr, scol, slife in splashes:
                a = int(82 * max(0.0, 1.0 - slife / 3.0))
                sd.ellipse((sx - sr, sy - sr * 0.8, sx + sr, sy + sr * 0.8), fill=(*scol, a))
            frame.alpha_composite(so)

        mo = Image.new("RGBA", (VW, VH), (0, 0, 0, 0))
        md = ImageDraw.Draw(mo)
        mcol = THEMES[theme_idx][3]
        for mx, my, _, _, mr in motes:
            md.ellipse((mx - mr, my - mr * 0.55, mx + mr, my + mr * 0.55), fill=(*mcol, 155))
        frame.alpha_composite(mo)

        for h in halves:
            if h.power:
                spr = Image.new("RGBA", (150, 150), (0, 0, 0, 0))
                col = (56, 189, 248) if h.power == "frost" else (244, 63, 94) if h.power == "frenzy" else (245, 158, 11)
                ImageDraw.Draw(spr).ellipse((15, 15, 135, 135), fill=(*col, 255))
            else:
                spr = sprites[h.kind].copy()
            sw, sh = spr.size
            mk = Image.new("L", (sw, sh), 0)
            ImageDraw.Draw(mk).rectangle((0, 0, sw, sh // 2) if h.side < 0 else (0, sh // 2, sw, sh), fill=255)
            spr.putalpha(Image.composite(spr.getchannel("A"), Image.new("L", (sw, sh), 0), mk))
            _, _, jc, fc, _, _ = FRUIT_DEF[h.kind]
            ImageDraw.Draw(spr).ellipse((int(sw * 0.14), sh // 2 - 10, int(sw * 0.86), sh // 2 + 10), fill=(*jc, 240))
            ImageDraw.Draw(spr).ellipse((int(sw * 0.2), sh // 2 - 6, int(sw * 0.8), sh // 2 + 6), fill=(*fc, 250))
            spr = spr.rotate(math.degrees(-(h.cut_angle + h.rot * 0.35)), resample=Image.Resampling.BICUBIC, expand=True)
            frame.alpha_composite(spr, (int(h.x - spr.width / 2), int(h.y - spr.height / 2)))

        for f in fruits:
            if f.sliced:
                continue
            if f.power:
                box = Image.new("RGBA", (220, 220), (0, 0, 0, 0))
                bd = ImageDraw.Draw(box)
                cx = cy = 110
                col = (56, 189, 248) if f.power == "frost" else (244, 63, 94) if f.power == "frenzy" else (245, 158, 11)
                bd.ellipse((15, 15, 205, 205), fill=(*col, 80))
                bd.ellipse((35, 35, 185, 185), fill=(*col, 255))
                if f.power == "double":
                    bd.text((cx, cy + 2), "2X", font=load_font(FONT_SANS, 44), fill=(146, 64, 14, 255), anchor="mm")
                frame.alpha_composite(box, (int(f.x - cx), int(f.y - cy)))
            else:
                if f.kind == "bomb":
                    ov = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
                    ImageDraw.Draw(ov).ellipse((15, 15, 185, 185), outline=(217, 68, 58, 200), width=6)
                    frame.alpha_composite(ov, (int(f.x - 100), int(f.y - 100)))
                spr = sprites[f.kind]
                paste_sprite(frame, spr, (f.x, f.y), spr.height, angle=math.degrees(-f.rot))

        if particles:
            po = Image.new("RGBA", (VW, VH), (0, 0, 0, 0))
            pd = ImageDraw.Draw(po)
            for px, py, _, _, pr, pcol, plife, pmax in particles:
                a = int(235 * max(0.0, 1.0 - plife / pmax))
                pd.ellipse((px - pr, py - pr, px + pr, py + pr), fill=(*pcol, a))
            frame.alpha_composite(po)

        if len(trail) >= 2:
            draw_breeze_slash(frame, [(p[0], p[1]) for p in trail], THEMES[theme_idx][2], 28)

        draw = ImageDraw.Draw(frame)
        for px, py, ptxt, pcol, _, _ in popups:
            draw.text((px, py), ptxt, font=f_pop, fill=(250, 245, 232, 245), stroke_width=6, stroke_fill=(250, 245, 232, 245), anchor="mm")
            draw.text((px, py), ptxt, font=f_pop, fill=(*pcol, 255), anchor="mm")

        # Safe HUD at top
        draw.rounded_rectangle((36, 48, 290, 102), radius=26, fill=(255, 249, 238, 238), outline=(201, 168, 124, 255), width=3)
        draw.text((163, 75), f"SCORE: {score}", font=f_hud, fill=(45, 71, 50, 255), anchor="mm")

        # Top Hook Banner (Safe below HUD, above Reels top UI)
        hook = None
        if t_now < 3.4:
            hook = ("FRUIT BREEZE", "Play Free Browser Fruit Slicer!")
        elif 8.5 <= t_now <= 12.2:
            hook = ("POWER FRUITS!", "Frost Freeze • Frenzy • 2X Score")
        if hook:
            draw.rounded_rectangle((110, 165, 970, 325), radius=36, fill=(250, 245, 232, 238), outline=(201, 168, 124, 255), width=5)
            draw.text((540, 222), hook[0], font=f_hook, fill=(45, 71, 50, 255), anchor="mm")
            draw.text((540, 286), hook[1], font=f_sub, fill=(140, 109, 70, 255), anchor="mm")

        # Bottom CTA Banner (above Instagram/Shorts bottom caption safe zone y<=1620)
        if t_now >= 12.4:
            draw.rounded_rectangle((90, 1410, 990, 1605), radius=40, fill=(250, 245, 232, 244), outline=(201, 168, 124, 255), width=6)
            draw.text((540, 1478), "PLAY FRUIT BREEZE!", font=f_cta, fill=(45, 71, 50, 255), anchor="mm")
            draw.text((540, 1550), "Classic • Arcade 60s • Zen 90s • Link in Bio!", font=f_sub, fill=(232, 111, 104, 255), anchor="mm")

        proc.stdin.write(frame.convert("RGB").tobytes())

    proc.stdin.close()
    _, err = proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg vertical encode failed: {err.decode(errors='ignore')}")

    synth_sfx(duration, sfx_events, tmp_sfx)
    cmd_mux = [
        FFMPEG_EXE, "-y", "-i", tmp_vid, "-stream_loop", "-1", "-i", BGM_PATH, "-i", tmp_sfx,
        "-filter_complex",
        f"[1:a]volume=0.55,afade=t=out:st={duration - 1.2:.2f}:d=1.2[bgm];[2:a]volume=1.1[sfx];[bgm][sfx]amix=inputs=2:duration=shortest:normalize=0[aout]",
        "-map", "0:v:0", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
        "-t", f"{duration:.2f}", out_mp4,
    ]
    res = subprocess.run(cmd_mux, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg vertical mux failed: {res.stderr}")

    for tmp in (tmp_vid, tmp_sfx):
        if os.path.exists(tmp):
            os.remove(tmp)
    return out_mp4


if __name__ == "__main__":
    print("YT thumb:", build_youtube_thumbnail())
    print("Square social:", build_social_square())
    print("Vertical reel:", build_vertical_reel_mp4())
