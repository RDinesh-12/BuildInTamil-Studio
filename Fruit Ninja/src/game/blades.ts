import type {BladeId, BladeSpec} from './types';

export const BLADE_CATALOG: BladeSpec[] = [
  {
    id: 'morning_mist',
    name: 'Morning Mist',
    cost: 0,
    description: 'Crisp teal breeze ribbon with gentle morning shimmer.',
    outerRgb: [118, 199, 192],
    innerRgb: [255, 252, 240],
    tipRgb: [118, 199, 192],
    previewHex: '#76C7C0',
    particleShape: 'petal',
  },
  {
    id: 'sakura_petal',
    name: 'Sakura Blossom',
    cost: 60,
    description: 'Silky rose ribbon leaving drifting sakura petals.',
    outerRgb: [240, 128, 152],
    innerRgb: [255, 242, 246],
    tipRgb: [247, 168, 184],
    previewHex: '#F08098',
    particleShape: 'petal',
  },
  {
    id: 'bamboo_jade',
    name: 'Bamboo Jade',
    cost: 120,
    description: 'Crisp forest emerald edge with fluttering jade leaves.',
    outerRgb: [75, 168, 108],
    innerRgb: [236, 253, 245],
    tipRgb: [110, 212, 146],
    previewHex: '#4BA86C',
    particleShape: 'leaf',
  },
  {
    id: 'sunset_ember',
    name: 'Sunset Ember',
    cost: 200,
    description: 'Warm apricot-gold arc sparking with starbursts.',
    outerRgb: [242, 132, 64],
    innerRgb: [255, 246, 214],
    tipRgb: [250, 178, 86],
    previewHex: '#F28440',
    particleShape: 'starburst',
  },
  {
    id: 'moonlit_star',
    name: 'Moonlit Starlight',
    cost: 320,
    description: 'Luminous twilight-violet edge trailing star diamonds.',
    outerRgb: [168, 120, 232],
    innerRgb: [244, 240, 255],
    tipRgb: [198, 164, 248],
    previewHex: '#A878E8',
    particleShape: 'diamond',
  },
  {
    id: 'prism_gust',
    name: 'Prism Gust',
    cost: 480,
    description: 'Iridescent rainbow wind ribbon cycling every hue.',
    outerRgb: [245, 158, 11],
    innerRgb: [255, 255, 255],
    tipRgb: [56, 189, 248],
    previewHex: '#EC4899',
    particleShape: 'crescent',
    rainbow: true,
  },
];

export function getBladeById(id: BladeId): BladeSpec {
  return BLADE_CATALOG.find((b) => b.id === id) ?? BLADE_CATALOG[0];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}
