"""Composite universal 16:9, 9:16, and 1:1 thumbnails for Episode 4: Unity Spring Physics."""

from __future__ import annotations

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from studio_common import CYAN, EMERALD, MAGENTA, render_universal_thumbnails

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_BG = os.path.join(HERE, "spring_physics_thumbnail_bg.jpg")
ARTIFACT_BG = r"C:\Users\dines\.gemini\antigravity\brain\d0c7bd34-dcda-4769-8ee8-6023600aec39\spring_physics_thumbnail_bg_v2_1796110992365.jpg"

if __name__ == "__main__":
    bg_path = DEFAULT_BG if os.path.exists(DEFAULT_BG) else ARTIFACT_BG
    render_universal_thumbnails(
        bg_path=bg_path,
        out_dir=HERE,
        prefix="Ep04_SpringPhysics_Thumbnail",
        tag_top="BUILDINTAMIL • UNITY GAME MATH",
        hook_l1="WHY PRO GAMES",
        hook_l2="FEEL 'JUICY'!",
        hook_l2_col=EMERALD,
        hook_l3="F = -kx - cv Math",
        pill_text="10-LINE C# SCRIPT!",
        pill_col=CYAN,
        sub_line="Stop Using Flat Lerp! • Semi-Implicit Euler • Tamil / Tanglish",
        accent_col=MAGENTA,
    )
