import {SpriteConfig} from './utils/helper';

/**
 * Configuration for Fruit Breeze.
 */
export const CONFIG = {
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },
  title: {
    value: 'Fruit Breeze',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 1376,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 768,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },

  // System Constants
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // Theme Aesthetics (Watercolor Storybook Countryside)
  backgroundColor: {
    value: '#F5EBD6',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#2D4732',
    type: 'color',
    label: 'Primary Ink Color',
    group: 'THEME',
  },
  accentColor: {
    value: '#E86F68',
    type: 'color',
    label: 'Accent Coral Color',
    group: 'THEME',
  },
  fontFamily: {
    value: '"Nunito", "Segoe UI", sans-serif',
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // Audio & Haptics
  defaultMusicVolume: {
    value: 0.25,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.6,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },
  enableHaptics: {
    value: true,
    type: 'boolean',
    label: 'Enable Haptics',
    group: 'AUDIO',
  },

  // Rules & Gameplay Physics
  startingLives: {
    value: 5,
    type: 'number',
    label: 'Starting Lives (Classic)',
    group: 'Rules',
  },
  gravity: {
    value: 620,
    type: 'number',
    label: 'Gravity (px/s^2)',
    group: 'Physics',
  },
  spawnIntervalSec: {
    value: 2.3,
    type: 'number',
    label: 'Base Wave Interval (s)',
    group: 'Rules',
  },
  bombChanceBase: {
    value: 0.14,
    type: 'number',
    label: 'Base Ember Bomb Chance',
    group: 'Rules',
  },
  perfectSliceRatio: {
    value: 0.25,
    type: 'number',
    label: 'Perfect Slice Core Ratio',
    group: 'Rules',
  },
  perfectSliceBonus: {
    value: 5,
    type: 'number',
    label: 'Perfect Slice Bonus',
    group: 'Rules',
  },
  goldenFruitBonus: {
    value: 25,
    type: 'number',
    label: 'Golden Fruit Points',
    group: 'Rules',
  },
  comboMinCount: {
    value: 3,
    type: 'number',
    label: 'Minimum Combo Fruits',
    group: 'Rules',
  },
  comboWindowSec: {
    value: 0.28,
    type: 'number',
    label: 'Combo Chain Window (s)',
    group: 'Rules',
  },
  levelStepScore: {
    value: 50,
    type: 'number',
    label: 'Points Per Garden Tier',
    group: 'Rules',
  },

  // Asset Dimensions & Aspect Ratios (Authoritative from read_assets_metadata)
  assetBackdropAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Garden Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetBackdropSunsetAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Sunset Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetBackdropTwilightAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Twilight Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetBackdropMoonlitAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Moonlit Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetBackdropWidth: {
    value: 1376,
    type: 'number',
    label: 'Garden Backdrop Width',
    group: 'ASSETS',
  },
  assetBackdropHeight: {
    value: 768,
    type: 'number',
    label: 'Garden Backdrop Height',
    group: 'ASSETS',
  },

  assetAppleAspectRatio: {
    value: 599 / 738,
    type: 'number',
    label: 'Apple Aspect Ratio',
    group: 'ASSETS',
  },
  assetAppleHeight: {
    value: 112,
    type: 'number',
    label: 'Apple Draw Height',
    group: 'ASSETS',
  },

  assetWatermelonAspectRatio: {
    value: 595 / 647,
    type: 'number',
    label: 'Watermelon Aspect Ratio',
    group: 'ASSETS',
  },
  assetWatermelonHeight: {
    value: 136,
    type: 'number',
    label: 'Watermelon Draw Height',
    group: 'ASSETS',
  },

  assetOrangeAspectRatio: {
    value: 568 / 575,
    type: 'number',
    label: 'Orange Aspect Ratio',
    group: 'ASSETS',
  },
  assetOrangeHeight: {
    value: 108,
    type: 'number',
    label: 'Orange Draw Height',
    group: 'ASSETS',
  },

  assetMangoAspectRatio: {
    value: 597 / 715,
    type: 'number',
    label: 'Mango Aspect Ratio',
    group: 'ASSETS',
  },
  assetMangoHeight: {
    value: 120,
    type: 'number',
    label: 'Mango Draw Height',
    group: 'ASSETS',
  },

  assetPineappleAspectRatio: {
    value: 414 / 892,
    type: 'number',
    label: 'Pineapple Aspect Ratio',
    group: 'ASSETS',
  },
  assetPineappleHeight: {
    value: 162,
    type: 'number',
    label: 'Pineapple Draw Height',
    group: 'ASSETS',
  },

  assetStrawberryAspectRatio: {
    value: 535 / 618,
    type: 'number',
    label: 'Strawberry Aspect Ratio',
    group: 'ASSETS',
  },
  assetStrawberryHeight: {
    value: 92,
    type: 'number',
    label: 'Strawberry Draw Height',
    group: 'ASSETS',
  },

  assetPeachAspectRatio: {
    value: 658 / 664,
    type: 'number',
    label: 'Peach Aspect Ratio',
    group: 'ASSETS',
  },
  assetPeachHeight: {
    value: 112,
    type: 'number',
    label: 'Peach Draw Height',
    group: 'ASSETS',
  },

  assetDragonfruitAspectRatio: {
    value: 804 / 588,
    type: 'number',
    label: 'Dragonfruit Aspect Ratio',
    group: 'ASSETS',
  },
  assetDragonfruitHeight: {
    value: 108,
    type: 'number',
    label: 'Dragonfruit Draw Height',
    group: 'ASSETS',
  },

  assetGoldenAspectRatio: {
    value: 668 / 617,
    type: 'number',
    label: 'Golden Fruit Aspect Ratio',
    group: 'ASSETS',
  },
  assetGoldenHeight: {
    value: 118,
    type: 'number',
    label: 'Golden Fruit Draw Height',
    group: 'ASSETS',
  },

  assetBombAspectRatio: {
    value: 542 / 501,
    type: 'number',
    label: 'Ember Bomb Aspect Ratio',
    group: 'ASSETS',
  },
  assetBombHeight: {
    value: 116,
    type: 'number',
    label: 'Ember Bomb Draw Height',
    group: 'ASSETS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

/**
 * Type helper for reading values in game code
 */
export type ConfigKey = keyof typeof CONFIG;

/**
 * Gets a configuration value by key.
 * @param key The configuration key.
 * @return The configuration value.
 */
export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

/**
 * Optional presets
 */
export const PRESETS = {};

export const THEME = {
  creamBg: '#FAF5E8',
  parchmentBg: '#F5EBD6',
  borderSepia: '#C9A87C',
  borderDarkSepia: '#8C6D46',
  forestInk: '#2D4732',
  sageMuted: '#5C735B',
  coralAccent: '#E86F68',
  honeyGold: '#E8A838',
  crimsonAlert: '#D9443A',
  displayFont: '"Fraunces", Georgia, serif',
  bodyFont: '"Nunito", "Segoe UI", sans-serif',
};

export type FruitKind =
  | 'watermelon'
  | 'pineapple'
  | 'dragonfruit'
  | 'mango'
  | 'apple'
  | 'orange'
  | 'peach'
  | 'strawberry'
  | 'golden';

export interface FruitSpec {
  kind: FruitKind;
  assetKey: string;
  label: string;
  points: number;
  juiceColors: [string, string, string];
  fleshColor: string;
  pitchScale: number;
  heavy: boolean;
  hitRadiusScale: number;
}

export const FRUIT_SPECS: Record<FruitKind, FruitSpec> = {
  watermelon: {
    kind: 'watermelon',
    assetKey: 'fruit_watermelon',
    label: 'Garden Watermelon',
    points: 3,
    juiceColors: ['#E84A5F', '#F47C8B', '#3E7B48'],
    fleshColor: '#F26B7A',
    pitchScale: 0.85,
    heavy: true,
    hitRadiusScale: 0.44,
  },
  pineapple: {
    kind: 'pineapple',
    assetKey: 'fruit_pineapple',
    label: 'Honey Pineapple',
    points: 3,
    juiceColors: ['#F6C945', '#FDE38A', '#5E9B52'],
    fleshColor: '#FCE17D',
    pitchScale: 0.9,
    heavy: true,
    hitRadiusScale: 0.36,
  },
  dragonfruit: {
    kind: 'dragonfruit',
    assetKey: 'fruit_dragonfruit',
    label: 'Dragon Fruit',
    points: 3,
    juiceColors: ['#DF4B82', '#F7A8C4', '#FAF5EE'],
    fleshColor: '#F9EFF4',
    pitchScale: 1.05,
    heavy: false,
    hitRadiusScale: 0.42,
  },
  mango: {
    kind: 'mango',
    assetKey: 'fruit_mango',
    label: 'Golden Mango',
    points: 2,
    juiceColors: ['#F79D3C', '#FAD06C', '#EE6E62'],
    fleshColor: '#FDCB6E',
    pitchScale: 0.98,
    heavy: false,
    hitRadiusScale: 0.42,
  },
  apple: {
    kind: 'apple',
    assetKey: 'fruit_apple',
    label: 'Orchard Apple',
    points: 2,
    juiceColors: ['#E85A5A', '#F9E4C8', '#6B9E58'],
    fleshColor: '#FFF0D6',
    pitchScale: 1.1,
    heavy: false,
    hitRadiusScale: 0.42,
  },
  orange: {
    kind: 'orange',
    assetKey: 'fruit_orange',
    label: 'Sunlit Tangerine',
    points: 2,
    juiceColors: ['#F58A2C', '#FDB863', '#FFF0CC'],
    fleshColor: '#FFA94D',
    pitchScale: 1.08,
    heavy: false,
    hitRadiusScale: 0.44,
  },
  peach: {
    kind: 'peach',
    assetKey: 'fruit_peach',
    label: 'Garden Peach',
    points: 2,
    juiceColors: ['#F4978E', '#FBC4AB', '#FFF1E6'],
    fleshColor: '#FFD6C4',
    pitchScale: 1.12,
    heavy: false,
    hitRadiusScale: 0.43,
  },
  strawberry: {
    kind: 'strawberry',
    assetKey: 'fruit_strawberry',
    label: 'Sweet Strawberry',
    points: 2,
    juiceColors: ['#E03E52', '#F27D8B', '#FDE2B8'],
    fleshColor: '#F56978',
    pitchScale: 1.25,
    heavy: false,
    hitRadiusScale: 0.44,
  },
  golden: {
    kind: 'golden',
    assetKey: 'fruit_golden',
    label: 'Radiant Golden Fruit',
    points: 25,
    juiceColors: ['#F9C846', '#FFF3B0', '#FFE066'],
    fleshColor: '#FFF5C0',
    pitchScale: 1.35,
    heavy: false,
    hitRadiusScale: 0.44,
  },
};

export const STORAGE_KEYS = {
  classicBest: 'fruit_breeze_classic_best_v1',
  zenBest: 'fruit_breeze_zen_best_v1',
  hapticsEnabled: 'fruit_breeze_haptics_v1',
  qualityMode: 'fruit_breeze_quality_v1',
};

export type QualityMode = 'auto' | 'high' | 'smooth';

export type SceneMoteKind = 'petal' | 'leaf' | 'ember' | 'firefly';

export type SliceParticleVariant =
  | 'morning_petal'
  | 'sunset_starburst'
  | 'twilight_lantern'
  | 'moonlit_dew';

export interface SceneThemeSpec {
  tier: number;
  name: string;
  shortLabel: string;
  assetKey: string;
  fallbackColor: string;
  washRgb: [number, number, number];
  washAlpha: number;
  cloudRgb: [number, number, number];
  cloudAlpha: number;
  grassRgbA: [number, number, number];
  grassRgbB: [number, number, number];
  flowerColors: [string, string, string];
  flowerCenter: string;
  moteKind: SceneMoteKind;
  moteColors: [string, string, string, string];
  bladeOuterRgb: [number, number, number];
  bladeInnerRgb: [number, number, number];
  bladeTipRgb: [number, number, number];
  bladeGlowColor: string;
  sliceVariant: SliceParticleVariant;
  mistRingColor: string;
  accentHex: string;
}

export const SCENE_THEMES: SceneThemeSpec[] = [
  {
    tier: 0,
    name: 'Sunlit Morning Garden',
    shortLabel: 'Morning Breeze',
    assetKey: 'garden_backdrop',
    fallbackColor: '#F5EBD6',
    washRgb: [255, 240, 180],
    washAlpha: 0.06,
    cloudRgb: [255, 252, 244],
    cloudAlpha: 0.34,
    grassRgbA: [92, 128, 72],
    grassRgbB: [116, 150, 88],
    flowerColors: ['#FFF8E6', '#F7B7C2', '#F8DC81'],
    flowerCenter: '#E8A838',
    moteKind: 'petal',
    moteColors: ['#FADADD', '#FCE8C8', '#D8E8C8', '#F9C5BD'],
    bladeOuterRgb: [118, 199, 192],
    bladeInnerRgb: [255, 252, 240],
    bladeTipRgb: [118, 199, 192],
    bladeGlowColor: 'rgba(118, 199, 192, 0.45)',
    sliceVariant: 'morning_petal',
    mistRingColor: '#E6F7F2',
    accentHex: '#76C7C0',
  },
  {
    tier: 1,
    name: 'Golden Sunset Orchard',
    shortLabel: 'Golden Sunset',
    assetKey: 'garden_backdrop_sunset',
    fallbackColor: '#F6D3A8',
    washRgb: [255, 162, 74],
    washAlpha: 0.13,
    cloudRgb: [255, 214, 178],
    cloudAlpha: 0.32,
    grassRgbA: [138, 102, 48],
    grassRgbB: [168, 120, 58],
    flowerColors: ['#FFE4A8', '#F7A072', '#E86F50'],
    flowerCenter: '#B84A27',
    moteKind: 'leaf',
    moteColors: ['#F59E42', '#E86A33', '#FCD34D', '#D97736'],
    bladeOuterRgb: [242, 132, 74],
    bladeInnerRgb: [255, 244, 210],
    bladeTipRgb: [245, 166, 78],
    bladeGlowColor: 'rgba(245, 158, 82, 0.5)',
    sliceVariant: 'sunset_starburst',
    mistRingColor: '#FDE68A',
    accentHex: '#E88B44',
  },
  {
    tier: 2,
    name: 'Lantern Twilight Garden',
    shortLabel: 'Lantern Twilight',
    assetKey: 'garden_backdrop_twilight',
    fallbackColor: '#7C7098',
    washRgb: [122, 86, 168],
    washAlpha: 0.16,
    cloudRgb: [218, 198, 232],
    cloudAlpha: 0.25,
    grassRgbA: [58, 72, 88],
    grassRgbB: [80, 92, 114],
    flowerColors: ['#FDE68A', '#F2A7C6', '#C4B5FD'],
    flowerCenter: '#F59E0B',
    moteKind: 'ember',
    moteColors: ['#FBBF24', '#FB7185', '#FDE68A', '#F472B6'],
    bladeOuterRgb: [192, 132, 224],
    bladeInnerRgb: [255, 230, 172],
    bladeTipRgb: [224, 156, 240],
    bladeGlowColor: 'rgba(208, 138, 235, 0.55)',
    sliceVariant: 'twilight_lantern',
    mistRingColor: '#F5D0FE',
    accentHex: '#C084FC',
  },
  {
    tier: 3,
    name: 'Moonlit Bamboo Sanctuary',
    shortLabel: 'Moonlit Bamboo',
    assetKey: 'garden_backdrop_moonlit',
    fallbackColor: '#33575C',
    washRgb: [46, 98, 114],
    washAlpha: 0.16,
    cloudRgb: [214, 238, 240],
    cloudAlpha: 0.22,
    grassRgbA: [40, 82, 76],
    grassRgbB: [60, 106, 96],
    flowerColors: ['#E2F8F5', '#A7F3D0', '#CBD5E1'],
    flowerCenter: '#5EEAD4',
    moteKind: 'firefly',
    moteColors: ['#99F6E4', '#E0F2FE', '#A7F3D0', '#CCFBF1'],
    bladeOuterRgb: [72, 214, 196],
    bladeInnerRgb: [236, 255, 252],
    bladeTipRgb: [110, 236, 218],
    bladeGlowColor: 'rgba(94, 234, 212, 0.55)',
    sliceVariant: 'moonlit_dew',
    mistRingColor: '#99F6E4',
    accentHex: '#2DD4BF',
  },
];

export const GAME_VERSION = '1.2.3';
export const SCORE_TIER_INTERVAL = 200;
export const LIFE_RECOVERY_SCORE_INTERVAL = 150;
export const GARDEN_GUST_WAVE_EVERY = 6;
export const BACKDROP_CROSSFADE_SEC = 1.4;
export const BOMB_REVIVE_GRACE_SEC = 2.5;
export const LIVES_REVIVE_GRACE_SEC = 2.0;
export const MAX_REVIVES_PER_RUN = 2;
export const OVERTIME_BONUS_SEC = 20;
export const MAX_OVERTIMES_PER_RUN = 1;
export const REWARDED_AD_DURATION_SEC = 5;

export const ARCADE_DURATION_SEC = 60;
export const ZEN_DURATION_SEC = 90;
export const FROST_FREEZE_SEC = 5.0;
export const FRENZY_BURST_SEC = 5.0;
export const FRENZY_COOLDOWN_SEC = 2.6;
export const DOUBLE_SCORE_SEC = 8.0;
export const LOTUS_DURATION_SEC = 4.2;
export const LOTUS_COOLDOWN_SEC = 1.6;
export const LOTUS_MAX_HITS = 12;
export const FEVER_STREAK_TARGET = 15;
export const DAILY_GIFT_PETALS = 30;
export const CLOUD_SAVE_KEY = 'fruit_breeze_save_v2';

export interface PowerFruitSpec {
  kind: 'frost' | 'frenzy' | 'double' | 'lotus';
  label: string;
  shortTag: string;
  points: number;
  outerColor: string;
  innerColor: string;
  fleshColor: string;
  glowColor: string;
  juiceColors: [string, string, string];
  pitchScale: number;
}

export const POWER_FRUIT_SPECS: Record<
  'frost' | 'frenzy' | 'double' | 'lotus',
  PowerFruitSpec
> = {
  frost: {
    kind: 'frost',
    label: 'Frost Plum',
    shortTag: 'FREEZE 5s',
    points: 8,
    outerColor: '#38BDF8',
    innerColor: '#BAE6FD',
    fleshColor: '#E0F2FE',
    glowColor: 'rgba(56, 189, 248, 0.55)',
    juiceColors: ['#38BDF8', '#BAE6FD', '#FFFFFF'],
    pitchScale: 1.32,
  },
  frenzy: {
    kind: 'frenzy',
    label: 'Blossom Starfruit',
    shortTag: 'FRENZY!',
    points: 8,
    outerColor: '#F43F5E',
    innerColor: '#FDA4AF',
    fleshColor: '#FFE4E6',
    glowColor: 'rgba(244, 63, 94, 0.55)',
    juiceColors: ['#F43F5E', '#FB7185', '#FDE047'],
    pitchScale: 1.24,
  },
  double: {
    kind: 'double',
    label: 'Sunburst Elixir',
    shortTag: '2X SCORE',
    points: 8,
    outerColor: '#F59E0B',
    innerColor: '#FDE047',
    fleshColor: '#FEF9C3',
    glowColor: 'rgba(245, 158, 11, 0.6)',
    juiceColors: ['#F59E0B', '#FDE047', '#FFFBEB'],
    pitchScale: 1.4,
  },
  lotus: {
    kind: 'lotus',
    label: 'Radiant Lotus',
    shortTag: 'MULTI-SLICE!',
    points: 3,
    outerColor: '#BE123C',
    innerColor: '#FDA4AF',
    fleshColor: '#FFE4E6',
    glowColor: 'rgba(225, 29, 72, 0.65)',
    juiceColors: ['#E11D48', '#F59E0B', '#FFF1F2'],
    pitchScale: 1.18,
  },
};
