function wrapLines(ctx, text, maxW) {
  const words = String(text || "").trim().split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur); cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

export function drawOverlayFX(ctx, W, H, f, fxList = [], styleMode = "cartoon") {
  ctx.clearRect(0, 0, W, H);

  for (const fx of fxList) {
    ctx.save();
    if (fx.type === "speedlines") {
      const cx = W * (fx.cx ?? 0.5), cy = H * (fx.cy ?? 0.45);
      const count = fx.count || 64;
      ctx.strokeStyle = fx.color || (styleMode === "anime" ? "rgba(255,255,255,0.85)" : "rgba(36,23,38,0.5)");
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + Math.sin(f * 1.7 + i) * 0.04;
        const r1 = 260 + ((i * 73 + f * 41) % 240);
        const r2 = Math.max(W, H) * 0.95;
        ctx.lineWidth = 2 + ((i * 19 + f) % 6);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.stroke();
      }
    } else if (fx.type === "impact") {
      ctx.fillStyle = fx.invert ? "#000000" : "#ffffff";
      ctx.globalAlpha = fx.alpha ?? 0.9;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = fx.invert ? "#ffffff" : "#000000";
      ctx.lineWidth = 14;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + f * 0.3;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + Math.cos(ang) * 140, H * 0.45 + Math.sin(ang) * 140);
        ctx.lineTo(W * 0.5 + Math.cos(ang) * 1100, H * 0.45 + Math.sin(ang) * 1100);
        ctx.stroke();
      }
    } else if (fx.type === "rain") {
      ctx.strokeStyle = "rgba(180,220,255,0.45)";
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 90; i++) {
        const x = ((i * 137 + f * 14) % (W + 200)) - 100;
        const y = ((i * 211 + f * 58) % (H + 200)) - 100;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 65); ctx.stroke();
      }
    } else if (fx.type === "sakura" || fx.type === "confetti") {
      const cols = fx.type === "sakura"
        ? ["#ffb7c5", "#ff9eb5", "#ffd6e0"]
        : ["#ff4d6d", "#ffd166", "#06d6a0", "#118ab2"];
      for (let i = 0; i < 36; i++) {
        const x = ((i * 193 + f * (5 + (i % 4))) % (W + 80)) - 40;
        const y = ((i * 149 + f * (7 + (i % 5))) % (H + 80)) - 40;
        ctx.translate(x, y); ctx.rotate((f * 0.08 + i) % 6.28);
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    } else if (fx.type === "flash") {
      ctx.fillStyle = fx.color || "#ffffff";
      ctx.globalAlpha = Math.max(0, Math.min(1, fx.alpha || 0));
      ctx.fillRect(0, 0, W, H);
    } else if (fx.type === "subtitle" && fx.text) {
      // Viral YouTube Shorts Kinetic Caption (Safe-zone Y = 74% height)
      const age = fx.age ?? 10;
      const pop = age < 5 ? 0.82 + (age / 5) * 0.24 : age < 8 ? 1.06 - ((age - 5) / 3) * 0.06 : 1.0;
      ctx.translate(W * 0.5, H * 0.74);
      ctx.scale(pop, pop);
      ctx.font = "900 66px 'Arial Black', system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.lineWidth = 18;
      ctx.strokeStyle = "#0b0b12";
      const lines = wrapLines(ctx, fx.text.toUpperCase(), W * 0.84);
      const lh = 78;
      const startY = -((lines.length - 1) * lh) / 2;
      lines.forEach((line, idx) => {
        const y = startY + idx * lh;
        ctx.strokeText(line, 0, y);
        ctx.fillStyle = fx.highlight ? "#fde047" : "#ffffff";
        ctx.fillText(line, 0, y);
      });
    }
    ctx.restore();
  }
}
