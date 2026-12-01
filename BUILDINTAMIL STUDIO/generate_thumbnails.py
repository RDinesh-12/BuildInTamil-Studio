"""Compose human-crafted studio YouTube/Social thumbnails in 16:9, 9:16, and 1:1 aspect ratios."""

from __future__ import annotations

import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

SRC_BG = r"C:\Users\dines\.gemini\antigravity\brain\d0c7bd34-dcda-4769-8ee8-6023600aec39\stealth_vision_cone_thumbnail_bg_v2_1795760756130.jpg"
OUT_DIR = r"c:\Unity\BuildInTamil-Studio\BUILDINTAMIL STUDIO"

FONT_BLACK = r"C:\Windows\Fonts\seguibl.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_MONO = r"C:\Windows\Fonts\consolab.ttf"
FONT_HAND = r"C:\Windows\Fonts\Inkfree.ttf"

CYAN = (34, 211, 238)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
CORAL = (248, 113, 113)
WHITE = (248, 250, 252)
SLATE = (203, 213, 225)
DARK_BG = (10, 15, 25)


def add_subtle_grain(img: Image.Image, strength: float = 4.5) -> Image.Image:
    """Apply subtle film grain so text, chalk notes, and illustration feel unified."""
    arr = np.asarray(img, dtype=np.float32)
    rng = np.random.default_rng(42)
    noise = rng.normal(0.0, strength, size=(arr.shape[0], arr.shape[1], 1)).astype(np.float32)
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGB")


def draw_shadow_text(
    base: Image.Image,
    pos: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
    shadow_offset: tuple[int, int] = (0, 6),
    shadow_alpha: int = 190,
) -> None:
    """Draw crisp text with a soft human-Photoshop drop shadow."""
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    x, y = pos
    ld.text((x + shadow_offset[0], y + shadow_offset[1]), text, font=font, fill=(4, 7, 14, shadow_alpha))
    layer = layer.filter(ImageFilter.GaussianBlur(radius=6))
    base.paste(layer, (0, 0), layer)

    d = ImageDraw.Draw(base, "RGBA")
    d.text((x, y), text, font=font, fill=fill + (255,))


def draw_curved_chalk_arrow(
    base: Image.Image,
    pts: list[tuple[float, float]],
    color: tuple[int, int, int],
    width: int = 4,
) -> None:
    """Draw a hand-drawn style curved chalk pointer arrow."""
    d = ImageDraw.Draw(base, "RGBA")
    for i in range(len(pts) - 1):
        d.line((pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]), fill=color + (225,), width=width)
    p_prev, p_end = pts[-2], pts[-1]
    ang = math.atan2(p_end[1] - p_prev[1], p_end[0] - p_prev[0])
    head = 15
    a1 = (p_end[0] - math.cos(ang - 0.50) * head, p_end[1] - math.sin(ang - 0.50) * head)
    a2 = (p_end[0] - math.cos(ang + 0.50) * head, p_end[1] - math.sin(ang + 0.50) * head)
    d.line((a1[0], a1[1], p_end[0], p_end[1], a2[0], a2[1]), fill=color + (235,), width=width)


def draw_centered_pill(
    img: Image.Image,
    center_x: float | None,
    left_x: float | None,
    y: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    text_color: tuple[int, int, int],
    outline_color: tuple[int, int, int],
    fill_rgba: tuple[int, int, int, int] = (14, 24, 44, 230),
    pad_x: float = 18.0,
    pad_y: float = 10.0,
    radius: int = 8,
) -> None:
    d = ImageDraw.Draw(img, "RGBA")
    bbox = d.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    bw = tw + pad_x * 2
    bh = th + pad_y * 2
    x1 = (center_x - bw / 2) if center_x is not None else float(left_x or 0)
    y1 = y
    d.rounded_rectangle((x1, y1, x1 + bw, y1 + bh), radius=radius, fill=fill_rgba, outline=outline_color + (210,), width=2)
    d.text((x1 + pad_x - bbox[0], y1 + pad_y - bbox[1]), text, font=font, fill=text_color + (255,))


def draw_centered_shadow_text(
    base: Image.Image,
    center_x: float,
    y: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
) -> None:
    d = ImageDraw.Draw(base, "RGBA")
    bbox = d.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw_shadow_text(base, (center_x - tw / 2 - bbox[0], y), text, font, fill)


def build_grid_canvas(w: int, h: int, bg_rgb: tuple[int, int, int] = DARK_BG) -> Image.Image:
    """Create a deep matte blueprint grid canvas matching the illustration aesthetic."""
    img = Image.new("RGB", (w, h), bg_rgb)
    d = ImageDraw.Draw(img, "RGBA")
    step = 48
    for gx in range(0, w, step):
        d.line((gx, 0, gx, h), fill=(30, 44, 68, 95), width=1)
    for gy in range(0, h, step):
        d.line((0, gy, w, gy), fill=(30, 44, 68, 95), width=1)
    vig = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.rectangle((0, 0, w, h), outline=(3, 5, 10, 140), width=42)
    vig = vig.filter(ImageFilter.GaussianBlur(radius=32))
    img.paste(vig, (0, 0), vig)
    return img


def paste_feathered_diagram(canvas: Image.Image, src: Image.Image, crop_box: tuple[int, int, int, int], dest_box: tuple[int, int, int, int]) -> None:
    """Crop the stealth illustration and feather its outer edges smoothly onto a custom aspect canvas."""
    cropped = src.crop(crop_box).resize((dest_box[2] - dest_box[0], dest_box[3] - dest_box[1]), Image.Resampling.LANCZOS).convert("RGBA")
    cw, ch = cropped.size
    yy, xx = np.mgrid[0:ch, 0:cw]
    fx = np.minimum(xx / (cw * 0.24), (cw - 1 - xx) / (cw * 0.14))
    fy = np.minimum(yy / (ch * 0.22), (ch - 1 - yy) / (ch * 0.22))
    alpha = np.clip(np.minimum(fx, fy), 0.0, 1.0)
    alpha = (alpha * alpha * (3.0 - 2.0 * alpha) * 255).astype(np.uint8)
    cropped.putalpha(Image.fromarray(alpha, "L"))
    canvas.paste(cropped, (dest_box[0], dest_box[1]), cropped)


def make_16x9(src: Image.Image) -> Image.Image:
    """1280x720 exact YouTube 16:9 Hero Thumbnail."""
    crop_w = int(round(src.height * 16 / 9))
    dx = (src.width - crop_w) // 2
    img = src.crop((dx, 0, dx + crop_w, src.height)).resize((1280, 720), Image.Resampling.LANCZOS).convert("RGB")

    arr = np.zeros((720, 1280, 4), dtype=np.uint8)
    xs = np.linspace(0.0, 1.0, 1280)
    alpha_x = np.clip((0.50 - xs) / 0.38, 0.0, 1.0)
    alpha_x = (alpha_x * alpha_x * (3.0 - 2.0 * alpha_x) * 165).astype(np.uint8)
    arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3] = 7, 10, 18, alpha_x[None, :]
    img.paste(Image.fromarray(arr, "RGBA"), (0, 0), Image.fromarray(arr, "RGBA"))

    f_tag = ImageFont.truetype(FONT_BOLD, 20)
    f_h1 = ImageFont.truetype(FONT_BLACK, 92)
    f_h2 = ImageFont.truetype(FONT_BLACK, 92)
    f_h3 = ImageFont.truetype(FONT_BLACK, 48)
    f_eq = ImageFont.truetype(FONT_MONO, 27)
    f_hand = ImageFont.truetype(FONT_HAND, 30)

    draw_centered_pill(img, None, 54, 54, "DOT PRODUCT", f_tag, CYAN, CYAN, pad_x=18, pad_y=10, radius=8)

    draw_shadow_text(img, (52, 118), "1 MATH", f_h1, WHITE)
    draw_shadow_text(img, (52, 214), "TRICK", f_h2, AMBER)
    draw_shadow_text(img, (56, 326), "IN 90% OF GAMES", f_h3, SLATE)

    draw_centered_pill(img, None, 54, 418, "a · b = ax·bx + ay·by", f_eq, WHITE, (56, 189, 248), pad_x=22, pad_y=14, radius=10)

    d = ImageDraw.Draw(img, "RGBA")
    d.text((56, 650), "BUILDINTAMIL STUDIO", font=ImageFont.truetype(FONT_BOLD, 17), fill=(148, 163, 184, 200))

    draw_shadow_text(img, (552, 206), "SAFE!  dot < 0", f_hand, EMERALD, shadow_offset=(0, 3), shadow_alpha=170)
    draw_curved_chalk_arrow(img, [(634, 250), (636, 278), (646, 302)], EMERALD, width=3)

    draw_shadow_text(img, (1035, 198), "SPOTTED", f_hand, CORAL, shadow_offset=(0, 3), shadow_alpha=170)
    draw_curved_chalk_arrow(img, [(1092, 242), (1088, 270), (1076, 294)], CORAL, width=3)

    return add_subtle_grain(img, strength=4.0)


def make_9x16(src: Image.Image) -> Image.Image:
    """1080x1920 vertical 9:16 cover for YouTube Shorts & Facebook Reels."""
    # Sample exact background color from source margin so diagram blends seamlessly
    bg_sample = tuple(int(v) for v in np.median(np.asarray(src.crop((80, 80, 260, 260))), axis=(0, 1)))
    canvas = build_grid_canvas(1080, 1920, bg_rgb=bg_sample)
    paste_feathered_diagram(canvas, src, (500, 40, 1376, 728), (40, 740, 1060, 1500))

    f_tag = ImageFont.truetype(FONT_BOLD, 26)
    f_h1 = ImageFont.truetype(FONT_BLACK, 118)
    f_h2 = ImageFont.truetype(FONT_BLACK, 118)
    f_h3 = ImageFont.truetype(FONT_BLACK, 56)
    f_eq = ImageFont.truetype(FONT_MONO, 34)
    f_hand = ImageFont.truetype(FONT_HAND, 38)
    f_brand = ImageFont.truetype(FONT_BOLD, 22)

    draw_centered_pill(canvas, 540, None, 185, "DOT PRODUCT", f_tag, CYAN, CYAN, pad_x=24, pad_y=12, radius=10)

    draw_centered_shadow_text(canvas, 540, 272, "1 MATH", f_h1, WHITE)
    draw_centered_shadow_text(canvas, 540, 398, "TRICK", f_h2, AMBER)
    draw_centered_shadow_text(canvas, 540, 542, "IN 90% OF GAMES", f_h3, SLATE)

    draw_shadow_text(canvas, (105, 860), "SAFE!  dot < 0", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_chalk_arrow(canvas, [(225, 920), (242, 972), (266, 1022)], EMERALD, width=4)

    draw_shadow_text(canvas, (760, 860), "SPOTTED", f_hand, CORAL, shadow_offset=(0, 3))
    draw_curved_chalk_arrow(canvas, [(838, 916), (832, 965), (818, 1015)], CORAL, width=4)

    draw_centered_pill(canvas, 540, None, 1530, "a · b = ax·bx + ay·by", f_eq, WHITE, CYAN, pad_x=34, pad_y=18, radius=12)
    draw_centered_shadow_text(canvas, 540, 1632, "BUILDINTAMIL STUDIO", f_brand, (148, 163, 184))

    return add_subtle_grain(canvas, strength=4.0)


def make_1x1(src: Image.Image) -> Image.Image:
    """1080x1080 square 1:1 cover for Facebook Page posts & community tabs."""
    bg_sample = tuple(int(v) for v in np.median(np.asarray(src.crop((80, 80, 260, 260))), axis=(0, 1)))
    canvas = build_grid_canvas(1080, 1080, bg_rgb=bg_sample)
    paste_feathered_diagram(canvas, src, (500, 40, 1376, 728), (50, 345, 1050, 1045))

    f_tag = ImageFont.truetype(FONT_BOLD, 22)
    f_h1 = ImageFont.truetype(FONT_BLACK, 82)
    f_h3 = ImageFont.truetype(FONT_BLACK, 42)
    f_hand = ImageFont.truetype(FONT_HAND, 32)

    draw_centered_pill(canvas, None, 64, 48, "DOT PRODUCT", f_tag, CYAN, CYAN, pad_x=18, pad_y=10, radius=8)

    draw_shadow_text(canvas, (62, 110), "1 MATH TRICK", f_h1, WHITE)
    draw_shadow_text(canvas, (64, 206), "POWERING 90% OF GAMES", f_h3, AMBER)

    draw_shadow_text(canvas, (118, 442), "SAFE!  dot < 0", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_chalk_arrow(canvas, [(228, 492), (244, 542), (268, 588)], EMERALD, width=3)

    draw_shadow_text(canvas, (765, 442), "SPOTTED", f_hand, CORAL, shadow_offset=(0, 3))
    draw_curved_chalk_arrow(canvas, [(838, 492), (832, 540), (818, 582)], CORAL, width=3)

    d = ImageDraw.Draw(canvas, "RGBA")
    d.text((64, 1012), "BUILDINTAMIL STUDIO  •  a · b = ax·bx + ay·by", font=ImageFont.truetype(FONT_MONO, 21), fill=SLATE)

    return add_subtle_grain(canvas, strength=4.0)


def main() -> None:
    src = Image.open(SRC_BG).convert("RGB")
    outputs = [
        ("Ep01_DotProduct_Thumbnail_16x9.jpg", make_16x9(src)),
        ("Ep01_DotProduct_Thumbnail_9x16.jpg", make_9x16(src)),
        ("Ep01_DotProduct_Thumbnail_1x1.jpg", make_1x1(src)),
    ]
    for fname, im in outputs:
        out_path = os.path.join(OUT_DIR, fname)
        im.save(out_path, format="JPEG", quality=95, subsampling=0)
        size_kb = os.path.getsize(out_path) / 1024.0
        print(f"Saved {fname}: {im.size[0]}x{im.size[1]} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
