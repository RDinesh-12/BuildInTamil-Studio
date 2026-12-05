import {HazardDef, LevelDef, PlatformDef, StagePropDef} from './levels';

/**
 * 5-Layer 3D Depth Stack, Stage Props, Roaring Fire & Laser Hazards, Aspect-Preserving Background Cover,
 * and Silent Golden Cinema Vignette Renderers for SHERU.
 */

const fogGradCache = new Map<string, CanvasGradient>();
function getDepthFogGradient(
  ctx: CanvasRenderingContext2D,
  key: string,
  h: number,
  topColor: string,
  bottomColor: string,
): CanvasGradient {
  const k = `${key}_${h}`;
  let g = fogGradCache.get(k);
  if (!g) {
    g = ctx.createLinearGradient(0, h * 0.35, 0, h);
    g.addColorStop(0, topColor);
    g.addColorStop(1, bottomColor);
    fogGradCache.set(k, g);
  }
  return g;
}

export function getLaserPhase(
  haz: HazardDef,
  time: number,
): 'OFF' | 'WARNING' | 'ON' {
  const period = haz.period ?? 2.8;
  const ratio = haz.activeRatio ?? 0.45;
  const t = (time % period) / period;
  if (t < ratio) return 'ON';
  if (t > 1 - 0.18) return 'WARNING';
  return 'OFF';
}

function getThemeIndex(level: LevelDef): 1 | 2 | 3 | 4 {
  if (level.bgKey === 'bg_neon_market') return 1;
  if (level.bgKey === 'bg_metro_construction') return 2;
  if (level.bgKey === 'bg_subway_docks') return 3;
  return 4;
}

/**
 * Full-bleed aspect-ratio preserving ("cover") scrolling background painter so
 * portrait phones, tablets, desktops, and ultrawides fill 100% of the canvas
 * with zero stretching or letterbox bars.
 */
export function drawCoverBackground(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  viewW: number,
  viewH: number,
  camX: number,
  parallaxSpeed = 0.25,
  cropTopFrac = 0,
  cropBotFrac = 1,
) {
  if (!bgImg || !bgImg.complete || bgImg.naturalWidth === 0) {
    ctx.fillStyle = '#120a1c';
    ctx.fillRect(0, 0, viewW, viewH);
    return;
  }
  const sy = Math.floor(bgImg.naturalHeight * cropTopFrac);
  const sh = Math.max(
    64,
    Math.floor(bgImg.naturalHeight * (cropBotFrac - cropTopFrac)),
  );
  const sw = bgImg.naturalWidth;

  const tileW = Math.max(viewW, (sw / sh) * viewH);
  const offset = ((camX * parallaxSpeed) % tileW + tileW) % tileW;

  ctx.drawImage(bgImg, 0, sy, sw, sh, -offset, 0, tileW, viewH);
  if (-offset + tileW < viewW) {
    ctx.drawImage(bgImg, 0, sy, sw, sh, -offset + tileW, 0, tileW, viewH);
  }
}

/**
 * Peaceful Golden-Hour Sunset Sky + Painted Skyline Tint + Floating Warm Festival Lanterns.
 */
export function drawPeacefulStartBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  bgImg?: HTMLImageElement | null,
) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#3a1a22');
  sky.addColorStop(0.42, '#8b3a2b');
  sky.addColorStop(0.76, '#d97736');
  sky.addColorStop(1, '#451a0d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.globalAlpha = 0.5;
    drawCoverBackground(ctx, bgImg, w, h, w * 0.25 + time * 18, 0.35);
    ctx.globalAlpha = 1;
    const warmWash = ctx.createLinearGradient(0, 0, 0, h);
    warmWash.addColorStop(0, 'rgba(72, 26, 20, 0.32)');
    warmWash.addColorStop(0.55, 'rgba(217, 119, 54, 0.28)');
    warmWash.addColorStop(1, 'rgba(38, 16, 10, 0.65)');
    ctx.fillStyle = warmWash;
    ctx.fillRect(0, 0, w, h);
  }

  const sunX = w * 0.72;
  const sunY = h * 0.31;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 220);
  sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
  sunGrad.addColorStop(0.35, 'rgba(251, 146, 60, 0.35)');
  sunGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(sunX - 230, sunY - 230, 460, 460);

  for (let i = 0; i < 20; i++) {
    const lx = ((i * 97 + time * (16 + (i % 4) * 5)) % (w + 80)) - 40;
    const ly = h * 0.12 + ((i * 67) % (h * 0.56)) + Math.sin(time * 1.4 + i) * 14;
    const size = 4 + (i % 3) * 2.2;
    ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
    ctx.beginPath();
    ctx.arc(lx, ly, size * 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx - size * 0.45, ly - size * 0.6, size * 0.9, size * 1.2);
  }
  ctx.restore();
}

/**
 * Layer 1 + 2: Living Multi-Plane 3D City Depth — atmospheric horizon separation,
 * low stepped skyline crowns, and animated distant viaduct train streaks.
 */
export function drawCityMidgroundParallax(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  const themeIdx = getThemeIndex(level);

  const haze = getDepthFogGradient(
    ctx,
    `haze_${themeIdx}`,
    canvasHeight,
    'rgba(10, 6, 22, 0)',
    themeIdx === 1
      ? 'rgba(54, 22, 12, 0.55)'
      : themeIdx === 2
        ? 'rgba(10, 24, 46, 0.55)'
        : themeIdx === 3
          ? 'rgba(6, 32, 26, 0.55)'
          : 'rgba(38, 8, 16, 0.56)',
  );
  ctx.fillStyle = haze;
  ctx.fillRect(0, canvasHeight * 0.38, canvasWidth, canvasHeight * 0.62);

  const farScroll = camX * 0.32;
  const span = 920;
  const startIdx = Math.floor(farScroll / span) - 1;
  const endIdx = startIdx + Math.ceil(canvasWidth / span) + 2;

  for (let i = startIdx; i <= endIdx; i++) {
    const ox = i * span - farScroll;
    const baseHue =
      themeIdx === 1
        ? 'rgba(32, 16, 24, 0.52)'
        : themeIdx === 2
          ? 'rgba(10, 20, 38, 0.54)'
          : themeIdx === 3
            ? 'rgba(8, 26, 28, 0.52)'
            : 'rgba(28, 10, 22, 0.56)';

    ctx.fillStyle = baseHue;
    ctx.fillRect(ox + 60, canvasHeight - 230, 150, 120);
    ctx.fillRect(ox + 340, canvasHeight - 255, 175, 145);
    ctx.fillRect(ox + 640, canvasHeight - 215, 180, 105);

    ctx.fillStyle = level.accentHex;
    ctx.globalAlpha = 0.24;
    for (let w = 0; w < 3; w++) {
      ctx.fillRect(ox + 362 + w * 46, canvasHeight - 236, 26, 6);
      ctx.fillRect(ox + 362 + w * 46, canvasHeight - 212, 26, 6);
    }
    ctx.globalAlpha = 1;
  }

  const trackY = canvasHeight * 0.61;
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
  ctx.fillRect(0, trackY + 10, canvasWidth, 3);
  const trainLoop = ((time * 210 - camX * 0.34) % (canvasWidth + 560)) - 280;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(trainLoop, trackY, 175, 10);
  ctx.fillStyle = level.accentHex;
  for (let w = 0; w < 6; w++) {
    ctx.fillRect(trainLoop + 12 + w * 26, trackY + 2.5, 16, 4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/**
 * Layer 2B: World-Space 1.0x Stage Props Stack drawn right BEHIND actors & platforms.
 */
export function drawStagePropsOverlayStack(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  canvasWidth: number,
  time: number,
) {
  const props: StagePropDef[] = level.stageProps ?? [];
  if (props.length === 0) return;

  ctx.save();
  for (const sp of props) {
    const sx = sp.x - camX;
    if (sx + sp.width < -90 || sx > canvasWidth + 90) continue;
    const tint = sp.tint ?? level.accentHex;

    if (sp.kind === 'streetlamp') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx + sp.width * 0.35, sp.y + 18, 7, sp.height - 18);
      ctx.fillRect(sx - 4, sp.y + 14, sp.width + 8, 8);
      const glow = ctx.createRadialGradient(
        sx + sp.width / 2,
        sp.y + 24,
        4,
        sx + sp.width / 2,
        sp.y + 42,
        78,
      );
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.38)');
      glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx + sp.width / 2, sp.y + 42, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(sx + 4, sp.y + 19, sp.width - 8, 10);
    } else if (sp.kind === 'market_stall') {
      ctx.fillStyle = 'rgba(24, 16, 20, 0.85)';
      ctx.fillRect(sx + 6, sp.y + 34, sp.width - 12, sp.height - 34);
      for (let s = 0; s < 6; s++) {
        ctx.fillStyle = s % 2 === 0 ? tint : '#fef3c7';
        ctx.fillRect(sx + s * (sp.width / 6), sp.y, sp.width / 6 + 1, 30);
      }
      ctx.fillStyle = '#451a03';
      ctx.fillRect(sx, sp.y + 28, sp.width, 6);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.fillRect(sx + 18, sp.y + 48, sp.width - 36, 42);
      if (sp.label) {
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sp.label, sx + sp.width / 2, sp.y + 66);
      }
    } else if (sp.kind === 'metro_arch') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(sx, sp.y, 24, sp.height);
      ctx.fillRect(sx + sp.width - 24, sp.y, 24, sp.height);
      ctx.fillRect(sx - 8, sp.y, sp.width + 16, 28);
      ctx.fillStyle = tint;
      ctx.fillRect(sx + 24, sp.y + 10, sp.width - 48, 4);
    } else if (sp.kind === 'dock_container') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.fillRect(sx, sp.y, sp.width, sp.height);
      ctx.strokeStyle = tint;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 1, sp.y + 1, sp.width - 2, sp.height - 2);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      for (let r = 14; r < sp.width - 14; r += 18) {
        ctx.fillRect(sx + r, sp.y + 10, 6, sp.height - 20);
      }
      if (sp.label) {
        ctx.fillStyle = tint;
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sp.label, sx + sp.width / 2, sp.y + 34);
      }
    } else if (sp.kind === 'tower_pillar') {
      ctx.fillStyle = 'rgba(20, 8, 18, 0.24)';
      ctx.fillRect(sx, sp.y, sp.width, sp.height);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.fillRect(sx, sp.y, 4, sp.height);
      ctx.fillRect(sx + sp.width - 4, sp.y, 4, sp.height);
      ctx.fillStyle = tint;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(sx - 4, sp.y, sp.width + 8, 6);
      ctx.globalAlpha = 1;
    } else if (sp.kind === 'neon_sign' || sp.kind === 'banner') {
      const flicker = 0.82 + Math.sin(time * 5 + sp.x * 0.01) * 0.18;
      ctx.globalAlpha = flicker;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(sx, sp.y, sp.width, sp.height);
      ctx.strokeStyle = tint;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx, sp.y, sp.width, sp.height);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 13px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sp.label ?? '', sx + sp.width / 2, sp.y + sp.height / 2);
      ctx.globalAlpha = 1;
    } else if (sp.kind === 'fire_barrel') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sp.y + 12, sp.width, sp.height - 12);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(sx + 2, sp.y + 22, sp.width - 4, 8);
      const fH = 14 + Math.sin(time * 16 + sp.x) * 5;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(sx + sp.width / 2, sp.y + 10 - fH * 0.25, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sx + sp.width / 2, sp.y + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Layer 4: 1.28x Foreground Depth Overlay (Girders, drifting embers/rain/sparks).
 */
export function drawForegroundAtmosphere(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  const themeIdx = getThemeIndex(level);
  const fgScroll = camX * 1.28;
  const beamSpan = 1050;
  const startBeam = Math.floor(fgScroll / beamSpan) - 1;
  const endBeam = startBeam + Math.ceil(canvasWidth / beamSpan) + 2;

  for (let i = startBeam; i <= endBeam; i++) {
    const bx = i * beamSpan - fgScroll;
    ctx.fillStyle = 'rgba(6, 5, 14, 0.52)';
    ctx.fillRect(bx, 0, 22, 82);
    ctx.fillRect(bx - 16, 0, 54, 14);
    ctx.fillStyle = level.accentHex;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(bx + 2, 74, 18, 4);
    ctx.globalAlpha = 1;
  }

  const particleColor =
    themeIdx === 1
      ? 'rgba(251, 191, 36, 0.35)'
      : themeIdx === 2
        ? 'rgba(56, 189, 248, 0.3)'
        : themeIdx === 3
          ? 'rgba(52, 211, 153, 0.28)'
          : 'rgba(248, 113, 113, 0.32)';

  ctx.fillStyle = particleColor;
  for (let i = 0; i < 16; i++) {
    const px = ((i * 119 + time * (themeIdx === 1 ? 36 : 54) - camX * 0.28) % (canvasWidth + 60) + (canvasWidth + 60)) % (canvasWidth + 60) - 30;
    const py =
      themeIdx === 1 || themeIdx === 4
        ? canvasHeight - ((i * 59 + time * 42) % canvasHeight)
        : (i * 59 + time * 76) % canvasHeight;
    ctx.fillRect(px, py, 3, themeIdx === 3 ? 11 : 3);
  }
  ctx.restore();
}

export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  plat: PlatformDef,
  screenX: number,
  screenY: number,
  accentHex: string,
  _time: number,
) {
  ctx.save();
  if (plat.oneWay) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(screenX, screenY, plat.width, plat.height);
    ctx.fillStyle = accentHex;
    ctx.fillRect(screenX, screenY, plat.width, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(screenX, screenY + 4, plat.width, 2);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let tx = 8; tx < plat.width - 14; tx += 22) {
      ctx.moveTo(screenX + tx, screenY + 6);
      ctx.lineTo(screenX + tx + 11, screenY + plat.height - 2);
      ctx.lineTo(screenX + tx + 22, screenY + 6);
    }
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.fillRect(screenX, screenY, 5, plat.height);
    ctx.fillRect(screenX + plat.width - 5, screenY, 5, plat.height);
  } else {
    const slabGrad = ctx.createLinearGradient(0, screenY, 0, screenY + plat.height);
    slabGrad.addColorStop(0, '#1e293b');
    slabGrad.addColorStop(0.25, '#0f172a');
    slabGrad.addColorStop(1, '#060913');
    ctx.fillStyle = slabGrad;
    ctx.fillRect(screenX, screenY, plat.width, plat.height);

    ctx.fillStyle = accentHex;
    ctx.fillRect(screenX, screenY, plat.width, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(screenX, screenY + 5, plat.width, 3);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    for (let j = 40; j < plat.width; j += 120) {
      ctx.fillRect(screenX + j, screenY + 12, 3, 24);
    }
  }
  ctx.restore();
}

export function drawHazard(
  ctx: CanvasRenderingContext2D,
  haz: HazardDef,
  camX: number,
  time: number,
  viewWidth = 1400,
) {
  const sx = haz.x - camX;
  if (sx + haz.width < -60 || sx > viewWidth + 120) return;

  ctx.save();
  if (haz.kind === 'fire') {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(sx - 4, haz.y + haz.height - 10, haz.width + 8, 12);
    ctx.fillStyle = '#7c2d12';
    for (let gx = 4; gx < haz.width - 4; gx += 16) {
      ctx.fillRect(sx + gx, haz.y + haz.height - 9, 8, 6);
    }

    const heatGrad = ctx.createLinearGradient(0, haz.y - 24, 0, haz.y + haz.height);
    heatGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
    heatGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.32)');
    heatGrad.addColorStop(1, 'rgba(239, 68, 68, 0.65)');
    ctx.fillStyle = heatGrad;
    ctx.fillRect(sx - 8, haz.y - 22, haz.width + 16, haz.height + 22);

    const tongues = Math.max(4, Math.floor(haz.width / 18));
    const stepW = haz.width / tongues;
    for (let i = 0; i < tongues; i++) {
      const fx = sx + stepW * (i + 0.5);
      const wave = Math.sin(time * 15 + i * 1.45);
      const flameH = haz.height + 12 + wave * 8;
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(fx - stepW * 0.58, haz.y + haz.height - 6);
      ctx.quadraticCurveTo(fx + wave * 4, haz.y + haz.height - flameH * 1.15, fx + stepW * 0.58, haz.y + haz.height - 6);
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(fx - stepW * 0.3, haz.y + haz.height - 6);
      ctx.quadraticCurveTo(fx - wave * 3, haz.y + haz.height - flameH * 0.68, fx + stepW * 0.3, haz.y + haz.height - 6);
      ctx.fill();
    }
  } else if (haz.kind === 'toxic') {
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(sx - 4, haz.y, haz.width + 8, haz.height + 2);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(sx, haz.y + 4, haz.width, haz.height - 4);
    ctx.fillStyle = '#a7f3d0';
    for (let b = 8; b < haz.width - 10; b += 24) {
      const rise = Math.abs(Math.sin(time * 3.8 + b * 0.1)) * 6;
      ctx.fillRect(sx + b, haz.y + 2 - rise, 7, 4);
    }
  } else if (haz.kind === 'laser') {
    const phase = getLaserPhase(haz, time);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx - 5, haz.y - 8, haz.width + 10, 12);
    ctx.fillRect(sx - 5, haz.y + haz.height - 4, haz.width + 10, 12);
    ctx.strokeStyle = phase === 'ON' ? '#ef4444' : phase === 'WARNING' ? '#facc15' : '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx - 5, haz.y - 8, haz.width + 10, 12);
    ctx.strokeRect(sx - 5, haz.y + haz.height - 4, haz.width + 10, 12);

    if (phase === 'WARNING') {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx + haz.width / 2, haz.y + 4);
      ctx.lineTo(sx + haz.width / 2, haz.y + haz.height - 4);
      ctx.stroke();
    } else if (phase === 'ON') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
      ctx.fillRect(sx + 2, haz.y + 4, haz.width - 4, haz.height - 8);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(sx + haz.width / 2 - 3, haz.y + 4, 6, haz.height - 8);
    }
  }
  ctx.restore();
}

/**
 * Wordless rose-gold memory cinema framing & floating bokeh (rendered over Sheru + Rani flashbacks).
 */
export function drawMemoryCinemaVignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  progress01: number,
) {
  ctx.save();
  const wash = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    h * 0.12,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.68,
  );
  wash.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
  wash.addColorStop(0.55, 'rgba(190, 24, 93, 0.22)');
  wash.addColorStop(1, 'rgba(14, 7, 16, 0.76)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 24; i++) {
    const px = ((i * 103 + time * (22 + (i % 3) * 8)) % (w + 60)) - 30;
    const py = h * 0.14 + ((i * 71) % (h * 0.68)) + Math.sin(time * 2 + i) * 16;
    const rad = 5 + (i % 4) * 3;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.28)' : 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const fade =
    progress01 < 0.14
      ? 1 - progress01 / 0.14
      : progress01 > 0.86
        ? (progress01 - 0.86) / 0.14
        : 0;
  if (fade > 0) {
    ctx.fillStyle = `rgba(12, 6, 12, ${Math.min(1, fade)})`;
    ctx.fillRect(0, 0, w, h);
  }

  const barH = Math.max(32, Math.round(h * 0.085));
  ctx.fillStyle = '#07040a';
  ctx.fillRect(0, 0, w, barH);
  ctx.fillRect(0, h - barH, w, barH);
  ctx.restore();
}
