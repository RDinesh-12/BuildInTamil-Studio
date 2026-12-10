import {
  drawDonKaalGuardBarrier,
  drawGroundShadow,
  drawKnifeFlurryArc,
  drawSwordSlashArc,
} from './ProceduralSprites';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {
  drawRadialGlowStamp,
  getCachedLinearGradient,
  getCachedSilhouette,
  getCachedSprite,
  getRadialGlowStamp,
} from './utils/RenderCache';

/**
 * Multi-Scene Hyperframe Action-Cinema Renderer for SHERU.
 * Combines 2D foot-anchored squash/stretch, lean tilts, spinning twirl arcs,
 * dash afterimages, sword/knife slash VFX, camera punch-zooms/shakes, and
 * bespoke hand-drawn 16:9 illustrations across Intro Beats 1-3, Zones 1-7 Boss
 * Memories, and the Zone 8 Sunrise Liberation Finale.
 */

export type MemoryFxKind =
  | 'marigold_sunset'
  | 'monsoon_rain'
  | 'fireworks'
  | 'station_steam'
  | 'lotus_fireflies'
  | 'storm_ambush'
  | 'dawn_embers'
  | 'moonlit_oath'
  | 'rescue_sunrise';

interface CameraRig {
  zoom0: number;
  zoom1: number;
  panX0: number;
  panX1: number;
  panY0: number;
  panY1: number;
  shakeAmp?: number;
}

interface ActorChoreo {
  sheruFrac0: number;
  sheruFrac1: number;
  sheruFaceRight: boolean;
  raniFrac0: number;
  raniFrac1: number;
  raniFaceRight: boolean;
  floorFrac: number;
  scaleMult?: number;
  raniFadeOut?: boolean;
  cameoDonKaal?: boolean;
}

export interface MemorySceneProfile {
  zoneId: number;
  bgKey: string;
  durationSec: number;
  fallbackStops: [string, string, string];
  tintRgba: string;
  vignetteEdgeRgba: string;
  hairlineColor: string;
  fxKind: MemoryFxKind;
  cam: CameraRig;
  actors: ActorChoreo;
}

export interface CutsceneEnemyCast {
  donKaal?: SpriteRenderer | null;
  neonGunner?: SpriteRenderer | null;
}

export interface AfterimageEcho {
  dx: number;
  dy: number;
  alpha: number;
}

export interface ActorTransformSpec {
  footX: number;
  floorY: number;
  liftY?: number;
  size: number;
  facingRight: boolean;
  scaleX?: number;
  scaleY?: number;
  tiltRad?: number;
  twirlAngle?: number;
  alpha?: number;
  auraColor?: string;
  glintStrength?: number;
  afterimages?: AfterimageEcho[];
}

export const MEMORY_SCENE_KEYS: Record<number, string> = {
  1: 'mem_scene_1',
  2: 'mem_scene_2',
  3: 'mem_scene_3',
  4: 'mem_scene_4',
  5: 'mem_scene_5',
  6: 'mem_scene_6',
  7: 'mem_scene_7',
};

const MEMORY_PROFILES: Record<number, MemorySceneProfile> = {
  1: {
    zoneId: 1,
    bgKey: 'mem_scene_1',
    durationSec: 4.8,
    fallbackStops: ['#3b1230', '#c2410c', '#1c0f0a'],
    tintRgba: 'rgba(251, 146, 60, 0.14)',
    vignetteEdgeRgba: 'rgba(24, 9, 14, 0.72)',
    hairlineColor: 'rgba(251, 191, 36, 0.45)',
    fxKind: 'marigold_sunset',
    cam: {zoom0: 1.03, zoom1: 1.16, panX0: -0.24, panX1: 0.22, panY0: 0.08, panY1: -0.12},
    actors: {
      sheruFrac0: 0.24,
      sheruFrac1: 0.43,
      sheruFaceRight: true,
      raniFrac0: 0.68,
      raniFrac1: 0.52,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.02,
    },
  },
  2: {
    zoneId: 2,
    bgKey: 'mem_scene_2',
    durationSec: 4.8,
    fallbackStops: ['#0f293a', '#164e63', '#0b131e'],
    tintRgba: 'rgba(56, 189, 248, 0.10)',
    vignetteEdgeRgba: 'rgba(6, 15, 24, 0.76)',
    hairlineColor: 'rgba(245, 158, 11, 0.42)',
    fxKind: 'monsoon_rain',
    cam: {zoom0: 1.04, zoom1: 1.17, panX0: 0.2, panX1: -0.16, panY0: -0.08, panY1: 0.08},
    actors: {
      sheruFrac0: 0.22,
      sheruFrac1: 0.44,
      sheruFaceRight: true,
      raniFrac0: 0.58,
      raniFrac1: 0.54,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.0,
    },
  },
  3: {
    zoneId: 3,
    bgKey: 'mem_scene_3',
    durationSec: 4.8,
    fallbackStops: ['#090b28', '#311042', '#170a1c'],
    tintRgba: 'rgba(244, 114, 182, 0.11)',
    vignetteEdgeRgba: 'rgba(10, 7, 22, 0.72)',
    hairlineColor: 'rgba(244, 114, 182, 0.45)',
    fxKind: 'fireworks',
    cam: {zoom0: 1.03, zoom1: 1.15, panX0: -0.10, panX1: 0.12, panY0: 0.22, panY1: -0.26},
    actors: {
      sheruFrac0: 0.34,
      sheruFrac1: 0.43,
      sheruFaceRight: true,
      raniFrac0: 0.60,
      raniFrac1: 0.53,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.02,
    },
  },
  4: {
    zoneId: 4,
    bgKey: 'mem_scene_4',
    durationSec: 4.9,
    fallbackStops: ['#382817', '#854d0e', '#1c1917'],
    tintRgba: 'rgba(253, 224, 71, 0.12)',
    vignetteEdgeRgba: 'rgba(24, 16, 10, 0.74)',
    hairlineColor: 'rgba(253, 224, 71, 0.48)',
    fxKind: 'station_steam',
    cam: {zoom0: 1.05, zoom1: 1.18, panX0: -0.26, panX1: 0.20, panY0: -0.05, panY1: 0.06},
    actors: {
      sheruFrac0: 0.28,
      sheruFrac1: 0.54,
      sheruFaceRight: true,
      raniFrac0: 0.72,
      raniFrac1: 0.63,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 0.99,
    },
  },
  5: {
    zoneId: 5,
    bgKey: 'mem_scene_5',
    durationSec: 4.8,
    fallbackStops: ['#0d242a', '#24234a', '#0c1317'],
    tintRgba: 'rgba(52, 211, 153, 0.09)',
    vignetteEdgeRgba: 'rgba(8, 14, 22, 0.72)',
    hairlineColor: 'rgba(167, 243, 208, 0.42)',
    fxKind: 'lotus_fireflies',
    cam: {zoom0: 1.04, zoom1: 1.16, panX0: 0.14, panX1: -0.14, panY0: 0.20, panY1: -0.20},
    actors: {
      sheruFrac0: 0.34,
      sheruFrac1: 0.44,
      sheruFaceRight: true,
      raniFrac0: 0.64,
      raniFrac1: 0.54,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.0,
    },
  },
  6: {
    zoneId: 6,
    bgKey: 'mem_scene_6',
    durationSec: 5.1,
    fallbackStops: ['#0f172a', '#450a0a', '#050811'],
    tintRgba: 'rgba(220, 38, 38, 0.13)',
    vignetteEdgeRgba: 'rgba(6, 5, 14, 0.80)',
    hairlineColor: 'rgba(248, 113, 113, 0.48)',
    fxKind: 'storm_ambush',
    cam: {
      zoom0: 1.04,
      zoom1: 1.19,
      panX0: -0.12,
      panX1: 0.08,
      panY0: 0.10,
      panY1: -0.16,
      shakeAmp: 2.4,
    },
    actors: {
      sheruFrac0: 0.24,
      sheruFrac1: 0.46,
      sheruFaceRight: true,
      raniFrac0: 0.34,
      raniFrac1: 0.26,
      raniFaceRight: true,
      floorFrac: 0.875,
      scaleMult: 1.03,
      cameoDonKaal: true,
    },
  },
  7: {
    zoneId: 7,
    bgKey: 'mem_scene_7',
    durationSec: 5.0,
    fallbackStops: ['#3b0d1f', '#b45309', '#14080e'],
    tintRgba: 'rgba(251, 146, 60, 0.16)',
    vignetteEdgeRgba: 'rgba(18, 8, 12, 0.74)',
    hairlineColor: 'rgba(251, 191, 36, 0.55)',
    fxKind: 'dawn_embers',
    cam: {zoom0: 1.03, zoom1: 1.18, panX0: -0.22, panX1: 0.20, panY0: 0.12, panY1: -0.18},
    actors: {
      sheruFrac0: 0.18,
      sheruFrac1: 0.52,
      sheruFaceRight: true,
      raniFrac0: 0.64,
      raniFrac1: 0.72,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.04,
      raniFadeOut: true,
    },
  },
};

const STORY_PROFILES: Record<1 | 2 | 3, MemorySceneProfile> = {
  1: {
    zoneId: 0,
    bgKey: 'intro_scene_1',
    durationSec: 3.6,
    fallbackStops: ['#2b1138', '#c2410c', '#24100d'],
    tintRgba: 'rgba(251, 146, 60, 0.10)',
    vignetteEdgeRgba: 'rgba(14, 6, 12, 0.72)',
    hairlineColor: 'rgba(251, 191, 36, 0.45)',
    fxKind: 'marigold_sunset',
    cam: {zoom0: 1.02, zoom1: 1.15, panX0: -0.16, panX1: 0.14, panY0: 0.04, panY1: -0.06},
    actors: {
      sheruFrac0: 0.24,
      sheruFrac1: 0.44,
      sheruFaceRight: true,
      raniFrac0: 0.72,
      raniFrac1: 0.53,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.06,
    },
  },
  2: {
    zoneId: 0,
    bgKey: 'intro_scene_2',
    durationSec: 3.8,
    fallbackStops: ['#070514', '#450a0a', '#090710'],
    tintRgba: 'rgba(220, 38, 38, 0.12)',
    vignetteEdgeRgba: 'rgba(5, 4, 12, 0.78)',
    hairlineColor: 'rgba(248, 113, 113, 0.50)',
    fxKind: 'storm_ambush',
    cam: {zoom0: 1.04, zoom1: 1.17, panX0: 0.12, panX1: -0.08, panY0: 0.08, panY1: -0.10, shakeAmp: 2.8},
    actors: {
      sheruFrac0: 0.18,
      sheruFrac1: 0.34,
      sheruFaceRight: true,
      raniFrac0: 0.48,
      raniFrac1: 0.64,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.05,
    },
  },
  3: {
    zoneId: 0,
    bgKey: 'intro_scene_3',
    durationSec: 3.4,
    fallbackStops: ['#070a1c', '#311042', '#0b0812'],
    tintRgba: 'rgba(251, 191, 36, 0.09)',
    vignetteEdgeRgba: 'rgba(6, 5, 14, 0.76)',
    hairlineColor: 'rgba(251, 191, 36, 0.58)',
    fxKind: 'moonlit_oath',
    cam: {zoom0: 1.02, zoom1: 1.18, panX0: -0.08, panX1: 0.02, panY0: 0.12, panY1: -0.14},
    actors: {
      sheruFrac0: 0.24,
      sheruFrac1: 0.50,
      sheruFaceRight: true,
      raniFrac0: 0.50,
      raniFrac1: 0.50,
      raniFaceRight: false,
      floorFrac: 0.875,
      scaleMult: 1.08,
    },
  },
};

const FINALE_PROFILE: MemorySceneProfile = {
  zoneId: 8,
  bgKey: 'finale_scene_1',
  durationSec: 4.8,
  fallbackStops: ['#1e1b4b', '#b91c1c', '#451a03'],
  tintRgba: 'rgba(251, 191, 36, 0.11)',
  vignetteEdgeRgba: 'rgba(14, 6, 12, 0.68)',
  hairlineColor: 'rgba(253, 224, 71, 0.62)',
  fxKind: 'rescue_sunrise',
  cam: {zoom0: 1.05, zoom1: 1.17, panX0: 0.0, panX1: 0.0, panY0: 0.10, panY1: -0.10},
  actors: {
    sheruFrac0: 0.22,
    sheruFrac1: 0.45,
    sheruFaceRight: true,
    raniFrac0: 0.76,
    raniFrac1: 0.54,
    raniFaceRight: false,
    floorFrac: 0.875,
    scaleMult: 1.06,
  },
};

export function getStorySceneCue(beatIndex: 1 | 2 | 3): 'calm' | 'storm' | 'action' {
  if (beatIndex === 2) return 'storm';
  if (beatIndex === 3) return 'action';
  return 'calm';
}

export function getMemorySceneCue(
  zoneId: number,
): 'calm' | 'fireworks' | 'storm' | 'action' {
  if (zoneId === 3) return 'fireworks';
  if (zoneId === 6) return 'storm';
  if (zoneId === 7) return 'action';
  return 'calm';
}

export function getMemoryProfile(zoneId: number): MemorySceneProfile {
  return MEMORY_PROFILES[zoneId] ?? MEMORY_PROFILES[1];
}

export function getMemoryChoreography(
  zoneId: number,
  progress: number,
): {sheruAction: string; sheruRate: number; raniAction: string; raniRate: number} {
  switch (zoneId) {
    case 1:
      if (progress < 0.34) return {sheruAction: 'RUN', sheruRate: 1.0, raniAction: 'WALK', raniRate: 1.05};
      if (progress < 0.74) return {sheruAction: 'JUMP', sheruRate: 0.9, raniAction: 'JUMP', raniRate: 1.1};
      return {sheruAction: 'IDLE', sheruRate: 0.85, raniAction: 'IDLE', raniRate: 0.85};
    case 2:
      if (progress < 0.35) return {sheruAction: 'RUN', sheruRate: 1.05, raniAction: 'JUMP', raniRate: 1.0};
      if (progress < 0.62) return {sheruAction: 'DODGE_ROLL', sheruRate: 1.0, raniAction: 'JUMP', raniRate: 1.0};
      return {sheruAction: 'IDLE', sheruRate: 0.85, raniAction: 'IDLE', raniRate: 0.9};
    case 3:
      if (progress < 0.32) return {sheruAction: 'JUMP', sheruRate: 0.9, raniAction: 'JUMP', raniRate: 1.0};
      if (progress < 0.72) return {sheruAction: 'SWORD_ATTACK', sheruRate: 1.05, raniAction: 'JUMP', raniRate: 1.1};
      return {sheruAction: 'IDLE', sheruRate: 0.85, raniAction: 'IDLE', raniRate: 0.85};
    case 4:
      if (progress < 0.35) return {sheruAction: 'JUMP', sheruRate: 1.0, raniAction: 'WALK', raniRate: 0.9};
      if (progress < 0.70) return {sheruAction: 'RUN', sheruRate: 1.0, raniAction: 'JUMP', raniRate: 1.1};
      return {sheruAction: 'IDLE', sheruRate: 0.85, raniAction: 'IDLE', raniRate: 0.85};
    case 5:
      if (progress < 0.45) return {sheruAction: 'SWORD_ATTACK', sheruRate: 0.85, raniAction: 'WALK', raniRate: 0.85};
      if (progress < 0.72) return {sheruAction: 'KNIFE_SLASH', sheruRate: 0.85, raniAction: 'JUMP', raniRate: 0.9};
      return {sheruAction: 'IDLE', sheruRate: 0.8, raniAction: 'IDLE', raniRate: 0.8};
    case 6:
      if (progress < 0.32) return {sheruAction: 'DODGE_ROLL', sheruRate: 1.1, raniAction: 'JUMP', raniRate: 1.0};
      if (progress < 0.56) return {sheruAction: 'GROUND_SLIDE', sheruRate: 1.0, raniAction: 'JUMP', raniRate: 0.95};
      if (progress < 0.84) return {sheruAction: 'SWORD_ATTACK', sheruRate: 1.1, raniAction: 'IDLE', raniRate: 0.9};
      return {sheruAction: 'IDLE', sheruRate: 0.9, raniAction: 'IDLE', raniRate: 0.9};
    case 7:
    default:
      if (progress < 0.44) return {sheruAction: 'RUN', sheruRate: 1.2, raniAction: 'IDLE', raniRate: 0.85};
      if (progress < 0.82) return {sheruAction: 'AERIAL_UPPERCUT', sheruRate: 1.05, raniAction: 'JUMP', raniRate: 0.9};
      return {sheruAction: 'IDLE', sheruRate: 0.9, raniAction: 'IDLE', raniRate: 0.85};
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const u = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}

/**
 * Samples a SpriteRenderer action smoothly across [startFrame .. endFrame] from
 * a phase progress [0..1] so switching actions never carries over a frozen old frame.
 */
function sampleAction(
  spr: SpriteRenderer,
  action: string,
  phase01: number,
  cycles = 1,
  loop = true,
): SpriteAnimationState {
  const cfg = spr.getConfigForAction(action) ?? spr.getConfigForAction('IDLE');
  if (!cfg) return {currentAction: 'IDLE', currentFrame: 0, timer: 0};
  const startF = Math.max(0, cfg.startFrame ?? 0);
  const endF = Math.min(cfg.totalFrames - 1, cfg.endFrame ?? cfg.totalFrames - 1);
  const span = Math.max(1, endF - startF + 1);
  const raw = clamp01(phase01) * Math.max(0.25, cycles);
  const cyc = loop ? raw % 1 : Math.min(0.999, raw);
  const currentFrame = startF + Math.min(span - 1, Math.floor(cyc * span));
  return {currentAction: action, currentFrame, timer: 0};
}

/** Foot-anchored transform actor drawer supporting squash/stretch, tilt, 360 twirls, echoes & glints. */
function drawTransformedActor(
  ctx: CanvasRenderingContext2D,
  spr: SpriteRenderer,
  anim: SpriteAnimationState,
  assets: Record<string, HTMLImageElement | null>,
  spec: ActorTransformSpec,
  time: number,
) {
  const liftY = spec.liftY ?? 0;
  const scaleX = spec.scaleX ?? 1;
  const scaleY = spec.scaleY ?? 1;
  const tiltRad = spec.tiltRad ?? 0;
  const baseAlpha = spec.alpha ?? 1;
  if (baseAlpha <= 0.01) return;

  // Dynamic twirl foreshortening & circular sway (keeps silhouette full-bodied, never skinny sliver)
  let twirlScale = 1;
  let twirlSwayX = 0;
  let effectiveRight = spec.facingRight;
  if (spec.twirlAngle !== undefined) {
    const c = Math.cos(spec.twirlAngle);
    effectiveRight = c >= 0 ? spec.facingRight : !spec.facingRight;
    twirlScale = Math.max(0.48, Math.abs(c));
    twirlSwayX = Math.sin(spec.twirlAngle) * spec.size * 0.06;
  }
  const drawCenterFootX = spec.footX + twirlSwayX;

  // Contact shadow shrinks gently during aerial leaps
  const shadowScale = clamp(1 + liftY / 260, 0.36, 1.0);
  drawGroundShadow(
    ctx,
    drawCenterFootX,
    spec.floorY + 2,
    spec.size * 0.44 * shadowScale,
    0.36 * shadowScale * baseAlpha,
  );

  // Ghost dash afterimages trailing fast action lunges
  if (spec.afterimages && spec.afterimages.length > 0) {
    for (const echo of spec.afterimages) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * echo.alpha;
      ctx.translate(drawCenterFootX + echo.dx, spec.floorY + liftY + echo.dy);
      ctx.rotate(tiltRad * 0.8);
      ctx.scale((effectiveRight ? 1 : -1) * scaleX * twirlScale, scaleY);
      spr.draw(ctx, anim, -spec.size * 0.5, -spec.size + 6, spec.size, spec.size, assets);
      ctx.restore();
    }
  }

  // Radiant energy aura halo anchored behind actor
  if (spec.auraColor) {
    const rad = spec.size * 0.62;
    const auraStamp = getRadialGlowStamp(spec.auraColor, null, 'rgba(0,0,0,0)', 0.5, 128);
    drawRadialGlowStamp(
      ctx,
      auraStamp,
      drawCenterFootX,
      spec.floorY + liftY - spec.size * 0.5,
      rad,
      baseAlpha * (0.48 + 0.16 * Math.sin(time * 9)),
    );
  }

  // Main actor transformed cleanly from foot contact point
  ctx.save();
  ctx.globalAlpha = baseAlpha;
  ctx.translate(drawCenterFootX, spec.floorY + liftY);
  ctx.rotate(tiltRad);
  ctx.scale((effectiveRight ? 1 : -1) * scaleX * twirlScale, scaleY);
  spr.draw(ctx, anim, -spec.size * 0.5, -spec.size + 6, spec.size, spec.size, assets);
  ctx.restore();

  // Iconic Sheru cross-star sunglasses gleam
  if (spec.glintStrength && spec.glintStrength > 0.05) {
    ctx.save();
    const dir = effectiveRight ? 1 : -1;
    const gx = drawCenterFootX + dir * spec.size * 0.09;
    const gy = spec.floorY + liftY - spec.size * 0.72;
    const gLen = spec.size * 0.14 * spec.glintStrength;
    ctx.globalAlpha = clamp01(spec.glintStrength) * baseAlpha;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx - gLen, gy - 1.5, gLen * 2, 3);
    ctx.fillRect(gx - 1.5, gy - gLen, 3, gLen * 2);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Kinetic starburst flash + ground shockwave ellipse on blade clashes & hard landings. */
function drawImpactBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  maxRadius: number,
  phase01: number,
  coreCol = '#fef08a',
  ringCol = '#f97316',
) {
  if (phase01 <= 0 || phase01 >= 1) return;
  const fade = Math.sin(phase01 * Math.PI);
  ctx.save();
  ctx.globalAlpha = fade;
  const r = maxRadius * (0.35 + phase01 * 0.85);
  const burstStamp = getRadialGlowStamp(coreCol, ringCol, 'rgba(0,0,0,0)', 0.62, 128);
  drawRadialGlowStamp(ctx, burstStamp, x, y, r);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2, r * 0.24), 0, Math.PI * 2);
  ctx.fill();

  // Sharp anime clash spikes in a single batched path
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    ctx.moveTo(x + Math.cos(a) * (r * 0.2), y + Math.sin(a) * (r * 0.2));
    ctx.lineTo(x + Math.cos(a) * (r * 1.18), y + Math.sin(a) * (r * 1.18));
  }
  ctx.stroke();
  ctx.restore();
}

function drawShockwaveDust(
  ctx: CanvasRenderingContext2D,
  cx: number,
  floorY: number,
  phase01: number,
  color = 'rgba(253, 224, 71, 0.55)',
) {
  if (phase01 <= 0 || phase01 >= 1) return;
  ctx.save();
  ctx.globalAlpha = (1 - phase01) * 0.8;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, 4 * (1 - phase01));
  ctx.beginPath();
  ctx.ellipse(cx, floorY + 2, 18 + phase01 * 92, 5 + phase01 * 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  intensity: number,
  time: number,
  color = 'rgba(254, 240, 138, 0.28)',
) {
  if (intensity <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp01(intensity);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 16; i++) {
    const y = h * (0.14 + ((i * 47) % 72) * 0.01);
    const len = 85 + (i % 4) * 55;
    const x = ((i * 213 + time * 1850) % (w + len * 2)) - len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

/** Swirling rose-gold celebration petals & motion ribbons (inspired by Reference Short twirl). */
function drawTwirlRibbons(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  phase01: number,
  time: number,
) {
  const alpha = Math.sin(clamp01(phase01) * Math.PI);
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha * 0.85;
  for (let r = 0; r < 2; r++) {
    ctx.strokeStyle = r === 0 ? '#f472b6' : '#fde047';
    ctx.lineWidth = r === 0 ? 4 : 2.6;
    ctx.beginPath();
    const baseA = time * 8 + r * Math.PI;
    ctx.ellipse(cx, cy, size * 0.44, size * 0.13, -0.18 + r * 0.36, baseA, baseA + Math.PI * 1.35);
    ctx.stroke();
  }
  for (let p = 0; p < 6; p++) {
    const a = time * 5.2 + (p / 6) * Math.PI * 2;
    const px = cx + Math.cos(a) * size * 0.46;
    const py = cy + Math.sin(a) * size * 0.16 - phase01 * 28;
    ctx.fillStyle = p % 2 === 0 ? '#fb7185' : '#fef08a';
    ctx.beginPath();
    ctx.ellipse(px, py, 5, 2.8, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeartSparkHalo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  alpha: number,
  time: number,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const stamp = getRadialGlowStamp(
    'rgba(251, 113, 133, 0.72)',
    'rgba(253, 224, 71, 0.25)',
    'rgba(0,0,0,0)',
    0.55,
    128,
  );
  drawRadialGlowStamp(ctx, stamp, cx, cy, 46);
  for (let s = 0; s < 6; s++) {
    const a = time * 2.2 + (s / 6) * Math.PI * 2;
    const dist = 16 + Math.sin(time * 4 + s) * 6;
    ctx.fillStyle = s % 2 === 0 ? '#fda4af' : '#fef08a';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCaptureBeamCage(
  ctx: CanvasRenderingContext2D,
  cx: number,
  floorY: number,
  liftY: number,
  size: number,
  alpha: number,
  time: number,
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const bottomY = Math.round(floorY + liftY);
  // Crimson spotlight extraction beam overhead
  ctx.fillStyle = getCachedLinearGradient(ctx, `cage_beam_${bottomY}`, 0, 0, 0, bottomY, [
    [0, 'rgba(239, 68, 68, 0.42)'],
    [1, 'rgba(248, 113, 113, 0.12)'],
  ]);
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.22, 0);
  ctx.lineTo(cx + size * 0.22, 0);
  ctx.lineTo(cx + size * 0.56, floorY + liftY + 12);
  ctx.lineTo(cx - size * 0.56, floorY + liftY + 12);
  ctx.closePath();
  ctx.fill();

  const cw = size * 0.94;
  const ch = size * 0.98;
  const x0 = cx - cw * 0.5;
  const y0 = floorY + liftY - ch + 8;
  ctx.strokeStyle = Math.floor(time * 16) % 2 === 0 ? '#f87171' : '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, cw, ch);
  for (let b = 1; b <= 3; b++) {
    const bx = x0 + (cw * b) / 4;
    ctx.beginPath();
    ctx.moveTo(bx, y0);
    ctx.lineTo(bx, y0 + ch);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCoverWithCameraRig(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  profile: MemorySceneProfile,
  w: number,
  h: number,
  easeP: number,
  time: number,
  punchZoom = 1,
) {
  const zoom = lerp(profile.cam.zoom0, profile.cam.zoom1, easeP) * punchZoom;
  if (!bgImg || !bgImg.complete || bgImg.naturalWidth === 0) {
    ctx.fillStyle = getCachedLinearGradient(ctx, `cinema_fb_${profile.zoneId}_${profile.bgKey}_${h}`, 0, 0, 0, h, [
      [0, profile.fallbackStops[0]],
      [0.55, profile.fallbackStops[1]],
      [1, profile.fallbackStops[2]],
    ]);
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  const baseScale = Math.max(w / iw, h / ih);
  const coverW = iw * baseScale * zoom;
  const coverH = ih * baseScale * zoom;

  const slackX = Math.max(0, coverW - w);
  const slackY = Math.max(0, coverH - h);
  const panX = lerp(profile.cam.panX0, profile.cam.panX1, easeP);
  const panY = lerp(profile.cam.panY0, profile.cam.panY1, easeP);

  const dx = -slackX * (0.5 + panX * 0.85);
  const dy = -slackY * (0.5 + panY * 0.85);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bgImg, 0, 0, iw, ih, dx, dy, coverW, coverH);
  ctx.restore();
}

function drawFxLayer(
  ctx: CanvasRenderingContext2D,
  profile: MemorySceneProfile,
  w: number,
  h: number,
  time: number,
  progress: number,
  assets: Record<string, HTMLImageElement | null>,
  floorY: number,
) {
  ctx.save();
  switch (profile.fxKind) {
    case 'marigold_sunset': {
      const glintStamp = getRadialGlowStamp(
        'rgba(254, 240, 138, 0.26)',
        'rgba(251, 146, 60, 0.11)',
        'rgba(0,0,0,0)',
        0.5,
        256,
      );
      drawRadialGlowStamp(ctx, glintStamp, w * 0.62, h * 0.42, w * 0.42);

      for (let i = 0; i < 20; i++) {
        const seed = i * 29.7;
        const px = ((i / 20) * w + time * (42 + (i % 4) * 14) + Math.sin(time * 2 + seed) * 26) % (w + 60) - 30;
        const py = (seed * 19 + time * (22 + (i % 3) * 9)) % (h * 0.88);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(time * 1.9 + seed);
        ctx.globalAlpha = 0.55 + 0.3 * Math.sin(time * 3 + seed);
        ctx.fillStyle = i % 3 === 0 ? '#fb7185' : i % 2 === 0 ? '#f59e0b' : '#fde047';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'monsoon_rain': {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < 52; i++) {
        const rx = ((i * 73.1 + time * 190) % (w + 140)) - 70;
        const ry = ((i * 119.3 + time * 720) % (h + 80)) - 40;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 14, ry + 34);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.32)';
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 6; r++) {
        const ph = (time * 1.6 + r * 0.27) % 1;
        const px = w * (0.25 + ((r * 37) % 50) * 0.01);
        const py = floorY + (r % 3) * 12;
        ctx.globalAlpha = (1 - ph) * 0.55;
        ctx.beginPath();
        ctx.ellipse(px, py, 6 + ph * 22, 2 + ph * 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'fireworks': {
      const colors = ['#f472b6', '#38bdf8', '#facc15', '#c084fc', '#fb7185'];
      for (let b = 0; b < 5; b++) {
        const bx = w * (0.24 + b * 0.13);
        const by = h * (0.24 + (b % 2) * 0.09);
        const pulse = (time * 0.85 + b * 0.21) % 1;
        ctx.globalAlpha = (1 - pulse) * 0.72;
        const rad = 18 + pulse * 68;
        ctx.fillStyle = colors[b % colors.length];
        ctx.beginPath();
        for (let s = 0; s < 10; s++) {
          const ang = (s / 10) * Math.PI * 2 + b;
          const sx = bx + Math.cos(ang) * rad;
          const sy = by + Math.sin(ang) * rad;
          ctx.moveTo(sx + 2.4, sy);
          ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      break;
    }

    case 'station_steam': {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.09)';
      ctx.beginPath();
      for (let r = 0; r < 4; r++) {
        const rx = w * (0.1 + r * 0.16) + Math.sin(time * 0.6 + r) * 14;
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 65, 0);
        ctx.lineTo(rx + 260, h);
        ctx.lineTo(rx + 150, h);
        ctx.closePath();
      }
      ctx.fill();
      const steamStamp = getRadialGlowStamp(
        'rgba(255, 250, 235, 0.22)',
        null,
        'rgba(255, 250, 235, 0)',
        0.5,
        192,
      );
      for (let c = 0; c < 8; c++) {
        const cx = ((c * 195 + time * (26 + (c % 3) * 8)) % (w + 260)) - 130;
        const cy = h * 0.72 + Math.sin(time * 0.9 + c) * 14;
        drawRadialGlowStamp(ctx, steamStamp, cx, cy, 96);
      }
      break;
    }

    case 'lotus_fireflies': {
      const fireflyStamp = getRadialGlowStamp(
        '#fef08a',
        'rgba(110, 231, 183, 0.5)',
        'rgba(0,0,0,0)',
        0.45,
        64,
      );
      for (let f = 0; f < 24; f++) {
        const fx = w * (0.12 + ((f * 41) % 76) * 0.01) + Math.sin(time * 1.4 + f) * 28;
        const fy = h * (0.35 + ((f * 23) % 45) * 0.01) + Math.cos(time * 1.8 + f * 0.7) * 18;
        const glowAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 4.2 + f * 1.3));
        drawRadialGlowStamp(ctx, fireflyStamp, fx, fy, 11, glowAlpha);
      }
      break;
    }

    case 'storm_ambush': {
      const flashWave = Math.pow(Math.max(0, Math.sin(time * 2.9) * Math.cos(time * 6.7)), 6);
      if (profile.actors.cameoDonKaal) {
        const kaalImg = assets.don_kaal_idle;
        if (kaalImg && kaalImg.complete && kaalImg.naturalWidth > 0) {
          const kaalSil = getCachedSilhouette(
            'kaal_storm_silhouette',
            kaalImg,
            0,
            0,
            256,
            256,
            '#07040e',
          );
          if (kaalSil) {
            const kaalAlpha = clamp01(Math.sin(progress * Math.PI) * (0.32 + flashWave * 0.45));
            const kw = Math.round(clamp(h * 0.165, 88, 142));
            ctx.globalAlpha = kaalAlpha;
            ctx.drawImage(kaalSil, w * 0.5 - kw * 0.5, floorY - kw - 24, kw, kw);
            ctx.globalAlpha = 1;
          }
        }
      }
      if (flashWave > 0.25) {
        ctx.fillStyle = `rgba(224, 242, 254, ${(flashWave * 0.24).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 60; i++) {
        const rx = ((i * 89 + time * 260) % (w + 160)) - 80;
        const ry = ((i * 107 + time * 900) % (h + 90)) - 45;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 18, ry + 38);
      }
      ctx.stroke();
      break;
    }

    case 'dawn_embers': {
      const sunStamp = getRadialGlowStamp(
        'rgba(254, 243, 199, 0.34)',
        'rgba(251, 146, 60, 0.16)',
        'rgba(0,0,0,0)',
        0.45,
        256,
      );
      drawRadialGlowStamp(ctx, sunStamp, w * 0.72, h * 0.32, w * 0.48);

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let wLine = 0; wLine < 10; wLine++) {
        const wy = h * (0.22 + wLine * 0.065);
        const wx = ((time * (440 + wLine * 45) + wLine * 190) % (w + 300)) - 220;
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 120, wy - 8);
      }
      ctx.stroke();
      for (let e = 0; e < 24; e++) {
        const ex = ((e * 61 + time * 110) % (w + 40)) - 20;
        const ey = h - ((time * 95 + e * 53) % (h * 0.92));
        ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 5 + e);
        ctx.fillStyle = e % 2 === 0 ? '#fbbf24' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'moonlit_oath': {
      const moonStamp = getRadialGlowStamp(
        'rgba(254, 249, 195, 0.26)',
        null,
        'rgba(0,0,0,0)',
        0.5,
        256,
      );
      drawRadialGlowStamp(ctx, moonStamp, w * 0.5, h * 0.34, w * 0.44);
      for (let s = 0; s < 18; s++) {
        const sx = ((s * 97 + time * 130) % (w + 40)) - 20;
        const sy = h * 0.82 - ((time * 75 + s * 41) % (h * 0.65));
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 4 + s);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'rescue_sunrise': {
      const sunriseStamp = getRadialGlowStamp(
        'rgba(255, 252, 224, 0.34)',
        'rgba(251, 146, 60, 0.12)',
        'rgba(0,0,0,0)',
        0.55,
        256,
      );
      drawRadialGlowStamp(ctx, sunriseStamp, w * 0.5, h * 0.44, w * 0.56);
      for (let i = 0; i < 32; i++) {
        const seed = i * 33.1;
        const px = ((i / 32) * w + time * (32 + (i % 4) * 12) + Math.sin(time * 2.1 + seed) * 28) % (w + 60) - 30;
        const py = (seed * 21 + time * (26 + (i % 3) * 10)) % (h * 0.92);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(time * 2.1 + seed);
        ctx.globalAlpha = 0.65 + 0.3 * Math.sin(time * 3.5 + seed);
        ctx.fillStyle = i % 3 === 0 ? '#fb7185' : i % 2 === 0 ? '#f43f5e' : '#fde047';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
  }
  ctx.restore();
}

function renderCinemaChromeAndBlackout(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  profile: MemorySceneProfile,
  progress: number,
) {
  ctx.save();
  const vigSprite = getCachedSprite(
    `cinema_vig_${profile.vignetteEdgeRgba}`,
    256,
    256,
    (octx) => {
      const vig = octx.createRadialGradient(128, 123, 56, 128, 128, 182);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, profile.vignetteEdgeRgba);
      octx.fillStyle = vig;
      octx.fillRect(0, 0, 256, 256);
    },
  );
  if (vigSprite) {
    ctx.drawImage(vigSprite, 0, 0, viewW, viewH);
  }

  const barH = Math.round(viewH * 0.082);
  ctx.fillStyle = '#030205';
  ctx.fillRect(0, 0, viewW, barH);
  ctx.fillRect(0, viewH - barH, viewW, barH);
  ctx.strokeStyle = profile.hairlineColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, barH + 0.5);
  ctx.lineTo(viewW, barH + 0.5);
  ctx.moveTo(0, viewH - barH - 0.5);
  ctx.lineTo(viewW, viewH - barH - 0.5);
  ctx.stroke();

  let fade = 0;
  if (progress < 0.14) fade = easeInOutCubic(1 - progress / 0.14);
  else if (progress > 0.86) fade = easeInOutCubic((progress - 0.86) / 0.14);
  if (fade > 0.008) {
    ctx.fillStyle = `rgba(3, 2, 5, ${clamp01(fade).toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  ctx.restore();
}

function getActorPixelSize(viewH: number, scaleMult = 1): number {
  return Math.round(clamp(viewH * 0.238, 118, 208) * scaleMult);
}

/** Shared camera rig wrapper so camera shake & close-up zoom push background + actors in unison. */
function beginCinemaCameraFrame(
  ctx: CanvasRenderingContext2D,
  profile: MemorySceneProfile,
  assets: Record<string, HTMLImageElement | null>,
  viewW: number,
  viewH: number,
  easeP: number,
  time: number,
  punchZoom: number,
  extraShakeAmp: number,
) {
  const baseShake =
    profile.cam.shakeAmp && profile.fxKind === 'storm_ambush'
      ? profile.cam.shakeAmp
      : 0;
  const totalShake = baseShake + extraShakeAmp;
  const sx = totalShake > 0.05 ? Math.sin(time * 43) * totalShake : 0;
  const sy = totalShake > 0.05 ? Math.cos(time * 37) * totalShake * 0.72 : 0;

  ctx.save();
  ctx.translate(sx, sy);
  drawCoverWithCameraRig(ctx, assets[profile.bgKey], profile, viewW, viewH, easeP, time, punchZoom);
  ctx.save();
  ctx.fillStyle = profile.tintRgba;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
}

/**
 * Zone 1..7 Boss Memory Flashbacks — each zone blends authentic combat actions,
 * romantic twirl/celebration choreography, and squash/stretch camera punches.
 */
export function drawHyperframeMemoryScene(
  ctx: CanvasRenderingContext2D,
  zoneId: number,
  sheruSpr: SpriteRenderer,
  _sheruAnim: SpriteAnimationState,
  raniSpr: SpriteRenderer,
  _raniAnim: SpriteAnimationState,
  assets: Record<string, HTMLImageElement | null>,
  viewW: number,
  viewH: number,
  time: number,
  progress: number,
  enemyCast?: CutsceneEnemyCast,
) {
  const profile = getMemoryProfile(zoneId);
  const p = clamp01(progress);
  const easeP = easeInOutCubic(p);
  const floorY = Math.round(viewH * profile.actors.floorFrac);
  const sSize = getActorPixelSize(viewH, profile.actors.scaleMult ?? 1);
  const rSize = Math.round(sSize * 0.94);

  // Per-zone dynamic camera punch & hit shake
  let punchZoom = 1;
  let extraShake = 0;
  if (zoneId === 6 && p > 0.56 && p < 0.80) {
    const clashT = (p - 0.56) / 0.24;
    punchZoom = 1 + 0.08 * Math.sin(clashT * Math.PI);
    extraShake = Math.sin(clashT * Math.PI) * 7.5;
  } else if (zoneId === 7 && p > 0.44 && p < 0.78) {
    punchZoom = 1 + 0.09 * Math.sin(((p - 0.44) / 0.34) * Math.PI);
    extraShake = 3.5;
  } else if (p > 0.68) {
    punchZoom = 1 + 0.07 * easeInOutCubic((p - 0.68) / 0.32);
  }

  beginCinemaCameraFrame(ctx, profile, assets, viewW, viewH, easeP, time, punchZoom, extraShake);

  const sheruFootX0 = viewW * profile.actors.sheruFrac0;
  const sheruFootX1 = viewW * profile.actors.sheruFrac1;
  const raniFootX0 = viewW * profile.actors.raniFrac0;
  const raniFootX1 = viewW * profile.actors.raniFrac1;

  let sx = lerp(sheruFootX0, sheruFootX1, easeP);
  let rx = lerp(raniFootX0, raniFootX1, easeP);
  let sLift = 0;
  let rLift = 0;
  let sScaleX = 1;
  let sScaleY = 1;
  let rScaleX = 1;
  let rScaleY = 1;
  let sTilt = 0;
  let rTilt = 0;
  let rTwirl: number | undefined;
  let sAfter: AfterimageEcho[] | undefined;
  let sAura: string | undefined;
  let sGlint = 0;
  let sAnim = sampleAction(sheruSpr, 'IDLE', p, 1.5);
  let rAnim = sampleAction(raniSpr, 'IDLE', p, 1.5);

  switch (zoneId) {
    case 1: {
      // Zone 1 Sunset Promenade: Dash playfulness -> Rani 360° sunset twirl -> hero skyward pump
      if (p < 0.36) {
        const t = p / 0.36;
        sAnim = sampleAction(sheruSpr, 'RUN', t, 1.6);
        rAnim = sampleAction(raniSpr, 'WALK', t, 1.4);
        sx = lerp(sheruFootX0, sheruFootX1 - sSize * 0.08, easeInOutCubic(t));
        rx = lerp(raniFootX0, raniFootX1, easeInOutCubic(t));
        sTilt = 0.14;
        sScaleX = 1 + 0.05 * Math.sin(t * 14);
        sScaleY = 1 - 0.05 * Math.sin(t * 14);
        rLift = -Math.abs(Math.sin(t * Math.PI * 3)) * 12;
      } else if (p < 0.74) {
        const t = (p - 0.36) / 0.38;
        sx = sheruFootX1;
        rx = raniFootX1;
        // Sheru celebrates with energetic spring hop; Rani performs full twirl spin!
        const sHop = Math.sin(t * Math.PI);
        sAnim = sampleAction(sheruSpr, 'JUMP', t, 1, false);
        sLift = -sHop * 26;
        sScaleX = lerp(1.16, 0.90, sHop);
        sScaleY = lerp(0.86, 1.18, sHop);
        sTilt = -0.06 * sHop;
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1.3);
        rTwirl = t * Math.PI * 2;
        rLift = -Math.sin(t * Math.PI) * 28;
        rTilt = -0.16 * Math.sin(t * Math.PI);
        drawTwirlRibbons(ctx, rx, floorY - rSize * 0.55 + rLift, rSize, t, time);
      } else {
        const t = (p - 0.74) / 0.26;
        sx = sheruFootX1;
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'IDLE', t, 1);
        rAnim = sampleAction(raniSpr, 'IDLE', t, 1);
        sGlint = Math.sin(t * Math.PI);
        drawHeartSparkHalo(ctx, (sx + rx) * 0.5, floorY - sSize * 0.75, Math.sin(t * Math.PI) * 0.9, time);
      }
      break;
    }

    case 2: {
      // Zone 2 Monsoon: Puddle hops -> Sheru dodge-roll splash rescue -> heroic side stance
      if (p < 0.34) {
        const t = p / 0.34;
        sx = lerp(sheruFootX0, viewW * 0.34, t);
        rx = lerp(raniFootX0, raniFootX1, easeInOutCubic(t));
        sAnim = sampleAction(sheruSpr, 'RUN', t, 1.6);
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1.5);
        rLift = -Math.abs(Math.sin(t * Math.PI * 2)) * 22;
        sTilt = 0.18;
      } else if (p < 0.62) {
        const t = (p - 0.34) / 0.28;
        sx = lerp(viewW * 0.34, sheruFootX1, easeOutBack(t));
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'DODGE_ROLL', t, 1, false);
        sScaleX = 1.20;
        sScaleY = 0.80;
        sTilt = 0.22 * (1 - t);
        sAfter = [
          {dx: -24, dy: 0, alpha: 0.38},
          {dx: -48, dy: 0, alpha: 0.20},
        ];
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1, false);
        rLift = -Math.sin(t * Math.PI) * 18;
        drawShockwaveDust(ctx, sx, floorY, t, 'rgba(186, 230, 253, 0.55)');
      } else {
        const t = (p - 0.62) / 0.38;
        sx = sheruFootX1;
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'IDLE', t, 1);
        rAnim = sampleAction(raniSpr, 'IDLE', t, 1);
        sScaleX = 1 + 0.14 * Math.exp(-t * 7);
        sScaleY = 1 - 0.12 * Math.exp(-t * 7);
        sGlint = t > 0.25 ? Math.sin(((t - 0.25) / 0.75) * Math.PI) : 0;
      }
      break;
    }

    case 3: {
      // Zone 3 Diwali Fireworks (Short 0:20 celebratory energy!): Joy leap + blazing sparkler sabre flourish + Rani twirl
      if (p < 0.34) {
        const t = p / 0.34;
        sx = lerp(sheruFootX0, sheruFootX1, easeInOutCubic(t));
        rx = lerp(raniFootX0, raniFootX1, easeInOutCubic(t));
        sAnim = sampleAction(sheruSpr, 'JUMP', t, 1, false);
        rAnim = sampleAction(raniSpr, 'WALK', t, 1.3);
        sLift = -Math.sin(t * Math.PI) * 48;
        sScaleX = lerp(1.16, 0.88, Math.sin(t * Math.PI));
        sScaleY = lerp(0.84, 1.22, Math.sin(t * Math.PI));
      } else if (p < 0.74) {
        const t = (p - 0.34) / 0.40;
        sx = sheruFootX1;
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'SWORD_ATTACK', t, 1.4);
        sAura = 'rgba(250, 204, 21, 0.68)';
        sTilt = -0.10 * Math.sin(t * Math.PI);
        drawSwordSlashArc(ctx, sx + sSize * 0.08, floorY - sSize * 0.52, true, 'UPPERCUT', false, t);
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1.4);
        rTwirl = t * Math.PI * 2;
        rLift = -Math.sin(t * Math.PI) * 26;
        drawTwirlRibbons(ctx, rx, floorY - rSize * 0.55 + rLift, rSize, t, time);
      } else {
        const t = (p - 0.74) / 0.26;
        sx = sheruFootX1;
        rx = raniFootX1;
        sGlint = Math.sin(t * Math.PI);
        drawHeartSparkHalo(ctx, (sx + rx) * 0.5, floorY - sSize * 0.78, Math.sin(t * Math.PI) * 0.85, time);
      }
      break;
    }

    case 4: {
      // Zone 4 Train Platform: Vault landing squash -> dash reunion -> swirling spin twirl
      if (p < 0.34) {
        const t = p / 0.34;
        sx = lerp(viewW * 0.14, viewW * 0.42, easeInOutCubic(t));
        rx = lerp(raniFootX0, raniFootX1, t);
        sAnim = sampleAction(sheruSpr, 'JUMP', t, 1, false);
        sLift = -Math.sin(t * Math.PI) * 68;
        sScaleX = t > 0.85 ? 1.24 : 0.90;
        sScaleY = t > 0.85 ? 0.78 : 1.16;
        if (t > 0.80) drawShockwaveDust(ctx, sx, floorY, (t - 0.80) / 0.20);
        rAnim = sampleAction(raniSpr, 'WALK', t, 1.4);
      } else if (p < 0.74) {
        const t = (p - 0.34) / 0.40;
        sx = lerp(viewW * 0.42, sheruFootX1, easeInOutCubic(t));
        rx = raniFootX1;
        sAnim = t < 0.45 ? sampleAction(sheruSpr, 'RUN', t * 2.2, 1) : sampleAction(sheruSpr, 'IDLE', t, 1);
        sTilt = t < 0.45 ? 0.18 : 0;
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1.3);
        rTwirl = t * Math.PI * 2;
        rLift = -Math.sin(t * Math.PI) * 30;
        drawTwirlRibbons(ctx, rx, floorY - rSize * 0.55 + rLift, rSize, t, time);
      } else {
        const t = (p - 0.74) / 0.26;
        sx = sheruFootX1;
        rx = raniFootX1;
        sGlint = Math.sin(t * Math.PI);
        drawHeartSparkHalo(ctx, (sx + rx) * 0.5, floorY - sSize * 0.72, Math.sin(t * Math.PI) * 0.9, time);
      }
      break;
    }

    case 5: {
      // Zone 5 Lotus Pond: Graceful Sabre & Knife kata stirring fireflies -> gentle partner bow & spin
      if (p < 0.44) {
        const t = p / 0.44;
        sx = lerp(sheruFootX0, sheruFootX1, easeInOutCubic(t));
        rx = lerp(raniFootX0, raniFootX1, easeInOutCubic(t * 0.8));
        sAnim = sampleAction(sheruSpr, 'SWORD_ATTACK', t, 1.2);
        sAura = 'rgba(110, 231, 183, 0.45)';
        drawSwordSlashArc(ctx, sx + sSize * 0.06, floorY - sSize * 0.50, true, 'SLASH_1', true, t);
        rAnim = sampleAction(raniSpr, 'WALK', t, 1.2);
      } else if (p < 0.74) {
        const t = (p - 0.44) / 0.30;
        sx = sheruFootX1;
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'KNIFE_SLASH', t, 1, false);
        drawKnifeFlurryArc(ctx, sx + sSize * 0.05, floorY - sSize * 0.48, true, 'KNIFE_1', t);
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1);
        rTwirl = t * Math.PI * 2;
        rLift = -Math.sin(t * Math.PI) * 18;
      } else {
        const t = (p - 0.74) / 0.26;
        sx = sheruFootX1;
        rx = raniFootX1;
        sGlint = Math.sin(t * Math.PI);
        drawHeartSparkHalo(ctx, (sx + rx) * 0.5, floorY - sSize * 0.72, Math.sin(t * Math.PI) * 0.78, time);
      }
      break;
    }

    case 6: {
      // Zone 6 Storm Alley Ambush: Syndicate neon_gunner + Don Kaal clash vs Sheru dodge-roll -> slide -> parry slash!
      const kaalSpr = enemyCast?.donKaal;
      const gunSpr = enemyCast?.neonGunner;
      const kx = viewW * lerp(0.76, 0.64, clamp01(p * 1.4));
      const gx = viewW * 0.84;
      const kSize = Math.round(sSize * 1.12);

      if (gunSpr) {
        const gAnim = sampleAction(gunSpr, p < 0.75 ? 'SHOOT' : 'IDLE', p, 3);
        drawTransformedActor(ctx, gunSpr, gAnim, assets, {
          footX: gx,
          floorY,
          size: Math.round(sSize * 0.96),
          facingRight: false,
          tiltRad: p < 0.65 ? -0.06 : 0,
        }, time);
        if (p < 0.58) {
          const beamX = lerp(gx - 35, sx + 20, (p * 3.5) % 1);
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(beamX, floorY - sSize * 0.52);
          ctx.lineTo(beamX - 42, floorY - sSize * 0.52);
          ctx.stroke();
        }
      }
      if (kaalSpr) {
        const kAct = p < 0.45 ? 'GUARD' : p < 0.78 ? 'SWORD_ATTACK' : 'IDLE';
        const kAnim = sampleAction(kaalSpr, kAct, p, 2);
        drawTransformedActor(ctx, kaalSpr, kAnim, assets, {
          footX: kx,
          floorY,
          size: kSize,
          facingRight: false,
          scaleX: p > 0.45 && p < 0.75 ? 1.08 : 1,
          auraColor: 'rgba(220, 38, 38, 0.55)',
        }, time);
        if (p < 0.52) {
          drawDonKaalGuardBarrier(ctx, kx - kSize * 0.48, floorY - kSize + 10, kSize * 0.9, kSize * 0.88, false, time);
        }
      }

      if (p < 0.32) {
        const t = p / 0.32;
        sx = lerp(sheruFootX0, viewW * 0.40, t);
        rx = raniFootX0;
        sAnim = sampleAction(sheruSpr, 'DODGE_ROLL', t, 1, false);
        sScaleX = 1.22;
        sScaleY = 0.80;
        sTilt = 0.25;
        sAfter = [
          {dx: -26, dy: 0, alpha: 0.42},
          {dx: -54, dy: 0, alpha: 0.22},
        ];
        rAnim = sampleAction(raniSpr, 'JUMP', t, 1.2);
        rLift = -Math.sin(t * Math.PI) * 16;
      } else if (p < 0.56) {
        const t = (p - 0.32) / 0.24;
        sx = lerp(viewW * 0.40, sheruFootX1 + sSize * 0.16, easeOutBack(t));
        rx = lerp(raniFootX0, raniFootX1, t);
        sAnim = sampleAction(sheruSpr, 'GROUND_SLIDE', t, 1, false);
        sScaleX = 1.25;
        sScaleY = 0.76;
        sTilt = -0.12;
        sAfter = [{dx: -28, dy: 0, alpha: 0.35}];
        drawSpeedLines(ctx, viewW, viewH, 0.55, time, 'rgba(248, 113, 113, 0.35)');
      } else if (p < 0.82) {
        const t = (p - 0.56) / 0.26;
        sx = sheruFootX1 + sSize * 0.16;
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'SWORD_ATTACK', t, 1.2);
        sAura = 'rgba(251, 191, 36, 0.65)';
        sScaleX = 1.12;
        sScaleY = 0.94;
        drawSwordSlashArc(ctx, sx + sSize * 0.12, floorY - sSize * 0.5, true, 'SLASH_3', true, t);
        drawImpactBurst(ctx, (sx + kx) * 0.5, floorY - sSize * 0.5, 85, t, '#fef08a', '#ef4444');
      } else {
        const t = (p - 0.82) / 0.18;
        sx = sheruFootX1;
        rx = raniFootX1;
        sGlint = Math.sin(t * Math.PI);
      }
      break;
    }

    case 7:
    default: {
      // Zone 7 Sky-Bridge Dawn Pursuit: High-velocity sprint dash -> flying AERIAL_UPPERCUT cleave
      if (p < 0.44) {
        const t = p / 0.44;
        sx = lerp(sheruFootX0, viewW * 0.44, easeInOutCubic(t));
        rx = lerp(raniFootX0, raniFootX1, t);
        sAnim = sampleAction(sheruSpr, 'RUN', t, 2.2);
        sTilt = 0.24;
        sScaleX = 1.12;
        sScaleY = 0.90;
        sAfter = [
          {dx: -28, dy: 0, alpha: 0.44},
          {dx: -56, dy: 0, alpha: 0.26},
          {dx: -84, dy: 0, alpha: 0.12},
        ];
        drawSpeedLines(ctx, viewW, viewH, 0.72, time);
      } else if (p < 0.80) {
        const t = (p - 0.44) / 0.36;
        sx = lerp(viewW * 0.44, sheruFootX1, easeOutBack(t));
        rx = raniFootX1;
        sAnim = sampleAction(sheruSpr, 'AERIAL_UPPERCUT', t, 1, false);
        sLift = -Math.sin(t * Math.PI) * 58;
        sScaleX = 0.92;
        sScaleY = 1.16;
        sAura = 'rgba(251, 191, 36, 0.75)';
        sAfter = [{dx: -24, dy: 14, alpha: 0.35}];
        drawSwordSlashArc(ctx, sx + sSize * 0.12, floorY - sSize * 0.55 + sLift, true, 'UPPERCUT', true, t);
        drawSpeedLines(ctx, viewW, viewH, 0.5, time);
      } else {
        const t = (p - 0.80) / 0.20;
        sx = sheruFootX1;
        rx = raniFootX1;
        sScaleX = 1 + 0.18 * Math.exp(-t * 8);
        sScaleY = 1 - 0.15 * Math.exp(-t * 8);
        sGlint = Math.sin(t * Math.PI);
        drawShockwaveDust(ctx, sx, floorY, t);
      }
      break;
    }
  }

  // Draw Rani & Sheru with active physical transform rigs
  const raniAlpha = profile.actors.raniFadeOut ? clamp01(1 - easeP * 1.15) : 1;
  if (raniAlpha > 0.02) {
    drawTransformedActor(ctx, raniSpr, rAnim, assets, {
      footX: rx,
      floorY,
      liftY: rLift,
      size: rSize,
      facingRight: rx < sx ? true : profile.actors.raniFaceRight,
      scaleX: rScaleX,
      scaleY: rScaleY,
      tiltRad: rTilt,
      twirlAngle: rTwirl,
      alpha: raniAlpha,
    }, time);
  }

  drawTransformedActor(ctx, sheruSpr, sAnim, assets, {
    footX: sx,
    floorY,
    liftY: sLift,
    size: sSize,
    facingRight: profile.actors.sheruFaceRight,
    scaleX: sScaleX,
    scaleY: sScaleY,
    tiltRad: sTilt,
    auraColor: sAura,
    glintStrength: sGlint,
    afterimages: sAfter,
  }, time);

  drawFxLayer(ctx, profile, viewW, viewH, time, p, assets, floorY);
  ctx.restore();
  renderCinemaChromeAndBlackout(ctx, viewW, viewH, profile, p);
}

/**
 * Opening Story Beats 1..3:
 * 1: Dusk Bazaar Twirl & Celebration (YouTube Short homage)
 * 2: Stormy Helipad Ambush, Syndicate Shootout, Don Kaal Clash & Rani Capture
 * 3: Moonlit Rooftop Sprint, Double Sabre Combo & Sunglass Oath Glint
 */
export function drawHyperframeStoryBeat(
  ctx: CanvasRenderingContext2D,
  beatIndex: 1 | 2 | 3,
  sheruSpr: SpriteRenderer,
  _sheruAnim: SpriteAnimationState,
  raniSpr: SpriteRenderer,
  _raniAnim: SpriteAnimationState,
  donKaalSpr: SpriteRenderer | null,
  _donKaalAnim: SpriteAnimationState | null,
  assets: Record<string, HTMLImageElement | null>,
  viewW: number,
  viewH: number,
  time: number,
  beatProgress: number,
  enemyCast?: CutsceneEnemyCast,
) {
  const profile = STORY_PROFILES[beatIndex];
  const p = clamp01(beatProgress);
  const easeP = easeInOutCubic(p);
  const floorY = Math.round(viewH * profile.actors.floorFrac);
  const sSize = getActorPixelSize(viewH, profile.actors.scaleMult ?? 1);
  const rSize = Math.round(sSize * 0.94);

  let punchZoom = 1;
  let extraShake = 0;
  if (beatIndex === 1 && p > 0.72) {
    punchZoom = 1 + 0.11 * easeInOutCubic((p - 0.72) / 0.28);
  } else if (beatIndex === 2 && p > 0.48 && p < 0.74) {
    const ct = (p - 0.48) / 0.26;
    punchZoom = 1 + 0.08 * Math.sin(ct * Math.PI);
    extraShake = 9.5 * Math.sin(ct * Math.PI);
  } else if (beatIndex === 3 && p > 0.36 && p < 0.78) {
    const st = (p - 0.36) / 0.42;
    punchZoom = 1 + 0.12 * Math.sin(st * Math.PI);
    extraShake = 4.5 * Math.sin(st * Math.PI);
  } else if (beatIndex === 3 && p >= 0.78) {
    punchZoom = 1.09;
  }

  beginCinemaCameraFrame(ctx, profile, assets, viewW, viewH, easeP, time, punchZoom, extraShake);

  if (beatIndex === 1) {
    let sx = viewW * lerp(profile.actors.sheruFrac0, profile.actors.sheruFrac1, easeP);
    let rx = viewW * lerp(profile.actors.raniFrac0, profile.actors.raniFrac1, easeP);
    let sAnim = sampleAction(sheruSpr, 'WALK', p, 1.5);
    let rAnim = sampleAction(raniSpr, 'WALK', p, 1.5);
    let sLift = 0;
    let rLift = 0;
    let sScaleX = 1;
    let sScaleY = 1;
    let rTwirl: number | undefined;
    let sGlint = 0;

    if (p < 0.36) {
      const t = p / 0.36;
      sx = viewW * lerp(0.24, 0.43, easeInOutCubic(t));
      rx = viewW * lerp(0.72, 0.54, easeInOutCubic(t));
      sAnim = sampleAction(sheruSpr, 'WALK', t, 1.5);
      rAnim = sampleAction(raniSpr, 'JUMP', t, 1.4);
      rLift = -Math.abs(Math.sin(t * Math.PI * 2.5)) * 16;
    } else if (p < 0.74) {
      const t = (p - 0.36) / 0.38;
      sx = viewW * 0.43;
      rx = viewW * 0.54;
      const hop = Math.sin(t * Math.PI);
      sAnim = sampleAction(sheruSpr, 'JUMP', t, 1, false);
      sLift = -hop * 28;
      sScaleX = lerp(1.16, 0.88, hop);
      sScaleY = lerp(0.84, 1.20, hop);
      rAnim = sampleAction(raniSpr, 'JUMP', t, 1.4);
      rTwirl = t * Math.PI * 2;
      rLift = -hop * 30;
      drawTwirlRibbons(ctx, rx, floorY - rSize * 0.55 + rLift, rSize, t, time);
    } else {
      const t = (p - 0.74) / 0.26;
      sx = viewW * 0.44;
      rx = viewW * 0.53;
      sAnim = sampleAction(sheruSpr, 'IDLE', t, 1);
      rAnim = sampleAction(raniSpr, 'IDLE', t, 1);
      sGlint = Math.sin(t * Math.PI);
      drawHeartSparkHalo(ctx, (sx + rx) * 0.5, floorY - sSize * 0.74, Math.sin(t * Math.PI) * 0.92, time);
    }

    drawTransformedActor(ctx, sheruSpr, sAnim, assets, {
      footX: sx,
      floorY,
      liftY: sLift,
      size: sSize,
      facingRight: true,
      scaleX: sScaleX,
      scaleY: sScaleY,
      glintStrength: sGlint,
    }, time);
    drawTransformedActor(ctx, raniSpr, rAnim, assets, {
      footX: rx,
      floorY,
      liftY: rLift,
      size: rSize,
      facingRight: false,
      twirlAngle: rTwirl,
    }, time);
  } else if (beatIndex === 2) {
    // Beat 2: Stormy Helipad Ambush — Gunner + Don Kaal vs Sheru dodge-roll, sword clash & capture!
    const kaalSpr = donKaalSpr ?? enemyCast?.donKaal ?? null;
    const gunSpr = enemyCast?.neonGunner ?? null;
    const kSize = Math.round(sSize * 1.15);

    // Syndicate gunner shooting from far right deck
    if (gunSpr) {
      const gunFootX = viewW * 0.85;
      const gunAnim = sampleAction(gunSpr, p < 0.76 ? 'SHOOT' : 'IDLE', p, 3.2);
      drawTransformedActor(ctx, gunSpr, gunAnim, assets, {
        footX: gunFootX,
        floorY,
        size: Math.round(sSize * 0.96),
        facingRight: false,
        tiltRad: p < 0.72 ? -0.05 : 0,
      }, time);
      if (p > 0.14 && p < 0.65) {
        const bx = lerp(gunFootX - 30, viewW * 0.22, (p * 4.2) % 1);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bx, floorY - sSize * 0.52);
        ctx.lineTo(bx - 52, floorY - sSize * 0.52);
        ctx.stroke();
      }
    }

    let sx = viewW * 0.20;
    let sLift = 0;
    let sScaleX = 1;
    let sScaleY = 1;
    let sTilt = 0;
    let sAfter: AfterimageEcho[] | undefined;
    let sAnim = sampleAction(sheruSpr, 'RUN', p, 1.5);
    let sGlint = 0;

    let rx = viewW * 0.64;
    let rLift = 0;
    let rAnim = sampleAction(raniSpr, 'JUMP', p, 2);

    let kx = viewW * 0.58;
    let kLift = 0;
    let kScaleX = 1;
    let kScaleY = 1;
    let kAct: 'JUMP' | 'GUARD' | 'SWORD_ATTACK' | 'SHOOT' | 'IDLE' = 'GUARD';
    let cageAlpha = 0;

    if (p < 0.28) {
      const t = p / 0.28;
      // Don Kaal slams down onto the helipad from overhead sky!
      kx = viewW * 0.56;
      kLift = t < 0.72 ? lerp(-240, 0, easeInOutCubic(t / 0.72)) : 0;
      kScaleX = t >= 0.72 ? lerp(1.28, 1.0, (t - 0.72) / 0.28) : 0.90;
      kScaleY = t >= 0.72 ? lerp(0.74, 1.0, (t - 0.72) / 0.28) : 1.16;
      kAct = t < 0.72 ? 'JUMP' : 'GUARD';
      if (t >= 0.72) drawShockwaveDust(ctx, kx, floorY, (t - 0.72) / 0.28, 'rgba(248, 113, 113, 0.72)');

      sx = viewW * lerp(0.16, 0.26, t);
      sAnim = sampleAction(sheruSpr, 'RUN', t, 1.2);
      sTilt = 0.20;

      rx = viewW * lerp(0.50, 0.68, easeInOutCubic(t));
      rLift = -Math.sin(t * Math.PI) * 18;
      cageAlpha = clamp01((t - 0.45) / 0.55) * 0.85;
    } else if (p < 0.50) {
      const t = (p - 0.28) / 0.22;
      // Sheru DODGE_ROLLS under crimson gunfire -> springs into Sword clash lunge!
      sx = viewW * lerp(0.26, 0.45, easeOutBack(t));
      sAnim = sampleAction(
        sheruSpr,
        t < 0.6 ? 'DODGE_ROLL' : 'AERIAL_UPPERCUT',
        t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4,
        1,
        false,
      );
      sScaleX = t < 0.6 ? 1.20 : 0.92;
      sScaleY = t < 0.6 ? 0.80 : 1.16;
      sLift = t >= 0.6 ? -Math.sin(((t - 0.6) / 0.4) * Math.PI) * 38 : 0;
      sAfter = [
        {dx: -26, dy: 0, alpha: 0.44},
        {dx: -54, dy: 0, alpha: 0.22},
      ];
      drawSpeedLines(ctx, viewW, viewH, 0.65, time, 'rgba(250, 204, 21, 0.34)');

      kx = viewW * 0.56;
      kAct = 'SWORD_ATTACK';
      rx = viewW * 0.69;
      cageAlpha = 0.92;
    } else if (p < 0.74) {
      const t = (p - 0.50) / 0.24;
      // Explosive Sword vs Trident clash -> Sheru slides back in HURT knockback!
      kx = viewW * 0.56;
      kAct = 'SWORD_ATTACK';
      kScaleX = 1.10;
      kScaleY = 0.92;

      sx = viewW * lerp(0.45, 0.26, easeInOutCubic(t));
      sAnim = sampleAction(
        sheruSpr,
        t < 0.45 ? 'SWORD_ATTACK' : 'GROUND_SLIDE',
        t < 0.45 ? t / 0.45 : (t - 0.45) / 0.55,
        1,
        false,
      );
      sTilt = -0.22 * t;
      sScaleX = 1.16;
      sScaleY = 0.84;

      if (t < 0.55) {
        const clT = t / 0.55;
        drawSwordSlashArc(ctx, viewW * 0.46, floorY - sSize * 0.52, true, 'UPPERCUT', true, clT);
        drawImpactBurst(ctx, viewW * 0.50, floorY - sSize * 0.54, 108, clT, '#fef08a', '#ef4444');
      }

      rx = viewW * 0.69;
      rLift = -lerp(0, 75, t);
      cageAlpha = 0.95;
    } else {
      const t = (p - 0.74) / 0.26;
      // Don Kaal ascends holding trapped Rani aloft while Sheru rises with blazing resolve!
      kx = viewW * 0.60;
      kLift = -lerp(0, 145, easeInOutCubic(t));
      kAct = 'JUMP';
      rx = viewW * 0.70;
      rLift = -lerp(75, 195, easeInOutCubic(t));
      cageAlpha = 0.95;

      sx = viewW * 0.26;
      sAnim = sampleAction(
        sheruSpr,
        t < 0.5 ? 'CROUCH' : 'IDLE',
        t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5,
        1,
        false,
      );
      sScaleX = t < 0.5 ? 1.16 : 1;
      sScaleY = t < 0.5 ? 0.84 : 1;
      sGlint = t > 0.55 ? Math.sin(((t - 0.55) / 0.45) * Math.PI) : 0;
    }

    drawTransformedActor(ctx, raniSpr, rAnim, assets, {
      footX: rx,
      floorY,
      liftY: rLift,
      size: rSize,
      facingRight: false,
    }, time);
    drawCaptureBeamCage(ctx, rx, floorY, rLift, rSize, cageAlpha, time);

    if (kaalSpr) {
      const kAnim = sampleAction(kaalSpr, kAct, p, 2);
      drawTransformedActor(ctx, kaalSpr, kAnim, assets, {
        footX: kx,
        floorY,
        liftY: kLift,
        size: kSize,
        facingRight: false,
        scaleX: kScaleX,
        scaleY: kScaleY,
        auraColor: 'rgba(220, 38, 38, 0.58)',
      }, time);
      if (kAct === 'GUARD') {
        drawDonKaalGuardBarrier(ctx, kx - kSize * 0.46, floorY + kLift - kSize + 10, kSize * 0.86, kSize * 0.86, false, time);
      }
    }

    drawTransformedActor(ctx, sheruSpr, sAnim, assets, {
      footX: sx,
      floorY,
      liftY: sLift,
      size: sSize,
      facingRight: true,
      scaleX: sScaleX,
      scaleY: sScaleY,
      tiltRad: sTilt,
      auraColor: p > 0.74 ? 'rgba(251, 191, 36, 0.65)' : undefined,
      glintStrength: sGlint,
      afterimages: sAfter,
    }, time);
  } else {
    // Beat 3: Moonlit Rooftop Resolve — Kinetic Sprint -> Leap Uppercut + Twin Slash Combo -> Hero Glint
    let sx = viewW * 0.24;
    let sLift = 0;
    let sScaleX = 1;
    let sScaleY = 1;
    let sTilt = 0;
    let sAfter: AfterimageEcho[] | undefined;
    let sAnim = sampleAction(sheruSpr, 'RUN', p, 1.5);
    let sGlint = 0;

    if (p < 0.34) {
      const t = p / 0.34;
      sx = viewW * lerp(0.22, 0.48, easeInOutCubic(t));
      sAnim = sampleAction(sheruSpr, 'RUN', t, 1.8);
      sTilt = 0.22;
      sScaleX = 1.12;
      sScaleY = 0.90;
      sAfter = [
        {dx: -28, dy: 0, alpha: 0.42},
        {dx: -56, dy: 0, alpha: 0.20},
      ];
      drawSpeedLines(ctx, viewW, viewH, 0.68, time);
    } else if (p < 0.76) {
      const t = (p - 0.34) / 0.42;
      sx = viewW * 0.50;
      const leap = Math.sin(t * Math.PI);
      sAnim = t < 0.48
        ? sampleAction(sheruSpr, 'AERIAL_UPPERCUT', t * 2.1, 1, false)
        : sampleAction(sheruSpr, 'SWORD_ATTACK', (t - 0.48) * 1.9, 1.2);
      sLift = -leap * 54;
      sScaleX = lerp(1.16, 0.90, leap);
      sScaleY = lerp(0.84, 1.18, leap);
      drawSpeedLines(ctx, viewW, viewH, 0.48, time);
      drawSwordSlashArc(
        ctx,
        sx + sSize * 0.14,
        floorY - sSize * 0.56 + sLift,
        true,
        t < 0.48 ? 'UPPERCUT' : 'SLASH_3',
        true,
        t,
      );
      if (t > 0.35 && t < 0.75) {
        drawImpactBurst(ctx, sx + sSize * 0.35, floorY - sSize * 0.62 + sLift, 78, (t - 0.35) / 0.40);
      }
    } else {
      const t = (p - 0.76) / 0.24;
      sx = viewW * 0.50;
      sAnim = sampleAction(sheruSpr, 'IDLE', t, 1);
      sScaleX = 1 + 0.20 * Math.exp(-t * 9);
      sScaleY = 1 - 0.16 * Math.exp(-t * 9);
      sGlint = Math.sin(t * Math.PI);
      if (t < 0.55) drawShockwaveDust(ctx, sx, floorY, t / 0.55);
    }

    drawTransformedActor(ctx, sheruSpr, sAnim, assets, {
      footX: sx,
      floorY,
      liftY: sLift,
      size: sSize,
      facingRight: true,
      scaleX: sScaleX,
      scaleY: sScaleY,
      tiltRad: sTilt,
      auraColor: 'rgba(251, 191, 36, 0.55)',
      glintStrength: sGlint,
      afterimages: sAfter,
    }, time);
  }

  drawFxLayer(ctx, profile, viewW, viewH, time, p, assets, floorY);
  ctx.restore();
  renderCinemaChromeAndBlackout(ctx, viewW, viewH, profile, p);
}

/**
 * Zone 8 Liberation Finale (Hand-Drawn Sunrise Penthouse Colonnade):
 * Sheru dashes in -> Rani runs into a jubilant double 360 twirl (Short 0:49) ->
 * Skyward hero sabre celebration leap (Short 0:20) -> warm serene close-up fade!
 */
export function drawHyperframeFinaleScene(
  ctx: CanvasRenderingContext2D,
  sheruSpr: SpriteRenderer,
  _sheruAnim: SpriteAnimationState,
  raniSpr: SpriteRenderer,
  _raniAnim: SpriteAnimationState,
  assets: Record<string, HTMLImageElement | null>,
  viewW: number,
  viewH: number,
  time: number,
  progress: number,
) {
  const profile = FINALE_PROFILE;
  const p = clamp01(progress);
  const easeP = easeInOutCubic(p);
  const floorY = Math.round(viewH * profile.actors.floorFrac);
  const sSize = getActorPixelSize(viewH, profile.actors.scaleMult ?? 1);
  const rSize = Math.round(sSize * 0.94);

  const punchZoom =
    p > 0.65
      ? 1 + 0.11 * easeInOutCubic((p - 0.65) / 0.35)
      : p > 0.34
        ? 1 + 0.05 * Math.sin(((p - 0.34) / 0.31) * Math.PI)
        : 1;

  beginCinemaCameraFrame(ctx, profile, assets, viewW, viewH, easeP, time, punchZoom, 0);

  let sx = viewW * lerp(profile.actors.sheruFrac0, profile.actors.sheruFrac1, easeP);
  let rx = viewW * lerp(profile.actors.raniFrac0, profile.actors.raniFrac1, easeP);
  let sLift = 0;
  let rLift = 0;
  let sScaleX = 1;
  let sScaleY = 1;
  let rTwirl: number | undefined;
  let sAura: string | undefined = 'rgba(254, 240, 138, 0.38)';
  let sGlint = 0;
  let sAfter: AfterimageEcho[] | undefined;
  let sAnim = sampleAction(sheruSpr, 'IDLE', p, 1.5);
  let rAnim = sampleAction(raniSpr, 'IDLE', p, 1.5);

  if (p < 0.32) {
    const t = p / 0.32;
    sx = viewW * lerp(0.20, 0.44, easeInOutCubic(t));
    rx = viewW * lerp(0.76, 0.54, easeInOutCubic(t));
    sAnim = sampleAction(sheruSpr, 'RUN', t, 1.6);
    rAnim = sampleAction(raniSpr, 'JUMP', t, 1.6);
    rLift = -Math.abs(Math.sin(t * Math.PI * 2)) * 20;
    sAfter = [{dx: -24, dy: 0, alpha: 0.35}];
  } else if (p < 0.72) {
    const t = (p - 0.32) / 0.40;
    sx = viewW * 0.45;
    rx = viewW * 0.54;
    // Double jubilant celebration twirl + Sheru ecstatic victory leap & sabre flourish!
    sAnim = t < 0.55 ? sampleAction(sheruSpr, 'SWORD_ATTACK', t * 1.8, 1.2) : sampleAction(sheruSpr, 'JUMP', (t - 0.55) * 2.2, 1, false);
    const hop = Math.sin(t * Math.PI);
    sLift = -hop * 42;
    sScaleX = lerp(1.12, 0.88, hop);
    sScaleY = lerp(0.88, 1.20, hop);
    sAura = 'rgba(253, 224, 71, 0.76)';
    if (t < 0.65) {
      drawSwordSlashArc(ctx, sx + sSize * 0.08, floorY - sSize * 0.58 + sLift, true, 'UPPERCUT', true, t / 0.65);
    }
    rAnim = sampleAction(raniSpr, 'JUMP', t, 2.2);
    rTwirl = t * Math.PI * 4;
    rLift = -hop * 34;
    drawTwirlRibbons(ctx, rx, floorY - rSize * 0.55 + rLift, rSize * 1.1, t, time);
  } else {
    const t = (p - 0.72) / 0.28;
    sx = viewW * 0.45;
    rx = viewW * 0.54;
    sAnim = sampleAction(sheruSpr, 'IDLE', t, 1);
    rAnim = sampleAction(raniSpr, 'IDLE', t, 1);
    sGlint = Math.sin(t * Math.PI);
    drawHeartSparkHalo(ctx, (sx + rx) * 0.5, floorY - sSize * 0.76, Math.sin(t * Math.PI), time);
  }

  drawTransformedActor(ctx, raniSpr, rAnim, assets, {
    footX: rx,
    floorY,
    liftY: rLift,
    size: rSize,
    facingRight: false,
    twirlAngle: rTwirl,
  }, time);

  drawTransformedActor(ctx, sheruSpr, sAnim, assets, {
    footX: sx,
    floorY,
    liftY: sLift,
    size: sSize,
    facingRight: true,
    scaleX: sScaleX,
    scaleY: sScaleY,
    auraColor: sAura,
    glintStrength: sGlint,
    afterimages: sAfter,
  }, time);

  drawFxLayer(ctx, profile, viewW, viewH, time, p, assets, floorY);
  ctx.restore();
  renderCinemaChromeAndBlackout(ctx, viewW, viewH, profile, p);
}
