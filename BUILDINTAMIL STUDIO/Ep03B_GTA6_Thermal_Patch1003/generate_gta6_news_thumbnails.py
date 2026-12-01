"""Composite universal 16:9, 9:16, and 1:1 thumbnails for GTA 6 Overheating + Patch 1.003."""

from __future__ import annotations

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from studio_common import AMBER, CORAL, CYAN, EMERALD, render_universal_thumbnails

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_BG = os.path.join(HERE, "console_overheat_thumbnail_bg.jpg")
ARTIFACT_BG = r"C:\Users\dines\.gemini\antigravity\brain\d0c7bd34-dcda-4769-8ee8-6023600aec39\console_overheat_thumbnail_bg_1796110961875.jpg"

if __name__ == "__main__":
    bg_path = DEFAULT_BG if os.path.exists(DEFAULT_BG) else ARTIFACT_BG
    render_universal_thumbnails(
        bg_path=bg_path,
        out_dir=HERE,
        prefix="Ep03B_GTA6_Thermal_Thumbnail",
        tag_top="BUILDINTAMIL • DEC 2026 BREAKING",
        hook_l1="GTA 6 MELTS",
        hook_l2="PS5 & XBOX?!",
        hook_l2_col=CORAL,
        hook_l3="+ 15yo PC Port Ban",
        pill_text="PATCH 1.003 + HEAT FIX!",
        pill_col=AMBER,
        sub_line="270W Liquid Metal Failure • Take-Two DMCA • Tamil/Tanglish",
        accent_col=CYAN,
    )
