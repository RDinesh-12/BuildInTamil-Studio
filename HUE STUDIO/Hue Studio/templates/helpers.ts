/**
 * Organic hand-drawn SVG path & sketch-detail builders for Hue Studio.
 * Unlike rigid geometric primitives, every builder introduces subtle natural
 * asymmetry, varied curves, and storybook hand-inked character while keeping
 * every region 100% closed (watertight) for Flood Fill & Stay-in-Lines.
 */

export const rectPath = (x: number, y: number, w: number, h: number) =>
  `M${x},${y} H${x + w} V${y + h} H${x} Z`;

export const circlePath = (cx: number, cy: number, r: number) =>
  `M${cx - r},${cy} A${r},${r} 0 1,0 ${cx + r},${cy} A${r},${r} 0 1,0 ${cx - r},${cy} Z`;

export const ellipsePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx},${cy} A${rx},${ry} 0 1,0 ${cx + rx},${cy} A${rx},${ry} 0 1,0 ${cx - rx},${cy} Z`;

/** Hand-drawn slightly organic rounded plank / box (never a sterile CAD rectangle). */
export const organicBoxPath = (
  x: number,
  y: number,
  w: number,
  h: number,
  bulge = 1.6,
  corner = 5,
) => {
  const x2 = x + w;
  const y2 = y + h;
  const mx = x + w / 2;
  const my = y + h / 2;
  return `M${x + corner},${y} Q${mx},${y - bulge} ${x2 - corner},${y} Q${x2},${y} ${x2},${y + corner} Q${x2 + bulge},${my} ${x2},${y2 - corner} Q${x2},${y2} ${x2 - corner},${y2} Q${mx},${y2 + bulge} ${x + corner},${y2} Q${x},${y2} ${x},${y2 - corner} Q${x - bulge},${my} ${x},${y + corner} Q${x},${y} ${x + corner},${y} Z`;
};

/** Organic slightly uneven pebble / stone / spot shape. */
export const organicBlobPath = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed = 1,
  wobble = 0.14,
) => {
  const pts = 10;
  const verts: Array<{x: number; y: number}> = [];
  for (let i = 0; i < pts; i++) {
    const a = (i * Math.PI * 2) / pts;
    const mod =
      1 +
      wobble *
        (0.65 * Math.sin(a * 3 + seed) + 0.35 * Math.cos(a * 5 - seed * 1.4));
    verts.push({
      x: +(cx + Math.cos(a) * rx * mod).toFixed(1),
      y: +(cy + Math.sin(a) * ry * mod).toFixed(1),
    });
  }
  const parts: string[] = [];
  for (let i = 0; i < pts; i++) {
    const p0 = verts[i];
    const p1 = verts[(i + 1) % pts];
    const mx = +((p0.x + p1.x) / 2).toFixed(1);
    const my = +((p0.y + p1.y) / 2).toFixed(1);
    if (i === 0) {
      const pLast = verts[pts - 1];
      const smx = +((pLast.x + p0.x) / 2).toFixed(1);
      const smy = +((pLast.y + p0.y) / 2).toFixed(1);
      parts.push(`M${smx},${smy}`);
    }
    parts.push(`Q${p0.x},${p0.y} ${mx},${my}`);
  }
  return parts.join(' ') + ' Z';
};

/** Hand-drawn 4- or 5-point twinkling storybook star with gentle asymmetry. */
export const sketchStarPath = (
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  pts = 4,
  tilt = 0.08,
) => {
  const parts: string[] = [];
  for (let i = 0; i < pts * 2; i++) {
    const isOuter = i % 2 === 0;
    const rMod = isOuter ? 1 + 0.08 * Math.sin(i * 1.7) : 1;
    const r = (isOuter ? outerR : innerR) * rMod;
    const angle = (i * Math.PI) / pts - Math.PI / 2 + tilt;
    const x = +(cx + Math.cos(angle) * r).toFixed(1);
    const y = +(cy + Math.sin(angle) * r).toFixed(1);
    parts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return parts.join(' ') + ' Z';
};

/** Hand-sketched cumulus cloud with billowing uneven puffs & softly undulating flat base. */
export const sketchCloudPath = (cx: number, cy: number, s = 1) => {
  const x = (dx: number) => +(cx + dx * s).toFixed(1);
  const y = (dy: number) => +(cy + dy * s).toFixed(1);
  return `M${x(-52)},${y(12)} C${x(-64)},${y(10)} ${x(-62)},${y(-10)} ${x(-42)},${y(-12)} C${x(-42)},${y(-30)} ${x(-18)},${y(-38)} ${x(-5)},${y(-24)} C${x(5)},${y(-40)} ${x(34)},${y(-34)} ${x(38)},${y(-14)} C${x(56)},${y(-14)} ${x(62)},${y(6)} ${x(48)},${y(12)} Q${x(18)},${y(16)} ${x(-8)},${y(13)} Q${x(-32)},${y(16)} ${x(-52)},${y(12)} Z`;
};

/** Cloud underside hatching ticks for hand-drawn storybook depth. */
export const sketchCloudDetails = (cx: number, cy: number, s = 1) => {
  const x = (dx: number) => +(cx + dx * s).toFixed(1);
  const y = (dy: number) => +(cy + dy * s).toFixed(1);
  return `M${x(-36)},${y(8)} Q${x(-22)},${y(12)} ${x(-10)},${y(8)} M${x(6)},${y(9)} Q${x(22)},${y(13)} ${x(36)},${y(8)} M${x(-18)},${y(-22)} Q${x(-8)},${y(-26)} ${x(0)},${y(-20)}`;
};

/** Expressive hand-drawn wildflower petals with slightly varied organic petal lobes. */
export const organicFlowerPath = (
  cx: number,
  cy: number,
  r: number,
  petals = 5,
  seed = 0.4,
) => {
  const parts: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a0 = (i * Math.PI * 2) / petals - Math.PI / 2 + seed * 0.2;
    const a1 = ((i + 1) * Math.PI * 2) / petals - Math.PI / 2 + seed * 0.2;
    const lenScale = 1 + 0.1 * Math.sin(i * 2.3 + seed);
    const sx = +(cx + Math.cos(a0) * (r * 0.3)).toFixed(1);
    const sy = +(cy + Math.sin(a0) * (r * 0.3)).toFixed(1);
    const c1x = +(cx + Math.cos(a0 + 0.1) * (r * 1.24 * lenScale)).toFixed(1);
    const c1y = +(cy + Math.sin(a0 + 0.1) * (r * 1.24 * lenScale)).toFixed(1);
    const c2x = +(cx + Math.cos(a1 - 0.1) * (r * 1.24 * lenScale)).toFixed(1);
    const c2y = +(cy + Math.sin(a1 - 0.1) * (r * 1.24 * lenScale)).toFixed(1);
    const ex = +(cx + Math.cos(a1) * (r * 0.3)).toFixed(1);
    const ey = +(cy + Math.sin(a1) * (r * 0.3)).toFixed(1);
    if (i === 0) parts.push(`M${sx},${sy}`);
    parts.push(`C${c1x},${c1y} ${c2x},${c2y} ${ex},${ey}`);
  }
  return parts.join(' ') + ' Z';
};

/** Radial petal vein & center stipple lines for flowers (non-blocking sketchDetails). */
export const flowerVeinDetails = (
  cx: number,
  cy: number,
  r: number,
  petals = 5,
  seed = 0.4,
) => {
  const segs: string[] = [];
  for (let i = 0; i < petals; i++) {
    const midA = ((i + 0.5) * Math.PI * 2) / petals - Math.PI / 2 + seed * 0.2;
    const x1 = +(cx + Math.cos(midA) * (r * 0.38)).toFixed(1);
    const y1 = +(cy + Math.sin(midA) * (r * 0.38)).toFixed(1);
    const x2 = +(cx + Math.cos(midA) * (r * 0.72)).toFixed(1);
    const y2 = +(cy + Math.sin(midA) * (r * 0.72)).toFixed(1);
    segs.push(`M${x1},${y1} L${x2},${y2}`);
  }
  return segs.join(' ');
};

/** Hand-drawn asymmetrical wind-swept evergreen pine silhouette (never geometric triangles!). */
export const sketchPinePath = (
  cx: number,
  baseY: number,
  w: number,
  h: number,
  lean = 3,
) => {
  const x = (dx: number) => +(cx + dx).toFixed(1);
  const y = (dy: number) => +(baseY - dy).toFixed(1);
  return (
    `M${x(lean)},${y(h)} ` +
    `Q${x(-w * 0.14)},${y(h * 0.78)} ${x(-w * 0.32)},${y(h * 0.65)} ` +
    `Q${x(-w * 0.2)},${y(h * 0.66)} ${x(-w * 0.14)},${y(h * 0.61)} ` +
    `Q${x(-w * 0.34)},${y(h * 0.45)} ${x(-w * 0.46)},${y(h * 0.33)} ` +
    `Q${x(-w * 0.3)},${y(h * 0.35)} ${x(-w * 0.22)},${y(h * 0.29)} ` +
    `Q${x(-w * 0.44)},${y(h * 0.14)} ${x(-w * 0.54)},${y(2)} ` +
    `Q${x(-w * 0.22)},${y(8)} ${x(0)},${y(-2)} ` +
    `Q${x(w * 0.26)},${y(7)} ${x(w * 0.55)},${y(3)} ` +
    `Q${x(w * 0.4)},${y(h * 0.16)} ${x(w * 0.24)},${y(h * 0.3)} ` +
    `Q${x(w * 0.35)},${y(h * 0.35)} ${x(w * 0.45)},${y(h * 0.34)} ` +
    `Q${x(w * 0.28)},${y(h * 0.5)} ${x(w * 0.16)},${y(h * 0.62)} ` +
    `Q${x(w * 0.25)},${y(h * 0.66)} ${x(w * 0.34)},${y(h * 0.64)} ` +
    `Q${x(w * 0.16 + lean * 0.5)},${y(h * 0.82)} ${x(lean)},${y(h)} Z`
  );
};

/** Hand-drawn pine needle cluster hatch ticks inside a pine silhouette. */
export const sketchPineDetails = (
  cx: number,
  baseY: number,
  w: number,
  h: number,
) => {
  const x = (dx: number) => +(cx + dx).toFixed(1);
  const y = (dy: number) => +(baseY - dy).toFixed(1);
  return (
    `M${x(-w * 0.12)},${y(h * 0.52)} Q${x(0)},${y(h * 0.48)} ${x(w * 0.14)},${y(h * 0.54)} ` +
    `M${x(-w * 0.24)},${y(h * 0.22)} Q${x(-w * 0.05)},${y(h * 0.18)} ${x(w * 0.18)},${y(h * 0.24)} ` +
    `M${x(0)},${y(h * 0.72)} L${x(-2)},${y(h * 0.58)}`
  );
};

/** Organic jagged crystal spire with subtle asymmetric bevels. */
export const crystalSpirePath = (
  bx: number,
  by: number,
  w: number,
  h: number,
  tilt = 0,
) => {
  const hw = w / 2;
  const tx = +(bx + tilt).toFixed(1);
  const ty = +(by - h).toFixed(1);
  const syL = +(by - h * 0.74).toFixed(1);
  const syR = +(by - h * 0.68).toFixed(1);
  return `M${bx - hw},${by} L${bx - hw * 1.1 + tilt * 0.38},${syL} L${tx},${ty} L${bx + hw * 1.06 + tilt * 0.42},${syR} L${bx + hw},${by} Q${bx},${by + 4} ${bx - hw},${by} Z`;
};

export const crystalFacetRightPath = (
  bx: number,
  by: number,
  w: number,
  h: number,
  tilt = 0,
) => {
  const hw = w / 2;
  const tx = +(bx + tilt).toFixed(1);
  const ty = +(by - h).toFixed(1);
  const syR = +(by - h * 0.68).toFixed(1);
  return `M${tx},${ty} L${bx + hw * 1.06 + tilt * 0.42},${syR} L${bx + hw},${by} L${bx + tilt * 0.18},${by + 2} Z`;
};
