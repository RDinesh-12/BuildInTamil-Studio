import {
  FRUIT_SPECS,
  POWER_FRUIT_SPECS,
  type FruitKind,
} from '../constants';
import {clamp, drawAsset} from '../utils/helper';
import type {PowerFruitKind} from './types';

export interface OffscreenStamps {
  goldHalo: HTMLCanvasElement;
  amberGlow: HTMLCanvasElement;
  tealGlow: HTMLCanvasElement;
  frostGlow: HTMLCanvasElement;
  frenzyGlow: HTMLCanvasElement;
  starburst: HTMLCanvasElement;
}

export interface JuiceSplash {
  x: number;
  y: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  lobes: [number, number, number];
}

function createRadialStamp(
  size: number,
  innerColor: string,
  outerColor: string,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const cctx = c.getContext('2d');
  if (cctx) {
    const r = size / 2;
    const grad = cctx.createRadialGradient(r, r, r * 0.1, r, r, r);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(1, outerColor);
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);
  }
  return c;
}

function createStarburstStamp(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const cctx = c.getContext('2d');
  if (cctx) {
    const r = size / 2;
    cctx.translate(r, r);
    cctx.fillStyle = '#FDE047';
    cctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const rad = k % 2 === 0 ? r * 0.92 : r * 0.32;
      const ang = (k / 8) * Math.PI * 2;
      if (k === 0) cctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else cctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    cctx.closePath();
    cctx.fill();
    cctx.fillStyle = '#FFFFFF';
    cctx.beginPath();
    cctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    cctx.fill();
  }
  return c;
}

export function buildOffscreenStamps(): OffscreenStamps {
  return {
    goldHalo: createRadialStamp(
      128,
      'rgba(255, 240, 160, 0.72)',
      'rgba(255, 215, 80, 0)',
    ),
    amberGlow: createRadialStamp(
      64,
      'rgba(253, 224, 130, 0.65)',
      'rgba(251, 191, 36, 0)',
    ),
    tealGlow: createRadialStamp(
      64,
      'rgba(153, 246, 228, 0.6)',
      'rgba(45, 212, 191, 0)',
    ),
    frostGlow: createRadialStamp(
      128,
      'rgba(125, 211, 252, 0.75)',
      'rgba(56, 189, 248, 0)',
    ),
    frenzyGlow: createRadialStamp(
      128,
      'rgba(253, 164, 175, 0.78)',
      'rgba(244, 63, 94, 0)',
    ),
    starburst: createStarburstStamp(48),
  };
}

export function drawJuiceSplashes(
  ctx: CanvasRenderingContext2D,
  splashes: JuiceSplash[],
): void {
  for (const sp of splashes) {
    const progress = clamp(sp.life / sp.maxLife, 0, 1);
    const fade = progress < 0.25 ? 1 : 1 - (progress - 0.25) / 0.75;
    const a = clamp(sp.alpha * fade, 0, 0.42);
    if (a <= 0.01) continue;

    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = sp.color;

    // Main watercolor blotch
    ctx.beginPath();
    ctx.ellipse(0, 0, sp.radius, sp.radius * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    // Organic satellite droplets
    for (let i = 0; i < 3; i++) {
      const ang = sp.lobes[i];
      const dist = sp.radius * (0.72 + (i % 2) * 0.25);
      const r = sp.radius * (0.28 - i * 0.04);
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, Math.max(2, r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawPowerFruit(
  ctx: CanvasRenderingContext2D,
  powerKind: PowerFruitKind,
  radius: number,
  worldTime: number,
  stamps: OffscreenStamps,
): void {
  const spec = POWER_FRUIT_SPECS[powerKind];
  const haloR = radius * 1.65;
  const stamp =
    powerKind === 'frost'
      ? stamps.frostGlow
      : powerKind === 'frenzy'
        ? stamps.frenzyGlow
        : stamps.goldHalo;
  ctx.drawImage(stamp, -haloR, -haloR, haloR * 2, haloR * 2);

  if (powerKind === 'frost') {
    // Cool watercolor Frost Plum
    ctx.fillStyle = spec.outerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = spec.innerColor;
    ctx.beginPath();
    ctx.arc(-radius * 0.16, -radius * 0.18, radius * 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, radius * 0.07);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + worldTime * 0.5;
      const len = radius * 0.44;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(-Math.cos(a) * len, -Math.sin(a) * len);
      ctx.stroke();
    }
  } else if (powerKind === 'frenzy') {
    // 5-pointed Blossom Starfruit
    ctx.fillStyle = spec.outerColor;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? radius * 1.04 : radius * 0.56;
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = spec.innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (powerKind === 'lotus') {
    // Multi-slice Radiant Crimson-Gold Lotus
    const outerSpin = worldTime * 1.1;
    ctx.fillStyle = spec.outerColor;
    for (let i = 0; i < 8; i++) {
      const a = outerSpin + (i * Math.PI) / 4;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(radius * 0.56, 0, radius * 0.5, radius * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#F59E0B';
    for (let i = 0; i < 6; i++) {
      const a = -outerSpin * 0.7 + (i * Math.PI) / 3;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(radius * 0.34, 0, radius * 0.36, radius * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = spec.innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Radiant Sunburst 2X Elixir Citrus
    ctx.fillStyle = spec.outerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.94, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = spec.innerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#92400E';
    ctx.font = `900 ${Math.round(radius * 0.62)}px "Nunito", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2X', 0, 2);
  }
}

export function drawSlicedHalfCrossSection(
  ctx: CanvasRenderingContext2D,
  kind: FruitKind,
  powerKind: PowerFruitKind | undefined,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  cutAngle: number,
  side: -1 | 1,
  fleshColor: string,
  alpha: number,
  stamps: OffscreenStamps,
): void {
  const maxDim = Math.max(w, h) * 1.2;
  const localCutAngle = cutAngle - rot;
  const spec = FRUIT_SPECS[kind];

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.rotate(localCutAngle);

  ctx.beginPath();
  if (side === -1) {
    ctx.rect(-maxDim, -maxDim, maxDim * 2, maxDim);
  } else {
    ctx.rect(-maxDim, 0, maxDim * 2, maxDim);
  }
  ctx.clip();

  ctx.rotate(-localCutAngle);
  if (powerKind) {
    drawPowerFruit(ctx, powerKind, Math.max(w, h) * 0.42, 0, stamps);
  } else {
    drawAsset(ctx, img, -w / 2, -h / 2, w, h, (fctx) => {
      fctx.fillStyle = spec.fleshColor;
      fctx.beginPath();
      fctx.arc(0, 0, Math.max(1, w * 0.42), 0, Math.PI * 2);
      fctx.fill();
    });
  }

  // Elliptical inner cross-section seam (replaces flat line)
  ctx.rotate(localCutAngle);
  const seamHalfW = Math.min(w, h) * 0.42;
  const seamThickness = Math.max(5, Math.min(w, h) * 0.11);

  ctx.fillStyle = powerKind
    ? POWER_FRUIT_SPECS[powerKind].outerColor
    : spec.juiceColors[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, seamHalfW, seamThickness, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = fleshColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, seamHalfW * 0.84, seamThickness * 0.68, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle seed / highlight flecks on cut pulp
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(-seamHalfW * 0.32, 0, 1.8, 0, Math.PI * 2);
  ctx.arc(seamHalfW * 0.28, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
