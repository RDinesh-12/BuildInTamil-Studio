"""Generate universal, human-free, high-CTR Episode 3 thumbnails (16:9, 9:16, 1:1) for GTA 6 PC Porting."""

from __future__ import annotations

import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC_BG = r"C:\Users\dines\.gemini\antigravity\brain\d0c7bd34-dcda-4769-8ee8-6023600aec39\ep03_gta6_pc_thumbnail_bg_1795928071537.jpg"
OUT_DIR = r"c:\Unity\BuildInTamil-Studio\BUILDINTAMIL STUDIO"

FONT_BLACK = r"C:\Windows\Fonts\seguibl.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_HAND = r"C:\Windows\Fonts\Inkfree.ttf"

CYAN = (34, 211, 238)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
CORAL = (248, 113, 113)
MAGENTA = (244, 114, 182)
WHITE = (248, 250, 252)
SLATE = (203, 213, 225)


def add_subtle_grain(img: Image.Image, strength: float = 3.8) -> Image.Image:
    arr = np.asarray(img, dtype=np.float32)
    rng = np.random.default_rng(303)
    noise = rng.normal(0.0, strength, size=(arr.shape[0], arr.shape[1], 1)).astype(np.float32)
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8), "RGB")


def draw_shadow_text(
    base: Image.Image,
    pos: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
    shadow_offset: tuple[int, int] = (0, 6),
    shadow_alpha: int = 215,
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
    fill_rgba: tuple[int, int, int, int] = (12, 20, 36, 232),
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
    d.rounded_rectangle((x1, y, x1 + bw, y + bh), radius=radius, fill=fill_rgba, outline=outline_color + (225,), width=2)
    d.text((x1 + pad_x - bbox[0], y + pad_y - bbox[1]), text, font=font, fill=text_color + (255,))


def draw_curved_arrow(
    base: Image.Image,
    pts: list[tuple[float, float]],
    color: tuple[int, int, int],
    width: int = 4,
) -> None:
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    for i in range(len(pts) - 1):
        sd.line((pts[i][0], pts[i][1] + 2, pts[i + 1][0], pts[i + 1][1] + 2), fill=(0, 0, 0, 185), width=width + 3)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=3))
    base.paste(shadow, (0, 0), shadow)

    d = ImageDraw.Draw(base, "RGBA")
    for i in range(len(pts) - 1):
        d.line((pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]), fill=color + (245,), width=width)
    p_prev, p_end = pts[-2], pts[-1]
    ang = math.atan2(p_end[1] - p_prev[1], p_end[0] - p_prev[0])
    head = 15
    a1 = (p_end[0] - math.cos(ang - 0.48) * head, p_end[1] - math.sin(ang - 0.48) * head)
    a2 = (p_end[0] - math.cos(ang + 0.48) * head, p_end[1] - math.sin(ang + 0.48) * head)
    d.line((a1[0], a1[1], p_end[0], p_end[1], a2[0], a2[1]), fill=color + (250,), width=width)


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
    fx = np.minimum(xx / (cw * 0.22), (cw - 1 - xx) / (cw * 0.08))
    fy = np.minimum(yy / (ch * 0.20), (ch - 1 - yy) / (ch * 0.20))
    alpha = np.clip(np.minimum(fx, fy), 0.0, 1.0)
    alpha = (alpha * alpha * (3.0 - 2.0 * alpha) * 255).astype(np.uint8)
    cropped.putalpha(Image.fromarray(alpha, "L"))
    canvas.paste(cropped, (dest_box[0], dest_box[1]), cropped)


def make_16x9(src: Image.Image) -> Image.Image:
    crop_w = min(src.width, int(round(src.height * 16 / 9)))
    dx = (src.width - crop_w) // 2
    img = src.crop((dx, 0, dx + crop_w, src.height)).resize((1280, 720), Image.Resampling.LANCZOS).convert("RGB")

    arr = np.zeros((720, 1280, 4), dtype=np.uint8)
    xs = np.linspace(0.0, 1.0, 1280)
    alpha_x = np.clip((0.46 - xs) / 0.34, 0.0, 1.0)
    alpha_x = (alpha_x * alpha_x * (3.0 - 2.0 * alpha_x) * 145).astype(np.uint8)
    arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3] = 6, 9, 16, alpha_x[None, :]
    img.paste(Image.fromarray(arr, "RGBA"), (0, 0), Image.fromarray(arr, "RGBA"))

    f_tag = ImageFont.truetype(FONT_BOLD, 20)
    f_h1 = ImageFont.truetype(FONT_BLACK, 70)
    f_h2 = ImageFont.truetype(FONT_BLACK, 84)
    f_h3 = ImageFont.truetype(FONT_BLACK, 40)
    f_hand = ImageFont.truetype(FONT_HAND, 28)

    draw_pill(img, None, 54, 58, "GAME ENGINE BREAKDOWN", f_tag, MAGENTA, MAGENTA, pad_x=18, pad_y=10, radius=8)

    draw_shadow_text(img, (52, 130), "WHY GTA 6 IS", f_h1, WHITE)
    draw_shadow_text(img, (52, 212), "NOT ON PC YET", f_h2, AMBER)
    draw_shadow_text(img, (56, 322), "HOW ROCKSTAR PORTS IT", f_h3, SLATE)

    draw_pill(img, None, 54, 408, "FAKE LINKS = VIRUS!", f_tag, WHITE, CORAL, pad_x=18, pad_y=11, radius=8)

    d = ImageDraw.Draw(img, "RGBA")
    d.text((56, 650), "BUILDINTAMIL STUDIO", font=ImageFont.truetype(FONT_BOLD, 17), fill=(148, 163, 184, 205))

    draw_shadow_text(img, (478, 502), "PS5 CHIP", f_hand, CYAN, shadow_offset=(0, 3))
    draw_curved_arrow(img, [(585, 504), (638, 456), (674, 412)], CYAN, width=3)

    draw_shadow_text(img, (815, 58), "DX12 + VRAM!", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_arrow(img, [(920, 102), (968, 136), (1012, 168)], EMERALD, width=3)

    return add_subtle_grain(img)


def make_9x16(src: Image.Image) -> Image.Image:
    bg_col = tuple(int(v) for v in np.median(np.asarray(src.crop((30, 30, 180, 180))), axis=(0, 1)))
    canvas = build_dark_canvas(1080, 1920, bg_col)
    x0 = int(src.width * 0.42)
    paste_feathered(canvas, src, (x0, 0, src.width, src.height), (20, 700, 1080, 1610))

    f_tag = ImageFont.truetype(FONT_BOLD, 26)
    f_h1 = ImageFont.truetype(FONT_BLACK, 92)
    f_h2 = ImageFont.truetype(FONT_BLACK, 106)
    f_h3 = ImageFont.truetype(FONT_BLACK, 48)
    f_hand = ImageFont.truetype(FONT_HAND, 36)

    draw_pill(canvas, 540, None, 185, "GAME ENGINE BREAKDOWN", f_tag, MAGENTA, MAGENTA, pad_x=24, pad_y=12, radius=10)
    draw_centered_shadow_text(canvas, 540, 272, "WHY GTA 6 IS", f_h1, WHITE)
    draw_centered_shadow_text(canvas, 540, 382, "NOT ON PC YET", f_h2, AMBER)
    draw_centered_shadow_text(canvas, 540, 514, "HOW ROCKSTAR PORTS IT", f_h3, SLATE)

    draw_shadow_text(canvas, (76, 860), "PS5 CHIP!", f_hand, CYAN, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(190, 916), (260, 985), (346, 1054)], CYAN, width=4)

    draw_shadow_text(canvas, (625, 725), "DX12 + VRAM!", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(768, 782), (822, 836), (866, 886)], EMERALD, width=4)

    draw_pill(canvas, 540, None, 1575, "FAKE LINKS = VIRUS!", f_tag, WHITE, CORAL, pad_x=26, pad_y=14, radius=10)
    draw_centered_shadow_text(canvas, 540, 1662, "BUILDINTAMIL STUDIO", ImageFont.truetype(FONT_BOLD, 22), (148, 163, 184))

    return add_subtle_grain(canvas)


def make_1x1(src: Image.Image) -> Image.Image:
    bg_col = tuple(int(v) for v in np.median(np.asarray(src.crop((30, 30, 180, 180))), axis=(0, 1)))
    canvas = build_dark_canvas(1080, 1080, bg_col)
    x0 = int(src.width * 0.42)
    paste_feathered(canvas, src, (x0, 0, src.width, src.height), (60, 310, 1080, 1060))

    f_tag = ImageFont.truetype(FONT_BOLD, 22)
    f_h1 = ImageFont.truetype(FONT_BLACK, 64)
    f_h3 = ImageFont.truetype(FONT_BLACK, 40)
    f_hand = ImageFont.truetype(FONT_HAND, 32)

    draw_pill(canvas, None, 62, 52, "GAME ENGINE BREAKDOWN", f_tag, MAGENTA, MAGENTA, pad_x=18, pad_y=10, radius=8)
    draw_shadow_text(canvas, (60, 120), "WHY GTA 6 IS NOT ON PC YET", f_h1, WHITE)
    draw_shadow_text(canvas, (62, 206), "HOW ROCKSTAR PORTS RAGE TO PC", f_h3, AMBER)

    draw_shadow_text(canvas, (68, 560), "PS5 CHIP", f_hand, CYAN, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(165, 608), (242, 650), (336, 686)], CYAN, width=3)

    draw_shadow_text(canvas, (650, 342), "DX12 + VRAM!", f_hand, EMERALD, shadow_offset=(0, 3))
    draw_curved_arrow(canvas, [(768, 388), (824, 434), (868, 480)], EMERALD, width=3)

    d = ImageDraw.Draw(canvas, "RGBA")
    d.text((62, 1014), "BUILDINTAMIL STUDIO  •  FAKE LINKS = VIRUS!", font=ImageFont.truetype(FONT_BOLD, 20), fill=SLATE)

    return add_subtle_grain(canvas)


def main() -> None:
    src = Image.open(SRC_BG).convert("RGB")
    outputs = [
        ("Ep03_GTA6_PC_Thumbnail_16x9.jpg", make_16x9(src)),
        ("Ep03_GTA6_PC_Thumbnail_9x16.jpg", make_9x16(src)),
        ("Ep03_GTA6_PC_Thumbnail_1x1.jpg", make_1x1(src)),
    ]
    for fname, im in outputs:
        out_path = os.path.join(OUT_DIR, fname)
        im.save(out_path, format="JPEG", quality=95, subsampling=0)
        kb = os.path.getsize(out_path) / 1024.0
        print(f"Saved {fname}: {im.size[0]}x{im.size[1]} ({kb:.1f} KB)")


if __name__ == "__main__":
    main()
