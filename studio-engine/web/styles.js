import * as THREE from "./lib/three.module.js";

// Pre-baked 1D gradient textures for fast GPU cel-shading (zero shader recompile)
function makeGradient(steps) {
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => {
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = Math.round(v * 255);
    data[i * 4 + 3] = 255;
  });
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export const GRADIENTS = {
  cartoon: makeGradient([0.55, 1.0]),             // 2-step clean toon
  anime:   makeGradient([0.28, 0.68, 1.0]),       // 3-step dramatic anime cel
};

export const STYLE_CONFIG = {
  cartoon: {
    ink: "#241726",
    outlineScale: 1.035,
    sat: 1.12,
    contrast: 1.05,
    rimIntensity: 0.2,
    vig: 0.22,
  },
  anime: {
    ink: "#0b0b12",
    outlineScale: 1.022,
    sat: 1.28,
    contrast: 1.18,
    rimIntensity: 0.95,
    vig: 0.34,
  },
};

export const LIGHT_PRESETS = {
  day:      { sky: "#8ec5fc", ground: "#7b8a64", sun: "#fff5e0", sunI: 2.4, hemi: 1.1, fog: "#c8e0f8", bg: "#6fb3f2", az: 135, el: 48 },
  golden:   { sky: "#b892c8", ground: "#6b483a", sun: "#ffae60", sunI: 2.9, hemi: 0.9, fog: "#f0b484", bg: "#e89d6b", az: 20,  el: 12 },
  twilight: { sky: "#4b528c", ground: "#2c243b", sun: "#ff7266", sunI: 1.8, hemi: 0.8, fog: "#5e5682", bg: "#2b2f5c", az: 345, el: 7  },
  night:    { sky: "#18223d", ground: "#0f1424", sun: "#7aa8ff", sunI: 1.2, hemi: 0.55,fog: "#151d36", bg: "#0c1122", az: 210, el: 30 },
  dawn:     { sky: "#7da8cc", ground: "#5c524a", sun: "#ffd085", sunI: 2.3, hemi: 1.0, fog: "#d6bfb0", bg: "#6b8fb8", az: 75,  el: 15 },
};
