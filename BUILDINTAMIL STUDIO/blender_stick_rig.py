"""Smooth, zero-jitter articulated 3D Cartoon Stickman Rig for Blender 5.2+ (LineArt + EEVEE).

Replaces jittery Grease-Pencil stroke-noise rebuilds with cleanly parented 3D rounded capsules,
opaque toon head discs, parented glasses/beard/hoodie/coffee props, and smooth Bezier F-curves.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

import bpy


def srgb_to_lin(col: tuple[float, float, float]) -> tuple[float, float, float]:
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in col)  # type: ignore[return-value]


def make_toon_mat(name: str, rgb: tuple[float, float, float], emit: float = 0.0, rough: float = 0.55) -> bpy.types.Material:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    lin = srgb_to_lin(rgb)
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*lin, 1.0)
        bsdf.inputs["Roughness"].default_value = rough
        if emit > 0 and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*lin, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emit
    return m


def _link(obj: bpy.types.Object, col: bpy.types.Collection) -> bpy.types.Object:
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def _make_capsule(
    name: str,
    col: bpy.types.Collection,
    p0: tuple[float, float, float],
    p1: tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    cu = bpy.data.curves.new(name + "_Curve", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(1)
    sp.points[0].co = (*p0, 1.0)
    sp.points[1].co = (*p1, 1.0)
    obj = bpy.data.objects.new(name, cu)
    _link(obj, col)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.parent = parent
    return obj


def _make_box(
    name: str,
    col: bpy.types.Collection,
    loc: tuple[float, float, float],
    scale: tuple[float, float, float],
    mat: bpy.types.Material,
    parent: bpy.types.Object,
    rot_deg: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=tuple(math.radians(a) for a in rot_deg))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    obj.parent = parent
    return _link(obj, col)


def _make_sphere(
    name: str,
    col: bpy.types.Collection,
    loc: tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
    parent: bpy.types.Object,
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.parent = parent
    return _link(obj, col)


def _make_empty(name: str, col: bpy.types.Collection, loc: tuple[float, float, float], parent: bpy.types.Object | None = None) -> bpy.types.Object:
    emp = bpy.data.objects.new(name, None)
    emp.location = loc
    if parent is not None:
        emp.parent = parent
    return _link(emp, col)


# Joint angles in degrees: (head_rx, sh_l, el_l, sh_r, el_r, hip_l, kn_l, hip_r, kn_r, torso_lean_x)
# Local coordinate convention: -Y is character FRONT facing camera!
# Rotating X moves arms forward/up (-Y/+Z); rotating Y spreads arms sideways out (+/-X).
POSE_TABLE: dict[str, tuple] = {
    # Facing local -Y (+X is viewer Right / sh_r, -X is viewer Left / sh_l).
    # Negative Rx swings (0,0,-L) limbs FORWARD toward -Y!
    # (head_rot_deg, sh_l_deg, el_l_deg, sh_r_deg, el_r_deg, hip_l_deg, kn_l_deg, hip_r_deg, kn_r_deg, torso_lean)
    "idle":        ((0, 0, 0),    (-10, 12, 0),    (-18, 0, 0), (-10, -12, 0),   (-18, 0, 0), (0, 6, 0),   (0, 0, 0),  (0, -6, 0),  (0, 0, 0),  0.0),
    "coffee":      ((-4, 0, 4),   (-40, 0, -14),   (-78, 0, 0), (-10, -12, 0),   (-16, 0, 0), (0, 6, 0),   (0, 0, 0),  (0, -6, 0),  (0, 0, 0),  2.0),
    "sit_play":    ((-6, 0, 0),   (-54, -8, 12),   (-52, 0, 0), (-54, 8, -12),   (-52, 0, 0), (-78, 5, 0), (78, 0, 0), (-78, -5, 0),(78, 0, 0), 8.0),
    "panic":       ((10, 0, 0),   (-90, -10, -26), (-68, 0, 0), (-90, 10, 26),   (-68, 0, 0), (-8, 8, 0),  (14, 0, 0), (-8, -8, 0), (14, 0, 0),-6.0),
    "shock":       ((12, 0, -4),  (-62, -16, -24), (-52, 0, 0), (-62, 16, 24),   (-52, 0, 0), (-5, 7, 0),  (10, 0, 0), (-5, -7, 0), (10, 0, 0),-7.0),
    "point_right": ((0, 0, -12),  (-12, 12, 0),    (-18, 0, 0), (-78, 10, 36),   (-10, 0, 0), (0, 6, 0),   (0, 0, 0),  (0, -6, 0),  (0, 0, 0),  4.0),
    "point_left":  ((0, 0, 12),   (-78, -10, -36), (-10, 0, 0), (-12, -12, 0),   (-18, 0, 0), (0, 6, 0),   (0, 0, 0),  (0, -6, 0),  (0, 0, 0),  4.0),
    "type":        ((-10, 0, 0),  (-58, -6, 8),    (-54, 0, 0), (-58, 6, -8),    (-54, 0, 0), (-76, 5, 0), (76, 0, 0), (-76, -5, 0),(76, 0, 0), 10.0),
    "reach":       ((-4, 0, -8),  (-12, 12, 0),    (-18, 0, 0), (-88, 8, 28),    (-10, 0, 0), (-8, 6, 0),  (12, 0, 0), (10, -6, 0), (4, 0, 0),  12.0),
    "block":       ((-4, 0, 10),  (-80, -10, -24), (-16, 0, 0), (-42, -16, 16),  (-35, 0, 0), (-12, 7, 0), (18, 0, 0), (14, -7, 0), (4, 0, 0),  10.0),
    "push":        ((-6, 0, 0),   (-82, 4, -6),    (-14, 0, 0), (-82, -4, 6),    (-14, 0, 0), (-22, 5, 0), (24, 0, 0), (18, -5, 0), (6, 0, 0),  16.0),
    "wave_happy":  ((6, 0, 6),    (-14, 14, 0),    (-20, 0, 0), (-130, 14, 24),  (-22, 0, 0), (0, 6, 0),   (0, 0, 0),  (0, -6, 0),  (0, 0, 0),  -2.0),
}


@dataclass
class RiggedStickActor:
    """Articulated zero-jitter 3D stickman with LineArt-compatible solid meshes & face rig."""

    name: str
    role: str
    root: bpy.types.Object
    pelvis: bpy.types.Object
    head: bpy.types.Object
    mouth: bpy.types.Object
    sh_l: bpy.types.Object
    el_l: bpy.types.Object
    sh_r: bpy.types.Object
    el_r: bpy.types.Object
    hip_l: bpy.types.Object
    kn_l: bpy.types.Object
    hip_r: bpy.types.Object
    kn_r: bpy.types.Object
    mug: bpy.types.Object | None = None

    def keyframe(
        self,
        frame: int,
        loc: tuple[float, float, float],
        pose: str = "idle",
        yaw_deg: float = 0.0,
        mouth_open: float = 0.0,
        show_mug: bool = False,
        bob_z: float = 0.0,
    ) -> None:
        p = POSE_TABLE.get(pose, POSE_TABLE["idle"])
        hd_deg, sl, el, sr, er, hl, kl, hr, kr, lean_x = p

        # Keep pelvis resting cleanly ON chair seat top (`seat top 0.44` vs `pelvis world z = 0.08 + 0.56 - 0.10 = 0.54`)
        seat_drop = -0.10 if pose in ("sit_play", "type") else 0.0

        self.root.location = loc
        self.root.rotation_euler = (0.0, 0.0, math.radians(yaw_deg))
        self.root.keyframe_insert("location", frame=frame)
        self.root.keyframe_insert("rotation_euler", frame=frame)

        self.pelvis.location = (0.0, 0.0, 0.56 + seat_drop + bob_z)
        self.pelvis.rotation_euler = (math.radians(lean_x), 0.0, 0.0)
        self.pelvis.keyframe_insert("location", frame=frame)
        self.pelvis.keyframe_insert("rotation_euler", frame=frame)

        self.head.rotation_euler = tuple(math.radians(a) for a in hd_deg)
        self.head.keyframe_insert("rotation_euler", frame=frame)

        # Mouth morph via clean vertical scale (zero flicker!)
        m_scale_z = 0.28 + 0.95 * max(0.0, min(1.0, mouth_open))
        m_scale_x = 1.0 if mouth_open < 0.35 else 0.85
        self.mouth.scale = (m_scale_x, 1.0, m_scale_z)
        self.mouth.keyframe_insert("scale", frame=frame)

        for joint, degs in (
            (self.sh_l, sl), (self.el_l, el),
            (self.sh_r, sr), (self.el_r, er),
            (self.hip_l, hl), (self.kn_l, kl),
            (self.hip_r, hr), (self.kn_r, kr),
        ):
            joint.rotation_euler = tuple(math.radians(a) for a in degs)
            joint.keyframe_insert("rotation_euler", frame=frame)

        if self.mug is not None:
            self.mug.hide_render = not show_mug
            self.mug.hide_viewport = not show_mug
            self.mug.keyframe_insert("hide_render", frame=frame)
            self.mug.keyframe_insert("hide_viewport", frame=frame)


def build_rigged_stickman(
    name: str,
    role: str,
    col_props: bpy.types.Collection,
    col_fx: bpy.types.Collection,
    outfit_rgb: tuple[float, float, float],
) -> RiggedStickActor:
    """Create a polished, smoothly articulated 3D Stickman rig facing local -Y."""
    m_ink = make_toon_mat(f"{name}_Ink", (0.04, 0.05, 0.08), rough=0.8)
    m_outfit = make_toon_mat(f"{name}_Outfit", outfit_rgb, emit=0.22, rough=0.55)
    m_pants = make_toon_mat(f"{name}_Pants", (0.88, 0.91, 0.96), emit=0.18, rough=0.6)
    m_skin = make_toon_mat(f"{name}_Skin", (0.97, 0.86, 0.74), emit=0.26, rough=0.65)
    m_shoe = make_toon_mat(f"{name}_Shoe", (0.16, 0.20, 0.28), rough=0.5)
    m_glass = make_toon_mat(f"{name}_Glasses", (0.05, 0.06, 0.10), rough=0.25)
    m_lens = make_toon_mat(f"{name}_Lens", (0.28, 0.85, 0.98), emit=0.55, rough=0.1)
    m_mouth = make_toon_mat(f"{name}_Mouth", (0.95, 0.36, 0.28), emit=0.35, rough=0.4)
    m_mug = make_toon_mat(f"{name}_SteelMug", (0.78, 0.82, 0.88), emit=0.15, rough=0.25)

    root = _make_empty(f"{name}_Root", col_fx, (0.0, 0.0, 0.0))
    pelvis = _make_empty(f"{name}_Pelvis", col_fx, (0.0, 0.0, 0.56), parent=root)

    # Tapered Smooth Torso, Connected Pelvis Hip-Bridge & Clean Inset Neck
    _make_capsule(f"{name}_PelvisHips", col_props, (-0.085, 0.0, 0.0), (0.085, 0.0, 0.0), 0.036, m_pants, pelvis)
    _make_capsule(f"{name}_Torso", col_props, (0, 0, -0.01), (0, 0, 0.44), 0.072, m_outfit, pelvis)
    _make_capsule(f"{name}_Shoulders", col_props, (-0.14, 0, 0.42), (0.14, 0, 0.42), 0.042, m_outfit, pelvis)
    _make_capsule(f"{name}_Neck", col_props, (0, 0.015, 0.44), (0, 0.015, 0.545), 0.028, m_skin, pelvis)

    # Head Pivot & Solid Rounded Cartoon Head Coin
    head = _make_empty(f"{name}_Head", col_fx, (0.0, 0.0, 0.71), parent=pelvis)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.175, depth=0.11, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    h_obj = bpy.context.active_object
    h_obj.name = f"{name}_HeadCoin"
    h_obj.data.materials.append(m_skin)
    for p in h_obj.data.polygons:
        p.use_smooth = True
    h_obj.parent = head
    _link(h_obj, col_props)

    # Crisp Parented Eyes (clean tiny pill beads slightly proud of -Y face plane!)
    fy = -0.060
    _make_capsule(f"{name}_EyeL", col_fx, (-0.055, fy, 0.015), (-0.055, fy, 0.045), 0.013, m_ink, head)
    _make_capsule(f"{name}_EyeR", col_fx, (0.055, fy, 0.015), (0.055, fy, 0.045), 0.013, m_ink, head)

    # Clean Animated Mouth Sphere/Oval
    mouth = _make_sphere(f"{name}_Mouth", col_fx, (0.0, fy - 0.002, -0.065), 0.028, m_mouth, head, scale=(1.0, 0.35, 0.4))

    # Role Signatures
    if role == "Arjun":
        # Stylized spiky curved hair locks on crown
        _make_capsule(f"{name}_HairL", col_props, (-0.14, -0.01, 0.12), (-0.07, -0.01, 0.23), 0.026, m_ink, head)
        _make_capsule(f"{name}_HairM", col_props, (-0.07, -0.01, 0.23), (0.01, -0.01, 0.16), 0.026, m_ink, head)
        _make_capsule(f"{name}_HairR", col_props, (0.01, -0.01, 0.16), (0.09, -0.01, 0.24), 0.026, m_ink, head)
        _make_capsule(f"{name}_HairE", col_props, (0.09, -0.01, 0.24), (0.14, -0.01, 0.12), 0.026, m_ink, head)
        # Signature sleek rectangular glasses (frames + subtle sky lens)
        gf_y = fy - 0.012
        _make_box(f"{name}_FrameL", col_fx, (-0.058, gf_y, 0.03), (0.088, 0.012, 0.064), m_glass, head)
        _make_box(f"{name}_LensL", col_fx, (-0.058, gf_y - 0.004, 0.03), (0.068, 0.012, 0.044), m_lens, head)
        _make_box(f"{name}_FrameR", col_fx, (0.058, gf_y, 0.03), (0.088, 0.012, 0.064), m_glass, head)
        _make_box(f"{name}_LensR", col_fx, (0.058, gf_y - 0.004, 0.03), (0.068, 0.012, 0.044), m_lens, head)
        _make_box(f"{name}_Bridge", col_fx, (0.0, gf_y, 0.035), (0.034, 0.012, 0.012), m_glass, head)
    elif role == "Karthik":
        # Clean rounded swept hair + signature neat goatee chin beard
        _make_capsule(f"{name}_Hair1", col_props, (-0.15, -0.01, 0.10), (-0.04, -0.01, 0.19), 0.032, m_ink, head)
        _make_capsule(f"{name}_Hair2", col_props, (-0.04, -0.01, 0.19), (0.08, -0.01, 0.18), 0.032, m_ink, head)
        _make_capsule(f"{name}_Hair3", col_props, (0.08, -0.01, 0.18), (0.16, -0.01, 0.09), 0.028, m_ink, head)
        _make_capsule(f"{name}_BeardL", col_fx, (-0.08, fy, -0.12), (0.0, fy, -0.17), 0.016, m_ink, head)
        _make_capsule(f"{name}_BeardR", col_fx, (0.0, fy, -0.17), (0.08, fy, -0.12), 0.016, m_ink, head)
    else:
        # Teen NotRexed pulled-up hoodie arch
        _make_capsule(f"{name}_HoodL", col_props, (-0.18, 0.0, -0.02), (-0.16, 0.0, 0.16), 0.034, m_outfit, head)
        _make_capsule(f"{name}_HoodT", col_props, (-0.16, 0.0, 0.16), (0.16, 0.0, 0.16), 0.036, m_outfit, head)
        _make_capsule(f"{name}_HoodR", col_props, (0.16, 0.0, 0.16), (0.18, 0.0, -0.02), 0.034, m_outfit, head)

    # Articulated Arms
    sh_l = _make_empty(f"{name}_ShoulderL", col_fx, (-0.15, 0.0, 0.42), parent=pelvis)
    _make_capsule(f"{name}_UpperArmL", col_props, (0, 0, 0), (0, 0, -0.24), 0.028, m_outfit, sh_l)
    el_l = _make_empty(f"{name}_ElbowL", col_fx, (0.0, 0.0, -0.24), parent=sh_l)
    _make_capsule(f"{name}_ForearmL", col_props, (0, 0, 0), (0, 0, -0.22), 0.024, m_outfit, el_l)
    hand_l = _make_sphere(f"{name}_HandL", col_props, (0, 0, -0.23), 0.038, m_skin, el_l)

    sh_r = _make_empty(f"{name}_ShoulderR", col_fx, (0.15, 0.0, 0.42), parent=pelvis)
    _make_capsule(f"{name}_UpperArmR", col_props, (0, 0, 0), (0, 0, -0.24), 0.028, m_outfit, sh_r)
    el_r = _make_empty(f"{name}_ElbowR", col_fx, (0.0, 0.0, -0.24), parent=sh_r)
    _make_capsule(f"{name}_ForearmR", col_props, (0, 0, 0), (0, 0, -0.22), 0.024, m_outfit, el_r)
    _make_sphere(f"{name}_HandR", col_props, (0, 0, -0.23), 0.038, m_skin, el_r)

    # Solid Steel Filter-Coffee Tumbler attached cleanly to Karthik's Left Hand!
    mug_obj = None
    if role == "Karthik":
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=18, radius=0.048, depth=0.11,
            location=(0.0, -0.02, -0.05), rotation=(math.radians(108), 0.0, 0.0),
        )
        mug_obj = bpy.context.active_object
        mug_obj.name = f"{name}_CoffeeMug"
        mug_obj.data.materials.append(m_mug)
        mug_obj.parent = hand_l
        _link(mug_obj, col_props)

    # Articulated Legs + Rounded Sneakers
    hip_l = _make_empty(f"{name}_HipL", col_fx, (-0.08, 0.0, 0.0), parent=pelvis)
    _make_capsule(f"{name}_ThighL", col_props, (0, 0, 0), (0, 0, -0.28), 0.030, m_pants, hip_l)
    kn_l = _make_empty(f"{name}_KneeL", col_fx, (0.0, 0.0, -0.28), parent=hip_l)
    _make_capsule(f"{name}_ShinL", col_props, (0, 0, 0), (0, 0, -0.26), 0.026, m_pants, kn_l)
    _make_sphere(f"{name}_ShoeL", col_props, (0, -0.03, -0.26), 0.048, m_shoe, kn_l, scale=(0.85, 1.45, 0.65))

    hip_r = _make_empty(f"{name}_HipR", col_fx, (0.08, 0.0, 0.0), parent=pelvis)
    _make_capsule(f"{name}_ThighR", col_props, (0, 0, 0), (0, 0, -0.28), 0.030, m_pants, hip_r)
    kn_r = _make_empty(f"{name}_KneeR", col_fx, (0.0, 0.0, -0.28), parent=hip_r)
    _make_capsule(f"{name}_ShinR", col_props, (0, 0, 0), (0, 0, -0.26), 0.026, m_pants, kn_r)
    _make_sphere(f"{name}_ShoeR", col_props, (0, -0.03, -0.26), 0.048, m_shoe, kn_r, scale=(0.85, 1.45, 0.65))

    return RiggedStickActor(
        name=name,
        role=role,
        root=root,
        pelvis=pelvis,
        head=head,
        mouth=mouth,
        sh_l=sh_l,
        el_l=el_l,
        sh_r=sh_r,
        el_r=el_r,
        hip_l=hip_l,
        kn_l=kn_l,
        hip_r=hip_r,
        kn_r=kn_r,
        mug=mug_obj,
    )
