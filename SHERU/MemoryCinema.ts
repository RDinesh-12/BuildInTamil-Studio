import {drawGroundShadow} from './ProceduralSprites';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';

/**
 * Multi-Scene Hyperframe Motion-Comic Memory Cutscene Renderer for SHERU.
 * Each defeated Boss (Zones 1-7) unlocks a unique hand-drawn illustrated memory
 * animated with camera keyframe curves, layered weather/light FX, and distinct
 * Sheru & Rani choreography. Zero text overlays (silent universal cinema).
 */

export type MemoryFxKind =
  | 'marigold_sunset'
  | 'monsoon_rain'
  | 'fireworks'
  | 'station_steam'
  | 'lotus_fireflies'
  | 'storm_ambush'
  | 'dawn_embers';

interface CameraRig {
  zoom0: number;
  zoom1: number;
  panX0: number; // -0.5..0.5 normalized horizontal camera offset
  panX1: number;
  panY0: number; // -0.5..0.5 normalized vertical camera offset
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
    durationSec: 4.5,
    fallbackStops: ['#3b1230', '#c2410c', '#1c0f0a'],
    tintRgba: 'rgba(251, 146, 60, 0.14)',
    vignetteEdgeRgba: 'rgba(24, 9, 14, 0.72)',
    hairlineColor: 'rgba(251, 191, 36, 0.45)',
    fxKind: 'marigold_sunset',
    cam: {zoom0: 1.03, zoom1: 1.15, panX0: -0.26, panX1: 0.24, panY0: 0.08, panY1: -0.14},
    actors: {
      sheruFrac0: 0.36,
      sheruFrac1: 0.43,
      sheruFaceRight: true,
      raniFrac0: 0.56,
      raniFrac1: 0.51,
      raniFaceRight: false,
      floorFrac: 0.85,
      scaleMult: 1.02,
    },
  },
  2: {
    zoneId: 2,
    bgKey: 'mem_scene_2',
    durationSec: 4.5,
    fallbackStops: ['#0f293a', '#164e63', '#0b131e'],
    tintRgba: 'rgba(56, 189, 248, 0.10)',
    vignetteEdgeRgba: 'rgba(6, 15, 24, 0.76)',
    hairlineColor: 'rgba(245, 158, 11, 0.42)',
    fxKind: 'monsoon_rain',
    cam: {zoom0: 1.04, zoom1: 1.16, panX0: 0.2, panX1: -0.16, panY0: -0.1, panY1: 0.1},
    actors: {
      sheruFrac0: 0.33,
      sheruFrac1: 0.44,
      sheruFaceRight: true,
      raniFrac0: 0.47,
      raniFrac1: 0.56,
      raniFaceRight: false,
      floorFrac: 0.86,
      scaleMult: 1.0,
    },
  },
  3: {
    zoneId: 3,
    bgKey: 'mem_scene_3',
    durationSec: 4.5,
    fallbackStops: ['#090b28', '#311042', '#170a1c'],
    tintRgba: 'rgba(244, 114, 182, 0.11)',
    vignetteEdgeRgba: 'rgba(10, 7, 22, 0.72)',
    hairlineColor: 'rgba(244, 114, 182, 0.45)',
    fxKind: 'fireworks',
    cam: {zoom0: 1.03, zoom1: 1.14, panX0: -0.12, panX1: 0.14, panY0: 0.24, panY1: -0.28},
    actors: {
      sheruFrac0: 0.41,
      sheruFrac1: 0.42,
      sheruFaceRight: true,
      raniFrac0: 0.54,
      raniFrac1: 0.52,
      raniFaceRight: false,
      floorFrac: 0.86,
      scaleMult: 1.02,
    },
  },
  4: {
    zoneId: 4,
    bgKey: 'mem_scene_4',
    durationSec: 4.6,
    fallbackStops: ['#382817', '#854d0e', '#1c1917'],
    tintRgba: 'rgba(253, 224, 71, 0.12)',
    vignetteEdgeRgba: 'rgba(24, 16, 10, 0.74)',
    hairlineColor: 'rgba(253, 224, 71, 0.48)',
    fxKind: 'station_steam',
    cam: {zoom0: 1.05, zoom1: 1.16, panX0: -0.28, panX1: 0.22, panY0: -0.05, panY1: 0.08},
    actors: {
      sheruFrac0: 0.55,
      sheruFrac1: 0.61,
      sheruFaceRight: true,
      raniFrac0: 0.72,
      raniFrac1: 0.69,
      raniFaceRight: false,
      floorFrac: 0.86,
      scaleMult: 0.98,
    },
  },
  5: {
    zoneId: 5,
    bgKey: 'mem_scene_5',
    durationSec: 4.5,
    fallbackStops: ['#0d242a', '#24234a', '#0c1317'],
    tintRgba: 'rgba(52, 211, 153, 0.09)',
    vignetteEdgeRgba: 'rgba(8, 14, 22, 0.72)',
    hairlineColor: 'rgba(167, 243, 208, 0.42)',
    fxKind: 'lotus_fireflies',
    cam: {zoom0: 1.04, zoom1: 1.15, panX0: 0.16, panX1: -0.14, panY0: 0.22, panY1: -0.22},
    actors: {
      sheruFrac0: 0.36,
      sheruFrac1: 0.42,
      sheruFaceRight: true,
      raniFrac0: 0.62,
      raniFrac1: 0.55,
      raniFaceRight: false,
      floorFrac: 0.87,
      scaleMult: 1.0,
    },
  },
  6: {
    zoneId: 6,
    bgKey: 'mem_scene_6',
    durationSec: 4.8,
    fallbackStops: ['#0f172a', '#450a0a', '#050811'],
    tintRgba: 'rgba(220, 38, 38, 0.13)',
    vignetteEdgeRgba: 'rgba(6, 5, 14, 0.80)',
    hairlineColor: 'rgba(248, 113, 113, 0.48)',
    fxKind: 'storm_ambush',
    cam: {
      zoom0: 1.04,
      zoom1: 1.18,
      panX0: -0.14,
      panX1: 0.08,
      panY0: 0.12,
      panY1: -0.18,
      shakeAmp: 2.2,
    },
    actors: {
      sheruFrac0: 0.44,
      sheruFrac1: 0.48,
      sheruFaceRight: true,
      raniFrac0: 0.34,
      raniFrac1: 0.30,
      raniFaceRight: true,
      floorFrac: 0.86,
      scaleMult: 1.03,
      cameoDonKaal: true,
    },
  },
  7: {
    zoneId: 7,
    bgKey: 'mem_scene_7',
    durationSec: 4.8,
    fallbackStops: ['#3b0d1f', '#b45309', '#14080e'],
    tintRgba: 'rgba(251, 146, 60, 0.16)',
    vignetteEdgeRgba: 'rgba(18, 8, 12, 0.74)',
    hairlineColor: 'rgba(251, 191, 36, 0.55)',
    fxKind: 'dawn_embers',
    cam: {zoom0: 1.03, zoom1: 1.17, panX0: -0.22, panX1: 0.20, panY0: 0.14, panY1: -0.20},
    actors: {
      sheruFrac0: 0.30,
      sheruFrac1: 0.42,
      sheruFaceRight: true,
      raniFrac0: 0.62,
      raniFrac1: 0.65,
      raniFaceRight: false,
      floorFrac: 0.86,
      scaleMult: 1.04,
      raniFadeOut: true,
    },
  },
};

export function getMemoryProfile(zoneId: number): MemorySceneProfile {
  return MEMORY_PROFILES[zoneId] ?? MEMORY_PROFILES[1];
}

export function getMemoryChoreography(
  zoneId: number,
  progress: number,
): {sheruAction: string; sheruRate: number; raniAction: string; raniRate: number} {
  switch (zoneId) {
    case 1:
      return progress < 0.72
        ? {sheruAction: 'WALK', sheruRate: 0.72, raniAction: 'WALK', raniRate: 0.72}
        : {sheruAction: 'IDLE', sheruRate: 0.8, raniAction: 'IDLE', raniRate: 0.8};
    case 2:
      return {sheruAction: 'WALK', sheruRate: 0.86, raniAction: 'WALK', raniRate: 0.86};
    case 3:
      return {
        sheruAction: 'IDLE',
        sheruRate: 0.85,
        raniAction: progress > 0.25 && progress < 0.8 ? 'JUMP' : 'IDLE',
        raniRate: 0.95,
      };
    case 4:
      return progress < 0.5
        ? {sheruAction: 'WALK', sheruRate: 0.75, raniAction: 'IDLE', raniRate: 0.85}
        : {
            sheruAction: 'IDLE',
            sheruRate: 0.85,
            raniAction: progress < 0.78 ? 'JUMP' : 'IDLE',
            raniRate: 0.8,
          };
    case 5:
      return progress < 0.62
        ? {sheruAction: 'WALK', sheruRate: 0.7, raniAction: 'WALK', raniRate: 0.65}
        : {sheruAction: 'IDLE', sheruRate: 0.75, raniAction: 'IDLE', raniRate: 0.75};
    case 6:
      if (progress < 0.38) {
        return {sheruAction: 'RUN', sheruRate: 0.9, raniAction: 'IDLE', raniRate: 0.9};
      }
      if (progress < 0.72) {
        return {sheruAction: 'SWORD_ATTACK', sheruRate: 0.85, raniAction: 'JUMP', raniRate: 0.8};
      }
      return {sheruAction: 'IDLE', sheruRate: 0.9, raniAction: 'IDLE', raniRate: 0.9};
    case 7:
    default:
      if (progress < 0.48) {
        return {sheruAction: 'RUN', sheruRate: 1.0, raniAction: 'IDLE', raniRate: 0.8};
      }
      return progress < 0.8
        ? {sheruAction: 'SWORD_ATTACK', sheruRate: 0.95, raniAction: 'IDLE', raniRate: 0.75}
        : {sheruAction: 'IDLE', sheruRate: 0.9, raniAction: 'IDLE', raniRate: 0.75};
  }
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

function drawCoverWithCameraRig(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  profile: MemorySceneProfile,
  w: number,
  h: number,
  easeP: number,
  time: number,
) {
  const zoom = lerp(profile.cam.zoom0, profile.cam.zoom1, easeP);
  const shakeX =
    profile.cam.shakeAmp && profile.fxKind === 'storm_ambush'
      ? Math.sin(time * 27) * profile.cam.shakeAmp
      : 0;
  const shakeY =
    profile.cam.shakeAmp && profile.fxKind === 'storm_ambush'
      ? Math.cos(time * 23) * profile.cam.shakeAmp * 0.7
      : 0;

  if (!bgImg || !bgImg.complete || bgImg.naturalWidth === 0) {
    const fallback = ctx.createLinearGradient(0, 0, 0, h);
    fallback.addColorStop(0, profile.fallbackStops[0]);
    fallback.addColorStop(0.55, profile.fallbackStops[1]);
    fallback.addColorStop(1, profile.fallbackStops[2]);
    ctx.fillStyle = fallback;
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

  const dx = -slackX * (0.5 + panX * 0.85) + shakeX;
  const dy = -slackY * (0.5 + panY * 0.85) + shakeY;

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
      // Golden sun-glint orbs + fluttering marigold & rose petals
      const glint = ctx.createRadialGradient(w * 0.62, h * 0.42, 8, w * 0.62, h * 0.42, w * 0.42);
      glint.addColorStop(0, 'rgba(254, 240, 138, 0.26)');
      glint.addColorStop(0.5, 'rgba(251, 146, 60, 0.11)');
      glint.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glint;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 20; i++) {
        const seed = i * 29.7;
        const px = ((i / 20) * w + time * (42 + (i % 4) * 14) + Math.sin(time * 2 + seed) * 26) % (w + 60) - 30;
        const py = ((seed * 19 + time * (22 + (i % 3) * 9)) % (h * 0.88));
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
      // Diagonal monsoon rain + warm lantern mist + raindrop puddle rings on cobblestones
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 52; i++) {
        const rx = ((i * 73.1 + time * 190) % (w + 140)) - 70;
        const ry = ((i * 119.3 + time * 720) % (h + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 14, ry + 34);
        ctx.stroke();
      }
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
      // Sparkling bursts & starlight shimmer synced to the rooftop sky
      const colors = ['#f472b6', '#38bdf8', '#facc15', '#c084fc', '#fb7185'];
      for (let b = 0; b < 5; b++) {
        const bx = w * (0.24 + b * 0.13);
        const by = h * (0.24 + (b % 2) * 0.09);
        const pulse = (time * 0.8 + b * 0.21) % 1;
        ctx.globalAlpha = (1 - pulse) * 0.65;
        const rad = 18 + pulse * 62;
        ctx.fillStyle = colors[b % colors.length];
        for (let s = 0; s < 10; s++) {
          const ang = (s / 10) * Math.PI * 2 + b;
          const sx = bx + Math.cos(ang) * rad;
          const sy = by + Math.sin(ang) * rad;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'station_steam': {
      // Diagonal sunlit cathedral rays + drifting train platform steam clouds
      ctx.fillStyle = 'rgba(254, 240, 138, 0.09)';
      for (let r = 0; r < 4; r++) {
        const rx = w * (0.1 + r * 0.16) + Math.sin(time * 0.6 + r) * 14;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 65, 0);
        ctx.lineTo(rx + 260, h);
        ctx.lineTo(rx + 150, h);
        ctx.closePath();
        ctx.fill();
      }
      for (let c = 0; c < 8; c++) {
        const cx = ((c * 195 + time * (26 + (c % 3) * 8)) % (w + 260)) - 130;
        const cy = h * 0.72 + Math.sin(time * 0.9 + c) * 14;
        const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 96);
        rg.addColorStop(0, 'rgba(255, 250, 235, 0.22)');
        rg.addColorStop(1, 'rgba(255, 250, 235, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, 96, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'lotus_fireflies': {
      // Glowing fireflies & drifting moonbeams over the courtyard pond
      for (let f = 0; f < 22; f++) {
        const fx = w * (0.12 + ((f * 41) % 76) * 0.01) + Math.sin(time * 1.4 + f) * 28;
        const fy = h * (0.35 + ((f * 23) % 45) * 0.01) + Math.cos(time * 1.8 + f * 0.7) * 18;
        const glowAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 4.2 + f * 1.3));
        ctx.globalAlpha = glowAlpha;
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 11);
        fg.addColorStop(0, '#fef08a');
        fg.addColorStop(0.45, 'rgba(110, 231, 183, 0.5)');
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, fy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'storm_ambush': {
      // Menacing Don Kaal archway silhouette cameo during mid-flash + lightning storm rain
      const flashWave = Math.pow(Math.max(0, Math.sin(time * 2.9) * Math.cos(time * 6.7)), 6);
      if (profile.actors.cameoDonKaal) {
        const kaalImg = assets.don_kaal_idle;
        if (kaalImg && kaalImg.complete && kaalImg.naturalWidth > 0) {
          const kaalAlpha = clamp01(Math.sin(progress * Math.PI) * (0.38 + flashWave * 0.52));
          ctx.save();
          ctx.globalAlpha = kaalAlpha;
          ctx.filter = 'brightness(0.18) contrast(1.4)';
          const kw = 86;
          const kh = 86;
          ctx.drawImage(kaalImg, 0, 0, 256, 256, w * 0.5 - kw * 0.5, floorY - kh - 26, kw, kh);
          ctx.restore();
        }
      }
      if (flashWave > 0.25) {
        ctx.fillStyle = `rgba(224, 242, 254, ${(flashWave * 0.28).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.38)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 60; i++) {
        const rx = ((i * 89 + time * 260) % (w + 160)) - 80;
        const ry = ((i * 107 + time * 900) % (h + 90)) - 45;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 18, ry + 38);
        ctx.stroke();
      }
      break;
    }

    case 'dawn_embers': {
      // Sweeping sunrise glare + rising crimson-gold wind embers before the final rescue assault
      const sunGrad = ctx.createRadialGradient(w * 0.72, h * 0.32, 12, w * 0.72, h * 0.32, w * 0.48);
      sunGrad.addColorStop(0, 'rgba(254, 243, 199, 0.34)');
      sunGrad.addColorStop(0.45, 'rgba(251, 146, 60, 0.16)');
      sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.24)';
      ctx.lineWidth = 1.5;
      for (let wLine = 0; wLine < 10; wLine++) {
        const wy = h * (0.22 + wLine * 0.065);
        const wx = ((time * (440 + wLine * 45) + wLine * 190) % (w + 300)) - 220;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 120, wy - 8);
        ctx.stroke();
      }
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
  }
  ctx.restore();
}

export function drawHyperframeMemoryScene(
  ctx: CanvasRenderingContext2D,
  zoneId: number,
  sheruSpr: SpriteRenderer,
  sheruAnim: SpriteAnimationState,
  raniSpr: SpriteRenderer,
  raniAnim: SpriteAnimationState,
  assets: Record<string, HTMLImageElement | null>,
  viewW: number,
  viewH: number,
  time: number,
  progress: number,
) {
  const profile = getMemoryProfile(zoneId);
  const p = clamp01(progress);
  const easeP = easeInOutCubic(p);

  // 1. Hand-drawn illustrated artwork driven by Hyperframes camera curve
  drawCoverWithCameraRig(ctx, assets[profile.bgKey], profile, viewW, viewH, easeP, time);

  // 2. Painterly atmosphere color wash so pixel sprites melt cleanly into the watercolor light
  ctx.save();
  ctx.fillStyle = profile.tintRgba;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();

  // 3. Soft floor anchor on the hand-drawn foreground + grounded Sheru & Rani choreography
  const floorY = Math.round(viewH * profile.actors.floorFrac);
  const actorScale = profile.actors.scaleMult ?? 1;
  const sSize = Math.round(clamp(viewH * 0.16, 84, 128) * actorScale);
  const rSize = Math.round(sSize * 0.95);

  const sx = viewW * lerp(profile.actors.sheruFrac0, profile.actors.sheruFrac1, easeP) - sSize * 0.5;
  const rx = viewW * lerp(profile.actors.raniFrac0, profile.actors.raniFrac1, easeP) - rSize * 0.5;
  const jumpHop =
    raniAnim.currentAction === 'JUMP' ? Math.abs(Math.sin(time * 4.5)) * 18 : 0;

  drawGroundShadow(ctx, sx + sSize * 0.5, floorY + 2, sSize * 0.44, 0.36);

  ctx.save();
  if (!profile.actors.sheruFaceRight) {
    ctx.translate(sx + sSize, floorY - sSize + 6);
    ctx.scale(-1, 1);
    sheruSpr.draw(ctx, sheruAnim, 0, 0, sSize, sSize, assets);
  } else {
    sheruSpr.draw(ctx, sheruAnim, sx, floorY - sSize + 6, sSize, sSize, assets);
  }
  ctx.restore();

  // Rani sprite (optional spirit fade in Zone 7 dawn memory)
  const raniAlpha = profile.actors.raniFadeOut ? clamp01(1 - easeP * 1.15) : 1;
  if (raniAlpha > 0.02) {
    drawGroundShadow(ctx, rx + rSize * 0.5, floorY + 2, rSize * 0.42, 0.34 * raniAlpha);
    ctx.save();
    ctx.globalAlpha = raniAlpha;
    if (!profile.actors.raniFaceRight) {
      ctx.translate(rx + rSize, floorY - rSize + 6 - jumpHop);
      ctx.scale(-1, 1);
      raniSpr.draw(ctx, raniAnim, 0, 0, rSize, rSize, assets);
    } else {
      raniSpr.draw(ctx, raniAnim, rx, floorY - rSize + 6 - jumpHop, rSize, rSize, assets);
    }
    ctx.restore();
  }

  // 4. Zone-exclusive atmospheric foreground FX layer + Don Kaal Zone 6 cameo
  drawFxLayer(ctx, profile, viewW, viewH, time, p, assets, floorY);

  // 5. Graphic-novel cinema vignette, warm outer edge grade, top/bottom matte & smooth fades
  ctx.save();
  const vig = ctx.createRadialGradient(
    viewW * 0.5,
    viewH * 0.48,
    viewH * 0.24,
    viewW * 0.5,
    viewH * 0.5,
    Math.max(viewW, viewH) * 0.72,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, profile.vignetteEdgeRgba);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);

  const barH = Math.round(viewH * 0.082);
  ctx.fillStyle = '#07040a';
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
  if (p < 0.12) fade = 1 - p / 0.12;
  else if (p > 0.88) fade = (p - 0.88) / 0.12;
  if (fade > 0.01) {
    ctx.fillStyle = `rgba(7, 4, 10, ${clamp01(fade).toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  ctx.restore();
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
