import * as THREE from "./lib/three.module.js";
import { CUSTOM_CAST } from "./custom-cast.js";
import { CUSTOM_CAST_SVG } from "./custom-cast-svg.js";

const CACHE = new Map();
const MAX_CACHE = 128;

export const CAST_PRESETS = {
  hero:  { skin: "#f4c29f", skinShadow: "#d49370", shirt: "#1e293b", shirtShadow: "#0f172a", hair: "#161b2e", hairHi: "#3b4c7a", eyeColor: "#2563eb", rim: "#7dd3fc" },
  rival: { skin: "#f0ba94", skinShadow: "#cc8864", shirt: "#991b1b", shirtShadow: "#450a0a", hair: "#4a1c12", hairHi: "#9a3412", eyeColor: "#ef4444", rim: "#fca5a5" },
  boss:  { skin: "#e8b08a", skinShadow: "#c0805c", shirt: "#334155", shirtShadow: "#1e293b", hair: "#3f3f46", hairHi: "#71717a", eyeColor: "#475569", rim: "#cbd5e1", glasses: true },
  gamer: { skin: "#f7c9a6", skinShadow: "#d69874", shirt: "#065f46", shirtShadow: "#022c22", hair: "#2e1065", hairHi: "#6d28d9", eyeColor: "#06b6d4", rim: "#5eead4", headphones: true },
};

function drawHandDrawnAnime(g, o) {
  const ink = "#16111c";
  const skin = o.skin || "#f4c29f";
  const skinSh = o.skinShadow || "#d28f6c";
  const coat = o.shirt || "#1e293b";
  const coatSh = o.shirtShadow || "#0f172a";
  const hair = o.hair || "#161b2e";
  const hairHi = o.hairHi || "#3b4c7a";
  const rim = o.rim || "#7dd3fc";

  g.lineCap = "round";
  g.lineJoin = "round";

  // 1) BACK HAIR (Depth layer behind neck)
  g.fillStyle = hair;
  g.strokeStyle = ink;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(195, 310);
  g.bezierCurveTo(175, 410, 188, 470, 215, 495);
  g.lineTo(385, 495);
  g.bezierCurveTo(412, 470, 425, 410, 405, 310);
  g.closePath();
  g.fill();
  g.stroke();

  // 2) SHOULDERS & ANATOMICAL TORSO (Curved jacket + directional lighting)
  const coatGrad = g.createLinearGradient(150, 480, 450, 960);
  coatGrad.addColorStop(0, coat);
  coatGrad.addColorStop(0.55, coat);
  coatGrad.addColorStop(1, coatSh);

  g.fillStyle = coatGrad;
  g.strokeStyle = ink;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(240, 475);
  g.bezierCurveTo(175, 490, 140, 535, 132, 625);
  g.lineTo(118, 960);
  g.lineTo(482, 960);
  g.lineTo(468, 625);
  g.bezierCurveTo(460, 535, 425, 490, 360, 475);
  g.closePath();
  g.fill();
  g.stroke();

  // Deep shadow on right side of jacket + fabric folds
  g.fillStyle = "rgba(10, 8, 20, 0.34)";
  g.beginPath();
  g.moveTo(355, 480);
  g.bezierCurveTo(415, 498, 455, 545, 464, 625);
  g.lineTo(478, 956);
  g.lineTo(345, 956);
  g.bezierCurveTo(365, 760, 375, 600, 355, 480);
  g.closePath();
  g.fill();

  // Inner shirt + subtle chest shadow
  const shirtGrad = g.createLinearGradient(250, 475, 350, 680);
  shirtGrad.addColorStop(0, "#f8fafc");
  shirtGrad.addColorStop(1, "#cbd5e1");
  g.fillStyle = shirtGrad;
  g.beginPath();
  g.moveTo(252, 478);
  g.quadraticCurveTo(300, 635, 348, 478);
  g.closePath();
  g.fill();
  g.stroke();

  // Jacket lapels (sharp hand-drawn anime collar)
  g.fillStyle = coat;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(240, 475); g.lineTo(212, 565); g.lineTo(248, 575); g.lineTo(298, 645); g.lineTo(252, 478); g.closePath();
  g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(360, 475); g.lineTo(388, 565); g.lineTo(352, 575); g.lineTo(302, 645); g.lineTo(348, 478); g.closePath();
  g.fill(); g.stroke();

  // Clothing fold crease lines
  g.strokeStyle = "rgba(15, 10, 25, 0.45)";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(185, 620); g.quadraticCurveTo(195, 720, 175, 830);
  g.moveTo(415, 630); g.quadraticCurveTo(400, 740, 420, 860);
  g.stroke();

  // Rim light along left shoulder
  g.strokeStyle = rim;
  g.lineWidth = 5;
  g.globalAlpha = 0.7;
  g.beginPath();
  g.moveTo(234, 482);
  g.bezierCurveTo(178, 496, 146, 538, 138, 625);
  g.stroke();
  g.globalAlpha = 1;

  // 3) HEAD GROUP
  g.save();
  g.translate(300, 325);
  g.rotate(((o.headTilt || 0) * Math.PI) / 180);

  // Neck + cast shadow from chin
  g.fillStyle = skin;
  g.strokeStyle = ink;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-34, 98); g.lineTo(-38, 168); g.quadraticCurveTo(0, 195, 38, 168); g.lineTo(34, 98);
  g.closePath();
  g.fill(); g.stroke();

  // Deep triangular chin shadow on neck
  g.fillStyle = skinSh;
  g.beginPath();
  g.moveTo(-33, 100); g.quadraticCurveTo(0, 152, 33, 100); g.closePath();
  g.fill();

  // Ears
  for (const sx of [-1, 1]) {
    g.fillStyle = sx === 1 ? skinSh : skin;
    g.beginPath();
    g.ellipse(sx * 102, 22, 16, 26, sx * 0.15, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }

  // Smooth Curved Anime Face (Soft Radial Gradient)
  const faceGrad = g.createRadialGradient(-35, -15, 15, 15, 25, 145);
  faceGrad.addColorStop(0, skin);
  faceGrad.addColorStop(0.72, skin);
  faceGrad.addColorStop(1, skinSh);

  g.fillStyle = faceGrad;
  g.strokeStyle = ink;
  g.lineWidth = 6.5;
  g.beginPath();
  g.moveTo(-102, -32);
  g.bezierCurveTo(-104, 38, -82, 85, -18, 122);
  g.quadraticCurveTo(0, 132, 18, 122);
  g.bezierCurveTo(82, 85, 104, 38, 102, -32);
  g.bezierCurveTo(102, -112, -102, -112, -102, -32);
  g.closePath();
  g.fill();
  g.stroke();

  // Right-side cheek shadow (directional light from left)
  g.fillStyle = "rgba(165, 92, 65, 0.22)";
  g.beginPath();
  g.moveTo(65, -30);
  g.bezierCurveTo(98, 25, 78, 82, 15, 118);
  g.bezierCurveTo(60, 75, 72, 22, 65, -30);
  g.closePath();
  g.fill();

  // Soft anime cheek blush
  for (const sx of [-1, 1]) {
    const blush = g.createRadialGradient(sx * 56, 48, 2, sx * 56, 48, 26);
    blush.addColorStop(0, "rgba(244, 114, 128, 0.28)");
    blush.addColorStop(1, "rgba(244, 114, 128, 0)");
    g.fillStyle = blush;
    g.beginPath(); g.ellipse(sx * 56, 48, 26, 14, 0, 0, Math.PI * 2); g.fill();
  }

  // Subtle Anime Nose + shadow
  g.strokeStyle = ink; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(-2, 34); g.lineTo(-7, 46); g.lineTo(1, 49); g.stroke();
  g.fillStyle = skinSh;
  g.beginPath(); g.moveTo(0, 35); g.lineTo(8, 47); g.lineTo(1, 49); g.closePath(); g.fill();

  // 4) MULTI-LAYER EXPRESSIVE ANIME EYES
  if ((o.blink || 0) > 0.6) {
    g.strokeStyle = ink; g.lineWidth = 7;
    g.beginPath();
    g.moveTo(-72, 16); g.quadraticCurveTo(-48, 24, -22, 14);
    g.moveTo(22, 14); g.quadraticCurveTo(48, 24, 72, 16);
    g.stroke();
  } else {
    for (const sx of [-1, 1]) {
      const ex = sx * 48, ey = 14;
      // Sclera + top eyelid shadow
      g.fillStyle = "#ffffff";
      g.beginPath(); g.ellipse(ex, ey, 26, 21, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(100, 116, 139, 0.28)";
      g.beginPath(); g.ellipse(ex, ey - 10, 25, 11, 0, 0, Math.PI * 2); g.fill();

      // Iris Gradient
      const iris = g.createLinearGradient(ex, ey - 16, ex, ey + 18);
      iris.addColorStop(0, "#0f172a");
      iris.addColorStop(0.45, o.eyeColor || "#2563eb");
      iris.addColorStop(1, "#bae6fd");
      g.fillStyle = iris;
      g.beginPath(); g.ellipse(ex, ey + 2, 15, 18, 0, 0, Math.PI * 2); g.fill();

      // Pupil
      g.fillStyle = "#090910";
      g.beginPath(); g.ellipse(ex, ey + 3, 6.5, 8.5, 0, 0, Math.PI * 2); g.fill();

      // Specular Catchlights
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(ex - 7, ey - 6, 5.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(ex + 6, ey + 8, 2.5, 0, Math.PI * 2); g.fill();

      // Thick expressive upper lash + thin lower lash + eyelid crease
      g.strokeStyle = ink; g.lineWidth = 8.5;
      g.beginPath(); g.moveTo(ex - sx * 27, ey - 2); g.quadraticCurveTo(ex, ey - 22, ex + sx * 28, ey + 1); g.stroke();
      g.lineWidth = 2.8;
      g.beginPath(); g.moveTo(ex - sx * 18, ey + 20); g.quadraticCurveTo(ex, ey + 23, ex + sx * 16, ey + 19); g.stroke();
      g.beginPath(); g.moveTo(ex - sx * 20, ey - 22); g.quadraticCurveTo(ex, ey - 30, ex + sx * 18, ey - 20); g.stroke();
    }
  }

  // Glasses
  if (o.glasses) {
    g.strokeStyle = "#111827"; g.lineWidth = 5;
    g.fillStyle = "rgba(186, 230, 253, 0.16)";
    g.beginPath(); g.roundRect(-78, -8, 62, 42, 8); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(16, -8, 62, 42, 8); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-16, 10); g.lineTo(16, 10); g.stroke();
  }

  // Mouth
  g.strokeStyle = ink; g.lineWidth = 5.5;
  g.beginPath();
  if (o.expr === "shock") {
    g.fillStyle = "#7f1d1d";
    g.ellipse(0, 78, 17, 23, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (o.expr === "grin") {
    g.fillStyle = "#ffffff";
    g.moveTo(-26, 72); g.quadraticCurveTo(0, 96, 26, 72); g.quadraticCurveTo(0, 76, -26, 72);
    g.closePath(); g.fill(); g.stroke();
  } else if (o.expr === "nervous") {
    g.moveTo(-20, 82); g.quadraticCurveTo(0, 70, 20, 82); g.stroke();
  } else {
    g.moveTo(-18, 76); g.quadraticCurveTo(0, 85, 20, 74); g.stroke();
  }

  // 5) CAST SHADOW FROM HAIR BANGS ON FOREHEAD
  g.fillStyle = "rgba(145, 78, 56, 0.28)";
  g.beginPath();
  g.moveTo(-98, -12); g.quadraticCurveTo(-55, 8, -25, -18);
  g.quadraticCurveTo(5, 10, 35, -18); g.quadraticCurveTo(70, 6, 98, -12);
  g.lineTo(98, -60); g.lineTo(-98, -60); g.closePath();
  g.fill();

  // 6) LAYERED CURVED ANIME HAIR + GLOSSY HIGHLIGHT HALO
  const hairGrad = g.createLinearGradient(-110, -150, 110, 40);
  hairGrad.addColorStop(0, hairHi);
  hairGrad.addColorStop(0.4, hair);
  hairGrad.addColorStop(1, "#090a12");

  g.fillStyle = hairGrad;
  g.strokeStyle = ink;
  g.lineWidth = 6.5;
  g.beginPath();
  g.moveTo(-116, 22);
  g.bezierCurveTo(-136, -55, -112, -138, -25, -152);
  g.bezierCurveTo(65, -162, 134, -105, 118, 22);
  g.bezierCurveTo(108, -12, 92, -32, 74, 8);
  g.bezierCurveTo(66, -24, 52, -48, 28, -4);
  g.bezierCurveTo(15, -36, 0, -56, -16, 4);
  g.bezierCurveTo(-34, -32, -52, -48, -68, 6);
  g.bezierCurveTo(-84, -24, -100, -18, -116, 22);
  g.closePath();
  g.fill();
  g.stroke();

  // Anime Hair Specular Halo (Curved light band)
  g.strokeStyle = rim;
  g.globalAlpha = 0.42;
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(-78, -68);
  g.bezierCurveTo(-35, -92, 25, -94, 72, -66);
  g.stroke();
  g.globalAlpha = 1;

  g.restore();
}

export function getCharacterTexture(opts = {}, styleMode = "cartoon") {
  const role = opts.role || "hero";
  if (CUSTOM_CAST_SVG[role]) {
    const svgKey = "svg|" + role + "|" + (opts.facing || 1);
    if (CACHE.has(svgKey)) return CACHE.get(svgKey);
    const canvas = document.createElement("canvas");
    canvas.width = 600; canvas.height = 1000;
    const g = canvas.getContext("2d");
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const img = new Image();
    img.onload = () => {
      g.clearRect(0, 0, 600, 1000);
      g.save();
      if (opts.facing === -1) { g.translate(600, 0); g.scale(-1, 1); }
      g.drawImage(img, 0, 0, 600, 1000);
      g.restore();
      tex.needsUpdate = true;
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(CUSTOM_CAST_SVG[role]);
    CACHE.set(svgKey, tex);
    return tex;
  }

  const preset = CAST_PRESETS[role] || CAST_PRESETS.hero;
  const saved = CUSTOM_CAST[role] || {};
  const merged = { ...preset, ...opts, ...saved };

  const key = styleMode + "|" + JSON.stringify(merged);
  if (CACHE.has(key)) return CACHE.get(key);

  const canvas = document.createElement("canvas");
  canvas.width = 600; canvas.height = 1000;
  const g = canvas.getContext("2d");
  if (merged.facing === -1) { g.translate(600, 0); g.scale(-1, 1); }
  drawHandDrawnAnime(g, merged);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  if (CACHE.size >= MAX_CACHE) {
    const oldest = CACHE.keys().next().value;
    CACHE.get(oldest).dispose();
    CACHE.delete(oldest);
  }
  CACHE.set(key, tex);
  return tex;
}
