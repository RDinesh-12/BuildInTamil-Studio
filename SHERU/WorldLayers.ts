import {HazardDef, LevelDef, PlatformDef, StagePropDef} from './levels';
import {
  drawRadialGlowStamp,
  getCachedLinearGradient,
  getCachedSprite,
  getRadialGlowStamp,
} from './utils/RenderCache';

/**
 * 5-Layer 3D Depth Stack, Stage Props, Roaring Fire & Laser Hazards, Aspect-Preserving Background Cover,
 * and Silent Golden Cinema Vignette Renderers for SHERU.
 */

function getDepthFogGradient(
  ctx: CanvasRenderingContext2D,
  key: string,
  h: number,
  topColor: string,
  bottomColor: string,
): CanvasGradient {
  return getCachedLinearGradient(ctx, `${key}_${h}`, 0, h * 0.35, 0, h, [
    [0, topColor],
    [1, bottomColor],
  ]);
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

  const tileW = Math.max(64, (sw / sh) * viewH);
  const offset = ((camX * parallaxSpeed) % tileW + tileW) % tileW;

  for (let dx = -offset; dx < viewW; dx += tileW) {
    ctx.drawImage(bgImg, 0, sy, sw, sh, dx, 0, tileW + 0.5, viewH);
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
  ctx.fillStyle = getCachedLinearGradient(ctx, `peaceful_sky_${h}`, 0, 0, 0, h, [
    [0, '#3a1a22'],
    [0.42, '#8b3a2b'],
    [0.76, '#d97736'],
    [1, '#451a0d'],
  ]);
  ctx.fillRect(0, 0, w, h);

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.globalAlpha = 0.5;
    drawCoverBackground(ctx, bgImg, w, h, w * 0.25 + time * 18, 0.35);
    ctx.globalAlpha = 1;
    ctx.fillStyle = getCachedLinearGradient(ctx, `peaceful_wash_${h}`, 0, 0, 0, h, [
      [0, 'rgba(72, 26, 20, 0.32)'],
      [0.55, 'rgba(217, 119, 54, 0.28)'],
      [1, 'rgba(38, 16, 10, 0.65)'],
    ]);
    ctx.fillRect(0, 0, w, h);
  }

  const sunStamp = getRadialGlowStamp(
    'rgba(254, 249, 195, 0.72)',
    'rgba(251, 146, 60, 0.35)',
    'rgba(251, 146, 60, 0)',
    0.35,
    256,
  );
  drawRadialGlowStamp(ctx, sunStamp, w * 0.72, h * 0.31, 220);

  // Batch all lantern halos in one path and all cores in one pass
  ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const lx = ((i * 97 + time * (16 + (i % 4) * 5)) % (w + 80)) - 40;
    const ly = h * 0.12 + ((i * 67) % (h * 0.56)) + Math.sin(time * 1.4 + i) * 14;
    const r = (4 + (i % 3) * 2.2) * 2.3;
    ctx.moveTo(lx + r, ly);
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  for (let i = 0; i < 20; i++) {
    const lx = ((i * 97 + time * (16 + (i % 4) * 5)) % (w + 80)) - 40;
    const ly = h * 0.12 + ((i * 67) % (h * 0.56)) + Math.sin(time * 1.4 + i) * 14;
    const size = 4 + (i % 3) * 2.2;
    ctx.fillRect(lx - size * 0.45, ly - size * 0.6, size * 0.9, size * 1.2);
  }
}

/**
 * Layer 1 + 2: Living Multi-Plane 3D City Depth — atmospheric horizon separation,
 * baked skyline tile chunks, and animated distant viaduct train streaks.
 */
export function drawCityMidgroundParallax(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  const themeIdx = getThemeIndex(level);

  ctx.fillStyle = getDepthFogGradient(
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
  ctx.fillRect(0, canvasHeight * 0.38, canvasWidth, canvasHeight * 0.62);

  const farScroll = camX * 0.32;
  const span = 920;
  const tileH = 160;
  const skylineTile = getCachedSprite(
    `midground_tile_${themeIdx}_${level.accentHex}`,
    span,
    tileH,
    (octx) => {
      const baseHue =
        themeIdx === 1
          ? 'rgba(32, 16, 24, 0.52)'
          : themeIdx === 2
            ? 'rgba(10, 20, 38, 0.54)'
            : themeIdx === 3
              ? 'rgba(8, 26, 28, 0.52)'
              : 'rgba(28, 10, 22, 0.56)';
      // Baseline top y = -255.. -110 relative to canvasHeight -> remap canvasHeight - 260 to y = 0
      octx.fillStyle = baseHue;
      octx.fillRect(60, 30, 150, 120);
      octx.fillRect(340, 5, 175, 145);
      octx.fillRect(640, 45, 180, 105);

      octx.fillStyle = level.accentHex;
      octx.globalAlpha = 0.24;
      for (let w = 0; w < 3; w++) {
        octx.fillRect(362 + w * 46, 24, 26, 6);
        octx.fillRect(362 + w * 46, 48, 26, 6);
      }
      octx.globalAlpha = 1;
    },
  );

  const startIdx = Math.floor(farScroll / span) - 1;
  const endIdx = startIdx + Math.ceil(canvasWidth / span) + 2;
  const tileY = canvasHeight - 260;

  if (skylineTile) {
    for (let i = startIdx; i <= endIdx; i++) {
      ctx.drawImage(skylineTile, i * span - farScroll, tileY);
    }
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
}

/**
 * Layer 2B: World-Space 1.0x Stage Props Stack drawn right BEHIND actors & platforms.
 * Static props, signboards, labels, and streetlamp halos are baked once into offscreen sprites.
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

  for (let i = 0; i < props.length; i++) {
    const sp = props[i];
    const sx = sp.x - camX;
    if (sx + sp.width < -90 || sx > canvasWidth + 90) continue;
    const tint = sp.tint ?? level.accentHex;

    if (sp.kind === 'streetlamp') {
      const cx = sx + sp.width * 0.5;
      const padX = Math.max(82, Math.ceil(78 - sp.width * 0.5));
      const padTop = 38;
      const totalW = Math.ceil(sp.width + padX * 2);
      const totalH = Math.ceil(Math.max(sp.height + padTop, 42 + 78 + padTop));
      const sprite = getCachedSprite(
        `prop_lamp_${sp.width}x${sp.height}`,
        totalW,
        totalH,
        (octx) => {
          octx.fillStyle = '#1e293b';
          octx.fillRect(padX + sp.width * 0.35, padTop + 18, 7, sp.height - 18);
          octx.fillRect(padX - 4, padTop + 14, sp.width + 8, 8);
          const glow = octx.createRadialGradient(
            padX + sp.width / 2,
            padTop + 24,
            4,
            padX + sp.width / 2,
            padTop + 42,
            78,
          );
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.38)');
          glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
          octx.fillStyle = glow;
          octx.beginPath();
          octx.arc(padX + sp.width / 2, padTop + 42, 78, 0, Math.PI * 2);
          octx.fill();
          octx.fillStyle = '#fef08a';
          octx.fillRect(padX + 4, padTop + 19, sp.width - 8, 10);
        },
      );
      if (sprite) {
        ctx.drawImage(sprite, Math.round(cx - totalW * 0.5), sp.y - padTop);
      }
    } else if (sp.kind === 'market_stall') {
      const label = sp.label ?? '';
      const sprite = getCachedSprite(
        `prop_stall_${sp.width}x${sp.height}_${tint}_${label}`,
        sp.width,
        sp.height,
        (octx) => {
          octx.fillStyle = 'rgba(24, 16, 20, 0.85)';
          octx.fillRect(6, 34, sp.width - 12, sp.height - 34);
          for (let s = 0; s < 6; s++) {
            octx.fillStyle = s % 2 === 0 ? tint : '#fef3c7';
            octx.fillRect(s * (sp.width / 6), 0, sp.width / 6 + 1, 30);
          }
          octx.fillStyle = '#451a03';
          octx.fillRect(0, 28, sp.width, 6);
          octx.fillStyle = 'rgba(251, 191, 36, 0.25)';
          octx.fillRect(18, 48, sp.width - 36, 42);
          if (label) {
            octx.fillStyle = '#fde68a';
            octx.font = 'bold 11px "Chakra Petch", sans-serif';
            octx.textAlign = 'center';
            octx.fillText(label, sp.width / 2, 66);
          }
        },
        2,
      );
      if (sprite) {
        ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, sx, sp.y, sp.width, sp.height);
      }
    } else if (sp.kind === 'metro_arch') {
      const padX = 8;
      const sprite = getCachedSprite(
        `prop_arch_${sp.width}x${sp.height}_${tint}`,
        sp.width + padX * 2,
        sp.height,
        (octx) => {
          octx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          octx.fillRect(padX, 0, 24, sp.height);
          octx.fillRect(padX + sp.width - 24, 0, 24, sp.height);
          octx.fillRect(0, 0, sp.width + padX * 2, 28);
          octx.fillStyle = tint;
          octx.fillRect(padX + 24, 10, sp.width - 48, 4);
        },
      );
      if (sprite) {
        ctx.drawImage(sprite, sx - padX, sp.y);
      }
    } else if (sp.kind === 'dock_container') {
      const label = sp.label ?? '';
      const sprite = getCachedSprite(
        `prop_dock_${sp.width}x${sp.height}_${tint}_${label}`,
        sp.width,
        sp.height,
        (octx) => {
          octx.fillStyle = 'rgba(15, 23, 42, 0.86)';
          octx.fillRect(0, 0, sp.width, sp.height);
          octx.strokeStyle = tint;
          octx.lineWidth = 2;
          octx.strokeRect(1, 1, sp.width - 2, sp.height - 2);
          octx.fillStyle = 'rgba(148, 163, 184, 0.16)';
          for (let r = 14; r < sp.width - 14; r += 18) {
            octx.fillRect(r, 10, 6, sp.height - 20);
          }
          if (label) {
            octx.fillStyle = tint;
            octx.font = 'bold 12px "Chakra Petch", sans-serif';
            octx.textAlign = 'center';
            octx.fillText(label, sp.width / 2, 34);
          }
        },
        2,
      );
      if (sprite) {
        ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, sx, sp.y, sp.width, sp.height);
      }
    } else if (sp.kind === 'tower_pillar') {
      const padX = 4;
      const sprite = getCachedSprite(
        `prop_pillar_${sp.width}x${sp.height}_${tint}`,
        sp.width + padX * 2,
        sp.height,
        (octx) => {
          octx.fillStyle = 'rgba(20, 8, 18, 0.24)';
          octx.fillRect(padX, 0, sp.width, sp.height);
          octx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          octx.fillRect(padX, 0, 4, sp.height);
          octx.fillRect(padX + sp.width - 4, 0, 4, sp.height);
          octx.fillStyle = tint;
          octx.globalAlpha = 0.5;
          octx.fillRect(0, 0, sp.width + padX * 2, 6);
          octx.globalAlpha = 1;
        },
      );
      if (sprite) {
        ctx.drawImage(sprite, sx - padX, sp.y);
      }
    } else if (sp.kind === 'neon_sign' || sp.kind === 'banner') {
      const label = sp.label ?? '';
      const pad = 3;
      const boxW = sp.width + pad * 2;
      const boxH = sp.height + pad * 2;
      const sprite = getCachedSprite(
        `prop_sign_${sp.width}x${sp.height}_${tint}_${label}`,
        boxW,
        boxH,
        (octx) => {
          octx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          octx.fillRect(pad, pad, sp.width, sp.height);
          octx.strokeStyle = tint;
          octx.lineWidth = 2.5;
          octx.strokeRect(pad, pad, sp.width, sp.height);
          if (label) {
            octx.fillStyle = '#fef3c7';
            octx.font = 'bold 13px "Chakra Petch", sans-serif';
            octx.textAlign = 'center';
            octx.textBaseline = 'middle';
            octx.fillText(label, pad + sp.width / 2, pad + sp.height / 2);
          }
        },
        2,
      );
      if (sprite) {
        ctx.globalAlpha = 0.82 + Math.sin(time * 5 + sp.x * 0.01) * 0.18;
        ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, sx - pad, sp.y - pad, boxW, boxH);
        ctx.globalAlpha = 1;
      }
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
  particleCount = 16,
) {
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
  const pH = themeIdx === 3 ? 11 : 3;
  for (let i = 0; i < particleCount; i++) {
    const px = ((i * 119 + time * (themeIdx === 1 ? 36 : 54) - camX * 0.28) % (canvasWidth + 60) + (canvasWidth + 60)) % (canvasWidth + 60) - 30;
    const py =
      themeIdx === 1 || themeIdx === 4
        ? canvasHeight - ((i * 59 + time * 42) % canvasHeight)
        : (i * 59 + time * 76) % canvasHeight;
    ctx.fillRect(px, py, 3, pH);
  }
}

export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  plat: PlatformDef,
  screenX: number,
  screenY: number,
  accentHex: string,
  _time: number,
) {
  const pw = Math.ceil(plat.width);
  const ph = Math.ceil(plat.height);
  if (plat.oneWay || pw <= 1280) {
    const cached = getCachedSprite(
      `plat_${plat.oneWay ? '1w' : 'sol'}_${pw}x${ph}_${accentHex}`,
      pw,
      ph,
      (octx) => {
        if (plat.oneWay) {
          octx.fillStyle = '#0f172a';
          octx.fillRect(0, 0, pw, ph);
          octx.fillStyle = accentHex;
          octx.fillRect(0, 0, pw, 4);
          octx.fillStyle = 'rgba(255,255,255,0.22)';
          octx.fillRect(0, 4, pw, 2);

          octx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          octx.lineWidth = 2;
          octx.beginPath();
          for (let tx = 8; tx < pw - 14; tx += 22) {
            octx.moveTo(tx, 6);
            octx.lineTo(tx + 11, ph - 2);
            octx.lineTo(tx + 22, 6);
          }
          octx.stroke();

          octx.fillStyle = '#475569';
          octx.fillRect(0, 0, 5, ph);
          octx.fillRect(pw - 5, 0, 5, ph);
        } else {
          const slabGrad = octx.createLinearGradient(0, 0, 0, ph);
          slabGrad.addColorStop(0, '#1e293b');
          slabGrad.addColorStop(0.25, '#0f172a');
          slabGrad.addColorStop(1, '#060913');
          octx.fillStyle = slabGrad;
          octx.fillRect(0, 0, pw, ph);

          octx.fillStyle = accentHex;
          octx.fillRect(0, 0, pw, 5);
          octx.fillStyle = 'rgba(255,255,255,0.16)';
          octx.fillRect(0, 5, pw, 3);

          octx.fillStyle = 'rgba(148, 163, 184, 0.14)';
          for (let j = 40; j < pw; j += 120) {
            octx.fillRect(j, 12, 3, 24);
          }
        }
      },
    );
    if (cached) {
      ctx.drawImage(cached, screenX, screenY);
      return;
    }
  }

  // Fallback for extra-wide ground spans (> 1280px): cached gradient without allocating mega-canvases
  ctx.translate(screenX, screenY);
  ctx.fillStyle = getCachedLinearGradient(ctx, `plat_slab_${ph}`, 0, 0, 0, ph, [
    [0, '#1e293b'],
    [0.25, '#0f172a'],
    [1, '#060913'],
  ]);
  ctx.fillRect(0, 0, pw, ph);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, pw, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(0, 5, pw, 3);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
  for (let j = 40; j < pw; j += 120) {
    ctx.fillRect(j, 12, 3, 24);
  }
  ctx.translate(-screenX, -screenY);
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

  if (haz.kind === 'fire') {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(sx - 4, haz.y + haz.height - 10, haz.width + 8, 12);
    ctx.fillStyle = '#7c2d12';
    for (let gx = 4; gx < haz.width - 4; gx += 16) {
      ctx.fillRect(sx + gx, haz.y + haz.height - 9, 8, 6);
    }

    ctx.translate(sx, haz.y);
    ctx.fillStyle = getCachedLinearGradient(ctx, `fire_heat_${haz.height}`, 0, -24, 0, haz.height, [
      [0, 'rgba(249, 115, 22, 0)'],
      [0.55, 'rgba(249, 115, 22, 0.32)'],
      [1, 'rgba(239, 68, 68, 0.65)'],
    ]);
    ctx.fillRect(-8, -22, haz.width + 16, haz.height + 22);
    ctx.translate(-sx, -haz.y);

    const tongues = Math.max(4, Math.floor(haz.width / 18));
    const stepW = haz.width / tongues;
    const baseY = haz.y + haz.height - 6;

    // Batch all orange outer flame tongues in 1 path fill
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    for (let i = 0; i < tongues; i++) {
      const fx = sx + stepW * (i + 0.5);
      const wave = Math.sin(time * 15 + i * 1.45);
      const flameH = haz.height + 12 + wave * 8;
      ctx.moveTo(fx - stepW * 0.58, baseY);
      ctx.quadraticCurveTo(fx + wave * 4, baseY - flameH * 1.15, fx + stepW * 0.58, baseY);
    }
    ctx.fill();

    // Batch all yellow core flame tongues in 1 path fill
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    for (let i = 0; i < tongues; i++) {
      const fx = sx + stepW * (i + 0.5);
      const wave = Math.sin(time * 15 + i * 1.45);
      const flameH = haz.height + 12 + wave * 8;
      ctx.moveTo(fx - stepW * 0.3, baseY);
      ctx.quadraticCurveTo(fx - wave * 3, baseY - flameH * 0.68, fx + stepW * 0.3, baseY);
    }
    ctx.fill();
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
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx + haz.width / 2, haz.y + 4);
      ctx.lineTo(sx + haz.width / 2, haz.y + haz.height - 4);
      ctx.stroke();
      ctx.restore();
    } else if (phase === 'ON') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
      ctx.fillRect(sx + 2, haz.y + 4, haz.width - 4, haz.height - 8);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(sx + haz.width / 2 - 3, haz.y + 4, 6, haz.height - 8);
    }
  }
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
  const vigSprite = getCachedSprite('mem_cinema_vignette_stamp', 256, 256, (octx) => {
    const wash = octx.createRadialGradient(128, 128, 22, 128, 128, 174);
    wash.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
    wash.addColorStop(0.55, 'rgba(190, 24, 93, 0.22)');
    wash.addColorStop(1, 'rgba(14, 7, 16, 0.76)');
    octx.fillStyle = wash;
    octx.fillRect(0, 0, 256, 256);
  });
  if (vigSprite) {
    ctx.drawImage(vigSprite, 0, 0, w, h);
  }

  // Two batched bokeh fills instead of 24 individual arc calls
  for (let parity = 0; parity <= 1; parity++) {
    ctx.fillStyle = parity === 0 ? 'rgba(253, 224, 71, 0.28)' : 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath();
    for (let i = parity; i < 24; i += 2) {
      const px = ((i * 103 + time * (22 + (i % 3) * 8)) % (w + 60)) - 30;
      const py = h * 0.14 + ((i * 71) % (h * 0.68)) + Math.sin(time * 2 + i) * 16;
      const rad = 5 + (i % 4) * 3;
      ctx.moveTo(px + rad, py);
      ctx.arc(px, py, rad, 0, Math.PI * 2);
    }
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
}
