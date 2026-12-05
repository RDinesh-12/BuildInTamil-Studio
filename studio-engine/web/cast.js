import * as THREE from "./lib/three.module.js";

const CACHE = new Map();
const MAX_CACHE = 128;

export const CAST_PRESETS = {
  hero:  { skin: "#f5c7a3", shirt: "#2563eb", hair: "#111827", eyeColor: "#2563eb", glasses: false },
  rival: { skin: "#f0be99", shirt: "#dc2626", hair: "#7c2d12", eyeColor: "#ef4444", glasses: false },
  boss:  { skin: "#e6b38e", shirt: "#1f2937", hair: "#4b5563", eyeColor: "#374151", glasses: true  },
  gamer: { skin: "#f8cfb0", shirt: "#10b981", hair: "#312e81", eyeColor: "#06b6d4", headphones: true },
};

function drawProp(g, prop, ink) {
  if (!prop) return;
  g.save();
  g.strokeStyle = ink; g.lineWidth = 8;
  if (prop === "coffee") {
    g.fillStyle = "#f8fafc";
    g.beginPath(); g.roundRect(410, 540, 68, 82, 12); g.fill(); g.stroke();
    g.beginPath(); g.arc(482, 580, 18, -Math.PI / 2, Math.PI / 2); g.stroke();
  } else if (prop === "laptop") {
    g.fillStyle = "#94a3b8";
    g.beginPath(); g.roundRect(140, 560, 180, 115, 10); g.fill(); g.stroke();
    g.fillStyle = "#38bdf8";
    g.fillRect(156, 576, 148, 82);
  } else if (prop === "katana") {
    g.fillStyle = "#e2e8f0";
    g.beginPath(); g.moveTo(445, 580); g.lineTo(575, 220); g.lineTo(558, 212); g.lineTo(432, 572); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#111827";
    g.fillRect(424, 570, 26, 68); g.strokeRect(424, 570, 26, 68);
  }
  g.restore();
}

function drawCartoonChar(g, o) {
  const ink = "#241726";
  const skin = o.skin || "#f3c19d";
  const shirt = o.shirt || "#3b82f6";
  g.lineCap = "round"; g.lineJoin = "round";

  // Legs
  g.strokeStyle = ink; g.lineWidth = 14;
  const step = Math.sin((o.step || 0) * Math.PI * 2) * 28;
  g.beginPath(); g.moveTo(260, 740); g.lineTo(250 - step, 930); g.stroke();
  g.beginPath(); g.moveTo(340, 740); g.lineTo(350 + step, 930); g.stroke();

  // Torso
  g.fillStyle = shirt; g.strokeStyle = ink; g.lineWidth = 14;
  g.beginPath(); g.roundRect(215, 470, 170, 290, 65); g.fill(); g.stroke();

  // Arms
  const armY = o.pose === "up" ? 360 : o.pose === "cheek" ? 410 : 610;
  g.beginPath(); g.moveTo(220, 520); g.quadraticCurveTo(140, 540, 150, armY); g.stroke();
  g.beginPath(); g.moveTo(380, 520); g.quadraticCurveTo(460, 540, 450, armY); g.stroke();

  // Bean Head
  g.save();
  g.translate(300, 340);
  g.rotate(((o.headTilt || 0) * Math.PI) / 180);
  g.fillStyle = skin; g.beginPath(); g.ellipse(0, 0, 125, 138, 0, 0, Math.PI * 2); g.fill(); g.stroke();

  // Hair cap
  g.fillStyle = o.hair || "#2a1f2d";
  g.beginPath(); g.arc(0, -32, 122, Math.PI * 1.05, Math.PI * -0.05); g.closePath(); g.fill(); g.stroke();

  // Headphones
  if (o.headphones) {
    g.strokeStyle = "#ef4444"; g.lineWidth = 14;
    g.beginPath(); g.arc(0, -10, 132, Math.PI * 1.05, Math.PI * -0.05); g.stroke();
    g.fillStyle = "#111827"; g.strokeStyle = ink; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-142, -25, 26, 70, 12); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(116, -25, 26, 70, 12); g.fill(); g.stroke();
  }

  // Eyes
  const blink = o.blink || 0;
  g.fillStyle = ink; g.strokeStyle = ink;
  if (blink > 0.6) {
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(-62, -5); g.lineTo(-22, -5); g.moveTo(22, -5); g.lineTo(62, -5); g.stroke();
  } else {
    g.beginPath(); g.ellipse(-42, -5, 13, 18, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(42, -5, 13, 18, 0, 0, Math.PI * 2); g.fill();
  }

  // Glasses
  if (o.glasses) {
    g.strokeStyle = ink; g.lineWidth = 7;
    g.strokeRect(-72, -26, 56, 38); g.strokeRect(16, -26, 56, 38);
    g.beginPath(); g.moveTo(-16, -8); g.lineTo(16, -8); g.stroke();
  }

  // Mouth
  g.lineWidth = 10; g.beginPath();
  if (o.expr === "shock") { g.fillStyle = "#4a192c"; g.ellipse(0, 52, 26, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (o.expr === "grin") { g.fillStyle = "#fff"; g.arc(0, 38, 38, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
  else if (o.expr === "nervous") { g.moveTo(-30, 55); g.quadraticCurveTo(0, 35, 30, 55); g.stroke(); }
  else { g.arc(0, 40, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  g.restore();

  drawProp(g, o.prop, ink);
}

function drawAnimeChar(g, o) {
  const ink = "#0b0b12";
  const skin = o.skin || "#ffe0c8";
  const jacket = o.shirt || "#1e293b";
  const hair = o.hair || "#111827";
  g.lineCap = "round"; g.lineJoin = "round";

  // Anime Jacket + Collar
  g.fillStyle = jacket; g.strokeStyle = ink; g.lineWidth = 10;
  g.beginPath(); g.moveTo(190, 930); g.lineTo(210, 480); g.lineTo(390, 480); g.lineTo(410, 930); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f8fafc";
  g.beginPath(); g.moveTo(260, 480); g.lineTo(300, 610); g.lineTo(340, 480); g.closePath(); g.fill(); g.stroke();

  // Head
  g.save();
  g.translate(300, 330);
  g.rotate(((o.headTilt || 0) * Math.PI) / 180);
  g.fillStyle = skin;
  g.beginPath(); g.rect(-26, 95, 52, 60); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(-105, -20); g.lineTo(-98, 55); g.lineTo(0, 128); g.lineTo(98, 55); g.lineTo(105, -20);
  g.arc(0, -20, 105, 0, Math.PI, true);
  g.closePath(); g.fill(); g.stroke();

  // Eyes
  if ((o.blink || 0) > 0.6) {
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(-72, 10); g.lineTo(-22, 14); g.moveTo(22, 14); g.lineTo(72, 10); g.stroke();
  } else {
    for (const sx of [-1, 1]) {
      g.fillStyle = "#ffffff";
      g.beginPath(); g.ellipse(sx * 46, 12, 26, 20, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = o.eyeColor || "#2563eb";
      g.beginPath(); g.ellipse(sx * 46, 14, 15, 17, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#0b0b12";
      g.beginPath(); g.arc(sx * 46, 16, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(sx * 46 - 6, 7, 5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 9;
      g.beginPath(); g.moveTo(sx * 72, 2); g.quadraticCurveTo(sx * 46, -12, sx * 20, 4); g.stroke();
    }
  }

  if (o.glasses) {
    g.strokeStyle = ink; g.lineWidth = 6;
    g.strokeRect(-76, -8, 60, 38); g.strokeRect(16, -8, 60, 38);
    g.beginPath(); g.moveTo(-16, 10); g.lineTo(16, 10); g.stroke();
  }

  // Layered Anime Hair
  g.fillStyle = hair; g.strokeStyle = ink; g.lineWidth = 9;
  g.beginPath();
  g.moveTo(-125, 10); g.lineTo(-132, -85); g.lineTo(-65, -145); g.lineTo(15, -155);
  g.lineTo(110, -110); g.lineTo(128, 10); g.lineTo(92, -35); g.lineTo(65, 5);
  g.lineTo(35, -48); g.lineTo(5, 8); g.lineTo(-30, -45); g.lineTo(-70, 5); g.lineTo(-95, -35);
  g.closePath(); g.fill(); g.stroke();

  // Mouth
  g.lineWidth = 7; g.beginPath();
  if (o.expr === "shock") { g.fillStyle = "#7f1d1d"; g.ellipse(0, 74, 20, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (o.expr === "grin") { g.fillStyle = "#fff"; g.moveTo(-26, 68); g.quadraticCurveTo(0, 96, 26, 68); g.closePath(); g.fill(); g.stroke(); }
  else { g.moveTo(-18, 74); g.quadraticCurveTo(0, 82, 18, 72); g.stroke(); }
  g.restore();

  drawProp(g, o.prop, ink);
}

export function getCharacterTexture(opts = {}, styleMode = "cartoon") {
  const preset = CAST_PRESETS[opts.role] || {};
  const merged = { ...preset, ...opts };
  const key = styleMode + "|" + JSON.stringify(merged);
  if (CACHE.has(key)) return CACHE.get(key);

  const canvas = document.createElement("canvas");
  canvas.width = 600; canvas.height = 1000;
  const g = canvas.getContext("2d");

  if (merged.facing === -1) { g.translate(600, 0); g.scale(-1, 1); }
  if (styleMode === "anime") drawAnimeChar(g, merged);
  else drawCartoonChar(g, merged);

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
