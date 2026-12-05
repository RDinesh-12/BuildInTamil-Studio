import {SpriteConfig} from './utils/helper';

/**
 * Configuration for Sheru Bhai.
 */
export const CONFIG = {
  // Core Game Settings
  title: {
    value: 'Sheru',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 1280,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 720,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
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

  // Thematic Palette & Typography
  backgroundColor: {
    value: '#0a0616',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#f59e0b',
    type: 'color',
    label: 'Primary Gold Color',
    group: 'THEME',
  },
  accentColor: {
    value: '#ec4899',
    type: 'color',
    label: 'Neon Accent Color',
    group: 'THEME',
  },
  dangerColor: {
    value: '#ef4444',
    type: 'color',
    label: 'Telegraph Red Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Chakra Petch', sans-serif",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // Audio Settings
  defaultMusicVolume: {
    value: 0.28,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.65,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // Rules & Combat Balance
  maxHealth: {
    value: 120,
    type: 'number',
    label: 'Max Health (HP)',
    group: 'Rules',
  },
  vitalityMaxHpCap: {
    value: 220,
    type: 'number',
    label: 'Max Health Cap',
    group: 'Rules',
  },
  vitalityHpBoost: {
    value: 20,
    type: 'number',
    label: 'Vitality Max-HP Boost',
    group: 'Rules',
  },
  vitalityHealAmount: {
    value: 40,
    type: 'number',
    label: 'Vitality Heal Amount',
    group: 'Rules',
  },
  baseAttack: {
    value: 16,
    type: 'number',
    label: 'Sword Base Damage',
    group: 'Rules',
  },
  heavyDamage: {
    value: 28,
    type: 'number',
    label: 'Sword Finisher Damage',
    group: 'Rules',
  },
  chaiHealAmount: {
    value: 35,
    type: 'number',
    label: 'Energy Tonic Heal',
    group: 'Rules',
  },
  startingLives: {
    value: 1,
    type: 'number',
    label: 'Starting Lives',
    group: 'Rules',
  },
  scorePerHenchman: {
    value: 150,
    type: 'number',
    label: 'Score Per Henchman',
    group: 'Rules',
  },
  scorePerBoss: {
    value: 1000,
    type: 'number',
    label: 'Score Per Boss',
    group: 'Rules',
  },
  scorePerPickup: {
    value: 75,
    type: 'number',
    label: 'Score Per Supply Pickup',
    group: 'Rules',
  },
  totalLevels: {
    value: 8,
    type: 'number',
    label: 'Total Zones',
    group: 'Rules',
  },

  // Platformer Physics & Feel
  gravityRising: {
    value: 1850,
    type: 'number',
    label: 'Gravity Rising',
    group: 'Physics',
  },
  gravityFalling: {
    value: 2750,
    type: 'number',
    label: 'Gravity Falling',
    group: 'Physics',
  },
  gravityApex: {
    value: 920,
    type: 'number',
    label: 'Gravity Apex',
    group: 'Physics',
  },
  apexThreshold: {
    value: 135,
    type: 'number',
    label: 'Apex Threshold',
    group: 'Physics',
  },
  groundAccel: {
    value: 3400,
    type: 'number',
    label: 'Ground Acceleration',
    group: 'Physics',
  },
  groundDecel: {
    value: 0.78,
    type: 'number',
    label: 'Ground Friction',
    group: 'Physics',
  },
  airAccel: {
    value: 2200,
    type: 'number',
    label: 'Air Acceleration',
    group: 'Physics',
  },
  airDecel: {
    value: 0.94,
    type: 'number',
    label: 'Air Friction',
    group: 'Physics',
  },
  playerMaxSpeedX: {
    value: 380,
    type: 'number',
    label: 'Hero Move Speed',
    group: 'Physics',
  },
  skidDecel: {
    value: 5200,
    type: 'number',
    label: 'Skid Braking',
    group: 'Physics',
  },
  skidThreshold: {
    value: 75,
    type: 'number',
    label: 'Skid Threshold',
    group: 'Physics',
  },
  playerJumpForce: {
    value: -760,
    type: 'number',
    label: 'Jump Impulse',
    group: 'Physics',
  },
  playerDoubleJumpForce: {
    value: -670,
    type: 'number',
    label: 'Double Jump Impulse',
    group: 'Physics',
  },
  coyoteTimeGracePeriod: {
    value: 0.1,
    type: 'number',
    label: 'Coyote Time (s)',
    group: 'Physics',
  },
  jumpBufferSeconds: {
    value: 0.12,
    type: 'number',
    label: 'Jump Buffer (s)',
    group: 'Physics',
  },
  cornerCorrectionThreshold: {
    value: 14,
    type: 'number',
    label: 'Corner Correction (px)',
    group: 'Physics',
  },
  wallSlideMaxVy: {
    value: 165,
    type: 'number',
    label: 'Wall Slide Speed',
    group: 'Physics',
  },
  wallJumpVx: {
    value: 400,
    type: 'number',
    label: 'Wall Jump Push X',
    group: 'Physics',
  },
  wallJumpVy: {
    value: -710,
    type: 'number',
    label: 'Wall Jump Push Y',
    group: 'Physics',
  },
  dashSpeed: {
    value: 760,
    type: 'number',
    label: 'Dodge Roll Speed',
    group: 'Physics',
  },
  dashDuration: {
    value: 0.24,
    type: 'number',
    label: 'Dodge Roll Duration (s)',
    group: 'Physics',
  },
  dodgeIframes: {
    value: 0.32,
    type: 'number',
    label: 'Dodge I-Frames (s)',
    group: 'Physics',
  },
  dashCooldown: {
    value: 0.38,
    type: 'number',
    label: 'Dodge Cooldown (s)',
    group: 'Physics',
  },
  dodgeCounterWindow: {
    value: 1.6,
    type: 'number',
    label: 'Dodge Counter Window (s)',
    group: 'Physics',
  },
  platformHeight: {
    value: 24,
    type: 'number',
    label: 'Platform Thickness',
    group: 'Physics',
  },
  tileSize: {
    value: 40,
    type: 'number',
    label: 'Tile Size',
    group: 'Physics',
  },

  // Controls & Analog Touch Tuning
  touchDeadZone: {
    value: 0.15,
    type: 'number',
    label: 'Touch Dead Zone',
    group: 'CONTROLS',
  },
  touchSteerExpo: {
    value: 1.5,
    type: 'number',
    label: 'Touch Response Expo',
    group: 'CONTROLS',
  },
  steerRate: {
    value: 18,
    type: 'number',
    label: 'Input Smooth Rate',
    group: 'CONTROLS',
  },
  steerReturnRate: {
    value: 22,
    type: 'number',
    label: 'Input Return Rate',
    group: 'CONTROLS',
  },
  stickRadiusPx: {
    value: 58,
    type: 'number',
    label: 'Touch Stick Radius',
    group: 'CONTROLS',
  },
  autoAccelerateOnTouch: {
    value: false,
    type: 'boolean',
    label: 'Auto Accelerate On Touch',
    group: 'CONTROLS',
  },

  // Asset Dimensions & Aspect Ratios (from read_assets_metadata)
  assetBgAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Background Aspect Ratio',
    group: 'ASSETS',
  },
  assetBgWidth: {
    value: 1376,
    type: 'number',
    label: 'Background Source Width',
    group: 'ASSETS',
  },
  assetBgHeight: {
    value: 768,
    type: 'number',
    label: 'Background Source Height',
    group: 'ASSETS',
  },
  assetAmmoBoxAspectRatio: {
    value: 722 / 497,
    type: 'number',
    label: 'Ammo Box Aspect Ratio',
    group: 'ASSETS',
  },
  assetAmmoBoxWidth: {
    value: Math.round(34 * (722 / 497)),
    type: 'number',
    label: 'Ammo Box Draw Width',
    group: 'ASSETS',
  },
  assetAmmoBoxHeight: {
    value: 34,
    type: 'number',
    label: 'Ammo Box Draw Height',
    group: 'ASSETS',
  },
  assetWeaponPickupAspectRatio: {
    value: 954 / 349,
    type: 'number',
    label: 'Weapon Pickup Aspect Ratio',
    group: 'ASSETS',
  },
  assetWeaponPickupWidth: {
    value: Math.round(26 * (954 / 349)),
    type: 'number',
    label: 'Weapon Pickup Draw Width',
    group: 'ASSETS',
  },
  assetWeaponPickupHeight: {
    value: 26,
    type: 'number',
    label: 'Weapon Pickup Draw Height',
    group: 'ASSETS',
  },
  assetWoodenCrateAspectRatio: {
    value: 578 / 556,
    type: 'number',
    label: 'Wooden Crate Aspect Ratio',
    group: 'ASSETS',
  },
  assetWoodenCrateWidth: {
    value: Math.round(64 * (578 / 556)),
    type: 'number',
    label: 'Wooden Crate Draw Width',
    group: 'ASSETS',
  },
  assetWoodenCrateHeight: {
    value: 64,
    type: 'number',
    label: 'Wooden Crate Draw Height',
    group: 'ASSETS',
  },
  assetChaiShakeAspectRatio: {
    value: 434 / 700,
    type: 'number',
    label: 'Chai Shake Aspect Ratio',
    group: 'ASSETS',
  },
  assetChaiShakeWidth: {
    value: Math.round(48 * (434 / 700)),
    type: 'number',
    label: 'Chai Shake Draw Width',
    group: 'ASSETS',
  },
  assetChaiShakeHeight: {
    value: 48,
    type: 'number',
    label: 'Chai Shake Draw Height',
    group: 'ASSETS',
  },
  assetSpriteFrameSize: {
    value: 512,
    type: 'number',
    label: 'Spritesheet Frame Size',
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

export const PRESETS = {};
