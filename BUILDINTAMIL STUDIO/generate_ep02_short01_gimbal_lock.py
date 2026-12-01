"""Build Ep.2 Short #1 (9:16 1080x1920): Space Jet Controls Froze at 90°?! (Gimbal Lock vs Quaternion).

Situation-First 2-Speaker Tanglish Short featuring Arjun (Gamer) & Karthik (Dev).
"""

from __future__ import annotations

import math
from PIL import Image, ImageDraw

from ep02_shorts_common import (
    AMBER,
    BLUE,
    CORAL,
    CYAN,
    EMERALD,
    H,
    TEXT_FG,
    VIOLET,
    W,
    Fonts,
    SceneSpec,
    Turn,
    apply_euler_yxz,
    clamp,
    draw_3d_floor_short,
    draw_3d_line_short,
    draw_3d_ring_short,
    draw_ship_short,
    draw_short_chrome,
    draw_skewered_ship_short,
    ease_in_out,
    lerp,
    norm3,
    q_from_axis_angle,
    ring_pts,
    rot_x,
    rot_y,
    run_short_pipeline,
    s,
    srect,
)

SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_jet_freeze",
        tab_label="1. BUG",
        hook_l1="JET CONTROLS",
        hook_l2="FROZE AT 90°?!",
        hook_l2_col=CORAL,
        fallback_dur=10.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="exasperated, funny young Chennai Tamil gamer groaning dramatically",
                tts_text="<groan> டேய் Karthik! Space shooter-ல jet-அ நேரா மேல ninety degree திருப்பினா, steering ஏன் டா இப்படி lock ஆகுது?!",
                screen_text="Dei Karthik! Space shooter-la jet-a nera mela 90° thirupina, steering yen da lock aaguthu?!",
            ),
            Turn(
                speaker="Karthik",
                style="amused, confident Chennai Tamil indie dev friend smiling casually",
                tts_text="<chuckle> நீ game-ல X Y Z Euler angles use பண்ற டா! அதான் 3D-ல famous Gimbal Lock!",
                screen_text="Nee game-la XYZ Euler angles use panra da! Adhaan 3D-la famous Gimbal Lock!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_nested_rings",
        tab_label="2. TRAP",
        hook_l1="3 NESTED RINGS",
        hook_l2="COLLIDED FLAT!",
        hook_l2_col=AMBER,
        fallback_dur=11.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="confused, curious Chennai gamer squinting at the 3D rings",
                tts_text="டேய் சும்மா number தான டா, இதுல எப்படி ஒரு steering direction காணாம போகும்?",
                screen_text="Dei summa number thaana da, idhula eppadi oru steering direction kaanama pogum?",
            ),
            Turn(
                speaker="Karthik",
                style="enthusiastic Tamil indie dev explaining visually step by step",
                tts_text="இங்க பாரு — Yaw, Pitch, Roll மூணும் parent-child rings மாதிரி! Pitch 90 ஆனதும் blue ring, green ring மேலயே flat-ஆ உக்காந்துடும்!",
                screen_text="Inga paaru — Yaw, Pitch, Roll moonum parent-child rings! Pitch 90 aanathum blue & green flat-aa overlap aagidum!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_skewer_fix",
        tab_label="3. FIX",
        hook_l1="1 SKEWER SPIN",
        hook_l2="QUATERNION FIX!",
        hook_l2_col=EMERALD,
        fallback_dur=11.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="amazed, excited Chennai Tamil gamer realizing the trick",
                tts_text="ஆஹா! அப்போ மூணு ring-அ தூக்கிப் போட்டுட்டு ஒரே ஒரு golden skewer போடணுமா டா?",
                screen_text="Aaha! Appo moonu ring-a thooki pottutu ore oru golden skewer podanuma da?",
            ),
            Turn(
                speaker="Karthik",
                style="triumphant, friendly Chennai indie dev wrapping up cleanly",
                tts_text="Correct-டா! அதான் Quaternion — x, y, z, w! Zero lock! Full visual guide Ep 2 video-ல இருக்கு, மறக்காம பாரு!",
                screen_text="Correct da! Adhaan Quaternion (x,y,z,w)! Zero lock! Full visual Ep.2 video pinned comment-la irukku, paaru!",
            ),
        ],
    ),
]


def render_frame(base: Image.Image, fonts: Fonts, t: float, timelines: list[tuple[float, float, SceneSpec]]) -> Image.Image:
    img = base.copy()
    d = ImageDraw.Draw(img, "RGBA")

    cur_t0, cur_t1, scene = timelines[-1]
    for t0, t1, sc in timelines:
        if t0 <= t < t1:
            cur_t0, cur_t1, scene = t0, t1, sc
            break
    dur = max(0.5, cur_t1 - cur_t0)
    lt = clamp(t - cur_t0, 0.0, dur)
    u = lt / dur

    cam_yaw = -0.45 + 0.12 * math.sin(t * 0.4)
    cam_pitch = 0.34
    draw_3d_floor_short(d, cam_yaw, cam_pitch)

    if scene.index == 0:
        if u < 0.42:
            p_deg = ease_in_out(u, 0.05, 0.38, -15.0, -90.0)
            y_deg, r_deg = 22.0, 0.0
        elif u < 0.72:
            p_deg = -90.0
            y_deg = ease_in_out(u, 0.42, 0.72, 22.0, 95.0)
            r_deg = 0.0
        else:
            p_deg = -90.0
            y_deg = 95.0
            r_deg = ease_in_out(u, 0.72, 0.96, 0.0, 80.0)

        locked = abs(abs(p_deg) - 90.0) <= 5.0
        draw_3d_ring_short(d, ring_pts(lambda a, r: rot_y((math.cos(a) * r, 0.0, math.sin(a) * r), math.radians(y_deg)), 1.38), EMERALD, 4.5, cam_yaw, cam_pitch)
        draw_3d_ring_short(d, ring_pts(lambda a, r: rot_y(rot_x((0.0, math.cos(a) * r, math.sin(a) * r), math.radians(p_deg)), math.radians(y_deg)), 1.18), CORAL, 4.2, cam_yaw, cam_pitch)
        draw_3d_ring_short(d, ring_pts(lambda a, r: apply_euler_yxz((math.cos(a) * r, math.sin(a) * r, 0.0), p_deg, y_deg, r_deg), 0.98), AMBER if locked else BLUE, 4.8 if locked else 3.6, cam_yaw, cam_pitch, dashed=locked)
        draw_ship_short(d, lambda v: apply_euler_yxz(v, p_deg, y_deg, r_deg), cam_yaw, cam_pitch, (248, 113, 113) if locked else (56, 189, 248))

        badge_txt = "GIMBAL LOCK!" if locked else "PITCHING UP"
        badge_col = CORAL if locked else CYAN
        stat_l = ("PITCH X", f"{int(round(-p_deg))}°", CORAL if locked else TEXT_FG)
        stat_r = ("FREE AXES", "2 LOCKED" if locked else "3 FREE", AMBER if locked else EMERALD)

    elif scene.index == 1:
        p_deg = -90.0 + 5.0 * math.sin(u * math.tau * 1.5)
        y_deg = lerp(25.0, 145.0, u)
        r_deg = lerp(0.0, 120.0, max(0.0, u - 0.35) / 0.65)
        draw_3d_ring_short(d, ring_pts(lambda a, r: rot_y((math.cos(a) * r, 0.0, math.sin(a) * r), math.radians(y_deg)), 1.44), EMERALD, 5.0, cam_yaw, cam_pitch)
        draw_3d_ring_short(d, ring_pts(lambda a, r: rot_y(rot_x((0.0, math.cos(a) * r, math.sin(a) * r), math.radians(p_deg)), math.radians(y_deg)), 1.22), CORAL, 4.5, cam_yaw, cam_pitch)
        draw_3d_ring_short(d, ring_pts(lambda a, r: apply_euler_yxz((math.cos(a) * r, math.sin(a) * r, 0.0), p_deg, y_deg, r_deg), 1.00), AMBER, 5.5, cam_yaw, cam_pitch, dashed=True)
        draw_3d_line_short(d, (0, -1.45, 0), (0, 1.45, 0), EMERALD, 4.0, cam_yaw, cam_pitch, arrow=True)
        z_ax = apply_euler_yxz((0, 0, 1.32), p_deg, y_deg, r_deg)
        draw_3d_line_short(d, (-z_ax[0], -z_ax[1], -z_ax[2]), z_ax, AMBER, 4.5, cam_yaw, cam_pitch, arrow=True)

        d.rounded_rectangle(srect((140, 1020, 940, 1084)), radius=s(10), fill=(36, 20, 32), outline=CORAL, width=s(1.6))
        d.text((s(176), s(1038)), "YAW & ROLL SPIN THE EXACT SAME AXIS (2D LOCK!)", font=fonts.get("bold", 23), fill=AMBER)

        badge_txt, badge_col = "RINGS COLLIDED", AMBER
        stat_l = ("RING OVERLAP", "100%", CORAL)
        stat_r = ("AXES LOST", "1 AXIS", AMBER)

    else:
        ax_yaw = ease_in_out(u, 0.25, 0.85, 0.55, -0.75)
        ax_pitch = ease_in_out(u, 0.25, 0.85, 0.45, 0.72)
        theta = (u * 540.0) % 360.0
        axis = norm3((math.sin(ax_yaw), math.sin(ax_pitch), math.cos(ax_yaw) * math.cos(ax_pitch)))
        q = q_from_axis_angle(axis, math.radians(theta))
        draw_skewered_ship_short(d, axis, q, (52, 211, 153), cam_yaw, cam_pitch)

        d.rounded_rectangle(srect((110, 1020, 970, 1086)), radius=s(10), fill=(16, 36, 40), outline=EMERALD, width=s(1.6))
        d.text((s(138), s(1038)), f"QUATERNION ({q[0]:+.2f}, {q[1]:+.2f}, {q[2]:+.2f}, {q[3]:+.2f})", font=fonts.get("monob", 25), fill=EMERALD)

        badge_txt, badge_col = "ZERO LOCK!", EMERALD
        stat_l = ("SPIN θ", f"{int(round(theta))}°", AMBER)
        stat_r = ("w = cos(θ/2)", f"{q[3]:+.2f}", VIOLET)

    draw_short_chrome(d, fonts, t, cur_t0, cur_t1, scene, SCENES, timelines, badge_txt, badge_col, stat_l, stat_r)
    return img.resize((W, H), Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_short_pipeline(
        scenes=SCENES,
        render_frame_fn=render_frame,
        preview_specs=[
            ("ep02_s1_1_lock.png", 5.8),
            ("ep02_s1_2_rings.png", 16.0),
            ("ep02_s1_3_skewer.png", 26.5),
        ],
        default_out="Ep02_Short01_GimbalLock_Tanglish_1080x1920.mp4",
        default_clip_dir="ep02_short01_clips",
        srt_filename="Ep02_Short01_GimbalLock_Captions.srt",
        description="Generate Episode 2 Short #1 (Gimbal Lock vs Quaternion) in Situation-First Tanglish.",
    )
