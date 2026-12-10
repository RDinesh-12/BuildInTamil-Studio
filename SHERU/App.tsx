// tslint:disable
/* eslint-disable */
import {
  Activity,
  Check,
  Heart,
  HelpCircle,
  Home,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Play,
  RotateCw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import {getConfig} from './constants';
import {
  BossZoneDef,
  CrateDrop,
  EnemyKind,
  LevelDef,
  LEVELS,
  PickupKind,
  PlatformDef,
} from './levels';
import {
  drawArenaBarrier,
  drawCombatKnifePickup,
  drawDonKaalGuardBarrier,
  drawEnemyCombatVfx,
  drawFirearmPickup,
  drawGroundShadow,
  drawGunshotVfx,
  drawKatanaPickup,
  drawKnifeFlurryArc,
  drawMechanicalDrone,
  drawRiotEnforcerShieldVfx,
  drawSwordSlashArc,
  drawVitalityMedkit,
  FirearmStance,
  getSheruGunWorldAnchors,
} from './ProceduralSprites';
import {
  drawCityMidgroundParallax,
  drawCoverBackground,
  drawForegroundAtmosphere,
  drawHazard,
  drawMemoryCinemaVignette,
  drawPeacefulStartBackdrop,
  drawPlatform,
  drawStagePropsOverlayStack,
  getLaserPhase,
} from './WorldLayers';
import {
  drawHyperframeFinaleScene,
  drawHyperframeMemoryScene,
  drawHyperframeStoryBeat,
  getMemoryChoreography,
  getMemoryProfile,
  getMemorySceneCue,
  getStorySceneCue,
} from './MemoryCinema';
import {
  compactPoolInPlace,
  ObjectPool,
  releaseAllToPool,
  trimOldestToPool,
} from './utils/ObjectPool';
import {drawRadialGlowStamp, getRadialGlowStamp} from './utils/RenderCache';
import {BridgeSnapshot, playgamaBridge} from './utils/playgamaBridge';
import {
  DodgeIcon,
  FirearmIcon,
  GunId,
  JumpIcon,
  KnifeIcon,
  SwordIcon,
} from './ActionIcons';
import {
  ControlLayoutConfig,
  DEFAULT_CONTROL_LAYOUT,
  cloneControlLayout,
  getSlotContainerStyle,
  getViewportCompactScale,
} from './ControlLayout';
import {LayoutCustomizerOverlay} from './LayoutCustomizerOverlay';
import {
  SpriteActionConfig,
  SpriteAnimationState,
  SpriteRenderer,
} from './SpriteRenderer';
import {
  approach,
  createTouchState,
  FloatingStick,
  HoldButton,
  shapeAxis,
  TapButton,
  useTouchMode,
  useTouchReset,
} from './TouchControls';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  clamp,
  createFixedStepper,
  drawAsset,
  formatTime,
  gameAudio,
  MenuOverlay,
  useAssets,
  useInput,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

const BGM_STREET_URL = 'assets/audio/bgm_street_action.mp3';
const BGM_BOSS_URL = 'assets/audio/bgm_boss_showdown.mp3';

const ASSETS_MANIFEST: Record<string, string> = {
  bg_neon_market: 'assets/images/bg_neon_market.webp',
  bg_metro_construction: 'assets/images/bg_metro_construction.webp',
  bg_subway_docks: 'assets/images/bg_subway_docks.webp',
  bg_kaal_penthouse: 'assets/images/bg_kaal_penthouse.webp',
  wooden_crate: 'assets/images/wooden_crate.webp',
  chai_shake: 'assets/images/chai_shake.webp',
  ammo_box: 'assets/images/ammo_box.webp',
  weapon_pickup: 'assets/images/weapon_pickup.webp',
  // Sheru Bhai
  sheru_bhai_idle: 'assets/images/sheru_bhai_idle.webp',
  sheru_bhai_walk: 'assets/images/sheru_bhai_walk.webp',
  sheru_bhai_run: 'assets/images/sheru_bhai_run.webp',
  sheru_bhai_jump: 'assets/images/sheru_bhai_jump.webp',
  sheru_bhai_attack: 'assets/images/sheru_bhai_attack.webp',
  sheru_bhai_sword_attack: 'assets/images/sheru_bhai_sword_attack.webp',
  sheru_bhai_knife_attack: 'assets/images/sheru_bhai_knife_attack.webp',
  sheru_bhai_aerial_sword: 'assets/images/sheru_bhai_aerial_sword.webp',
  sheru_bhai_ground_slide: 'assets/images/sheru_bhai_ground_slide.webp',
  sheru_bhai_dodge_roll: 'assets/images/sheru_bhai_dodge_roll.webp',
  sheru_bhai_climb_wall: 'assets/images/sheru_bhai_climb_wall.webp',
  sheru_bhai_hurt: 'assets/images/sheru_bhai_hurt.webp',
  sheru_bhai_shoot_pistol: 'assets/images/sheru_bhai_shoot_pistol.webp',
  sheru_bhai_shoot_smg: 'assets/images/sheru_bhai_shoot_smg.webp',
  sheru_bhai_shoot_shotgun: 'assets/images/sheru_bhai_shoot_shotgun.webp',
  sheru_bhai_shoot_rifle: 'assets/images/sheru_bhai_shoot_rifle.webp',
  // Rani
  rani_idle: 'assets/images/rani_idle.webp',
  rani_walk: 'assets/images/rani_walk.webp',
  rani_jump: 'assets/images/rani_jump.webp',
  // Street Brawler
  street_brawler_idle: 'assets/images/street_brawler_idle.webp',
  street_brawler_walk: 'assets/images/street_brawler_walk.webp',
  street_brawler_attack: 'assets/images/street_brawler_attack.webp',
  street_brawler_hurt: 'assets/images/street_brawler_hurt.webp',
  street_brawler_death: 'assets/images/street_brawler_death.webp',
  // Neon Gunner
  neon_gunner_idle: 'assets/images/neon_gunner_idle.webp',
  neon_gunner_walk: 'assets/images/neon_gunner_walk.webp',
  neon_gunner_shoot: 'assets/images/neon_gunner_shoot.webp',
  neon_gunner_hurt: 'assets/images/neon_gunner_hurt.webp',
  neon_gunner_death: 'assets/images/neon_gunner_death.webp',
  // Roof Ninja
  roof_ninja_idle: 'assets/images/roof_ninja_idle.webp',
  roof_ninja_run: 'assets/images/roof_ninja_run.webp',
  roof_ninja_jump: 'assets/images/roof_ninja_jump.webp',
  roof_ninja_sword_attack: 'assets/images/roof_ninja_sword_attack.webp',
  roof_ninja_hurt: 'assets/images/roof_ninja_hurt.webp',
  roof_ninja_death: 'assets/images/roof_ninja_death.webp',
  // Heavy Riot Enforcer
  riot_enforcer_idle: 'assets/images/riot_enforcer_idle.webp',
  riot_enforcer_walk: 'assets/images/riot_enforcer_walk.webp',
  riot_enforcer_attack: 'assets/images/riot_enforcer_attack.webp',
  riot_enforcer_hurt: 'assets/images/riot_enforcer_hurt.webp',
  riot_enforcer_death: 'assets/images/riot_enforcer_death.webp',
  // Kala Cheetah
  kala_cheetah_idle: 'assets/images/kala_cheetah_idle.webp',
  kala_cheetah_run: 'assets/images/kala_cheetah_run.webp',
  kala_cheetah_jump: 'assets/images/kala_cheetah_jump.webp',
  kala_cheetah_attack: 'assets/images/kala_cheetah_attack.webp',
  kala_cheetah_hurt: 'assets/images/kala_cheetah_hurt.webp',
  kala_cheetah_death: 'assets/images/kala_cheetah_death.webp',
  // Iron Rhino
  iron_rhino_idle: 'assets/images/iron_rhino_idle.webp',
  iron_rhino_walk: 'assets/images/iron_rhino_walk.webp',
  iron_rhino_run: 'assets/images/iron_rhino_run.webp',
  iron_rhino_attack: 'assets/images/iron_rhino_attack.webp',
  iron_rhino_hurt: 'assets/images/iron_rhino_hurt.webp',
  iron_rhino_death: 'assets/images/iron_rhino_death.webp',
  // Viper Queen
  viper_queen_idle: 'assets/images/viper_queen_idle.webp',
  viper_queen_walk: 'assets/images/viper_queen_walk.webp',
  viper_queen_attack: 'assets/images/viper_queen_attack.webp',
  viper_queen_shoot: 'assets/images/viper_queen_shoot.webp',
  viper_queen_hurt: 'assets/images/viper_queen_hurt.webp',
  viper_queen_death: 'assets/images/viper_queen_death.webp',
  // Don Kaal
  don_kaal_idle: 'assets/images/don_kaal_idle.webp',
  don_kaal_run: 'assets/images/don_kaal_run.webp',
  don_kaal_jump: 'assets/images/don_kaal_jump.webp',
  don_kaal_sword_attack: 'assets/images/don_kaal_sword_attack.webp',
  don_kaal_shoot: 'assets/images/don_kaal_shoot.webp',
  don_kaal_hurt: 'assets/images/don_kaal_hurt.webp',
  don_kaal_death: 'assets/images/don_kaal_death.webp',
  // Bespoke Hand-Drawn Story Beats (Intro 1-3) & Liberation Finale
  intro_scene_1: 'assets/images/intro_scene_1.webp',
  intro_scene_2: 'assets/images/intro_scene_2.webp',
  intro_scene_3: 'assets/images/intro_scene_3.webp',
  finale_scene_1: 'assets/images/finale_scene_1.webp',
  // Hand-drawn Memory Cutscenes (Zones 1-7 Boss Defeat Flashbacks)
  mem_scene_1: 'assets/images/mem_scene_1.webp',
  mem_scene_2: 'assets/images/mem_scene_2.webp',
  mem_scene_3: 'assets/images/mem_scene_3.webp',
  mem_scene_4: 'assets/images/mem_scene_4.webp',
  mem_scene_5: 'assets/images/mem_scene_5.webp',
  mem_scene_6: 'assets/images/mem_scene_6.webp',
  mem_scene_7: 'assets/images/mem_scene_7.webp',
};

// Zones 2-8 exclusive sprites & backdrops deferred until play or post-startup so initial boot stays tiny (< 8 MB)
const LATE_ZONE_ASSET_KEYS = new Set<string>([
  'bg_metro_construction',
  'bg_subway_docks',
  'bg_kaal_penthouse',
  'riot_enforcer_idle',
  'riot_enforcer_walk',
  'riot_enforcer_attack',
  'riot_enforcer_hurt',
  'riot_enforcer_death',
  'iron_rhino_idle',
  'iron_rhino_walk',
  'iron_rhino_run',
  'iron_rhino_attack',
  'iron_rhino_hurt',
  'iron_rhino_death',
  'viper_queen_idle',
  'viper_queen_walk',
  'viper_queen_attack',
  'viper_queen_shoot',
  'viper_queen_hurt',
  'viper_queen_death',
  'don_kaal_hurt',
  'don_kaal_death',
  'mem_scene_1',
  'mem_scene_2',
  'mem_scene_3',
  'mem_scene_4',
  'mem_scene_5',
  'mem_scene_6',
  'mem_scene_7',
  'finale_scene_1',
]);

const CORE_ASSETS_MANIFEST: Record<string, string> = Object.fromEntries(
  Object.entries(ASSETS_MANIFEST).filter(([k]) => !LATE_ZONE_ASSET_KEYS.has(k)),
);

const LATE_ASSETS_MANIFEST: Record<string, string> = Object.fromEntries(
  Object.entries(ASSETS_MANIFEST).filter(([k]) => LATE_ZONE_ASSET_KEYS.has(k)),
);

const SPRITE_FRAME = 256;

const SHERU_SPRITE_CONFIGS: Record<string, SpriteActionConfig> = {
  IDLE: {imageUrl: 'sheru_bhai_idle', totalFrames: 16, startFrame: 8, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 7, footOffsetY: 5},
  WALK: {imageUrl: 'sheru_bhai_walk', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, footOffsetY: 5},
  RUN: {imageUrl: 'sheru_bhai_run', totalFrames: 16, startFrame: 4, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
  JUMP: {imageUrl: 'sheru_bhai_jump', totalFrames: 16, startFrame: 1, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
  ATTACK: {imageUrl: 'sheru_bhai_attack', totalFrames: 16, startFrame: 3, endFrame: 12, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 26, footOffsetY: 5},
  SWORD_ATTACK: {imageUrl: 'sheru_bhai_sword_attack', totalFrames: 16, startFrame: 3, endFrame: 10, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 28, footOffsetY: 5},
  KNIFE_SLASH: {imageUrl: 'sheru_bhai_knife_attack', totalFrames: 16, startFrame: 0, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 36, loop: false, footOffsetY: 5},
  KNIFE_THRUST: {imageUrl: 'sheru_bhai_knife_attack', totalFrames: 16, startFrame: 8, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 36, loop: false, footOffsetY: 5},
  AERIAL_UPPERCUT: {imageUrl: 'sheru_bhai_aerial_sword', totalFrames: 16, startFrame: 0, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 22, loop: false, footOffsetY: 5},
  AERIAL_DIVE: {imageUrl: 'sheru_bhai_aerial_sword', totalFrames: 16, startFrame: 8, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 22, loop: false, footOffsetY: 5},
  CROUCH: {imageUrl: 'sheru_bhai_ground_slide', totalFrames: 16, startFrame: 0, endFrame: 3, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
  GROUND_SLIDE: {imageUrl: 'sheru_bhai_ground_slide', totalFrames: 16, startFrame: 4, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
  DODGE_ROLL: {imageUrl: 'sheru_bhai_dodge_roll', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 42, loop: false, footOffsetY: 5},
  DEATH: {imageUrl: 'sheru_bhai_ground_slide', totalFrames: 16, startFrame: 8, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 9, loop: false, footOffsetY: 5},
  CLIMB_WALL: {imageUrl: 'sheru_bhai_climb_wall', totalFrames: 16, startFrame: 1, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
  HURT: {imageUrl: 'sheru_bhai_hurt', totalFrames: 16, startFrame: 1, endFrame: 6, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
  // Integrated full-body gun actions (zero arm patch overlays!)
  SHOOT_PISTOL_STAND: {imageUrl: 'sheru_bhai_shoot_pistol', totalFrames: 16, startFrame: 0, endFrame: 3, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, loop: false, footOffsetY: 5},
  SHOOT_PISTOL_RUN: {imageUrl: 'sheru_bhai_shoot_pistol', totalFrames: 16, startFrame: 4, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: true, footOffsetY: 5},
  SHOOT_PISTOL_JUMP: {imageUrl: 'sheru_bhai_shoot_pistol', totalFrames: 16, startFrame: 8, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
  SHOOT_PISTOL_CROUCH: {imageUrl: 'sheru_bhai_shoot_pistol', totalFrames: 16, startFrame: 12, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
  SHOOT_SMG_STAND: {imageUrl: 'sheru_bhai_shoot_smg', totalFrames: 16, startFrame: 0, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 22, loop: true, footOffsetY: 5},
  SHOOT_SMG_RUN: {imageUrl: 'sheru_bhai_shoot_smg', totalFrames: 16, startFrame: 8, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: true, footOffsetY: 5},
  SHOOT_SMG_CROUCH: {imageUrl: 'sheru_bhai_shoot_smg', totalFrames: 16, startFrame: 12, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
  SHOOT_SHOTGUN_STAND: {imageUrl: 'sheru_bhai_shoot_shotgun', totalFrames: 16, startFrame: 0, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
  SHOOT_SHOTGUN_RUN: {imageUrl: 'sheru_bhai_shoot_shotgun', totalFrames: 16, startFrame: 8, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: true, footOffsetY: 5},
  SHOOT_SHOTGUN_CROUCH: {imageUrl: 'sheru_bhai_shoot_shotgun', totalFrames: 16, startFrame: 12, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
  SHOOT_RIFLE_STAND: {imageUrl: 'sheru_bhai_shoot_rifle', totalFrames: 16, startFrame: 0, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
  SHOOT_RIFLE_CROUCH: {imageUrl: 'sheru_bhai_shoot_rifle', totalFrames: 16, startFrame: 8, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
  SHOOT_RIFLE_JUMP: {imageUrl: 'sheru_bhai_shoot_rifle', totalFrames: 16, startFrame: 12, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
};

const RANI_SPRITE_CONFIGS: Record<string, SpriteActionConfig> = {
  IDLE: {imageUrl: 'rani_idle', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 7, footOffsetY: 5},
  WALK: {imageUrl: 'rani_walk', totalFrames: 16, startFrame: 0, endFrame: 14, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
  JUMP: {imageUrl: 'rani_jump', totalFrames: 16, startFrame: 1, endFrame: 14, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 13, footOffsetY: 5},
};

const ENEMY_SPRITE_CONFIGS: Record<string, Record<string, SpriteActionConfig>> = {
  street_brawler: {
    IDLE: {imageUrl: 'street_brawler_idle', totalFrames: 16, startFrame: 8, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 7, footOffsetY: 5},
    WALK: {imageUrl: 'street_brawler_walk', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
    ATTACK: {imageUrl: 'street_brawler_attack', totalFrames: 16, startFrame: 1, endFrame: 12, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 18, footOffsetY: 5},
    HURT: {imageUrl: 'street_brawler_hurt', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'street_brawler_death', totalFrames: 16, startFrame: 1, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
  },
  neon_gunner: {
    IDLE: {imageUrl: 'neon_gunner_idle', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 8, footOffsetY: 5},
    WALK: {imageUrl: 'neon_gunner_walk', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
    SHOOT: {imageUrl: 'neon_gunner_shoot', totalFrames: 16, startFrame: 3, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 20, footOffsetY: 5},
    HURT: {imageUrl: 'neon_gunner_hurt', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'neon_gunner_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
  },
  roof_ninja: {
    IDLE: {imageUrl: 'roof_ninja_idle', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 8, footOffsetY: 5},
    RUN: {imageUrl: 'roof_ninja_run', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
    JUMP: {imageUrl: 'roof_ninja_jump', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
    SWORD_ATTACK: {imageUrl: 'roof_ninja_sword_attack', totalFrames: 16, startFrame: 2, endFrame: 13, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 20, footOffsetY: 5},
    HURT: {imageUrl: 'roof_ninja_hurt', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'roof_ninja_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, loop: false, footOffsetY: 5},
  },
  heavy_riot_enforcer: {
    IDLE: {imageUrl: 'riot_enforcer_idle', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 8, footOffsetY: 5},
    WALK: {imageUrl: 'riot_enforcer_walk', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
    ATTACK: {imageUrl: 'riot_enforcer_attack', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 18, footOffsetY: 5},
    HURT: {imageUrl: 'riot_enforcer_hurt', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'riot_enforcer_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, loop: false, footOffsetY: 5},
  },
  kala_cheetah: {
    IDLE: {imageUrl: 'kala_cheetah_idle', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 9, footOffsetY: 5},
    RUN: {imageUrl: 'kala_cheetah_run', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 17, footOffsetY: 5},
    JUMP: {imageUrl: 'kala_cheetah_jump', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
    SWORD_ATTACK: {imageUrl: 'kala_cheetah_attack', totalFrames: 16, startFrame: 2, endFrame: 13, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 22, footOffsetY: 5},
    HURT: {imageUrl: 'kala_cheetah_hurt', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'kala_cheetah_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, loop: false, footOffsetY: 5},
  },
  iron_rhino: {
    IDLE: {imageUrl: 'iron_rhino_idle', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 8, footOffsetY: 5},
    WALK: {imageUrl: 'iron_rhino_walk', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
    RUN: {imageUrl: 'iron_rhino_run', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
    ATTACK: {imageUrl: 'iron_rhino_attack', totalFrames: 16, startFrame: 5, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 18, footOffsetY: 5},
    HURT: {imageUrl: 'iron_rhino_hurt', totalFrames: 16, startFrame: 10, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 8, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'iron_rhino_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, loop: false, footOffsetY: 5},
  },
  viper_queen: {
    IDLE: {imageUrl: 'viper_queen_idle', totalFrames: 16, startFrame: 3, endFrame: 7, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 6, footOffsetY: 5},
    WALK: {imageUrl: 'viper_queen_walk', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
    ATTACK: {imageUrl: 'viper_queen_attack', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 18, footOffsetY: 5},
    SHOOT: {imageUrl: 'viper_queen_shoot', totalFrames: 16, startFrame: 1, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 18, footOffsetY: 5},
    HURT: {imageUrl: 'viper_queen_hurt', totalFrames: 16, startFrame: 1, endFrame: 6, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 14, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'viper_queen_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, loop: false, footOffsetY: 5},
  },
  don_kaal: {
    IDLE: {imageUrl: 'don_kaal_idle', totalFrames: 16, startFrame: 0, endFrame: 9, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 8, footOffsetY: 5},
    GUARD: {imageUrl: 'don_kaal_idle', totalFrames: 16, startFrame: 10, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, footOffsetY: 5},
    RUN: {imageUrl: 'don_kaal_run', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
    JUMP: {imageUrl: 'don_kaal_jump', totalFrames: 16, startFrame: 1, endFrame: 14, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 16, footOffsetY: 5},
    SWORD_ATTACK: {imageUrl: 'don_kaal_sword_attack', totalFrames: 16, startFrame: 3, endFrame: 11, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 20, footOffsetY: 5},
    SHOOT: {imageUrl: 'don_kaal_shoot', totalFrames: 16, startFrame: 1, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 20, footOffsetY: 5},
    HURT: {imageUrl: 'don_kaal_hurt', totalFrames: 16, startFrame: 1, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 12, loop: false, footOffsetY: 5},
    DEATH: {imageUrl: 'don_kaal_death', totalFrames: 16, startFrame: 0, endFrame: 15, frameWidth: SPRITE_FRAME, frameHeight: SPRITE_FRAME, fps: 10, loop: false, footOffsetY: 5},
  },
};

function resolveSheruShootAction(p: PlayerState): {action: string; stance: FirearmStance} {
  const stance: FirearmStance = p.crouching
    ? 'CROUCH'
    : !p.grounded
      ? 'JUMP'
      : Math.abs(p.vx) > 25
        ? 'RUN'
        : 'STAND';

  if (p.equippedGun === 'syndicate_smg') {
    return {
      stance,
      action:
        stance === 'CROUCH'
          ? 'SHOOT_SMG_CROUCH'
          : stance === 'RUN' || stance === 'JUMP'
            ? 'SHOOT_SMG_RUN'
            : 'SHOOT_SMG_STAND',
    };
  }
  if (p.equippedGun === 'heavy_shotgun') {
    return {
      stance,
      action:
        stance === 'CROUCH'
          ? 'SHOOT_SHOTGUN_CROUCH'
          : stance === 'RUN' || stance === 'JUMP'
            ? 'SHOOT_SHOTGUN_RUN'
            : 'SHOOT_SHOTGUN_STAND',
    };
  }
  if (p.equippedGun === 'marksman_rifle') {
    return {
      stance,
      action:
        stance === 'CROUCH'
          ? 'SHOOT_RIFLE_CROUCH'
          : stance === 'JUMP'
            ? 'SHOOT_RIFLE_JUMP'
            : 'SHOOT_RIFLE_STAND',
    };
  }
  return {
    stance,
    action:
      stance === 'CROUCH'
        ? 'SHOOT_PISTOL_CROUCH'
        : stance === 'JUMP'
          ? 'SHOOT_PISTOL_JUMP'
          : stance === 'RUN'
            ? 'SHOOT_PISTOL_RUN'
            : 'SHOOT_PISTOL_STAND',
  };
}

interface GunSpec {
  id: GunId;
  name: string;
  shortName: string;
  maxAmmo: number;
  startAmmo: number;
  pickupAmmo: number;
  fireCooldown: number;
  damage: number;
  speed: number;
  pellets: number;
  spread: number;
  piercing: boolean;
  armorBreak: boolean;
  color: string;
}

const GUN_ORDER: GunId[] = ['gold_pistol', 'syndicate_smg', 'heavy_shotgun', 'marksman_rifle'];

const GUN_SPECS: Record<GunId, GunSpec> = {
  gold_pistol: {
    id: 'gold_pistol',
    name: 'Gold Pistol',
    shortName: 'PISTOL',
    maxAmmo: 16,
    startAmmo: 10,
    pickupAmmo: 10,
    fireCooldown: 0.24,
    damage: 20,
    speed: 840,
    pellets: 1,
    spread: 0.02,
    piercing: false,
    armorBreak: false,
    color: '#fbbf24',
  },
  syndicate_smg: {
    id: 'syndicate_smg',
    name: 'Syndicate SMG',
    shortName: 'SMG',
    maxAmmo: 60,
    startAmmo: 40,
    pickupAmmo: 32,
    fireCooldown: 0.09,
    damage: 12,
    speed: 870,
    pellets: 1,
    spread: 0.07,
    piercing: false,
    armorBreak: false,
    color: '#38bdf8',
  },
  heavy_shotgun: {
    id: 'heavy_shotgun',
    name: 'Heavy Shotgun',
    shortName: 'SHOTGUN',
    maxAmmo: 16,
    startAmmo: 12,
    pickupAmmo: 8,
    fireCooldown: 0.52,
    damage: 12,
    speed: 750,
    pellets: 5,
    spread: 0.24,
    piercing: false,
    armorBreak: true,
    color: '#f97316',
  },
  marksman_rifle: {
    id: 'marksman_rifle',
    name: 'AP Marksman Rifle',
    shortName: 'AP RIFLE',
    maxAmmo: 14,
    startAmmo: 10,
    pickupAmmo: 8,
    fireCooldown: 0.45,
    damage: 46,
    speed: 1080,
    pellets: 1,
    spread: 0,
    piercing: true,
    armorBreak: true,
    color: '#a7f3d0',
  },
};

interface RuntimePlatform extends PlatformDef {
  baseX: number;
  baseY: number;
  dx: number;
  dy: number;
}

interface RuntimeCrate {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  drop: CrateDrop;
  broken: boolean;
  hitFlash: number;
}

interface PickupItem {
  id: string;
  kind: PickupKind;
  x: number;
  y: number;
  vx?: number;
  vy: number;
  w: number;
  h: number;
  bobOffset: number;
  collected: boolean;
  rePickupCooldown?: number;
  bounced?: boolean;
}

interface Projectile {
  id: string;
  fromPlayer: boolean;
  kind: 'bullet' | 'laser' | 'shuriken' | 'acid' | 'gold_bullet' | 'shockwave';
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  spawnX?: number;
  spawnY?: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  ttl: number;
  color: string;
  piercing?: boolean;
  armorBreak?: boolean;
  hitIds?: Set<string>;
}

interface SlashArcVfx {
  x: number;
  y: number;
  facingRight: boolean;
  kind: 'SLASH_1' | 'SLASH_2' | 'SLASH_3' | 'UPPERCUT' | 'DIVE_SLASH' | 'KNIFE_1' | 'KNIFE_2';
  isKatana: boolean;
  ttl: number;
  maxTtl: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  ttl: number;
  maxTtl: number;
  gravity?: number;
  isShell?: boolean;
  rot?: number;
  vRot?: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  ttl: number;
  scale: number;
}

interface Afterimage {
  x: number;
  y: number;
  w: number;
  h: number;
  facingRight: boolean;
  action: string;
  frame: number;
  alpha: number;
}

interface RuntimeEnemy {
  id: string;
  kind: EnemyKind;
  isBoss: boolean;
  isDrone: boolean;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  drawSize: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  damage: number;
  facingRight: boolean;
  grounded: boolean;
  standingOnOneWay: boolean;
  dropThroughTimer: number;
  jumpCooldown: number;
  patrolMinX: number;
  patrolMaxX: number;
  aiState:
    | 'PATROL'
    | 'CHASE'
    | 'TELEGRAPH'
    | 'ATTACK'
    | 'COOLDOWN'
    | 'EVADE'
    | 'STUNNED'
    | 'HURT'
    | 'DEATH';
  aiTimer: number;
  attackPattern: number;
  attackKind?: 'MELEE' | 'SHOOT' | 'SLAM' | 'WHIP' | 'ACID' | 'SUMMON' | 'CHARGE';
  evadeCooldown: number;
  evadeTimer: number;
  hasHitThisSwing: boolean;
  shieldIntact: boolean;
  guardTimer: number;
  aimAngle: number;
  aimLaserActive: boolean;
  hitFlash: number;
  hurtTimer: number;
  deathTimer: number;
  bleedTimer: number;
  bleedTickTimer: number;
  phase2: boolean;
  anim: SpriteAnimationState;
  spawnedFromWave?: boolean;
  auraHex?: string;
  slamTargetX?: number;
  slamTargetY?: number;
}

interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  drawSize: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  grounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpCount: number;
  wallSlideDir: -1 | 0 | 1;
  wallCoyoteTimer: number;
  lastWallDir: -1 | 0 | 1;
  wallJumpLockTimer: number;
  crouching: boolean;
  slideTimer: number;
  slideHasHitIds: Set<string>;
  dashTimer: number;
  dashCooldown: number;
  dodgeRewardedThisDash: boolean;
  dodgeCounterTimer: number;
  meleeBufferTimer: number;
  dodgeBufferTimer: number;
  attackTimer: number;
  attackDuration: number;
  attackKind: 'NONE' | 'SLASH_1' | 'SLASH_2' | 'SLASH_3' | 'UPPERCUT' | 'DIVE_SLASH' | 'KNIFE_1' | 'KNIFE_2';
  comboStep: number;
  knifeComboStep: number;
  comboWindow: number;
  attackHasHitIds: Set<string>;
  swordTier: 1 | 2;
  hasKnife: boolean;
  activeMelee: 'sword' | 'knife';
  unlockedGuns: GunId[];
  equippedGun: GunId;
  ammo: Record<GunId, number>;
  gunCooldown: number;
  gunPoseTimer: number;
  muzzleFlashTimer: number;
  aimAngle: number;
  hp: number;
  maxHp: number;
  invulnTimer: number;
  hurtTimer: number;
  deathTimer: number;
  hitFlash: number;
  glintTimer: number;
  squashX: number;
  squashY: number;
  anim: SpriteAnimationState;
}

interface WorldRuntime {
  levelDef: LevelDef;
  time: number;
  camX: number;
  camLookAheadX: number;
  hitstop: number;
  trauma: number;
  shakeClock: number;
  shakeTime: number;
  shakeIntensity: number;
  platforms: RuntimePlatform[];
  crates: RuntimeCrate[];
  pickups: PickupItem[];
  enemies: RuntimeEnemy[];
  projectiles: Projectile[];
  slashArcs: SlashArcVfx[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  afterimages: Afterimage[];
  ambushState: 'WAITING' | 'ACTIVE' | 'CLEARED';
  goPromptTimer: number;
  bossState: 'WAITING' | 'ACTIVE' | 'DEFEATED';
  activeBossId: string | null;
  arenaLockMinX: number | null;
  arenaLockMaxX: number | null;
  whipVisual: {x1: number; y1: number; x2: number; y2: number; ttl: number} | null;
  cutsceneActive: boolean;
  cutsceneTimer: number;
  memoryTimer: number;
  memoryTotal: number;
  memoryZoneId: number;
  raniPos: {x: number; y: number; vy: number; facingRight: boolean; cageBroken: boolean; anim: SpriteAnimationState};
  comboCount: number;
  comboDecay: number;
  maxCombo: number;
  runTimeSec: number;
  stageClearTimer: number;
}

interface HudSnapshot {
  hp: number;
  maxHp: number;
  gunName: string;
  gunShort: string;
  gunId: GunId;
  ammo: number;
  maxAmmo: number;
  swordTier: 1 | 2;
  hasKnife: boolean;
  activeMelee: 'sword' | 'knife';
  unlockedGunsCount: number;
  dodgeCounterActive: boolean;
  combo: number;
  maxCombo: number;
  bossName: string | null;
  bossTitle: string | null;
  bossHp: number;
  bossMaxHp: number;
  runTimeSec: number;
  stageBanner: string | null;
  cutsceneCaption: string | null;
  memoryActive: boolean;
}

function aabbOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): boolean {
  const minX = rx;
  const maxX = rx + rw;
  const minY = ry;
  const maxY = ry + rh;
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (px >= minX && px <= maxX && py >= minY && py <= maxY) return true;
  }
  return false;
}

function addTrauma(w: WorldRuntime, amount: number) {
  w.trauma = Math.min(1, w.trauma + amount);
}

// Pre-warmed zero-GC object pools & scratch objects shared across combat ticks
const particlePool = new ObjectPool<Particle>(
  () => ({x: 0, y: 0, vx: 0, vy: 0, size: 3, color: '#ffffff', alpha: 1, ttl: 0, maxTtl: 0.5}),
  (pt) => {
    pt.gravity = undefined;
    pt.isShell = undefined;
    pt.rot = undefined;
    pt.vRot = undefined;
  },
  96,
  200,
);

const projectilePool = new ObjectPool<Projectile>(
  () => ({
    id: '',
    fromPlayer: true,
    kind: 'bullet',
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    vx: 0,
    vy: 0,
    radius: 4,
    damage: 0,
    ttl: 0,
    color: '#ffffff',
    hitIds: new Set<string>(),
  }),
  (proj) => {
    proj.spawnX = undefined;
    proj.spawnY = undefined;
    proj.piercing = undefined;
    proj.armorBreak = undefined;
    proj.hitIds?.clear();
  },
  48,
  180,
);

const slashArcPool = new ObjectPool<SlashArcVfx>(
  () => ({
    x: 0,
    y: 0,
    facingRight: true,
    kind: 'SLASH_1',
    isKatana: false,
    ttl: 0,
    maxTtl: 0.2,
  }),
  () => {},
  12,
  32,
);

const afterimagePool = new ObjectPool<Afterimage>(
  () => ({x: 0, y: 0, w: 96, h: 96, facingRight: true, action: 'IDLE', frame: 0, alpha: 0}),
  () => {},
  16,
  48,
);

const floatingTextPool = new ObjectPool<FloatingText>(
  () => ({x: 0, y: 0, vy: -60, text: '', color: '#ffffff', ttl: 0, scale: 1}),
  (ft) => {
    ft.text = '';
  },
  16,
  48,
);

const SCRATCH_AFTERIMAGE_ANIM: SpriteAnimationState = {
  currentAction: 'IDLE',
  currentFrame: 0,
  timer: 0,
};

let nextEntitySeq = 0;

function pushParticle(
  w: WorldRuntime,
  x: number,
  y: number,
  vx: number,
  vy: number,
  size: number,
  color: string,
  alpha: number,
  ttl: number,
  maxTtl: number,
  gravity?: number,
  isShell?: boolean,
  rot?: number,
  vRot?: number,
) {
  const pt = particlePool.acquire();
  pt.x = x;
  pt.y = y;
  pt.vx = vx;
  pt.vy = vy;
  pt.size = size;
  pt.color = color;
  pt.alpha = alpha;
  pt.ttl = ttl;
  pt.maxTtl = maxTtl;
  pt.gravity = gravity;
  pt.isShell = isShell;
  pt.rot = rot;
  pt.vRot = vRot;
  w.particles.push(pt);
}

function pushProjectile(
  w: WorldRuntime,
  spec: {
    idPrefix: string;
    fromPlayer: boolean;
    kind: Projectile['kind'];
    x: number;
    y: number;
    prevX?: number;
    prevY?: number;
    spawnX?: number;
    spawnY?: number;
    vx: number;
    vy: number;
    radius: number;
    damage: number;
    ttl: number;
    color: string;
    piercing?: boolean;
    armorBreak?: boolean;
  },
) {
  const proj = projectilePool.acquire();
  nextEntitySeq += 1;
  proj.id = `${spec.idPrefix}_${nextEntitySeq}`;
  proj.fromPlayer = spec.fromPlayer;
  proj.kind = spec.kind;
  proj.x = spec.x;
  proj.y = spec.y;
  proj.prevX = spec.prevX ?? spec.x;
  proj.prevY = spec.prevY ?? spec.y;
  proj.spawnX = spec.spawnX;
  proj.spawnY = spec.spawnY;
  proj.vx = spec.vx;
  proj.vy = spec.vy;
  proj.radius = spec.radius;
  proj.damage = spec.damage;
  proj.ttl = spec.ttl;
  proj.color = spec.color;
  proj.piercing = spec.piercing;
  proj.armorBreak = spec.armorBreak;
  proj.hitIds?.clear();
  w.projectiles.push(proj);
}

function pushFloatingText(
  w: WorldRuntime,
  x: number,
  y: number,
  vy: number,
  text: string,
  color: string,
  ttl: number,
  scale = 1,
) {
  const ft = floatingTextPool.acquire();
  ft.x = x;
  ft.y = y;
  ft.vy = vy;
  ft.text = text;
  ft.color = color;
  ft.ttl = ttl;
  ft.scale = scale;
  w.floatingTexts.push(ft);
}

function releaseWorldVfxPools(w: WorldRuntime | null | undefined) {
  if (!w) return;
  releaseAllToPool(w.projectiles, projectilePool);
  releaseAllToPool(w.particles, particlePool);
  releaseAllToPool(w.slashArcs, slashArcPool);
  releaseAllToPool(w.afterimages, afterimagePool);
  releaseAllToPool(w.floatingTexts, floatingTextPool);
}

const IS_COARSE_POINTER_DEVICE =
  typeof window !== 'undefined' &&
  ((window.matchMedia?.('(pointer: coarse)').matches ?? false) ||
    ('ontouchstart' in window && (navigator.maxTouchPoints || 0) > 0));

function computeAdaptiveDpr(cssW: number, cssH: number, qualityTier: 0 | 1 | 2): number {
  const rawDpr = window.devicePixelRatio || 1;
  const maxTierDpr =
    qualityTier === 2
      ? IS_COARSE_POINTER_DEVICE
        ? 1.35
        : 1.5
      : qualityTier === 1
        ? IS_COARSE_POINTER_DEVICE
          ? 1.15
          : 1.25
        : 1;
  let dpr = Math.min(rawDpr, maxTierDpr);
  const maxPixels = qualityTier === 2 ? 2_073_600 : qualityTier === 1 ? 1_382_400 : 921_600;
  const totalPixels = cssW * cssH * dpr * dpr;
  if (totalPixels > maxPixels && cssW > 0 && cssH > 0) {
    dpr = Math.max(0.85, Math.sqrt(maxPixels / (cssW * cssH)));
  }
  return dpr;
}

function hudChanged(a: HudSnapshot, b: HudSnapshot): boolean {
  return (
    a.hp !== b.hp ||
    a.maxHp !== b.maxHp ||
    a.gunId !== b.gunId ||
    a.ammo !== b.ammo ||
    a.maxAmmo !== b.maxAmmo ||
    a.swordTier !== b.swordTier ||
    a.hasKnife !== b.hasKnife ||
    a.activeMelee !== b.activeMelee ||
    a.unlockedGunsCount !== b.unlockedGunsCount ||
    a.dodgeCounterActive !== b.dodgeCounterActive ||
    a.combo !== b.combo ||
    a.maxCombo !== b.maxCombo ||
    a.bossName !== b.bossName ||
    a.bossTitle !== b.bossTitle ||
    a.bossHp !== b.bossHp ||
    a.bossMaxHp !== b.bossMaxHp ||
    a.stageBanner !== b.stageBanner ||
    a.cutsceneCaption !== b.cutsceneCaption ||
    a.memoryActive !== b.memoryActive
  );
}

function getPickupDimensions(kind: PickupKind): {w: number; h: number} {
  if (kind === 'ammo') {
    return {w: getConfig('assetAmmoBoxWidth'), h: getConfig('assetAmmoBoxHeight')};
  }
  if (kind === 'weapon') {
    return {w: getConfig('assetWeaponPickupWidth'), h: getConfig('assetWeaponPickupHeight')};
  }
  if (kind === 'vitality') {
    return {w: 36, h: 32};
  }
  if (kind === 'knife') {
    return {w: 42, h: 28};
  }
  return {w: getConfig('assetChaiShakeWidth'), h: getConfig('assetChaiShakeHeight')};
}

function createEnemy(def: {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  patrolMinX?: number;
  patrolMaxX?: number;
  spawnedFromWave?: boolean;
  isDrone?: boolean;
  isBoss?: boolean;
  customName?: string;
  hpScale?: number;
  auraHex?: string;
}): RuntimeEnemy {
  const stats: Record<
    EnemyKind,
    {w: number; h: number; drawSize: number; hp: number; dmg: number; name: string; boss: boolean}
  > = {
    street_brawler: {w: 48, h: 86, drawSize: 108, hp: 45, dmg: 11, name: 'Street Brawler', boss: false},
    neon_gunner: {w: 44, h: 86, drawSize: 108, hp: 36, dmg: 13, name: 'Neon Gunner', boss: false},
    roof_ninja: {w: 44, h: 82, drawSize: 106, hp: 50, dmg: 15, name: 'Roof Ninja', boss: false},
    heavy_riot_enforcer: {w: 58, h: 92, drawSize: 114, hp: 85, dmg: 20, name: 'Riot Enforcer', boss: false},
    kala_cheetah: {w: 62, h: 98, drawSize: 118, hp: 280, dmg: 19, name: 'KALA CHEETAH', boss: true},
    iron_rhino: {w: 84, h: 118, drawSize: 146, hp: 420, dmg: 28, name: 'IRON RHINO', boss: true},
    viper_queen: {w: 64, h: 108, drawSize: 132, hp: 340, dmg: 22, name: 'VIPER QUEEN', boss: true},
    don_kaal: {w: 76, h: 122, drawSize: 150, hp: 680, dmg: 30, name: 'DON KAAL', boss: true},
  };
  const s = stats[def.kind];
  const isDrone = Boolean(def.isDrone);
  const isBoss = (def.isBoss ?? s.boss) && !isDrone;
  const scaledHp = isDrone ? 30 : Math.round(s.hp * (def.hpScale ?? 1));
  const scaledSize = isBoss && !s.boss ? Math.round(s.drawSize * 1.24) : isDrone ? 46 : s.drawSize;
  const scaledW = isBoss && !s.boss ? Math.round(s.w * 1.22) : isDrone ? 44 : s.w;
  const scaledH = isBoss && !s.boss ? Math.round(s.h * 1.22) : isDrone ? 34 : s.h;
  return {
    id: def.id,
    kind: def.kind,
    isBoss,
    isDrone,
    name: isDrone ? 'Viper Drone' : (def.customName ?? s.name),
    x: def.x,
    y: def.y,
    w: scaledW,
    h: scaledH,
    drawSize: scaledSize,
    vx: 0,
    vy: 0,
    hp: scaledHp,
    maxHp: scaledHp,
    damage: isDrone ? 14 : isBoss ? Math.max(22, s.dmg) : s.dmg,
    facingRight: false,
    grounded: false,
    standingOnOneWay: false,
    dropThroughTimer: 0,
    jumpCooldown: 0,
    patrolMinX: def.patrolMinX ?? def.x - 160,
    patrolMaxX: def.patrolMaxX ?? def.x + 160,
    aiState: 'PATROL',
    aiTimer: 0.4 + Math.random() * 0.35,
    attackPattern: 0,
    evadeCooldown: 1.0 + Math.random() * 0.5,
    evadeTimer: 0,
    hasHitThisSwing: false,
    shieldIntact: def.kind === 'heavy_riot_enforcer' && !isDrone,
    guardTimer: 0,
    aimAngle: Math.PI,
    aimLaserActive: false,
    hitFlash: 0,
    hurtTimer: 0,
    deathTimer: 0,
    bleedTimer: 0,
    bleedTickTimer: 0,
    phase2: false,
    anim: {currentAction: 'IDLE', currentFrame: 0, timer: 0},
    spawnedFromWave: def.spawnedFromWave,
    auraHex: def.auraHex,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const qualityTierRef = useRef<0 | 1 | 2>(2);
  const perfTrackerRef = useRef({
    lastTs: 0,
    emaMs: 16.7,
    badFrames: 0,
    goodFrames: 0,
    lastTierSwitchTs: 0,
  });
  const viewportRef = useRef({
    cssW: 1280,
    cssH: 720,
    viewW: 1280,
    viewH: 720,
    camY: 0,
  });
  const stepperRef = useRef<ReturnType<typeof createFixedStepper> | undefined>(undefined);
  const lastCancelRef = useRef(false);

  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');
  const {assets: coreAssets, isReady: assetsReady} = useAssets(CORE_ASSETS_MANIFEST);
  const lateAssetsRef = useRef<Record<string, HTMLImageElement | null>>({});
  const latePreloadPromiseRef = useRef<Promise<void> | null>(null);
  const assetsRef = useRef<Record<string, HTMLImageElement | null>>({});
  Object.assign(assetsRef.current, coreAssets, lateAssetsRef.current);
  const assets = assetsRef.current;

  const ensureLateAssetsLoaded = useCallback((): Promise<void> => {
    if (latePreloadPromiseRef.current) return latePreloadPromiseRef.current;
    const entries = Object.entries(LATE_ASSETS_MANIFEST);
    const p = Promise.all(
      entries.map(
        ([key, url]) =>
          new Promise<void>((resolve) => {
            const existing = lateAssetsRef.current[key];
            if (existing && existing.complete && existing.naturalWidth > 0) {
              resolve();
              return;
            }
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
              lateAssetsRef.current[key] = img;
              assetsRef.current[key] = img;
              resolve();
            };
            img.onerror = () => {
              lateAssetsRef.current[key] = null;
              assetsRef.current[key] = null;
              resolve();
            };
            img.src = url;
          }),
      ),
    ).then(() => {
      Object.assign(assetsRef.current, lateAssetsRef.current);
    });
    latePreloadPromiseRef.current = p;
    return p;
  }, []);

  const canvasWidth = getConfig('baseCanvasWidth') as number;
  const canvasHeight = getConfig('baseCanvasHeight') as number;
  const totalLevels = getConfig('totalLevels') as number;

  if (!stepperRef.current) {
    stepperRef.current = createFixedStepper(
      getConfig('stepMs'),
      getConfig('maxSubSteps'),
    );
  }

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const startLevel = clamp(initialLevel || 1, 1, totalLevels);
  const startScore = initialScore || 0;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<{
    status: 'START' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY' | 'LEVEL_COMPLETE';
    score: number;
    level: number;
    lives?: number;
  }>({
    status: 'START',
    score: startScore,
    level: startLevel,
    lives: getConfig('startingLives'),
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [assistOn, setAssistOn] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [bossMusicActive, setBossMusicActive] = useState(false);
  const [storyStep, setStoryStep] = useState<0 | 1>(0);
  const storyStepRef = useRef<0 | 1>(0);
  storyStepRef.current = storyStep;
  const storyTimerRef = useRef(0);
  const lastCutsceneAudioCueRef = useRef('');
  const lastCutsceneActionSfxRef = useRef('');
  const [gameOverBossInfo, setGameOverBossInfo] = useState<{name: string; title: string} | null>(null);
  const guidedHintCooldownRef = useRef(0);
  const [highScore, setHighScore] = useState(0);
  const [maxZoneUnlocked, setMaxZoneUnlocked] = useState(1);
  const maxZoneUnlockedRef = useRef(1);
  maxZoneUnlockedRef.current = maxZoneUnlocked;
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlLayout, setControlLayout] = useState<ControlLayoutConfig>(() =>
    cloneControlLayout(DEFAULT_CONTROL_LAYOUT),
  );
  const [isLayoutEditorOpen, setIsLayoutEditorOpen] = useState(false);
  const [layoutToast, setLayoutToast] = useState<string | null>(null);
  const [layoutViewportW, setLayoutViewportW] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280,
  );
  const [layoutViewportH, setLayoutViewportH] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 720,
  );
  const userOptedOutFullscreenRef = useRef(false);
  const autoFullscreenAttemptedRef = useRef(false);
  const isLayoutEditorOpenRef = useRef(isLayoutEditorOpen);
  isLayoutEditorOpenRef.current = isLayoutEditorOpen;
  const transitionAdInFlightRef = useRef(false);
  const [bridgeState, setBridgeState] = useState<BridgeSnapshot>(() =>
    playgamaBridge.getSnapshot(),
  );
  const [pendingMenuAction, setPendingMenuAction] = useState<string | null>(null);
  const menuActionLockRef = useRef(false);
  const adResumeGuardUntilRef = useRef(0);
  const bridgeStateRef = useRef(bridgeState);
  bridgeStateRef.current = bridgeState;
  const isMenuAdLocked =
    Boolean(pendingMenuAction) ||
    bridgeState.adShowing ||
    bridgeState.adPhase !== 'idle';
  const isMenuAdLockedRef = useRef(isMenuAdLocked);
  isMenuAdLockedRef.current = isMenuAdLocked;

  const runMenuAdAction = useCallback(
    async (
      actionLabel: string,
      adCall: () => Promise<boolean>,
      after: (adOk: boolean) => void | Promise<void>,
    ) => {
      if (menuActionLockRef.current || isMenuAdLockedRef.current) return;
      menuActionLockRef.current = true;
      setPendingMenuAction(actionLabel);
      try {
        const adOk = await adCall();
        await after(adOk);
      } finally {
        menuActionLockRef.current = false;
        setPendingMenuAction(null);
        adResumeGuardUntilRef.current = performance.now() + 750;
        lastCancelRef.current = true;
        extraKeysRef.current.jump = false;
        extraKeysRef.current.sword = false;
        extraKeysRef.current.gun = false;
        extraKeysRef.current.dodge = false;
        uiControlsRef.current.gunHeld = false;
        canvasRef.current?.focus({preventScroll: true});
      }
    },
    [],
  );
  const initialHud: HudSnapshot = {
    hp: getConfig('maxHealth'),
    maxHp: getConfig('maxHealth'),
    gunName: GUN_SPECS.gold_pistol.name,
    gunShort: GUN_SPECS.gold_pistol.shortName,
    gunId: 'gold_pistol',
    ammo: GUN_SPECS.gold_pistol.startAmmo,
    maxAmmo: GUN_SPECS.gold_pistol.maxAmmo,
    swordTier: 1,
    hasKnife: false,
    activeMelee: 'sword',
    unlockedGunsCount: 1,
    dodgeCounterActive: false,
    combo: 0,
    maxCombo: 0,
    bossName: null,
    bossTitle: null,
    bossHp: 0,
    bossMaxHp: 1,
    runTimeSec: 0,
    stageBanner: null,
    cutsceneCaption: null,
    memoryActive: false,
  };
  const [hud, setHud] = useState<HudSnapshot>(initialHud);
  const lastHudRef = useRef<HudSnapshot>(initialHud);
  const publishHud = useCallback((next: HudSnapshot, force = false) => {
    if (force || hudChanged(lastHudRef.current, next)) {
      lastHudRef.current = next;
      setHud(next);
    }
  }, []);

  const playCutsceneCueOnce = useCallback(
    (
      cueKey: string,
      kind: 'calm' | 'fireworks' | 'storm' | 'action' | 'rescue',
      withBlackout = false,
    ) => {
      if (lastCutsceneAudioCueRef.current === cueKey) return;
      lastCutsceneAudioCueRef.current = cueKey;
      if (withBlackout) gameAudio.playBlackoutTransition();
      gameAudio.playCutsceneSceneCue(kind);
    },
    [],
  );

  const triggerCutsceneBeatSfxOnce = useCallback(
    (sfxKey: string, action: () => void) => {
      if (lastCutsceneActionSfxRef.current === sfxKey) return;
      lastCutsceneActionSfxRef.current = sfxKey;
      action();
    },
    [],
  );

  const isGameMenuOpenRef = useRef(isGameMenuOpen);
  isGameMenuOpenRef.current = isGameMenuOpen;
  const isHowToPlayOpenRef = useRef(isHowToPlayOpen);
  isHowToPlayOpenRef.current = isHowToPlayOpen;
  const assistOnRef = useRef(assistOn);
  assistOnRef.current = assistOn;
  const reduceMotionRef = useRef(reduceMotion);
  reduceMotionRef.current = reduceMotion;

  const touchRef = useRef(createTouchState());
  const showTouchControls = useTouchMode(touchRef);
  useTouchReset(touchRef, gameState.status, showTouchControls, isGameMenuOpen || isLayoutEditorOpen);
  const uiControlsRef = useRef({
    gunHeld: false,
    swordTap: 0,
    knifeTap: 0,
    gunTap: 0,
    dodgeTap: 0,
  });

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  useEffect(() => {
    gameAudio.setVolume(getConfig('defaultSfxVolume'));
  }, []);

  useEffect(() => {
    const unsub = playgamaBridge.subscribe(setBridgeState);
    playgamaBridge.init().then(async (snap) => {
      setBridgeState(snap);
      const [saved, savedLayout] = await Promise.all([
        playgamaBridge.loadProgress(),
        playgamaBridge.loadControlLayout(),
      ]);
      setHighScore(saved.highScore);
      setMaxZoneUnlocked(saved.maxZoneUnlocked);
      setControlLayout(savedLayout);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const effectiveMuted =
      sfxMuted || !bridgeState.platformAudioEnabled || bridgeState.adShowing;
    gameAudio.setMuted(effectiveMuted);
  }, [sfxMuted, bridgeState.platformAudioEnabled, bridgeState.adShowing]);

  useEffect(() => {
    if (assetsReady && bridgeState.initialized) {
      playgamaBridge.setLoadingProgress(100);
      playgamaBridge.sendGameReadyOnce();
    }
  }, [assetsReady, bridgeState.initialized]);

  useEffect(() => {
    const activePlay =
      gameState.status === 'PLAYING' &&
      !isGameMenuOpen &&
      !isHowToPlayOpen &&
      !isLayoutEditorOpen &&
      !bridgeState.platformPaused &&
      !bridgeState.adShowing;
    if (activePlay) {
      playgamaBridge.sendGameplayStarted();
    } else {
      playgamaBridge.sendGameplayStopped();
    }
  }, [
    gameState.status,
    isGameMenuOpen,
    isHowToPlayOpen,
    isLayoutEditorOpen,
    bridgeState.platformPaused,
    bridgeState.adShowing,
  ]);

  useEffect(() => {
    if (gameState.status === 'START' || gameState.status === 'PLAYING') {
      setGameOverBossInfo(null);
    }
    if (storyStep === 0 && gameState.status !== 'PLAYING') {
      lastCutsceneAudioCueRef.current = '';
      lastCutsceneActionSfxRef.current = '';
    }
    if (!bridgeState.initialized) return;
    if (
      storyStep === 0 &&
      (gameState.status === 'START' ||
        gameState.status === 'GAME_OVER' ||
        gameState.status === 'VICTORY')
    ) {
      playgamaBridge.showBanner('menu_bottom');
    } else {
      playgamaBridge.hideBanner();
    }
  }, [gameState.status, storyStep, bridgeState.initialized]);

  // Defer late-zone sprites & backdrops until after startup QA check or when entering gameplay
  useEffect(() => {
    if (!assetsReady || !bridgeState.initialized) return;
    const t = window.setTimeout(() => {
      void ensureLateAssetsLoaded();
    }, 6500);
    return () => window.clearTimeout(t);
  }, [assetsReady, bridgeState.initialized, ensureLateAssetsLoaded]);

  useEffect(() => {
    if (gameState.score > highScore) {
      const nextBest = gameState.score;
      setHighScore(nextBest);
      playgamaBridge.saveProgress(maxZoneUnlockedRef.current, nextBest);
    }
  }, [gameState.score, highScore]);

  const unlockNextZoneOnBossClear = useCallback(
    (clearedZoneId: number, currentScore: number) => {
      const nextUnlocked = clamp(clearedZoneId + 1, 1, totalLevels);
      const updated = Math.max(maxZoneUnlockedRef.current, nextUnlocked);
      maxZoneUnlockedRef.current = updated;
      setMaxZoneUnlocked(updated);
      const bestScore = Math.max(highScore, currentScore);
      if (bestScore > highScore) {
        setHighScore(bestScore);
      }
      playgamaBridge.saveProgress(updated, bestScore);
    },
    [highScore, totalLevels],
  );

  useEffect(() => {
    if (gameState.status === 'GAME_OVER') gameAudio.playDefeatMotif();
    if (gameState.status === 'VICTORY') gameAudio.playVictoryFanfare();
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START';
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if ((window as any).PlaygroundSDK && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY', value: canHandleBackKey},
        '*',
      );
    }
  }, [gameState.status]);

  const requestLandscapeFullscreen = useCallback(async () => {
    try {
      const docEl = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void>;
      };
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      if (!document.fullscreenElement && !doc.webkitFullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen({navigationUI: 'hide'} as FullscreenOptions);
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
      }
      const orient = (
        screen as Screen & {orientation?: {lock?: (o: string) => Promise<void>}}
      ).orientation;
      await orient?.lock?.('landscape')?.catch?.(() => {});
    } catch {
      // Ignore host/iframe fullscreen denials cleanly
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void>;
      };
      if (document.fullscreenElement || doc.webkitFullscreenElement) {
        userOptedOutFullscreenRef.current = true;
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else {
        userOptedOutFullscreenRef.current = false;
        await requestLandscapeFullscreen();
      }
    } catch {
      // Ignore browser fullscreen exit restrictions
    }
  }, [requestLandscapeFullscreen]);

  const isEmbeddedPlaygamaIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  // Automatically push to Landscape + Fullscreen on standalone launch (never hijack parent Playgama portal iframe top-layer ads!)
  useEffect(() => {
    if (
      !assetsReady ||
      !bridgeState.initialized ||
      bridgeState.platformId === 'qa_tool' ||
      isEmbeddedPlaygamaIframe
    ) {
      return;
    }
    if (!autoFullscreenAttemptedRef.current && !userOptedOutFullscreenRef.current) {
      autoFullscreenAttemptedRef.current = true;
      void requestLandscapeFullscreen();
    }
    const pushOnFirstGesture = () => {
      if (userOptedOutFullscreenRef.current) return;
      const doc = document as Document & {webkitFullscreenElement?: Element | null};
      if (!document.fullscreenElement && !doc.webkitFullscreenElement) {
        void requestLandscapeFullscreen();
      }
    };
    window.addEventListener('pointerdown', pushOnFirstGesture, {capture: true, once: true});
    window.addEventListener('keydown', pushOnFirstGesture, {capture: true, once: true});
    return () => {
      window.removeEventListener('pointerdown', pushOnFirstGesture, {capture: true});
      window.removeEventListener('keydown', pushOnFirstGesture, {capture: true});
    };
  }, [assetsReady, bridgeState.initialized, bridgeState.platformId, isEmbeddedPlaygamaIframe, requestLandscapeFullscreen]);

  useEffect(() => {
    const el = canvasContainerRef.current;
    if (!el) return;
    const syncSize = () => {
      const doc = document as Document & {webkitFullscreenElement?: Element | null};
      const nextFs = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      setIsFullscreen((prevFs) => {
        if (prevFs && !nextFs) {
          adResumeGuardUntilRef.current = Math.max(
            adResumeGuardUntilRef.current,
            performance.now() + 500,
          );
        }
        return nextFs;
      });
      const rect = el.getBoundingClientRect();
      const cw = Math.max(200, rect.width);
      const ch = Math.max(160, rect.height);
      setLayoutViewportW(cw);
      setLayoutViewportH(ch);
      // Uniform square-pixel scaling: never independently clamp viewW vs viewH (prevents horizontal squash)
      const viewH =
        cw >= ch
          ? ch < 500
            ? 560
            : 720
          : Math.round(clamp(760 * (ch / cw) * 0.62, 720, 1040));
      const viewW = (cw / ch) * viewH;
      viewportRef.current = {
        ...viewportRef.current,
        cssW: cw,
        cssH: ch,
        viewW,
        viewH,
      };
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    window.addEventListener('resize', syncSize);
    window.addEventListener('orientationchange', syncSize);
    document.addEventListener('fullscreenchange', syncSize);
    document.addEventListener('webkitfullscreenchange', syncSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('orientationchange', syncSize);
      document.removeEventListener('fullscreenchange', syncSize);
      document.removeEventListener('webkitfullscreenchange', syncSize);
    };
  }, [assetsReady]);

  const inputRef = useInput(canvasRef, true, {
    width: canvasWidth,
    height: canvasHeight,
  });

  // Combat & Action Keyboard State (Z/J Melee, X/K Gun, Shift/C/L Dodge, Q/E Cycle Gun, F/Tab Toggle Knife, G Drop Knife)
  const extraKeysRef = useRef({
    jump: false,
    sword: false,
    gun: false,
    dodge: false,
    cyclePrev: false,
    cycleNext: false,
    toggleMelee: false,
    dropKnife: false,
  });
  const prevBtnsRef = useRef({
    jump: false,
    sword: false,
    gun: false,
    dodge: false,
    cyclePrev: false,
    cycleNext: false,
    toggleMelee: false,
    dropKnife: false,
    padPause: false,
    touchSwordCount: 0,
    touchKnifeCount: 0,
    touchGunCount: 0,
    touchDodgeCount: 0,
    uiSwordCount: 0,
    uiKnifeCount: 0,
    uiGunCount: 0,
    uiDodgeCount: 0,
  });

  useEffect(() => {
    if (
      gameState.status !== 'PLAYING' ||
      isGameMenuOpen ||
      isHowToPlayOpen ||
      isMenuAdLocked ||
      bridgeState.adShowing ||
      bridgeState.adPhase !== 'idle'
    ) {
      return;
    }
    const clearStaleHudFocus = () => {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        active !== canvasRef.current &&
        !active.closest('[data-overlay-container], [data-tv-scope]')
      ) {
        active.blur();
      }
      canvasRef.current?.focus({preventScroll: true});
    };
    clearStaleHudFocus();
    const timer = window.setTimeout(clearStaleHudFocus, 0);
    return () => window.clearTimeout(timer);
  }, [gameState.status, isGameMenuOpen, isHowToPlayOpen, isMenuAdLocked, bridgeState.adShowing, bridgeState.adPhase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isMenuAdLockedRef.current) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.code === 'Space' || e.key === 'Tab') {
          e.preventDefault();
        }
        return;
      }
      if (storyStepRef.current > 0 && (e.key === ' ' || e.code === 'Space' || e.key === 'Enter' || e.key === 'Escape')) {
        e.preventDefault();
        finishStoryAndPlay();
        return;
      }

      const inActiveGameplay =
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        !isHowToPlayOpenRef.current &&
        !isLayoutEditorOpenRef.current;

      if (
        inActiveGameplay &&
        (e.key === ' ' ||
          e.code === 'Space' ||
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        const active = document.activeElement;
        if (
          active instanceof HTMLElement &&
          active !== canvasRef.current &&
          !active.closest('[data-overlay-container], [data-tv-scope], input, select, textarea')
        ) {
          active.blur();
        }
        e.preventDefault();
      }

      if (e.key === ' ' || e.code === 'Space') extraKeysRef.current.jump = true;
      if (e.key === 'z' || e.key === 'Z' || e.key === 'j' || e.key === 'J')
        extraKeysRef.current.sword = true;
      if (e.key === 'x' || e.key === 'X' || e.key === 'k' || e.key === 'K')
        extraKeysRef.current.gun = true;
      if (e.key === 'Shift' || e.key === 'c' || e.key === 'C' || e.key === 'l' || e.key === 'L')
        extraKeysRef.current.dodge = true;
      if (e.key === 'q' || e.key === 'Q') extraKeysRef.current.cyclePrev = true;
      if (e.key === 'e' || e.key === 'E') extraKeysRef.current.cycleNext = true;
      if (e.key === 'f' || e.key === 'F' || e.key === 'Tab') {
        if (e.key === 'Tab' && inActiveGameplay) {
          e.preventDefault();
        }
        extraKeysRef.current.toggleMelee = true;
      }
      if (e.key === 'g' || e.key === 'G') extraKeysRef.current.dropKnife = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') extraKeysRef.current.jump = false;
      if (e.key === 'z' || e.key === 'Z' || e.key === 'j' || e.key === 'J')
        extraKeysRef.current.sword = false;
      if (e.key === 'x' || e.key === 'X' || e.key === 'k' || e.key === 'K')
        extraKeysRef.current.gun = false;
      if (e.key === 'Shift' || e.key === 'c' || e.key === 'C' || e.key === 'l' || e.key === 'L')
        extraKeysRef.current.dodge = false;
      if (e.key === 'q' || e.key === 'Q') extraKeysRef.current.cyclePrev = false;
      if (e.key === 'e' || e.key === 'E') extraKeysRef.current.cycleNext = false;
      if (e.key === 'f' || e.key === 'F' || e.key === 'Tab')
        extraKeysRef.current.toggleMelee = false;
      if (e.key === 'g' || e.key === 'G') extraKeysRef.current.dropKnife = false;
    };
    const resetKeys = () => {
      extraKeysRef.current = {
        jump: false,
        sword: false,
        gun: false,
        dodge: false,
        cyclePrev: false,
        cycleNext: false,
        toggleMelee: false,
        dropKnife: false,
      };
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetKeys);
    };
  }, []);

  const sheruSpriteRef = useRef<SpriteRenderer | null>(null);
  const raniSpriteRef = useRef<SpriteRenderer | null>(null);
  const enemySpritesRef = useRef<Record<string, SpriteRenderer>>({});

  if (!sheruSpriteRef.current) {
    sheruSpriteRef.current = new SpriteRenderer(SHERU_SPRITE_CONFIGS);
  }
  if (!raniSpriteRef.current) {
    raniSpriteRef.current = new SpriteRenderer(RANI_SPRITE_CONFIGS);
  }
  if (Object.keys(enemySpritesRef.current).length === 0) {
    for (const [k, cfg] of Object.entries(ENEMY_SPRITE_CONFIGS)) {
      enemySpritesRef.current[k] = new SpriteRenderer(cfg);
    }
  }

  const playerRef = useRef<PlayerState | null>(null);
  const worldRef = useRef<WorldRuntime | null>(null);
  const runStatsRef = useRef({maxCombo: 0, totalTimeSec: 0});
  const stageBannerTimerRef = useRef(0);

  const cycleEquippedGun = useCallback((dir: 1 | -1 = 1) => {
    const p = playerRef.current;
    if (!p || p.unlockedGuns.length <= 1) return;
    const idx = p.unlockedGuns.indexOf(p.equippedGun);
    const nextIdx = (idx + dir + p.unlockedGuns.length) % p.unlockedGuns.length;
    p.equippedGun = p.unlockedGuns[nextIdx];
    p.gunPoseTimer = 0.65;
    gameAudio.playCrispClick();
    if (worldRef.current) {
      pushFloatingText(
        worldRef.current,
        p.x + p.w / 2,
        p.y - 14,
        -55,
        GUN_SPECS[p.equippedGun].name.toUpperCase(),
        GUN_SPECS[p.equippedGun].color,
        0.75,
        0.95,
      );
    }
  }, []);

  const selectMeleeMode = useCallback((target?: 'sword' | 'knife') => {
    const p = playerRef.current;
    if (!p) return;
    if (!p.hasKnife) {
      if (target === 'knife' && worldRef.current) {
        gameAudio.playCrispClick();
        pushFloatingText(
          worldRef.current,
          p.x + p.w / 2,
          p.y - 16,
          -50,
          'NO KNIFE IN SLOT',
          '#94a3b8',
          0.65,
          0.9,
        );
      }
      return;
    }
    const nextMode = target ?? (p.activeMelee === 'sword' ? 'knife' : 'sword');
    if (p.activeMelee === nextMode) return;
    p.activeMelee = nextMode;
    gameAudio.playCrispClick();
    if (worldRef.current) {
      pushFloatingText(
        worldRef.current,
        p.x + p.w / 2,
        p.y - 16,
        -55,
        nextMode === 'knife'
          ? 'COMBAT KNIFE ACTIVE'
          : p.swordTier === 2
            ? 'TITANIUM KATANA ACTIVE'
            : 'STREET SABRE ACTIVE',
        nextMode === 'knife' ? '#fb7185' : '#fbbf24',
        0.75,
        0.95,
      );
    }
  }, []);

  const dropEquippedKnife = useCallback(() => {
    const p = playerRef.current;
    const w = worldRef.current;
    if (!p || !w || !p.hasKnife) return;
    p.hasKnife = false;
    p.activeMelee = 'sword';
    const dims = getPickupDimensions('knife');
    const dir = p.facingRight ? 1 : -1;
    w.pickups.push({
      id: `dropped_knife_${w.time}_${Math.random()}`,
      kind: 'knife',
      x: p.x + p.w / 2 - dims.w / 2 + dir * 18,
      y: p.y + 24,
      vx: dir * 190,
      vy: -310,
      w: dims.w,
      h: dims.h,
      bobOffset: 0,
      collected: false,
      rePickupCooldown: 0.85,
      bounced: false,
    });
    gameAudio.playJumpLandingThud();
    pushFloatingText(w, p.x + p.w / 2, p.y - 16, -55, 'KNIFE DROPPED', '#cbd5e1', 0.8, 0.95);
  }, []);

  const buildLevelRuntime = useCallback(
    (
      levelNum: number,
      carry?: {
        hpRatio: number;
        maxHp: number;
        swordTier: 1 | 2;
        hasKnife: boolean;
        activeMelee: 'sword' | 'knife';
        unlockedGuns: GunId[];
        equippedGun: GunId;
        ammo: Record<GunId, number>;
      },
    ) => {
      const def = LEVELS[clamp(levelNum - 1, 0, LEVELS.length - 1)];
      releaseWorldVfxPools(worldRef.current);
      const baseMaxHp = getConfig('maxHealth');
      const maxHp = carry ? carry.maxHp : baseMaxHp;

      const platforms: RuntimePlatform[] = def.platforms.map((p) => ({
        ...p,
        baseX: p.x,
        baseY: p.y,
        dx: 0,
        dy: 0,
      }));

      const crateW = getConfig('assetWoodenCrateWidth');
      const crateH = getConfig('assetWoodenCrateHeight');
      const crates: RuntimeCrate[] = def.crates.map((c) => ({
        id: c.id,
        x: c.x,
        y: c.y,
        w: crateW,
        h: crateH,
        hp: 2,
        drop: c.drop,
        broken: false,
        hitFlash: 0,
      }));

      const pickups: PickupItem[] = def.pickups.map((pk, idx) => {
        const dims = getPickupDimensions(pk.kind);
        return {
          id: `init_p_${idx}`,
          kind: pk.kind,
          x: pk.x,
          y: pk.y,
          vy: 0,
          w: dims.w,
          h: dims.h,
          bobOffset: idx * 0.75,
          collected: false,
        };
      });

      const enemies: RuntimeEnemy[] = def.enemies.map((e, idx) =>
        createEnemy({
          id: `e_${levelNum}_${idx}`,
          kind: e.kind,
          x: e.x,
          y: e.y,
          patrolMinX: e.patrolMinX,
          patrolMaxX: e.patrolMaxX,
        }),
      );

      const prevTime = levelNum > 1 ? runStatsRef.current.totalTimeSec : 0;

      const startAmmo: Record<GunId, number> = carry
        ? {...carry.ammo}
        : {
            gold_pistol: GUN_SPECS.gold_pistol.startAmmo,
            syndicate_smg: 0,
            heavy_shotgun: 0,
            marksman_rifle: 0,
          };

      const equippedGun = carry ? carry.equippedGun : 'gold_pistol';
      const unlockedGuns: GunId[] = carry ? [...carry.unlockedGuns] : ['gold_pistol'];
      const swordTier: 1 | 2 = carry ? carry.swordTier : 1;
      const hasKnife = carry ? carry.hasKnife : false;
      const activeMelee = carry && carry.hasKnife ? carry.activeMelee : 'sword';

      playerRef.current = {
        x: def.spawn.x,
        y: def.spawn.y,
        w: 46,
        h: 92,
        drawSize: 112,
        vx: 0,
        vy: 0,
        facingRight: true,
        grounded: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        jumpCount: 0,
        wallSlideDir: 0,
        wallCoyoteTimer: 0,
        lastWallDir: 0,
        wallJumpLockTimer: 0,
        crouching: false,
        slideTimer: 0,
        slideHasHitIds: new Set(),
        dashTimer: 0,
        dashCooldown: 0,
        dodgeRewardedThisDash: false,
        dodgeCounterTimer: 0,
        meleeBufferTimer: 0,
        dodgeBufferTimer: 0,
        attackTimer: 0,
        attackDuration: 0.22,
        attackKind: 'NONE',
        comboStep: 0,
        knifeComboStep: 0,
        comboWindow: 0,
        attackHasHitIds: new Set(),
        swordTier,
        hasKnife,
        activeMelee,
        unlockedGuns,
        equippedGun,
        ammo: startAmmo,
        gunCooldown: 0,
        gunPoseTimer: 0.6,
        muzzleFlashTimer: 0,
        aimAngle: 0,
        hp: carry ? Math.max(Math.round(maxHp * 0.65), Math.round(maxHp * carry.hpRatio)) : maxHp,
        maxHp,
        invulnTimer: 0,
        hurtTimer: 0,
        deathTimer: 0,
        hitFlash: 0,
        glintTimer: 1.5,
        squashX: 1,
        squashY: 1,
        anim: {currentAction: 'IDLE', currentFrame: 0, timer: 0},
      };

      worldRef.current = {
        levelDef: def,
        time: 0,
        camX: 0,
        camLookAheadX: 0,
        hitstop: 0,
        trauma: 0,
        shakeClock: 0,
        shakeTime: 0,
        shakeIntensity: 0,
        platforms,
        crates,
        pickups,
        enemies,
        projectiles: [],
        slashArcs: [],
        particles: [],
        floatingTexts: [],
        afterimages: [],
        ambushState: 'WAITING',
        goPromptTimer: 0,
        bossState: 'WAITING',
        activeBossId: null,
        arenaLockMinX: null,
        arenaLockMaxX: null,
        whipVisual: null,
        cutsceneActive: false,
        cutsceneTimer: 0,
        memoryTimer: 0,
        memoryTotal: 0,
        memoryZoneId: def.id,
        raniPos: {
          x: def.raniCage?.x ?? 3770,
          y: def.raniCage?.y ?? 492,
          vy: 0,
          facingRight: false,
          cageBroken: false,
          anim: {currentAction: 'IDLE', currentFrame: 0, timer: 0},
        },
        comboCount: 0,
        comboDecay: 0,
        maxCombo: runStatsRef.current.maxCombo,
        runTimeSec: prevTime,
        stageClearTimer: 0,
      };

      stageBannerTimerRef.current = 2.6;
      setBossMusicActive(false);
      const gSpec = GUN_SPECS[equippedGun];
      const nextHud: HudSnapshot = {
        hp: playerRef.current.hp,
        maxHp,
        gunName: gSpec.name,
        gunShort: gSpec.shortName,
        gunId: equippedGun,
        ammo: startAmmo[equippedGun],
        maxAmmo: gSpec.maxAmmo,
        swordTier,
        hasKnife,
        activeMelee,
        unlockedGunsCount: unlockedGuns.length,
        dodgeCounterActive: false,
        combo: 0,
        maxCombo: runStatsRef.current.maxCombo,
        bossName: null,
        bossTitle: null,
        bossHp: 0,
        bossMaxHp: 1,
        runTimeSec: prevTime,
        stageBanner: def.name,
        cutsceneCaption: null,
        memoryActive: false,
      };
      lastHudRef.current = nextHud;
      setHud(nextHud);
    },
    [],
  );

  useEffect(() => {
    if (!worldRef.current) {
      buildLevelRuntime(startLevel);
    }
  }, [buildLevelRuntime, startLevel]);

  const startRun = useCallback(
    (level: number, score: number) => {
      void ensureLateAssetsLoaded();
      const clampedLvl = clamp(level, 1, Math.min(totalLevels, maxZoneUnlockedRef.current));
      levelStartScoreRef.current = score;
      prevLevelRef.current = clampedLvl;
      runWonRef.current = false;
      if (clampedLvl === 1 && score === 0) {
        runStatsRef.current = {maxCombo: 0, totalTimeSec: 0};
      }
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      buildLevelRuntime(clampedLvl);
      setGameState({
        status: 'PLAYING',
        level: clampedLvl,
        score,
        lives: getConfig('startingLives'),
      });
      if (sdk) sdk.startGame();
    },
    [buildLevelRuntime, ensureLateAssetsLoaded, sdk, totalLevels],
  );

  const initGame = useCallback(() => {
    void ensureLateAssetsLoaded();
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      storyTimerRef.current = 0;
      setStoryStep(1);
    }
  }, [startRun, persistenceEnabled, ensureLateAssetsLoaded]);

  const finishStoryAndPlay = useCallback(() => {
    void ensureLateAssetsLoaded();
    setStoryStep(0);
    storyTimerRef.current = 0;
    startRun(1, 0);
  }, [startRun, ensureLateAssetsLoaded]);

  const skipActiveMemory = useCallback(() => {
    const w = worldRef.current;
    if (w && w.memoryTimer > 0) {
      w.memoryTimer = 0.001;
    }
  }, []);

  const reviveInPlace = useCallback(() => {
    const p = playerRef.current;
    const w = worldRef.current;
    if (!p || !w) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
      return;
    }
    p.hp = p.maxHp;
    const spec = GUN_SPECS[p.equippedGun];
    p.ammo[p.equippedGun] = Math.max(
      p.ammo[p.equippedGun],
      Math.ceil(spec.maxAmmo * 0.5),
    );
    p.deathTimer = 0;
    p.hurtTimer = 0;
    p.invulnTimer = 3.5;
    p.vy = -180;
    releaseAllToPool(w.projectiles, projectilePool);
    w.goPromptTimer = 1.5;
    if (w.bossState === 'ACTIVE') {
      setBossMusicActive(true);
    }
    setGameOverBossInfo(null);
    setGameState((prev) => ({...prev, status: 'PLAYING'}));
    if (sdk) sdk.startGame();
  }, [sdk, startRun]);

  const retryCurrentLevel = useCallback(() => {
    startRun(gameStateRef.current.level, levelStartScoreRef.current);
  }, [startRun]);

  const showToastMessage = useCallback((msg: string) => {
    setLayoutToast(msg);
    window.setTimeout(() => {
      setLayoutToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const grantRewardedSupplyDrop = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.5));
    for (const gId of p.unlockedGuns) {
      p.ammo[gId] = GUN_SPECS[gId].maxAmmo;
    }
    p.glintTimer = 1.2;
    gameAudio.playLevelUpStinger();
    setIsHowToPlayOpen(false);
    setIsLayoutEditorOpen(false);
    setIsGameMenuOpen(false);
    showToastMessage('Supply Drop: +50% HP & Full Ammo!');
    canvasRef.current?.focus({preventScroll: true});
  }, [showToastMessage]);

  const resetGame = useCallback(() => {
    runStatsRef.current = {maxCombo: 0, totalTimeSec: 0};
    startRun(1, 0);
  }, [startRun]);

  usePlaygroundGameLifecycle(gameState, sdk);

  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      startRun(1, 0);
    }
  }, [startRun]);

  const spawnParticles = (
    w: WorldRuntime,
    x: number,
    y: number,
    color: string,
    count: number,
    speed = 220,
    dirBiasX = 0,
  ) => {
    const tier = qualityTierRef.current;
    const cap = tier === 2 ? 90 : tier === 1 ? 56 : 32;
    trimOldestToPool(w.particles, cap, particlePool);
    const actualCount = tier === 2 ? count : Math.max(1, Math.ceil(count * (tier === 1 ? 0.7 : 0.45)));
    for (let i = 0; i < actualCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      pushParticle(
        w,
        x,
        y,
        Math.cos(a) * spd + dirBiasX,
        Math.sin(a) * spd - 60,
        3 + Math.random() * 4.5,
        color,
        1,
        0.35 + Math.random() * 0.25,
        0.6,
        480,
      );
    }
  };

  const addFloatingText = (
    w: WorldRuntime,
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1,
  ) => {
    pushFloatingText(w, x, y, -72, text, color, 0.85, scale);
  };

  const spawnDrop = (
    w: WorldRuntime,
    kind: PickupKind,
    cx: number,
    cy: number,
    id: string,
  ) => {
    const dims = getPickupDimensions(kind);
    w.pickups.push({
      id,
      kind,
      x: cx - dims.w / 2,
      y: cy - dims.h / 2,
      vy: -240,
      w: dims.w,
      h: dims.h,
      bobOffset: Math.random() * 2,
      collected: false,
    });
  };

  const tryEnemyEvade = (
    e: RuntimeEnemy,
    w: WorldRuntime,
    threatDirX: number,
    isMeleeThreat: boolean,
  ): boolean => {
    if (
      e.isDrone ||
      e.evadeCooldown > 0 ||
      e.hurtTimer > 0 ||
      e.aiState === 'DEATH' ||
      e.aiState === 'STUNNED' ||
      e.aiState === 'EVADE' ||
      e.aiState === 'ATTACK'
    ) {
      return false;
    }

    const dir = threatDirX >= 0 ? 1 : -1;
    const ecx = e.x + e.w / 2;

    if (e.kind === 'iron_rhino') {
      // Heavy Juggernaut raises riot armor shield against rapid gunfire rather than flipping
      if (isMeleeThreat || Math.random() > 0.55) return false;
      e.evadeCooldown = e.phase2 ? 2.6 : 3.4;
      e.guardTimer = 0.85;
      e.vx = -dir * 130;
      gameAudio.playShieldBlock();
      spawnParticles(w, ecx, e.y + e.h * 0.45, '#38bdf8', 8, 180);
      addFloatingText(w, ecx, e.y - 18, 'ARMOR BRACE!', '#38bdf8', 0.95);
      return true;
    }

    const evadeChance =
      e.kind === 'don_kaal'
        ? e.phase2
          ? 0.68
          : 0.55
        : e.isBoss
          ? e.phase2
            ? 0.58
            : 0.46
          : e.kind === 'roof_ninja'
            ? 0.45
            : e.kind === 'neon_gunner'
              ? 0.34
              : 0;

    if (evadeChance <= 0 || Math.random() > evadeChance) return false;

    e.aiState = 'EVADE';
    e.aimLaserActive = false;
    gameAudio.playRetroJump();

    if (e.kind === 'roof_ninja') {
      e.evadeTimer = 0.34;
      e.evadeCooldown = 2.6;
      e.vx = -dir * 340;
      e.vy = e.grounded ? -490 : -180;
      e.grounded = false;
      spawnParticles(w, ecx, e.y + e.h, '#cbd5e1', 7, 150);
      addFloatingText(w, ecx, e.y - 14, 'EVADE!', '#fda4af', 0.9);
    } else if (e.kind === 'neon_gunner') {
      e.evadeTimer = 0.28;
      e.evadeCooldown = 3.4;
      e.vx = -dir * 260;
      e.vy = e.grounded ? -260 : 0;
      e.grounded = false;
      spawnParticles(w, ecx, e.y + e.h, '#38bdf8', 6, 140);
    } else if (e.kind === 'kala_cheetah') {
      e.evadeTimer = 0.34;
      e.evadeCooldown = e.phase2 ? 1.7 : 2.4;
      const leapForward = Math.random() > 0.42 ? dir : -dir;
      e.vx = leapForward * 520;
      e.vy = e.grounded ? -450 : -150;
      e.grounded = false;
      spawnParticles(w, ecx, e.y + e.h * 0.5, '#f59e0b', 10, 190);
      addFloatingText(w, ecx, e.y - 18, 'SHADOW DASH!', '#fde047', 1.0);
    } else if (e.kind === 'viper_queen') {
      e.evadeTimer = 0.36;
      e.evadeCooldown = e.phase2 ? 1.8 : 2.5;
      e.vx = -dir * 360;
      e.vy = e.grounded ? -520 : -180;
      e.grounded = false;
      spawnParticles(w, ecx, e.y + e.h * 0.5, '#34d399', 10, 190);
      addFloatingText(w, ecx, e.y - 18, 'VIPER VAULT!', '#34d399', 1.0);
    } else if (e.kind === 'don_kaal') {
      e.evadeTimer = 0.28;
      e.evadeCooldown = e.phase2 ? 1.35 : 1.95;
      e.vx = dir * 640;
      e.vy = -120;
      e.grounded = false;
      spawnParticles(w, ecx, e.y + e.h * 0.5, '#ef4444', 14, 240);
      addFloatingText(w, ecx, e.y - 22, 'SHADOW STEP!', '#ef4444', 1.1);
    }
    return true;
  };

  const grantDodgeReward = (p: PlayerState, w: WorldRuntime) => {
    if (p.dodgeRewardedThisDash) return;
    p.dodgeRewardedThisDash = true;
    p.dodgeCounterTimer = getConfig('dodgeCounterWindow');
    gameAudio.playConfirmSelect();
    setGameState((prev) => ({...prev, score: prev.score + 50}));
    spawnParticles(w, p.x + p.w / 2, p.y + p.h / 2, '#fef08a', 10, 220);
    addFloatingText(w, p.x + p.w / 2, p.y - 24, 'DODGE! COUNTER READY', '#fde047', 1.15);
  };

  const hurtPlayer = (
    p: PlayerState,
    w: WorldRuntime,
    rawDmg: number,
    knockDir: number,
  ) => {
    if (p.deathTimer > 0) return;
    if (p.dashTimer > 0 || p.invulnTimer > 0.16) {
      grantDodgeReward(p, w);
      return;
    }
    if (p.invulnTimer > 0 || w.cutsceneActive) return;

    const assistScale = assistOnRef.current ? 0.8 : 1;
    const dmg = Math.max(4, Math.round(rawDmg * assistScale));
    p.hp = Math.max(0, p.hp - dmg);
    p.invulnTimer = 0.9;
    p.hitFlash = 0.24;
    p.hurtTimer = 0.26;
    p.vx = knockDir * 235;
    p.vy = -255;
    p.attackTimer = 0;
    p.slideTimer = 0;
    p.squashX = 1.16;
    p.squashY = 0.86;
    addTrauma(w, p.hp <= 0 ? 0.78 : 0.42);
    gameAudio.playGeneralDamage();
    spawnParticles(w, p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 12, 240, knockDir * 120);
    addFloatingText(w, p.x + p.w / 2, p.y - 10, `-${dmg}`, '#f87171', 1.15);

    if (p.hp <= 0) {
      p.deathTimer = 1.05;
      p.hurtTimer = 0;
      p.vy = -310;
      p.vx = knockDir * 180;
      w.hitstop = 0.09;
      addFloatingText(w, p.x + p.w / 2, p.y - 34, 'KNOCKOUT!', '#ef4444', 1.45);
    }
  };

  const damageEnemy = (
    e: RuntimeEnemy,
    p: PlayerState,
    w: WorldRuntime,
    dmg: number,
    isArmorBreak: boolean,
    knockX: number,
    knockY: number,
    isFromFront: boolean,
    isKnifeHit = false,
  ) => {
    if (e.aiState === 'DEATH') return;

    const isCounter = p.dodgeCounterTimer > 0;
    if (isCounter) {
      p.dodgeCounterTimer = 0;
      isArmorBreak = true;
    }

    const hasGuard =
      (e.kind === 'heavy_riot_enforcer' && e.shieldIntact) ||
      (e.kind === 'don_kaal' && e.guardTimer > 0);

    if (hasGuard && isFromFront && !isArmorBreak) {
      gameAudio.playShieldBlock();
      e.vx = knockX * 0.25;
      spawnParticles(w, e.x + e.w / 2, e.y + e.h / 2, '#38bdf8', 11, 210, -Math.sign(knockX || 1) * 90);
      addFloatingText(
        w,
        e.x + e.w / 2,
        e.y - 16,
        e.kind === 'don_kaal' ? 'GUARDED! FLANK / HEAVY' : 'SHIELDED! FLANK / HEAVY',
        '#fb923c',
        0.92,
      );
      return;
    }

    if (hasGuard && isArmorBreak) {
      if (e.kind === 'heavy_riot_enforcer') e.shieldIntact = false;
      if (e.kind === 'don_kaal') {
        e.guardTimer = 0;
        e.aiState = 'STUNNED';
        e.aiTimer = 1.0;
      }
      gameAudio.playChiptuneExplosion();
      addFloatingText(w, e.x + e.w / 2, e.y - 24, 'GUARD BROKEN!', '#facc15', 1.2);
      spawnParticles(w, e.x + e.w / 2, e.y + e.h / 2, '#f97316', 18, 300);
    }

    const stunBonus = e.aiState === 'STUNNED' ? 1.35 : 1;
    const counterBonus = isCounter ? 1.6 : 1;
    const isKnifeCrit = isKnifeHit && Math.random() < 0.35;
    const critBonus = isKnifeCrit ? 1.75 : 1;
    const finalDmg = Math.round(dmg * stunBonus * counterBonus * critBonus);

    e.hp = Math.max(0, e.hp - finalDmg);
    e.hitFlash = 0.16;
    if (isKnifeHit) {
      e.bleedTimer = 2.6;
      e.bleedTickTimer = 0.65;
    }

    w.comboCount += 1;
    w.comboDecay = 3.0;
    if (w.comboCount > w.maxCombo) {
      w.maxCombo = w.comboCount;
      runStatsRef.current.maxCombo = w.maxCombo;
    }

    if (w.hitstop <= 0) {
      w.hitstop = isArmorBreak || isCounter || isKnifeCrit ? 0.045 : 0.022;
    }
    addTrauma(w, isArmorBreak || isCounter ? 0.38 : 0.18);

    if (!e.isBoss || e.aiState === 'STUNNED' || isKnifeHit) {
      if (!e.isBoss || e.aiState === 'STUNNED') {
        e.vx = knockX;
        e.vy = knockY;
      }
      if (!e.isBoss && !e.isDrone) {
        e.hurtTimer = isKnifeHit ? 0.28 : 0.24;
        e.aiState = 'HURT';
        e.aimLaserActive = false;
      }
    }

    const hitDir = Math.sign(knockX || (p.facingRight ? 1 : -1));
    spawnParticles(
      w,
      e.x + e.w / 2,
      e.y + e.h / 2,
      isCounter ? '#fde047' : isKnifeCrit ? '#fb7185' : isArmorBreak ? '#fbbf24' : '#ffffff',
      isCounter || isArmorBreak || isKnifeCrit ? 14 : 8,
      250,
      hitDir * 110,
    );
    addFloatingText(
      w,
      e.x + e.w / 2,
      e.y - 8,
      isCounter
        ? `COUNTER ${finalDmg}!`
        : isKnifeCrit
          ? `CRIT ${finalDmg}!`
          : `${finalDmg}`,
      isCounter || isArmorBreak
        ? '#fde047'
        : isKnifeCrit
          ? '#fb7185'
          : '#ffffff',
      isCounter ? 1.3 : isKnifeCrit ? 1.22 : isArmorBreak ? 1.18 : 1,
    );

    if (e.isBoss && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
      e.phase2 = true;
      e.guardTimer = 0;
      gameAudio.playBossRoar();
      addTrauma(w, 0.55);
      const midX = w.arenaLockMinX !== null && w.arenaLockMaxX !== null
        ? (w.arenaLockMinX + w.arenaLockMaxX) / 2
        : e.x;
      // Guided stamina recovery only when low HP during Boss Phase II — no free ammo pinata!
      if (p.hp < p.maxHp * 0.55) {
        spawnDrop(w, 'chai', midX + 32, 420, `p2_chai_${e.id}`);
      }
      addFloatingText(
        w,
        e.x + e.w / 2,
        e.y - 36,
        e.kind === 'don_kaal' ? 'PHASE II: EMPEROR WRATH!' : 'ENRAGED PHASE II!',
        '#ef4444',
        1.35,
      );
      spawnParticles(w, e.x + e.w / 2, e.y + e.h / 2, '#ef4444', 24, 340);
    }

    if (e.hp <= 0) {
      e.aiState = 'DEATH';
      e.aimLaserActive = false;
      e.deathTimer = e.isBoss ? 1.55 : e.isDrone ? 0.25 : 0.65;
      e.vx = hitDir * 220;
      e.vy = -210;
      addTrauma(w, e.isBoss ? 0.85 : 0.3);
      gameAudio.playChiptuneExplosion();
      spawnParticles(w, e.x + e.w / 2, e.y + e.h / 2, '#f59e0b', e.isBoss ? 34 : 16, 320);

      const pts = e.isBoss
        ? getConfig('scorePerBoss')
        : e.isDrone
          ? 75
          : getConfig('scorePerHenchman');
      setGameState((prev) => ({...prev, score: prev.score + pts}));

      // Sub-NPCs NEVER drop free ammo — occasional chai heal ONLY when Sheru needs recovery!
      if (!e.isBoss && !e.isDrone && p.hp < p.maxHp * 0.72 && Math.random() < 0.26) {
        spawnDrop(w, 'chai', e.x + e.w / 2, e.y + 20, `edrop_${e.id}_${w.time}`);
      }

      if (e.isBoss) {
        w.bossState = 'DEFEATED';
        w.arenaLockMinX = null;
        w.arenaLockMaxX = null;
        setBossMusicActive(false);
        p.glintTimer = 1.4;
        gameAudio.playLevelUpStinger();
        void ensureLateAssetsLoaded();
        unlockNextZoneOnBossClear(w.levelDef.id, gameStateRef.current.score);

        if (w.levelDef.id === totalLevels) {
          w.enemies.forEach((other) => {
            if (other.id !== e.id && !other.isBoss) other.aiState = 'DEATH';
          });
          releaseAllToPool(w.projectiles, projectilePool);
          w.cutsceneActive = true;
          w.cutsceneTimer = 0;
          w.raniPos.cageBroken = true;
          spawnParticles(w, w.raniPos.x + 28, w.raniPos.y + 40, '#fde047', 40, 360);
        } else {
          // Every Boss defeat triggers its own unique hand-drawn Sheru & Rani memory cutscene before the next zone!
          w.enemies.forEach((other) => {
            if (other.id !== e.id) other.aiState = 'DEATH';
          });
          releaseAllToPool(w.projectiles, projectilePool);
          const memDur = getMemoryProfile(w.levelDef.id).durationSec;
          w.memoryTotal = memDur;
          w.memoryTimer = memDur;
          w.memoryZoneId = w.levelDef.id;
        }
      }
    }
  };

  const hasFloorAhead = (w: WorldRuntime, checkX: number, footY: number): boolean => {
    for (const plat of w.platforms) {
      if (plat.isWall) continue;
      if (checkX >= plat.x + 6 && checkX <= plat.x + plat.width - 6 && Math.abs(plat.y - footY) <= 22) {
        return true;
      }
    }
    return false;
  };

  // --- PLATFORM-TRACING CHASE HELPER FOR BOSSES & FIGHTERS ---
  const pursueTargetOnPlatforms = (
    e: RuntimeEnemy,
    p: PlayerState,
    w: WorldRuntime,
    chaseSpeed: number,
    canJumpPlatforms: boolean,
  ) => {
    const ecx = e.x + e.w / 2;
    const eBottom = e.y + e.h;
    const pcx = p.x + p.w / 2;
    const pBottom = p.y + p.h;
    const dxToP = pcx - ecx;
    const dyFeet = pBottom - eBottom;

    if (dyFeet > 52 && e.standingOnOneWay && e.dropThroughTimer <= 0) {
      e.dropThroughTimer = 0.34;
      e.grounded = false;
      e.vy = Math.max(e.vy, 90);
    }

    if (canJumpPlatforms && dyFeet < -44 && e.grounded && e.jumpCooldown <= 0) {
      let bestPlat: RuntimePlatform | null = null;
      let bestScore = Infinity;
      for (const plat of w.platforms) {
        if (plat.isWall) continue;
        const heightGain = eBottom - plat.y;
        if (heightGain < 24 || heightGain > 225) continue;
        const nearestX = clamp(ecx, plat.x + 20, plat.x + plat.width - 20);
        const distX = Math.abs(nearestX - ecx);
        const playerDistToPlat = Math.abs(pcx - clamp(pcx, plat.x, plat.x + plat.width));
        const score = distX + playerDistToPlat * 0.8;
        if (distX < 340 && score < bestScore) {
          bestScore = score;
          bestPlat = plat;
        }
      }

      if (bestPlat) {
        const platTargetX = clamp(pcx, bestPlat.x + 26, bestPlat.x + bestPlat.width - 26);
        const distToEdge = platTargetX - ecx;
        if (Math.abs(distToEdge) < 145) {
          e.vy = -760;
          e.grounded = false;
          e.jumpCooldown = 0.65;
          e.vx = clamp(distToEdge * 2.2, -chaseSpeed * 1.25, chaseSpeed * 1.25);
          return;
        } else {
          const dir = Math.sign(distToEdge);
          if (!e.grounded || hasFloorAhead(w, ecx + dir * 24, eBottom)) {
            e.vx = dir * chaseSpeed;
            e.facingRight = e.vx > 0;
          } else {
            e.vx = 0;
          }
          return;
        }
      } else if (Math.abs(dxToP) < 180) {
        e.vy = -720;
        e.grounded = false;
        e.jumpCooldown = 0.7;
        e.vx = Math.sign(dxToP || 1) * chaseSpeed * 1.15;
        return;
      }
    }

    if (Math.abs(dxToP) > 26) {
      const dir = Math.sign(dxToP);
      if (e.grounded && !hasFloorAhead(w, ecx + dir * 24, eBottom)) {
        if (canJumpPlatforms && e.jumpCooldown <= 0 && Math.abs(dxToP) < 260) {
          e.vy = -710;
          e.grounded = false;
          e.jumpCooldown = 0.75;
          e.vx = dir * chaseSpeed * 1.15;
        } else {
          e.vx = 0;
        }
      } else {
        e.vx = dir * chaseSpeed;
      }
    } else {
      e.vx = 0;
    }
  };

  // --- MAIN FIXED-STEP UPDATE ---
  const update = (dt: number) => {
    const w = worldRef.current;
    const p = playerRef.current;

    if (storyStepRef.current > 0) {
      if (w) w.time += dt;
      storyTimerRef.current += dt;
      const st = storyTimerRef.current;
      const beatIndex: 1 | 2 | 3 = st < 3.6 ? 1 : st < 7.4 ? 2 : 3;
      const beatProg =
        beatIndex === 1
          ? clamp(st / 3.6, 0, 1)
          : beatIndex === 2
            ? clamp((st - 3.6) / 3.8, 0, 1)
            : clamp((st - 7.4) / 3.4, 0, 1);
      playCutsceneCueOnce(`story_${beatIndex}`, getStorySceneCue(beatIndex), beatIndex > 1);
      if (beatIndex === 2 && beatProg >= 0.48) {
        triggerCutsceneBeatSfxOnce('story_2_clash', () => {
          gameAudio.playSwordClash();
          gameAudio.playBossRoar();
        });
      } else if (beatIndex === 3 && beatProg >= 0.36) {
        triggerCutsceneBeatSfxOnce('story_3_slash', () => gameAudio.playSwordClash());
      }
      // 3 action-packed hand-drawn scenes (10.8s total): Bazaar Twirl -> Helipad Ambush -> Moonlit Sabre Oath
      if (st >= 10.8) {
        finishStoryAndPlay();
      }
      return;
    }

    if (gameStateRef.current.status === 'START') {
      if (w && p) {
        w.time += dt;
        p.anim = sheruSpriteRef.current!.getNextState(
          {...p.anim, currentAction: 'IDLE'},
          dt,
        );
        w.raniPos.anim = raniSpriteRef.current!.getNextState(
          {...w.raniPos.anim, currentAction: 'IDLE'},
          dt,
        );
      }
      return;
    }

    if (
      gameStateRef.current.status !== 'PLAYING' ||
      isGameMenuOpenRef.current ||
      isHowToPlayOpenRef.current ||
      isLayoutEditorOpenRef.current ||
      transitionAdInFlightRef.current ||
      isMenuAdLockedRef.current ||
      bridgeStateRef.current.platformPaused ||
      bridgeStateRef.current.adShowing
    ) {
      return;
    }

    if (!p || !w) return;

    w.shakeClock += dt;
    if (w.trauma > 0) {
      w.trauma = Math.max(0, w.trauma - 1.5 * dt);
    }

    if (w.hitstop > 0) {
      w.hitstop = Math.max(0, w.hitstop - dt);
      return;
    }

    w.time += dt;
    if (w.shakeTime > 0) w.shakeTime = Math.max(0, w.shakeTime - dt);
    if (stageBannerTimerRef.current > 0) {
      stageBannerTimerRef.current = Math.max(0, stageBannerTimerRef.current - dt);
    }
    if (w.goPromptTimer > 0) w.goPromptTimer = Math.max(0, w.goPromptTimer - dt);
    if (w.whipVisual) {
      w.whipVisual.ttl -= dt;
      if (w.whipVisual.ttl <= 0) w.whipVisual = null;
    }

    // --- CUTSCENE: RESCUE RANI IN LEVEL 4 ---
    if (w.cutsceneActive) {
      w.cutsceneTimer += dt;
      // Let defeated Don Kaal complete his collapse animation cleanly
      for (const e of w.enemies) {
        if (e.aiState === 'DEATH') {
          e.deathTimer = Math.max(0, e.deathTimer - dt);
          e.vy += getConfig('gravityFalling') * dt;
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.vx *= 0.92;
          for (const plat of w.platforms) {
            if (!plat.oneWay && e.vy >= 0 && aabbOverlap(e.x, e.y, e.w, e.h, plat.x, plat.y, plat.width, plat.height)) {
              e.y = plat.y - e.h;
              e.vy = 0;
              e.vx = 0;
            }
          }
          const spr = enemySpritesRef.current[e.kind];
          if (spr && ENEMY_SPRITE_CONFIGS[e.kind]?.DEATH) {
            e.anim = spr.getNextState({...e.anim, currentAction: 'DEATH'}, dt);
          }
        }
      }

      const meetX = w.raniPos.x - 95;
      if (Math.abs(p.x - meetX) > 10) {
        p.facingRight = p.x < meetX;
        p.vx = (p.x < meetX ? 1 : -1) * 260;
        p.x += p.vx * dt;
        p.anim = sheruSpriteRef.current!.getNextState(
          {...p.anim, currentAction: 'RUN'},
          dt,
        );
      } else {
        p.vx = 0;
        p.facingRight = true;
        p.anim = sheruSpriteRef.current!.getNextState(
          {...p.anim, currentAction: w.cutsceneTimer < 0.95 ? 'SWORD_ATTACK' : 'IDLE'},
          dt,
        );
      }

      const raniTargetX = meetX + 75;
      if (w.raniPos.x > raniTargetX + 8) {
        w.raniPos.facingRight = false;
        w.raniPos.x -= 175 * dt;
        w.raniPos.anim = raniSpriteRef.current!.getNextState(
          {...w.raniPos.anim, currentAction: 'WALK'},
          dt,
        );
      } else {
        w.raniPos.facingRight = false;
        w.raniPos.anim = raniSpriteRef.current!.getNextState(
          {...w.raniPos.anim, currentAction: 'JUMP'},
          dt,
        );
      }
      if (Math.random() < 0.25) {
        spawnParticles(w, w.raniPos.x + 10, w.raniPos.y - 10, '#f472b6', 2, 120);
      }

      compactPoolInPlace(
        w.particles,
        (pt) => {
          pt.ttl -= dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.gravity) pt.vy += pt.gravity * dt;
          pt.alpha = clamp(pt.ttl / pt.maxTtl, 0, 1);
          return pt.ttl > 0;
        },
        particlePool,
      );

      // Silent wordless Finale Rescue Cinema (1.35s collapse -> blackout -> 4.8s action-dance sunrise finale)
      if (w.cutsceneTimer >= 1.35) {
        playCutsceneCueOnce(`finale_z${w.levelDef.id}`, 'rescue', true);
      }
      if (w.cutsceneTimer >= 2.88) {
        triggerCutsceneBeatSfxOnce('finale_victory_swirl', () => gameAudio.playLevelUpStinger());
      }
      if (
        lastHudRef.current.cutsceneCaption !== null ||
        lastHudRef.current.bossName !== null ||
        lastHudRef.current.stageBanner !== null ||
        lastHudRef.current.memoryActive
      ) {
        publishHud({
          ...lastHudRef.current,
          cutsceneCaption: null,
          bossName: null,
          stageBanner: null,
          memoryActive: false,
        });
      }

      if (w.cutsceneTimer >= 6.15) {
        runStatsRef.current.totalTimeSec = w.runTimeSec;
        publishHud(
          {
            ...lastHudRef.current,
            runTimeSec: w.runTimeSec,
            cutsceneCaption: null,
            bossName: null,
            stageBanner: null,
            memoryActive: false,
          },
          true,
        );
        setGameState((prev) => ({...prev, status: 'VICTORY'}));
      }
      return;
    }

    // --- WORDLESS SHERU & RANI MEMORY FLASHBACK CUTSCENE (After Any Zone Boss Defeat) ---
    if (w.memoryTimer > 0) {
      w.memoryTimer = Math.max(0, w.memoryTimer - dt);
      const memProgress = clamp(1 - w.memoryTimer / Math.max(0.1, w.memoryTotal), 0, 1);
      playCutsceneCueOnce(
        `mem_z${w.memoryZoneId}_${Math.round(w.memoryTotal * 10)}_${w.runTimeSec.toFixed(0)}`,
        getMemorySceneCue(w.memoryZoneId),
        true,
      );
      if (w.memoryZoneId === 6 && memProgress >= 0.56) {
        triggerCutsceneBeatSfxOnce(`mem6_clash_${Math.round(w.runTimeSec)}`, () =>
          gameAudio.playSwordClash(),
        );
      } else if (w.memoryZoneId === 7 && memProgress >= 0.48) {
        triggerCutsceneBeatSfxOnce(`mem7_slash_${Math.round(w.runTimeSec)}`, () =>
          gameAudio.playSwordClash(),
        );
      }
      const choreo = getMemoryChoreography(w.memoryZoneId, memProgress);
      p.anim = sheruSpriteRef.current!.getNextState(
        {...p.anim, currentAction: choreo.sheruAction},
        dt * choreo.sheruRate,
      );
      w.raniPos.anim = raniSpriteRef.current!.getNextState(
        {...w.raniPos.anim, currentAction: choreo.raniAction},
        dt * choreo.raniRate,
      );
      const memActive = w.memoryTimer > 0;
      if (
        lastHudRef.current.cutsceneCaption !== null ||
        lastHudRef.current.bossName !== null ||
        lastHudRef.current.stageBanner !== null ||
        lastHudRef.current.memoryActive !== memActive
      ) {
        publishHud({
          ...lastHudRef.current,
          cutsceneCaption: null,
          bossName: null,
          stageBanner: null,
          memoryActive: memActive,
        });
      }

      if (w.memoryTimer <= 0 && !transitionAdInFlightRef.current) {
        const nextLvl = w.levelDef.id + 1;
        if (nextLvl <= totalLevels) {
          const carried = {
            hpRatio: p.hp / p.maxHp,
            maxHp: p.maxHp,
            swordTier: p.swordTier,
            hasKnife: p.hasKnife,
            activeMelee: p.activeMelee,
            unlockedGuns: p.unlockedGuns,
            equippedGun: p.equippedGun,
            ammo: p.ammo,
          };
          transitionAdInFlightRef.current = true;
          void playgamaBridge
            .showInterstitial('between_runs', 'Preparing Ad for Next Zone...')
            .finally(() => {
              transitionAdInFlightRef.current = false;
              adResumeGuardUntilRef.current = performance.now() + 750;
              lastCancelRef.current = true;
              buildLevelRuntime(nextLvl, carried);
              setGameState((prev) => ({...prev, level: nextLvl}));
              canvasRef.current?.focus({preventScroll: true});
            });
        }
      }
      return;
    }

    // --- PLAYER KNOCKDOWN / DEATH BEAT BEFORE GAME OVER ---
    if (p.deathTimer > 0) {
      p.deathTimer -= dt;
      p.vy = Math.min(980, p.vy + getConfig('gravityFalling') * dt);
      p.x = clamp(p.x + p.vx * dt, w.arenaLockMinX ?? 0, (w.arenaLockMaxX ?? w.levelDef.worldWidth) - p.w);
      p.vx *= 0.92;
      p.y += p.vy * dt;
      for (const plat of w.platforms) {
        if (!plat.isWall && p.vy >= 0 && aabbOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.width, plat.height)) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.vx *= 0.78;
        }
      }
      p.anim = sheruSpriteRef.current!.getNextState(
        {...p.anim, currentAction: 'DEATH'},
        dt,
      );
      compactPoolInPlace(
        w.particles,
        (pt) => {
          pt.ttl -= dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.gravity) pt.vy += pt.gravity * dt;
          pt.alpha = clamp(pt.ttl / pt.maxTtl, 0, 1);
          return pt.ttl > 0;
        },
        particlePool,
      );
      if (p.deathTimer <= 0) {
        const activeBoss = w.bossState === 'ACTIVE' ? w.levelDef.boss : null;
        setGameOverBossInfo(
          activeBoss ? {name: activeBoss.bossName, title: activeBoss.bossTitle} : null,
        );
        setGameState((prev) => ({...prev, status: 'GAME_OVER'}));
      }
      return;
    }

    lastCutsceneAudioCueRef.current = '';
    lastCutsceneActionSfxRef.current = '';
    w.runTimeSec += dt;
    runStatsRef.current.totalTimeSec = w.runTimeSec;

    if (w.stageClearTimer > 0) {
      w.stageClearTimer -= dt;
      if (w.stageClearTimer <= 0) {
        unlockNextZoneOnBossClear(w.levelDef.id, gameStateRef.current.score);
        const nextLvl = w.levelDef.id + 1;
        if (nextLvl <= totalLevels) {
          buildLevelRuntime(nextLvl, {
            hpRatio: p.hp / p.maxHp,
            maxHp: p.maxHp,
            swordTier: p.swordTier,
            hasKnife: p.hasKnife,
            activeMelee: p.activeMelee,
            unlockedGuns: p.unlockedGuns,
            equippedGun: p.equippedGun,
            ammo: p.ammo,
          });
          setGameState((prev) => ({...prev, level: nextLvl}));
          return;
        }
      }
    }

    for (const plat of w.platforms) {
      const prevPx = plat.x;
      const prevPy = plat.y;
      if (plat.moveX) {
        plat.x = plat.baseX + Math.sin(w.time * (plat.speed ?? 1.5)) * plat.moveX;
      }
      if (plat.moveY) {
        plat.y = plat.baseY + Math.sin(w.time * (plat.speed ?? 1.5)) * plat.moveY;
      }
      plat.dx = plat.x - prevPx;
      plat.dy = plat.y - prevPy;
    }

    if (w.comboCount > 0) {
      w.comboDecay -= dt;
      if (w.comboDecay <= 0) w.comboCount = 0;
    }

    // --- READ INPUTS (Keyboard + Analog Touch + Gamepad) ---
    const input = inputRef.current;
    const t = touchRef.current;
    const usingTouch = t.usingTouch;

    let padX = 0;
    let padY = 0;
    let padJump = false;
    let padSword = false;
    let padGun = false;
    let padDodge = false;
    let padCyclePrev = false;
    let padCycleNext = false;
    let padToggleMelee = false;
    let padPause = false;
    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        const rawX = pad.axes[0] ?? 0;
        const rawY = pad.axes[1] ?? 0;
        const rLen = Math.hypot(rawX, rawY);
        if (rLen > 0.2) {
          const scaled = Math.min(1, (rLen - 0.2) / 0.8);
          padX = (rawX / rLen) * scaled;
          padY = (rawY / rLen) * scaled;
        }
        if (pad.buttons[14]?.pressed) padX = -1;
        if (pad.buttons[15]?.pressed) padX = 1;
        if (pad.buttons[12]?.pressed) padY = -1;
        if (pad.buttons[13]?.pressed) padY = 1;
        padJump = Boolean(pad.buttons[0]?.pressed);
        padSword = Boolean(pad.buttons[2]?.pressed);
        padGun = Boolean(pad.buttons[1]?.pressed || (pad.buttons[7]?.value ?? 0) > 0.35);
        padDodge = Boolean(pad.buttons[3]?.pressed || pad.buttons[5]?.pressed);
        padCyclePrev = Boolean(pad.buttons[4]?.pressed);
        padCycleNext = Boolean(pad.buttons[6]?.pressed);
        padToggleMelee = Boolean(pad.buttons[8]?.pressed);
        padPause = Boolean(pad.buttons[9]?.pressed);
        break;
      }
    }
    if (padPause && !prevBtnsRef.current.padPause) {
      setIsGameMenuOpen((open) => !open);
    }

    const keyX = (input.actions.right ? 1 : 0) - (input.actions.left ? 1 : 0);
    const keyY = (input.actions.down ? 1 : 0) - (input.actions.up ? 1 : 0);
    const shapedTouchX = t.stickActive
      ? shapeAxis(t.stickX, getConfig('touchDeadZone'), getConfig('touchSteerExpo'))
      : 0;
    const shapedTouchY = t.stickActive
      ? shapeAxis(t.stickY, getConfig('touchDeadZone'), getConfig('touchSteerExpo'))
      : 0;

    const moveX = Math.abs(shapedTouchX) > 0.01 ? shapedTouchX : Math.abs(padX) > 0.01 ? padX : keyX;
    const moveY = Math.abs(shapedTouchY) > 0.01 ? shapedTouchY : Math.abs(padY) > 0.01 ? padY : keyY;

    const uiCtrl = uiControlsRef.current;
    const jumpHeld = Boolean(extraKeysRef.current.jump || t.held.jump || padJump);
    const swordHeld = Boolean(extraKeysRef.current.sword || padSword);
    const gunHeld = Boolean(extraKeysRef.current.gun || t.held.gun || uiCtrl.gunHeld || padGun);
    const dodgeHeld = Boolean(extraKeysRef.current.dodge || padDodge);
    const cyclePrevHeld = Boolean(extraKeysRef.current.cyclePrev || padCyclePrev);
    const cycleNextHeld = Boolean(extraKeysRef.current.cycleNext || padCycleNext);
    const toggleMeleeHeld = Boolean(extraKeysRef.current.toggleMelee || padToggleMelee);
    const dropKnifeHeld = Boolean(extraKeysRef.current.dropKnife);

    const jumpJustPressed = jumpHeld && !prevBtnsRef.current.jump;
    const jumpJustReleased = !jumpHeld && prevBtnsRef.current.jump;

    const touchSwordTap = (t.taps.sword ?? 0) > prevBtnsRef.current.touchSwordCount;
    const touchKnifeTap = (t.taps.knife ?? 0) > prevBtnsRef.current.touchKnifeCount;
    const touchGunTap = (t.taps.gun ?? 0) > prevBtnsRef.current.touchGunCount;
    const touchDodgeTap = (t.taps.dodge ?? 0) > prevBtnsRef.current.touchDodgeCount;

    const uiSwordTap = uiCtrl.swordTap > prevBtnsRef.current.uiSwordCount;
    const uiKnifeTap = uiCtrl.knifeTap > prevBtnsRef.current.uiKnifeCount;
    const uiGunTap = uiCtrl.gunTap > prevBtnsRef.current.uiGunCount;
    const uiDodgeTap = uiCtrl.dodgeTap > prevBtnsRef.current.uiDodgeCount;

    const dedicatedSwordPressed = touchSwordTap || uiSwordTap;
    const dedicatedKnifePressed = touchKnifeTap || uiKnifeTap;

    const swordPressed =
      (swordHeld && !prevBtnsRef.current.sword) ||
      dedicatedSwordPressed ||
      (dedicatedKnifePressed && p.hasKnife);
    const gunPressed =
      (gunHeld && !prevBtnsRef.current.gun) ||
      touchGunTap ||
      uiGunTap ||
      (p.equippedGun === 'syndicate_smg' && gunHeld && p.gunCooldown <= 0);
    const dodgePressed = (dodgeHeld && !prevBtnsRef.current.dodge) || touchDodgeTap || uiDodgeTap;
    const cyclePrevPressed = cyclePrevHeld && !prevBtnsRef.current.cyclePrev;
    const cycleNextPressed = cycleNextHeld && !prevBtnsRef.current.cycleNext;
    const toggleMeleePressed = toggleMeleeHeld && !prevBtnsRef.current.toggleMelee;
    const dropKnifePressed = dropKnifeHeld && !prevBtnsRef.current.dropKnife;

    prevBtnsRef.current = {
      jump: jumpHeld,
      sword: swordHeld,
      gun: gunHeld,
      dodge: dodgeHeld,
      cyclePrev: cyclePrevHeld,
      cycleNext: cycleNextHeld,
      toggleMelee: toggleMeleeHeld,
      dropKnife: dropKnifeHeld,
      padPause,
      touchSwordCount: t.taps.sword ?? 0,
      touchKnifeCount: t.taps.knife ?? 0,
      touchGunCount: t.taps.gun ?? 0,
      touchDodgeCount: t.taps.dodge ?? 0,
      uiSwordCount: uiCtrl.swordTap,
      uiKnifeCount: uiCtrl.knifeTap,
      uiGunCount: uiCtrl.gunTap,
      uiDodgeCount: uiCtrl.dodgeTap,
    };

    if (cyclePrevPressed) cycleEquippedGun(-1);
    if (cycleNextPressed) cycleEquippedGun(1);
    if (toggleMeleePressed) selectMeleeMode();
    if (dropKnifePressed) dropEquippedKnife();
    if (dedicatedSwordPressed) {
      p.activeMelee = 'sword';
    } else if (dedicatedKnifePressed) {
      if (p.hasKnife) {
        p.activeMelee = 'knife';
      } else if (w.time >= guidedHintCooldownRef.current) {
        guidedHintCooldownRef.current = w.time + 2.2;
        addFloatingText(w, p.x + p.w / 2, p.y - 16, 'PICK UP COMBAT KNIFE FIRST!', '#fb7185', 1);
      }
    }

    // Game-time action buffering (prevents dropped melee/dodge presses near recovery end)
    if (swordPressed) p.meleeBufferTimer = 0.14;
    else if (p.meleeBufferTimer > 0) p.meleeBufferTimer = Math.max(0, p.meleeBufferTimer - dt);

    if (dodgePressed) p.dodgeBufferTimer = 0.14;
    else if (p.dodgeBufferTimer > 0) p.dodgeBufferTimer = Math.max(0, p.dodgeBufferTimer - dt);

    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.dodgeCounterTimer > 0) p.dodgeCounterTimer = Math.max(0, p.dodgeCounterTimer - dt);
    if (p.comboWindow > 0) p.comboWindow = Math.max(0, p.comboWindow - dt);
    if (p.glintTimer > 0) p.glintTimer = Math.max(0, p.glintTimer - dt);
    if (p.gunCooldown > 0) p.gunCooldown = Math.max(0, p.gunCooldown - dt);
    if (p.gunPoseTimer > 0) p.gunPoseTimer = Math.max(0, p.gunPoseTimer - dt);
    if (p.muzzleFlashTimer > 0) p.muzzleFlashTimer = Math.max(0, p.muzzleFlashTimer - dt);
    if (p.wallCoyoteTimer > 0) p.wallCoyoteTimer = Math.max(0, p.wallCoyoteTimer - dt);
    if (p.wallJumpLockTimer > 0) p.wallJumpLockTimer = Math.max(0, p.wallJumpLockTimer - dt);

    p.squashX = approach(p.squashX, 1, 14, dt);
    p.squashY = approach(p.squashY, 1, 14, dt);

    if (p.dashTimer > 0 && !p.dodgeRewardedThisDash) {
      const nearAttack = w.enemies.some(
        (e) =>
          e.aiState === 'ATTACK' &&
          Math.hypot(e.x + e.w / 2 - pcx, e.y + e.h / 2 - pcy) < 92,
      );
      const nearProj = w.projectiles.some(
        (pr) => !pr.fromPlayer && Math.hypot(pr.x - pcx, pr.y - pcy) < 64,
      );
      if (nearAttack || nearProj) {
        grantDodgeReward(p, w);
      }
    }

    const targetAim = moveY < -0.35 ? -0.58 : moveY > 0.35 && !p.grounded ? 0.44 : 0;
    p.aimAngle = approach(p.aimAngle, targetAim, 18, dt);

    // --- DODGE ROLL / TACTICAL DASH ---
    if (p.dodgeBufferTimer > 0 && p.dashCooldown <= 0 && p.hurtTimer <= 0) {
      p.dodgeBufferTimer = 0;
      p.dashTimer = getConfig('dashDuration');
      p.dashCooldown = getConfig('dashCooldown');
      p.invulnTimer = Math.max(p.invulnTimer, getConfig('dodgeIframes'));
      p.dodgeRewardedThisDash = false;
      p.attackTimer = 0;
      p.slideTimer = 0;
      const dir = Math.abs(moveX) > 0.2 ? Math.sign(moveX) : p.facingRight ? 1 : -1;
      p.facingRight = dir > 0;
      p.vx = dir * getConfig('dashSpeed');
      p.vy = 0;
      p.squashX = 1.18;
      p.squashY = 0.82;
      gameAudio.playRetroJump();
      spawnParticles(w, pcx, p.y + p.h, '#e2e8f0', 8, 170);
    }

    // --- GUN FIRE (X / K / GUN BUTTON — WORKS IN IDLE, WALK, RUN, JUMP, CROUCH & WALL-CLING) ---
    if (gunPressed && p.hurtTimer <= 0 && p.gunCooldown <= 0 && p.dashTimer <= 0) {
      p.attackTimer = 0;
      p.slideTimer = 0;
      p.gunPoseTimer = 0.52;
      if (p.ammo[p.equippedGun] <= 0) {
        const fallback = p.unlockedGuns.find((gid) => p.ammo[gid] > 0);
        if (fallback) {
          p.equippedGun = fallback;
          addFloatingText(w, pcx, p.y - 16, `SWITCHED: ${GUN_SPECS[fallback].shortName}`, '#fbbf24', 1);
        } else {
          p.gunCooldown = 0.65;
          gameAudio.playCrispClick();
          if (w.time >= guidedHintCooldownRef.current) {
            guidedHintCooldownRef.current = w.time + 2.4;
            addFloatingText(w, pcx, p.y - 18, 'NO AMMO! USE SABRE (Z/J)', '#fb923c', 1.05);
          }
        }
      }

      if (p.ammo[p.equippedGun] > 0) {
        const spec = GUN_SPECS[p.equippedGun];
        p.ammo[p.equippedGun] -= 1;
        p.gunCooldown = spec.fireCooldown;
        p.muzzleFlashTimer = 0.09;
        p.gunPoseTimer = p.equippedGun === 'heavy_shotgun' ? 0.6 : 0.52;
        if (p.wallSlideDir !== 0 && !p.grounded) {
          p.facingRight = p.wallSlideDir === -1;
        } else if (Math.abs(moveX) > 0.2) {
          p.facingRight = moveX > 0;
        }

        const dirSign = p.facingRight ? 1 : -1;
        const {action: shootAct, stance: shootStance} = resolveSheruShootAction(p);
        const shootCfg = sheruSpriteRef.current!.getConfigForAction(shootAct);
        // Frame 0 of SMG/Shotgun/Rifle aims cleanly straight along horizon; frame 1 pistol shows muzzle flash align
        const blastFrame =
          p.equippedGun === 'gold_pistol' && shootStance === 'STAND'
            ? 1
            : shootStance === 'STAND'
              ? 0
              : (shootCfg?.startFrame ?? 0);
        p.anim = {
          currentAction: shootAct,
          currentFrame: blastFrame,
          timer: 0,
        };
        const {muzzleX, muzzleY, ejectX, ejectY} = getSheruGunWorldAnchors(
          p.x,
          p.y,
          p.w,
          p.h,
          p.drawSize,
          p.facingRight,
          shootStance,
          p.equippedGun,
          p.aimAngle,
        );
        const baseAngle = p.facingRight ? p.aimAngle : Math.PI - p.aimAngle;

        for (let b = 0; b < spec.pellets; b++) {
          const pelletOffset =
            spec.pellets > 1
              ? (b / (spec.pellets - 1) - 0.5) * spec.spread
              : (Math.random() - 0.5) * spec.spread;
          const a = baseAngle + pelletOffset;
          // Push bullet origin +12px cleanly clear ahead of the gun barrel nozzle
          const bx = muzzleX + Math.cos(a) * 12;
          const by = muzzleY + Math.sin(a) * 12;
          pushProjectile(w, {
            idPrefix: 'p_bul',
            fromPlayer: true,
            kind: 'bullet',
            x: bx,
            y: by,
            spawnX: bx,
            spawnY: by,
            vx: Math.cos(a) * spec.speed,
            vy: Math.sin(a) * spec.speed,
            radius: spec.piercing ? 6 : 4.5,
            damage: spec.damage,
            ttl: 1.4,
            color: spec.color,
            piercing: spec.piercing,
            armorBreak: spec.armorBreak,
          });
        }

        const smokeCount = qualityTierRef.current === 0 ? 1 : 3;
        trimOldestToPool(w.particles, qualityTierRef.current === 2 ? 90 : qualityTierRef.current === 1 ? 56 : 32, particlePool);
        for (let s = 0; s < smokeCount; s++) {
          pushParticle(
            w,
            muzzleX + dirSign * (2 + s * 3),
            muzzleY + (Math.random() - 0.5) * 4,
            dirSign * (45 + Math.random() * 55),
            -28 - Math.random() * 35,
            3 + Math.random() * 2.5,
            '#e2e8f0',
            0.65,
            0.24 + Math.random() * 0.14,
            0.38,
            -30,
          );
        }

        pushParticle(
          w,
          ejectX,
          ejectY,
          -dirSign * (85 + Math.random() * 65),
          -170 - Math.random() * 70,
          5,
          p.equippedGun === 'heavy_shotgun' ? '#ef4444' : '#fbbf24',
          1,
          0.62,
          0.62,
          700,
          true,
          Math.random() * Math.PI,
          (Math.random() > 0.5 ? 1 : -1) * 14,
        );

        if (p.equippedGun === 'syndicate_smg') gameAudio.playSmgShot();
        else if (p.equippedGun === 'heavy_shotgun') {
          gameAudio.playShotgunBlast();
          addTrauma(w, 0.15);
        } else if (p.equippedGun === 'marksman_rifle') {
          gameAudio.playRifleCrack();
          addTrauma(w, 0.12);
        } else {
          gameAudio.playGunshotBlast();
        }
      }
    }

    // --- MELEE ATTACK: SWORD OR COMBAT KNIFE (BUFFERED) ---
    if (p.meleeBufferTimer > 0 && p.hurtTimer <= 0 && p.dashTimer <= 0 && p.attackTimer <= 0.04) {
      p.meleeBufferTimer = 0;
      p.attackHasHitIds.clear();
      p.gunPoseTimer = 0;
      p.slideTimer = 0;
      if (Math.abs(moveX) > 0.15) p.facingRight = moveX > 0;

      if (!p.grounded && moveY > 0.4) {
        p.attackKind = 'DIVE_SLASH';
        p.attackDuration = 0.44;
        p.attackTimer = 0.44;
        p.vx = (p.facingRight ? 1 : -1) * 420;
        p.vy = 640;
      } else if (moveY < -0.45) {
        p.attackKind = 'UPPERCUT';
        p.attackDuration = 0.34;
        p.attackTimer = 0.34;
        p.vy = Math.min(p.vy, -460);
        p.grounded = false;
      } else if (p.activeMelee === 'knife' && p.hasKnife) {
        p.knifeComboStep = (p.knifeComboStep + 1) % 2;
        p.attackKind = p.knifeComboStep === 0 ? 'KNIFE_1' : 'KNIFE_2';
        p.attackDuration = 0.14;
        p.attackTimer = 0.14;
        p.vx += (p.facingRight ? 1 : -1) * 185;
      } else {
        p.comboStep = p.comboWindow > 0 ? (p.comboStep + 1) % 3 : 0;
        p.comboWindow = 0.58;
        p.attackKind =
          p.comboStep === 0 ? 'SLASH_1' : p.comboStep === 1 ? 'SLASH_2' : 'SLASH_3';
        p.attackDuration = p.comboStep === 2 ? 0.3 : 0.22;
        p.attackTimer = p.attackDuration;
        p.vx += (p.facingRight ? 1 : -1) * 145;
      }

      const arc = slashArcPool.acquire();
      arc.x = pcx;
      arc.y = p.y + 44;
      arc.facingRight = p.facingRight;
      arc.kind = p.attackKind;
      arc.isKatana = p.swordTier === 2;
      arc.ttl = p.attackTimer;
      arc.maxTtl = p.attackTimer;
      w.slashArcs.push(arc);
      if (p.attackKind === 'KNIFE_1' || p.attackKind === 'KNIFE_2') {
        gameAudio.playKnifeSlash();
      } else {
        gameAudio.playSwordClash();
      }
    }

    // --- MOVEMENT & PLATFORMER PHYSICS ---
    const maxSpeed = getConfig('playerMaxSpeedX') * (p.activeMelee === 'knife' && p.hasKnife ? 1.07 : 1);

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vy = 0;
      const stepDiv = qualityTierRef.current === 0 ? 4 : 2;
      if (Math.floor(w.time * 40) % stepDiv === 0) {
        const after = afterimagePool.acquire();
        after.x = p.x;
        after.y = p.y;
        after.w = p.drawSize;
        after.h = p.drawSize;
        after.facingRight = p.facingRight;
        after.action = p.anim.currentAction;
        after.frame = p.anim.currentFrame;
        after.alpha = 0.45;
        w.afterimages.push(after);
      }
    } else if (p.hurtTimer <= 0) {
      p.crouching = p.grounded && moveY > 0.45 && Math.abs(moveX) < 0.3;
      if (p.grounded && moveY > 0.45 && Math.abs(moveX) >= 0.3 && p.slideTimer <= 0) {
        p.slideTimer = 0.34;
        p.slideHasHitIds.clear();
        p.vx = Math.sign(moveX) * maxSpeed * 1.32;
        gameAudio.playJumpLandingThud();
      }
      if (p.slideTimer > 0) {
        p.slideTimer -= dt;
        p.vx *= 0.96;
      } else if (!p.crouching) {
        const accel = p.grounded ? getConfig('groundAccel') : getConfig('airAccel');
        const decel = p.grounded ? getConfig('groundDecel') : getConfig('airDecel');

        if (p.wallJumpLockTimer <= 0 && Math.abs(moveX) > 0.1) {
          p.facingRight = moveX > 0;
          if (p.grounded && moveX < -0.1 && p.vx > getConfig('skidThreshold')) {
            p.vx -= getConfig('skidDecel') * dt;
          } else if (p.grounded && moveX > 0.1 && p.vx < -getConfig('skidThreshold')) {
            p.vx += getConfig('skidDecel') * dt;
          } else {
            p.vx += moveX * accel * dt;
          }
          p.vx = clamp(p.vx, -maxSpeed, maxSpeed);
        } else if (p.wallJumpLockTimer <= 0) {
          p.vx *= Math.pow(decel, dt * 60);
          if (Math.abs(p.vx) < 8) p.vx = 0;
        }
      } else {
        p.vx *= 0.7;
      }

      let grav = getConfig('gravityFalling');
      if (p.vy < 0) {
        grav =
          Math.abs(p.vy) < getConfig('apexThreshold')
            ? getConfig('gravityApex')
            : getConfig('gravityRising');
      }
      p.vy += grav * dt;
      if (p.wallSlideDir !== 0 && !p.grounded) {
        if (moveY < -0.35 && p.gunPoseTimer <= 0) {
          // Active wall climb!
          p.vy = -175;
        } else if (p.vy > getConfig('wallSlideMaxVy')) {
          p.vy = getConfig('wallSlideMaxVy');
          if (Math.random() < 0.4) {
            spawnParticles(
              w,
              p.wallSlideDir === 1 ? p.x + p.w : p.x,
              p.y + 30,
              '#fde047',
              1,
              80,
            );
          }
        }
      }
      p.vy = Math.min(p.vy, 980);
    } else {
      p.vy += getConfig('gravityFalling') * dt;
    }

    if (p.grounded) {
      p.coyoteTimer = 0;
      p.jumpCount = 0;
    } else {
      p.coyoteTimer += dt;
    }

    if (jumpJustPressed) {
      p.jumpBufferTimer = getConfig('jumpBufferSeconds');
    } else if (p.jumpBufferTimer > 0) {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    const coyoteWindow = usingTouch ? 0.16 : getConfig('coyoteTimeGracePeriod');
    const wallDirForJump = p.wallSlideDir !== 0 ? p.wallSlideDir : p.wallCoyoteTimer > 0 ? p.lastWallDir : 0;
    if (p.jumpBufferTimer > 0 && p.hurtTimer <= 0) {
      if (p.grounded || (p.coyoteTimer < coyoteWindow && p.jumpCount === 0)) {
        p.vy = getConfig('playerJumpForce');
        p.grounded = false;
        p.jumpCount = 1;
        p.jumpBufferTimer = 0;
        p.slideTimer = 0;
        p.squashX = 0.84;
        p.squashY = 1.18;
        gameAudio.playRetroJump();
        spawnParticles(w, pcx, p.y + p.h, '#fef08a', 6, 120);
      } else if (wallDirForJump !== 0) {
        p.vy = getConfig('wallJumpVy');
        p.vx = -wallDirForJump * getConfig('wallJumpVx');
        p.facingRight = p.vx > 0;
        p.wallSlideDir = 0;
        p.wallCoyoteTimer = 0;
        p.wallJumpLockTimer = 0.14;
        p.jumpCount = 1;
        p.jumpBufferTimer = 0;
        p.squashX = 0.85;
        p.squashY = 1.16;
        gameAudio.playRetroJump();
        spawnParticles(w, pcx, p.y + p.h / 2, '#fde047', 8, 150);
      } else if (p.jumpCount < 2) {
        p.vy = getConfig('playerDoubleJumpForce');
        p.jumpCount = 2;
        p.jumpBufferTimer = 0;
        p.squashX = 0.86;
        p.squashY = 1.14;
        gameAudio.playRetroJump();
        spawnParticles(w, pcx, p.y + p.h, '#f59e0b', 8, 150);
      }
    }

    if (
      jumpJustReleased &&
      p.vy < 0 &&
      p.attackKind !== 'UPPERCUT' &&
      p.wallJumpLockTimer <= 0
    ) {
      p.vy *= 0.52;
    }

    // --- GOLDEN COLLISION RULE (X then Y, separated) ---
    const wasGrounded = p.grounded;
    const prevWallDir = p.wallSlideDir;
    p.wallSlideDir = 0;

    p.x += p.vx * dt;
    const minBoundX = w.arenaLockMinX ?? 0;
    const maxBoundX = (w.arenaLockMaxX ?? w.levelDef.worldWidth) - p.w;
    p.x = clamp(p.x, minBoundX, maxBoundX);

    for (const plat of w.platforms) {
      if (plat.oneWay) continue;
      if (aabbOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.width, plat.height)) {
        if (p.vx > 0) {
          p.x = plat.x - p.w;
          if (!p.grounded && plat.isWall && moveX > 0.1) p.wallSlideDir = 1;
        } else if (p.vx < 0) {
          p.x = plat.x + plat.width;
          if (!p.grounded && plat.isWall && moveX < -0.1) p.wallSlideDir = -1;
        }
        p.vx = 0;
      } else if (!p.grounded && plat.isWall && p.y + p.h > plat.y + 8 && p.y < plat.y + plat.height - 8) {
        // Maintain wall grip smoothly while pressing toward an adjacent wall
        if (moveX > 0.1 && Math.abs(p.x + p.w - plat.x) <= 2.5) {
          p.wallSlideDir = 1;
        } else if (moveX < -0.1 && Math.abs(p.x - (plat.x + plat.width)) <= 2.5) {
          p.wallSlideDir = -1;
        }
      }
    }

    if (p.wallSlideDir !== 0) {
      if (prevWallDir === 0) gameAudio.playWallGrab();
      p.lastWallDir = p.wallSlideDir;
      p.wallCoyoteTimer = 0.14;
      if (p.gunPoseTimer <= 0) {
        p.facingRight = p.wallSlideDir === 1;
      }
    }

    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.grounded = false;

    const dropThrough = moveY > 0.72 && jumpJustPressed;
    for (const plat of w.platforms) {
      if (plat.oneWay) {
        const carryMargin = plat.dy > 0 ? 18 + Math.abs(plat.dy) : 16;
        if (
          !dropThrough &&
          p.vy >= 0 &&
          prevBottom <= plat.y + carryMargin &&
          aabbOverlap(p.x, p.y, p.w, p.h + (wasGrounded && plat.dy > 0 ? plat.dy + 2 : 0), plat.x, plat.y, plat.width, plat.height)
        ) {
          p.y = plat.y - p.h;
          if (p.attackKind === 'DIVE_SLASH' && p.attackTimer > 0) {
            p.attackTimer = 0;
            addTrauma(w, 0.35);
            gameAudio.playJumpLandingThud();
            spawnParticles(w, p.x + p.w / 2, p.y + p.h, '#fbbf24', 14, 240);
          }
          p.vy = 0;
          p.grounded = true;
          p.x = clamp(p.x + plat.dx, minBoundX, maxBoundX);
        }
      } else if (
        aabbOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.width, plat.height)
      ) {
        if (p.vy >= 0) {
          p.y = plat.y - p.h;
          if (p.attackKind === 'DIVE_SLASH' && p.attackTimer > 0) {
            p.attackTimer = 0;
            addTrauma(w, 0.35);
            gameAudio.playJumpLandingThud();
            spawnParticles(w, p.x + p.w / 2, p.y + p.h, '#fbbf24', 14, 240);
          }
          p.vy = 0;
          p.grounded = true;
          p.x = clamp(p.x + plat.dx, minBoundX, maxBoundX);
        } else if (p.vy < 0) {
          const overlapLeft = p.x + p.w - plat.x;
          const overlapRight = plat.x + plat.width - p.x;
          const nudgeThresh = getConfig('cornerCorrectionThreshold');
          if (overlapLeft > 0 && overlapLeft < nudgeThresh) p.x -= overlapLeft;
          else if (overlapRight > 0 && overlapRight < nudgeThresh) p.x += overlapRight;
          else {
            p.y = plat.y + plat.height;
            p.vy = 0;
          }
        }
      }
    }

    if (!wasGrounded && p.grounded && p.vy === 0) {
      p.squashX = 1.15;
      p.squashY = 0.85;
      gameAudio.playJumpLandingThud();
      spawnParticles(w, p.x + p.w / 2, p.y + p.h, 'rgba(226,232,240,0.8)', 4, 90);
    }

    if (p.y > w.levelDef.worldHeight + 80) {
      hurtPlayer(p, w, 16, -1);
      if (p.hp > 0) {
        p.y = 320;
        p.x = Math.max(w.arenaLockMinX ?? 80, p.x - 140);
        p.vy = 0;
      }
    }

    for (const haz of w.levelDef.hazards) {
      if (haz.kind === 'toxic') {
        if (aabbOverlap(p.x, p.y, p.w, p.h, haz.x, haz.y, haz.width, haz.height)) {
          hurtPlayer(p, w, 18, p.facingRight ? -1 : 1);
          p.vy = -520;
        }
      } else if (haz.kind === 'fire') {
        if (aabbOverlap(p.x + 6, p.y + 8, p.w - 12, p.h - 6, haz.x, haz.y + 4, haz.width, haz.height - 4)) {
          hurtPlayer(p, w, 16, p.facingRight ? -1 : 1);
          p.vy = -520;
          spawnParticles(w, p.x + p.w / 2, haz.y, '#fb923c', 10, 210);
        }
      } else if (haz.kind === 'laser') {
        if (getLaserPhase(haz, w.time) === 'ON') {
          if (aabbOverlap(p.x, p.y, p.w, p.h, haz.x, haz.y, haz.width, haz.height)) {
            hurtPlayer(p, w, 20, p.facingRight ? -1 : 1);
          }
        }
      }
    }

    for (const c of w.crates) {
      if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt);
    }

    // --- PLAYER MELEE HITBOXES (SWORD & COMBAT KNIFE) ---
    if (p.attackTimer > 0) {
      p.attackTimer = Math.max(0, p.attackTimer - dt);
      const isKnifeAttack = p.attackKind === 'KNIFE_1' || p.attackKind === 'KNIFE_2';
      const isFinisher =
        p.attackKind === 'SLASH_3' ||
        p.attackKind === 'UPPERCUT' ||
        p.attackKind === 'DIVE_SLASH';
      const katanaReach = p.swordTier === 2 ? 18 : 0;
      const reach = isKnifeAttack
        ? 64
        : (p.attackKind === 'SLASH_3' ? 98 : 82) + katanaReach;
      const hx = p.facingRight ? p.x + p.w * 0.4 : p.x + p.w * 0.6 - reach;
      const hy = p.attackKind === 'UPPERCUT' ? p.y - 26 : p.y + 6;
      const hw = reach;
      const hh = p.attackKind === 'UPPERCUT' ? p.h + 26 : p.h - 6;

      const baseSword = getConfig('baseAttack') + (p.swordTier === 2 ? 8 : 0);
      const finisherDmg = getConfig('heavyDamage') + (p.swordTier === 2 ? 10 : 0);
      const dmg = isKnifeAttack
        ? Math.round(baseSword * 0.78)
        : isFinisher
          ? finisherDmg
          : p.attackKind === 'SLASH_2'
            ? baseSword + 3
            : baseSword;
      const armorBreak = isFinisher || p.swordTier === 2;

      for (const c of w.crates) {
        if (!c.broken && !p.attackHasHitIds.has(c.id)) {
          if (aabbOverlap(hx, hy, hw, hh, c.x, c.y, c.w, c.h)) {
            p.attackHasHitIds.add(c.id);
            c.hp -= isFinisher ? 2 : 1;
            c.hitFlash = 0.14;
            gameAudio.playMeleePunch();
            spawnParticles(w, c.x + c.w / 2, c.y + c.h / 2, '#d97706', 8, 180);
            if (c.hp <= 0) {
              c.broken = true;
              gameAudio.playChiptuneExplosion();
              spawnDrop(w, c.drop, c.x + c.w / 2, c.y + 10, `drop_${c.id}`);
            }
          }
        }
      }

      for (const e of w.enemies) {
        if (e.aiState === 'DEATH' || p.attackHasHitIds.has(e.id)) continue;
        if (aabbOverlap(hx, hy, hw, hh, e.x, e.y, e.w, e.h)) {
          const dir = p.facingRight ? 1 : -1;
          if (!isFinisher && e.isBoss && tryEnemyEvade(e, w, dir, true)) {
            p.attackHasHitIds.add(e.id);
            continue;
          }
          p.attackHasHitIds.add(e.id);
          const isFront = e.facingRight !== p.facingRight;
          const knockY = p.attackKind === 'UPPERCUT' ? -460 : isFinisher ? -200 : -90;
          const knockX = dir * (isFinisher ? 270 : isKnifeAttack ? 115 : 145);
          damageEnemy(e, p, w, dmg, armorBreak, knockX, knockY, isFront, isKnifeAttack);
        }
      }
    }

    if (p.slideTimer > 0) {
      for (const e of w.enemies) {
        if (e.aiState === 'DEATH' || e.hurtTimer > 0 || p.slideHasHitIds.has(e.id)) continue;
        if (aabbOverlap(p.x, p.y + 24, p.w, p.h - 24, e.x, e.y, e.w, e.h)) {
          p.slideHasHitIds.add(e.id);
          damageEnemy(
            e,
            p,
            w,
            14,
            false,
            (p.facingRight ? 1 : -1) * 210,
            -220,
            e.facingRight !== p.facingRight,
          );
        }
      }
    }

    // --- UPDATE PLAYER SPRITE ANIMATION ---
    if (p.hurtTimer > 0 || p.attackTimer > 0 || p.slideTimer > 0 || p.dashTimer > 0) {
      p.gunPoseTimer = 0;
    }

    let desiredAction = 'IDLE';
    if (p.hurtTimer > 0) desiredAction = 'HURT';
    else if (p.attackTimer > 0) {
      if (p.attackKind === 'KNIFE_1') desiredAction = 'KNIFE_SLASH';
      else if (p.attackKind === 'KNIFE_2') desiredAction = 'KNIFE_THRUST';
      else if (p.attackKind === 'UPPERCUT') desiredAction = 'AERIAL_UPPERCUT';
      else if (p.attackKind === 'DIVE_SLASH') desiredAction = 'AERIAL_DIVE';
      else desiredAction = 'SWORD_ATTACK';
    } else if (p.dashTimer > 0) desiredAction = 'DODGE_ROLL';
    else if (p.slideTimer > 0) desiredAction = 'GROUND_SLIDE';
    else if (p.gunPoseTimer > 0) desiredAction = resolveSheruShootAction(p).action;
    else if (p.crouching) desiredAction = 'CROUCH';
    else if (p.wallSlideDir !== 0 && !p.grounded) desiredAction = 'CLIMB_WALL';
    else if (!p.grounded) desiredAction = 'JUMP';
    else if (Math.abs(p.vx) > 220) desiredAction = 'RUN';
    else if (Math.abs(p.vx) > 15) desiredAction = 'WALK';

    if (desiredAction === 'DODGE_ROLL') {
      const rollProg = clamp(1 - p.dashTimer / Math.max(0.01, getConfig('dashDuration')), 0, 0.999);
      p.anim = {currentAction: 'DODGE_ROLL', currentFrame: Math.floor(rollProg * 16), timer: 0};
    } else if (p.anim.currentAction !== desiredAction) {
      const cfg = sheruSpriteRef.current!.getConfigForAction(desiredAction);
      p.anim = {
        currentAction: desiredAction,
        currentFrame: cfg?.startFrame ?? 0,
        timer: 0,
      };
    } else if (desiredAction === 'JUMP') {
      const targetJumpFrame =
        p.vy < -320 ? 5 : p.vy < -130 ? 7 : p.vy < 130 ? 9 : p.vy < 320 ? 11 : 13;
      p.anim = {currentAction: 'JUMP', currentFrame: targetJumpFrame, timer: 0};
    } else {
      p.anim = sheruSpriteRef.current!.getNextState(p.anim, dt);
    }

    // --- PICKUPS (INCLUDING FLOOR COMBAT KNIFE & MOVING PLATFORM CARRY) ---
    const pickupPad = assistOnRef.current ? 18 : 6;
    for (const item of w.pickups) {
      if (item.collected) continue;
      if (item.rePickupCooldown && item.rePickupCooldown > 0) {
        item.rePickupCooldown = Math.max(0, item.rePickupCooldown - dt);
      }

      item.vy = Math.min(640, item.vy + 940 * dt);
      if (item.vx) {
        item.x = clamp(
          item.x + item.vx * dt,
          w.arenaLockMinX ?? 0,
          (w.arenaLockMaxX ?? w.levelDef.worldWidth) - item.w,
        );
      }
      const prevItemBottom = item.y + item.h;
      item.y += item.vy * dt;

      for (const plat of w.platforms) {
        if (plat.isWall) continue;
        if (
          item.vy >= 0 &&
          prevItemBottom <= plat.y + 18 + Math.abs(plat.dy) &&
          aabbOverlap(item.x, item.y, item.w, item.h + Math.abs(plat.dy), plat.x, plat.y, plat.width, plat.height)
        ) {
          item.y = plat.y - item.h;
          if (!item.bounced && item.vy > 140 && item.vx) {
            item.vy = -170;
            item.vx *= 0.45;
            item.bounced = true;
          } else {
            item.vy = 0;
            item.vx = 0;
            item.x += plat.dx;
          }
        }
      }

      if ((item.rePickupCooldown ?? 0) > 0) continue;

      if (
        aabbOverlap(
          p.x - pickupPad,
          p.y - pickupPad,
          p.w + pickupPad * 2,
          p.h + pickupPad * 2,
          item.x,
          item.y,
          item.w,
          item.h,
        )
      ) {
        // Combat Knife auto-pickup ONLY when secondary slot is empty!
        if (item.kind === 'knife') {
          if (p.hasKnife) continue;
          item.collected = true;
          p.hasKnife = true;
          p.activeMelee = 'knife';
          const pts = getConfig('scorePerPickup');
          setGameState((prev) => ({...prev, score: prev.score + pts}));
          gameAudio.playSwordClash();
          addFloatingText(w, item.x + item.w / 2, item.y - 16, 'KNIFE EQUIPPED!', '#fb7185', 1.22);
          spawnParticles(w, item.x + item.w / 2, item.y + item.h / 2, '#fb7185', 10, 180);
          continue;
        }

        item.collected = true;
        const pts = getConfig('scorePerPickup');
        setGameState((prev) => ({...prev, score: prev.score + pts}));

        if (item.kind === 'chai') {
          const heal = getConfig('chaiHealAmount');
          p.hp = Math.min(p.maxHp, p.hp + heal);
          gameAudio.playPotionGulp();
          addFloatingText(w, item.x, item.y - 8, `+${heal} HP TONIC!`, '#34d399', 1.1);
        } else if (item.kind === 'vitality') {
          const cap = getConfig('vitalityMaxHpCap');
          const boost = getConfig('vitalityHpBoost');
          const heal = getConfig('vitalityHealAmount');
          p.maxHp = Math.min(cap, p.maxHp + boost);
          p.hp = Math.min(p.maxHp, p.hp + heal + boost);
          gameAudio.playLevelUpStinger();
          addFloatingText(w, item.x, item.y - 12, `MAX HP +${boost}!`, '#10b981', 1.25);
        } else if (item.kind === 'ammo') {
          const curSpec = GUN_SPECS[p.equippedGun];
          p.ammo[p.equippedGun] = Math.min(
            curSpec.maxAmmo,
            p.ammo[p.equippedGun] + curSpec.pickupAmmo,
          );
          for (const gid of p.unlockedGuns) {
            if (gid !== p.equippedGun) {
              const s = GUN_SPECS[gid];
              p.ammo[gid] = Math.min(s.maxAmmo, p.ammo[gid] + Math.ceil(s.pickupAmmo * 0.5));
            }
          }
          gameAudio.playConfirmSelect();
          addFloatingText(
            w,
            item.x,
            item.y - 10,
            `+${curSpec.pickupAmmo} AMMO (SAVE FOR ELITES!)`,
            '#fde047',
            1.02,
          );
        } else if (item.kind === 'weapon') {
          gameAudio.playPowerupChime();
          const nextGun = GUN_ORDER.find((g) => !p.unlockedGuns.includes(g));
          if (!p.unlockedGuns.includes('syndicate_smg')) {
            p.unlockedGuns.push('syndicate_smg');
            p.equippedGun = 'syndicate_smg';
            p.ammo.syndicate_smg = GUN_SPECS.syndicate_smg.startAmmo;
            p.gunPoseTimer = 0.85;
            addFloatingText(w, item.x, item.y - 12, 'UNLOCKED: SYNDICATE SMG!', '#38bdf8', 1.25);
          } else if (!p.unlockedGuns.includes('heavy_shotgun')) {
            p.unlockedGuns.push('heavy_shotgun');
            p.equippedGun = 'heavy_shotgun';
            p.ammo.heavy_shotgun = GUN_SPECS.heavy_shotgun.startAmmo;
            p.gunPoseTimer = 0.85;
            addFloatingText(w, item.x, item.y - 12, 'UNLOCKED: HEAVY SHOTGUN!', '#f97316', 1.25);
          } else if (p.swordTier < 2) {
            p.swordTier = 2;
            p.activeMelee = 'sword';
            addFloatingText(w, item.x, item.y - 12, 'UPGRADED: TITANIUM KATANA!', '#38bdf8', 1.28);
          } else if (nextGun) {
            p.unlockedGuns.push(nextGun);
            p.equippedGun = nextGun;
            p.ammo[nextGun] = GUN_SPECS[nextGun].startAmmo;
            p.gunPoseTimer = 0.85;
            addFloatingText(w, item.x, item.y - 12, `UNLOCKED: ${GUN_SPECS[nextGun].name.toUpperCase()}!`, '#a7f3d0', 1.25);
          } else {
            for (const gid of p.unlockedGuns) {
              p.ammo[gid] = GUN_SPECS[gid].maxAmmo;
            }
            addFloatingText(w, item.x, item.y - 12, 'FULL ARSENAL RELOAD!', '#fde047', 1.2);
          }
        }
        spawnParticles(w, item.x + item.w / 2, item.y + item.h / 2, '#fde047', 8, 160);
      }
    }

    // --- AMBUSH WAVE & BOSS LOCK-IN TRIGGERS ---
    if (w.ambushState === 'WAITING' && p.x >= w.levelDef.ambush.triggerX) {
      w.ambushState = 'ACTIVE';
      w.arenaLockMinX = w.levelDef.ambush.arenaMinX;
      w.arenaLockMaxX = w.levelDef.ambush.arenaMaxX;
      w.levelDef.ambush.spawns.forEach((sp, idx) => {
        w.enemies.push(
          createEnemy({
            id: `ambush_${w.levelDef.id}_${idx}`,
            kind: sp.kind,
            x: sp.x,
            y: sp.y,
            patrolMinX: w.levelDef.ambush.arenaMinX + 20,
            patrolMaxX: w.levelDef.ambush.arenaMaxX - 60,
            spawnedFromWave: true,
          }),
        );
      });
      addFloatingText(w, pcx, p.y - 40, 'SYNDICATE AMBUSH!', '#f43f5e', 1.35);
    } else if (w.ambushState === 'ACTIVE') {
      const aliveAmbush = w.enemies.some(
        (e) => e.spawnedFromWave && e.aiState !== 'DEATH',
      );
      if (!aliveAmbush) {
        w.ambushState = 'CLEARED';
        w.arenaLockMinX = null;
        w.arenaLockMaxX = null;
        w.goPromptTimer = 3.2;
        gameAudio.playConfirmSelect();
      }
    }

    if (w.bossState === 'WAITING' && p.x >= w.levelDef.boss.triggerX) {
      const bDef: BossZoneDef = w.levelDef.boss;
      w.bossState = 'ACTIVE';
      w.arenaLockMinX = bDef.arenaMinX;
      w.arenaLockMaxX = bDef.arenaMaxX;
      const boss = createEnemy({
        id: `boss_${w.levelDef.id}`,
        kind: bDef.bossKind,
        x: bDef.spawnX,
        y: bDef.spawnY,
        patrolMinX: bDef.arenaMinX + 20,
        patrolMaxX: bDef.arenaMaxX - 100,
        isBoss: true,
        customName: bDef.bossName,
        hpScale: bDef.hpScale,
        auraHex: bDef.auraHex,
      });
      w.enemies.push(boss);
      w.activeBossId = boss.id;
      setBossMusicActive(true);
      addFloatingText(w, bDef.spawnX, bDef.spawnY - 40, bDef.bossName, '#ef4444', 1.5);
    }

    // --- UPDATE ENEMIES & PLATFORM-TRACING BOSS AI ---
    for (const e of w.enemies) {
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.dropThroughTimer > 0) e.dropThroughTimer = Math.max(0, e.dropThroughTimer - dt);
      if (e.jumpCooldown > 0) e.jumpCooldown = Math.max(0, e.jumpCooldown - dt);
      if (e.guardTimer > 0) e.guardTimer = Math.max(0, e.guardTimer - dt);
      if (e.evadeCooldown > 0) e.evadeCooldown = Math.max(0, e.evadeCooldown - dt);
      if (e.evadeTimer > 0) e.evadeTimer = Math.max(0, e.evadeTimer - dt);

      // Combat Knife Bleed DoT
      if (e.aiState !== 'DEATH' && e.bleedTimer > 0) {
        e.bleedTimer = Math.max(0, e.bleedTimer - dt);
        e.bleedTickTimer -= dt;
        if (e.bleedTickTimer <= 0) {
          e.bleedTickTimer = 0.65;
          const bleedDmg = 4;
          e.hp = Math.max(0, e.hp - bleedDmg);
          spawnParticles(w, e.x + e.w / 2, e.y + e.h * 0.4, '#e11d48', 4, 110);
          addFloatingText(w, e.x + e.w / 2, e.y - 6, `-${bleedDmg} BLEED`, '#fb7185', 0.85);
          if (e.hp <= 0) {
            damageEnemy(e, p, w, 1, false, 0, -120, false, false);
            continue;
          }
        }
      }

      if (e.aiState === 'DEATH') {
        e.deathTimer -= dt;
        e.vy += getConfig('gravityFalling') * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        for (const plat of w.platforms) {
          if (!plat.oneWay && e.vy >= 0 && aabbOverlap(e.x, e.y, e.w, e.h, plat.x, plat.y, plat.width, plat.height)) {
            e.y = plat.y - e.h;
            e.vy = 0;
          }
        }
        const spr = enemySpritesRef.current[e.kind];
        if (spr && ENEMY_SPRITE_CONFIGS[e.kind]?.DEATH) {
          e.anim = spr.getNextState({...e.anim, currentAction: 'DEATH'}, dt);
        }
        continue;
      }

      const ecx = e.x + e.w / 2;
      const ecy = e.y + e.h / 2;
      const dxToP = pcx - ecx;
      const dyToP = pcy - ecy;
      const distToP = Math.hypot(dxToP, dyToP);

      if (e.isDrone) {
        e.facingRight = dxToP >= 0;
        const hoverTargetX = pcx + (e.facingRight ? -190 : 190);
        const hoverTargetY = pcy - 95;
        e.vx = clamp((hoverTargetX - ecx) * 2.8, -220, 220);
        e.vy = clamp((hoverTargetY - ecy) * 2.8, -190, 190);
        e.x = clamp(e.x + e.vx * dt, w.arenaLockMinX ?? 0, (w.arenaLockMaxX ?? w.levelDef.worldWidth) - e.w);
        e.y = clamp(e.y + e.vy * dt, 90, 560);

        if (e.aiState === 'TELEGRAPH') {
          e.aiTimer -= dt;
          e.aimLaserActive = true;
          if (e.aiTimer > 0.1) e.aimAngle = Math.atan2(dyToP, dxToP);
          if (e.aiTimer <= 0) {
            e.aiState = 'COOLDOWN';
            e.aiTimer = 1.35;
            e.aimLaserActive = false;
            gameAudio.playArcadeLaser();
            pushProjectile(w, {
              idPrefix: 'drone_p',
              fromPlayer: false,
              kind: 'laser',
              x: ecx,
              y: ecy + 8,
              vx: Math.cos(e.aimAngle) * 430,
              vy: Math.sin(e.aimAngle) * 430,
              radius: 6,
              damage: e.damage,
              ttl: 2.4,
              color: '#34d399',
            });
          }
        } else {
          e.aiTimer -= dt;
          if (e.aiTimer <= 0 && distToP < 560) {
            e.aiState = 'TELEGRAPH';
            e.aiTimer = 0.42;
            e.aimAngle = Math.atan2(dyToP, dxToP);
          }
        }
        continue;
      }

      if (e.hurtTimer > 0) {
        e.hurtTimer -= dt;
        e.aimLaserActive = false;
        if (e.hurtTimer <= 0) {
          e.aiState = 'CHASE';
          e.aiTimer = 0.25;
        }
      } else if (e.aiState === 'EVADE') {
        e.facingRight = dxToP >= 0;
        e.aimLaserActive = false;
        if (Math.floor(w.time * 40) % 2 === 0 && e.isBoss) {
          spawnParticles(w, ecx, e.y + e.h * 0.5, e.kind === 'don_kaal' ? '#ef4444' : '#fde047', 1, 70);
        }
        if (e.evadeTimer <= 0) {
          e.aiState = e.isBoss || e.kind === 'roof_ninja' ? 'TELEGRAPH' : 'CHASE';
          e.aiTimer = e.isBoss ? 0.28 : 0.34;
          e.vx *= 0.4;
        }
      } else if (e.aiState === 'STUNNED') {
        e.aiTimer -= dt;
        e.vx *= 0.85;
        e.aimLaserActive = false;
        if (e.aiTimer <= 0) {
          e.aiState = 'CHASE';
          e.aiTimer = 0.4;
        }
      } else if (e.aiState === 'TELEGRAPH') {
        e.aiTimer -= dt;
        e.vx *= 0.82;

        if (e.aiTimer > 0.12) {
          e.facingRight = dxToP >= 0;
          const originY = e.y + 36;
          e.aimAngle = Math.atan2(pcy - originY, pcx - ecx);
        }
        if (
          e.kind === 'neon_gunner' ||
          e.kind === 'don_kaal' ||
          (e.kind === 'viper_queen' && e.attackPattern % 3 !== 2)
        ) {
          e.aimLaserActive = true;
        }

        if (e.aiTimer <= 0) {
          e.aiState = 'ATTACK';
          e.aimLaserActive = false;
          e.hasHitThisSwing = false;

          if (e.kind === 'neon_gunner') {
            e.aiTimer = 0.34;
            e.attackKind = 'SHOOT';
            gameAudio.playArcadeLaser();
            const spd = assistOnRef.current ? 420 : 490;
            const bx = ecx + (e.facingRight ? 44 : -44);
            const by = e.y + 32;
            pushProjectile(w, {
              idPrefix: 'proj',
              fromPlayer: false,
              kind: 'laser',
              x: bx,
              y: by,
              vx: Math.cos(e.aimAngle) * spd,
              vy: Math.sin(e.aimAngle) * spd,
              radius: 7,
              damage: e.damage,
              ttl: 2.5,
              color: '#ef4444',
            });
          } else if (e.kind === 'roof_ninja') {
            if (e.attackPattern % 2 === 0 && Math.abs(dyToP) < 95) {
              e.aiTimer = 0.32;
              e.attackKind = 'MELEE';
              e.vx = (e.facingRight ? 1 : -1) * 490;
              gameAudio.playSwordClash();
            } else {
              e.aiTimer = 0.32;
              e.attackKind = 'SHOOT';
              gameAudio.playKnifeSlash();
              const a = Math.atan2(pcy - (e.y + 32), pcx - ecx);
              pushProjectile(w, {
                idPrefix: 'proj',
                fromPlayer: false,
                kind: 'shuriken',
                x: ecx,
                y: e.y + 32,
                vx: Math.cos(a) * 460,
                vy: Math.sin(a) * 460,
                radius: 8,
                damage: e.damage,
                ttl: 2.2,
                color: '#f43f5e',
              });
            }
          } else if (e.kind === 'kala_cheetah') {
            if (e.attackPattern % 2 === 0 && Math.abs(dyToP) < 85) {
              e.aiTimer = 0.4;
              e.attackKind = 'MELEE';
              e.vx = (e.facingRight ? 1 : -1) * (e.phase2 ? 810 : 710);
              gameAudio.playSwordClash();
            } else {
              e.aiTimer = 0.62;
              e.attackKind = 'MELEE';
              e.vx = clamp(dxToP * 1.45, -540, 540);
              e.vy = clamp(dyToP * 1.6 - 460, -780, -340);
              e.grounded = false;
              gameAudio.playRetroJump();
              const baseA = Math.atan2(pcy - (e.y + 38), pcx - ecx);
              const offsets = e.phase2 ? [-0.22, 0, 0.22] : [-0.12, 0.12];
              for (const offset of offsets) {
                const a = baseA + offset;
                pushProjectile(w, {
                  idPrefix: 'kala_wave',
                  fromPlayer: false,
                  kind: 'shuriken',
                  x: ecx,
                  y: e.y + 38,
                  vx: Math.cos(a) * (e.phase2 ? 470 : 420),
                  vy: Math.sin(a) * (e.phase2 ? 470 : 420),
                  radius: 9,
                  damage: 15,
                  ttl: 2.0,
                  color: '#ec4899',
                });
              }
            }
          } else if (e.kind === 'iron_rhino') {
            if (e.attackPattern % 2 === 0 && Math.abs(dyToP) < 110) {
              e.aiTimer = 0.95;
              e.attackKind = 'CHARGE';
              e.vx = (e.facingRight ? 1 : -1) * (e.phase2 ? 650 : 580);
              gameAudio.playJumpLandingThud();
            } else {
              e.aiTimer = 0.55;
              e.attackKind = 'SLAM';
              if (dyToP < -60 && e.grounded) {
                e.vy = -720;
                e.vx = clamp(dxToP * 1.2, -320, 320);
                e.grounded = false;
              }
              gameAudio.playChiptuneExplosion();
              addTrauma(w, 0.42);
              const swSpeed = e.phase2 ? 450 : 380;
              for (const sdir of [-1, 1]) {
                pushProjectile(w, {
                  idPrefix: 'sw',
                  fromPlayer: false,
                  kind: 'shockwave',
                  x: ecx + sdir * 30,
                  y: e.y + e.h - 14,
                  prevX: ecx,
                  prevY: e.y + e.h - 14,
                  vx: sdir * swSpeed,
                  vy: 0,
                  radius: 14,
                  damage: 20,
                  ttl: 1.5,
                  color: '#f59e0b',
                });
              }
              if (e.phase2) {
                // High arc debris shrapnel burst forcing aerial or dodge positioning
                for (const vxArc of [-220, 220]) {
                  pushProjectile(w, {
                    idPrefix: 'rhino_arc',
                    fromPlayer: false,
                    kind: 'acid',
                    x: ecx,
                    y: e.y + 18,
                    vx: vxArc,
                    vy: -420,
                    radius: 10,
                    damage: 16,
                    ttl: 1.9,
                    color: '#fb923c',
                  });
                }
              }
            }
          } else if (e.kind === 'viper_queen') {
            const pat = e.attackPattern % 3;
            if (pat === 0) {
              e.aiTimer = 0.4;
              e.attackKind = 'ACID';
              gameAudio.playArcadeLaser();
              const bx = ecx + (e.facingRight ? 46 : -46);
              const by = e.y + 30;
              const baseA = Math.atan2(pcy - by - 45, pcx - bx);
              const fan = e.phase2 ? [-0.28, -0.14, 0, 0.14, 0.28] : [-0.18, 0, 0.18];
              for (let idx = 0; idx < fan.length; idx++) {
                const a = baseA + fan[idx];
                pushProjectile(w, {
                  idPrefix: 'acid',
                  fromPlayer: false,
                  kind: 'acid',
                  x: bx,
                  y: by,
                  vx: Math.cos(a) * 450,
                  vy: Math.sin(a) * 450,
                  radius: 9,
                  damage: 16,
                  ttl: 2.2,
                  color: '#34d399',
                });
              }
            } else if (pat === 1) {
              e.aiTimer = 0.4;
              e.attackKind = 'WHIP';
              gameAudio.playSwordClash();
              const whipLen = e.phase2 ? 265 : 235;
              const wx1 = ecx;
              const wy1 = e.y + 42;
              const wx2 = wx1 + Math.cos(e.aimAngle) * whipLen;
              const wy2 = wy1 + Math.sin(e.aimAngle) * whipLen;
              w.whipVisual = {x1: wx1, y1: wy1, x2: wx2, y2: wy2, ttl: 0.24};
              const pHitY = p.crouching ? p.y + 42 : p.y + 6;
              const pHitH = p.crouching ? p.h - 42 : p.h - 6;
              if (segmentIntersectsRect(wx1, wy1, wx2, wy2, p.x, pHitY, p.w, pHitH)) {
                hurtPlayer(p, w, e.damage, e.facingRight ? 1 : -1);
              }
            } else {
              e.aiTimer = 0.42;
              e.attackKind = 'SUMMON';
              let drones = 0;
              for (let o = 0; o < w.enemies.length; o++) {
                if (w.enemies[o].isDrone && w.enemies[o].aiState !== 'DEATH') drones++;
              }
              if (drones < 2) {
                w.enemies.push(
                  createEnemy({
                    id: `drone_${w.time}_${Math.random()}`,
                    kind: 'neon_gunner',
                    x: clamp(ecx + (e.facingRight ? 80 : -80), w.arenaLockMinX ?? 2850, w.arenaLockMaxX ?? 3800),
                    y: e.y - 70,
                    isDrone: true,
                  }),
                );
              }
            }
          } else if (e.kind === 'don_kaal') {
            const pat = e.phase2 ? e.attackPattern % 5 : e.attackPattern % 4;
            if (pat === 0) {
              e.aiTimer = 0.45;
              e.attackKind = 'MELEE';
              e.vx = (e.facingRight ? 1 : -1) * (e.phase2 ? 640 : 510);
              if (dyToP < -45 && e.grounded) {
                e.vy = -680;
                e.grounded = false;
              }
              gameAudio.playSwordClash();
            } else if (pat === 1) {
              e.aiTimer = 0.45;
              e.attackKind = 'SHOOT';
              gameAudio.playGunshotBlast();
              const bx = ecx + (e.facingRight ? 52 : -52);
              const by = e.y + 34;
              const shots = e.phase2 ? 4 : 2;
              for (let bIdx = 0; bIdx < shots; bIdx++) {
                const spread = (bIdx - (shots - 1) / 2) * 0.085;
                const a = e.aimAngle + spread;
                const spd = e.phase2 ? 580 : 490;
                pushProjectile(w, {
                  idPrefix: 'kaal_gun',
                  fromPlayer: false,
                  kind: 'gold_bullet',
                  x: bx,
                  y: by,
                  vx: Math.cos(a) * spd,
                  vy: Math.sin(a) * spd,
                  radius: 7.5,
                  damage: 20,
                  ttl: 2.2,
                  color: '#fbbf24',
                });
              }
            } else if (pat === 2) {
              e.aiTimer = 0.85;
              e.attackKind = 'SLAM';
              e.vy = -790;
              e.grounded = false;
              e.slamTargetX = pcx;
              e.slamTargetY = pcy;
              gameAudio.playRetroJump();
            } else if (pat === 3) {
              e.aiTimer = 0.35;
              e.attackKind = 'MELEE';
              e.guardTimer = 1.6;
              e.vx = 0;
              addFloatingText(w, ecx, e.y - 22, 'BALLISTIC GUARD!', '#fb923c', 1.15);
            } else {
              e.aiTimer = 0.45;
              e.attackKind = 'SUMMON';
              let reinforcements = 0;
              for (let o = 0; o < w.enemies.length; o++) {
                if (w.enemies[o].spawnedFromWave && w.enemies[o].aiState !== 'DEATH') reinforcements++;
              }
              if (reinforcements < 2) {
                w.enemies.push(
                  createEnemy({
                    id: `kaal_guard_${w.time}`,
                    kind: 'roof_ninja',
                    x: clamp(pcx + (Math.random() > 0.5 ? 240 : -240), w.arenaLockMinX ?? 2760, w.arenaLockMaxX ?? 3860),
                    y: 260,
                    spawnedFromWave: true,
                  }),
                );
              }
            }
          } else {
            e.aiTimer = 0.34;
            e.attackKind = 'MELEE';
            e.vx = (e.facingRight ? 1 : -1) * 165;
            gameAudio.playMeleePunch();
          }
          e.attackPattern += 1;
        }
      } else if (e.aiState === 'ATTACK') {
        e.aiTimer -= dt;

        if (e.kind === 'don_kaal' && e.slamTargetX !== undefined) {
          e.x += (e.slamTargetX - ecx) * 3.8 * dt;
          if (e.grounded && e.vy === 0 && e.aiTimer < 0.52) {
            e.slamTargetX = undefined;
            e.slamTargetY = undefined;
            gameAudio.playChiptuneExplosion();
            addTrauma(w, 0.52);
            for (const sdir of [-1, 1]) {
              pushProjectile(w, {
                idPrefix: 'msw',
                fromPlayer: false,
                kind: 'shockwave',
                x: ecx + sdir * 24,
                y: e.y + e.h - 16,
                prevX: ecx,
                prevY: e.y + e.h - 16,
                vx: sdir * 430,
                vy: 0,
                radius: 16,
                damage: 24,
                ttl: 1.5,
                color: '#ef4444',
              });
            }
          }
        }

        if (!e.hasHitThisSwing) {
          const swingReach = e.isBoss ? 72 : 52;
          const sx = e.facingRight ? e.x + e.w * 0.4 : e.x + e.w * 0.6 - swingReach;
          if (aabbOverlap(sx, e.y + 10, swingReach, e.h - 14, p.x, p.y, p.w, p.h)) {
            e.hasHitThisSwing = true;
            hurtPlayer(p, w, e.damage, e.facingRight ? 1 : -1);
          }
        }

        if (e.kind === 'iron_rhino' && Math.abs(e.vx) > 300) {
          const minArena = w.arenaLockMinX ?? 2774;
          const maxArena = (w.arenaLockMaxX ?? 3720) - e.w;
          if (e.x <= minArena + 6 || e.x >= maxArena - 6) {
            e.aiState = 'STUNNED';
            e.aiTimer = 2.2;
            e.vx = 0;
            addTrauma(w, 0.5);
            gameAudio.playChiptuneExplosion();
            addFloatingText(w, ecx, e.y - 24, 'WALL STUNNED!', '#fde047', 1.35);
          }
        }

        if (e.aiTimer <= 0 && e.aiState === 'ATTACK') {
          e.aiState = 'COOLDOWN';
          e.aiTimer = e.isBoss ? (e.phase2 ? 0.45 : 0.65) : 0.62;
          e.slamTargetX = undefined;
          e.slamTargetY = undefined;
        }
      } else if (e.aiState === 'COOLDOWN') {
        e.aiTimer -= dt;
        e.vx *= 0.85;
        if (e.aiTimer <= 0) {
          e.aiState = 'CHASE';
        }
      } else {
        const aggroRange = e.isBoss || e.spawnedFromWave ? 1300 : 580;
        const speed =
          e.kind === 'kala_cheetah'
            ? (e.phase2 ? 315 : 275)
            : e.kind === 'roof_ninja'
              ? 240
              : e.kind === 'don_kaal'
                ? e.phase2
                  ? 250
                  : 205
                : e.kind === 'viper_queen'
                  ? 185
                  : e.kind === 'iron_rhino'
                    ? (e.phase2 ? 175 : 150)
                    : e.kind === 'heavy_riot_enforcer'
                      ? 120
                      : 165;

        if (distToP < aggroRange) {
          e.aiState = 'CHASE';
          e.facingRight = dxToP >= 0;
          const preferredRange =
            e.kind === 'neon_gunner'
              ? 420
              : e.kind === 'viper_queen'
                ? 300
                : e.kind === 'iron_rhino'
                  ? 260
                  : e.isBoss
                    ? 210
                    : 68;

          const verticalDiff = Math.abs(dyToP);

          if (e.kind === 'neon_gunner') {
            if (Math.abs(dxToP) > preferredRange) {
              pursueTargetOnPlatforms(e, p, w, speed, false);
            } else if (Math.abs(dxToP) < 150 && verticalDiff < 80) {
              const retreatDir = -Math.sign(dxToP || 1);
              if (!e.grounded || hasFloorAhead(w, ecx + retreatDir * 24, e.y + e.h)) {
                e.vx = retreatDir * speed * 0.85;
              } else {
                e.vx = 0;
              }
            } else {
              e.vx = 0;
              e.aiState = 'TELEGRAPH';
              e.aiTimer = 0.44;
              e.attackKind = 'SHOOT';
              e.aimAngle = Math.atan2(pcy - (e.y + 32), pcx - (ecx + (e.facingRight ? 44 : -44)));
            }
          } else {
            const sameVerticalTier = verticalDiff < 68;
            const hybridRangedReady =
              (e.kind === 'don_kaal' || e.kind === 'viper_queen') &&
              e.jumpCooldown > 0.15 &&
              verticalDiff < 185;
            const canAttackFromHere =
              e.isBoss
                ? Math.abs(dxToP) <= preferredRange && (sameVerticalTier || hybridRangedReady)
                : Math.abs(dxToP) <= preferredRange && (sameVerticalTier || (e.kind === 'roof_ninja' && e.jumpCooldown > 0.2));

            if (!canAttackFromHere) {
              pursueTargetOnPlatforms(e, p, w, speed, true);
            } else {
              e.vx = 0;
              e.aiState = 'TELEGRAPH';
              e.aiTimer = e.isBoss ? (e.phase2 ? 0.32 : 0.4) : 0.38;
              if (e.kind === 'don_kaal') {
                const nextPat = e.phase2 ? e.attackPattern % 5 : e.attackPattern % 4;
                e.attackKind = nextPat === 1 ? 'SHOOT' : nextPat === 2 ? 'SLAM' : 'MELEE';
              } else if (e.kind === 'viper_queen') {
                const nextPat = e.attackPattern % 3;
                e.attackKind = nextPat === 0 ? 'ACID' : nextPat === 1 ? 'WHIP' : 'SUMMON';
              } else {
                e.attackKind = 'MELEE';
              }
              e.aimAngle = Math.atan2(pcy - (e.y + 34), pcx - (ecx + (e.facingRight ? 44 : -44)));
            }
          }
        } else {
          e.aiState = 'PATROL';
          if (e.vx === 0) e.vx = 80;
          if (e.x <= e.patrolMinX) e.vx = 80;
          if (e.x >= e.patrolMaxX) e.vx = -80;
          if (e.grounded && !hasFloorAhead(w, ecx + Math.sign(e.vx) * 24, e.y + e.h)) {
            e.vx = -e.vx;
          }
          e.facingRight = e.vx > 0;
        }
      }

      e.vy = Math.min(960, e.vy + getConfig('gravityFalling') * dt);
      e.x += e.vx * dt;
      const eMinX = w.arenaLockMinX ?? 0;
      const eMaxX = (w.arenaLockMaxX ?? w.levelDef.worldWidth) - e.w;
      e.x = clamp(e.x, eMinX, eMaxX);

      for (const plat of w.platforms) {
        if (plat.oneWay) continue;
        if (aabbOverlap(e.x, e.y, e.w, e.h, plat.x, plat.y, plat.width, plat.height)) {
          if (e.vx > 0) e.x = plat.x - e.w;
          else if (e.vx < 0) e.x = plat.x + plat.width;
          e.vx = 0;
        }
      }

      const prevEB = e.y + e.h;
      e.y += e.vy * dt;
      e.grounded = false;
      e.standingOnOneWay = false;
      for (const plat of w.platforms) {
        if (plat.oneWay) {
          if (
            e.dropThroughTimer <= 0 &&
            e.vy >= 0 &&
            prevEB <= plat.y + 14 &&
            aabbOverlap(e.x, e.y, e.w, e.h, plat.x, plat.y, plat.width, plat.height)
          ) {
            e.y = plat.y - e.h;
            e.vy = 0;
            e.grounded = true;
            e.standingOnOneWay = true;
          }
        } else if (
          aabbOverlap(e.x, e.y, e.w, e.h, plat.x, plat.y, plat.width, plat.height)
        ) {
          if (e.vy >= 0) {
            e.y = plat.y - e.h;
            e.vy = 0;
            e.grounded = true;
          } else {
            e.y = plat.y + plat.height;
            e.vy = 0;
          }
        }
      }

      // Void-fall guard: recover bosses back into arena; kill fallen henchmen so waves never soft-lock
      if (e.y > w.levelDef.worldHeight + 60) {
        if (e.isBoss) {
          e.x = w.levelDef.boss.spawnX;
          e.y = 320;
          e.vx = 0;
          e.vy = 0;
        } else {
          damageEnemy(e, p, w, e.hp + 999, true, 0, 0, false);
          continue;
        }
      }

      const spr = enemySpritesRef.current[e.kind];
      if (spr) {
        const cfgMap = ENEMY_SPRITE_CONFIGS[e.kind];
        let act = 'IDLE';
        if (e.hurtTimer > 0 && cfgMap.HURT) act = 'HURT';
        else if (
          e.aiState === 'TELEGRAPH' &&
          (e.attackKind === 'SHOOT' || e.attackKind === 'ACID') &&
          cfgMap.SHOOT
        ) {
          act = 'SHOOT';
        } else if (e.aiState === 'TELEGRAPH' && e.kind === 'heavy_riot_enforcer' && cfgMap.ATTACK) {
          act = 'ATTACK';
        } else if (e.aiState === 'ATTACK') {
          if (
            (e.attackKind === 'SHOOT' || e.attackKind === 'ACID') &&
            cfgMap.SHOOT
          ) {
            act = 'SHOOT';
          } else if (cfgMap.SWORD_ATTACK) act = 'SWORD_ATTACK';
          else if (cfgMap.ATTACK) act = 'ATTACK';
          else if (cfgMap.SHOOT) act = 'SHOOT';
        } else if (e.kind === 'don_kaal' && e.guardTimer > 0 && cfgMap.GUARD) {
          act = 'GUARD';
        } else if (e.aiState === 'EVADE' && cfgMap.JUMP) {
          act = 'JUMP';
        } else if (!e.grounded && cfgMap.JUMP) act = 'JUMP';
        else if (Math.abs(e.vx) > 15) {
          act = Math.abs(e.vx) > 200 && cfgMap.RUN ? 'RUN' : cfgMap.WALK ? 'WALK' : cfgMap.RUN ? 'RUN' : 'IDLE';
        }
        if (e.anim.currentAction !== act) {
          const actCfg = spr.getConfigForAction(act);
          e.anim = {currentAction: act, currentFrame: actCfg?.startFrame ?? 0, timer: 0};
        } else if (e.aiState === 'TELEGRAPH' && act === 'SHOOT') {
          e.anim = {currentAction: 'SHOOT', currentFrame: e.kind === 'neon_gunner' ? 4 : 2, timer: 0};
        } else if (e.aiState === 'TELEGRAPH' && e.kind === 'heavy_riot_enforcer' && act === 'ATTACK') {
          e.anim = {currentAction: 'ATTACK', currentFrame: 2, timer: 0};
        } else {
          e.anim = spr.getNextState(e.anim, dt);
        }
      }
    }

    let writeEnemyIdx = 0;
    for (let i = 0; i < w.enemies.length; i++) {
      const en = w.enemies[i];
      if (!(en.aiState === 'DEATH' && en.deathTimer <= 0)) {
        if (writeEnemyIdx !== i) w.enemies[writeEnemyIdx] = en;
        writeEnemyIdx++;
      }
    }
    w.enemies.length = writeEnemyIdx;

    // --- UPDATE PROJECTILES (Zero-GC Pooled Compaction) ---
    compactPoolInPlace(
      w.projectiles,
      (proj) => {
        proj.ttl -= dt;
        proj.prevX = proj.x;
        proj.prevY = proj.y;
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        if (proj.kind === 'acid') proj.vy += 380 * dt;
        if (proj.ttl <= 0) return false;

        if (proj.kind !== 'shockwave') {
          for (const plat of w.platforms) {
            if (!plat.oneWay && aabbOverlap(proj.x - 3, proj.y - 3, 6, 6, plat.x, plat.y, plat.width, plat.height)) {
              spawnParticles(w, proj.x, proj.y, proj.color, 4, 120);
              return false;
            }
          }
        }

        const pHitY = p.crouching ? p.y + 42 : p.y + 8;
        const pHitH = p.crouching ? p.h - 42 : p.h - 8;

        if (!proj.fromPlayer) {
          if (
            aabbOverlap(
              proj.x - proj.radius,
              proj.y - proj.radius,
              proj.radius * 2,
              proj.radius * 2,
              p.x,
              pHitY,
              p.w,
              pHitH,
            )
          ) {
            hurtPlayer(p, w, proj.damage, proj.vx >= 0 ? 1 : -1);
            return false;
          }
        } else {
          for (const c of w.crates) {
            if (!c.broken && aabbOverlap(proj.x - proj.radius, proj.y - proj.radius, proj.radius * 2, proj.radius * 2, c.x, c.y, c.w, c.h)) {
              c.hp -= 1;
              c.hitFlash = 0.12;
              spawnParticles(w, proj.x, proj.y, '#d97706', 6, 160);
              if (c.hp <= 0) {
                c.broken = true;
                gameAudio.playChiptuneExplosion();
                spawnDrop(w, c.drop, c.x + c.w / 2, c.y + 10, `drop_${c.id}`);
              }
              if (!proj.piercing) return false;
            }
          }

          for (const e of w.enemies) {
            if (e.aiState === 'DEATH' || proj.hitIds?.has(e.id)) continue;

            // Active NPC & Boss Projectile Dodge Reaction when player bullets approach
            const approachDx = e.x + e.w / 2 - proj.x;
            const approachDy = Math.abs(e.y + e.h / 2 - proj.y);
            if (
              !proj.armorBreak &&
              Math.sign(proj.vx) === Math.sign(approachDx) &&
              Math.abs(approachDx) > 36 &&
              Math.abs(approachDx) < 165 &&
              approachDy < e.h * 0.65
            ) {
              tryEnemyEvade(e, w, Math.sign(proj.vx) || 1, false);
            }

            if (e.aiState === 'EVADE' && e.evadeTimer > 0.08 && !proj.piercing) {
              continue;
            }

            if (
              aabbOverlap(
                proj.x - proj.radius,
                proj.y - proj.radius,
                proj.radius * 2,
                proj.radius * 2,
                e.x,
                e.y,
                e.w,
                e.h,
              )
            ) {
              proj.hitIds?.add(e.id);
              const dir = Math.sign(proj.vx) || 1;
              const isFront = (dir > 0) !== e.facingRight;
              damageEnemy(
                e,
                p,
                w,
                proj.damage,
                Boolean(proj.armorBreak),
                dir * 130,
                -80,
                isFront,
              );
              if (!proj.piercing) return false;
            }
          }
        }
        return true;
      },
      projectilePool,
    );

    // --- UPDATE SLASH ARCS, PARTICLES, AFTERIMAGES, FLOATING TEXT (Zero-GC Pooled Compaction) ---
    compactPoolInPlace(
      w.slashArcs,
      (arc) => {
        arc.ttl -= dt;
        arc.x = p.x + p.w / 2;
        arc.y = p.y + 44;
        return arc.ttl > 0;
      },
      slashArcPool,
    );

    compactPoolInPlace(
      w.particles,
      (pt) => {
        pt.ttl -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.gravity) pt.vy += pt.gravity * dt;
        if (pt.rot !== undefined && pt.vRot !== undefined) pt.rot += pt.vRot * dt;
        pt.alpha = clamp(pt.ttl / pt.maxTtl, 0, 1);
        return pt.ttl > 0;
      },
      particlePool,
    );
    compactPoolInPlace(
      w.afterimages,
      (a) => {
        a.alpha -= dt * 2.5;
        return a.alpha > 0;
      },
      afterimagePool,
    );
    compactPoolInPlace(
      w.floatingTexts,
      (ft) => {
        ft.ttl -= dt;
        ft.y += ft.vy * dt;
        return ft.ttl > 0;
      },
      floatingTextPool,
    );

    // --- FULL-SCREEN CENTERED PLAYER TRACKING CAMERA ---
    const vp = viewportRef.current;
    w.camLookAheadX = 0;
    const maxWorldCam = Math.max(0, w.levelDef.worldWidth - vp.viewW);
    let targetCamX = p.x + p.w / 2 - vp.viewW * 0.5;
    if (w.arenaLockMinX !== null && w.arenaLockMaxX !== null) {
      const span = w.arenaLockMaxX - w.arenaLockMinX;
      if (span <= vp.viewW) {
        targetCamX = clamp((w.arenaLockMinX + w.arenaLockMaxX - vp.viewW) * 0.5, 0, maxWorldCam);
      } else {
        targetCamX = clamp(targetCamX, w.arenaLockMinX, w.arenaLockMaxX - vp.viewW);
      }
    } else {
      targetCamX = clamp(targetCamX, 0, maxWorldCam);
    }
    w.camX = approach(w.camX, targetCamX, 11.5, dt);
    const targetCamY = clamp(p.y + p.h * 0.5 - vp.viewH * 0.58, 0, Math.max(0, 720 - vp.viewH));
    vp.camY = approach(vp.camY, targetCamY, 10, dt);

    const activeBoss = w.activeBossId
      ? w.enemies.find((e) => e.id === w.activeBossId)
      : null;

    const gSpec = GUN_SPECS[p.equippedGun];
    publishHud({
      hp: p.hp,
      maxHp: p.maxHp,
      gunName: gSpec.name,
      gunShort: gSpec.shortName,
      gunId: p.equippedGun,
      ammo: p.ammo[p.equippedGun],
      maxAmmo: gSpec.maxAmmo,
      swordTier: p.swordTier,
      hasKnife: p.hasKnife,
      activeMelee: p.activeMelee,
      unlockedGunsCount: p.unlockedGuns.length,
      dodgeCounterActive: p.dodgeCounterTimer > 0,
      combo: w.comboCount,
      maxCombo: w.maxCombo,
      bossName: activeBoss && activeBoss.hp > 0 ? activeBoss.name : null,
      bossTitle:
        activeBoss && activeBoss.hp > 0
          ? activeBoss.kind === 'don_kaal' && activeBoss.phase2
            ? 'SYNDICATE EMPEROR · PHASE II'
            : w.levelDef.boss.bossTitle
          : null,
      bossHp: activeBoss ? activeBoss.hp : 0,
      bossMaxHp: activeBoss ? activeBoss.maxHp : 1,
      runTimeSec: w.runTimeSec,
      stageBanner: stageBannerTimerRef.current > 0 ? w.levelDef.name : null,
      cutsceneCaption: null,
      memoryActive: false,
    });
  };

  // Helper to locate nearest floor Y beneath a character for subtle ground contact shadows
  const getGroundShadowY = (w: WorldRuntime, cx: number, bottomY: number): number | null => {
    let bestY: number | null = null;
    for (const plat of w.platforms) {
      if (plat.isWall) continue;
      if (cx >= plat.x && cx <= plat.x + plat.width && plat.y >= bottomY - 10) {
        if (bestY === null || plat.y < bestY) bestY = plat.y;
      }
    }
    return bestY;
  };

  // --- RENDER FRAME ---
  const draw = (ctx: CanvasRenderingContext2D) => {
    const vp = viewportRef.current;
    const dpr = computeAdaptiveDpr(vp.cssW, vp.cssH, qualityTierRef.current);
    const targetW = Math.max(1, Math.floor(vp.cssW * dpr));
    const targetH = Math.max(1, Math.floor(vp.cssH * dpr));
    if (ctx.canvas.width !== targetW || ctx.canvas.height !== targetH) {
      ctx.canvas.width = targetW;
      ctx.canvas.height = targetH;
    }
    const viewH = vp.viewH;
    const uniformScale = targetH / viewH;
    const viewW = targetW / uniformScale;
    vp.viewW = viewW;
    ctx.setTransform(uniformScale, 0, 0, uniformScale, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const w = worldRef.current;
    const p = playerRef.current;
    if (!w || !p) return;

    // --- WORDLESS HAND-DRAWN 3-SCENE OPENING STORY (Bazaar Twirl -> Helipad Ambush -> Moonlit Sabre Oath) ---
    if (storyStepRef.current > 0) {
      const st = storyTimerRef.current;
      const beatIndex: 1 | 2 | 3 = st < 3.6 ? 1 : st < 7.4 ? 2 : 3;
      const beatProg =
        beatIndex === 1
          ? clamp(st / 3.6, 0, 1)
          : beatIndex === 2
            ? clamp((st - 3.6) / 3.8, 0, 1)
            : clamp((st - 7.4) / 3.4, 0, 1);
      const raniSpr = raniSpriteRef.current!;
      const sheruSpr = sheruSpriteRef.current!;
      const kaalSpr = enemySpritesRef.current.don_kaal ?? null;
      const gunnerSpr = enemySpritesRef.current.neon_gunner ?? null;
      const kaalAnim: SpriteAnimationState = {
        currentAction: beatProg > 0.22 && beatProg < 0.78 ? 'SWORD_ATTACK' : 'GUARD',
        currentFrame: Math.floor(w.time * 12) % 16,
        timer: 0,
      };
      drawHyperframeStoryBeat(
        ctx,
        beatIndex,
        sheruSpr,
        p.anim,
        raniSpr,
        w.raniPos.anim,
        kaalSpr,
        kaalAnim,
        assets,
        viewW,
        viewH,
        w.time,
        beatProg,
        {donKaal: kaalSpr, neonGunner: gunnerSpr},
      );
      return;
    }

    // --- WORDLESS SHERU & RANI HAND-DRAWN HYPERFRAME MEMORY CINEMA (Between Boss Defeats) ---
    if (w.memoryTimer > 0) {
      const progress = clamp(1 - w.memoryTimer / Math.max(0.1, w.memoryTotal), 0, 1);
      drawHyperframeMemoryScene(
        ctx,
        w.memoryZoneId,
        sheruSpriteRef.current!,
        p.anim,
        raniSpriteRef.current!,
        w.raniPos.anim,
        assets,
        viewW,
        viewH,
        w.time,
        progress,
        {
          donKaal: enemySpritesRef.current.don_kaal ?? null,
          neonGunner: enemySpritesRef.current.neon_gunner ?? null,
        },
      );
      return;
    }

    // --- PEACEFUL ANIMATED GOLDEN-HOUR START BACKDROP (Full Screen Adaptive) ---
    if (gameStateRef.current.status === 'START') {
      drawPeacefulStartBackdrop(ctx, viewW, viewH, w.time, assets.bg_neon_market);
      const groundY = Math.round(viewH * 0.82);
      ctx.fillStyle = '#29150e';
      ctx.fillRect(0, groundY, viewW, viewH - groundY);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, groundY, viewW, 5);

      const sAnchorX = Math.max(16, viewW * 0.12);
      const rAnchorX = Math.min(viewW - 126, viewW * 0.88 - 110);
      drawGroundShadow(ctx, sAnchorX + 58, groundY + 2, 58, 0.36);
      sheruSpriteRef.current!.draw(ctx, p.anim, sAnchorX, groundY - 112, 116, 116, assets);

      drawGroundShadow(ctx, rAnchorX + 55, groundY + 2, 52, 0.34);
      ctx.save();
      ctx.translate(rAnchorX + 110, groundY - 108);
      ctx.scale(-1, 1);
      raniSpriteRef.current!.draw(ctx, w.raniPos.anim, 0, 0, 110, 110, assets);
      ctx.restore();
      return;
    }

    // --- ZONE 8 BESPOKE HAND-DRAWN LIBERATION FINALE CINEMA (After Don Kaal Collapse + Cage Shatter) ---
    if (w.cutsceneActive && w.cutsceneTimer >= 1.35) {
      const finaleProg = clamp((w.cutsceneTimer - 1.35) / 4.8, 0, 1);
      drawHyperframeFinaleScene(
        ctx,
        sheruSpriteRef.current!,
        p.anim,
        raniSpriteRef.current!,
        w.raniPos.anim,
        assets,
        viewW,
        viewH,
        w.time,
        finaleProg,
      );
      return;
    }

    const shakeMag = reduceMotionRef.current ? 0 : w.trauma * w.trauma * 12;
    const shakeX = shakeMag > 0.05 ? shakeMag * Math.sin(w.shakeClock * 51) : 0;
    const shakeY = shakeMag > 0.05 ? shakeMag * Math.sin(w.shakeClock * 69) * 0.72 : 0;

    // Aspect-preserving full-bleed zone sky cover fill (zero black bars or stretch!)
    const bgAsset = assets[w.levelDef.bgKey];
    if (w.levelDef.bgKey === 'bg_metro_construction') {
      drawCoverBackground(ctx, bgAsset, viewW, viewH, w.camX, 0.16, 0.24, 0.96);
    } else {
      drawCoverBackground(ctx, bgAsset, viewW, viewH, w.camX, 0.18);
    }

    drawCityMidgroundParallax(ctx, w.levelDef, w.camX, viewW, viewH, w.time);

    ctx.save();
    ctx.translate(shakeX, shakeY - vp.camY);
    const camX = w.camX;

    drawStagePropsOverlayStack(ctx, w.levelDef, camX, viewW, w.time);

    for (const plat of w.platforms) {
      if (plat.x + plat.width < camX - 80 || plat.x > camX + viewW + 80) continue;
      drawPlatform(ctx, plat, plat.x - camX, plat.y, w.levelDef.accentHex, w.time);
    }

    for (const haz of w.levelDef.hazards) {
      drawHazard(ctx, haz, camX, w.time, viewW);
    }

    if (w.arenaLockMinX !== null && w.arenaLockMaxX !== null) {
      drawArenaBarrier(ctx, w.arenaLockMinX - camX, 720, w.levelDef.accentHex, w.time, 'left');
      drawArenaBarrier(ctx, w.arenaLockMaxX - camX, 720, w.levelDef.accentHex, w.time, 'right');
    }

    // Final Zone Rani & Steel Laser Security Cage
    if (w.levelDef.id === totalLevels || w.levelDef.raniCage) {
      const rx = w.raniPos.x - camX;
      const ry = w.raniPos.y;
      if (rx > -160 && rx < viewW + 160) {
        drawGroundShadow(ctx, rx + 55, 610, 52, 0.38);
        ctx.save();
        if (!w.raniPos.facingRight) {
          ctx.translate(rx + 55, ry);
          ctx.scale(-1, 1);
          raniSpriteRef.current!.draw(ctx, w.raniPos.anim, -55, 0, 110, 110, assets);
        } else {
          raniSpriteRef.current!.draw(ctx, w.raniPos.anim, rx, ry, 110, 110, assets);
        }
        ctx.restore();

        if (!w.raniPos.cageBroken) {
          ctx.save();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 4;
          ctx.strokeRect(rx - 14, ry - 18, 134, 134);
          for (let bar = 18; bar < 120; bar += 24) {
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(rx - 14 + bar, ry - 18);
            ctx.lineTo(rx - 14 + bar, ry + 116);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // Crates
    for (const c of w.crates) {
      if (c.broken) continue;
      const cx = c.x - camX;
      if (cx < -100 || cx > viewW + 100) continue;
      drawGroundShadow(ctx, cx + c.w / 2, c.y + c.h, c.w * 0.9, 0.4);
      drawAsset(ctx, assets.wooden_crate, cx, c.y, c.w, c.h, (cCtx) => {
        cCtx.fillStyle = '#92400e';
        cCtx.fillRect(cx, c.y, c.w, c.h);
        cCtx.strokeStyle = '#fbbf24';
        cCtx.strokeRect(cx, c.y, c.w, c.h);
      });
      if (c.hitFlash > 0 && !reduceMotionRef.current) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(cx, c.y, c.w, c.h);
        ctx.globalAlpha = 1;
      }
    }

    // Pickups (Combat Knife, Ammo Box, Weapon Crate, Energy Tonic, Vitality Medkit)
    for (const item of w.pickups) {
      if (item.collected) continue;
      const ix = item.x - camX;
      if (ix < -100 || ix > viewW + 100) continue;
      const bob = item.vy === 0 ? Math.sin(w.time * 4.5 + item.bobOffset) * 4 : 0;
      const gy = getGroundShadowY(w, item.x + item.w / 2, item.y + item.h);
      if (gy !== null) {
        const dist = Math.max(0, gy - (item.y + item.h));
        drawGroundShadow(ctx, ix + item.w / 2, gy, item.w * 0.85, clamp(0.35 - dist * 0.002, 0.1, 0.35));
      }

      if (item.kind === 'knife') {
        drawCombatKnifePickup(ctx, ix, item.y + bob, item.w, item.h, w.time);
        ctx.save();
        ctx.fillStyle = '#fda4af';
        ctx.font = 'bold 10px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KNIFE', ix + item.w / 2, item.y + bob - 7);
        ctx.restore();
      } else if (item.kind === 'vitality') {
        drawVitalityMedkit(ctx, ix, item.y + bob, item.w, item.h, w.time);
        ctx.save();
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 10px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MAX HP+', ix + item.w / 2, item.y + bob - 5);
        ctx.restore();
      } else if (item.kind === 'weapon') {
        const nextGunUnlock = !p.unlockedGuns.includes('syndicate_smg')
          ? 'syndicate_smg'
          : !p.unlockedGuns.includes('heavy_shotgun')
            ? 'heavy_shotgun'
            : p.swordTier < 2
              ? 'katana'
              : !p.unlockedGuns.includes('marksman_rifle')
                ? 'marksman_rifle'
                : 'syndicate_smg';

        let badgeLabel = 'SMG';
        let badgeColor = '#38bdf8';
        if (nextGunUnlock === 'syndicate_smg') {
          drawAsset(ctx, assets.weapon_pickup, ix, item.y + bob, item.w, item.h, (cCtx) => {
            drawFirearmPickup(cCtx, 'syndicate_smg', ix, item.y + bob, item.w, item.h, w.time);
          });
        } else if (nextGunUnlock === 'heavy_shotgun') {
          badgeLabel = 'SHOTGUN';
          badgeColor = '#f97316';
          drawFirearmPickup(ctx, 'heavy_shotgun', ix, item.y + bob, item.w, item.h, w.time);
        } else if (nextGunUnlock === 'marksman_rifle') {
          badgeLabel = 'AP RIFLE';
          badgeColor = '#34d399';
          drawFirearmPickup(ctx, 'marksman_rifle', ix, item.y + bob, item.w, item.h, w.time);
        } else {
          badgeLabel = 'KATANA';
          badgeColor = '#7dd3fc';
          drawKatanaPickup(ctx, ix, item.y + bob, item.w, item.h, w.time);
        }
        ctx.save();
        ctx.fillStyle = badgeColor;
        ctx.font = 'bold 10px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(badgeLabel, ix + item.w / 2, item.y + bob - 6);
        ctx.restore();
      } else {
        const imgKey = item.kind === 'ammo' ? 'ammo_box' : 'chai_shake';
        drawAsset(ctx, assets[imgKey], ix, item.y + bob, item.w, item.h, (cCtx) => {
          cCtx.fillStyle = item.kind === 'chai' ? '#34d399' : '#fbbf24';
          cCtx.fillRect(ix, item.y + bob, item.w, item.h);
        });
      }
    }

    // Dodge Roll Afterimages (reuses single scratch SpriteAnimationState)
    for (const a of w.afterimages) {
      const ax = a.x - camX - (a.w - p.w) / 2;
      const ay = a.y - (a.h - p.h);
      ctx.save();
      ctx.globalAlpha = a.alpha * 0.55;
      SCRATCH_AFTERIMAGE_ANIM.currentAction = a.action;
      SCRATCH_AFTERIMAGE_ANIM.currentFrame = a.frame;
      SCRATCH_AFTERIMAGE_ANIM.timer = 0;
      if (!a.facingRight) {
        ctx.translate(ax + a.w / 2, ay);
        ctx.scale(-1, 1);
        sheruSpriteRef.current!.draw(ctx, SCRATCH_AFTERIMAGE_ANIM, -a.w / 2, 0, a.w, a.h, assets);
      } else {
        sheruSpriteRef.current!.draw(ctx, SCRATCH_AFTERIMAGE_ANIM, ax, ay, a.w, a.h, assets);
      }
      ctx.restore();
    }

    // Enemies & Bosses
    for (const e of w.enemies) {
      const ex = e.x - camX;
      if (ex < -220 || ex > viewW + 220) continue;
      const drawX = ex - (e.drawSize - e.w) / 2;
      const drawY = e.y - (e.drawSize - e.h);
      const telegraph = e.aiState === 'TELEGRAPH';

      const egy = getGroundShadowY(w, e.x + e.w / 2, e.y + e.h);
      if (egy !== null) {
        const hDist = Math.max(0, egy - (e.y + e.h));
        drawGroundShadow(ctx, ex + e.w / 2, egy, e.w * 1.05, clamp(0.42 - hDist * 0.002, 0.12, 0.42));
      }

      if (e.kind === 'don_kaal' && e.slamTargetX !== undefined) {
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(e.slamTargetX - camX, clamp((e.slamTargetY ?? 560) + 46, 360, 608), 54, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Red Laser Sight Telegraph for Accurate Ranged Fighters
      if (e.aimLaserActive && e.aiState === 'TELEGRAPH') {
        ctx.save();
        const barrelOffset = e.isDrone
          ? 14
          : e.kind === 'don_kaal'
            ? 52
            : 44;
        const lx = ex + e.w / 2 + (e.facingRight ? barrelOffset : -barrelOffset);
        const ly = e.y + (e.isDrone ? 20 : e.kind === 'don_kaal' ? 34 : 32);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(e.aimAngle) * 520, ly + Math.sin(e.aimAngle) * 520);
        ctx.stroke();
        ctx.restore();
      }

      if (e.isBoss && e.aiState !== 'DEATH' && (e.kind === 'don_kaal' && e.phase2 ? true : Boolean(e.auraHex))) {
        const auraColor = e.kind === 'don_kaal' ? '#ef4444' : (e.auraHex ?? '#f59e0b');
        const auraR = (e.kind === 'don_kaal' ? 68 : 56) + Math.sin(w.time * 10) * 7;
        const auraStamp = getRadialGlowStamp(auraColor, null, 'rgba(0,0,0,0)', 0.5, 128);
        drawRadialGlowStamp(ctx, auraStamp, ex + e.w / 2, e.y + e.h * 0.5, auraR, 0.3);
      }

      ctx.save();
      if (e.aiState === 'EVADE') {
        ctx.globalAlpha = 0.72;
      }

      // Expressive telegraph squash / hurt tilt / death fade (keep dedicated DEATH sheets upright!)
      if (!e.isDrone) {
        const hasDeathSheet = Boolean(ENEMY_SPRITE_CONFIGS[e.kind]?.DEATH);
        const pivotX = ex + e.w / 2;
        const pivotY = e.y + e.h;
        ctx.translate(pivotX, pivotY);
        if (e.aiState === 'DEATH') {
          if (!hasDeathSheet) {
            ctx.rotate((1 - clamp(e.deathTimer / 0.65, 0, 1)) * (e.facingRight ? -1.4 : 1.4));
          }
          ctx.globalAlpha = clamp(e.deathTimer * 2, 0.25, 1);
        } else if (e.hurtTimer > 0) {
          ctx.rotate(e.facingRight ? -0.14 : 0.14);
          ctx.scale(0.94, 1.06);
        } else if (telegraph) {
          ctx.scale(1.06, 0.93);
        }
        ctx.translate(-pivotX, -pivotY);
      }

      if (e.isDrone) {
        drawMechanicalDrone(ctx, ex, e.y, e.w, e.h, e.facingRight, w.time, telegraph);
      } else {
        const spr = enemySpritesRef.current[e.kind];
        if (spr) {
          if (!e.facingRight) {
            ctx.translate(drawX + e.drawSize / 2, drawY);
            ctx.scale(-1, 1);
            spr.draw(ctx, e.anim, -e.drawSize / 2, 0, e.drawSize, e.drawSize, assets);
          } else {
            spr.draw(ctx, e.anim, drawX, drawY, e.drawSize, e.drawSize, assets);
          }
        }
      }
      ctx.restore();
      if (e.hitFlash > 0 && !reduceMotionRef.current) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex + e.w / 2, e.y + e.h * 0.45, e.w * 0.55, e.h * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Heavy Riot Enforcer Shield Energy Rim Highlight
      if (e.kind === 'heavy_riot_enforcer' && e.aiState !== 'DEATH') {
        drawRiotEnforcerShieldVfx(ctx, ex, e.y, e.w, e.h, e.facingRight, e.shieldIntact, telegraph, w.time);
      }

      // Enemy/Boss Attack Smears & Slam Zones
      drawEnemyCombatVfx(ctx, e.kind, ex, e.y, e.w, e.h, e.facingRight, e.aiState, w.time);

      // Don Kaal Kinetic Crimson Trident Guard Barrier
      if (e.kind === 'don_kaal' && e.guardTimer > 0 && e.aiState !== 'DEATH') {
        drawDonKaalGuardBarrier(ctx, ex, e.y, e.w, e.h, e.facingRight, w.time);
      }

      if (telegraph && e.aiState !== 'DEATH') {
        ctx.save();
        ctx.strokeStyle = Math.floor(w.time * 18) % 2 === 0 ? '#ef4444' : '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ex + e.w / 2, e.y - 16, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 14px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', ex + e.w / 2, e.y - 11);
        ctx.restore();
      }

      if (e.aiState === 'STUNNED') {
        ctx.save();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STUNNED!', ex + e.w / 2, e.y - 14);
        ctx.restore();
      }

      if (!e.isBoss && e.aiState !== 'DEATH' && e.hp < e.maxHp) {
        const bw = 46;
        const bx = ex + e.w / 2 - bw / 2;
        const by = e.y - 10;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
        ctx.fillStyle = e.bleedTimer > 0 ? '#fb7185' : e.isDrone ? '#34d399' : '#ef4444';
        ctx.fillRect(bx, by, bw * (e.hp / e.maxHp), 5);
      }
    }

    // --- DRAW SHERU BHAI ---
    const pgy = getGroundShadowY(w, p.x + p.w / 2, p.y + p.h);
    if (pgy !== null) {
      const hDist = Math.max(0, pgy - (p.y + p.h));
      drawGroundShadow(ctx, p.x - camX + p.w / 2, pgy, p.w * 1.15, clamp(0.45 - hDist * 0.002, 0.14, 0.45));
    }

    const pxDraw = p.x - camX - (p.drawSize - p.w) / 2;
    const pyDraw = p.y - (p.drawSize - p.h);

    ctx.save();
    if (p.invulnTimer > 0 && p.deathTimer <= 0 && Math.floor(w.time * 22) % 2 === 0) {
      ctx.globalAlpha = 0.58;
    }

    const pPivotX = p.x - camX + p.w / 2;
    const pPivotY = p.y + p.h;
    ctx.translate(pPivotX, pPivotY);
    ctx.scale(p.squashX, p.squashY);
    ctx.translate(-pPivotX, -pPivotY);

    if (!p.facingRight) {
      ctx.translate(pxDraw + p.drawSize / 2, pyDraw);
      ctx.scale(-1, 1);
      sheruSpriteRef.current!.draw(ctx, p.anim, -p.drawSize / 2, 0, p.drawSize, p.drawSize, assets);
    } else {
      sheruSpriteRef.current!.draw(ctx, p.anim, pxDraw, pyDraw, p.drawSize, p.drawSize, assets);
    }
    ctx.restore();

    // Signature Muzzle Flash & Weapon Shock-VFX on active firing frames
    if (p.muzzleFlashTimer > 0 && p.deathTimer <= 0) {
      const {stance: shootStance} = resolveSheruShootAction(p);
      const {muzzleX, muzzleY} = getSheruGunWorldAnchors(
        p.x,
        p.y,
        p.w,
        p.h,
        p.drawSize,
        p.facingRight,
        shootStance,
        p.equippedGun,
        p.aimAngle,
      );
      drawGunshotVfx(
        ctx,
        muzzleX - camX,
        muzzleY,
        p.facingRight,
        p.equippedGun,
        p.muzzleFlashTimer,
        p.aimAngle,
        w.time,
        reduceMotionRef.current,
      );
    }

    // Sword & Knife Slash Arc VFX
    for (const arc of w.slashArcs) {
      const progress = clamp(1 - arc.ttl / Math.max(0.01, arc.maxTtl), 0, 1);
      if (arc.kind === 'KNIFE_1' || arc.kind === 'KNIFE_2') {
        drawKnifeFlurryArc(
          ctx,
          arc.x - camX,
          arc.y,
          arc.facingRight,
          arc.kind,
          progress,
        );
      } else {
        drawSwordSlashArc(
          ctx,
          arc.x - camX,
          arc.y,
          arc.facingRight,
          arc.kind,
          arc.isKatana,
          progress,
        );
      }
    }

    // Dodge-Counter Ready Rim Indicator
    if (p.dodgeCounterTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x - camX - 4, p.y - 4, p.w + 8, p.h + 8);
      ctx.restore();
    }

    // Sunglasses Glint
    if (p.glintTimer > 0) {
      ctx.save();
      const gx = p.x - camX + (p.facingRight ? p.w * 0.65 : p.w * 0.35);
      const gy = p.y + 18;
      const gSize = Math.sin((p.glintTimer / 1.5) * Math.PI) * 14;
      if (gSize > 1) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx - gSize, gy - 1.5, gSize * 2, 3);
        ctx.fillRect(gx - 1.5, gy - gSize, 3, gSize * 2);
      }
      ctx.restore();
    }

    // Viper Queen Mechanical Whip Visual
    if (w.whipVisual) {
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 5;
      ctx.setLineDash([7, 3]);
      ctx.beginPath();
      ctx.moveTo(w.whipVisual.x1 - camX, w.whipVisual.y1);
      ctx.lineTo(w.whipVisual.x2 - camX, w.whipVisual.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Projectiles & Crisp Bullet Tracers (Clamped to NEVER extend backward behind gun nozzle spawnX/Y!)
    ctx.lineCap = 'round';
    for (let i = 0; i < w.projectiles.length; i++) {
      const proj = w.projectiles[i];
      const rx = proj.x - camX;
      if (proj.kind === 'bullet' || proj.kind === 'gold_bullet') {
        const tailScale = proj.piercing ? 0.044 : 0.018;
        const rawBackX = proj.vx * tailScale;
        const rawBackY = proj.vy * tailScale;
        const speedMag = Math.max(1, Math.hypot(proj.vx, proj.vy));
        const maxTail = Math.hypot(rawBackX, rawBackY);
        const travelled =
          proj.spawnX !== undefined && proj.spawnY !== undefined
            ? Math.hypot(proj.x - proj.spawnX, proj.y - proj.spawnY)
            : maxTail;
        const len = Math.min(maxTail, travelled);
        const tx = rx - (proj.vx / speedMag) * len;
        const ty = proj.y - (proj.vy / speedMag) * len;

        ctx.strokeStyle = proj.color;
        ctx.lineWidth = proj.piercing ? 6 : 3.5;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(rx, proj.y);
        ctx.stroke();
        if (proj.piercing && len > 4) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(rx - (proj.vx / speedMag) * (len * 0.72), proj.y - (proj.vy / speedMag) * (len * 0.72));
          ctx.lineTo(rx, proj.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(rx, proj.y, Math.max(0, proj.radius), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(rx, proj.y, Math.max(0, proj.radius * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = 'butt';

    // Particles & Tumbling Brass Shell Casings (Zero per-particle save/restore for squares)
    for (let i = 0; i < w.particles.length; i++) {
      const pt = w.particles[i];
      if (pt.isShell) {
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.translate(pt.x - camX, pt.y);
        ctx.rotate(pt.rot ?? 0);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-3.5, -1.5, 7, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-2, -1.5, 3, 1.5);
        ctx.restore();
      } else {
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        const half = pt.size * 0.5;
        ctx.fillRect(pt.x - camX - half, pt.y - half, pt.size, pt.size);
      }
    }
    ctx.globalAlpha = 1;

    // Expressive Floating Damage / Pickup Callouts
    for (const ft of w.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = clamp(ft.ttl / 0.85, 0, 1);
      const pop = 1 + Math.sin(clamp((0.85 - ft.ttl) * 8, 0, Math.PI)) * 0.14;
      ctx.font = `bold ${Math.round(16 * ft.scale * pop)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
      ctx.strokeText(ft.text, ft.x - camX, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - camX, ft.y);
      ctx.restore();
    }

    ctx.restore(); // end shake

    drawForegroundAtmosphere(
      ctx,
      w.levelDef,
      w.camX,
      viewW,
      viewH,
      w.time,
      qualityTierRef.current === 2 ? 16 : qualityTierRef.current === 1 ? 8 : 4,
    );
    // Smooth live-stage blackout fade-out right before entering Zone 8 hand-drawn Finale sunrise
    if (w.cutsceneActive && w.cutsceneTimer >= 1.0 && w.cutsceneTimer < 1.35) {
      const alpha = clamp((w.cutsceneTimer - 1.0) / 0.35, 0, 1);
      ctx.save();
      ctx.fillStyle = `rgba(3, 2, 5, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    if (w.goPromptTimer > 0 && Math.floor(w.time * 6) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(viewW - 180, 102, 150, 44);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.strokeRect(viewW - 180, 102, 150, 44);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 26px "Russo One", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GO >>', viewW - 105, 125);
      ctx.restore();
    }
  };

  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  useEffect(() => {
    let raf = 0;
    const loop = (time: number) => {
      const pt = perfTrackerRef.current;
      if (
        pt.lastTs > 0 &&
        !document.hidden &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current
      ) {
        const frameMs = time - pt.lastTs;
        if (frameMs > 0 && frameMs < 120) {
          pt.emaMs = pt.emaMs * 0.92 + frameMs * 0.08;
          if (frameMs > 23) {
            pt.badFrames++;
            pt.goodFrames = 0;
          } else if (frameMs < 18.5) {
            pt.goodFrames++;
            if (pt.badFrames > 0) pt.badFrames--;
          }
          if (
            qualityTierRef.current > 0 &&
            pt.badFrames >= 55 &&
            pt.emaMs > 22 &&
            time - pt.lastTierSwitchTs > 3500
          ) {
            qualityTierRef.current = (qualityTierRef.current - 1) as 0 | 1 | 2;
            pt.badFrames = 0;
            pt.lastTierSwitchTs = time;
          } else if (
            qualityTierRef.current < 2 &&
            pt.goodFrames >= 200 &&
            pt.emaMs < 17.2 &&
            time - pt.lastTierSwitchTs > 7000
          ) {
            qualityTierRef.current = (qualityTierRef.current + 1) as 0 | 1 | 2;
            pt.goodFrames = 0;
            pt.lastTierSwitchTs = time;
          }
        }
      }
      pt.lastTs = time;

      if (inputRef.current) {
        const cancelPressed = inputRef.current.actions.cancel;
        const guardActive = performance.now() < adResumeGuardUntilRef.current;
        if (cancelPressed && !lastCancelRef.current && !isMenuAdLockedRef.current && !guardActive) {
          const currentStatus = gameStateRef.current.status;
          if (isLayoutEditorOpenRef.current) {
            setIsLayoutEditorOpen(false);
          } else if (currentStatus === 'PLAYING') {
            if (isHowToPlayOpenRef.current) {
              setIsHowToPlayOpen(false);
            } else {
              setIsGameMenuOpen((open) => !open);
            }
          } else if (currentStatus === 'START') {
            if (isHowToPlayOpenRef.current) {
              setIsHowToPlayOpen(false);
            } else {
              exitChat({}).catch(() => {});
            }
          } else if (['GAME_OVER', 'VICTORY'].includes(currentStatus)) {
            setGameState((prev) => ({...prev, status: 'START'}));
          }
        }
        lastCancelRef.current = cancelPressed;
      }

      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      const canvas = canvasRef.current;
      if (canvas) {
        if (!ctxRef.current || ctxRef.current.canvas !== canvas) {
          ctxRef.current = canvas.getContext('2d', {alpha: false});
        }
        if (ctxRef.current) drawRef.current(ctxRef.current);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [exitChat, inputRef]);

  const isMusicPlaying =
    (gameState.status === 'PLAYING' || storyStep > 0) &&
    !isGameMenuOpen &&
    !isHowToPlayOpen &&
    !isLayoutEditorOpen &&
    !bridgeState.platformPaused &&
    !bridgeState.adShowing;
  const effectiveMusicMuted =
    musicMuted || !bridgeState.platformAudioEnabled || bridgeState.adShowing;
  const activeMusicUrl = bossMusicActive ? BGM_BOSS_URL : BGM_STREET_URL;

  const isPortraitMobile =
    layoutViewportW < layoutViewportH &&
    (showTouchControls || layoutViewportW <= 768);
  const compactControlScale = getViewportCompactScale(layoutViewportH);
  const handleSaveControlLayout = (nextLayout: ControlLayoutConfig) => {
    setControlLayout(nextLayout);
    setIsLayoutEditorOpen(false);
    void playgamaBridge.saveControlLayout(nextLayout);
    showToastMessage('Layout saved!');
  };

  // Bullet pips calculation (6 compact visual pips)
  const totalPips = 6;
  const filledPips = Math.ceil((hud.ammo / Math.max(1, hud.maxAmmo)) * totalPips);
  const isLowAmmo = hud.ammo <= Math.max(2, Math.floor(hud.maxAmmo * 0.25));

  return (
    <div
      className={`fixed inset-0 overflow-hidden touch-none flex flex-col text-white select-none ${
        gameState.status === 'START' && storyStep === 0 ? 'bg-[#1a0d07]' : 'bg-[#0a0616]'
      }`}
      style={{fontFamily: getConfig('fontFamily')}}>
      {!assetsReady && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#1a0d07] text-amber-300">
          <Sparkles className="animate-spin mb-3" size={32} />
          <div className="text-lg font-bold tracking-wider">
            LOADING SHERU...
          </div>
        </div>
      )}

      <BackgroundMusic
        url={activeMusicUrl}
        isPlaying={isMusicPlaying}
        isMuted={effectiveMusicMuted}
        volume={getConfig('defaultMusicVolume')}
      />

      {/* FLOATING TRANSLUCENT WEAPON & STATUS HUD OVER 100% FULLSCREEN CANVAS */}
      {gameState.status !== 'START' && storyStep === 0 && !hud.memoryActive && (
      <header className="pointer-events-none absolute top-1 left-1.5 right-1.5 flex flex-wrap items-center justify-between gap-x-1 gap-y-1 z-20">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1 min-w-0">
          {/* HP Bar */}
          <div
            className={`pointer-events-auto min-h-[30px] sm:min-h-[36px] flex items-center gap-1 bg-slate-950/90 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs whitespace-nowrap border ${
              hud.maxHp > getConfig('maxHealth')
                ? 'border-emerald-400/70'
                : 'border-amber-500/40'
            }`}>
            <Heart size={12} className="text-rose-500 shrink-0" />
            <div className="w-10 sm:w-20 h-1.5 sm:h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-100"
                style={{width: `${clamp((hud.hp / Math.max(1, hud.maxHp)) * 100, 0, 100)}%`}}
              />
            </div>
            <span className="font-bold text-amber-200">
              {hud.hp}<span className="max-[480px]:hidden text-slate-400">/{hud.maxHp}</span>
            </span>
          </div>

          {/* Active Firearm Slot (icon + name + ammo counter + bullet pips + cycle tap) */}
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              cycleEquippedGun(1);
              canvasRef.current?.focus({preventScroll: true});
            }}
            title="Cycle Firearm (Q/E)"
            className={`pointer-events-auto min-h-[30px] sm:min-h-[36px] flex items-center gap-1 bg-slate-950/90 hover:bg-slate-800 active:scale-95 border rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-amber-300 ${
              isLowAmmo ? 'border-rose-500/80 animate-pulse' : 'border-sky-400/60'
            }`}>
            <FirearmIcon gunId={hud.gunId} size={18} />
            <div className="flex flex-col items-start leading-none">
              <div className="flex items-center gap-1">
                <span className="font-bold text-sky-300">{hud.gunShort}</span>
                <span className={`font-black ${isLowAmmo ? 'text-rose-400' : 'text-amber-300'}`}>
                  {hud.ammo}<span className="max-[480px]:hidden text-slate-400 font-semibold">/{hud.maxAmmo}</span>
                </span>
                {hud.unlockedGunsCount > 1 && (
                  <span className="text-[9px] text-sky-400 font-bold">↻</span>
                )}
              </div>
              <div className="hidden md:flex items-center gap-0.5 mt-0.5" aria-hidden>
                {Array.from({length: totalPips}).map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 h-1 rounded-sm ${
                      idx < filledPips
                        ? isLowAmmo
                          ? 'bg-rose-400'
                          : 'bg-amber-400'
                        : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </button>

          {/* Primary Melee Slot (Steel Sabre / Titanium Katana) */}
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              selectMeleeMode('sword');
              canvasRef.current?.focus({preventScroll: true});
            }}
            title="Select Sword (F/Tab)"
            className={`pointer-events-auto min-h-[30px] sm:min-h-[36px] flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs whitespace-nowrap transition-colors active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300 border ${
              hud.activeMelee === 'sword'
                ? 'bg-amber-950/90 border-amber-400 text-amber-200 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                : 'bg-slate-950/90 border-slate-700 text-slate-400 hover:bg-slate-800'
            }`}>
            <SwordIcon size={15} />
            <span className="font-bold max-[480px]:hidden">
              {hud.swordTier === 2 ? 'KATANA' : 'SABRE'}
            </span>
          </button>

          {/* Secondary Weapon Slot (Combat Knife: EMPTY or Equipped + Toggle + Drop) */}
          {!hud.hasKnife ? (
            <div className="pointer-events-auto min-h-[30px] sm:min-h-[36px] flex items-center gap-1 border border-dashed border-slate-600/80 bg-slate-950/88 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs whitespace-nowrap text-slate-400">
              <KnifeIcon size={14} />
              <span className="font-semibold max-[480px]:hidden">EMPTY</span>
            </div>
          ) : (
            <div className="pointer-events-auto flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  selectMeleeMode();
                  canvasRef.current?.focus({preventScroll: true});
                }}
                title="Toggle Combat Knife (F/Tab)"
                className={`min-h-[30px] sm:min-h-[36px] flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs whitespace-nowrap transition-colors active:scale-95 focus-visible:ring-2 focus-visible:ring-rose-300 border ${
                  hud.activeMelee === 'knife'
                    ? 'bg-rose-950/92 border-rose-400 text-rose-200 shadow-[0_0_10px_rgba(244,63,94,0.35)]'
                    : 'bg-slate-950/90 border-slate-600 text-slate-200 hover:bg-slate-800'
                }`}>
                <KnifeIcon size={15} />
                <span className="font-bold">KNIFE</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  dropEquippedKnife();
                  canvasRef.current?.focus({preventScroll: true});
                }}
                title="Drop Knife (G)"
                className="min-h-[30px] sm:min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg px-1.5 py-0.5 text-[10px] sm:text-xs font-black whitespace-nowrap bg-slate-950/90 hover:bg-rose-700/90 active:scale-95 text-rose-300 hover:text-white border border-rose-500/50 transition-colors focus-visible:ring-2 focus-visible:ring-rose-300">
                DROP
              </button>
            </div>
          )}

          {/* Score, Zone & Combo Pill */}
          <div className="pointer-events-auto min-h-[30px] sm:min-h-[36px] flex items-center gap-1 bg-slate-950/90 border border-slate-700 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs whitespace-nowrap">
            <Trophy size={11} className="text-amber-400 shrink-0" />
            <span className="font-bold text-white">{gameState.score}</span>
            <span className="text-pink-400 font-bold">Z{gameState.level}/{totalLevels}</span>
            {hud.combo > 1 && (
              <span className="text-yellow-300 font-bold">{hud.combo}x</span>
            )}
            {hud.dodgeCounterActive && (
              <span className="text-emerald-300 font-black animate-pulse">CRIT</span>
            )}
          </div>
        </div>

        {/* Top-Right Fullscreen Toggle + Exclusive Menu Button */}
        <div className="pointer-events-auto flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={isMenuAdLocked}
            data-testid="hud-fullscreen-btn"
            onClick={(e) => {
              if (isMenuAdLockedRef.current) return;
              e.currentTarget.blur();
              gameAudio.playCrispClick();
              void toggleFullscreen();
              canvasRef.current?.focus({preventScroll: true});
            }}
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Landscape'}
            aria-label={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            className="min-h-[30px] sm:min-h-[36px] min-w-[32px] sm:min-w-[36px] flex items-center justify-center gap-1 px-2 py-0.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-amber-300 border border-amber-400/50 text-[10px] sm:text-xs font-bold shadow transition-colors focus-visible:ring-2 focus-visible:ring-amber-300">
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            type="button"
            disabled={isMenuAdLocked}
            onClick={() => {
              if (isMenuAdLockedRef.current) return;
              gameAudio.playCrispClick();
              setIsGameMenuOpen(true);
            }}
            className="shrink-0 min-h-[30px] sm:min-h-[36px] flex items-center gap-1 px-2.5 sm:px-3 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-black text-[11px] sm:text-xs tracking-wide shadow transition-colors focus-visible:ring-2 focus-visible:ring-white">
            <Menu size={14} />
            <span>Menu</span>
          </button>
        </div>
      </header>
      )}

      {/* FULLSCREEN PLAYABLE CANVAS AREA (Edge-to-Edge BG Fill + Uniform Pixel Scale + Centered Camera) */}
      {assetsReady && (
        <div
          ref={canvasContainerRef}
          className="absolute inset-0 w-full h-full overflow-hidden bg-[#100814]">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            tabIndex={-1}
            onPointerDown={() => canvasRef.current?.focus({preventScroll: true})}
            className="w-full h-full block outline-none"
          />

          {gameState.status === 'PLAYING' && hud.stageBanner && (
            <div className="pointer-events-none absolute top-11 sm:top-13 left-1/2 -translate-x-1/2 z-10 px-4 py-1 rounded-full bg-slate-950/85 border border-amber-400/70 text-amber-300 text-[11px] sm:text-sm font-display tracking-wider shadow-lg whitespace-nowrap">
              {hud.stageBanner}
            </div>
          )}

          {gameState.status === 'PLAYING' && hud.bossName && !hud.cutsceneCaption && (
            <div className="pointer-events-none absolute top-10 sm:top-12 left-1/2 -translate-x-1/2 z-10 w-[72%] max-w-md bg-slate-950/85 border border-rose-500/70 rounded-lg px-3 py-1 shadow-lg">
              <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold mb-0.5">
                <span className="text-rose-400 tracking-wider">{hud.bossName}</span>
                <span className="text-slate-300 max-[400px]:hidden">{hud.bossTitle}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400 transition-all duration-100"
                  style={{width: `${clamp((hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100, 0, 100)}%`}}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ANDROID / MOBILE TWO-THUMB TOUCH CONTROLS WITH DEDICATED GUN & KNIFE LOGO MEDALLIONS */}
      {showTouchControls &&
        gameState.status === 'PLAYING' &&
        !isGameMenuOpen &&
        !isHowToPlayOpen &&
        !isLayoutEditorOpen &&
        !hud.cutsceneCaption &&
        !hud.memoryActive && (() => {
          const isCust = controlLayout.customized;
          const slotStyle = (id: keyof ControlLayoutConfig['slots']) =>
            isCust
              ? getSlotContainerStyle(
                  controlLayout.slots[id],
                  compactControlScale,
                  controlLayout.opacity,
                )
              : undefined;

          const dodgeBtn = (
            <TapButton
              touch={touchRef}
              name="dodge"
              style={slotStyle('dodge')}
              className="w-11 h-11 sm:w-13 sm:h-13 min-w-[44px] min-h-[44px] rounded-full border-2 border-emerald-300/90 bg-gradient-to-b from-emerald-600/90 to-emerald-950/90 text-white font-black text-[8px] sm:text-[9px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-[0_4px_14px_rgba(16,185,129,0.35)] shrink-0">
              <DodgeIcon size={17} />
              <span>DODGE</span>
            </TapButton>
          );

          const knifeStyle = slotStyle('knife');
          const knifeDisabledStyle = !hud.hasKnife
            ? {
                ...(knifeStyle ?? {}),
                opacity: Math.min(knifeStyle?.opacity ? Number(knifeStyle.opacity) : 0.9, 0.35),
              }
            : knifeStyle;

          const knifeBtn = (
            <TapButton
              touch={touchRef}
              name="knife"
              disabled={!hud.hasKnife}
              testId="action-knife-btn"
              title={
                hud.hasKnife
                  ? 'Combat Knife Slash (F / Tab)'
                  : 'Combat Knife Disabled (Pick up Knife first)'
              }
              style={knifeDisabledStyle}
              className={`relative w-12 h-12 sm:w-14 sm:h-14 min-w-[48px] min-h-[48px] rounded-full border-2 font-black text-[8px] sm:text-[9px] tracking-wider flex flex-col items-center justify-center gap-0.5 shrink-0 ${
                hud.hasKnife
                  ? hud.activeMelee === 'knife'
                    ? 'border-rose-200 bg-gradient-to-b from-rose-500/95 to-rose-900/95 text-white shadow-[0_0_18px_rgba(244,63,94,0.55)] ring-2 ring-rose-300/60'
                    : 'border-rose-300/90 bg-gradient-to-b from-rose-600/90 to-rose-950/90 text-white shadow-[0_4px_14px_rgba(244,63,94,0.35)]'
                  : 'border-slate-700/60 bg-slate-900/75 text-slate-500 grayscale cursor-not-allowed shadow-none'
              }`}>
              <KnifeIcon size={22} />
              <span>KNIFE</span>
            </TapButton>
          );

          const gunBtn = (
            <HoldButton
              touch={touchRef}
              name="gun"
              style={slotStyle('gun')}
              className={`relative w-14 h-14 sm:w-[62px] sm:h-[62px] min-w-[52px] min-h-[52px] rounded-full border-2 text-white font-black text-[8px] sm:text-[9px] tracking-wider flex flex-col items-center justify-center gap-0.5 shrink-0 ${
                hud.ammo > 0
                  ? 'border-sky-200 bg-gradient-to-b from-sky-500/95 via-sky-700/90 to-slate-950/95 shadow-[0_0_18px_rgba(56,189,248,0.48)]'
                  : 'border-slate-500/80 bg-gradient-to-b from-slate-700/85 to-slate-950/90 opacity-80'
              }`}>
              <FirearmIcon gunId={hud.gunId} size={25} />
              <span>SHOOT</span>
              <span
                className={`absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none border shadow ${
                  hud.ammo > 0
                    ? 'bg-amber-400 text-slate-950 border-amber-100'
                    : 'bg-rose-900 text-rose-200 border-rose-400/70'
                }`}>
                {hud.ammo}
              </span>
            </HoldButton>
          );

          const swordBtn = (
            <TapButton
              touch={touchRef}
              name="sword"
              style={slotStyle('sword')}
              className={`w-12 h-12 sm:w-14 sm:h-14 min-w-[48px] min-h-[48px] rounded-full border-2 text-white font-black text-[8px] sm:text-[9px] tracking-wider flex flex-col items-center justify-center gap-0.5 shrink-0 ${
                hud.activeMelee === 'sword'
                  ? 'border-amber-200 bg-gradient-to-b from-amber-500/95 to-orange-900/95 shadow-[0_0_16px_rgba(245,158,11,0.5)]'
                  : 'border-amber-400/75 bg-gradient-to-b from-amber-700/85 to-slate-950/90 shadow-lg'
              }`}>
              <SwordIcon size={21} />
              <span>{hud.swordTier === 2 ? 'KATANA' : 'SABRE'}</span>
            </TapButton>
          );

          const jumpBtn = (
            <HoldButton
              touch={touchRef}
              name="jump"
              style={slotStyle('jump')}
              className="w-14 h-14 sm:w-16 sm:h-16 min-w-[54px] min-h-[54px] rounded-full border-2 border-amber-100 bg-gradient-to-b from-yellow-300/95 via-amber-400/95 to-orange-600/95 text-slate-950 font-black text-[9px] sm:text-[10px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-[0_4px_18px_rgba(251,191,36,0.5)] shrink-0">
              <JumpIcon size={20} />
              <span>JUMP</span>
            </HoldButton>
          );

          if (isCust) {
            return (
              <div className="absolute inset-0 z-30 pointer-events-none">
                <FloatingStick
                  touch={touchRef}
                  radius={getConfig('stickRadiusPx')}
                  axis="xy"
                  className="w-28 h-28"
                  style={slotStyle('joystick')}
                />
                {dodgeBtn}
                {knifeBtn}
                {gunBtn}
                {swordBtn}
                {jumpBtn}
              </div>
            );
          }

          return (
            <div className="absolute inset-0 z-30 pointer-events-none">
              <FloatingStick
                touch={touchRef}
                radius={getConfig('stickRadiusPx')}
                axis="xy"
                className="left-2 sm:left-4 w-[calc(34%-10px)] max-w-[130px] sm:max-w-[160px] [@media(max-height:420px)]:max-w-[112px] h-[34%] max-h-[150px] [@media(max-height:420px)]:max-h-[112px] min-h-[96px]"
                style={{bottom: 'calc(10px + env(safe-area-inset-bottom, 0px))'}}
              />
              <div
                className="absolute right-2 sm:right-3 flex flex-col items-end gap-1.5 sm:gap-2 origin-bottom-right [@media(max-height:420px)]:scale-[0.82]"
                style={{bottom: 'calc(10px + env(safe-area-inset-bottom, 0px))'}}>
                <div className="flex items-end gap-1.5 sm:gap-2">
                  {dodgeBtn}
                  {knifeBtn}
                  {gunBtn}
                </div>
                <div className="flex items-end gap-2">
                  {swordBtn}
                  {jumpBtn}
                </div>
              </div>
            </div>
          );
        })()}

      {/* DESKTOP TACTICAL WEAPON & ACTION BUTTON BAR (Follows Saved Custom Layout if Configured) */}
      {!showTouchControls &&
        gameState.status === 'PLAYING' &&
        !isGameMenuOpen &&
        !isHowToPlayOpen &&
        !isLayoutEditorOpen &&
        !hud.cutsceneCaption && (() => {
          const isCust = controlLayout.customized;
          const slotStyle = (id: keyof ControlLayoutConfig['slots']) =>
            isCust
              ? getSlotContainerStyle(
                  controlLayout.slots[id],
                  compactControlScale,
                  controlLayout.opacity,
                )
              : undefined;

          return (
            <div
              className={
                isCust
                  ? 'pointer-events-none absolute inset-0 z-20'
                  : 'pointer-events-none absolute right-3 z-20 flex items-end gap-2'
              }
              style={
                isCust ? undefined : {bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))'}
              }>
              <button
                type="button"
                style={slotStyle('dodge')}
                onClick={(e) => {
                  e.currentTarget.blur();
                  uiControlsRef.current.dodgeTap += 1;
                  canvasRef.current?.focus({preventScroll: true});
                }}
                title="Dodge Roll (Shift / C / L)"
                className="pointer-events-auto group relative w-12 h-12 rounded-full border-2 border-emerald-400/70 bg-gradient-to-b from-emerald-900/92 to-slate-950/95 hover:border-emerald-200 active:scale-95 text-emerald-100 flex flex-col items-center justify-center shadow-lg transition-transform">
                <DodgeIcon size={18} />
                <span className="text-[8px] font-black tracking-wider">DODGE</span>
              </button>

              <button
                type="button"
                style={slotStyle('sword')}
                onClick={(e) => {
                  e.currentTarget.blur();
                  uiControlsRef.current.swordTap += 1;
                  canvasRef.current?.focus({preventScroll: true});
                }}
                title="Sabre / Katana Attack (Z / J)"
                className={`pointer-events-auto relative w-13 h-13 rounded-full border-2 active:scale-95 flex flex-col items-center justify-center shadow-lg transition-transform ${
                  hud.activeMelee === 'sword'
                    ? 'border-amber-300 bg-gradient-to-b from-amber-700/92 to-slate-950/95 text-amber-100 shadow-[0_0_14px_rgba(245,158,11,0.4)]'
                    : 'border-amber-500/60 bg-gradient-to-b from-slate-800/92 to-slate-950/95 text-amber-200 hover:border-amber-300'
                }`}>
                <SwordIcon size={21} />
                <span className="text-[8px] font-black tracking-wider">
                  {hud.swordTier === 2 ? 'KATANA' : 'SABRE'}
                </span>
              </button>

              <button
                type="button"
                disabled={!hud.hasKnife}
                aria-disabled={!hud.hasKnife || undefined}
                data-testid="action-knife-btn"
                style={
                  !hud.hasKnife
                    ? {
                        ...(slotStyle('knife') ?? {}),
                        opacity: Math.min(
                          slotStyle('knife')?.opacity
                            ? Number(slotStyle('knife')!.opacity)
                            : 0.9,
                          0.35,
                        ),
                      }
                    : slotStyle('knife')
                }
                onClick={(e) => {
                  if (!hud.hasKnife) return;
                  e.currentTarget.blur();
                  uiControlsRef.current.knifeTap += 1;
                  canvasRef.current?.focus({preventScroll: true});
                }}
                title={
                  hud.hasKnife
                    ? 'Combat Knife Slash (F / Tab)'
                    : 'Combat Knife Disabled (Pick up Knife first)'
                }
                className={`pointer-events-auto relative w-13 h-13 rounded-full border-2 flex flex-col items-center justify-center transition-transform ${
                  hud.hasKnife
                    ? hud.activeMelee === 'knife'
                      ? 'active:scale-95 shadow-lg border-rose-200 bg-gradient-to-b from-rose-700/95 to-rose-950/95 text-white shadow-[0_0_16px_rgba(244,63,94,0.5)] cursor-pointer'
                      : 'active:scale-95 shadow-lg border-rose-400/85 bg-gradient-to-b from-rose-900/90 to-slate-950/95 text-rose-100 hover:border-rose-200 cursor-pointer'
                    : 'border-slate-700/60 bg-slate-900/88 text-slate-500 grayscale cursor-not-allowed shadow-none'
                }`}>
                <KnifeIcon size={22} />
                <span className="text-[8px] font-black tracking-wider">KNIFE</span>
              </button>

              <button
                type="button"
                style={slotStyle('gun')}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  uiControlsRef.current.gunHeld = true;
                  uiControlsRef.current.gunTap += 1;
                }}
                onPointerUp={(e) => {
                  uiControlsRef.current.gunHeld = false;
                  e.currentTarget.blur();
                  canvasRef.current?.focus({preventScroll: true});
                }}
                onPointerLeave={() => {
                  uiControlsRef.current.gunHeld = false;
                }}
                onPointerCancel={() => {
                  uiControlsRef.current.gunHeld = false;
                }}
                title="Shoot Equipped Firearm (X / K)"
                className={`pointer-events-auto relative w-14 h-14 rounded-full border-2 active:scale-95 flex flex-col items-center justify-center shadow-xl transition-transform ${
                  hud.ammo > 0
                    ? 'border-sky-300 bg-gradient-to-b from-sky-700/95 via-sky-800/95 to-slate-950/95 text-white shadow-[0_0_16px_rgba(56,189,248,0.45)] hover:border-sky-100'
                    : 'border-slate-600/75 bg-gradient-to-b from-slate-800/90 to-slate-950/95 text-slate-300 opacity-80'
                }`}>
                <FirearmIcon gunId={hud.gunId} size={26} />
                <span className="text-[8px] font-black tracking-wider">SHOOT</span>
                <span
                  className={`absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full text-[9px] font-black border shadow ${
                    hud.ammo > 0
                      ? 'bg-amber-400 text-slate-950 border-amber-100'
                      : 'bg-rose-950 text-rose-200 border-rose-500/70'
                  }`}>
                  {hud.ammo}
                </span>
              </button>
            </div>
          );
        })()}

      {/* PEACEFUL WARM GOLDEN-HOUR START SCREEN WITH ANIMATED EMBLEM LOGO & STAGE SELECT */}
      {gameState.status === 'START' && storyStep === 0 && !autoStartPending && assetsReady && !isLayoutEditorOpen && (
        <MenuOverlay tone="neutral" zIndex={40}>
          <div className="w-full max-w-md max-h-[calc(100dvh-24px)] overflow-y-auto flex flex-col items-center bg-gradient-to-b from-[#2c150c]/96 via-[#3c1b0e]/95 to-[#1e0c07]/96 border-2 border-amber-300/80 rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-2.5 [@media(max-height:450px)]:gap-1.5 shadow-[0_0_52px_rgba(251,146,60,0.34)]">
            <div className="[@media(max-height:450px)]:hidden">
              <SheruLogoEmblem />
            </div>

            <div className="flex flex-col items-center">
              <h1 className="font-display text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl leading-tight text-center tracking-wide bg-gradient-to-b from-amber-50 via-amber-300 to-orange-500 bg-clip-text text-transparent drop-shadow-[0_2px_0_rgba(120,53,15,0.9)]">
                SHERU
              </h1>
              <div className="px-3.5 py-0.5 rounded-full bg-gradient-to-r from-amber-600 via-rose-600 to-orange-500 border border-amber-200/80 text-[10px] sm:text-xs font-black tracking-[0.22em] text-amber-50 shadow">
                ROAR FOR LOVE
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-amber-200 bg-amber-950/60 border border-amber-400/35 rounded-full px-3 py-0.5">
                <Trophy size={12} className="text-amber-300" />
                <span>BEST: {highScore}</span>
                <span className="text-amber-500">•</span>
                <span>UNLOCKED: Z{maxZoneUnlocked}/{totalLevels}</span>
              </div>
              <button
                type="button"
                disabled={isMenuAdLocked}
                data-testid="start-fullscreen-button"
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  void toggleFullscreen();
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-200 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed bg-amber-950/75 hover:bg-amber-900 border border-amber-400/50 rounded-full px-2.5 py-0.5 active:scale-95 transition-colors">
                {isFullscreen ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                <span>{isFullscreen ? 'EXIT FULL' : 'FULL SCREEN'}</span>
              </button>
              <button
                type="button"
                disabled={isMenuAdLocked}
                data-testid="start-layout-button"
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setIsLayoutEditorOpen(true);
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-cyan-200 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-400/50 rounded-full px-2.5 py-0.5 active:scale-95 transition-colors">
                <SlidersHorizontal size={11} />
                <span>LAYOUT</span>
              </button>
            </div>

            <p className="text-amber-100/90 text-xs sm:text-sm text-center max-w-sm leading-snug [@media(max-height:380px)]:hidden">
              Master the Sabre &amp; Combat Knife, conserve scarce gunfire for shielded elites &amp;
              save Rani from Don Kaal across {totalLevels} zones!
            </p>

            <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playConfirmSelect();
                  if (
                    !isEmbeddedPlaygamaIframe &&
                    bridgeState.platformId !== 'qa_tool' &&
                    !userOptedOutFullscreenRef.current
                  ) {
                    void requestLandscapeFullscreen();
                  }
                  if (maxZoneUnlocked > 1) {
                    startRun(maxZoneUnlocked, 0);
                  } else {
                    initGame();
                  }
                }}
                autoFocus
                data-testid="start-button"
                className="w-full min-h-[48px] [@media(max-height:450px)]:min-h-[44px] bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 hover:from-yellow-300 hover:to-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-4 py-2 rounded-xl font-black text-base sm:text-lg [@media(max-height:450px)]:text-sm tracking-wide transition-transform active:scale-95 flex items-center justify-center gap-2 shadow-lg focus-visible:ring-4 focus-visible:ring-white">
                <Play size={20} />
                <span>
                  {maxZoneUnlocked > 1 ? `CONTINUE Z${maxZoneUnlocked}` : 'START MISSION'}
                </span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="w-full min-h-[48px] [@media(max-height:450px)]:min-h-[44px] bg-[#361b12]/90 hover:bg-[#492519] disabled:opacity-50 disabled:cursor-not-allowed text-amber-200 border border-amber-400/50 px-4 py-2 rounded-xl font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-4 focus-visible:ring-amber-300">
                <HelpCircle size={18} />
                <span>HOW TO PLAY</span>
              </button>
            </div>

            {/* Responsive 8-Zone Sequential Stage Select Grid */}
            <div className="w-full grid grid-cols-4 gap-1.5" data-testid="zone-select-grid">
              {LEVELS.map((lvl, idx) => {
                const isUnlocked = lvl.id <= maxZoneUnlocked;
                const isCleared = lvl.id < maxZoneUnlocked;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={!isUnlocked || isMenuAdLocked}
                    data-testid={`zone-btn-${lvl.id}`}
                    data-unlocked={isUnlocked ? 'true' : 'false'}
                    title={
                      isUnlocked
                        ? `Play Zone ${lvl.id}: ${lvl.subtitle}`
                        : `Complete Zone ${lvl.id - 1} to unlock`
                    }
                    onClick={() => {
                      if (!isUnlocked || isMenuAdLockedRef.current) return;
                      gameAudio.playConfirmSelect();
                      if (
                        !isEmbeddedPlaygamaIframe &&
                        bridgeState.platformId !== 'qa_tool' &&
                        !userOptedOutFullscreenRef.current
                      ) {
                        void requestLandscapeFullscreen();
                      }
                      startRun(idx + 1, 0);
                    }}
                    className={`min-h-[40px] rounded-lg px-1 py-1 text-center transition-colors border focus-visible:ring-2 focus-visible:ring-amber-300 ${
                      isUnlocked
                        ? 'bg-[#24120b]/90 hover:bg-[#3c1f13] active:scale-95 border-amber-400/50 hover:border-amber-300 cursor-pointer'
                        : 'bg-slate-950/75 border-slate-700/50 opacity-60 cursor-not-allowed'
                    }`}>
                    <div
                      className={`flex items-center justify-center gap-0.5 text-[11px] font-black ${
                        isUnlocked ? 'text-amber-300' : 'text-slate-400'
                      }`}>
                      <span>Z{lvl.id}</span>
                      {!isUnlocked && <Lock size={10} className="text-slate-400" />}
                      {isCleared && <Check size={10} className="text-emerald-400" />}
                    </div>
                    <div
                      className={`text-[9px] truncate max-[400px]:hidden ${
                        isUnlocked ? 'text-amber-100/80' : 'text-slate-500'
                      }`}>
                      {isUnlocked ? lvl.subtitle : 'Locked'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* PURE SILENT OPENING CINEMATIC (Zero text overlays — only minimal Skip control) */}
      {storyStep > 0 && (
        <div className="fixed top-3 right-3 z-40 pointer-events-auto">
          <button
            type="button"
            data-testid="skip-story-button"
            onClick={() => {
              gameAudio.playConfirmSelect();
              finishStoryAndPlay();
            }}
            className="px-3.5 py-2 rounded-full bg-slate-950/90 hover:bg-slate-900 text-amber-200 border border-amber-400/60 text-xs font-bold tracking-wider active:scale-95 shadow-lg">
            SKIP &gt;&gt;
          </button>
        </div>
      )}

      {/* HYPERFRAME MEMORY FLASHBACK SKIP CONTROL */}
      {hud.memoryActive && gameState.status === 'PLAYING' && storyStep === 0 && (
        <div className="fixed top-3 right-3 z-40 pointer-events-auto">
          <button
            type="button"
            disabled={isMenuAdLocked}
            data-testid="skip-memory-button"
            onClick={() => {
              if (isMenuAdLockedRef.current) return;
              gameAudio.playConfirmSelect();
              skipActiveMemory();
            }}
            className="px-3.5 py-2 rounded-full bg-slate-950/90 hover:bg-slate-900 disabled:opacity-50 text-amber-200 border border-amber-400/60 text-xs font-bold tracking-wider active:scale-95 shadow-lg">
            SKIP &gt;&gt;
          </button>
        </div>
      )}

      {/* MOBILE PORTRAIT ONE-TAP LANDSCAPE FULLSCREEN PROMPT (Start screen only so it never overlaps gameplay buttons) */}
      {gameState.status === 'START' &&
        storyStep === 0 &&
        isPortraitMobile &&
        !isFullscreen &&
        !isLayoutEditorOpen &&
        !isMenuAdLocked &&
        bridgeState.platformId !== 'qa_tool' && (
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[45] pointer-events-auto">
            <button
              type="button"
              data-testid="landscape-launch-prompt"
              onClick={() => {
                userOptedOutFullscreenRef.current = false;
                gameAudio.playCrispClick();
                void requestLandscapeFullscreen();
              }}
              className="flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-full bg-gradient-to-r from-amber-500/95 via-amber-400/95 to-orange-400/95 text-slate-950 border border-amber-100 text-xs font-black tracking-wide shadow-[0_6px_24px_rgba(245,158,11,0.45)] active:scale-95">
              <Maximize2 size={14} />
              <span>TAP FOR FULLSCREEN LANDSCAPE</span>
            </button>
          </div>
        )}

      {/* PAUSE / GAME MENU OVERLAY (Kept mounted & hidden via CSS while ad is open so unmounting never steals focus from mobile Playgama ads) */}
      {isGameMenuOpen && !isHowToPlayOpen && !isLayoutEditorOpen && (
        <div className={bridgeState.adPhase === 'opened' ? 'hidden' : 'contents'}>
        <MenuOverlay tone="neutral" zIndex={40}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-slate-950 border-2 border-amber-500/80 rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <h2 className="font-display text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl leading-tight text-amber-400">
              GAME MENU
            </h2>

            <button
              type="button"
              autoFocus
              disabled={isMenuAdLocked}
              data-testid="menu-resume-button"
              onClick={() => {
                if (isMenuAdLockedRef.current) return;
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              className="w-full min-h-[48px] bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-yellow-300 hover:to-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-xl font-black text-base sm:text-lg [@media(max-height:450px)]:text-sm flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-4 focus-visible:ring-white">
              <Play size={18} />
              <span>RESUME</span>
            </button>

            <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
              <button
                type="button"
                disabled={isMenuAdLocked}
                data-testid="menu-try-again-button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  void runMenuAdAction(
                    'Preparing Ad for Retry...',
                    () => playgamaBridge.showInterstitial('retry_zone', 'Preparing Ad for Retry...'),
                    () => {
                      setIsGameMenuOpen(false);
                      startRun(gameStateRef.current.level, levelStartScoreRef.current);
                    },
                  );
                }}
                className="min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white border border-slate-600 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300">
                <RotateCw size={16} />
                <span>
                  {pendingMenuAction === 'Preparing Ad for Retry...'
                    ? 'Opening Ad...'
                    : 'Try Level Again'}
                </span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                data-testid="menu-quit-button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  void runMenuAdAction(
                    'Preparing Ad...',
                    () => playgamaBridge.showInterstitial('back_to_menu', 'Preparing Ad...'),
                    () => {
                      setIsGameMenuOpen(false);
                      setIsHowToPlayOpen(false);
                      setBossMusicActive(false);
                      setGameState((prev) => ({...prev, status: 'START'}));
                    },
                  );
                }}
                className="min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-rose-300 border border-rose-500/40 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-rose-300">
                <Home size={16} />
                <span>Quit to Menu</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  const muted = gameAudio.toggleMute();
                  setSfxMuted(muted);
                }}
                className="min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-amber-200 border border-slate-600 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300">
                {sfxMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                <span>SFX: {sfxMuted ? 'Off' : 'On'}</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setMusicMuted((m) => !m);
                }}
                className="min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-amber-200 border border-slate-600 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300">
                {musicMuted ? <VolumeX size={16} /> : <Activity size={16} />}
                <span>Music: {musicMuted ? 'Off' : 'On'}</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setAssistOn((a) => !a);
                }}
                className="min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-emerald-300 border border-emerald-500/40 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-emerald-300">
                <Shield size={16} />
                <span>Assist: {assistOn ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-pink-300 border border-pink-500/40 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-pink-300">
                <HelpCircle size={16} />
                <span>How to Play</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setReduceMotion((r) => !r);
                }}
                className="min-h-[44px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-sky-300 border border-sky-500/40 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-sky-300">
                <Sparkles size={16} />
                <span>Motion: {reduceMotion ? 'Calm' : 'Full'}</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  void toggleFullscreen();
                }}
                className="min-h-[44px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-amber-300 border border-amber-500/50 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300">
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                <span>{isFullscreen ? 'Exit Full' : 'Full Screen'}</span>
              </button>

              <button
                type="button"
                disabled={isMenuAdLocked}
                data-testid="menu-layout-button"
                onClick={() => {
                  if (isMenuAdLockedRef.current) return;
                  gameAudio.playCrispClick();
                  setIsLayoutEditorOpen(true);
                }}
                className="col-span-2 min-h-[44px] bg-gradient-to-r from-cyan-950/90 to-slate-800 hover:from-cyan-900 hover:to-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-cyan-200 border border-cyan-400/60 px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-2 focus-visible:ring-cyan-300">
                <SlidersHorizontal size={16} />
                <span>Customize Action Layout</span>
              </button>

              {bridgeState.isRewardedSupported && (
                <button
                  type="button"
                  disabled={isMenuAdLocked}
                  data-testid="menu-rewarded-ad-button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    void runMenuAdAction(
                      'Loading Supply Drop Ad...',
                      () => playgamaBridge.showRewarded('supply_drop', 'Loading Supply Drop Ad...'),
                      (ok) => {
                        if (ok) {
                          grantRewardedSupplyDrop();
                        } else {
                          showToastMessage('Rewarded ad unavailable — try again shortly');
                        }
                      },
                    );
                  }}
                  className="col-span-2 min-h-[44px] bg-gradient-to-r from-emerald-500/90 to-teal-400/90 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-3 py-2 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-2 focus-visible:ring-white">
                  <Sparkles size={16} />
                  <span>
                    {pendingMenuAction === 'Loading Supply Drop Ad...'
                      ? 'OPENING AD...'
                      : 'SUPPLY DROP: +50% HP & FULL AMMO (WATCH AD)'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </MenuOverlay>
        </div>
      )}

      {/* CUSTOM ACTION BUTTON LAYOUT EDITOR OVERLAY */}
      {isLayoutEditorOpen && (
        <LayoutCustomizerOverlay
          initialLayout={controlLayout}
          equippedGunId={hud.gunId}
          swordTier={hud.swordTier}
          viewportHeight={layoutViewportH}
          onSave={handleSaveControlLayout}
          onCancel={() => setIsLayoutEditorOpen(false)}
        />
      )}

      {/* SAVED LAYOUT TOAST */}
      {layoutToast && (
        <div
          data-testid="layout-saved-toast"
          className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-emerald-500/95 text-slate-950 font-black text-xs px-4 py-1.5 shadow-xl border border-emerald-200">
          {layoutToast}
        </div>
      )}

      {/* HOW TO PLAY SUB-OVERLAY */}
      {isHowToPlayOpen && (
        <div className={bridgeState.adPhase === 'opened' ? 'hidden' : 'contents'}>
        <MenuOverlay tone="neutral" zIndex={50}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-slate-950 border-2 border-pink-500/80 rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <h2 className="font-display text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl text-amber-400">
              HOW TO PLAY
            </h2>

            <button
              type="button"
              autoFocus
              disabled={isMenuAdLocked}
              onClick={() => {
                if (isMenuAdLockedRef.current) return;
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className="w-full min-h-[48px] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-4 py-2 rounded-xl font-black text-base flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-4 focus-visible:ring-white">
              <span>BACK</span>
            </button>

            <div className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs sm:text-sm text-slate-200 space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-amber-300 font-bold">Move / Crouch / Aim</span>
                <span>A-D / Arrows / Touch Stick</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-amber-300 font-bold">Jump / Double / Wall-Jump</span>
                <span>Space / JUMP Hold</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-rose-300 font-bold">Melee (Sword or Knife)</span>
                <span>Z or J (+Up / Down)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-pink-300 font-bold">Toggle / Drop Floor Knife</span>
                <span>F or Tab / G (or HUD tap)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-sky-300 font-bold">Fire Gun / Cycle Firearm</span>
                <span>X or K / Q-E (or HUD tap)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-emerald-300 font-bold">Dodge Roll (+Counter Buff!)</span>
                <span>Shift, C or L / DODGE</span>
              </div>
              <p className="text-emerald-300 pt-1 border-t border-slate-800">
                Conserve scarce gun ammo for shielded elites &amp; agile bosses—sub-NPCs don&apos;t
                drop bullets! Lead with your Sabre or Combat Knife, dodge flames &amp; grab hidden
                Energy Tonics (+35 HP) &amp; Vitality Medkits (+20 Max HP).
              </p>
            </div>
          </div>
        </MenuOverlay>
        </div>
      )}

      {/* GAME OVER OVERLAY */}
      {gameState.status === 'GAME_OVER' && (
        <div className={bridgeState.adPhase === 'opened' ? 'hidden' : 'contents'}>
        <MenuOverlay tone="danger" zIndex={40}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-slate-950 border-2 border-rose-500 rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <h2 className="font-display text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl text-rose-400">
              {gameOverBossInfo ? 'BOSS DEFEAT' : 'KNOCKED OUT'}
            </h2>
            {gameOverBossInfo && (
              <div className="px-3 py-1 rounded-full bg-rose-950/90 border border-amber-400/60 text-amber-300 text-xs font-extrabold tracking-wide text-center">
                VS {gameOverBossInfo.name} · {gameOverBossInfo.title}
              </div>
            )}
            <p className="text-slate-200 text-sm sm:text-base text-center">
              Zone {gameState.level} · Score: <strong className="text-amber-300">{gameState.score}</strong>
            </p>
            <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2">
              {bridgeState.isRewardedSupported && (
                <button
                  type="button"
                  disabled={isMenuAdLocked}
                  data-testid="gameover-rewarded-btn"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    void runMenuAdAction(
                      'Loading Second Wind Ad...',
                      () => playgamaBridge.showRewarded('second_wind', 'Loading Second Wind Ad...'),
                      (ok) => {
                        if (ok) {
                          reviveInPlace();
                        } else {
                          showToastMessage('Rewarded ad unavailable — try again shortly');
                        }
                      },
                    );
                  }}
                  className="col-span-full w-full min-h-[48px] bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-4 py-2.5 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-4 focus-visible:ring-white">
                  <Sparkles size={18} />
                  <span>
                    {pendingMenuAction === 'Loading Second Wind Ad...'
                      ? 'OPENING AD...'
                      : gameOverBossInfo
                        ? 'WATCH AD · GAIN LIFE & RESUME BOSS FIGHT'
                        : 'WATCH AD · GAIN FULL LIFE (100% HP & AMMO)'}
                  </span>
                </button>
              )}
              <button
                type="button"
                autoFocus
                disabled={isMenuAdLocked}
                data-testid="start-button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  void runMenuAdAction(
                    'Preparing Ad for Retry...',
                    () => playgamaBridge.showInterstitial('retry_zone', 'Preparing Ad for Retry...'),
                    () => {
                      retryCurrentLevel();
                    },
                  );
                }}
                className="w-full min-h-[48px] bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-4 py-2.5 rounded-xl font-black text-base flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-4 focus-visible:ring-white">
                <RotateCw size={18} />
                <span>
                  RETRY ZONE {gameState.level}
                  {bridgeState.interstitialCooldownSec > 0
                    ? ` (${bridgeState.interstitialCooldownSec}s)`
                    : ''}
                </span>
              </button>
              <button
                type="button"
                disabled={isMenuAdLocked}
                data-testid="gameover-menu-button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  void runMenuAdAction(
                    'Preparing Ad...',
                    () => playgamaBridge.showInterstitial('back_to_menu', 'Preparing Ad...'),
                    () => {
                      setGameState((prev) => ({...prev, status: 'START'}));
                    },
                  );
                }}
                className="w-full min-h-[48px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white border border-slate-600 px-4 py-2.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-300">
                <Home size={18} />
                <span>MAIN MENU</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
        </div>
      )}

      {/* VICTORY / RESCUE COMPLETE OVERLAY */}
      {gameState.status === 'VICTORY' && (
        <div className={bridgeState.adPhase === 'opened' ? 'hidden' : 'contents'}>
        <MenuOverlay tone="victory" zIndex={40}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-slate-950 border-2 border-amber-400 rounded-2xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-300 uppercase">
              <Star size={16} />
              <span>RANI RESCUED!</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl text-amber-300 text-center">
              VICTORY!
            </h2>
            <div className="w-full grid grid-cols-3 gap-2 bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Score</div>
                <div className="text-sm sm:text-base font-black text-amber-300">{gameState.score}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Max Combo</div>
                <div className="text-sm sm:text-base font-black text-pink-300">{hud.maxCombo}x</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Time</div>
                <div className="text-sm sm:text-base font-black text-emerald-300">{formatTime(hud.runTimeSec)}</div>
              </div>
            </div>
            <button
              type="button"
              autoFocus
              disabled={isMenuAdLocked}
              data-testid="start-button"
              onClick={() => {
                gameAudio.playConfirmSelect();
                void runMenuAdAction(
                  'Preparing Ad for Replay...',
                  () => playgamaBridge.showInterstitial('between_runs', 'Preparing Ad for Replay...'),
                  () => {
                    resetGame();
                  },
                );
              }}
              className="w-full min-h-[48px] bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-yellow-300 hover:to-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-4 py-2.5 rounded-xl font-black text-base flex items-center justify-center gap-2 active:scale-95 focus-visible:ring-4 focus-visible:ring-white">
              <RotateCw size={18} />
              <span>PLAY AGAIN</span>
            </button>
          </div>
        </MenuOverlay>
        </div>
      )}
    </div>
  );
}

function SheruLogoEmblem() {
  const uid = useId().replace(/:/g, '');
  const shieldBg = `${uid}-sbg`;
  const goldRim = `${uid}-grim`;
  const maneGrad = `${uid}-mane`;
  const steelGrad = `${uid}-steel`;
  return (
    <div className="relative w-[166px] h-[112px] flex items-center justify-center overflow-hidden animate-sheru-float">
      {/* Dual Sunburst Halo Rings */}
      <svg
        width="110"
        height="110"
        viewBox="0 0 110 110"
        className="absolute opacity-75 animate-sheru-halo pointer-events-none">
        <circle cx="55" cy="55" r="49" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="9 5" />
        <circle cx="55" cy="55" r="41" fill="none" stroke="#fb7185" strokeWidth="1.4" strokeDasharray="3 8" />
        <polygon points="55,1 58,9 55,14 52,9" fill="#fef08a" />
        <polygon points="55,109 58,101 55,96 52,101" fill="#fef08a" />
        <polygon points="1,55 9,52 14,55 9,58" fill="#fb923c" />
        <polygon points="109,55 101,52 96,55 101,58" fill="#fb923c" />
      </svg>

      {/* Specular Sheen Sweep */}
      <div className="pointer-events-none absolute inset-y-1 left-0 w-9 bg-gradient-to-r from-transparent via-amber-100/55 to-transparent animate-sheru-gleam z-20" />

      <svg
        width="156"
        height="104"
        viewBox="0 0 156 104"
        className="relative z-10 drop-shadow-[0_6px_18px_rgba(245,158,11,0.6)]">
        <defs>
          <radialGradient id={shieldBg} cx="50%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#7f1d1d" />
            <stop offset="55%" stopColor="#3b0f0c" />
            <stop offset="100%" stopColor="#140705" />
          </radialGradient>
          <linearGradient id={goldRim} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="35%" stopColor="#fbbf24" />
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <linearGradient id={maneGrad} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={steelGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Crossed Hero Sabre (SW -> NE) */}
        <g>
          <path d="M22 86 L124 10 L132 14 L29 90 Z" fill={`url(#${steelGrad})`} stroke="#0f172a" strokeWidth="1.5" />
          <path d="M26 87 L128 12" stroke="#fef08a" strokeWidth="1.2" opacity="0.85" />
          <path d="M26 67 L43 84 L39 88 L22 71 Z" fill={`url(#${goldRim})`} stroke="#1e293b" strokeWidth="1" />
          <circle cx="21" cy="89" r="4.5" fill={`url(#${goldRim})`} stroke="#451a03" strokeWidth="1.2" />
        </g>

        {/* Crossed Golden Pistol (NW -> SE) */}
        <g>
          <path
            d="M32 14 L106 60 L102 68 L84 57 L78 72 L67 66 L73 50 L27 22 Z"
            fill={`url(#${goldRim})`}
            stroke="#1e0b05"
            strokeWidth="1.6"
          />
          <line x1="34" y1="18" x2="96" y2="57" stroke="#fef9c3" strokeWidth="1.5" opacity="0.85" />
          <polygon points="106,62 128,74 114,72 119,82 104,70" fill="#fef08a" opacity="0.9" />
        </g>

        {/* Sculpted Beveled Heraldic Shield */}
        <path
          d="M78 5 L117 19 L112 64 C110 78 96 92 78 99 C60 92 46 78 44 64 L39 19 Z"
          fill={`url(#${shieldBg})`}
          stroke={`url(#${goldRim})`}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M78 12 L110 23 L106 62 C104 73 92 84 78 91 C64 84 52 73 50 62 L46 23 Z"
          fill="none"
          stroke="#fde68a"
          strokeWidth="1"
          opacity="0.55"
        />
        <circle cx="46" cy="23" r="2" fill="#fef08a" />
        <circle cx="110" cy="23" r="2" fill="#fef08a" />

        {/* Layered Roaring Lion Flame Mane */}
        <polygon
          points="78,13 86,21 97,17 97,29 107,33 100,43 106,54 95,58 92,70 78,76 64,70 61,58 50,54 56,43 49,33 59,29 59,17 70,21"
          fill={`url(#${maneGrad})`}
          stroke="#451a03"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <polygon
          points="78,20 90,27 94,42 87,58 78,65 69,58 62,42 66,27"
          fill="#92400e"
          opacity="0.32"
        />

        {/* Pointed Royal Ears */}
        <polygon points="59,22 67,27 61,34" fill="#fde047" stroke="#78350f" strokeWidth="1" />
        <polygon points="97,22 89,27 95,34" fill="#fde047" stroke="#78350f" strokeWidth="1" />

        {/* Sculpted Lion Face & Brow */}
        <path
          d="M78 24 L91 31 L90 49 L85 59 L78 63 L71 59 L66 49 L65 31 Z"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="1.2"
        />
        {/* Royal Forehead Gem */}
        <polygon points="78,25 81,29 78,33 75,29" fill="#e11d48" stroke="#fef08a" strokeWidth="0.8" />

        {/* Sleek Aviator Sunglasses + Chrome Reflections */}
        <path d="M62 34 L76 34 L74 44 L64 43 Z" fill="#09090b" stroke="#fbbf24" strokeWidth="1.4" />
        <path d="M80 34 L94 34 L92 43 L82 44 Z" fill="#09090b" stroke="#fbbf24" strokeWidth="1.4" />
        <path d="M75 35 H81" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="65" y1="36" x2="71" y2="39" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
        <line x1="83" y1="36" x2="89" y2="39" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />

        {/* Ruby Nose Crest, Snout & Roaring Fang Jaw */}
        <polygon points="74,46 82,46 78,51" fill="#be123c" />
        <path d="M70 54 Q78 51 86 54 Q78 61 70 54 Z" fill="#1c0a05" />
        <polygon points="72,54 74,58 75.5,54" fill="#ffffff" />
        <polygon points="80.5,54 82,58 84,54" fill="#ffffff" />
        <path d="M74 61 L78 68 L82 61" fill="#f59e0b" />
      </svg>
    </div>
  );
}
