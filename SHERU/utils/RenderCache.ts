/**
 * Offscreen sprite, static tile, gradient, and radial glow stamp caches.
 * Eliminates per-frame `createRadialGradient` / `createLinearGradient` allocations,
 * repeated static procedural drawing, and slow `ctx.filter` passes across devices.
 */

const MAX_SPRITE_CACHE_ENTRIES = 160;
const MAX_GLOW_CACHE_ENTRIES = 64;
const MAX_SILHOUETTE_CACHE_ENTRIES = 16;

const spriteCache = new Map<string, HTMLCanvasElement>();
const glowStampCache = new Map<string, HTMLCanvasElement>();
const silhouetteCache = new Map<string, HTMLCanvasElement>();
const gradientCache = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasGradient>>();

function setBounded<V>(map: Map<string, V>, key: string, value: V, limit: number): void {
  if (map.size >= limit && !map.has(key)) {
    const oldest = map.keys().next();
    if (!oldest.done) {
      map.delete(oldest.value);
    }
  }
  map.set(key, value);
}

/** Creates an offscreen 2D canvas safely when running in a browser document. */
export function createOffscreenCanvas(
  width: number,
  height: number,
): {canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D} | null {
  if (typeof document === 'undefined') return null;
  const w = Math.max(1, Math.ceil(width));
  const h = Math.max(1, Math.ceil(height));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return {canvas, ctx};
}

/**
 * Returns a cached offscreen sprite / static layer tile for `key`, invoking `draw` once
 * at internal resolution `(width * supersample, height * supersample)`.
 */
export function getCachedSprite(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  supersample = 1,
): HTMLCanvasElement | null {
  const existing = spriteCache.get(key);
  if (existing) return existing;

  const w = Math.max(1, Math.ceil(width * supersample));
  const h = Math.max(1, Math.ceil(height * supersample));
  const surface = createOffscreenCanvas(w, h);
  if (!surface) return null;

  if (supersample !== 1) {
    surface.ctx.scale(supersample, supersample);
  }
  draw(surface.ctx, width, height);
  setBounded(spriteCache, key, surface.canvas, MAX_SPRITE_CACHE_ENTRIES);
  return surface.canvas;
}

/**
 * Pre-renders a centered radial glow bitmap once so runtime glows use a single fast
 * `drawImage` blit with dynamic radius & alpha instead of allocating `CanvasGradient`.
 */
export function getRadialGlowStamp(
  innerColor: string,
  midColor: string | null = null,
  outerColor = 'rgba(0,0,0,0)',
  midStop = 0.45,
  size = 128,
): HTMLCanvasElement | null {
  const key = `${innerColor}|${midColor ?? ''}|${outerColor}|${midStop}|${size}`;
  const existing = glowStampCache.get(key);
  if (existing) return existing;

  const surface = createOffscreenCanvas(size, size);
  if (!surface) return null;

  const {ctx, canvas} = surface;
  const r = size * 0.5;
  const g = ctx.createRadialGradient(r, r, 1, r, r, r);
  g.addColorStop(0, innerColor);
  if (midColor) {
    g.addColorStop(midStop, midColor);
  }
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  setBounded(glowStampCache, key, canvas, MAX_GLOW_CACHE_ENTRIES);
  return canvas;
}

/** Draws a pre-baked radial glow stamp centered at `(cx, cy)` scaled to `radius`. */
export function drawRadialGlowStamp(
  ctx: CanvasRenderingContext2D,
  stamp: HTMLCanvasElement | null,
  cx: number,
  cy: number,
  radius: number,
  alpha = 1,
): void {
  if (!stamp || radius <= 0 || alpha <= 0.005) return;
  const prevAlpha = ctx.globalAlpha;
  if (alpha < 0.999) {
    ctx.globalAlpha = prevAlpha * alpha;
  }
  ctx.drawImage(stamp, cx - radius, cy - radius, radius * 2, radius * 2);
  if (alpha < 0.999) {
    ctx.globalAlpha = prevAlpha;
  }
}

/**
 * Caches a per-context `CanvasGradient` for fixed or local-origin gradient spans
 * (eliminates repeated `createLinearGradient` allocations during static/local draws).
 */
export function getCachedLinearGradient(
  ctx: CanvasRenderingContext2D,
  key: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly [number, string][],
): CanvasGradient {
  let byKey = gradientCache.get(ctx);
  if (!byKey) {
    byKey = new Map<string, CanvasGradient>();
    gradientCache.set(ctx, byKey);
  }
  const existing = byKey.get(key);
  if (existing) return existing;

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  if (byKey.size >= 120) {
    const oldest = byKey.keys().next();
    if (!oldest.done) byKey.delete(oldest.value);
  }
  byKey.set(key, grad);
  return grad;
}

/**
 * Bakes a tinted silhouette of an image region once so `MemoryCinema` never uses
 * expensive or Safari-unsupported `ctx.filter = 'brightness(...)'`.
 */
export function getCachedSilhouette(
  key: string,
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  tintHex = '#07040d',
): HTMLCanvasElement | null {
  const existing = silhouetteCache.get(key);
  if (existing) return existing;
  if (!img.complete || img.naturalWidth <= 0) return null;

  const surface = createOffscreenCanvas(sw, sh);
  if (!surface) return null;

  const {ctx, canvas} = surface;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, sw, sh);
  ctx.globalCompositeOperation = 'source-over';

  setBounded(silhouetteCache, key, canvas, MAX_SILHOUETTE_CACHE_ENTRIES);
  return canvas;
}
