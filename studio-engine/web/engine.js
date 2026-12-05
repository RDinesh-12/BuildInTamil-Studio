import * as THREE from "./lib/three.module.js";
import { STYLE_CONFIG, LIGHT_PRESETS } from "./styles.js";
import { buildWorld } from "./worlds.js";
import { getCharacterTexture } from "./cast.js";
import { drawOverlayFX } from "./fx.js";
import * as STORY from "./story.js";

const W = 1080, H = 1920;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const fxCanvas = document.createElement("canvas");
fxCanvas.width = W; fxCanvas.height = H;
fxCanvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;";
document.body.appendChild(fxCanvas);
const fxCtx = fxCanvas.getContext("2d");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 300);

const hemi = new THREE.HemisphereLight("#ffffff", "#666666", 1.0);
const sun = new THREE.DirectionalLight("#fff5e0", 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
const rim = new THREE.DirectionalLight("#a8d8ff", 0.5);
scene.add(hemi, sun, rim);

let currentWorldKey = "";
let worldGroup = null;
const actorPool = [];

function ensureWorld(preset, styleMode) {
  const key = preset + "|" + styleMode;
  if (key === currentWorldKey) return;
  if (worldGroup) scene.remove(worldGroup);
  worldGroup = buildWorld(preset, styleMode);
  scene.add(worldGroup);
  currentWorldKey = key;
}

function getActorMesh(index) {
  while (actorPool.length <= index) {
    const geo = new THREE.PlaneGeometry(1.65, 2.75);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    actorPool.push(mesh);
  }
  return actorPool[index];
}

window.renderFrame = function renderFrame(f, overrideCfg = null) {
  const S = STORY.shotAt(f);
  const styleMode = overrideCfg?.styleMode || STORY.DEFAULT_STYLE || "anime";
  const worldPreset = overrideCfg?.world || STORY.DEFAULT_WORLD || "devRoom";
  const mood = overrideCfg?.mood || S.mood || "day";

  ensureWorld(worldPreset, styleMode);

  // Lighting
  const L = LIGHT_PRESETS[mood] || LIGHT_PRESETS.day;
  const ST = STYLE_CONFIG[styleMode] || STYLE_CONFIG.cartoon;
  scene.background = new THREE.Color(L.bg);
  scene.fog = new THREE.Fog(L.fog, 14, 70);
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180;
  sun.position.set(Math.cos(el) * Math.sin(az) * 20, Math.sin(el) * 20, Math.cos(el) * Math.cos(az) * 20);
  rim.intensity = ST.rimIntensity;
  rim.position.set(-sun.position.x, 8, -sun.position.z);

  // Camera
  const cam = STORY.camAt(f);
  camera.fov = cam.fov || 36;
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.look);
  camera.updateProjectionMatrix();

  // Actors
  actorPool.forEach((m) => (m.visible = false));
  const actors = STORY.actorsAt(f, styleMode);
  actors.forEach((a, i) => {
    const mesh = getActorMesh(i);
    mesh.visible = true;
    mesh.material.map = getCharacterTexture(a.opts, styleMode);
    mesh.position.set(a.x, a.y, a.z);
    mesh.lookAt(camera.position.x, mesh.position.y, camera.position.z);
  });

  renderer.render(scene, camera);
  drawOverlayFX(fxCtx, W, H, f, STORY.fxAt(f, styleMode), styleMode);
};

window.TOTAL_FRAMES = STORY.TOTAL;
window.ready = true;
window.renderFrame(0);
