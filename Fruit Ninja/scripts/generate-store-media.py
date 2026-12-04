import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "public", "assets", "images")
OUT_DIR = os.path.join(ROOT, "playgama-release")
os.makedirs(OUT_DIR, exist_ok=True)

FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf"
FONT_SANS = r"C:\Windows\Fonts\segoeuib.ttf"


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def paste_sprite(
    base: Image.Image,
    filename: str,
    center: tuple[int, int],
    target_h: int,
    angle: float = 0.0,
    shadow: bool = True,
) -> None:
    sprite = Image.open(os.path.join(IMG_DIR, filename)).convert("RGBA")
    ratio = sprite.width / max(1, sprite.height)
    new_w = max(1, int(target_h * ratio))
    sprite = sprite.resize((new_w, target_h), Image.Resampling.LANCZOS)
    if angle != 0:
        sprite = sprite.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)

    x = center[0] - sprite.width // 2
    y = center[1] - sprite.height // 2

    if shadow:
        alpha = sprite.getchannel("A")
        sh = Image.new("RGBA", sprite.size, (45, 71, 50, 0))
        sh.putalpha(alpha.point(lambda a: int(a * 0.28)))
        sh = sh.filter(ImageFilter.GaussianBlur(8))
        base.alpha_composite(sh, (x + 6, y + 10))

    base.alpha_composite(sprite, (x, y))


def draw_breeze_slash(
    canvas: Image.Image,
    pts: list[tuple[float, float]],
    color: tuple[int, int, int],
    max_width: float,
) -> None:
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    n = len(pts) - 1
    for i in range(n):
        t = (i + 1) / max(1, n)
        w = max(2, int(max_width * math.sin(t * math.pi * 0.85)))
        a = int(215 * math.sin(t * math.pi * 0.9))
        draw.line([pts[i], pts[i + 1]], fill=(color[0], color[1], color[2], a), width=w)
        draw.line(
            [pts[i], pts[i + 1]],
            fill=(255, 252, 240, int(a * 0.9)),
            width=max(1, w // 3),
        )
    overlay = overlay.filter(ImageFilter.GaussianBlur(0.8))
    canvas.alpha_composite(overlay)


def build_cover() -> str:
    w, h = 1280, 720
    bg = Image.open(os.path.join(IMG_DIR, "garden_backdrop.png")).convert("RGBA")
    bg = bg.resize((w, h), Image.Resampling.LANCZOS)

    # Warm sunlit glaze for contrast
    wash = Image.new("RGBA", (w, h), (250, 245, 232, 42))
    bg.alpha_composite(wash)

    # Decorative fruits around title
    paste_sprite(bg, "fruit_watermelon.png", (215, 435), 290, angle=14)
    paste_sprite(bg, "fruit_pineapple.png", (1075, 240), 270, angle=-12)
    paste_sprite(bg, "fruit_dragonfruit.png", (1055, 515), 225, angle=18)
    paste_sprite(bg, "fruit_peach.png", (255, 195), 205, angle=-16)
    paste_sprite(bg, "fruit_strawberry.png", (425, 560), 155, angle=20)
    paste_sprite(bg, "fruit_golden.png", (865, 165), 185, angle=8)
    paste_sprite(bg, "ember_bomb.png", (855, 565), 175, angle=-14)

    # Sweeping breeze blade across the background behind badge
    slash_pts = [
        (110 + i * 29, 595 - i * 12 - math.sin(i * 0.17) * 58)
        for i in range(39)
    ]
    draw_breeze_slash(bg, slash_pts, (118, 199, 192), 28)

    # Center storybook cream badge with generous padding
    badge = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    bd = ImageDraw.Draw(badge)
    box = (255, 222, 1025, 498)
    bd.rounded_rectangle(
        (box[0] + 6, box[1] + 10, box[2] + 6, box[3] + 10),
        radius=44,
        fill=(45, 71, 50, 72),
    )
    bd.rounded_rectangle(
        box,
        radius=44,
        fill=(250, 245, 232, 245),
        outline=(201, 168, 124, 255),
        width=7,
    )
    bg.alpha_composite(badge)

    draw = ImageDraw.Draw(bg)
    f_pill = load_font(FONT_SANS, 21)
    f_title = load_font(FONT_SERIF, 76)
    f_sub = load_font(FONT_SANS, 25)

    # Subtitle pill
    pill_text = "WATERCOLOR SLICE ARCADE"
    draw.rounded_rectangle((465, 254, 815, 294), radius=20, fill=(239, 226, 200, 255), outline=(201, 168, 124, 255), width=2)
    draw.text((640, 274), pill_text, font=f_pill, fill=(140, 109, 70, 255), anchor="mm")

    # Title
    draw.text((640, 362), "FRUIT BREEZE", font=f_title, fill=(45, 71, 50, 255), anchor="mm")

    # Tagline
    draw.text(
        (640, 440),
        "Classic • Arcade 60s • Zen 90s • Unlockable Blades",
        font=f_sub,
        fill=(92, 115, 91, 255),
        anchor="mm",
    )

    out_path = os.path.join(OUT_DIR, "cover_1280x720.png")
    bg.convert("RGB").save(out_path, format="PNG", optimize=True)
    return out_path


def build_icon() -> str:
    size = 512
    bg = Image.open(os.path.join(IMG_DIR, "garden_backdrop.png")).convert("RGBA")
    # Center crop square
    min_dim = min(bg.width, bg.height)
    left = (bg.width - min_dim) // 2
    top = (bg.height - min_dim) // 2
    bg = bg.crop((left, top, left + min_dim, top + min_dim)).resize(
        (size, size), Image.Resampling.LANCZOS
    )

    paste_sprite(bg, "fruit_watermelon.png", (195, 295), 295, angle=14)
    paste_sprite(bg, "fruit_peach.png", (335, 190), 235, angle=-12)
    paste_sprite(bg, "fruit_strawberry.png", (345, 355), 165, angle=20)

    slash_pts = [
        (56 + i * 16, 412 - i * 12 - math.sin(i * 0.2) * 34)
        for i in range(26)
    ]
    draw_breeze_slash(bg, slash_pts, (118, 199, 192), 28)

    out_path = os.path.join(OUT_DIR, "icon_512x512.png")
    bg.convert("RGB").save(out_path, format="PNG", optimize=True)
    return out_path


if __name__ == "__main__":
    c = build_cover()
    i = build_icon()
    print("Generated cover:", c)
    print("Generated icon:", i)
