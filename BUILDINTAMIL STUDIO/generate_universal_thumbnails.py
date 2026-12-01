"""Generate universal, human-free, high-CTR studio thumbnails (16:9, 9:16, 1:1) for general gamers."""

from __future__ import annotations

import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

SRC_BG = r"C:\Users\dines\.gemini\antigravity\brain\d0c7bd34-dcda-4769-8ee8-6023600aec39\stealth_turret_thumbnail_v2_1795778072853.jpg"
OUT_DIR = r"c:\Unity\BuildInTamil-Studio\BUILDINTAMIL STUDIO"

FONT_BLACK = r"C:\Windows\Fonts\seguibl.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_HAND = r"C:\Windows\Fonts\Inkfree.ttf"

CYAN = (34, 211, 238)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
CORAL = (248, 113, 113)
WHITE = (248, 250, 252)
SLATE = (203, 213, 225)


def add_subtle_grain(img: Image.Image, strength: float = 3.8) -> Image.Image:
    arr = np.asarray(img, dtype=np.float32)
    rng = np.random.default_rng(77)
    noise = rng.normal(0.0, strength, size=(arr.shape[0], arr.shape[1], 1)).astype(np.float32)
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8), "RGB")


def draw_shadow_text(
    base: Image.Image,
    pos: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
    shadow_offset: tuple[int, int] = (0, 6),
    shadow_alpha: int = 200,
) -> None:
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    x, y = pos
    ld.text((x + shadow_offset[0], y + shadow_offset[1]), text, font=font, fill=(3, 5, 10, shadow_alpha))
    layer = layer.filter(ImageFilter.GaussianBlur(radius=6))
    base.paste(layer, (0, 0), layer)

    d = ImageDraw.Draw(base, "RGBA")
    d.text((x, y), text, font=font, fill=fill + (255,))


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


def draw_pill(
    img: Image.Image,
    center_x: float | None,
    left_x: float | None,
    y: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    text_color: tuple[int, int, int],
    outline_color: tuple[int, int, int],
    fill_rgba: tuple[int, int, int, int] = (12, 20, 36, 225),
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
    d.rounded_rectangle((x1, y, x1 + bw, y + bh), radius=radius, fill=fill_rgba, outline=outline_color + (215,), width=2)
    d.text((x1 + pad_x - bbox[0], y + pad_y - bbox[1]), text, font=font, fill=text_color + (255,))


def draw_curved_arrow(
    base: Image.Image,
    pts: list[tuple[float, float]],
    color: tuple[int, int, int],
    width: int = 4,
) -> None:
    # Draw soft shadow under chalk arrow so it pops on bright/dark floors
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    for i in range(len(pts) - 1):
        sd.line((pts[i][0], pts[i][1] + 2, pts[i + 1][0], pts[i + 1][1] + 2), fill=(0, 0, 0, 175), width=width + 3)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=3))
    base.paste(shadow, (0, 0), shadow)

    d = ImageDraw.Draw(base, "RGBA")
    for i in range(len(pts) - 1):
        d.line((pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]), fill=color + (240,), width=width)
    p_prev, p_end = pts[-2], pts[-1]
    ang = math.atan2(p_end[1] - p_prev[1], p_end[0] - p_prev[0])
    head = 15
    a1 = (p_end[0] - math.cos(ang - 0.48) * head, p_end[1] - math.sin(ang - 0.48) * head)
    a2 = (p_end[0] - math.cos(ang + 0.48) * head, p_end[1] - math.sin(ang + 0.48) * head)
    d.line((a1[0], a1[1], p_end[0], p_end[1], a2[0], a2[1]), fill=color + (245,), width=width)


def build_dark_canvas(w: int, h: int, bg_rgb: tuple[int, int, int]) -> Image.Image:
    img = Image.new("RGB", (w, h), bg_rgb)
    d = ImageDraw.Draw(img, "RGBA")
    step = 56
    for gx in range(0, w, step):
        d.line((gx, 0, gx, h), fill=(255, 255, 255, 10), width=1)
    for gy in range(0, h, step):
        d.line((0, gy, w, gy), fill=(255, 255, 255, 10), width=1)
    vig = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    vd.rectangle((0, 0, w, h), outline=(3, 5, 10, 150), width=46)
    vig = vig.filter(ImageFilter.GaussianBlur(radius=34))
    img.paste(vig, (0, 0), vig)
    return img


def paste_feathered(canvas: Image.Image, src: Image.Image, crop_box: tuple[int, int, int, int], dest_box: tuple[int, int, int, int]) -> None:
    cropped = src.crop(crop_box).resize((dest_box[2] - dest_box[0], dest_box[3] - dest_box[1]), Image.Resampling.LANCZOS).convert("RGBA")
    cw, ch = cropped.size
    yy, xx = np.mgrid[0:ch, 0:cw]
    fx = np.minimum(xx / (cw * 0.20), (cw - 1 - xx) / (cw * 0.08))
    fy = np.minimum(yy / (ch * 0.22), (ch - 1 - yy) / (ch * 0.22))
    alpha = np.clip(np.minimum(fx, fy), 0.0, 1.0)
    alpha = (alpha * alpha * (3.0 - 2.0 * alpha) * 255).astype(np.uint8)
    cropped.putalpha(Image.fromarray(alpha, "L"))
    canvas.paste(cropped, (dest_box[0], dest_box[1]), cropped)


def make_16x9(src: Image.Image) -> Image.Image:
    """1280x720 YouTube Main Thumbnail — Zero humans, zero math jargon."""
    crop_w = int(round(src.height * 16 / 9))
    dx = (src.width - crop_w) // 2
    img = src.crop((dx, 0, dx + crop_w, src.height)).resize((1280, 720), Image.Resampling.LANCZOS).convert("RGB")

    # Gentle left dark scrim so left headline pops at tiny phone feed sizes
    arr = np.zeros((720, 1280, 4), dtype=np.uint8)
    xs = np.linspace(0.0, 1.0, 1280)
    alpha_x = np.clip((0.48 - xs) / 0.36, 0.0, 1.0)
    alpha_x = (alpha_x * alpha_x * (3.0 - 2.0 * alpha_x) * 140).astype(np.uint8)
    arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3] = 6, 9, 16, alpha_x[None, :]
    scrim = Image.fromarray(arr, "RGBA")
    img.paste(scrim, (0, 0), scrim)

    f_tag = ImageFont.truetype(FONT_BOLD, 20)
    f_h1 = ImageFont.truetype(FONT_BLACK, 74)
    f_h2 = ImageFont.truetype(FONT_BLACK, 92)
    f_h3 = ImageFont.truetype(FONT_BLACK, 46)
    f_hand = ImageFont.truetype(FONT_HAND, 30)

    draw_pill(img, None, 54, 58, "GAME DEV SECRET", f_tag, CYAN, CYAN, pad_x=18, pad_y=10, radius=8)

    draw_shadow_text(img, (52, 132), "HOW ENEMIES", f_h1, WHITE)
    draw_shadow_text(img, (52, 218), "SEE YOU", f_h2, AMBER)
    draw_shadow_text(img, (56, 330), "IN 90% OF GAMES", f_h3, SLATE)

    draw_pill(img, None, 54, 418, "1 HIDDEN LINE OF CODE", f_tag, WHITE, EMERALD, pad_x=18, pad_y=11, radius=8)

    d = ImageDraw.Draw(img, "RGBA")
    d.text((56, 650), "BUILDINTAMIL STUDIO", font=ImageFont.truetype(FONT_BOLD, 17), fill=(148, 163, 184, 200))

    # Universal non-nerdy callouts pointing directly to the Neon Cube, Blind Spot Arc, and Laser Cone
    draw_shadow_text(img, (932, 92), "SAFE!", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_arrow(img, [(984, 134), (1008, 168), (1022, 202)], EMERALD, width=3)

    draw_shadow_text(img, (635, 86), "BLIND SPOT", f_hand, AMBER, shadow_offset=(0, 3))
    draw_curved_arrow(img, [(702, 130), (696, 166), (680, 202)], AMBER, width=3)

    draw_shadow_text(img, (868, 558), "SPOTTED!", f_hand, CORAL, shadow_offset=(0, 3))
    draw_curved_arrow(img, [(942, 550), (966, 518), (994, 488)], CORAL, width=3)

    return add_subtle_grain(img)


def make_9x16(src: Image.Image) -> Image.Image:
    """1080x1920 vertical Shorts / Reels Cover."""
    bg_col = tuple(int(v) for v in np.median(np.asarray(src.crop((40, 40, 220, 220))), axis=(0, 1)))
    canvas = build_dark_canvas(1080, 1920, bg_col)
    paste_feathered(canvas, src, (460, 0, 1376, 768), (20, 720, 1080, 1605))

    f_tag = ImageFont.truetype(FONT_BOLD, 26)
    f_h1 = ImageFont.truetype(FONT_BLACK, 102)
    f_h2 = ImageFont.truetype(FONT_BLACK, 120)
    f_h3 = ImageFont.truetype(FONT_BLACK, 54)
    f_hand = ImageFont.truetype(FONT_HAND, 38)

    draw_pill(canvas, 540, None, 195, "GAME DEV SECRET", f_tag, CYAN, CYAN, pad_x=24, pad_y=12, radius=10)
    draw_centered_shadow_text(canvas, 540, 282, "HOW ENEMIES", f_h1, WHITE)
    draw_centered_shadow_text(canvas, 540, 396, "SEE YOU", f_h2, AMBER)
    draw_centered_shadow_text(canvas, 540, 536, "IN 90% OF GAMES", f_h3, SLATE)

    draw_shadow_text(canvas, (715, 825), "SAFE!", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(768, 876), (788, 926), (798, 982)], EMERALD, width=4)

    draw_shadow_text(canvas, (150, 835), "BLIND SPOT", f_hand, AMBER, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(258, 890), (295, 932), (332, 970)], AMBER, width=4)

    draw_shadow_text(canvas, (350, 1365), "SPOTTED!", f_hand, CORAL, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(468, 1360), (528, 1310), (595, 1265)], CORAL, width=4)

    draw_pill(canvas, 540, None, 1555, "1 HIDDEN LINE OF CODE", f_tag, WHITE, EMERALD, pad_x=26, pad_y=14, radius=10)
    draw_centered_shadow_text(canvas, 540, 1642, "BUILDINTAMIL STUDIO", ImageFont.truetype(FONT_BOLD, 22), (148, 163, 184))

    return add_subtle_grain(canvas)


def make_1x1(src: Image.Image) -> Image.Image:
    """1080x1080 square Facebook / Community Cover."""
    bg_col = tuple(int(v) for v in np.median(np.asarray(src.crop((40, 40, 220, 220))), axis=(0, 1)))
    canvas = build_dark_canvas(1080, 1080, bg_col)
    paste_feathered(canvas, src, (460, 0, 1376, 768), (40, 315, 1080, 1065))

    f_tag = ImageFont.truetype(FONT_BOLD, 22)
    f_h1 = ImageFont.truetype(FONT_BLACK, 82)
    f_h3 = ImageFont.truetype(FONT_BLACK, 42)
    f_hand = ImageFont.truetype(FONT_HAND, 34)

    draw_pill(canvas, None, 62, 52, "GAME DEV SECRET", f_tag, CYAN, CYAN, pad_x=18, pad_y=10, radius=8)
    draw_shadow_text(canvas, (60, 114), "HOW ENEMIES SEE YOU", f_h1, WHITE)
    draw_shadow_text(canvas, (62, 212), "THE TRICK BEHIND 90% OF GAMES", f_h3, AMBER)

    draw_shadow_text(canvas, (718, 412), "SAFE!", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(770, 456), (788, 502), (802, 546)], EMERALD, width=3)

    draw_shadow_text(canvas, (150, 420), "BLIND SPOT", f_hand, AMBER, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(255, 468), (292, 505), (328, 538)], AMBER, width=3)

    draw_shadow_text(canvas, (358, 868), "SPOTTED!", f_hand, CORAL, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(468, 862), (528, 816), (594, 774)], CORAL, width=3)

    d = ImageDraw.Draw(canvas, "RGBA")
    d.text((62, 1014), "BUILDINTAMIL STUDIO  •  1 HIDDEN LINE OF CODE", font=ImageFont.truetype(FONT_BOLD, 20), fill=SLATE)

    return add_subtle_grain(canvas)


def main() -> None:
    src = Image.open(SRC_BG).convert("RGB")
    outputs = [
        ("Ep01_Universal_Thumbnail_16x9.jpg", make_16x9(src)),
        ("Ep01_Universal_Thumbnail_9x16.jpg", make_9x16(src)),
        ("Ep01_Universal_Thumbnail_1x1.jpg", make_1x1(src)),
    ]
    for fname, im in outputs:
        out_path = os.path.join(OUT_DIR, fname)
        im.save(out_path, format="JPEG", quality=95, subsampling=0)
        kb = os.path.getsize(out_path) / 1024.0
        print(f"Saved {fname}: {im.size[0]}x{im.size[1]} ({kb:.1f} KB)")


if __name__ == "__main__":
    main()
