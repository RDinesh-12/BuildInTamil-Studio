"""Build Ep.2 Short #2 (9:16 1080x1920): Game Camera Going Crazy?! (Euler Lerp vs Quaternion.Slerp).

Situation-First 2-Speaker Tanglish Short featuring Arjun (Gamer) & Karthik (Dev).
"""

from __future__ import annotations

import math
from PIL import Image, ImageDraw

from ep02_shorts_common import (
    AMBER,
    BORDER,
    CORAL,
    CYAN,
    EMERALD,
    H,
    TEXT_FG,
    TEXT_MUTED,
    VIOLET,
    W,
    Fonts,
    SceneSpec,
    Turn,
    apply_euler_yxz,
    clamp,
    draw_3d_floor_short,
    draw_3d_line_short,
    draw_ship_short,
    draw_short_chrome,
    lerp,
    proj3_short,
    q_from_euler_yxz,
    q_rot_vec,
    q_slerp,
    run_short_pipeline,
    s,
    smoothstep,
    srect,
)

SCENES: list[SceneSpec] = [
    SceneSpec(
        index=0,
        slug="01_camera_glitch",
        tab_label="1. GLITCH",
        hook_l1="GAME CAMERA",
        hook_l2="GOING CRAZY?!",
        hook_l2_col=CORAL,
        fallback_dur=10.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="panicking, dizzy Chennai Tamil gamer reacting to a crazy bug",
                tts_text="<groan> டேய்! Enemy-அ சும்மா right side பார்க்க camera திருப்பினேன் — எதுக்கு டா screen தலைகீழா 300 degree சுத்துது?!",
                screen_text="Dei! Enemy-a right side paaka camera thirupinen — edhukku da screen thalaikeezha 300° suthudhu?!",
            ),
            Turn(
                speaker="Karthik",
                style="knowing chuckle, experienced Chennai Tamil indie developer",
                tts_text="<chuckle> Classic beginner trap டா! 180 degree boundary தாண்டினா Euler Lerp சுத்தி வளைச்சு long way போகும்!",
                screen_text="Classic beginner trap da! 180° boundary thaandina Euler Lerp suthi valaichu long way pogum!",
            ),
        ],
    ),
    SceneSpec(
        index=1,
        slug="02_angle_wrap",
        tab_label="2. WHY",
        hook_l1="EULER LERP",
        hook_l2="-155° TO +155°!",
        hook_l2_col=AMBER,
        fallback_dur=11.5,
        turns=[
            Turn(
                speaker="Arjun",
                style="shocked Chennai gamer realizing how stupid the bug is",
                tts_text="ஏய்! பக்கத்துலதான இருக்கு! வெறும் fifty degree தானே — ஏன் சுத்தி போகுது?",
                screen_text="Yei! Pakkathulathaana irukku! Verum 50° thaane — yen suthi pogudhu?",
            ),
            Turn(
                speaker="Karthik",
                style="patient, crystal-clear Chennai Tamil explanation",
                tts_text="Euler-க்கு minus one fifty five-ல இருந்து plus one fifty five வரை number-அ step-by-step count பண்ணத்தான் தெரியும் — 310 degree wild loop!",
                screen_text="Euler-ku -155° lerndhu +155° vara number-a step-by-step count panna thaan theriyum — 310° wild loop!",
            ),
        ],
    ),
    SceneSpec(
        index=2,
        slug="03_slerp_fix",
        tab_label="3. SLERP",
        hook_l1="QUATERNION.SLERP",
        hook_l2="BUTTER SMOOTH!",
        hook_l2_col=EMERALD,
        fallback_dur=11.0,
        turns=[
            Turn(
                speaker="Arjun",
                style="relieved and hyped Chennai Tamil gamer smiling",
                tts_text="ஓ! அதான் Unity, Unreal எல்லாம் Quaternion Slerp use பண்ணுதா — butter smooth-ஆ short path எடுக்குது!",
                screen_text="Oh! Adhaan Unity, Unreal ellaam Quaternion.Slerp use pannudha — butter smooth shortest arc!",
            ),
            Turn(
                speaker="Karthik",
                style="confident, warm Chennai indie dev closing strong",
                tts_text="Yes-டா! Code-ல Quaternion, Inspector-ல Euler! Full secret Ep 2 video-ல clear-ஆ explain பண்ணிருக்கேன், click பண்ணி பாரு!",
                screen_text="Yes da! Code-la Quaternion, Inspector-la Euler! Full Ep.2 video pinned comment-la irukku, watch now!",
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

    cam_yaw = -0.45 + 0.08 * math.sin(t * 0.35)
    cam_pitch = 0.34
    draw_3d_floor_short(d, cam_yaw, cam_pitch)

    start_e = (-25.0, -155.0, 20.0)
    end_e = (-25.0, 155.0, -20.0)
    q_start = q_from_euler_yxz(*start_e)
    q_end = q_from_euler_yxz(*end_e)

    ghost_tip = q_rot_vec(q_end, (0.0, 0.0, 1.38))
    draw_3d_line_short(d, (0, 0, 0), ghost_tip, TEXT_MUTED, 3.0, cam_yaw, cam_pitch, arrow=True)

    is_slerp = scene.index == 2
    trail_pts = []
    for i in range(45):
        tu = i / 44.0
        if not is_slerp:
            tip3 = apply_euler_yxz(
                (0.0, 0.0, 1.38),
                lerp(start_e[0], end_e[0], tu),
                lerp(start_e[1], end_e[1], tu),
                lerp(start_e[2], end_e[2], tu),
            )
        else:
            tip3 = q_rot_vec(q_slerp(q_start, q_end, tu), (0.0, 0.0, 1.38))
        trail_pts.append(proj3_short(tip3, cam_yaw, cam_pitch))
    trail_col = EMERALD if is_slerp else CORAL
    for i in range(len(trail_pts) - 1):
        d.line(
            (s(trail_pts[i][0]), s(trail_pts[i][1]), s(trail_pts[i + 1][0]), s(trail_pts[i + 1][1])),
            fill=trail_col + (220,),
            width=s(5.0),
        )

    su = smoothstep(u)
    if scene.index == 0:
        cp = lerp(start_e[0], end_e[0], su)
        cy = lerp(start_e[1], end_e[1], su)
        cr = lerp(start_e[2], end_e[2], su)
        draw_ship_short(d, lambda v: apply_euler_yxz(v, cp, cy, cr), cam_yaw, cam_pitch, (248, 113, 113))
        badge_txt, badge_col = "CAMERA FLIP!", CORAL
        stat_l = ("YAW ANGLE", f"{int(round(cy))}°", CORAL)
        stat_r = ("PATH TAKEN", "310° LOOP", AMBER)

    elif scene.index == 1:
        cp = lerp(start_e[0], end_e[0], su)
        cy = lerp(start_e[1], end_e[1], su)
        cr = lerp(start_e[2], end_e[2], su)
        draw_ship_short(d, lambda v: apply_euler_yxz(v, cp, cy, cr), cam_yaw, cam_pitch, (251, 191, 36))

        # Show -155 to +155 wrap meter clearly inside stage bottom
        bx1, bx2, by = 140, 940, 1020
        d.rounded_rectangle(srect((bx1, by, bx2, by + 18)), radius=s(9), fill=(26, 36, 58), outline=BORDER, width=s(1.2))
        mx = lerp(bx1, bx2, su)
        if mx > bx1 + 6:
            d.rectangle(srect((bx1 + 4, by + 4, mx, by + 14)), fill=CORAL)
        d.ellipse(srect((mx - 12, by - 4, mx + 12, by + 22)), fill=AMBER, outline=TEXT_FG, width=s(2))
        d.text((s(bx1), s(by + 30)), "-155° START", font=fonts.get("monob", 18), fill=CYAN)
        d.text((s(488), s(by + 30)), "0° WRAP", font=fonts.get("monob", 18), fill=CORAL)
        d.text((s(806), s(by + 30)), "+155° END", font=fonts.get("monob", 18), fill=EMERALD)

        badge_txt, badge_col = "310° WRONG WAY", AMBER
        stat_l = ("TRUE GAP", "50° ONLY", EMERALD)
        stat_r = ("EULER PATH", "310° LOOP", CORAL)

    else:
        qc = q_slerp(q_start, q_end, su)
        draw_ship_short(d, lambda v: q_rot_vec(qc, v), cam_yaw, cam_pitch, (52, 211, 153))
        d.rounded_rectangle(srect((130, 1020, 950, 1084)), radius=s(10), fill=(16, 36, 40), outline=EMERALD, width=s(1.6))
        d.text((s(164), s(1038)), "Quaternion.Slerp(qA, qB, t)  ->  SHORTEST 50° ARC", font=fonts.get("monob", 23), fill=EMERALD)

        badge_txt, badge_col = "SLERP SMOOTH", EMERALD
        stat_l = ("BLEND t", f"{su:.2f}", CYAN)
        stat_r = ("SHORTEST ARC", "50°", EMERALD)

    draw_short_chrome(d, fonts, t, cur_t0, cur_t1, scene, SCENES, timelines, badge_txt, badge_col, stat_l, stat_r)
    return img.resize((W, H), Image.Resampling.BILINEAR)


if __name__ == "__main__":
    run_short_pipeline(
        scenes=SCENES,
        render_frame_fn=render_frame,
        preview_specs=[
            ("ep02_s2_1_glitch.png", 5.8),
            ("ep02_s2_2_wrap.png", 16.0),
            ("ep02_s2_3_slerp.png", 26.5),
        ],
        default_out="Ep02_Short02_SlerpCamera_Tanglish_1080x1920.mp4",
        default_clip_dir="ep02_short02_clips",
        srt_filename="Ep02_Short02_SlerpCamera_Captions.srt",
        description="Generate Episode 2 Short #2 (Euler Lerp vs Quaternion.Slerp) in Situation-First Tanglish.",
    )
