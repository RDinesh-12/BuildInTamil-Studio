r"""Build & render polished Ep.03B Blender 5.2 3D Stickman + Sketch Film (zero jitter, zero overlaps).

Usage from PowerShell / Command Prompt:
  # 1. Build .blend & render 8 keyshots (1 per cue) for instant inspection (~18s):
  & "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python blender_ep03b_sketch_studio.py -- --save-blend Ep03B_SketchStudio.blend --preview-keyshots keyshots

  # 2. Render full 240s 1080p MP4 cleanly:
  & "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python blender_ep03b_sketch_studio.py -- --render-video Ep03B_BlenderSketch_1080p.mp4 --fps 12
"""

from __future__ import annotations

import argparse
import glob
import math
import os
import shutil
import subprocess
import sys

import bpy

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from blender_stick_rig import build_rigged_stickman, make_toon_mat, srgb_to_lin


def link_to_col(obj: bpy.types.Object, col: bpy.types.Collection) -> bpy.types.Object:
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def make_blueprint_floor_mat() -> bpy.types.Material:
    m = bpy.data.materials.new("BlueprintGridFloor")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.85

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.0
    brick.squash = 1.0
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Mortar Size"].default_value = 0.024
    brick.inputs["Mortar Smooth"].default_value = 0.0
    brick.inputs["Brick Width"].default_value = 1.0
    brick.inputs["Row Height"].default_value = 1.0
    brick.inputs["Color1"].default_value = (*srgb_to_lin((0.06, 0.09, 0.15)), 1.0)
    brick.inputs["Color2"].default_value = (*srgb_to_lin((0.07, 0.11, 0.18)), 1.0)
    brick.inputs["Mortar"].default_value = (*srgb_to_lin((0.14, 0.42, 0.62)), 1.0)

    nt.links.new(tex_coord.outputs["Object"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m


def make_gp_mat(name: str, stroke_rgb: tuple[float, float, float]) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    bpy.data.materials.create_gpencil_data(m)
    gs = m.grease_pencil
    gs.show_stroke = True
    gs.show_fill = False
    gs.color = (*srgb_to_lin(stroke_rgb), 1.0)
    return m


def add_box(
    col: bpy.types.Collection,
    name: str,
    loc: tuple[float, float, float],
    scale: tuple[float, float, float],
    mat: bpy.types.Material,
    rot_deg: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=tuple(math.radians(a) for a in rot_deg))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    return link_to_col(obj, col)


def add_cyl(
    col: bpy.types.Collection,
    name: str,
    loc: tuple[float, float, float],
    radius: float,
    depth: float,
    mat: bpy.types.Material,
    rot_deg: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=depth, location=loc, rotation=tuple(math.radians(a) for a in rot_deg))
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    return link_to_col(obj, col)


def add_sphere(
    col: bpy.types.Collection,
    name: str,
    loc: tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = True
    return link_to_col(obj, col)


def add_wavy_ribbon(
    col: bpy.types.Collection,
    name: str,
    pts: list[tuple[float, float, float]],
    radius: float,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    """Smooth zero-jitter 3D Curve ribbon (replaces shaky Grease Pencil steam!)."""
    cu = bpy.data.curves.new(name + "_Curve", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for i, co in enumerate(pts):
        sp.points[i].co = (*co, 1.0)
    sp.use_endpoint_u = True
    obj = bpy.data.objects.new(name, cu)
    obj.data.materials.append(mat)
    obj.visible_shadow = False
    return link_to_col(obj, col)


def add_3d_label(
    col: bpy.types.Collection,
    name: str,
    text: str,
    loc: tuple[float, float, float],
    size: float,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    tc = bpy.data.curves.new(name=name + "_Curve", type="FONT")
    tc.body = text
    tc.size = size
    tc.extrude = 0.010
    tc.align_x = "CENTER"
    tc.align_y = "CENTER"
    obj = bpy.data.objects.new(name, tc)
    obj.location = loc
    obj.rotation_euler = (math.radians(90), 0.0, 0.0)
    obj.data.materials.append(mat)
    obj.visible_shadow = False  # Prevents floating letter shadows polluting floors!
    return link_to_col(obj, col)


def kf_loc(obj: bpy.types.Object, frame: int, loc: tuple[float, float, float]) -> None:
    obj.location = loc
    obj.keyframe_insert(data_path="location", frame=frame)


def kf_rot(obj: bpy.types.Object, frame: int, rot_deg: tuple[float, float, float]) -> None:
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def kf_scale(obj: bpy.types.Object, frame: int, sc: tuple[float, float, float]) -> None:
    obj.scale = sc
    obj.keyframe_insert(data_path="scale", frame=frame)


def kf_hide(obj: bpy.types.Object, frame: int, hidden: bool) -> None:
    obj.hide_render = hidden
    obj.hide_viewport = hidden
    obj.keyframe_insert(data_path="hide_render", frame=frame)
    obj.keyframe_insert(data_path="hide_viewport", frame=frame)


def kf_emit(mat: bpy.types.Material, frame: int, strength: float, rgb: tuple[float, float, float] | None = None) -> None:
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if not bsdf:
        return
    if rgb is not None:
        lin = (*srgb_to_lin(rgb), 1.0)
        bsdf.inputs["Base Color"].default_value = lin
        bsdf.inputs["Base Color"].keyframe_insert("default_value", frame=frame)
        bsdf.inputs["Emission Color"].default_value = lin
        bsdf.inputs["Emission Color"].keyframe_insert("default_value", frame=frame)
    bsdf.inputs["Emission Strength"].default_value = strength
    bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=frame)


# Exact turn spans matching Ep03B_GTA6_Thermal_Patch1003/dub_gta6_news.py for true mouth sync
SPEECH_TURNS: list[tuple[float, float, str]] = [
    (0.2, 12.0, "Arjun"), (12.2, 22.5, "Karthik"), (22.7, 30.8, "Arjun"), (31.0, 44.3, "Karthik"),
    (45.2, 54.3, "Arjun"), (54.5, 71.3, "Karthik"),
    (72.0, 81.8, "Arjun"), (82.0, 99.3, "Karthik"),
    (100.2, 109.2, "Arjun"), (109.4, 128.3, "Karthik"),
    (129.0, 136.9, "Arjun"), (137.1, 154.3, "Karthik"),
    (155.2, 167.3, "Arjun"), (167.5, 182.3, "Karthik"),
    (183.0, 192.1, "Arjun"), (192.3, 209.3, "Karthik"),
    (210.2, 222.3, "Arjun"), (222.5, 239.0, "Karthik"),
]


def active_talker(t: float) -> str:
    for t0, t1, spk in SPEECH_TURNS:
        if t0 <= t <= t1:
            return spk
    return ""


def build_ep03b_scene(fps: int = 12) -> tuple[bpy.types.Scene, list[int]]:
    """Build smooth, zero-jitter Ep.03B Solar-Blueprint 3D Stickman studio scene."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.frame_start = 1
    total_frames = int(round(240.0 * fps))
    scene.frame_end = total_frames
    scene.eevee.taa_render_samples = 2
    if hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = False
    scene.view_settings.view_transform = "Standard"

    # Studio World
    world = bpy.data.worlds.new("SolarSketchStudio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (*srgb_to_lin((0.055, 0.085, 0.145)), 1.0)
        bg.inputs[1].default_value = 1.0

    # Key Sun + Rim Fill
    sun_d = bpy.data.lights.new("SunKey", type="SUN")
    sun_d.energy = 2.9
    sun_o = bpy.data.objects.new("SunKey", sun_d)
    sun_o.rotation_euler = (math.radians(48), math.radians(16), math.radians(-30))
    bpy.context.collection.objects.link(sun_o)

    rim_d = bpy.data.lights.new("BlueFill", type="AREA")
    rim_d.energy = 150.0
    rim_d.color = srgb_to_lin((0.40, 0.85, 1.0))
    rim_o = bpy.data.objects.new("BlueFill", rim_d)
    rim_o.location = (12.0, -4.0, 5.0)
    rim_o.rotation_euler = (math.radians(65), 0.0, 0.0)
    bpy.context.collection.objects.link(rim_o)

    col_props = bpy.data.collections.new("StudioProps")
    col_fx = bpy.data.collections.new("StudioFX")
    scene.collection.children.link(col_props)
    scene.collection.children.link(col_fx)

    # Materials
    m_floor = make_blueprint_floor_mat()
    m_plinth = make_toon_mat("StudioPlinth", (0.14, 0.20, 0.31), rough=0.6)
    m_wood = make_toon_mat("WarmDesk", (0.46, 0.30, 0.19), rough=0.65)
    m_wall = make_toon_mat("BackWall", (0.24, 0.29, 0.39), rough=0.75)
    m_white = make_toon_mat("PS5White", (0.90, 0.93, 0.98), rough=0.45)
    m_black = make_toon_mat("XboxBlack", (0.12, 0.14, 0.18), rough=0.5)
    m_copper = make_toon_mat("CopperFin", (0.85, 0.45, 0.20), rough=0.3)
    m_silicon = make_toon_mat("SiliconDie", (0.20, 0.28, 0.38), rough=0.2)
    m_silver = make_toon_mat("LiquidMetal", (0.86, 0.90, 0.96), rough=0.08)
    m_brass = make_toon_mat("BrassPendulum", (0.92, 0.72, 0.24), rough=0.25)

    m_cyan_emit = make_toon_mat("CyanEmit", (0.15, 0.88, 0.98), emit=2.6)
    m_coral_emit = make_toon_mat("CoralEmit", (0.98, 0.26, 0.26), emit=3.0)
    m_em_emit = make_toon_mat("EmeraldEmit", (0.20, 0.90, 0.56), emit=2.8)
    m_amber_emit = make_toon_mat("AmberEmit", (0.98, 0.68, 0.12), emit=2.6)
    m_violet_emit = make_toon_mat("VioletEmit", (0.68, 0.42, 0.98), emit=2.6)
    m_text_white = make_toon_mat("TextWhite", (0.96, 0.98, 1.0), emit=1.6)
    m_tv_screen = make_toon_mat("TVGlow", (0.18, 0.80, 0.95), emit=2.4)
    m_hotspot = make_toon_mat("HotspotGlow", (0.20, 0.85, 0.55), emit=2.0)

    # Drafting Grid Floor
    add_box(col_props, "MainFloor", (12.0, 0.0, -0.08), (38.0, 14.0, 0.16), m_floor)

    # ------------------------------------------------------------------
    # ZONE 1 (x = 0.0): Gaming Desk Bay — Zero Overlaps!
    # ------------------------------------------------------------------
    add_box(col_props, "Z1_Plinth", (0.0, 0.0, 0.05), (5.4, 3.2, 0.10), m_plinth)
    add_box(col_props, "Z1_DeskTop", (0.10, 0.48, 0.78), (2.80, 0.96, 0.08), m_wood)
    add_box(col_props, "Z1_DeskLegL", (-1.18, 0.48, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z1_DeskLegR", (1.38, 0.48, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z1_Wall", (0.05, 1.08, 1.52), (4.6, 0.14, 2.84), m_wall)

    # Monitor pushed right-of-left-seat (`x = +0.02`) so Arjun never overlaps Monitor/WattMeter!
    add_box(col_props, "Z1_MonitorStand", (0.02, 0.62, 0.94), (0.14, 0.14, 0.30), m_black)
    add_box(col_props, "Z1_MonitorBezel", (0.02, 0.58, 1.30), (1.16, 0.07, 0.70), m_black)
    add_box(col_fx, "Z1_TVScreen", (0.02, 0.54, 1.30), (1.06, 0.03, 0.60), m_tv_screen)

    # WattMeter placed cleanly between Monitor and PS5
    add_box(col_fx, "Z1_WattMeter", (0.76, 0.22, 0.96), (0.16, 0.12, 0.28), m_amber_emit)

    # Gaming chair for Arjun in Cue 1 (slides neatly back when standing, then hides after Cue 1)
    chair_seat = add_box(col_props, "Z1_ChairSeat", (-1.04, -0.46, 0.41), (0.44, 0.40, 0.06), m_black)
    chair_base = add_box(col_props, "Z1_ChairBase", (-1.04, -0.46, 0.23), (0.08, 0.08, 0.34), m_black)

    # White PS5 Tower (Top sits cleanly at z = 1.15 + 0.32 = 1.47!)
    ps5_body = add_box(col_props, "Z1_PS5", (1.22, 0.78, 1.15), (0.20, 0.36, 0.64), m_white)
    ps5_led = add_box(col_fx, "Z1_PS5_LED", (1.22, 0.59, 1.15), (0.04, 0.03, 0.54), m_cyan_emit)

    # Clean Wall Labels raised high (`z = 2.42`) so ZERO steam, malware, or monitor collision!
    lbl_c1 = add_3d_label(col_fx, "Z1_Lbl_Cue1", "MODIBOX 2027 • 270W+ RT", (0.05, 0.98, 2.38), 0.16, m_text_white)
    lbl_c5 = add_3d_label(col_fx, "Z1_Lbl_Cue5", "CLONE .ZIP = MALWARE TRAP!", (0.05, 0.98, 2.44), 0.16, m_coral_emit)
    lbl_c8 = add_3d_label(col_fx, "Z1_Lbl_Cue8", "15CM AIRFLOW + NEXT: EP.4 MATH", (0.05, 0.98, 2.40), 0.155, m_em_emit)

    # Malware Icon centered ABOVE desk (`z = 2.00`) clear of both characters, monitor & title!
    malware_badge = add_box(col_fx, "Z1_MalwareTrap", (-0.08, 0.15, 2.00), (0.25, 0.06, 0.25), m_coral_emit, rot_deg=(0, 45, 0))
    # Ep.4 Spring Pedestal on far left edge (`x = -1.82`)
    spring_pedestal = add_box(col_props, "Z1_SpringPed", (-1.82, 0.25, 0.44), (0.48, 0.48, 0.78), m_black)
    spring_cube = add_box(col_fx, "Z1_Ep4SpringCube", (-1.82, 0.25, 0.98), (0.26, 0.26, 0.26), m_em_emit)

    # Smooth Zero-Jitter Steam Ribbons STRICTLY ABOVE PS5 (`z = 1.54 .. 1.90`)
    steam_ribbons: list[bpy.types.Object] = []
    for k, lx in enumerate((-0.09, 0.0, 0.09)):
        pts = [
            (1.22 + lx, 0.80, 1.54),
            (1.22 + lx + 0.05, 0.80, 1.66),
            (1.22 + lx - 0.05, 0.80, 1.78),
            (1.22 + lx + 0.03, 0.80, 1.90),
        ]
        steam_ribbons.append(add_wavy_ribbon(col_fx, f"Z1_Steam_{k}", pts, 0.015, m_coral_emit))

    # Smooth Cool Cyan Airflow Ribbons BEHIND PS5 (`y = 0.76..0.88` inside opened 15cm wall gap in Cue 8!)
    air_ribbons: list[bpy.types.Object] = []
    for k, lz in enumerate((0.96, 1.15, 1.34)):
        pts = [
            (0.82, 0.76, lz),
            (1.04, 0.88, lz + 0.04),
            (1.28, 0.88, lz - 0.04),
            (1.54, 0.76, lz),
        ]
        air_ribbons.append(add_wavy_ribbon(col_fx, f"Z1_CoolAir_{k}", pts, 0.016, m_cyan_emit))

    # ------------------------------------------------------------------
    # ZONE 2A (PS5 @ x=5.5) & ZONE 2B (Xbox @ x=9.3) — Grounded Tables, Clear Actors!
    # ------------------------------------------------------------------
    z2_ps5 = 5.5
    z2_xbx = 9.3
    add_box(col_props, "Z2_PlinthA", (z2_ps5, 0.0, 0.05), (3.4, 3.0, 0.10), m_plinth)
    add_box(col_props, "Z2_BenchA", (z2_ps5, 0.50, 0.78), (2.0, 0.96, 0.08), m_wood)
    add_box(col_props, "Z2_LegAL", (z2_ps5 - 0.88, 0.50, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z2_LegAR", (z2_ps5 + 0.88, 0.50, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z2_PCB", (z2_ps5, 0.50, 0.88), (1.10, 0.76, 0.06), m_em_emit)
    add_box(col_props, "Z2_HeatStack", (z2_ps5, 0.50, 1.08), (0.82, 0.60, 0.24), m_copper)
    add_box(col_props, "Z2_SiliconDie", (z2_ps5, 0.22, 1.24), (0.48, 0.05, 0.48), m_silicon, rot_deg=(-18, 0, 0))
    add_box(col_fx, "Z2_DryHotspot", (z2_ps5 + 0.15, 0.19, 1.38), (0.18, 0.03, 0.18), m_hotspot, rot_deg=(-18, 0, 0))
    lm_drop = add_sphere(col_props, "Z2_LiquidMetalDrop", (z2_ps5 + 0.15, 0.17, 1.38), 0.075, m_silver)
    add_3d_label(col_fx, "Z2_PS5Title", "72C vs 105C DRY SPOT", (z2_ps5, 0.55, 1.98), 0.15, m_coral_emit)

    add_box(col_props, "Z2_PlinthB", (z2_xbx, 0.0, 0.05), (3.4, 3.0, 0.10), m_plinth)
    add_box(col_props, "Z2_BenchB", (z2_xbx, 0.50, 0.78), (2.0, 0.96, 0.08), m_wood)
    add_box(col_props, "Z2_LegBL", (z2_xbx - 0.88, 0.50, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z2_LegBR", (z2_xbx + 0.88, 0.50, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z2_Xbox", (z2_xbx, 0.50, 1.24), (0.56, 0.56, 0.90), m_black)
    add_box(col_props, "Z2_DustMat", (z2_xbx, 0.50, 1.60), (0.50, 0.50, 0.14), make_toon_mat("DustGrey", (0.55, 0.58, 0.64), rough=0.95))
    add_box(col_fx, "Z2_XboxPSU", (z2_xbx, 0.21, 0.96), (0.42, 0.04, 0.22), m_amber_emit)
    add_3d_label(col_fx, "Z2_XboxTitle", "XBOX DUST -> PSU LOOP", (z2_xbx, 0.55, 1.98), 0.15, m_amber_emit)

    # ------------------------------------------------------------------
    # ZONE 3 (x = 14.0): 15yo Teen Cyber Desk + Clean High DMCA Constellation
    # ------------------------------------------------------------------
    z3x = 14.0
    add_box(col_props, "Z3_Plinth", (z3x, 0.0, 0.05), (4.8, 3.2, 0.10), m_plinth)
    add_box(col_props, "Z3_CyberDesk", (z3x + 0.15, 0.48, 0.78), (2.1, 0.90, 0.08), m_black)
    add_box(col_props, "Z3_LegL", (z3x - 0.78, 0.48, 0.42), (0.08, 0.80, 0.70), m_black)
    add_box(col_props, "Z3_LegR", (z3x + 1.08, 0.48, 0.42), (0.08, 0.80, 0.70), m_black)
    add_box(col_props, "Z3_TeenChairSeat", (z3x - 0.62, -0.24, 0.41), (0.40, 0.38, 0.06), m_black)
    add_box(col_props, "Z3_TeenChairBase", (z3x - 0.62, -0.24, 0.23), (0.08, 0.08, 0.34), m_black)
    add_box(col_props, "Z3_ScreenBezel", (z3x + 0.35, 0.66, 1.22), (1.18, 0.06, 0.60), m_black)
    add_box(col_fx, "Z3_Screen", (z3x + 0.35, 0.62, 1.22), (1.08, 0.03, 0.52), m_violet_emit)
    add_3d_label(col_fx, "Z3_Title", "PROJECT LEONIDA • DMCA 3K+", (z3x, 0.75, 2.62), 0.14, m_text_white)

    repo_cubes: list[tuple[bpy.types.Object, bpy.types.Material]] = []
    for k in range(14):
        ang = k * (2.0 * math.pi / 14.0)
        rx = z3x + 0.15 + 0.52 * math.cos(ang)
        ry = 0.45 + 0.14 * math.sin(ang * 2.0)
        rz = 2.02 + 0.16 * math.sin(ang + 0.5)
        rmat = make_toon_mat(f"RepoMat_{k}", (0.15, 0.88, 0.98), emit=2.6)
        rcube = add_box(col_fx, f"RepoCube_{k}", (rx, ry, rz), (0.08, 0.08, 0.08), rmat, rot_deg=(math.degrees(ang), 25, 0))
        repo_cubes.append((rcube, rmat))

    bpy.ops.mesh.primitive_torus_add(major_radius=0.45, minor_radius=0.012, location=(z3x + 0.15, 0.45, 2.02), rotation=(math.radians(90), 0.0, 0.0))
    dmca_ring = bpy.context.active_object
    dmca_ring.name = "Z3_DMCAShockwave"
    dmca_ring.data.materials.append(m_coral_emit)
    link_to_col(dmca_ring, col_fx)

    # ------------------------------------------------------------------
    # ZONE 4A (x = 19.5): Pivoting Brass Metronomes (Cue 6)
    # ------------------------------------------------------------------
    z4x = 19.5
    add_box(col_props, "Z4_Plinth", (z4x, 0.0, 0.05), (4.6, 3.0, 0.10), m_plinth)
    add_box(col_props, "Z4_Bench", (z4x, 0.48, 0.78), (2.4, 0.96, 0.08), m_wood)
    add_box(col_props, "Z4_LegL", (z4x - 1.05, 0.48, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z4_LegR", (z4x + 1.05, 0.48, 0.42), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z4_MetroL_Body", (z4x - 0.58, 0.48, 1.08), (0.34, 0.28, 0.54), m_black)
    add_box(col_props, "Z4_MetroR_Body", (z4x + 0.58, 0.48, 1.08), (0.34, 0.28, 0.54), m_black)

    piv_l = bpy.data.objects.new("Z4_PivotL", None)
    piv_l.location = (z4x - 0.58, 0.30, 0.86)
    link_to_col(piv_l, col_fx)
    arm_l = add_box(col_fx, "Z4_ArmL", (0.0, 0.0, 0.38), (0.04, 0.04, 0.74), m_brass)
    arm_l.parent = piv_l

    piv_r = bpy.data.objects.new("Z4_PivotR", None)
    piv_r.location = (z4x + 0.58, 0.30, 0.86)
    link_to_col(piv_r, col_fx)
    arm_r = add_box(col_fx, "Z4_ArmR", (0.0, 0.0, 0.38), (0.04, 0.04, 0.74), m_coral_emit)
    arm_r.parent = piv_r
    add_3d_label(col_fx, "Z4_Title", "PATCH 1.003 • QUICK RESUME FIXED", (z4x, 0.65, 2.04), 0.15, m_em_emit)

    # ------------------------------------------------------------------
    # ZONE 4B (x = 24.8): Tropical Storm + Catering Van + Phone Fix (Cue 7)
    # ------------------------------------------------------------------
    z4bx = 24.8
    add_box(col_props, "Z4B_Plinth", (z4bx, 0.0, 0.05), (4.6, 3.0, 0.10), m_plinth)
    add_box(col_props, "Z4B_Street", (z4bx, 0.48, 0.80), (2.5, 0.96, 0.08), m_black)
    add_box(col_props, "Z4B_LegL", (z4bx - 1.10, 0.48, 0.43), (0.08, 0.85, 0.70), m_black)
    add_box(col_props, "Z4B_LegR", (z4bx + 1.10, 0.48, 0.43), (0.08, 0.85, 0.70), m_black)
    van_obj = add_box(col_props, "Z4B_CateringVan", (z4bx - 0.55, 0.48, 1.02), (0.78, 0.40, 0.36), m_silver)
    add_box(col_fx, "Z4B_VanStripe", (z4bx - 0.55, 0.27, 1.00), (0.77, 0.02, 0.09), m_cyan_emit)
    # Palm trunk + 4 graceful leaf fronds!
    add_cyl(col_props, "Z4B_PalmTrunk", (z4bx + 0.78, 0.56, 1.25), 0.05, 0.86, m_wood)
    for ang_deg, tilt in ((15, 22), (105, 20), (195, 22), (285, 20)):
        fr_p = (z4bx + 0.78 + 0.24 * math.cos(math.radians(ang_deg)), 0.56 + 0.24 * math.sin(math.radians(ang_deg)), 1.66)
        add_box(col_fx, f"Z4B_Leaf_{ang_deg}", fr_p, (0.52, 0.14, 0.03), m_em_emit, rot_deg=(0, tilt, ang_deg))
    add_box(col_props, "Z4B_PhoneFrame", (z4bx + 0.18, 0.22, 1.15), (0.26, 0.05, 0.46), m_black)
    add_box(col_fx, "Z4B_PhoneScreen", (z4bx + 0.18, 0.19, 1.15), (0.21, 0.02, 0.38), m_cyan_emit)
    add_3d_label(col_fx, "Z4B_Title", "CATERING VAN + HURRICANES FIXED!", (z4bx, 0.65, 2.12), 0.145, m_cyan_emit)

    # Smooth Continuous Moving Diagonal Rain Rods over left/center storm (zero palm/title overlap!)
    rain_group: list[tuple[bpy.types.Object, float, float]] = []
    for k in range(8):
        rx = z4bx - 1.15 + (k * 0.21)
        rz_base = 1.94 + (k % 2) * 0.10
        r_obj = add_wavy_ribbon(col_fx, f"Z4B_Rain_{k}", [(0, 0, 0), (-0.05, 0, -0.12)], 0.008, m_cyan_emit)
        rain_group.append((r_obj, rx, rz_base))

    # ------------------------------------------------------------------
    # STICKMAN ACTORS — Polished Rigged 3D Capsule Meshes (Zero Jitter!)
    # ------------------------------------------------------------------
    arjun = build_rigged_stickman("Arjun", "Arjun", col_props, col_fx, (0.96, 0.26, 0.26))
    karthik = build_rigged_stickman("Karthik", "Karthik", col_props, col_fx, (0.14, 0.84, 0.52))
    teen = build_rigged_stickman("NotRexed", "Teen", col_props, col_fx, (0.64, 0.32, 0.96))

    # Static Teen Coder seated comfortably left-angled on Z3_TeenChair in front of desk
    teen.keyframe(1, (z3x - 0.62, -0.24, 0.08), pose="type", yaw_deg=54.0, mouth_open=0.2)

    # LINEART Modifier (Fine clean ink border around all rounded props + rigged stickmen!)
    la_d = bpy.data.grease_pencils.new("StudioLineArt")
    la_d.stroke_depth_order = "3D"
    la_o = bpy.data.objects.new("StudioLineArt", la_d)
    link_to_col(la_o, col_fx)
    la_mat = make_gp_mat("SketchInk", (0.02, 0.03, 0.05))
    la_d.materials.append(la_mat)
    la_d.layers.new("InkLines").frames.new(1)
    m_la = la_o.modifiers.new("LineArt", "LINEART")
    m_la.source_type = "COLLECTION"
    m_la.source_collection = col_props
    m_la.target_layer = "InkLines"
    m_la.target_material = la_mat
    m_la.radius = 0.0055
    m_la.use_crease = True
    m_la.use_contour = True

    def sec_f(sec: float) -> int:
        return max(1, min(total_frames, int(round(sec * fps)) + 1))

    # Clean Bezier Keyframed Choreography Across All 8 Cues (Positive yaw faces Right +X, Negative yaw faces Left -X!)
    # Cue 1 (0..45s) — Gaming Desk: Arjun seated left -> black screen panic -> Karthik coffee enters far left
    arjun.keyframe(sec_f(0.0), (-1.04, -0.46, 0.08), pose="sit_play", yaw_deg=26.0)
    arjun.keyframe(sec_f(10.0), (-1.04, -0.46, 0.08), pose="sit_play", yaw_deg=24.0)
    arjun.keyframe(sec_f(11.5), (-0.98, -0.52, 0.08), pose="panic", yaw_deg=18.0)
    arjun.keyframe(sec_f(28.0), (-0.98, -0.52, 0.08), pose="shock", yaw_deg=-18.0)
    arjun.keyframe(sec_f(43.5), (-0.98, -0.52, 0.08), pose="idle", yaw_deg=-12.0)

    karthik.keyframe(sec_f(0.0), (-2.05, -0.38, 0.08), pose="coffee", yaw_deg=26.0, show_mug=True)
    karthik.keyframe(sec_f(13.0), (-1.82, -0.38, 0.08), pose="coffee", yaw_deg=26.0, show_mug=True)
    karthik.keyframe(sec_f(24.0), (-1.75, -0.38, 0.08), pose="point_right", yaw_deg=30.0, show_mug=False)
    karthik.keyframe(sec_f(43.5), (-1.75, -0.38, 0.08), pose="coffee", yaw_deg=24.0, show_mug=True)

    # Cue 2 (45..72s) — Zone 2A PS5 APU Cutaway: cleanly OUTSIDE table (-1.48 & +1.48), facing inward toward bench
    arjun.keyframe(sec_f(45.5), (z2_ps5 - 1.48, -0.32, 0.08), pose="shock", yaw_deg=32.0)
    arjun.keyframe(sec_f(60.0), (z2_ps5 - 1.48, -0.32, 0.08), pose="point_right", yaw_deg=34.0)
    arjun.keyframe(sec_f(71.0), (z2_ps5 - 1.48, -0.32, 0.08), pose="shock", yaw_deg=28.0)

    karthik.keyframe(sec_f(45.5), (z2_ps5 + 1.48, -0.32, 0.08), pose="point_left", yaw_deg=-34.0, show_mug=False)
    karthik.keyframe(sec_f(60.0), (z2_ps5 + 1.48, -0.32, 0.08), pose="point_left", yaw_deg=-34.0, show_mug=False)
    karthik.keyframe(sec_f(71.0), (z2_ps5 + 1.48, -0.32, 0.08), pose="idle", yaw_deg=-28.0, show_mug=False)

    # Cue 3 (72..100s) — Zone 2B Xbox Dust & PSU: cleanly OUTSIDE table
    arjun.keyframe(sec_f(72.5), (z2_xbx - 1.48, -0.32, 0.08), pose="wave_happy", yaw_deg=30.0)
    arjun.keyframe(sec_f(86.0), (z2_xbx - 1.48, -0.32, 0.08), pose="panic", yaw_deg=26.0)
    arjun.keyframe(sec_f(99.0), (z2_xbx - 1.48, -0.32, 0.08), pose="idle", yaw_deg=22.0)

    karthik.keyframe(sec_f(72.5), (z2_xbx + 1.48, -0.32, 0.08), pose="point_left", yaw_deg=-34.0, show_mug=False)
    karthik.keyframe(sec_f(99.0), (z2_xbx + 1.48, -0.32, 0.08), pose="coffee", yaw_deg=-26.0, show_mug=True)

    # Cue 4 (100..129s) — Zone 3 Teen Cyber Constellation
    arjun.keyframe(sec_f(100.5), (z3x - 1.72, -0.35, 0.08), pose="point_right", yaw_deg=34.0)
    arjun.keyframe(sec_f(117.0), (z3x - 1.72, -0.35, 0.08), pose="shock", yaw_deg=26.0)
    arjun.keyframe(sec_f(128.0), (z3x - 1.72, -0.35, 0.08), pose="idle", yaw_deg=22.0)

    karthik.keyframe(sec_f(100.5), (z3x + 1.78, -0.35, 0.08), pose="coffee", yaw_deg=-34.0, show_mug=True)
    karthik.keyframe(sec_f(114.0), (z3x + 1.78, -0.35, 0.08), pose="point_left", yaw_deg=-36.0, show_mug=False)
    karthik.keyframe(sec_f(128.0), (z3x + 1.78, -0.35, 0.08), pose="idle", yaw_deg=-28.0, show_mug=False)

    # Cue 5 (129..155s) — Back to Zone 1: Malware Trap Intervention cleanly separated from Desk/TV & PS5!
    arjun.keyframe(sec_f(129.5), (-1.12, -0.48, 0.08), pose="reach", yaw_deg=32.0)
    arjun.keyframe(sec_f(138.0), (-1.12, -0.48, 0.08), pose="reach", yaw_deg=36.0)
    arjun.keyframe(sec_f(142.0), (-1.16, -0.48, 0.08), pose="shock", yaw_deg=20.0)
    arjun.keyframe(sec_f(154.0), (-1.12, -0.48, 0.08), pose="idle", yaw_deg=16.0)

    karthik.keyframe(sec_f(129.5), (0.42, -0.50, 0.08), pose="idle", yaw_deg=-32.0, show_mug=False)
    karthik.keyframe(sec_f(137.0), (0.34, -0.50, 0.08), pose="block", yaw_deg=-38.0, show_mug=False)
    karthik.keyframe(sec_f(154.0), (0.40, -0.50, 0.08), pose="point_left", yaw_deg=-28.0, show_mug=False)

    # Cue 6 (155..183s) — Zone 4A Metronomes: actors clearly OUTSIDE 2.4m table (-1.68 & +1.68)
    arjun.keyframe(sec_f(155.5), (z4x - 1.68, -0.35, 0.08), pose="point_right", yaw_deg=28.0)
    arjun.keyframe(sec_f(182.0), (z4x - 1.68, -0.35, 0.08), pose="idle", yaw_deg=22.0)

    karthik.keyframe(sec_f(155.5), (z4x + 1.68, -0.35, 0.08), pose="point_left", yaw_deg=-28.0, show_mug=False)
    karthik.keyframe(sec_f(182.0), (z4x + 1.68, -0.35, 0.08), pose="wave_happy", yaw_deg=-22.0, show_mug=False)

    # Cue 7 (183..210s) — Zone 4B Van + Tropical Rain: actors cleanly OUTSIDE 2.5m table
    arjun.keyframe(sec_f(183.5), (z4bx - 1.72, -0.35, 0.08), pose="wave_happy", yaw_deg=26.0)
    arjun.keyframe(sec_f(209.0), (z4bx - 1.72, -0.35, 0.08), pose="point_right", yaw_deg=24.0)

    karthik.keyframe(sec_f(183.5), (z4bx + 1.72, -0.35, 0.08), pose="coffee", yaw_deg=-26.0, show_mug=True)
    karthik.keyframe(sec_f(209.0), (z4bx + 1.72, -0.35, 0.08), pose="coffee", yaw_deg=-24.0, show_mug=True)

    # Cue 8 (210..240s) — Zone 1 Console 15cm Rescue + Ep.4 Pedestal Hook (Balanced uniform spacing!)
    arjun.keyframe(sec_f(210.5), (0.30, -0.45, 0.08), pose="push", yaw_deg=48.0)
    arjun.keyframe(sec_f(218.0), (0.14, -0.52, 0.08), pose="wave_happy", yaw_deg=-8.0)
    arjun.keyframe(sec_f(240.0), (0.14, -0.52, 0.08), pose="wave_happy", yaw_deg=0.0)

    karthik.keyframe(sec_f(210.5), (-0.88, -0.48, 0.08), pose="point_right", yaw_deg=28.0, show_mug=False)
    karthik.keyframe(sec_f(218.0), (-0.88, -0.52, 0.08), pose="point_left", yaw_deg=-18.0, show_mug=False)
    karthik.keyframe(sec_f(240.0), (-0.88, -0.52, 0.08), pose="wave_happy", yaw_deg=0.0, show_mug=False)

    # Keyframe smooth Mouth Open/Close pulses ONLY during each actor's real dialogue lines!
    for fi in range(1, total_frames + 1, max(2, fps // 4)):
        t_cur = (fi - 1) / fps
        talker = active_talker(t_cur)
        pulse = 0.5 + 0.5 * math.sin(t_cur * 14.0)
        arj_m = pulse if talker == "Arjun" else 0.08
        kar_m = pulse if talker == "Karthik" else 0.08
        arjun.mouth.scale = (1.0 if arj_m < 0.3 else 0.88, 1.0, 0.25 + 0.90 * arj_m)
        arjun.mouth.keyframe_insert("scale", frame=fi)
        karthik.mouth.scale = (1.0 if kar_m < 0.3 else 0.88, 1.0, 0.25 + 0.90 * kar_m)
        karthik.mouth.keyframe_insert("scale", frame=fi)

    # ------------------------------------------------------------------
    # Camera & Prop Animations
    # ------------------------------------------------------------------
    cam_d = bpy.data.cameras.new("StudioCam")
    cam_d.lens = 33
    cam = bpy.data.objects.new("StudioCam", cam_d)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam

    cam_keys = [
        (0.0, (-0.35, -4.95, 1.98), (79, 0, 0)),
        (12.0, (-0.32, -4.75, 1.90), (80, 0, 0)),
        (43.0, (-0.32, -4.85, 1.95), (79, 0, 0)),
        (46.0, (z2_ps5, -4.25, 1.85), (79, 0, 0)),
        (60.0, (z2_ps5, -4.05, 1.80), (80, 0, 0)),
        (71.0, (z2_ps5 + 0.4, -4.25, 1.85), (79, 0, 0)),
        (74.0, (z2_xbx, -4.20, 1.85), (79, 0, 0)),
        (98.0, (z2_xbx, -4.25, 1.88), (79, 0, 0)),
        (101.0, (z3x, -4.95, 1.88), (84, 0, 0)),
        (117.0, (z3x, -4.85, 1.88), (84, 0, 0)),
        (128.0, (z3x, -4.95, 1.88), (84, 0, 0)),
        (131.0, (-0.15, -4.75, 1.88), (81, 0, 0)),
        (153.0, (-0.15, -4.85, 1.90), (81, 0, 0)),
        (156.0, (z4x, -4.45, 1.85), (80, 0, 0)),
        (182.0, (z4x, -4.50, 1.88), (79, 0, 0)),
        (185.0, (z4bx, -4.65, 1.90), (79, 0, 0)),
        (209.0, (z4bx, -4.70, 1.92), (79, 0, 0)),
        (212.0, (-0.42, -5.15, 1.92), (80, 0, 0)),
        (240.0, (-0.42, -5.25, 1.94), (80, 0, 0)),
    ]
    for sec, loc, rdeg in cam_keys:
        kf_loc(cam, sec_f(sec), loc)
        kf_rot(cam, sec_f(sec), rdeg)

    # Visibility & clean motion toggles (Chair tucks under right desk at panic then hides after Cue 1!)
    kf_hide(chair_seat, sec_f(0.0), False)
    kf_hide(chair_base, sec_f(0.0), False)
    kf_loc(chair_seat, sec_f(10.0), (-1.04, -0.46, 0.41))
    kf_loc(chair_base, sec_f(10.0), (-1.04, -0.46, 0.23))
    kf_loc(chair_seat, sec_f(11.8), (-0.36, -0.10, 0.41))
    kf_loc(chair_base, sec_f(11.8), (-0.36, -0.10, 0.23))
    kf_hide(chair_seat, sec_f(45.0), True)
    kf_hide(chair_base, sec_f(45.0), True)

    kf_hide(lbl_c1, sec_f(0.0), False)
    kf_hide(lbl_c1, sec_f(128.0), True)
    kf_hide(lbl_c5, sec_f(0.0), True)
    kf_hide(lbl_c5, sec_f(129.0), False)
    kf_hide(lbl_c5, sec_f(155.0), True)
    kf_hide(lbl_c8, sec_f(0.0), True)
    kf_hide(lbl_c8, sec_f(209.0), False)

    kf_hide(malware_badge, sec_f(0.0), True)
    kf_hide(malware_badge, sec_f(129.0), False)
    kf_hide(malware_badge, sec_f(155.0), True)
    kf_hide(spring_cube, sec_f(0.0), True)
    kf_hide(spring_cube, sec_f(210.0), False)
    kf_hide(spring_pedestal, sec_f(0.0), True)
    kf_hide(spring_pedestal, sec_f(210.0), False)

    # Steam visible ONLY during Cue 1 overheat (`6s..44s`), animated smoothly up!
    for k, st_obj in enumerate(steam_ribbons):
        kf_hide(st_obj, sec_f(0.0), True)
        kf_hide(st_obj, sec_f(5.0), False)
        kf_hide(st_obj, sec_f(45.0), True)
        kf_loc(st_obj, sec_f(5.0), (0.0, 0.0, -0.04))
        kf_loc(st_obj, sec_f(25.0), (0.0, 0.0, 0.06))
        kf_loc(st_obj, sec_f(44.0), (0.0, 0.0, 0.14))

    # Cool Cyan Airflow visible ONLY during Cue 8 AFTER console slides forward (`215s..240s`)!
    for k, air_obj in enumerate(air_ribbons):
        kf_hide(air_obj, sec_f(0.0), True)
        kf_hide(air_obj, sec_f(215.0), False)
        kf_loc(air_obj, sec_f(215.0), (-0.08, 0.0, 0.0))
        kf_loc(air_obj, sec_f(228.0), (0.06, 0.0, 0.0))
        kf_loc(air_obj, sec_f(240.0), (-0.05, 0.0, 0.0))

    # PS5 Slide: Tight at y=0.78 (Cue 1..5) -> Pulled clean forward to y=0.36 (Cue 8 opening wall gap!)
    kf_loc(ps5_body, sec_f(0.0), (1.22, 0.78, 1.15))
    kf_loc(ps5_led, sec_f(0.0), (1.22, 0.59, 1.15))
    kf_loc(ps5_body, sec_f(211.0), (1.22, 0.78, 1.15))
    kf_loc(ps5_led, sec_f(211.0), (1.22, 0.59, 1.15))
    kf_loc(ps5_body, sec_f(216.0), (1.22, 0.36, 1.15))
    kf_loc(ps5_led, sec_f(216.0), (1.22, 0.17, 1.15))

    kf_emit(m_cyan_emit, sec_f(0.0), 2.5, (0.15, 0.88, 0.98))
    kf_emit(m_cyan_emit, sec_f(10.0), 5.0, (0.98, 0.22, 0.20))
    kf_emit(m_cyan_emit, sec_f(214.0), 3.0, (0.15, 0.90, 0.98))
    kf_emit(m_tv_screen, sec_f(10.0), 2.8, (0.18, 0.82, 0.95))
    kf_emit(m_tv_screen, sec_f(12.0), 0.1, (0.04, 0.05, 0.07))
    kf_emit(m_tv_screen, sec_f(213.0), 2.6, (0.18, 0.92, 0.72))

    # Liquid metal sphere slide (Cue 2)
    kf_loc(lm_drop, sec_f(44.0), (z2_ps5 + 0.15, 0.17, 1.38))
    kf_loc(lm_drop, sec_f(64.0), (z2_ps5 - 0.12, 0.17, 1.08))
    kf_emit(m_hotspot, sec_f(45.0), 1.5, (0.20, 0.85, 0.55))
    kf_emit(m_hotspot, sec_f(60.0), 6.0, (1.0, 0.16, 0.12))

    # Xbox PSU boot loop (Cue 3)
    for k in range(8):
        ts = 76.0 + k * 2.5
        kf_emit(m_amber_emit, sec_f(ts), 5.5 if k % 2 == 0 else 0.5, (1.0, 0.20, 0.16) if k % 2 == 0 else (0.25, 0.08, 0.08))

    # DMCA torus & tiny repo constellation (Cue 4 — bounded between z=1.56..2.48)
    kf_scale(dmca_ring, sec_f(100.0), (0.01, 0.01, 0.01))
    kf_scale(dmca_ring, sec_f(113.0), (0.01, 0.01, 0.01))
    kf_scale(dmca_ring, sec_f(117.5), (1.02, 1.02, 1.02))
    kf_scale(dmca_ring, sec_f(121.0), (0.01, 0.01, 0.01))
    for rc, rmat in repo_cubes:
        kf_emit(rmat, sec_f(112.0), 2.6, (0.15, 0.88, 0.98))
        kf_emit(rmat, sec_f(116.0), 4.5, (0.98, 0.18, 0.20))
        kf_scale(rc, sec_f(100.0), (0.085, 0.085, 0.085))
        kf_scale(rc, sec_f(114.0), (0.085, 0.085, 0.085))
        kf_scale(rc, sec_f(120.0), (0.01, 0.01, 0.01))

    # Metronomes (Cue 6)
    for step_idx in range(44):
        ts = 155.0 + step_idx * 0.65
        ang_l = 28.0 * math.sin(step_idx * 1.4)
        ang_r = (42.0 * math.sin(step_idx * 2.9)) if ts < 172.0 else ang_l
        kf_rot(piv_l, sec_f(ts), (0.0, ang_l, 0.0))
        kf_rot(piv_r, sec_f(ts), (0.0, ang_r, 0.0))

    # Zone 4B Van + Smooth Falling Rain (Cue 7)
    kf_loc(van_obj, sec_f(183.0), (z4bx - 0.82, 0.48, 1.02))
    kf_loc(van_obj, sec_f(208.0), (z4bx - 0.28, 0.48, 1.02))
    for k, (r_obj, rx, rz0) in enumerate(rain_group):
        kf_hide(r_obj, sec_f(0.0), True)
        kf_hide(r_obj, sec_f(182.0), False)
        kf_hide(r_obj, sec_f(211.0), True)
        for cycle in range(14):
            ts_c = 183.0 + cycle * 2.0
            kf_loc(r_obj, sec_f(ts_c), (rx, 0.40, rz0))
            kf_loc(r_obj, sec_f(ts_c + 1.9), (rx - 0.12, 0.40, rz0 - 0.36))

    # Ep.4 Spring Cube bouncy landing on pedestal (Cue 8)
    for k in range(28):
        ts = 224.0 + k * 0.45
        drop = abs(math.cos(k * 0.9)) * (0.55 * (0.85 ** k))
        kf_loc(spring_cube, sec_f(ts), (-1.82, 0.25, 0.96 + drop))

    keyshot_secs = [1.0, 12.0, 60.0, 86.0, 117.0, 138.0, 165.0, 195.0, 228.0]
    return scene, [sec_f(s) for s in keyshot_secs]


def _find_ffmpeg() -> str:
    ff = shutil.which("ffmpeg")
    if ff:
        return ff
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return subprocess.check_output(
            ["python", "-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"],
            text=True,
        ).strip()


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser(description="Build & render polished Ep.03B Blender 5.2 3D Stickman film.")
    p.add_argument("--save-blend", default="", help="Optional .blend file path to save.")
    p.add_argument("--preview-keyshots", default="", help="Directory to render 8 1080p keyshots (1 per cue).")
    p.add_argument("--render-video", default="", help="Output path for full 240s 1080p H.264 MP4 render.")
    p.add_argument("--fps", type=int, default=12, help="Render FPS (12fps smooth animation, muxed to 24fps).")
    args = p.parse_args(argv)

    scene, key_frames = build_ep03b_scene(fps=args.fps)

    if args.save_blend:
        bpath = os.path.abspath(args.save_blend)
        bpy.ops.wm.save_as_mainfile(filepath=bpath)
        print(f"Saved Blender project: {bpath}", flush=True)

    if args.preview_keyshots:
        kdir = os.path.abspath(args.preview_keyshots)
        os.makedirs(kdir, exist_ok=True)
        scene.render.image_settings.file_format = "PNG"
        for idx, fr in enumerate(key_frames, start=1):
            scene.frame_set(fr)
            out_png = os.path.join(kdir, f"ep03b_cue{idx:02d}_f{fr:04d}.png")
            scene.render.filepath = out_png
            bpy.ops.render.render(write_still=True)
            print(f"Rendered keyshot [{idx}/8]: {out_png}", flush=True)

    if args.render_video:
        out_mp4 = os.path.abspath(args.render_video)
        raw_vid = out_mp4 + ".raw.mp4"
        if hasattr(scene.render.image_settings, "media_type"):
            scene.render.image_settings.media_type = "VIDEO"
        scene.render.image_settings.file_format = "FFMPEG"
        scene.render.use_file_extension = False
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.ffmpeg.constant_rate_factor = "HIGH"
        scene.render.filepath = raw_vid
        bpy.ops.render.render(animation=True)

        if not os.path.exists(raw_vid):
            cands = sorted(glob.glob(raw_vid + "*"))
            if not cands:
                raise FileNotFoundError(f"Blender video output not found near {raw_vid}")
            raw_vid = cands[0]

        ff = _find_ffmpeg()
        subprocess.run(
            [
                ff, "-y",
                "-i", raw_vid,
                "-f", "lavfi", "-i", "anullsrc=channel_layout=mono:sample_rate=44100",
                "-t", "240.0",
                "-r", "24",
                "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "128k",
                "-movflags", "+faststart",
                out_mp4,
            ],
            check=True,
        )
        if os.path.exists(raw_vid):
            os.remove(raw_vid)
        print(f"Rendered full Blender Sketch MP4: {out_mp4}", flush=True)


if __name__ == "__main__":
    main()
