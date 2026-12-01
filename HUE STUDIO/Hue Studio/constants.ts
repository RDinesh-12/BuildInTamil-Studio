import {SpriteConfig} from './utils/helper';

/**
 * Configuration for Hue Studio.
 */
export const CONFIG = {
  // Core game initialization values
  title: {
    value: 'Hue Studio',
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
  paperWidth: {
    value: 640,
    type: 'number',
    label: 'Paper Width',
    group: 'GAME',
  },
  paperHeight: {
    value: 480,
    type: 'number',
    label: 'Paper Height',
    group: 'GAME',
  },
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },

  // System Constants for the loop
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

  // Thematic elements enforcing cozy-wholesome studio aesthetic
  backgroundColor: {
    value: '#FAF5EC',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#E86F52',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  secondaryColor: {
    value: '#4A6B65',
    type: 'color',
    label: 'Secondary Color',
    group: 'THEME',
  },
  accentColor: {
    value: '#D99B38',
    type: 'color',
    label: 'Accent Color',
    group: 'THEME',
  },
  inkColor: {
    value: '#2D2724',
    type: 'color',
    label: 'Ink Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Nunito', system-ui, sans-serif",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },
  displayFontFamily: {
    value: "'Fredoka', system-ui, sans-serif",
    type: 'string',
    label: 'Display Font Family',
    group: 'THEME',
  },

  // Gameplay & Scoring Rules
  passThreshold: {
    value: 75,
    type: 'number',
    label: 'Passing Accuracy (%)',
    group: 'Rules',
  },
  masteryThreshold: {
    value: 95,
    type: 'number',
    label: 'Mastery Accuracy (%)',
    group: 'Rules',
  },
  incompleteThreshold: {
    value: 50,
    type: 'number',
    label: 'Min Completion (%)',
    group: 'Rules',
  },
  defaultBrushSize: {
    value: 18,
    type: 'number',
    label: 'Default Brush Size',
    group: 'Rules',
  },
  floodFillTolerance: {
    value: 32,
    type: 'number',
    label: 'Bucket Tolerance',
    group: 'Rules',
  },
  maxUndoSteps: {
    value: 25,
    type: 'number',
    label: 'Max Undo Steps',
    group: 'Rules',
  },
  stayInsideLinesDefault: {
    value: true,
    type: 'boolean',
    label: 'Stay Inside Lines Default',
    group: 'Rules',
  },
  showRegionHintsDefault: {
    value: true,
    type: 'boolean',
    label: 'Show Region Hints Default',
    group: 'Rules',
  },

  // Standard audio levels
  defaultMusicVolume: {
    value: 0.2,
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

  // Asset aspect ratios & dimensions from read_assets_metadata
  assetPipMascotAspectRatio: {
    value: 733 / 534,
    type: 'number',
    label: 'Pip Mascot Aspect Ratio',
    group: 'ASSETS',
  },
  assetPipMascotWidth: {
    value: 733,
    type: 'number',
    label: 'Pip Mascot Width',
    group: 'ASSETS',
  },
  assetPipMascotHeight: {
    value: 534,
    type: 'number',
    label: 'Pip Mascot Height',
    group: 'ASSETS',
  },
  assetStudioBackdropAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Studio Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetStudioBackdropWidth: {
    value: 1376,
    type: 'number',
    label: 'Studio Backdrop Width',
    group: 'ASSETS',
  },
  assetStudioBackdropHeight: {
    value: 768,
    type: 'number',
    label: 'Studio Backdrop Height',
    group: 'ASSETS',
  },
  assetTrophyCrestAspectRatio: {
    value: 508 / 602,
    type: 'number',
    label: 'Trophy Crest Aspect Ratio',
    group: 'ASSETS',
  },
  assetTrophyCrestWidth: {
    value: 508,
    type: 'number',
    label: 'Trophy Crest Width',
    group: 'ASSETS',
  },
  assetTrophyCrestHeight: {
    value: 602,
    type: 'number',
    label: 'Trophy Crest Height',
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
  paperBg: '#FFFEFA',
  studioBg: '#FAF5EC',
  panelBg: '#F4EDE1',
  panelBorder: '#DFD3C3',
  ink: '#2D2724',
  mutedText: '#6B5E57',
  coral: '#E86F52',
  sage: '#4A6B65',
  emerald: '#3D9970',
  amber: '#D99B38',
  gold: '#E5A93B',
  sky: '#4EA8DE',
};

export const STUDIO_ASSETS = {
  pipMascot: 'assets/images/pip_mascot.png',
  studioBackdrop: 'assets/images/studio_backdrop.png',
  trophyCrest: 'assets/images/trophy_crest.png',
  bgmStudio: 'assets/audio/bgm_studio.mp3',
} as const;
