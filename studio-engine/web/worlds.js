import * as THREE from "./lib/three.module.js";
import { GRADIENTS, STYLE_CONFIG } from "./styles.js";
import { CUSTOM_WORLD } from "./custom-world.js";

function toonMat(color, styleMode) {
  return new THREE.MeshToonMaterial({ color, gradientMap: GRADIENTS[styleMode] || GRADIENTS.cartoon });
}

function addOutlinedMesh(parent, geo, color, pos, rot, styleMode, emissive = false) {
  const cfg = STYLE_CONFIG[styleMode] || STYLE_CONFIG.cartoon;
  const mat = emissive
    ? new THREE.MeshBasicMaterial({ color })
    : toonMat(color, styleMode);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
  if (rot) mesh.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  mesh.castShadow = !emissive;
  mesh.receiveShadow = !emissive;

  if (!emissive) {
    const out = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cfg.ink, side: THREE.BackSide }));
    out.scale.setScalar(cfg.outlineScale);
    mesh.add(out);
  }
  parent.add(mesh);
  return mesh;
}

function addOutlinedBox(parent, w, h, d, color, pos, styleMode) {
  return addOutlinedMesh(parent, new THREE.BoxGeometry(w, h, d), color, pos, null, styleMode, false);
}

export function buildFromBlueprint(bp, styleMode = "anime") {
  const root = new THREE.Group();
  const objs = Array.isArray(bp?.objects) ? bp.objects : [];

  for (const o of objs) {
    const s = o.size || [1, 1, 1];
    let geo;
    if (o.type === "cylinder") geo = new THREE.CylinderGeometry(s[0] ?? 0.5, s[1] ?? s[0] ?? 0.5, s[2] ?? 1, 16);
    else if (o.type === "sphere") geo = new THREE.SphereGeometry(s[0] ?? 0.8, 16, 12);
    else if (o.type === "cone") geo = new THREE.ConeGeometry(s[0] ?? 0.8, s[1] ?? 1.6, 16);
    else if (o.type === "torus") geo = new THREE.TorusGeometry(s[0] ?? 1, s[1] ?? 0.25, 10, 24);
    else geo = new THREE.BoxGeometry(s[0] ?? 1, s[1] ?? 1, s[2] ?? 1);

    addOutlinedMesh(root, geo, o.color || "#94a3b8", o.pos || [0, 0, 0], o.rot || [0, 0, 0], styleMode, Boolean(o.emissive));
  }
  return root;
}

export function buildWorld(preset = "devRoom", styleMode = "cartoon") {
  if (preset === "aiCustom") return buildFromBlueprint(CUSTOM_WORLD, styleMode);

  const root = new THREE.Group();
  if (preset === "devRoom") {
    addOutlinedBox(root, 14, 0.4, 12, "#d8c3a5", [0, -0.2, 0], styleMode);
    addOutlinedBox(root, 14, 8, 0.4, "#2b3448", [0, 3.8, -4.5], styleMode);
    addOutlinedBox(root, 5.2, 0.25, 2.2, "#8d5b4c", [0, 1.5, -1.8], styleMode);
    addOutlinedBox(root, 0.25, 1.5, 2.0, "#5c3a30", [-2.3, 0.75, -1.8], styleMode);
    addOutlinedBox(root, 0.25, 1.5, 2.0, "#5c3a30", [2.3, 0.75, -1.8], styleMode);
    addOutlinedBox(root, 2.1, 1.2, 0.12, "#111827", [-0.9, 2.4, -2.1], styleMode);
    addOutlinedBox(root, 1.7, 1.0, 0.12, "#111827", [1.2, 2.35, -2.0], styleMode);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.0), new THREE.MeshBasicMaterial({ color: "#38bdf8" }));
    scr.position.set(-0.9, 2.4, -2.03); root.add(scr);
    addOutlinedBox(root, 0.28, 0.35, 0.28, "#f8fafc", [1.8, 1.8, -1.2], styleMode);
  } else if (preset === "animeStreet") {
    addOutlinedBox(root, 10, 0.4, 40, "#2d323e", [0, -0.2, -10], styleMode);
    addOutlinedBox(root, 4, 0.6, 40, "#8c93a3", [-7, 0.0, -10], styleMode);
    addOutlinedBox(root, 4, 0.6, 40, "#8c93a3", [7, 0.0, -10], styleMode);
    for (let i = 0; i < 6; i++) {
      const z = -2 - i * 6.5;
      addOutlinedBox(root, 5, 8 + (i % 3) * 3, 5, i % 2 ? "#e2d9c8" : "#cbd5e1", [-9.5, 4, z], styleMode);
      addOutlinedBox(root, 5, 9 + ((i + 1) % 3) * 2.5, 5, i % 2 ? "#d6cfc2" : "#94a3b8", [9.5, 4.5, z], styleMode);
      const neon = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.9), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ff2e63" : "#08d9d6" }));
      neon.position.set(-6.8, 4.2, z + 1.5); root.add(neon);
    }
  } else {
    addOutlinedBox(root, 30, 0.6, 8, "#b08968", [0, -0.3, 0], styleMode);
    addOutlinedBox(root, 60, 0.4, 60, "#588157", [0, -2.5, -18], styleMode);
    addOutlinedBox(root, 8, 6, 8, "#e9d8a6", [-10, 1.5, -10], styleMode);
    addOutlinedBox(root, 9, 8, 9, "#ee9b00", [11, 2.5, -12], styleMode);
  }
  return root;
}
