import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();
let cachedPaperOverlayUrl: string | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalizeTexture(c: HTMLCanvasElement, repeatX = 1, repeatY = 1, isSRGB = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  if (isSRGB) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates a subtle tileable cold-press watercolor paper data URL
 * used as a viewport-wide `multiply` paper tooth overlay.
 */
export function getPaperOverlayDataUrl(): string {
  if (cachedPaperOverlayUrl) return cachedPaperOverlayUrl;
  const [c, ctx] = createCanvas(160, 160);
  const rand = seeded(409);

  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, 160, 160);

  // Delicate warm-umber & slate watercolor paper fibers
  for (let i = 0; i < 420; i++) {
    const x = rand() * 160;
    const y = rand() * 160;
    const len = 3 + rand() * 10;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(92,72,58,0.08)' : 'rgba(138,116,96,0.06)';
    ctx.lineWidth = 0.75 + rand() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(72,56,44,0.05)' : 'rgba(218,195,165,0.08)';
    ctx.beginPath();
    ctx.arc(rand() * 160, rand() * 160, 0.6 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  cachedPaperOverlayUrl = c.toDataURL('image/png');
  return cachedPaperOverlayUrl;
}

/**
 * Subtle warm watercolor pigment wash texture for soft tonal breakup on stylized hills & foliage.
 */
export function getWatercolorWashTexture(baseHex: string, tintHex: string, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const key = `wash:${baseHex}:${tintHex}:${repeatX}:${repeatY}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(256, 256);
  const rand = seeded(913);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Soft overlapping wet-on-wet gouache dab circles
  for (let i = 0; i < 36; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 24 + rand() * 48;
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, `${tintHex}33`);
    g.addColorStop(0.7, `${tintHex}14`);
    g.addColorStop(1, `${tintHex}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine pencil tooth hatches
  ctx.strokeStyle = 'rgba(46, 36, 30, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 120; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8 + rand() * 10, y + 3 + rand() * 5);
    ctx.stroke();
  }

  const tex = finalizeTexture(c, repeatX, repeatY, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Hand-inked cobblestone viaduct texture with warm stone variance, mossy verges & center guide path.
 */
export function getCobblestoneTrackTexture(trackHex: string, stripeHex: string, trimHex: string, trackLength: number): THREE.CanvasTexture {
  const repY = Math.max(4, Math.round(trackLength / 10));
  const key = `track:${trackHex}:${stripeHex}:${trimHex}:${repY}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(256, 512);
  const rand = seeded(2026);

  ctx.fillStyle = trackHex;
  ctx.fillRect(0, 0, 256, 512);

  // Mossy grassy curb verges at left & right edges
  const leftVerge = ctx.createLinearGradient(0, 0, 26, 0);
  leftVerge.addColorStop(0, trimHex);
  leftVerge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftVerge;
  ctx.fillRect(0, 0, 26, 512);

  const rightVerge = ctx.createLinearGradient(256, 0, 230, 0);
  rightVerge.addColorStop(0, trimHex);
  rightVerge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightVerge;
  ctx.fillRect(230, 0, 26, 512);

  // Hand-drawn paving stones in staggered rows
  const rows = 10;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const offset = (r % 2) * 32;
    for (let col = -1; col <= cols; col++) {
      const sx = col * 64 + offset + 4;
      const sy = r * rowH + 4;
      const sw = 56;
      const sh = rowH - 8;
      const shade = Math.floor((rand() - 0.5) * 28);
      ctx.fillStyle = shade > 0 ? `rgba(255,248,225,0.14)` : `rgba(42,33,27,0.12)`;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 8);
      ctx.fill();

      // Sunlit upper lip on stone
      ctx.strokeStyle = 'rgba(255,250,235,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx + 6, sy + 2);
      ctx.lineTo(sx + sw - 6, sy + 2);
      ctx.stroke();

      // Charcoal mortar sketch outline
      ctx.strokeStyle = 'rgba(42,33,27,0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 8);
      ctx.stroke();
    }
  }

  // Soft hand-painted center path dashes + delicate wildflower specks
  ctx.fillStyle = stripeHex;
  ctx.globalAlpha = 0.72;
  for (let y = 18; y < 512; y += 64) {
    ctx.beginPath();
    ctx.roundRect(122, y, 12, 34, 6);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < 40; i++) {
    const x = i % 2 === 0 ? 4 + rand() * 14 : 238 + rand() * 14;
    const y = rand() * 512;
    ctx.fillStyle = i % 3 === 0 ? '#fef3c7' : '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 1.8 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTexture(c, 1, repY, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Hand-brushed timber grain with warm knots and sepia ink contour lines.
 */
export function getWoodTimberTexture(baseHex = '#b87d4b', darkHex = '#7c4a24'): THREE.CanvasTexture {
  const key = `wood:${baseHex}:${darkHex}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(256, 256);
  const rand = seeded(517);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Plank seams & subtle color alternation
  for (let p = 0; p < 4; p++) {
    const px = p * 64;
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255,245,220,0.08)' : 'rgba(60,34,15,0.08)';
    ctx.fillRect(px, 0, 64, 256);

    ctx.strokeStyle = darkHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 256);
    ctx.stroke();
  }

  // Hand-sketched wood grain arcs
  for (let i = 0; i < 42; i++) {
    const x = rand() * 256;
    ctx.strokeStyle = i % 3 === 0 ? darkHex : 'rgba(65,38,18,0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rand() - 0.5) * 14, 85, x + (rand() - 0.5) * 14, 170, x, 256);
    ctx.stroke();
  }

  const tex = finalizeTexture(c, 1, 1, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Chiseled watercolor masonry stone texture for castles, destructible walls & bridge piers.
 */
export function getStoneMasonryTexture(baseHex = '#e6decb', mossTint = '#749f66', repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const key = `stone:${baseHex}:${mossTint}:${repeatX}:${repeatY}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(256, 256);
  const rand = seeded(771);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 4;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 42;
    for (let col = -1; col <= 3; col++) {
      const x = col * 85 + off + 3;
      const y = r * rowH + 3;
      const w = 79;
      const h = rowH - 6;

      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,240,0.22)' : 'rgba(66,54,44,0.09)';
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5);
      ctx.fill();

      ctx.strokeStyle = 'rgba(45,35,30,0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5);
      ctx.stroke();
    }
  }

  // Subtle creeping moss dabs & pencil flecks
  for (let i = 0; i < 16; i++) {
    const mx = rand() * 256;
    const my = rand() * 256;
    ctx.fillStyle = `${mossTint}44`;
    ctx.beginPath();
    ctx.arc(mx, my, 8 + rand() * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = finalizeTexture(c, repeatX, repeatY, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Storybook gouache sky gradient with warm horizon glow and delicate cirrus cloud wisps.
 */
export function getSkyGouacheTexture(topHex: string, midHex: string, horizonHex: string): THREE.CanvasTexture {
  const key = `sky:${topHex}:${midHex}:${horizonHex}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(512, 512);
  const rand = seeded(888);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.54, midHex);
  grad.addColorStop(0.84, horizonHex);
  grad.addColorStop(1, '#fff9eb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit halo wash
  const sunGrad = ctx.createRadialGradient(360, 145, 16, 360, 145, 220);
  sunGrad.addColorStop(0, 'rgba(255, 252, 232, 0.55)');
  sunGrad.addColorStop(0.5, 'rgba(255, 240, 200, 0.18)');
  sunGrad.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Hand-painted cirrus wisps across upper sky
  for (let i = 0; i < 24; i++) {
    const cx = rand() * 512;
    const cy = 65 + rand() * 230;
    const w = 60 + rand() * 120;
    const h = 10 + rand() * 16;
    const wg = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.5);
    wg.addColorStop(0, 'rgba(255,253,246,0.34)');
    wg.addColorStop(1, 'rgba(255,253,246,0)');
    ctx.fillStyle = wg;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, h / w);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
    ctx.restore();
    ctx.fill();
  }

  const tex = finalizeTexture(c, 1, 1, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Soft ink-wash ground contact shadow blob beneath runners & obstacles.
 */
export function getSoftShadowTexture(): THREE.CanvasTexture {
  const key = 'soft-shadow-blob';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(42, 33, 27, 0.52)');
  g.addColorStop(0.55, 'rgba(42, 33, 27, 0.24)');
  g.addColorStop(1, 'rgba(42, 33, 27, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  const tex = finalizeTexture(c, 1, 1, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Hand-lettered watercolor banner texture for Math, Mutation & Mystery gates.
 */
export function createSketchGateBannerTexture(label: string, sublabel: string, colorHex: string, kind: 'count' | 'mutate' | 'trap' | 'mystery'): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 256);
  const rand = seeded(label.length * 37 + sublabel.length * 13);

  // Warm parchment base
  ctx.fillStyle = '#fcf6e6';
  ctx.fillRect(0, 0, 512, 256);

  // Tinted watercolor wash card inside parchment border
  const washGrad = ctx.createLinearGradient(0, 0, 0, 256);
  washGrad.addColorStop(0, colorHex);
  washGrad.addColorStop(1, '#31251f');
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 228, 28);
  ctx.fillStyle = washGrad;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Painterly translucent watercolor highlights
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,235,0.18)' : 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.arc(36 + rand() * 440, 32 + rand() * 190, 18 + rand() * 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hand-inked inner double border
  ctx.strokeStyle = '#2b211b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(16, 16, 480, 224, 26);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 232, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(24, 24, 464, 208, 20);
  ctx.stroke();

  // Small botanical corner star / potion badge
  ctx.fillStyle = '#fff9e6';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const badgeIcon = kind === 'mutate' ? '✦ POTION ✦' : kind === 'mystery' ? '✦ LUCKY SPIN ✦' : kind === 'trap' ? '⚠ WATCH OUT' : '✦ SQUAD GATE ✦';
  ctx.fillStyle = 'rgba(43, 33, 27, 0.45)';
  ctx.fillText(badgeIcon, 258, 52);
  ctx.fillStyle = '#fffbeb';
  ctx.fillText(badgeIcon, 256, 50);

  // Main Gate Label
  ctx.font = '900 58px system-ui, -apple-system, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#2b211b';
  ctx.strokeText(label, 256, 124);
  ctx.fillStyle = '#fffef6';
  ctx.fillText(label, 256, 124);

  // Sub-label in warm cream pill
  ctx.fillStyle = 'rgba(43, 33, 27, 0.72)';
  ctx.beginPath();
  ctx.roundRect(96, 174, 320, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(sublabel, 256, 195);

  return finalizeTexture(c, 1, 1, true);
}

/**
 * Painted wind-carved Launch Viaduct texture (warm amber stone + painted cream/teal wind chevrons).
 */
export function createWindRampTexture(): THREE.CanvasTexture {
  const key = 'wind-ramp-viaduct';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(256, 512);
  const bg = ctx.createLinearGradient(0, 512, 0, 0);
  bg.addColorStop(0, '#4f6d7a');
  bg.addColorStop(0.45, '#5da399');
  bg.addColorStop(1, '#f59e0b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  // Painted sunlit side timber rails
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 18, 512);
  ctx.fillRect(238, 0, 18, 512);
  ctx.strokeStyle = '#2b211b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 0, 252, 512);

  // Wind chevrons pointing toward sky launch
  for (let y = 448; y >= 32; y -= 72) {
    ctx.strokeStyle = '#2b211b';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(46, y + 26);
    ctx.lineTo(128, y - 16);
    ctx.lineTo(210, y + 26);
    ctx.stroke();

    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(46, y + 26);
    ctx.lineTo(128, y - 16);
    ctx.lineTo(210, y + 26);
    ctx.stroke();
  }

  const tex = finalizeTexture(c, 1, 1, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Sunlit painted courtyard mosaic texture for the final Landing Arena floor.
 */
export function createArenaCourtyardTexture(): THREE.CanvasTexture {
  const key = 'arena-courtyard';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#d9ccb2';
  ctx.fillRect(0, 0, 256, 256);

  const tile = 64;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const even = (r + col) % 2 === 0;
      ctx.fillStyle = even ? '#e8dcc3' : '#cfc0a2';
      ctx.fillRect(col * tile, r * tile, tile, tile);
      ctx.strokeStyle = 'rgba(43,33,27,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * tile + 1, r * tile + 1, tile - 2, tile - 2);
    }
  }

  const tex = finalizeTexture(c, 4, 8, true);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Hand-painted courtyard distance pad banner (x1..x5).
 */
export function createMultiplierBannerTexture(mult: number, bgHex: string): THREE.CanvasTexture {
  const key = `mult-banner:${mult}:${bgHex}`;
  const hit = textureCache.get(key);
  if (hit) return hit;

  const [c, ctx] = createCanvas(512, 160);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);

  // Subtle watercolor highlights
  ctx.fillStyle = 'rgba(255,250,232,0.18)';
  ctx.fillRect(0, 0, 512, 54);

  ctx.strokeStyle = '#2b211b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 150);

  ctx.font = '900 84px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#2b211b';
  ctx.strokeText(`x${mult} BONUS`, 256, 84);
  ctx.fillStyle = '#fffbeb';
  ctx.fillText(`x${mult} BONUS`, 256, 84);

  const tex = finalizeTexture(c, 1, 1, true);
  textureCache.set(key, tex);
  return tex;
}
