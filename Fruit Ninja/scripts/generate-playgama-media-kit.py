import math
import os
import random
import subprocess
import wave
from dataclasses import dataclass, field
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSET_DIR = os.path.join(ROOT, "public", "assets")
IMG_DIR = os.path.join(ASSET_DIR, "images")
BGM_PATH = os.path.join(ASSET_DIR, "audio", "bgm_garden_breeze.mp3")
OUT_DIR = os.path.join(ROOT, "playgama-release")
SHOT_DIR = os.path.join(OUT_DIR, "screenshots")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SHOT_DIR, exist_ok=True)

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf"
FONT_SANS = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SANS_REG = r"C:\Windows\Fonts\segoeui.ttf"

W, H = 1280, 720
FPS = 30
SR = 44100


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def paste_sprite(
    base: Image.Image,
    sprite_rgba: Image.Image,
    center: tuple[float, float],
    target_h: int,
    angle: float = 0.0,
    shadow: bool = True,
) -> None:
    ratio = sprite_rgba.width / max(1, sprite_rgba.height)
    new_w = max(1, int(round(target_h * ratio)))
    spr = sprite_rgba.resize((new_w, max(1, int(target_h))), Image.Resampling.LANCZOS)
    if abs(angle) > 0.5:
        spr = spr.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    x = int(round(center[0] - spr.width / 2))
    y = int(round(center[1] - spr.height / 2))

    if shadow:
        alpha = spr.getchannel("A")
        sh = Image.new("RGBA", spr.size, (45, 71, 50, 0))
        sh.putalpha(alpha.point(lambda a: int(a * 0.25)))
        sh = sh.filter(ImageFilter.GaussianBlur(7))
        base.alpha_composite(sh, (x + 5, y + 8))

    base.alpha_composite(spr, (x, y))


def draw_breeze_slash(
    canvas: Image.Image,
    pts: list[tuple[float, float]],
    outer_rgb: tuple[int, int, int],
    max_width: float,
    inner_rgb: tuple[int, int, int] = (255, 252, 240),
) -> None:
    if len(pts) < 2:
        return
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    n = len(pts) - 1
    for i in range(n):
        t = (i + 1) / max(1, n)
        taper = math.sin(t * math.pi * 0.92)
        w = max(2, int(max_width * taper))
        a = int(215 * taper)
        draw.line(
            [pts[i], pts[i + 1]],
            fill=(outer_rgb[0], outer_rgb[1], outer_rgb[2], a),
            width=w,
        )
        draw.line(
            [pts[i], pts[i + 1]],
            fill=(inner_rgb[0], inner_rgb[1], inner_rgb[2], int(a * 0.92)),
            width=max(1, int(w * 0.4)),
        )
    overlay = overlay.filter(ImageFilter.GaussianBlur(0.6))
    canvas.alpha_composite(overlay)


# ---------------------------------------------------------------------------
# 1. Portrait 9:16 Cover (1080x1920)
# ---------------------------------------------------------------------------

def build_portrait_cover() -> str:
    pw, ph = 1080, 1920
    bg = Image.open(os.path.join(IMG_DIR, "garden_backdrop.png")).convert("RGBA")
    # Scale to cover height cleanly and center horizontally
    scale = max(pw / bg.width, ph / bg.height)
    sw, sh = int(round(bg.width * scale)), int(round(bg.height * scale))
    bg = bg.resize((sw, sh), Image.Resampling.LANCZOS)
    left = (sw - pw) // 2
    top = (sh - ph) // 2
    bg = bg.crop((left, top, left + pw, top + ph))

    # Warm cream sunlit haze
    bg.alpha_composite(Image.new("RGBA", (pw, ph), (250, 245, 232, 34)))

    sprites = {
        fn: Image.open(os.path.join(IMG_DIR, fn)).convert("RGBA")
        for fn in [
            "fruit_watermelon.png",
            "fruit_peach.png",
            "fruit_pineapple.png",
            "fruit_golden.png",
            "fruit_dragonfruit.png",
            "fruit_strawberry.png",
            "fruit_mango.png",
            "fruit_orange.png",
            "ember_bomb.png",
        ]
    }

    # Upper orchard cluster
    paste_sprite(bg, sprites["fruit_pineapple.png"], (845, 340), 340, angle=-14)
    paste_sprite(bg, sprites["fruit_peach.png"], (235, 390), 270, angle=14)
    paste_sprite(bg, sprites["fruit_golden.png"], (565, 245), 235, angle=8)
    paste_sprite(bg, sprites["fruit_orange.png"], (210, 680), 200, angle=-10)

    # Lower orchard cluster
    paste_sprite(bg, sprites["fruit_watermelon.png"], (285, 1365), 360, angle=12)
    paste_sprite(bg, sprites["fruit_dragonfruit.png"], (810, 1345), 295, angle=-16)
    paste_sprite(bg, sprites["fruit_mango.png"], (240, 1690), 235, angle=18)
    paste_sprite(bg, sprites["fruit_strawberry.png"], (575, 1590), 210, angle=-12)
    paste_sprite(bg, sprites["ember_bomb.png"], (855, 1665), 220, angle=10)

    # Sweeping Breeze Blade behind central title card
    slash_pts = [
        (80 + i * 24, 1510 - i * 26 - math.sin(i * 0.16) * 90)
        for i in range(40)
    ]
    draw_breeze_slash(bg, slash_pts, (118, 199, 192), 34)

    # Central storybook emblem
    badge = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    bd = ImageDraw.Draw(badge)
    box = (92, 760, 988, 1140)
    bd.rounded_rectangle(
        (box[0] + 8, box[1] + 12, box[2] + 8, box[3] + 12),
        radius=52,
        fill=(45, 71, 50, 74),
    )
    bd.rounded_rectangle(
        box,
        radius=52,
        fill=(250, 245, 232, 246),
        outline=(201, 168, 124, 255),
        width=9,
    )
    bg.alpha_composite(badge)

    draw = ImageDraw.Draw(bg)
    f_pill = load_font(FONT_SANS, 28)
    f_title = load_font(FONT_SERIF, 102)
    f_sub = load_font(FONT_SANS, 32)
    f_modes = load_font(FONT_SANS, 28)

    draw.rounded_rectangle(
        (295, 804, 785, 858),
        radius=26,
        fill=(239, 226, 200, 255),
        outline=(201, 168, 124, 255),
        width=3,
    )
    draw.text((540, 831), "WATERCOLOR SLICE ARCADE", font=f_pill, fill=(140, 109, 70, 255), anchor="mm")
    draw.text((540, 945), "FRUIT BREEZE", font=f_title, fill=(45, 71, 50, 255), anchor="mm")
    draw.text((540, 1046), "Classic  •  Arcade 60s  •  Zen 90s", font=f_sub, fill=(92, 115, 91, 255), anchor="mm")
    draw.text((540, 1092), "Power Fruits & Unlockable Blades", font=f_modes, fill=(180, 105, 14, 255), anchor="mm")

    out_path = os.path.join(OUT_DIR, "cover_portrait_1080x1920.png")
    bg.convert("RGB").save(out_path, format="PNG", optimize=True)
    return out_path


# ---------------------------------------------------------------------------
# 2. Authentic Game Simulation Renderer (1280x720) for Screenshots + MP4
# ---------------------------------------------------------------------------

FRUIT_DEF = {
    "watermelon": ("fruit_watermelon.png", 142, (232, 74, 95), (242, 107, 122), 3, 0.85),
    "pineapple": ("fruit_pineapple.png", 168, (246, 201, 69), (252, 225, 125), 3, 0.90),
    "dragonfruit": ("fruit_dragonfruit.png", 118, (223, 75, 130), (249, 239, 244), 3, 1.05),
    "mango": ("fruit_mango.png", 126, (247, 157, 60), (253, 203, 110), 2, 0.98),
    "apple": ("fruit_apple.png", 118, (232, 90, 90), (255, 240, 214), 2, 1.10),
    "orange": ("fruit_orange.png", 114, (245, 138, 44), (255, 169, 77), 2, 1.08),
    "peach": ("fruit_peach.png", 118, (244, 151, 142), (255, 214, 196), 2, 1.12),
    "strawberry": ("fruit_strawberry.png", 98, (224, 62, 82), (245, 105, 120), 2, 1.25),
    "golden": ("fruit_golden.png", 124, (249, 200, 70), (255, 245, 192), 25, 1.35),
    "bomb": ("ember_bomb.png", 120, (217, 68, 58), (45, 42, 41), 0, 1.0),
}

THEMES = [
    {
        "name": "Morning Breeze",
        "file": "garden_backdrop.png",
        "wash": (255, 240, 180, 16),
        "blade": (118, 199, 192),
        "mote": (250, 218, 221),
    },
    {
        "name": "Golden Sunset",
        "file": "garden_backdrop_sunset.png",
        "wash": (255, 162, 74, 30),
        "blade": (242, 132, 74),
        "mote": (245, 158, 66),
    },
    {
        "name": "Lantern Twilight",
        "file": "garden_backdrop_twilight.png",
        "wash": (122, 86, 168, 38),
        "blade": (192, 132, 224),
        "mote": (251, 191, 36),
    },
    {
        "name": "Moonlit Bamboo",
        "file": "garden_backdrop_moonlit.png",
        "wash": (46, 98, 114, 38),
        "blade": (72, 214, 196),
        "mote": (153, 246, 228),
    },
]


@dataclass
class SimFruit:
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
class SimHalf:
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


@dataclass
class SimParticle:
    x: float
    y: float
    vx: float
    vy: float
    r: float
    color: tuple[int, int, int]
    life: float
    max_life: float
    g: float = 420.0


@dataclass
class SimSplash:
    x: float
    y: float
    r: float
    color: tuple[int, int, int]
    life: float
    max_life: float = 3.2


@dataclass
class SimPopup:
    x: float
    y: float
    text: str
    sub: str
    color: tuple[int, int, int]
    life: float
    max_life: float = 1.1


@dataclass
class SimWaveEvent:
    t: float
    items: list[tuple[str, float, float, float, float, str | None]]


@dataclass
class SimSlashEvent:
    t_start: float
    t_end: float
    p0: tuple[float, float]
    p1: tuple[float, float]
    blade_rgb: tuple[int, int, int] | None = None


class SimScene:
    def __init__(self, mode_label: str, initial_score: int, timer_start: float | None, lives: int | None):
        self.mode_label = mode_label
        self.score = initial_score
        self.best = max(initial_score, 185)
        self.timer = timer_start
        self.lives = lives
        self.fruits: list[SimFruit] = []
        self.halves: list[SimHalf] = []
        self.particles: list[SimParticle] = []
        self.splashes: list[SimSplash] = []
        self.popups: list[SimPopup] = []
        self.trail: list[tuple[float, float, float]] = []
        self.frost_timer = 0.0
        self.frenzy_timer = 0.0
        self.double_timer = 0.0
        self.combo_count = 0
        self.combo_badge_timer = 0.0
        self.sfx_events: list[tuple[float, str, float]] = []

        # Preload assets
        self.bgs = []
        for th in THEMES:
            im = Image.open(os.path.join(IMG_DIR, th["file"])).convert("RGBA")
            im = im.resize((W, H), Image.Resampling.LANCZOS)
            im.alpha_composite(Image.new("RGBA", (W, H), th["wash"]))
            self.bgs.append(im)

        self.sprites: dict[str, Image.Image] = {}
        for k, (fn, target_h, *_) in FRUIT_DEF.items():
            im = Image.open(os.path.join(IMG_DIR, fn)).convert("RGBA")
            ratio = im.width / max(1, im.height)
            self.sprites[k] = im.resize(
                (max(1, int(round(target_h * ratio))), target_h),
                Image.Resampling.LANCZOS,
            )

        self.f_hud = load_font(FONT_SANS, 20)
        self.f_pop = load_font(FONT_SERIF, 32)
        self.f_sub = load_font(FONT_SANS, 18)
        self.f_banner = load_font(FONT_SERIF, 56)
        self.f_tag = load_font(FONT_SANS, 24)
        self.rng = random.Random(42)

        self.motes = [
            [
                self.rng.uniform(0, W),
                self.rng.uniform(0, H),
                self.rng.uniform(28, 52),
                self.rng.uniform(16, 30),
                self.rng.uniform(5, 10),
                self.rng.uniform(0, math.pi * 2),
            ]
            for _ in range(18)
        ]


def spawn_sim_half_pair(scene: SimScene, f: SimFruit, cut_angle: float) -> None:
    nx = -math.sin(cut_angle)
    ny = math.cos(cut_angle)
    for side in (-1, 1):
        scene.halves.append(
            SimHalf(
                kind=f.kind,
                x=f.x + nx * side * 8,
                y=f.y + ny * side * 8,
                vx=f.vx + nx * side * 175,
                vy=f.vy + ny * side * 155 - 80,
                rot=f.rot,
                vrot=side * 3.1,
                cut_angle=cut_angle,
                side=side,
                power=f.power,
            )
        )


def slice_fruit(scene: SimScene, f: SimFruit, cut_angle: float, t_now: float) -> None:
    f.sliced = True
    spawn_sim_half_pair(scene, f, cut_angle)
    _, _, jcol, _, pts, pitch = FRUIT_DEF[f.kind]
    if f.power == "frost":
        jcol = (56, 189, 248)
        pts = 8
        scene.frost_timer = 5.0
        scene.popups.append(SimPopup(f.x, f.y - 24, "FROST FREEZE!", "5s Slow-Mo", (2, 132, 199), 0.0, 1.3))
        scene.sfx_events.append((t_now, "frost", 1.0))
    elif f.power == "frenzy":
        jcol = (244, 63, 94)
        pts = 8
        scene.frenzy_timer = 4.5
        scene.popups.append(SimPopup(f.x, f.y - 24, "BLOSSOM FRENZY!", "Fruit Storm", (225, 29, 72), 0.0, 1.3))
        scene.sfx_events.append((t_now, "frenzy", 1.0))
    elif f.power == "double":
        jcol = (245, 158, 11)
        pts = 8
        scene.double_timer = 7.0
        scene.popups.append(SimPopup(f.x, f.y - 24, "2X SUNBURST!", "Double Points", (180, 105, 14), 0.0, 1.3))
        scene.sfx_events.append((t_now, "double", 1.0))
    else:
        mult = 2 if scene.double_timer > 0 else 1
        gained = pts * mult + (5 if f.kind in ("golden", "watermelon") else 0)
        scene.score += gained
        scene.best = max(scene.best, scene.score)
        lbl = f"GOLDEN +{gained}" if f.kind == "golden" else f"+{gained}"
        sub = "PERFECT CUT!" if f.kind == "watermelon" else ""
        col = (180, 105, 14) if f.kind == "golden" else (45, 71, 50)
        scene.popups.append(SimPopup(f.x, f.y - 20, lbl, sub, col, 0.0, 0.95))
        scene.sfx_events.append((t_now, "slice", pitch))

    scene.splashes.append(SimSplash(f.x, f.y, 58.0, jcol, 0.0))
    for p in range(18):
        ang = cut_angle + (p - 9) * 0.28 + scene.rng.uniform(-0.2, 0.2)
        spd = scene.rng.uniform(140, 380)
        scene.particles.append(
            SimParticle(
                f.x,
                f.y,
                math.cos(ang) * spd,
                math.sin(ang) * spd - 45,
                scene.rng.uniform(4, 9),
                jcol,
                0.0,
                scene.rng.uniform(0.45, 0.85),
            )
        )


def draw_power_fruit_pil(canvas: Image.Image, f: SimFruit, t_now: float) -> None:
    r = 52
    box_size = 170
    ov = Image.new("RGBA", (box_size, box_size), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx = cy = box_size // 2
    if f.power == "frost":
        d.ellipse((cx - 72, cy - 72, cx + 72, cy + 72), fill=(56, 189, 248, 75))
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(56, 189, 248, 255))
        d.ellipse((cx - 34, cy - 36, cx + 18, cy + 16), fill=(186, 230, 253, 255))
        for i in range(3):
            a = i * math.pi / 3 + t_now * 0.7
            d.line(
                [(cx + math.cos(a) * 26, cy + math.sin(a) * 26),
                 (cx - math.cos(a) * 26, cy - math.sin(a) * 26)],
                fill=(255, 255, 255, 245),
                width=5,
            )
    elif f.power == "frenzy":
        d.ellipse((cx - 74, cy - 74, cx + 74, cy + 74), fill=(244, 63, 94, 80))
        pts = []
        for i in range(10):
            rad = r * 1.12 if i % 2 == 0 else r * 0.58
            ang = i * math.pi / 5 - math.pi / 2 + f.rot
            pts.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad))
        d.polygon(pts, fill=(244, 63, 94, 255))
        d.ellipse((cx - 24, cy - 24, cx + 24, cy + 24), fill=(253, 164, 175, 255))
        d.ellipse((cx - 10, cy - 10, cx + 10, cy + 10), fill=(255, 251, 235, 255))
    else:
        d.ellipse((cx - 74, cy - 74, cx + 74, cy + 74), fill=(245, 158, 11, 85))
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(245, 158, 11, 255))
        d.ellipse((cx - 38, cy - 38, cx + 38, cy + 38), fill=(253, 224, 71, 255))
        d.text((cx, cy + 2), "2X", font=load_font(FONT_SANS, 34), fill=(146, 64, 14, 255), anchor="mm")
    canvas.alpha_composite(ov, (int(f.x - cx), int(f.y - cy)))


def draw_sim_half_pil(canvas: Image.Image, scene: SimScene, h: SimHalf) -> None:
    if h.power:
        spr = Image.new("RGBA", (120, 120), (0, 0, 0, 0))
        d = ImageDraw.Draw(spr)
        col = (56, 189, 248) if h.power == "frost" else (244, 63, 94) if h.power == "frenzy" else (245, 158, 11)
        d.ellipse((14, 14, 106, 106), fill=(*col, 255))
    else:
        spr = scene.sprites[h.kind].copy()

    w, ht = spr.size
    mask = Image.new("L", (w, ht), 0)
    md = ImageDraw.Draw(mask)
    if h.side < 0:
        md.rectangle((0, 0, w, ht // 2), fill=255)
    else:
        md.rectangle((0, ht // 2, w, ht), fill=255)
    spr.putalpha(Image.composite(spr.getchannel("A"), Image.new("L", (w, ht), 0), mask))

    # Draw pulp cross-section along seam
    _, _, jcol, fcol, _, _ = FRUIT_DEF[h.kind]
    sd = ImageDraw.Draw(spr)
    sd.ellipse((int(w * 0.14), ht // 2 - 8, int(w * 0.86), ht // 2 + 8), fill=(*jcol, 235))
    sd.ellipse((int(w * 0.2), ht // 2 - 5, int(w * 0.8), ht // 2 + 5), fill=(*fcol, 245))

    rot_deg = math.degrees(-(h.cut_angle + h.rot * 0.35))
    spr = spr.rotate(rot_deg, resample=Image.Resampling.BICUBIC, expand=True)
    canvas.alpha_composite(spr, (int(h.x - spr.width / 2), int(h.y - spr.height / 2)))


def render_frame(
    scene: SimScene,
    theme_idx: int,
    t_now: float,
    overlay_title: tuple[str, str] | None = None,
    hud_enabled: bool = True,
) -> Image.Image:
    frame = scene.bgs[theme_idx].copy()

    # Frost border if active
    if scene.frost_timer > 0:
        frost_ov = Image.new("RGBA", (W, H), (186, 230, 253, 38))
        fd = ImageDraw.Draw(frost_ov)
        fd.rectangle((5, 5, W - 5, H - 5), outline=(56, 189, 248, 130), width=10)
        frame.alpha_composite(frost_ov)

    # Watercolor splashes
    if scene.splashes:
        sp_ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sp_ov)
        for sp in scene.splashes:
            fade = max(0.0, 1.0 - sp.life / sp.max_life)
            a = int(78 * fade)
            r = sp.r
            sd.ellipse((sp.x - r, sp.y - r * 0.78, sp.x + r, sp.y + r * 0.78), fill=(*sp.color, a))
            sd.ellipse((sp.x + r * 0.6, sp.y - r * 0.5, sp.x + r * 1.05, sp.y - r * 0.05), fill=(*sp.color, a))
        frame.alpha_composite(sp_ov)

    # Ambient motes
    mote_col = THEMES[theme_idx]["mote"]
    m_ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(m_ov)
    for m in scene.motes:
        r = m[4]
        md.ellipse((m[0] - r, m[1] - r * 0.55, m[0] + r, m[1] + r * 0.55), fill=(*mote_col, 155))
    frame.alpha_composite(m_ov)

    # Halves
    for h in scene.halves:
        draw_sim_half_pil(frame, scene, h)

    # Airborne fruits
    for f in scene.fruits:
        if f.sliced:
            continue
        if f.power:
            draw_power_fruit_pil(frame, f, t_now)
        else:
            if f.kind == "bomb":
                ov = Image.new("RGBA", (150, 150), (0, 0, 0, 0))
                od = ImageDraw.Draw(ov)
                od.ellipse((14, 14, 136, 136), outline=(217, 68, 58, 190), width=5)
                frame.alpha_composite(ov, (int(f.x - 75), int(f.y - 75)))
            spr = scene.sprites[f.kind]
            paste_sprite(frame, spr, (f.x, f.y), spr.height, angle=math.degrees(-f.rot))

    # Particles
    if scene.particles:
        p_ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        pd = ImageDraw.Draw(p_ov)
        for pt in scene.particles:
            a = int(235 * max(0.0, 1.0 - pt.life / pt.max_life))
            r = max(1.5, pt.r)
            pd.ellipse((pt.x - r, pt.y - r, pt.x + r, pt.y + r), fill=(*pt.color, a))
        frame.alpha_composite(p_ov)

    # Blade trail
    if len(scene.trail) >= 2:
        pts = [(p[0], p[1]) for p in scene.trail]
        col = THEMES[theme_idx]["blade"]
        draw_breeze_slash(frame, pts, col, 22)

    # Popups
    if scene.popups:
        draw = ImageDraw.Draw(frame)
        for pop in scene.popups:
            draw.text((pop.x, pop.y), pop.text, font=scene.f_pop, fill=(250, 245, 232, 240), stroke_width=4, stroke_fill=(250, 245, 232, 240), anchor="mm")
            draw.text((pop.x, pop.y), pop.text, font=scene.f_pop, fill=(*pop.color, 255), anchor="mm")
            if pop.sub:
                draw.text((pop.x, pop.y + 26), pop.sub, font=scene.f_sub, fill=(92, 115, 91, 255), stroke_width=3, stroke_fill=(250, 245, 232, 240), anchor="mm")

    # HUD pills
    if hud_enabled:
        draw = ImageDraw.Draw(frame)
        draw.rounded_rectangle((22, 16, 134, 52), radius=18, fill=(255, 249, 238, 236), outline=(201, 168, 124, 255), width=2)
        draw.text((78, 34), scene.mode_label.upper(), font=scene.f_hud, fill=(92, 115, 91, 255), anchor="mm")

        draw.rounded_rectangle((146, 16, 276, 52), radius=18, fill=(255, 249, 238, 240), outline=(201, 168, 124, 255), width=2)
        draw.text((211, 34), f"Score: {scene.score}", font=scene.f_hud, fill=(45, 71, 50, 255), anchor="mm")

        draw.rounded_rectangle((288, 16, 422, 52), radius=18, fill=(255, 249, 238, 232), outline=(215, 194, 163, 255), width=2)
        draw.text((355, 34), f"Best: {scene.best}", font=scene.f_hud, fill=(92, 115, 91, 255), anchor="mm")

        if scene.combo_badge_timer > 0 and scene.combo_count >= 2:
            draw.rounded_rectangle((434, 16, 514, 52), radius=18, fill=(232, 168, 56, 255))
            draw.text((474, 34), f"{scene.combo_count}x", font=scene.f_hud, fill=(255, 255, 255, 255), anchor="mm")

        if scene.lives is not None:
            draw.rounded_rectangle((1116, 16, 1200, 52), radius=18, fill=(255, 249, 238, 240), outline=(201, 168, 124, 255), width=2)
            for li in range(3):
                col = (232, 111, 104, 255) if li < scene.lives else (229, 216, 192, 255)
                cx = 1134 + li * 22
                draw.ellipse((cx - 7, 27, cx + 7, 41), fill=col, outline=(184, 74, 68, 255))
        elif scene.timer is not None:
            sec = max(0, int(math.ceil(scene.timer)))
            mm, ss = divmod(sec, 60)
            draw.rounded_rectangle((1106, 16, 1200, 52), radius=18, fill=(255, 249, 238, 240), outline=(155, 184, 148, 255), width=2)
            draw.text((1153, 34), f"{mm}:{ss:02d}", font=scene.f_hud, fill=(45, 71, 50, 255), anchor="mm")

        draw.rounded_rectangle((1210, 14, 1258, 56), radius=12, fill=(255, 249, 238, 240), outline=(179, 142, 98, 255), width=2)
        for row_y in (28, 35, 42):
            draw.line([(1223, row_y), (1245, row_y)], fill=(45, 71, 50, 255), width=3)

    # Optional Trailer Banner Overlay
    if overlay_title:
        title_txt, sub_txt = overlay_title
        card = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle((310, 535, 970, 675), radius=34, fill=(250, 245, 232, 236), outline=(201, 168, 124, 255), width=5)
        cd.text((640, 588), title_txt, font=scene.f_banner, fill=(45, 71, 50, 255), anchor="mm")
        cd.text((640, 642), sub_txt, font=scene.f_tag, fill=(140, 109, 70, 255), anchor="mm")
        frame.alpha_composite(card)

    return frame.convert("RGB")


def step_scene(
    scene: SimScene,
    dt: float,
    t_now: float,
    waves: list[SimWaveEvent],
    slashes: list[SimSlashEvent],
) -> None:
    for m in scene.motes:
        m[0] = (m[0] + m[2] * dt) % (W + 40)
        m[1] = (m[1] + m[3] * dt) % (H + 40)

    while waves and waves[0].t <= t_now:
        ev = waves.pop(0)
        for kind, x, y, vx, vy, pwr in ev.items:
            scene.fruits.append(SimFruit(kind, x, y, vx, vy, 0.0, scene.rng.uniform(-2.6, 2.6), pwr))

    sim_dt = dt * (0.48 if scene.frost_timer > 0 else 1.0)
    g = 980.0

    for f in scene.fruits:
        if f.sliced:
            continue
        f.x += f.vx * sim_dt
        f.y += f.vy * sim_dt + 0.5 * g * sim_dt * sim_dt
        f.vy += g * sim_dt
        f.rot += f.vrot * sim_dt

    # Active slashes
    for sl in slashes:
        if sl.t_start <= t_now <= sl.t_end:
            u = (t_now - sl.t_start) / max(0.01, sl.t_end - sl.t_start)
            cx = sl.p0[0] + (sl.p1[0] - sl.p0[0]) * u
            cy = sl.p0[1] + (sl.p1[1] - sl.p0[1]) * u
            scene.trail.append((cx, cy, 0.0))
            cut_angle = math.atan2(sl.p1[1] - sl.p0[1], sl.p1[0] - sl.p0[0])
            for f in scene.fruits:
                if f.sliced or f.kind == "bomb":
                    continue
                if math.hypot(f.x - cx, f.y - cy) <= 78:
                    slice_fruit(scene, f, cut_angle, t_now)
                    scene.combo_count += 1
                    scene.combo_badge_timer = 0.7

    scene.trail = [(x, y, age + dt) for x, y, age in scene.trail if age + dt < 0.2]

    for h in scene.halves:
        h.x += h.vx * sim_dt
        h.y += h.vy * sim_dt + 0.5 * g * sim_dt * sim_dt
        h.vy += g * sim_dt
        h.rot += h.vrot * sim_dt

    for pt in scene.particles:
        pt.life += dt
        pt.x += pt.vx * dt
        pt.y += pt.vy * dt
        pt.vy += pt.g * dt
    scene.particles = [p for p in scene.particles if p.life < p.max_life]

    for sp in scene.splashes:
        sp.life += dt
    scene.splashes = [s for s in scene.splashes if s.life < s.max_life]

    for pop in scene.popups:
        pop.life += dt
        pop.y -= 48 * dt
    scene.popups = [p for p in scene.popups if p.life < p.max_life]

    scene.frost_timer = max(0.0, scene.frost_timer - dt)
    scene.frenzy_timer = max(0.0, scene.frenzy_timer - dt)
    scene.double_timer = max(0.0, scene.double_timer - dt)
    if scene.combo_badge_timer > 0:
        scene.combo_badge_timer = max(0.0, scene.combo_badge_timer - dt)
        if scene.combo_badge_timer <= 0:
            scene.combo_count = 0
    if scene.timer is not None and scene.frost_timer <= 0:
        scene.timer = max(0.0, scene.timer - dt)


def synth_sfx_track(duration_sec: float, events: list[tuple[float, str, float]], out_wav: str) -> None:
    n_samples = int(duration_sec * SR)
    buf = np.zeros(n_samples, dtype=np.float32)
    rng = np.random.default_rng(123)

    for t_ev, kind, pitch in events:
        idx0 = int(t_ev * SR)
        if idx0 >= n_samples:
            continue
        if kind == "slice":
            dur = 0.14
            n = min(int(dur * SR), n_samples - idx0)
            t = np.arange(n) / SR
            env = np.exp(-t * 28.0)
            tone = np.sin(2 * math.pi * (310 * pitch - 140 * t) * t) * 0.25
            noise = rng.normal(0, 0.16, n) * np.exp(-t * 22.0)
            buf[idx0 : idx0 + n] += (tone + noise) * env
        elif kind in ("frost", "frenzy", "double"):
            notes = [659.25, 880.0, 1174.66, 1567.98]
            for ni, freq in enumerate(notes):
                s0 = idx0 + int(ni * 0.055 * SR)
                n = min(int(0.24 * SR), n_samples - s0)
                if n <= 0:
                    continue
                t = np.arange(n) / SR
                buf[s0 : s0 + n] += np.sin(2 * math.pi * freq * t) * np.exp(-t * 10.0) * 0.14

    peak = np.max(np.abs(buf))
    if peak > 0.85:
        buf = buf * (0.85 / peak)
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def render_mp4_with_audio(
    frames_iter,
    duration_sec: float,
    sfx_events: list[tuple[float, str, float]],
    out_mp4: str,
) -> None:
    tmp_video = out_mp4 + ".silent.mp4"
    tmp_sfx = out_mp4 + ".sfx.wav"

    cmd_vid = [
        FFMPEG_EXE,
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        tmp_video,
    ]
    proc = subprocess.Popen(
        cmd_vid,
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )
    assert proc.stdin is not None
    for rgb_img in frames_iter:
        proc.stdin.write(rgb_img.tobytes())
    proc.stdin.close()
    _, err = proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg video encode failed: {err.decode(errors='ignore')}")

    synth_sfx_track(duration_sec, sfx_events, tmp_sfx)

    cmd_mux = [
        FFMPEG_EXE,
        "-y",
        "-i",
        tmp_video,
        "-stream_loop",
        "-1",
        "-i",
        BGM_PATH,
        "-i",
        tmp_sfx,
        "-filter_complex",
        f"[1:a]volume=0.55,afade=t=out:st={max(0.5, duration_sec - 1.2):.2f}:d=1.2[bgm];[2:a]volume=1.1[sfx];[bgm][sfx]amix=inputs=2:duration=shortest:normalize=0[aout]",
        "-map",
        "0:v:0",
        "-map",
        "[aout]",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "-t",
        f"{duration_sec:.2f}",
        out_mp4,
    ]
    res = subprocess.run(cmd_mux, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg mux failed: {res.stderr}")

    for tmp in (tmp_video, tmp_sfx):
        if os.path.exists(tmp):
            os.remove(tmp)


def build_gameplay_mp4_and_screenshots() -> list[str]:
    duration = 16.0
    scene = SimScene("Arcade", 42, 60.0, None)
    waves = [
        SimWaveEvent(0.2, [
            ("watermelon", 260, 740, 120, -960, None),
            ("peach", 520, 760, 70, -1020, None),
            ("strawberry", 790, 750, -50, -940, None),
        ]),
        SimWaveEvent(2.4, [
            ("pineapple", 320, 750, 130, -1040, None),
            ("dragonfruit", 610, 740, 20, -980, None),
            ("mango", 890, 760, -110, -960, None),
            ("bomb", 1040, 740, -90, -880, None),
        ]),
        SimWaveEvent(4.8, [
            ("apple", 220, 750, 190, -980, None),
            ("golden", -60, 480, 420, -680, None),
            ("orange", 860, 760, -130, -950, None),
        ]),
        SimWaveEvent(7.4, [
            ("apple", -50, 460, 420, -650, "frost"),
            ("watermelon", 540, 760, 40, -1020, None),
            ("peach", 840, 750, -90, -970, None),
        ]),
        SimWaveEvent(10.0, [
            ("apple", 1330, 460, -420, -660, "frenzy"),
            ("strawberry", 360, 750, 110, -960, None),
            ("mango", 720, 750, -70, -980, None),
        ]),
        SimWaveEvent(11.6, [
            ("orange", -50, 450, 440, -640, None),
            ("peach", 1330, 470, -430, -640, None),
            ("apple", 480, 760, 90, -960, None),
            ("dragonfruit", 820, 760, -90, -960, None),
        ]),
        SimWaveEvent(13.2, [
            ("apple", -50, 470, 420, -650, "double"),
            ("pineapple", 560, 760, 40, -1020, None),
            ("watermelon", 900, 750, -110, -980, None),
        ]),
    ]
    slashes = [
        SimSlashEvent(0.95, 1.32, (190, 390), (960, 260)),
        SimSlashEvent(3.2, 3.55, (280, 220), (910, 360)),
        SimSlashEvent(5.55, 5.95, (240, 340), (940, 240)),
        SimSlashEvent(8.1, 8.5, (230, 320), (880, 230)),
        SimSlashEvent(10.8, 11.18, (960, 270), (310, 340)),
        SimSlashEvent(12.25, 12.65, (210, 290), (980, 260)),
        SimSlashEvent(14.0, 14.42, (240, 310), (950, 230)),
    ]

    capture_at_frames = {
        36: os.path.join(SHOT_DIR, "01_morning_garden_slice.png"),
        104: os.path.join(SHOT_DIR, "02_combo_gust_sunset.png"),
        175: os.path.join(SHOT_DIR, "03_twilight_golden_fruit.png"),
        254: os.path.join(SHOT_DIR, "04_arcade_power_frenzy.png"),
        378: os.path.join(SHOT_DIR, "05_moonlit_zen_sanctuary.png"),
    }
    captured_paths: list[str] = []

    total_frames = int(duration * FPS)
    def gen_frames():
        dt = 1.0 / FPS
        for fi in range(total_frames):
            t_now = fi * dt
            step_scene(scene, dt, t_now, waves, slashes)
            theme_idx = min(3, fi // 120)
            img = render_frame(scene, theme_idx, t_now, overlay_title=None, hud_enabled=True)
            if fi in capture_at_frames:
                out_p = capture_at_frames[fi]
                img.save(out_p, format="PNG", optimize=True)
                captured_paths.append(out_p)
            yield img

    out_mp4 = os.path.join(OUT_DIR, "fruit_breeze_gameplay_1280x720.mp4")
    render_mp4_with_audio(gen_frames(), duration, scene.sfx_events, out_mp4)
    return [out_mp4] + captured_paths


def build_trailer_mp4() -> str:
    duration = 18.0
    scene = SimScene("Classic", 0, None, 3)
    waves = [
        SimWaveEvent(0.25, [
            ("watermelon", 320, 740, 130, -980, None),
            ("peach", 740, 750, -90, -960, None),
        ]),
        SimWaveEvent(3.0, [
            ("pineapple", 240, 750, 160, -1040, None),
            ("dragonfruit", 560, 740, 40, -990, None),
            ("strawberry", 860, 760, -100, -960, None),
            ("bomb", 1070, 740, -120, -900, None),
        ]),
        SimWaveEvent(6.4, [
            ("golden", -50, 460, 430, -680, None),
            ("mango", 680, 750, -60, -980, None),
            ("orange", 960, 760, -120, -950, None),
        ]),
        SimWaveEvent(9.8, [
            ("apple", -50, 450, 430, -650, "frost"),
            ("watermelon", 590, 760, 30, -1020, None),
            ("apple", 1330, 460, -430, -660, "frenzy"),
        ]),
        SimWaveEvent(12.2, [
            ("peach", -50, 430, 460, -620, None),
            ("strawberry", 1330, 450, -450, -640, None),
            ("dragonfruit", 520, 750, 70, -980, None),
            ("apple", 810, 750, -80, -960, "double"),
        ]),
        SimWaveEvent(14.8, [
            ("watermelon", 260, 750, 80, -950, None),
            ("golden", 640, 750, 0, -980, None),
            ("pineapple", 1010, 750, -80, -950, None),
        ]),
    ]
    slashes = [
        SimSlashEvent(1.05, 1.45, (230, 350), (910, 230)),
        SimSlashEvent(3.8, 4.2, (190, 270), (930, 330)),
        SimSlashEvent(7.2, 7.6, (250, 340), (960, 230)),
        SimSlashEvent(10.6, 11.0, (220, 300), (960, 240)),
        SimSlashEvent(13.0, 13.4, (210, 270), (980, 290)),
    ]

    total_frames = int(duration * FPS)
    def gen_frames():
        dt = 1.0 / FPS
        for fi in range(total_frames):
            t_now = fi * dt
            step_scene(scene, dt, t_now, waves, slashes)
            if t_now < 6.0:
                theme_idx = 0
            elif t_now < 9.5:
                theme_idx = 1
            elif t_now < 13.5:
                theme_idx = 2
            else:
                theme_idx = 3

            banner = None
            if t_now < 2.6:
                banner = ("FRUIT BREEZE", "Watercolor Countryside Slice Arcade")
            elif 6.2 <= t_now <= 9.2:
                banner = ("4 SEASONAL GARDENS", "Evolve Every 200 Points")
            elif 10.2 <= t_now <= 13.4:
                banner = ("POWER FRUITS & BLADES", "Frost Freeze • Frenzy • 2X Sunburst")
            elif t_now >= 14.5:
                banner = ("PLAY FRUIT BREEZE", "Classic  •  Arcade 60s  •  Zen 90s")

            yield render_frame(scene, theme_idx, t_now, overlay_title=banner, hud_enabled=True)

    out_mp4 = os.path.join(OUT_DIR, "fruit_breeze_trailer_1280x720.mp4")
    render_mp4_with_audio(gen_frames(), duration, scene.sfx_events, out_mp4)
    return out_mp4


if __name__ == "__main__":
    p_cov = build_portrait_cover()
    print("Generated portrait cover:", p_cov)
    g_files = build_gameplay_mp4_and_screenshots()
    for gf in g_files:
        print("Generated gameplay/screenshot:", gf)
    tr = build_trailer_mp4()
    print("Generated trailer:", tr)
