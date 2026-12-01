import {THEME} from './constants';
import type {
  ColoringUnit,
  InkAccent,
  PaperGuideMode,
  SketchMotif,
} from './templates';

export type PaintTool =
  | 'brush'
  | 'bucket'
  | 'marker'
  | 'airbrush'
  | 'blend'
  | 'ink_pen'
  | 'eraser'
  | 'eyedropper';

export type SymmetryMode = 'off' | 'horizontal' | 'mandala';
export type InkRenderStyle = 'storybook' | 'pencil' | 'clean';

export const COMIC_INK = '#231D1A';
export const PENCIL_INK = '#342D29';

interface Point2D {
  x: number;
  y: number;
}

interface SampledSubpath {
  points: Point2D[];
  closed: boolean;
  totalLen: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const parsedPathCache = new Map<string, SampledSubpath[]>();

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 10000;
}

function getInkHexForStyle(inkStyle: InkRenderStyle, overrideInk?: string): string {
  if (overrideInk) return overrideInk;
  return inkStyle === 'pencil' ? PENCIL_INK : COMIC_INK;
}

/**
 * Converts SVG elliptical arc parameters to center parametrization and samples points.
 */
function sampleSvgArc(
  x1: number,
  y1: number,
  rxIn: number,
  ryIn: number,
  phiDeg: number,
  largeArcFlag: number,
  sweepFlag: number,
  x2: number,
  y2: number,
  stepPx: number,
): Point2D[] {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-4) {
    return [];
  }
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx < 1e-5 || ry < 1e-5) {
    return [{x: x2, y: y2}];
  }

  const phi = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const rxSq = rx * rx;
  const rySq = ry * ry;
  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;

  const lambda = x1pSq / rxSq + y1pSq / rySq;
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const num = Math.max(0, rx2 * ry2 - rx2 * y1pSq - ry2 * x1pSq);
  const den = rx2 * y1pSq + ry2 * x1pSq;
  const factor = den > 1e-9 ? Math.sqrt(num / den) : 0;
  const sign = largeArcFlag === sweepFlag ? -1 : 1;
  const cxp = sign * factor * ((rx * y1p) / ry);
  const cyp = sign * factor * (-(ry * x1p) / rx);

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  const vecAngle = (ux: number, uy: number, vx: number, vy: number) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ratio = len > 1e-9 ? Math.max(-1, Math.min(1, dot / len)) : 1;
    const ang = Math.acos(ratio);
    return ux * vy - uy * vx < 0 ? -ang : ang;
  };

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vecAngle(1, 0, ux, uy);
  let dTheta = vecAngle(ux, uy, vx, vy);
  if (!sweepFlag && dTheta > 0) dTheta -= Math.PI * 2;
  if (sweepFlag && dTheta < 0) dTheta += Math.PI * 2;

  const approxLen = Math.abs(dTheta) * Math.max(rx, ry);
  const steps = Math.max(6, Math.min(96, Math.ceil(approxLen / stepPx)));
  const out: Point2D[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = theta1 + (dTheta * i) / steps;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    out.push({
      x: cx + cosPhi * rx * ct - sinPhi * ry * st,
      y: cy + sinPhi * rx * ct + cosPhi * ry * st,
    });
  }
  return out;
}

function pushSubdividedLine(
  pts: Point2D[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stepPx: number,
) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1e-4) return;
  const steps = Math.max(1, Math.min(80, Math.ceil(len / stepPx)));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    pts.push({
      x: x0 + (x1 - x0) * t,
      y: y0 + (y1 - y0) * t,
    });
  }
}

/**
 * Parses an SVG path string into densely sampled subpaths so hand-drawn nib
 * variation and organic stroke modulation can be rendered deterministically.
 */
function parseSvgPathToSubpaths(d: string, stepPx = 4.0): SampledSubpath[] {
  const cacheKey = `${stepPx}:${d}`;
  const cached = parsedPathCache.get(cacheKey);
  if (cached) return cached;

  const tokens =
    d.match(/[a-zA-Z]|[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g) ?? [];
  const subpaths: SampledSubpath[] = [];

  let i = 0;
  let cmd = '';
  let curX = 0;
  let curY = 0;
  let startX = 0;
  let startY = 0;
  let lastCtrlX = 0;
  let lastCtrlY = 0;
  let prevCmd = '';
  let currentPts: Point2D[] = [];

  const finalizeSubpath = (closed: boolean) => {
    if (currentPts.length < 2) {
      currentPts = [];
      return;
    }
    let totalLen = 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let k = 0; k < currentPts.length; k++) {
      const p = currentPts[k];
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
      if (k > 0) {
        totalLen += Math.hypot(
          p.x - currentPts[k - 1].x,
          p.y - currentPts[k - 1].y,
        );
      }
    }
    subpaths.push({
      points: currentPts,
      closed,
      totalLen,
      minX,
      minY,
      maxX,
      maxY,
    });
    currentPts = [];
  };

  const isCmd = (tok: string) => /^[a-zA-Z]$/.test(tok);
  const nextNum = (): number => {
    if (i >= tokens.length) return 0;
    const v = parseFloat(tokens[i++]);
    return Number.isFinite(v) ? v : 0;
  };

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++];
    } else if (!cmd) {
      i++;
      continue;
    }

    if (cmd === 'Z' || cmd === 'z') {
      if (currentPts.length > 0) {
        pushSubdividedLine(currentPts, curX, curY, startX, startY, stepPx);
        curX = startX;
        curY = startY;
        finalizeSubpath(true);
      }
      prevCmd = cmd;
      cmd = '';
      continue;
    }

    const rel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();

    if (upper === 'M') {
      finalizeSubpath(false);
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      curX = nx;
      curY = ny;
      startX = nx;
      startY = ny;
      currentPts = [{x: curX, y: curY}];
      prevCmd = cmd;
      cmd = rel ? 'l' : 'L';
    } else if (upper === 'L') {
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      pushSubdividedLine(currentPts, curX, curY, nx, ny, stepPx);
      curX = nx;
      curY = ny;
      prevCmd = cmd;
    } else if (upper === 'H') {
      const nx = nextNum() + (rel ? curX : 0);
      pushSubdividedLine(currentPts, curX, curY, nx, curY, stepPx);
      curX = nx;
      prevCmd = cmd;
    } else if (upper === 'V') {
      const ny = nextNum() + (rel ? curY : 0);
      pushSubdividedLine(currentPts, curX, curY, curX, ny, stepPx);
      curY = ny;
      prevCmd = cmd;
    } else if (upper === 'Q') {
      const cx = nextNum() + (rel ? curX : 0);
      const cy = nextNum() + (rel ? curY : 0);
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      const est = Math.hypot(cx - curX, cy - curY) + Math.hypot(nx - cx, ny - cy);
      const steps = Math.max(4, Math.min(48, Math.ceil(est / stepPx)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        currentPts.push({
          x: mt * mt * curX + 2 * mt * t * cx + t * t * nx,
          y: mt * mt * curY + 2 * mt * t * cy + t * t * ny,
        });
      }
      lastCtrlX = cx;
      lastCtrlY = cy;
      curX = nx;
      curY = ny;
      prevCmd = cmd;
    } else if (upper === 'T') {
      const hasPrevQ = prevCmd === 'Q' || prevCmd === 'q' || prevCmd === 'T' || prevCmd === 't';
      const cx = hasPrevQ ? 2 * curX - lastCtrlX : curX;
      const cy = hasPrevQ ? 2 * curY - lastCtrlY : curY;
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      const est = Math.hypot(cx - curX, cy - curY) + Math.hypot(nx - cx, ny - cy);
      const steps = Math.max(4, Math.min(48, Math.ceil(est / stepPx)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        currentPts.push({
          x: mt * mt * curX + 2 * mt * t * cx + t * t * nx,
          y: mt * mt * curY + 2 * mt * t * cy + t * t * ny,
        });
      }
      lastCtrlX = cx;
      lastCtrlY = cy;
      curX = nx;
      curY = ny;
      prevCmd = cmd;
    } else if (upper === 'C') {
      const c1x = nextNum() + (rel ? curX : 0);
      const c1y = nextNum() + (rel ? curY : 0);
      const c2x = nextNum() + (rel ? curX : 0);
      const c2y = nextNum() + (rel ? curY : 0);
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      const est =
        Math.hypot(c1x - curX, c1y - curY) +
        Math.hypot(c2x - c1x, c2y - c1y) +
        Math.hypot(nx - c2x, ny - c2y);
      const steps = Math.max(6, Math.min(60, Math.ceil(est / stepPx)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        currentPts.push({
          x:
            mt * mt * mt * curX +
            3 * mt * mt * t * c1x +
            3 * mt * t * t * c2x +
            t * t * t * nx,
          y:
            mt * mt * mt * curY +
            3 * mt * mt * t * c1y +
            3 * mt * t * t * c2y +
            t * t * t * ny,
        });
      }
      lastCtrlX = c2x;
      lastCtrlY = c2y;
      curX = nx;
      curY = ny;
      prevCmd = cmd;
    } else if (upper === 'S') {
      const hasPrevC = prevCmd === 'C' || prevCmd === 'c' || prevCmd === 'S' || prevCmd === 's';
      const c1x = hasPrevC ? 2 * curX - lastCtrlX : curX;
      const c1y = hasPrevC ? 2 * curY - lastCtrlY : curY;
      const c2x = nextNum() + (rel ? curX : 0);
      const c2y = nextNum() + (rel ? curY : 0);
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      const est =
        Math.hypot(c1x - curX, c1y - curY) +
        Math.hypot(c2x - c1x, c2y - c1y) +
        Math.hypot(nx - c2x, ny - c2y);
      const steps = Math.max(6, Math.min(60, Math.ceil(est / stepPx)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        currentPts.push({
          x:
            mt * mt * mt * curX +
            3 * mt * mt * t * c1x +
            3 * mt * t * t * c2x +
            t * t * t * nx,
          y:
            mt * mt * mt * curY +
            3 * mt * mt * t * c1y +
            3 * mt * t * t * c2y +
            t * t * t * ny,
        });
      }
      lastCtrlX = c2x;
      lastCtrlY = c2y;
      curX = nx;
      curY = ny;
      prevCmd = cmd;
    } else if (upper === 'A') {
      const rx = nextNum();
      const ry = nextNum();
      const rot = nextNum();
      const large = nextNum();
      const sweep = nextNum();
      const nx = nextNum() + (rel ? curX : 0);
      const ny = nextNum() + (rel ? curY : 0);
      const arcPts = sampleSvgArc(
        curX,
        curY,
        rx,
        ry,
        rot,
        large ? 1 : 0,
        sweep ? 1 : 0,
        nx,
        ny,
        stepPx,
      );
      for (const p of arcPts) currentPts.push(p);
      curX = nx;
      curY = ny;
      prevCmd = cmd;
    } else {
      break;
    }
  }

  finalizeSubpath(false);
  if (parsedPathCache.size > 1200) {
    parsedPathCache.clear();
  }
  parsedPathCache.set(cacheKey, subpaths);
  return subpaths;
}

/**
 * Computes uniform centered transform from base 640x480 SVG space to target (width x height)
 * so Landscape (640x480), Portrait (480x640), and Square (560x560) sheets fit cleanly.
 */
function getArtworkPlateTransform(width: number, height: number) {
  const baseW = 640;
  const baseH = 480;
  if (width === baseW && height === baseH) {
    return {fitScale: 1, offsetX: 0, offsetY: 0, baseW, baseH};
  }
  const pad = 16;
  const innerBaseW = baseW - pad * 2;
  const innerBaseH = baseH - pad * 2;
  const innerTargetW = Math.max(64, width - pad * 2);
  const innerTargetH = Math.max(64, height - pad * 2);
  const fitScale = Math.min(
    innerTargetW / innerBaseW,
    innerTargetH / innerBaseH,
  );
  const offsetX = (width - baseW * fitScale) / 2;
  const offsetY = (height - baseH * fitScale) / 2;
  return {fitScale, offsetX, offsetY, baseW, baseH};
}

/**
 * Strokes an SVG path string with authentic hand-drawn dip-pen or graphite pencil
 * organic nib variation while keeping core ink lines watertight for flood-fill.
 */
function strokeHandDrawnSvgPath(
  ctx: CanvasRenderingContext2D,
  pathStr: string,
  width: number,
  inkStyle: InkRenderStyle,
  seed: number,
  inkColorOverride?: string,
  alphaScale = 1,
) {
  const inkColor = getInkHexForStyle(inkStyle, inkColorOverride);
  const baseW = Math.max(0.85, width);

  if (inkStyle === 'clean') {
    ctx.save();
    ctx.strokeStyle = inkColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.0, baseW);
    if (alphaScale < 1) ctx.globalAlpha *= alphaScale;
    ctx.stroke(new Path2D(pathStr));
    ctx.restore();
    return;
  }

  const subpaths = parseSvgPathToSubpaths(pathStr, 4.2);
  if (subpaths.length === 0) {
    ctx.save();
    ctx.strokeStyle = inkColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.0, baseW);
    if (alphaScale < 1) ctx.globalAlpha *= alphaScale;
    ctx.stroke(new Path2D(pathStr));
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const isPencil = inkStyle === 'pencil';
  const baseAmp = isPencil ? 0.56 : 0.38;

  for (let sIdx = 0; sIdx < subpaths.length; sIdx++) {
    const sp = subpaths[sIdx];
    const pts = sp.points;
    if (pts.length < 2) continue;

    const span = Math.max(sp.maxX - sp.minX, sp.maxY - sp.minY);
    const amp = span < 14 ? 0.06 : span < 28 ? baseAmp * 0.45 : baseAmp;
    const spSeed = seed + sIdx * 37.3;

    // Precompute displaced points along continuous deterministic organic wave
    const dPts: Point2D[] = new Array(pts.length);
    const segLens: number[] = new Array(pts.length);
    let cumLen = 0;
    segLens[0] = 0;

    for (let k = 0; k < pts.length; k++) {
      const pPrev = pts[Math.max(0, k - 1)];
      const pNext = pts[Math.min(pts.length - 1, k + 1)];
      if (k > 0) {
        cumLen += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
      }
      segLens[k] = cumLen;

      const tx = pNext.x - pPrev.x;
      const ty = pNext.y - pPrev.y;
      const tLen = Math.hypot(tx, ty) || 1;
      const nx = -ty / tLen;
      const ny = tx / tLen;

      // Pin endpoints and outer-frame edges smoothly to 0 so closed loops & skies hug the frame seamlessly
      const onOuterFrame =
        pts[k].x <= 16.6 ||
        pts[k].x >= 623.4 ||
        pts[k].y <= 16.6 ||
        pts[k].y >= 463.4;
      const edgeFade = onOuterFrame
        ? 0
        : Math.min(1, cumLen / 10, Math.max(0, sp.totalLen - cumLen) / 10);
      const wave =
        0.56 * Math.sin(cumLen * 0.14 + spSeed) +
        0.29 * Math.sin(cumLen * 0.33 + spSeed * 1.71) +
        0.15 * Math.sin(cumLen * 0.69 + spSeed * 2.83);
      const disp = amp * edgeFade * wave;

      dPts[k] = {
        x: pts[k].x + nx * disp,
        y: pts[k].y + ny * disp,
      };
    }

    // Core continuous ink pass with organic nib-pressure modulation
    ctx.globalAlpha = (isPencil ? 0.84 : 1.0) * alphaScale;
    for (let k = 0; k < dPts.length - 1; k++) {
      const a = dPts[k];
      const b = dPts[k + 1];
      const s = segLens[k];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const segL = Math.hypot(dx, dy) || 1;
      const downBias = Math.abs(dy / segL); // subtle fountain-pen downstroke swell
      const openTaper = sp.closed
        ? 1
        : Math.min(
            1,
            0.58 + 0.42 * Math.min(s / 14, Math.max(0, sp.totalLen - s) / 14),
          );
      const harmonic =
        0.86 +
        0.24 * (0.5 + 0.5 * Math.sin(s * 0.08 + spSeed * 1.3)) +
        0.1 * downBias;

      ctx.lineWidth = Math.max(0.8, baseW * openTaper * harmonic);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Subtle secondary artist under-sketch hairline (alpha < 85 so it enriches texture without shrinking inkMask!)
    if (span >= 22 && sp.totalLen >= 28 && baseW >= 1.5) {
      ctx.globalAlpha = (isPencil ? 0.24 : 0.16) * alphaScale;
      ctx.lineWidth = Math.max(0.75, baseW * 0.36);
      ctx.beginPath();
      for (let k = 0; k < pts.length; k++) {
        const pPrev = pts[Math.max(0, k - 1)];
        const pNext = pts[Math.min(pts.length - 1, k + 1)];
        const tx = pNext.x - pPrev.x;
        const ty = pNext.y - pPrev.y;
        const tLen = Math.hypot(tx, ty) || 1;
        const nx = -ty / tLen;
        const ny = tx / tLen;
        const s = segLens[k];
        const sketchOff =
          (isPencil ? 0.85 : 0.68) *
          Math.sin(s * 0.11 + spSeed + 2.1) *
          Math.min(1, s / 14, Math.max(0, sp.totalLen - s) / 14);
        const sx = pts[k].x + nx * sketchOff;
        const sy = pts[k].y + ny * sketchOff;
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
  }

  ctx.restore();
}

function renderAccentList(
  ctx: CanvasRenderingContext2D,
  accents: InkAccent[],
  mode: 'line-only' | 'color-reference',
  inkStyle: InkRenderStyle,
  seedBase: number,
  catchlightCtx?: CanvasRenderingContext2D,
  alphaScale = 1,
) {
  const inkHex = getInkHexForStyle(inkStyle);
  for (let i = 0; i < accents.length; i++) {
    const acc = accents[i];
    const p = new Path2D(acc.path);
    if (acc.mode === 'fill') {
      ctx.save();
      if (alphaScale < 1) ctx.globalAlpha *= alphaScale;
      ctx.fillStyle = inkHex;
      ctx.fill(p);
      ctx.restore();
    } else if (acc.mode === 'white') {
      if (catchlightCtx) {
        catchlightCtx.fillStyle = '#FFFFFF';
        catchlightCtx.fill(p);
      }
      if (mode === 'line-only') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000000';
        ctx.fill(p);
        ctx.restore();
      } else {
        ctx.fillStyle = '#FFFEFA';
        ctx.fill(p);
      }
    } else {
      strokeHandDrawnSvgPath(
        ctx,
        acc.path,
        acc.width ?? 1.6,
        inkStyle,
        seedBase + i * 19.7,
        inkHex,
        alphaScale,
      );
    }
  }
}

/**
 * Draws optional hand-drawn corner & border framing motifs strictly around the outer margin
 * so they enhance printability without cluttering the ~70% focal subject.
 */
export function drawDecorativeMotifBorder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  motif: SketchMotif,
  inkColor = COMIC_INK,
  inkStyle: InkRenderStyle = 'storybook',
): void {
  const s = Math.min(width, height) / 480;
  const pad = 16 * s;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Crisp studio border (slightly organic double-ink rule in storybook/pencil mode)
  ctx.lineWidth = Math.max(1.8, 2.3 * s);
  ctx.strokeRect(pad, pad, innerW, innerH);

  if (motif === 'clean') {
    if (inkStyle !== 'clean') {
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = Math.max(0.8, 0.9 * s);
      ctx.strokeRect(pad + 3 * s, pad + 3 * s, innerW - 6 * s, innerH - 6 * s);
    }
    ctx.restore();
    return;
  }

  // Delicate secondary inner rule
  const inset = 5.5 * s;
  ctx.save();
  ctx.globalAlpha = 0.52;
  ctx.lineWidth = Math.max(0.8, 1.0 * s);
  ctx.strokeRect(
    pad + inset,
    pad + inset,
    innerW - inset * 2,
    innerH - inset * 2,
  );
  ctx.restore();

  const drawCorner = (
    cx: number,
    cy: number,
    flipX: number,
    flipY: number,
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flipX * s, flipY * s);

    if (motif === 'botanical') {
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4, 42);
      ctx.bezierCurveTo(6, 20, 18, 8, 42, 4);
      ctx.moveTo(14, 24);
      ctx.quadraticCurveTo(23, 21, 30, 14);
      ctx.stroke();

      // Primary veined leaf
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.bezierCurveTo(22, 4, 28, 14, 26, 22);
      ctx.bezierCurveTo(16, 26, 8, 20, 10, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, 11);
      ctx.lineTo(22, 19);
      ctx.moveTo(15, 14);
      ctx.lineTo(19, 10);
      ctx.moveTo(16, 15);
      ctx.lineTo(13, 19);
      ctx.stroke();

      // Twin tendril buds
      ctx.beginPath();
      ctx.moveTo(25, 8);
      ctx.quadraticCurveTo(36, 11, 39, 3);
      ctx.quadraticCurveTo(30, 1, 25, 8);
      ctx.moveTo(8, 25);
      ctx.quadraticCurveTo(11, 36, 3, 39);
      ctx.quadraticCurveTo(1, 30, 8, 25);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(46, 7, 1.8, 0, Math.PI * 2);
      ctx.arc(7, 46, 1.8, 0, Math.PI * 2);
      ctx.arc(33, 20, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 'celestial') {
      ctx.lineWidth = 1.35;
      const draw4Star = (sx: number, sy: number, r: number) => {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? r : r * 0.32;
          const ang = (i * Math.PI) / 4;
          const px = sx + Math.cos(ang) * rad;
          const py = sy + Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      };

      draw4Star(18, 18, 9);
      draw4Star(40, 10, 4.5);
      draw4Star(10, 40, 4.5);

      ctx.save();
      ctx.setLineDash([2.2, 4.2]);
      ctx.beginPath();
      ctx.moveTo(6, 50);
      ctx.quadraticCurveTo(12, 12, 50, 6);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(30, 24, 1.5, 0, Math.PI * 2);
      ctx.arc(24, 30, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === 'swirls') {
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4, 46);
      ctx.bezierCurveTo(4, 16, 16, 4, 46, 4);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(10, 35);
      ctx.bezierCurveTo(10, 18, 22, 12, 26, 20);
      ctx.bezierCurveTo(28, 25, 20, 28, 18, 22);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(35, 10);
      ctx.bezierCurveTo(18, 10, 12, 22, 20, 26);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(50, 8, 1.6, 0, Math.PI * 2);
      ctx.arc(8, 50, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const cOff = pad + 4 * s;
  drawCorner(cOff, cOff, 1, 1);
  drawCorner(width - cOff, cOff, -1, 1);
  drawCorner(cOff, height - cOff, 1, -1);
  drawCorner(width - cOff, height - cOff, -1, -1);

  ctx.restore();
}

/**
 * Renders non-destructive paper guides (Sketch Grid / Dotted Journal) and Symmetry Axes
 * on the studio viewport or export sheet.
 */
export function drawPaperGuide(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  drawW: number,
  drawH: number,
  paperW: number,
  paperH: number,
  guideMode: PaperGuideMode,
  symmetryMode: SymmetryMode,
): void {
  const scale = drawW / paperW;
  const pad = 16;

  if (guideMode === 'grid') {
    ctx.save();
    ctx.strokeStyle = 'rgba(78, 168, 222, 0.22)';
    ctx.lineWidth = Math.max(0.8, scale);
    const step = 32;
    for (let x = pad + step; x < paperW - pad; x += step) {
      const sx = originX + x * scale;
      ctx.beginPath();
      ctx.moveTo(sx, originY + pad * scale);
      ctx.lineTo(sx, originY + (paperH - pad) * scale);
      ctx.stroke();
    }
    for (let y = pad + step; y < paperH - pad; y += step) {
      const sy = originY + y * scale;
      ctx.beginPath();
      ctx.moveTo(originX + pad * scale, sy);
      ctx.lineTo(originX + (paperW - pad) * scale, sy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (guideMode === 'dots') {
    ctx.save();
    ctx.fillStyle = 'rgba(107, 94, 87, 0.28)';
    const step = 24;
    const dotR = Math.max(1, 1.3 * scale);
    for (let y = pad + step; y < paperH - pad; y += step) {
      for (let x = pad + step; x < paperW - pad; x += step) {
        ctx.beginPath();
        ctx.arc(originX + x * scale, originY + y * scale, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (symmetryMode !== 'off') {
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 111, 82, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    const midX = originX + drawW / 2;
    ctx.beginPath();
    ctx.moveTo(midX, originY + pad * scale);
    ctx.lineTo(midX, originY + (paperH - pad) * scale);
    ctx.stroke();

    if (symmetryMode === 'mandala') {
      const midY = originY + drawH / 2;
      ctx.beginPath();
      ctx.moveTo(originX + pad * scale, midY);
      ctx.lineTo(originX + (paperW - pad) * scale, midY);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export interface RegionMeta {
  id: string;
  index: number;
  name: string;
  targetColor: string;
  targetRgb: [number, number, number];
  pixelCount: number;
  centroidX: number;
  centroidY: number;
}

export interface CompiledUnitData {
  unit: ColoringUnit;
  width: number;
  height: number;
  regionIdMap: Int32Array; // 0 = outside/ink, 1..N = region index
  inkMask: Uint8Array; // 1 = ink line pixel
  regions: RegionMeta[];
  lineArtCanvas: HTMLCanvasElement;
  detailArtCanvas: HTMLCanvasElement; // Non-blocking fine sketch details (hatching/fur/veins/ripples)
  referenceCanvas: HTMLCanvasElement;
  referencePixels: Uint8ClampedArray;
  totalFillablePixels: number;
  inkStyle: InkRenderStyle;
  hasCustomInkEdits?: boolean;
}

export interface ScoreEvaluation {
  coveragePct: number;
  colorMatchPct: number;
  cleanlinessPct: number;
  matchingScore: number;
  stars: number;
  points: number;
  uncoloredRegionIndices: number[];
  regionCoverage: Record<number, number>;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [isNaN(r) ? 0 : r, isNaN(g) ? 0 : g, isNaN(b) ? 0 : b];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (isNaN(num)) return [232, 111, 82];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

/**
 * Rebuilds inkMask from lineArtCanvas (used after Free Canvas Undo/Redo or loading saved drawing).
 */
export function refreshInkMaskFromLineCanvas(compiled: CompiledUnitData): void {
  const {width, height, lineArtCanvas, inkMask} = compiled;
  const ctx = lineArtCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return;
  const linePixels = ctx.getImageData(0, 0, width, height).data;
  const total = width * height;
  for (let i = 0; i < total; i++) {
    const py = Math.floor(i / width);
    const px = i - py * width;
    const onBorder =
      px <= 16 || px >= width - 17 || py <= 16 || py >= height - 17;
    if (onBorder || linePixels[i * 4 + 3] > 85) {
      inkMask[i] = 1;
    } else {
      inkMask[i] = 0;
    }
  }
}

/**
 * Compiles a ColoringUnit (Curated Hand-Drawn Page, Custom Photo, or Free Canvas)
 * into fast typed-array buffers + painter's-order white-knockout line-art, sketch-detail, & reference canvases.
 */
export function compileUnit(
  unit: ColoringUnit,
  width: number,
  height: number,
  customAssets?: {
    lineArtCanvas?: HTMLCanvasElement;
    referenceCanvas?: HTMLCanvasElement;
    regionIdMap?: Int32Array;
    inkMask?: Uint8Array;
    regions?: RegionMeta[];
  },
  inkStyle: InkRenderStyle = 'storybook',
): CompiledUnitData {
  const totalPixels = width * height;

  const blankDetailCanvas = document.createElement('canvas');
  blankDetailCanvas.width = width;
  blankDetailCanvas.height = height;

  // 1. Free Canvas Mode
  if (unit.isFreeCanvas) {
    const lineCanvas = document.createElement('canvas');
    lineCanvas.width = width;
    lineCanvas.height = height;
    const lineCtx = lineCanvas.getContext('2d', {willReadFrequently: true})!;
    lineCtx.clearRect(0, 0, width, height);

    if (customAssets?.lineArtCanvas) {
      lineCtx.drawImage(customAssets.lineArtCanvas, 0, 0, width, height);
    } else {
      lineCtx.strokeStyle = getInkHexForStyle(inkStyle);
      lineCtx.lineWidth = 2.2;
      lineCtx.strokeRect(16, 16, width - 32, height - 32);
    }

    const refCanvas = document.createElement('canvas');
    refCanvas.width = width;
    refCanvas.height = height;
    const refCtx = refCanvas.getContext('2d', {willReadFrequently: true})!;
    refCtx.fillStyle = THEME.paperBg;
    refCtx.fillRect(0, 0, width, height);

    const regionIdMap = new Int32Array(totalPixels);
    const inkMask = new Uint8Array(totalPixels);
    const compiled: CompiledUnitData = {
      unit,
      width,
      height,
      regionIdMap,
      inkMask,
      regions: [],
      lineArtCanvas: lineCanvas,
      detailArtCanvas: blankDetailCanvas,
      referenceCanvas: refCanvas,
      referencePixels: new Uint8ClampedArray(totalPixels * 4),
      totalFillablePixels: Math.max(1, (width - 32) * (height - 32)),
      inkStyle,
    };
    refreshInkMaskFromLineCanvas(compiled);
    return compiled;
  }

  // 2. Custom Imported Photo Mode
  if (
    unit.isCustom &&
    customAssets?.lineArtCanvas &&
    customAssets?.referenceCanvas
  ) {
    const refCtx = customAssets.referenceCanvas.getContext('2d');
    const refData = refCtx
      ? refCtx.getImageData(0, 0, width, height).data
      : new Uint8ClampedArray(totalPixels * 4);
    const regionIdMap = customAssets.regionIdMap ?? new Int32Array(totalPixels);
    const inkMask = customAssets.inkMask ?? new Uint8Array(totalPixels);
    const regions = customAssets.regions ?? [];
    let totalFillablePixels = 0;
    for (let i = 0; i < totalPixels; i++) {
      if (regionIdMap[i] > 0 && inkMask[i] === 0) totalFillablePixels++;
    }
    return {
      unit,
      width,
      height,
      regionIdMap,
      inkMask,
      regions,
      lineArtCanvas: customAssets.lineArtCanvas,
      detailArtCanvas: blankDetailCanvas,
      referenceCanvas: customAssets.referenceCanvas,
      referencePixels: refData,
      totalFillablePixels: Math.max(1, totalFillablePixels),
      inkStyle,
    };
  }

  // 3. Curated Hand-Drawn Vector Unit with True Painter's-Order Knockout Occlusion
  const idCanvas = document.createElement('canvas');
  idCanvas.width = width;
  idCanvas.height = height;
  const idCtx = idCanvas.getContext('2d', {willReadFrequently: true})!;
  idCtx.clearRect(0, 0, width, height);

  const refCanvas = document.createElement('canvas');
  refCanvas.width = width;
  refCanvas.height = height;
  const refCtx = refCanvas.getContext('2d', {willReadFrequently: true})!;
  refCtx.fillStyle = THEME.paperBg;
  refCtx.fillRect(0, 0, width, height);

  const lineCanvas = document.createElement('canvas');
  lineCanvas.width = width;
  lineCanvas.height = height;
  const lineCtx = lineCanvas.getContext('2d', {willReadFrequently: true})!;
  lineCtx.clearRect(0, 0, width, height);

  const detailCanvas = blankDetailCanvas;
  const detailCtx = detailCanvas.getContext('2d', {willReadFrequently: true})!;
  detailCtx.clearRect(0, 0, width, height);

  // Offscreen catchlight mask so white eye sparkles are protected from paint/bucket!
  const catchlightCanvas = document.createElement('canvas');
  catchlightCanvas.width = width;
  catchlightCanvas.height = height;
  const catchlightCtx = catchlightCanvas.getContext('2d', {
    willReadFrequently: true,
  })!;
  catchlightCtx.clearRect(0, 0, width, height);

  const {fitScale, offsetX, offsetY} = getArtworkPlateTransform(width, height);
  const applyPlateTransform = (c: CanvasRenderingContext2D) => {
    c.save();
    c.translate(offsetX, offsetY);
    c.scale(fitScale, fitScale);
  };

  const regionsMeta: RegionMeta[] = [];

  applyPlateTransform(idCtx);
  applyPlateTransform(refCtx);
  applyPlateTransform(lineCtx);
  applyPlateTransform(detailCtx);
  applyPlateTransform(catchlightCtx);

  const unitSeed = hashString(unit.id);

  unit.regions.forEach((reg, idx) => {
    const regionIndex = idx + 1;
    const path = new Path2D(reg.path);
    const regSeed = unitSeed + idx * 53 + hashString(reg.id);

    // 1. Encode regionIndex into RGB on idCanvas (painter's order overwrite)
    const r = (regionIndex >> 16) & 255;
    const g = (regionIndex >> 8) & 255;
    const b = regionIndex & 255;
    idCtx.fillStyle = `rgb(${r},${g},${b})`;
    idCtx.fill(path);

    // 2. Draw target color on reference canvas (painter's order fill)
    refCtx.fillStyle = reg.targetColor;
    refCtx.fill(path);

    // 3. TRUE PAINTER'S-ORDER KNOCKOUT on lineCanvas & detailCanvas:
    // Erase background ink lines & hatching behind this shape BEFORE drawing its contour!
    lineCtx.save();
    lineCtx.globalCompositeOperation = 'destination-out';
    lineCtx.fillStyle = '#000000';
    lineCtx.fill(path);
    lineCtx.restore();

    detailCtx.save();
    detailCtx.globalCompositeOperation = 'destination-out';
    detailCtx.fillStyle = '#000000';
    detailCtx.fill(path);
    detailCtx.restore();

    // 4. Draw hand-drawn ink contour with organic nib variation
    const inkWidth = reg.strokeWidth ?? 3.4;
    strokeHandDrawnSvgPath(lineCtx, reg.path, inkWidth, inkStyle, regSeed);

    // 5. Render structural interior lines onto lineCanvas (acts as fill barriers)
    if (reg.accents && reg.accents.length > 0) {
      renderAccentList(
        lineCtx,
        reg.accents,
        'line-only',
        inkStyle,
        regSeed + 900,
        catchlightCtx,
      );
    }

    // 6. Render delicate non-blocking sketch hatching / texture onto detailCanvas
    if (reg.sketchDetails && reg.sketchDetails.length > 0) {
      renderAccentList(
        detailCtx,
        reg.sketchDetails,
        'line-only',
        inkStyle,
        regSeed + 1700,
        undefined,
        0.72,
      );
    }

    regionsMeta.push({
      id: reg.id,
      index: regionIndex,
      name: reg.name,
      targetColor: reg.targetColor,
      targetRgb: hexToRgb(reg.targetColor),
      pixelCount: 0,
      centroidX: width / 2,
      centroidY: height / 2,
    });
  });

  // Render foreground character features (eyes, catchlights, noses, smiles, whiskers)
  if (unit.inkAccents && unit.inkAccents.length > 0) {
    renderAccentList(
      lineCtx,
      unit.inkAccents,
      'line-only',
      inkStyle,
      unitSeed + 3100,
      catchlightCtx,
    );
  }

  // Render foreground non-blocking sketch flourishes
  if (unit.sketchDetails && unit.sketchDetails.length > 0) {
    renderAccentList(
      detailCtx,
      unit.sketchDetails,
      'line-only',
      inkStyle,
      unitSeed + 4700,
      undefined,
      0.74,
    );
  }

  idCtx.restore();
  refCtx.restore();
  lineCtx.restore();
  detailCtx.restore();
  catchlightCtx.restore();

  // Frame the artwork plate if aspect ratio differs from 640x480
  if (width !== 640 || height !== 480) {
    lineCtx.save();
    lineCtx.strokeStyle = getInkHexForStyle(inkStyle);
    lineCtx.lineWidth = 2.0;
    lineCtx.strokeRect(
      offsetX + 16 * fitScale,
      offsetY + 16 * fitScale,
      608 * fitScale,
      448 * fitScale,
    );
    lineCtx.restore();
  }

  // Extract inkMask and regionIdMap from core lineArtCanvas (NEVER from detailCanvas!)
  const idPixels = idCtx.getImageData(0, 0, width, height).data;
  const linePixels = lineCtx.getImageData(0, 0, width, height).data;
  const catchPixels = catchlightCtx.getImageData(0, 0, width, height).data;
  const refPixels = refCtx.getImageData(0, 0, width, height).data;

  const regionIdMap = new Int32Array(totalPixels);
  const inkMask = new Uint8Array(totalPixels);
  const sumX = new Float64Array(regionsMeta.length + 1);
  const sumY = new Float64Array(regionsMeta.length + 1);
  let totalFillablePixels = 0;

  for (let i = 0; i < totalPixels; i++) {
    const p4 = i * 4;
    const py = Math.floor(i / width);
    const px = i - py * width;
    const onSheetBorder =
      (px >= 15 && px <= 17 && py >= 15 && py <= height - 16) ||
      (px >= width - 18 && px <= width - 16 && py >= 15 && py <= height - 16) ||
      (py >= 15 && py <= 17 && px >= 15 && px <= width - 16) ||
      (py >= height - 18 &&
        py <= height - 16 &&
        px >= 15 &&
        px <= width - 16);

    if (
      onSheetBorder ||
      linePixels[p4 + 3] > 85 ||
      catchPixels[p4 + 3] > 85
    ) {
      inkMask[i] = 1;
      regionIdMap[i] = 0;
    } else if (idPixels[p4 + 3] > 200) {
      const rid =
        (idPixels[p4] << 16) | (idPixels[p4 + 1] << 8) | idPixels[p4 + 2];
      if (rid >= 1 && rid <= regionsMeta.length) {
        regionIdMap[i] = rid;
        regionsMeta[rid - 1].pixelCount++;
        sumX[rid] += px;
        sumY[rid] += py;
        totalFillablePixels++;
      }
    }
  }

  for (let r = 0; r < regionsMeta.length; r++) {
    const meta = regionsMeta[r];
    if (meta.pixelCount > 0) {
      meta.centroidX = sumX[meta.index] / meta.pixelCount;
      meta.centroidY = sumY[meta.index] / meta.pixelCount;
    }
  }

  // Draw final white-knockout ink lines + sketch details + white eye catchlights onto referenceCanvas
  refCtx.drawImage(detailCanvas, 0, 0);
  refCtx.drawImage(lineCanvas, 0, 0);
  refCtx.drawImage(catchlightCanvas, 0, 0);

  return {
    unit,
    width,
    height,
    regionIdMap,
    inkMask,
    regions: regionsMeta,
    lineArtCanvas: lineCanvas,
    detailArtCanvas: detailCanvas,
    referenceCanvas: refCanvas,
    referencePixels: refPixels,
    totalFillablePixels: Math.max(1, totalFillablePixels),
    inkStyle,
  };
}

/**
 * Draws a ColoringUnit's crisp hand-drawn vector regions, sketch details, and ink accents
 * onto any target canvas context with true painter's-order knockout occlusion.
 * Used for high-res PNG/JPG export and Catalog card thumbnails.
 */
export function drawUnitVectorArtwork(
  ctx: CanvasRenderingContext2D,
  unit: ColoringUnit,
  targetWidth: number,
  targetHeight: number,
  mode: 'line-only' | 'color-reference',
  paperWidth = 640,
  paperHeight = 480,
  motif: SketchMotif = 'clean',
  inkStyle: InkRenderStyle = 'storybook',
  preserveWhiteCatchlights = false,
): void {
  const {fitScale, offsetX, offsetY} = getArtworkPlateTransform(
    paperWidth,
    paperHeight,
  );
  const sx = targetWidth / paperWidth;
  const sy = targetHeight / paperHeight;
  const inkHex = getInkHexForStyle(inkStyle);
  const unitSeed = hashString(unit.id);

  if (mode === 'color-reference') {
    ctx.save();
    ctx.scale(sx, sy);
    ctx.translate(offsetX, offsetY);
    ctx.scale(fitScale, fitScale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    unit.regions.forEach((reg, idx) => {
      const regSeed = unitSeed + idx * 53 + hashString(reg.id);
      const p = new Path2D(reg.path);
      ctx.fillStyle = reg.targetColor;
      ctx.fill(p);
      if (reg.sketchDetails && reg.sketchDetails.length > 0) {
        renderAccentList(
          ctx,
          reg.sketchDetails,
          'color-reference',
          inkStyle,
          regSeed + 1700,
          undefined,
          0.72,
        );
      }
      strokeHandDrawnSvgPath(
        ctx,
        reg.path,
        reg.strokeWidth ?? 3.4,
        inkStyle,
        regSeed,
      );
      if (reg.accents && reg.accents.length > 0) {
        renderAccentList(
          ctx,
          reg.accents,
          'color-reference',
          inkStyle,
          regSeed + 900,
        );
      }
    });

    if (unit.sketchDetails && unit.sketchDetails.length > 0) {
      renderAccentList(
        ctx,
        unit.sketchDetails,
        'color-reference',
        inkStyle,
        unitSeed + 4700,
        undefined,
        0.74,
      );
    }

    if (unit.inkAccents) {
      renderAccentList(
        ctx,
        unit.inkAccents,
        'color-reference',
        inkStyle,
        unitSeed + 3100,
      );
    }

    if (paperWidth !== 640 || paperHeight !== 480) {
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = 2.0;
      ctx.strokeRect(16, 16, 608, 448);
    }
    ctx.restore();
  } else {
    // Render line-only + sketchDetails onto an isolated offscreen canvas so destination-out knockout
    // only erases occluded background ink lines and NEVER erases underlying paint!
    const tmp = document.createElement('canvas');
    tmp.width = Math.max(1, Math.round(targetWidth));
    tmp.height = Math.max(1, Math.round(targetHeight));
    const tCtx = tmp.getContext('2d');
    if (tCtx) {
      tCtx.save();
      tCtx.scale(sx, sy);
      tCtx.translate(offsetX, offsetY);
      tCtx.scale(fitScale, fitScale);
      tCtx.lineCap = 'round';
      tCtx.lineJoin = 'round';

      unit.regions.forEach((reg, idx) => {
        const regSeed = unitSeed + idx * 53 + hashString(reg.id);
        const p = new Path2D(reg.path);
        tCtx.save();
        tCtx.globalCompositeOperation = 'destination-out';
        tCtx.fillStyle = '#000000';
        tCtx.fill(p);
        tCtx.restore();

        if (reg.sketchDetails && reg.sketchDetails.length > 0) {
          renderAccentList(
            tCtx,
            reg.sketchDetails,
            preserveWhiteCatchlights ? 'color-reference' : 'line-only',
            inkStyle,
            regSeed + 1700,
            undefined,
            0.72,
          );
        }

        strokeHandDrawnSvgPath(
          tCtx,
          reg.path,
          reg.strokeWidth ?? 3.4,
          inkStyle,
          regSeed,
        );

        if (reg.accents && reg.accents.length > 0) {
          renderAccentList(
            tCtx,
            reg.accents,
            preserveWhiteCatchlights ? 'color-reference' : 'line-only',
            inkStyle,
            regSeed + 900,
          );
        }
      });

      if (unit.sketchDetails && unit.sketchDetails.length > 0) {
        renderAccentList(
          tCtx,
          unit.sketchDetails,
          preserveWhiteCatchlights ? 'color-reference' : 'line-only',
          inkStyle,
          unitSeed + 4700,
          undefined,
          0.74,
        );
      }

      if (unit.inkAccents) {
        renderAccentList(
          tCtx,
          unit.inkAccents,
          preserveWhiteCatchlights ? 'color-reference' : 'line-only',
          inkStyle,
          unitSeed + 3100,
        );
      }

      if (paperWidth !== 640 || paperHeight !== 480) {
        tCtx.strokeStyle = inkHex;
        tCtx.lineWidth = 2.0;
        tCtx.strokeRect(16, 16, 608, 448);
      }
      tCtx.restore();

      ctx.drawImage(tmp, 0, 0, targetWidth, targetHeight);
    }
  }

  // Outer studio frame & optional decorative motif border in target coordinates
  drawDecorativeMotifBorder(ctx, targetWidth, targetHeight, motif, inkHex, inkStyle);
}

export function createBlankPaintCanvas(
  width: number,
  height: number,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

/**
 * Draws a crisp hand-drawn Ink Pen stroke onto lineArtCanvas and marks inkMask
 * so Flood Fill immediately detects user-drawn enclosed outlines!
 */
export function applyInkPenStroke(
  compiled: CompiledUnitData,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  size: number,
  inkColor = COMIC_INK,
): boolean {
  const {width, height, lineArtCanvas, inkMask} = compiled;
  const ctx = lineArtCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return false;

  const dist = Math.hypot(x1 - x0, y1 - y0);
  // Subtle calligraphy speed-taper for organic nib feel
  const speedScale = Math.max(0.76, Math.min(1.12, 1.08 - dist * 0.012));
  const strokeW = Math.max(1.8, Math.min(18, size * 0.28 * speedScale));
  const pad = Math.ceil(strokeW) + 4;
  const minX = Math.max(17, Math.floor(Math.min(x0, x1) - pad));
  const minY = Math.max(17, Math.floor(Math.min(y0, y1) - pad));
  const maxX = Math.min(width - 18, Math.ceil(Math.max(x0, x1) + pad));
  const maxY = Math.min(height - 18, Math.ceil(Math.max(y0, y1) + pad));
  if (maxX < minX || maxY < minY) return false;

  ctx.save();
  ctx.beginPath();
  ctx.rect(17, 17, width - 34, height - 34);
  ctx.clip();

  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = strokeW;

  ctx.beginPath();
  ctx.moveTo(x0, y0);
  if (dist < 0.5) {
    ctx.lineTo(x0 + 0.1, y0 + 0.1);
  } else {
    ctx.lineTo(x1, y1);
  }
  ctx.stroke();
  ctx.restore();

  // Sync updated ink pixels into inkMask within bounding box
  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const boxData = ctx.getImageData(minX, minY, boxW, boxH).data;
  for (let ly = 0; ly < boxH; ly++) {
    const py = minY + ly;
    const row = py * width;
    for (let lx = 0; lx < boxW; lx++) {
      const px = minX + lx;
      if (boxData[(ly * boxW + lx) * 4 + 3] > 85) {
        inkMask[row + px] = 1;
      }
    }
  }
  compiled.hasCustomInkEdits = true;
  return true;
}

/**
 * Erases ink outlines (both user-drawn and catalog/imported outlines inside the inner studio frame)
 * and clears detail shading beneath the erased stroke, syncing inkMask immediately.
 */
export function eraseInkLines(
  compiled: CompiledUnitData,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  size: number,
): boolean {
  const {width, height, lineArtCanvas, detailArtCanvas, inkMask} = compiled;
  const ctx = lineArtCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return false;

  const radius = Math.max(2, size * 0.5);
  const pad = Math.ceil(radius) + 3;
  const minX = Math.max(17, Math.floor(Math.min(x0, x1) - pad));
  const minY = Math.max(17, Math.floor(Math.min(y0, y1) - pad));
  const maxX = Math.min(width - 18, Math.ceil(Math.max(x0, x1) + pad));
  const maxY = Math.min(height - 18, Math.ceil(Math.max(y0, y1) + pad));
  if (maxX < minX || maxY < minY) return false;

  const applyEraseStroke = (targetCtx: CanvasRenderingContext2D) => {
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.rect(17, 17, width - 34, height - 34);
    targetCtx.clip();
    targetCtx.globalCompositeOperation = 'destination-out';
    targetCtx.strokeStyle = '#000000';
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';
    targetCtx.lineWidth = radius * 2;
    targetCtx.beginPath();
    targetCtx.moveTo(x0, y0);
    targetCtx.lineTo(x1, y1 + 0.01);
    targetCtx.stroke();
    targetCtx.restore();
  };

  applyEraseStroke(ctx);
  const dCtx = detailArtCanvas?.getContext('2d', {willReadFrequently: true});
  if (dCtx) {
    applyEraseStroke(dCtx);
  }

  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const boxData = ctx.getImageData(minX, minY, boxW, boxH).data;
  for (let ly = 0; ly < boxH; ly++) {
    const py = minY + ly;
    const row = py * width;
    for (let lx = 0; lx < boxW; lx++) {
      const px = minX + lx;
      inkMask[row + px] = boxData[(ly * boxW + lx) * 4 + 3] > 85 ? 1 : 0;
    }
  }
  compiled.hasCustomInkEdits = true;
  return true;
}

export const eraseFreeCanvasInk = eraseInkLines;

/**
 * Deterministic spatial cold-press paper tooth factor [0.88..1.0] for tactile brushstroke texture.
 */
function paperTooth(px: number, py: number): number {
  const h = ((px * 73856093) ^ (py * 19349663)) >>> 0;
  return 0.9 + ((h & 255) / 255) * 0.1;
}

/**
 * Deterministic stipple mist factor for Airbrush shading & soft highlight spatter.
 */
function airbrushGrain(px: number, py: number, seedBias: number): number {
  const h = (((px * 2654435761) ^ (py * 2246822519) ^ seedBias) >>> 0) % 100;
  return h < 72 ? 0.55 + (h / 72) * 0.45 : 0.14;
}

/**
 * Applies a brush/marker/airbrush/blend/eraser stroke segment directly onto paintCanvas using ImageData.
 */
export function applyBrushStroke(
  paintCanvas: HTMLCanvasElement,
  compiled: CompiledUnitData,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colorHex: string,
  size: number,
  opacity: number,
  tool: 'brush' | 'marker' | 'airbrush' | 'blend' | 'eraser',
  stayInsideLines: boolean,
  lockedRegionId: number,
): boolean {
  const ctx = paintCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return false;

  const {width, height, regionIdMap, inkMask, unit} = compiled;
  const isFree = Boolean(unit.isFreeCanvas);
  const radius = Math.max(1, size * (tool === 'airbrush' ? 0.72 : 0.5));
  const pad = Math.ceil(radius) + 4;

  const minX = Math.max(isFree ? 17 : 0, Math.floor(Math.min(x0, x1) - pad));
  const minY = Math.max(isFree ? 17 : 0, Math.floor(Math.min(y0, y1) - pad));
  const maxX = Math.min(
    isFree ? width - 18 : width - 1,
    Math.ceil(Math.max(x0, x1) + pad),
  );
  const maxY = Math.min(
    isFree ? height - 18 : height - 1,
    Math.ceil(Math.max(y0, y1) + pad),
  );
  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  if (boxW <= 0 || boxH <= 0) return false;

  const imgData = ctx.getImageData(minX, minY, boxW, boxH);
  const data = imgData.data;
  const orig = tool === 'blend' ? new Uint8ClampedArray(data) : null;
  const [tr, tg, tb] = hexToRgb(colorHex);

  const dx = x1 - x0;
  const dy = y1 - y0;
  const distSq = dx * dx + dy * dy;
  const rSq = radius * radius;
  const effectiveAlpha =
    tool === 'marker'
      ? Math.max(0.08, Math.min(0.6, opacity * 0.45))
      : tool === 'airbrush'
        ? Math.max(0.04, Math.min(0.42, opacity * 0.28))
        : tool === 'blend'
          ? Math.max(0.15, Math.min(0.85, opacity * 0.65))
          : Math.max(0.05, Math.min(1, opacity));

  const spraySeed = ((Math.round(x1 * 3) * 19349663) ^ (Math.round(y1 * 3) * 83492791)) >>> 0;
  let modified = false;

  for (let py = minY; py <= maxY; py++) {
    const rowOffset = py * width;
    const localY = py - minY;
    for (let px = minX; px <= maxX; px++) {
      const idx = rowOffset + px;
      if (inkMask[idx] === 1) continue;
      if (
        !isFree &&
        stayInsideLines &&
        lockedRegionId > 0 &&
        regionIdMap[idx] !== lockedRegionId
      ) {
        continue;
      }

      let t = 0;
      if (distSq > 0.0001) {
        t = ((px - x0) * dx + (py - y0) * dy) / distSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
      }
      const cx = x0 + t * dx;
      const cy = y0 + t * dy;
      const d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
      if (d2 > rSq) continue;

      const dist = Math.sqrt(d2);
      const normDist = dist / radius;

      if (tool === 'blend' && orig) {
        const smudgeStrength =
          effectiveAlpha * Math.max(0, 1 - normDist * normDist);
        if (smudgeStrength <= 0.02) continue;

        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let sumA = 0;
        let weightSum = 0;
        const step = Math.max(1, Math.min(3, Math.round(radius * 0.25)));

        for (let oy = -step; oy <= step; oy += step) {
          const ny = localY + oy;
          if (ny < 0 || ny >= boxH) continue;
          const nPy = minY + ny;
          for (let ox = -step; ox <= step; ox += step) {
            const nx = px - minX + ox;
            if (nx < 0 || nx >= boxW) continue;
            const nPx = minX + nx;
            const nIdx = nPy * width + nPx;
            if (inkMask[nIdx] === 1) continue;
            if (
              !isFree &&
              stayInsideLines &&
              lockedRegionId > 0 &&
              regionIdMap[nIdx] !== lockedRegionId
            ) {
              continue;
            }
            const np4 = (ny * boxW + nx) * 4;
            const na = orig[np4 + 3] / 255;
            if (na <= 0.02) continue;
            const w = ox === 0 && oy === 0 ? 2 : 1;
            sumR += orig[np4] * na * w;
            sumG += orig[np4 + 1] * na * w;
            sumB += orig[np4 + 2] * na * w;
            sumA += na * w;
            weightSum += w;
          }
        }

        if (sumA > 0.05 && weightSum > 0) {
          const avgR = sumR / sumA;
          const avgG = sumG / sumA;
          const avgB = sumB / sumA;
          const avgA = sumA / weightSum;
          const p4 = (localY * boxW + (px - minX)) * 4;
          const curA = orig[p4 + 3] / 255;
          const targetA = Math.min(1, curA + (avgA - curA) * smudgeStrength * 0.7);
          const curR = curA > 0.02 ? orig[p4] : avgR;
          const curG = curA > 0.02 ? orig[p4 + 1] : avgG;
          const curB = curA > 0.02 ? orig[p4 + 2] : avgB;
          data[p4] = Math.round(curR + (avgR - curR) * smudgeStrength);
          data[p4 + 1] = Math.round(curG + (avgG - curG) * smudgeStrength);
          data[p4 + 2] = Math.round(curB + (avgB - curB) * smudgeStrength);
          data[p4 + 3] = Math.round(Math.max(curA, targetA) * 255);
          modified = true;
        }
        continue;
      }

      const edgeFalloff =
        tool === 'marker'
          ? 1
          : tool === 'airbrush'
            ? Math.pow(Math.max(0, 1 - normDist), 1.85)
            : dist > radius - 1.5
              ? Math.max(0, (radius - dist) / 1.5)
              : 1;
      const tex =
        tool === 'brush'
          ? paperTooth(px, py)
          : tool === 'airbrush'
            ? airbrushGrain(px, py, spraySeed)
            : 1;
      const strength = effectiveAlpha * edgeFalloff * tex;
      if (strength <= 0.01) continue;

      const p4 = (localY * boxW + (px - minX)) * 4;
      if (tool === 'eraser') {
        const curA = data[p4 + 3];
        if (curA > 0) {
          data[p4 + 3] = Math.max(0, Math.round(curA * (1 - strength)));
          modified = true;
        }
      } else {
        const curA = data[p4 + 3] / 255;
        if (curA < 0.01) {
          data[p4] = tr;
          data[p4 + 1] = tg;
          data[p4 + 2] = tb;
          data[p4 + 3] = Math.round(255 * Math.min(1, strength));
        } else {
          const outA = Math.min(1, strength + curA * (1 - strength));
          data[p4] = Math.round(
            (tr * strength + data[p4] * curA * (1 - strength)) / outA,
          );
          data[p4 + 1] = Math.round(
            (tg * strength + data[p4 + 1] * curA * (1 - strength)) / outA,
          );
          data[p4 + 2] = Math.round(
            (tb * strength + data[p4 + 2] * curA * (1 - strength)) / outA,
          );
          data[p4 + 3] = Math.round(outA * 255);
        }
        modified = true;
      }
    }
  }

  if (modified) {
    ctx.putImageData(imgData, minX, minY);
  }
  return modified;
}

/**
 * Fast scanline flood fill on paintCanvas respecting ink lines and optional region lock.
 * On Free Canvas, fills inside any enclosed Ink Pen / border loop cleanly!
 */
export function floodFillCanvas(
  paintCanvas: HTMLCanvasElement,
  compiled: CompiledUnitData,
  startX: number,
  startY: number,
  fillHex: string,
  tolerance: number,
  stayInsideLines: boolean,
): boolean {
  const ctx = paintCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return false;

  const {width, height, regionIdMap, inkMask, unit} = compiled;
  const isFree = Boolean(unit.isFreeCanvas);
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sx >= width || sy < 0 || sy >= height) return false;
  if (isFree && (sx <= 16 || sx >= width - 17 || sy <= 16 || sy >= height - 17)) {
    return false;
  }

  const startIdx = sy * width + sx;
  if (inkMask[startIdx] === 1) return false;

  const startRegion = regionIdMap[startIdx];
  const [fr, fg, fb] = hexToRgb(fillHex);

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const s4 = startIdx * 4;
  const sr = data[s4];
  const sg = data[s4 + 1];
  const sb = data[s4 + 2];
  const sa = data[s4 + 3];

  if (
    sa >= 245 &&
    Math.abs(sr - fr) <= 2 &&
    Math.abs(sg - fg) <= 2 &&
    Math.abs(sb - fb) <= 2
  ) {
    return false;
  }

  const visited = new Uint8Array(width * height);
  const stack = new Int32Array(width * height);
  let stackPtr = 0;
  stack[stackPtr++] = startIdx;

  const tolSq = tolerance * tolerance * 3;
  const startIsBlank = sa < 20;

  const matchesStart = (idx: number): boolean => {
    if (inkMask[idx] === 1) return false;
    if (!isFree && !compiled.hasCustomInkEdits && stayInsideLines) {
      if (startRegion === 0) return false;
      if (regionIdMap[idx] !== startRegion) return false;
    }
    const p4 = idx * 4;
    const a = data[p4 + 3];
    if (startIsBlank) {
      return a < 45;
    }
    if (a < 20) return false;
    const dr = data[p4] - sr;
    const dg = data[p4 + 1] - sg;
    const db = data[p4 + 2] - sb;
    const da = a - sa;
    return dr * dr + dg * dg + db * db + da * da * 0.5 <= tolSq;
  };

  let filledCount = 0;
  while (stackPtr > 0) {
    const idx = stack[--stackPtr];
    if (visited[idx]) continue;

    const y = Math.floor(idx / width);
    let x = idx - y * width;

    while (
      x > 0 &&
      !visited[y * width + x - 1] &&
      matchesStart(y * width + x - 1)
    ) {
      x--;
    }

    let spanAbove = false;
    let spanBelow = false;

    while (x < width) {
      const curIdx = y * width + x;
      if (visited[curIdx] || !matchesStart(curIdx)) break;

      visited[curIdx] = 1;
      const p4 = curIdx * 4;
      data[p4] = fr;
      data[p4 + 1] = fg;
      data[p4 + 2] = fb;
      data[p4 + 3] = 255;
      filledCount++;

      if (y > 0) {
        const upIdx = curIdx - width;
        const upMatches = !visited[upIdx] && matchesStart(upIdx);
        if (!spanAbove && upMatches) {
          stack[stackPtr++] = upIdx;
          spanAbove = true;
        } else if (spanAbove && !upMatches) {
          spanAbove = false;
        }
      }

      if (y < height - 1) {
        const downIdx = curIdx + width;
        const downMatches = !visited[downIdx] && matchesStart(downIdx);
        if (!spanBelow && downMatches) {
          stack[stackPtr++] = downIdx;
          spanBelow = true;
        } else if (spanBelow && !downMatches) {
          spanBelow = false;
        }
      }

      x++;
    }
  }

  if (filledCount > 0) {
    ctx.putImageData(imgData, 0, 0);
    return true;
  }
  return false;
}

/**
 * Auto-fills a single target region cleanly (used for Pip's Magic Sparkle Hint!).
 */
export function fillRegionWithTargetColor(
  paintCanvas: HTMLCanvasElement,
  compiled: CompiledUnitData,
  regionIndex: number,
): boolean {
  const reg = compiled.regions.find((r) => r.index === regionIndex);
  if (!reg) return false;
  const ctx = paintCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return false;

  const {width, height, regionIdMap, inkMask} = compiled;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const [tr, tg, tb] = reg.targetRgb;
  let changed = false;

  const total = width * height;
  for (let i = 0; i < total; i++) {
    if (regionIdMap[i] === regionIndex && inkMask[i] === 0) {
      const p4 = i * 4;
      data[p4] = tr;
      data[p4 + 1] = tg;
      data[p4 + 2] = tb;
      data[p4 + 3] = 255;
      changed = true;
    }
  }
  if (changed) {
    ctx.putImageData(imgData, 0, 0);
  }
  return changed;
}

/**
 * Evaluates live or final Matching Score against the compiled unit's regions and reference palette.
 */
export function evaluateArtworkScore(
  paintCanvas: HTMLCanvasElement,
  compiled: CompiledUnitData,
): ScoreEvaluation {
  if (compiled.unit.isFreeCanvas) {
    return {
      coveragePct: 0,
      colorMatchPct: 100,
      cleanlinessPct: 100,
      matchingScore: 100,
      stars: 0,
      points: 0,
      uncoloredRegionIndices: [],
      regionCoverage: {},
    };
  }

  const ctx = paintCanvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) {
    return {
      coveragePct: 0,
      colorMatchPct: 0,
      cleanlinessPct: 100,
      matchingScore: 0,
      stars: 0,
      points: 0,
      uncoloredRegionIndices: [],
      regionCoverage: {},
    };
  }

  const {
    width,
    height,
    regionIdMap,
    inkMask,
    regions,
    referencePixels,
    totalFillablePixels,
  } = compiled;
  const data = ctx.getImageData(0, 0, width, height).data;
  const total = width * height;

  let paintedInside = 0;
  let bleedOutside = 0;
  let colorSimilaritySum = 0;

  const regionPaintedCounts = new Int32Array(regions.length + 1);

  for (let i = 0; i < total; i++) {
    const p4 = i * 4;
    const alpha = data[p4 + 3];
    const rid = regionIdMap[i];

    if (rid > 0 && inkMask[i] === 0) {
      if (alpha > 20) {
        paintedInside++;
        if (rid <= regions.length) {
          regionPaintedCounts[rid]++;
        }

        let tr = referencePixels[p4];
        let tg = referencePixels[p4 + 1];
        let tb = referencePixels[p4 + 2];
        if (!compiled.unit.isCustom && rid <= regions.length) {
          const tRgb = regions[rid - 1].targetRgb;
          tr = tRgb[0];
          tg = tRgb[1];
          tb = tRgb[2];
        }

        const dr = data[p4] - tr;
        const dg = data[p4 + 1] - tg;
        const db = data[p4 + 2] - tb;
        const weightedDist = Math.sqrt(
          2 * dr * dr + 4 * dg * dg + 3 * db * db,
        );
        const similarity = Math.max(0, 1 - weightedDist / 620);
        colorSimilaritySum += similarity;
      }
    } else if (rid === 0 && inkMask[i] === 0) {
      if (alpha > 30) {
        bleedOutside++;
      }
    }
  }

  const coveragePct = Math.min(
    100,
    Math.round((paintedInside / totalFillablePixels) * 100),
  );
  const colorMatchPct =
    paintedInside > 0
      ? Math.min(
          100,
          Math.round((colorSimilaritySum / paintedInside) * 100),
        )
      : 0;

  const bleedRatio = bleedOutside / Math.max(1, totalFillablePixels * 0.15);
  const cleanlinessPct = Math.max(
    0,
    Math.min(100, Math.round(100 - bleedRatio * 35)),
  );

  const matchingScore =
    paintedInside === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            coveragePct * 0.45 +
              colorMatchPct * 0.45 +
              cleanlinessPct * 0.1,
          ),
        );

  const stars =
    matchingScore >= 92
      ? 3
      : matchingScore >= 75
        ? 2
        : matchingScore >= 50
          ? 1
          : 0;

  const points = Math.round(
    matchingScore * 12 + coveragePct * 3 + stars * 150,
  );

  const uncoloredRegionIndices: number[] = [];
  const regionCoverage: Record<number, number> = {};
  for (let r = 0; r < regions.length; r++) {
    const reg = regions[r];
    if (reg.pixelCount < 25) continue;
    const pct = Math.round(
      (regionPaintedCounts[reg.index] / reg.pixelCount) * 100,
    );
    regionCoverage[reg.index] = pct;
    if (pct < 45) {
      uncoloredRegionIndices.push(reg.index);
    }
  }

  return {
    coveragePct,
    colorMatchPct,
    cleanlinessPct,
    matchingScore,
    stars,
    points,
    uncoloredRegionIndices,
    regionCoverage,
  };
}

/**
 * Samples hex color at (x, y) from a canvas.
 */
export function sampleColorFromCanvas(
  canvas: HTMLCanvasElement,
  x: number,
  y: number,
): string | null {
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return null;
  const px = Math.max(0, Math.min(canvas.width - 1, Math.floor(x)));
  const py = Math.max(0, Math.min(canvas.height - 1, Math.floor(y)));
  try {
    const d = ctx.getImageData(px, py, 1, 1).data;
    if (d[3] < 20) return null;
    return rgbToHex(d[0], d[1], d[2]);
  } catch {
    return null;
  }
}
