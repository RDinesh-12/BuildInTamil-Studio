// tslint:disable
/* eslint-disable */
import {
  Clock,
  HelpCircle,
  Home,
  Info,
  Menu,
  Pause,
  Play,
  RotateCw,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  BACKDROP_CROSSFADE_SEC,
  BOMB_REVIVE_GRACE_SEC,
  FRUIT_SPECS,
  FruitKind,
  getConfig,
  LIVES_REVIVE_GRACE_SEC,
  MAX_REVIVES_PER_RUN,
  QualityMode,
  REWARDED_AD_DURATION_SEC,
  SCENE_THEMES,
  SCORE_TIER_INTERVAL,
  STORAGE_KEYS,
  THEME,
} from './constants';
import {
  initPlaygamaBridge,
  notifyGameplayStarted,
  notifyGameplayStopped,
  notifyGameReady,
  registerFallbackRewardedAd,
  showRewardedAd,
} from './services/playgamaBridge';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  clamp,
  drawAsset,
  formatTime,
  gameAudio,
  GameState,
  MenuOverlay,
  Overlay,
  prepareCanvas,
  useAssets,
  useInput,
  useIsMobile,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

const BACKGROUND_MUSIC_URL = 'assets/audio/bgm_garden_breeze.mp3';

const ASSETS_MANIFEST: Record<string, string> = {
  garden_backdrop: 'assets/images/garden_backdrop.png',
  garden_backdrop_sunset: 'assets/images/garden_backdrop_sunset.png',
  garden_backdrop_twilight: 'assets/images/garden_backdrop_twilight.png',
  garden_backdrop_moonlit: 'assets/images/garden_backdrop_moonlit.png',
  fruit_apple: 'assets/images/fruit_apple.png',
  fruit_watermelon: 'assets/images/fruit_watermelon.png',
  fruit_orange: 'assets/images/fruit_orange.png',
  fruit_mango: 'assets/images/fruit_mango.png',
  fruit_pineapple: 'assets/images/fruit_pineapple.png',
  fruit_strawberry: 'assets/images/fruit_strawberry.png',
  fruit_peach: 'assets/images/fruit_peach.png',
  fruit_dragonfruit: 'assets/images/fruit_dragonfruit.png',
  fruit_golden: 'assets/images/fruit_golden.png',
  ember_bomb: 'assets/images/ember_bomb.png',
};

const REGULAR_FRUITS: FruitKind[] = [
  'watermelon',
  'pineapple',
  'dragonfruit',
  'mango',
  'apple',
  'orange',
  'peach',
  'strawberry',
];

type GameMode = 'classic' | 'zen';
type FailReason = 'bomb' | 'lives' | null;
type ParticleShape =
  | 'circle'
  | 'petal'
  | 'starburst'
  | 'leaf'
  | 'orb'
  | 'shard'
  | 'diamond'
  | 'crescent';

interface MilestoneToast {
  id: number;
  score: number;
  title: string;
  tier: number;
  accentHex: string;
}

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

interface AirborneItem {
  id: number;
  isBomb: boolean;
  kind: FruitKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  w: number;
  h: number;
  hitRadius: number;
  peakReached: boolean;
  sliced: boolean;
  spawnTime: number;
}

interface SlicedHalf {
  kind: FruitKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  cutAngle: number;
  side: -1 | 1;
  w: number;
  h: number;
  alpha: number;
  fleshColor: string;
}

interface JuiceParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  rimColor?: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  isSpark: boolean;
  shape: ParticleShape;
  rot: number;
  vRot: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  subText?: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface BladePoint {
  x: number;
  y: number;
  age: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  alpha: number;
  swayPhase: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface MissedMarker {
  x: number;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
}

interface RunStats {
  fruitsSliced: number;
  perfectSlices: number;
  maxCombo: number;
  goldenSliced: number;
  elapsedSec: number;
}

interface OffscreenStamps {
  goldHalo: HTMLCanvasElement;
  amberGlow: HTMLCanvasElement;
  tealGlow: HTMLCanvasElement;
  starburst: HTMLCanvasElement;
}

function createRadialStamp(
  size: number,
  innerColor: string,
  outerColor: string,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const cctx = c.getContext('2d');
  if (cctx) {
    const r = size / 2;
    const grad = cctx.createRadialGradient(r, r, r * 0.1, r, r, r);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(1, outerColor);
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);
  }
  return c;
}

function createStarburstStamp(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const cctx = c.getContext('2d');
  if (cctx) {
    const r = size / 2;
    cctx.translate(r, r);
    cctx.fillStyle = '#FDE047';
    cctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const rad = k % 2 === 0 ? r * 0.92 : r * 0.32;
      const ang = (k / 8) * Math.PI * 2;
      if (k === 0) cctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else cctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    cctx.closePath();
    cctx.fill();
    cctx.fillStyle = '#FFFFFF';
    cctx.beginPath();
    cctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    cctx.fill();
  }
  return c;
}

function buildOffscreenStamps(): OffscreenStamps {
  return {
    goldHalo: createRadialStamp(
      128,
      'rgba(255, 240, 160, 0.72)',
      'rgba(255, 215, 80, 0)',
    ),
    amberGlow: createRadialStamp(
      64,
      'rgba(253, 224, 130, 0.65)',
      'rgba(251, 191, 36, 0)',
    ),
    tealGlow: createRadialStamp(
      64,
      'rgba(153, 246, 228, 0.6)',
      'rgba(45, 212, 191, 0)',
    ),
    starburst: createStarburstStamp(48),
  };
}

function recycleAt<T>(active: T[], free: T[], index: number): void {
  free.push(active[index]);
  const last = active.length - 1;
  if (index !== last) {
    active[index] = active[last];
  }
  active.pop();
}

function getEntityDrawSize(
  kind: FruitKind | 'bomb',
  scale = 1,
): {w: number; h: number} {
  let baseW: number;
  let baseH: number;
  switch (kind) {
    case 'watermelon':
      baseH = getConfig('assetWatermelonHeight');
      baseW = baseH * getConfig('assetWatermelonAspectRatio');
      break;
    case 'pineapple':
      baseH = getConfig('assetPineappleHeight');
      baseW = baseH * getConfig('assetPineappleAspectRatio');
      break;
    case 'dragonfruit':
      baseH = getConfig('assetDragonfruitHeight');
      baseW = baseH * getConfig('assetDragonfruitAspectRatio');
      break;
    case 'mango':
      baseH = getConfig('assetMangoHeight');
      baseW = baseH * getConfig('assetMangoAspectRatio');
      break;
    case 'apple':
      baseH = getConfig('assetAppleHeight');
      baseW = baseH * getConfig('assetAppleAspectRatio');
      break;
    case 'orange':
      baseH = getConfig('assetOrangeHeight');
      baseW = baseH * getConfig('assetOrangeAspectRatio');
      break;
    case 'peach':
      baseH = getConfig('assetPeachHeight');
      baseW = baseH * getConfig('assetPeachAspectRatio');
      break;
    case 'strawberry':
      baseH = getConfig('assetStrawberryHeight');
      baseW = baseH * getConfig('assetStrawberryAspectRatio');
      break;
    case 'golden':
      baseH = getConfig('assetGoldenHeight');
      baseW = baseH * getConfig('assetGoldenAspectRatio');
      break;
    case 'bomb':
      baseH = getConfig('assetBombHeight');
      baseW = baseH * getConfig('assetBombAspectRatio');
      break;
  }
  return {w: baseW * scale, h: baseH * scale};
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function drawCoverBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  width: number,
  height: number,
  fallbackColor: string,
) {
  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const drawX = (width - drawW) * 0.5;
    const drawY = (height - drawH) * 0.5;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#DCEEF2');
    grad.addColorStop(0.55, fallbackColor);
    grad.addColorStop(1, '#DCE8C8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
}

function closestPointOnSegment(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
): {x: number; y: number; dist: number} {
  const abx = bx - ax;
  const aby = by - ay;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq <= 1e-6) {
    return {x: ax, y: ay, dist: Math.hypot(cx - ax, cy - ay)};
  }
  const t = Math.max(
    0,
    Math.min(1, ((cx - ax) * abx + (cy - ay) * aby) / abLenSq),
  );
  const px = ax + abx * t;
  const py = ay + aby * t;
  return {x: px, y: py, dist: Math.hypot(cx - px, cy - py)};
}

function loadStoredNumber(key: string): number {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveStoredNumber(key: string, val: number): void {
  try {
    window.localStorage.setItem(key, String(Math.floor(val)));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function loadStoredBool(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function loadStoredQualityMode(key: string): QualityMode {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === 'auto' || raw === 'high' || raw === 'smooth') return raw;
    return 'auto';
  } catch {
    return 'auto';
  }
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const initialW =
    typeof window !== 'undefined' && window.innerWidth > 0
      ? window.innerWidth
      : (getConfig('baseCanvasWidth') as number);
  const initialH =
    typeof window !== 'undefined' && window.innerHeight > 0
      ? window.innerHeight
      : (getConfig('baseCanvasHeight') as number);
  const [stageSize, setStageSize] = useState<{w: number; h: number}>({
    w: initialW,
    h: initialH,
  });
  const viewportRef = useRef<{w: number; h: number}>({
    w: initialW,
    h: initialH,
  });
  const isMobile = useIsMobile();
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  // --- GLOBAL PAUSE STATE ---
  const lastCancelRef = useRef(false);

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const assetsRef = useRef(assets);
  assetsRef.current = assets;

  // --- PERFORMANCE & QUALITY MANAGEMENT ---
  const [qualityMode, setQualityMode] = useState<QualityMode>(() =>
    loadStoredQualityMode(STORAGE_KEYS.qualityMode),
  );
  const qualityModeRef = useRef<QualityMode>(qualityMode);
  qualityModeRef.current = qualityMode;

  const autoThrottledRef = useRef(false);
  const [isAutoThrottled, setIsAutoThrottled] = useState(false);
  const fpsMonitorRef = useRef({
    windowMs: 0,
    windowFrames: 0,
    lowFpsMs: 0,
    goodFpsMs: 0,
  });

  // Offscreen cached scaled backdrops & particle/glow stamps
  const backdropCacheRef = useRef<{
    pixelW: number;
    pixelH: number;
    canvases: Map<string, HTMLCanvasElement>;
  }>({
    pixelW: 0,
    pixelH: 0,
    canvases: new Map(),
  });
  const stampsRef = useRef<OffscreenStamps | null>(null);

  // --- MODE, AUDIO, HAPTICS, & OVERLAY STATES ---
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const selectedModeRef = useRef<GameMode>('classic');
  selectedModeRef.current = selectedMode;

  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const isGameMenuOpenRef = useRef(false);
  isGameMenuOpenRef.current = isGameMenuOpen;

  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const isHowToPlayOpenRef = useRef(false);
  isHowToPlayOpenRef.current = isHowToPlayOpen;

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isSettingsOpenRef = useRef(false);
  isSettingsOpenRef.current = isSettingsOpen;

  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [isSfxMuted, setIsSfxMuted] = useState(() => gameAudio.getMuteState());
  const [isAdAudioPaused, setIsAdAudioPaused] = useState(false);
  const [hapticsEnabled, setHapticsEnabled] = useState(() =>
    loadStoredBool(STORAGE_KEYS.hapticsEnabled, getConfig('enableHaptics')),
  );
  const hapticsEnabledRef = useRef(hapticsEnabled);
  hapticsEnabledRef.current = hapticsEnabled;

  const [classicBest, setClassicBest] = useState(() =>
    loadStoredNumber(STORAGE_KEYS.classicBest),
  );
  const [zenBest, setZenBest] = useState(() =>
    loadStoredNumber(STORAGE_KEYS.zenBest),
  );
  const [isNewBest, setIsNewBest] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [activeComboDisplay, setActiveComboDisplay] = useState(0);
  const lastDisplayedComboRef = useRef(0);
  const [activeThemeTier, setActiveThemeTier] = useState(0);
  const [milestoneToast, setMilestoneToast] = useState<MilestoneToast | null>(
    null,
  );
  const milestoneToastIdRef = useRef(1);

  const [failReason, setFailReason] = useState<FailReason>(null);
  const failReasonRef = useRef<FailReason>(null);
  const [revivesUsed, setRevivesUsed] = useState(0);
  const revivesUsedRef = useRef(0);
  const [isWatchingRewardAd, setIsWatchingRewardAd] = useState(false);
  const isWatchingRewardAdRef = useRef(false);
  isWatchingRewardAdRef.current = isWatchingRewardAd;
  const [adSecondsLeft, setAdSecondsLeft] = useState(REWARDED_AD_DURATION_SEC);
  const [adProgress, setAdProgress] = useState(0);
  const fallbackAdResolverRef = useRef<((rewarded: boolean) => void) | null>(
    null,
  );

  const [graceBadgeLabel, setGraceBadgeLabel] = useState<string | null>(null);
  const lastGraceBadgeRef = useRef<string | null>(null);
  const bombGraceTimerRef = useRef(0);
  const missedGraceTimerRef = useRef(0);

  const [runSummary, setRunSummary] = useState<RunStats>({
    fruitsSliced: 0,
    perfectSlices: 0,
    maxCombo: 0,
    goldenSliced: 0,
    elapsedSec: 0,
  });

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

  const startLevel = initialLevel;
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: startScore,
    level: startLevel,
    lives: getConfig('startingLives'),
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // Apply initial audio volumes & initialize Playgama bridge
  useEffect(() => {
    gameAudio.setVolume(getConfig('defaultSfxVolume'));
    void initPlaygamaBridge();
  }, []);

  // Notify Playgama game_ready once assets are ready
  useEffect(() => {
    if (assetsReady) {
      backdropCacheRef.current.canvases.clear();
      notifyGameReady();
    }
  }, [assetsReady]);

  // Notify Playgama gameplay_stopped when paused via menu or system PAUSED
  useEffect(() => {
    if (gameState.status === 'PLAYING') {
      if (isGameMenuOpen) {
        notifyGameplayStopped();
      } else {
        notifyGameplayStarted();
      }
    } else if (
      gameState.status === 'PAUSED' ||
      gameState.status === 'GAME_OVER' ||
      gameState.status === 'VICTORY'
    ) {
      notifyGameplayStopped();
    }
  }, [gameState.status, isGameMenuOpen]);

  // Load Google Fonts dynamically for distinctive watercolor storybook typography
  useEffect(() => {
    const id = 'fruit-breeze-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,900&family=Nunito:wght@500;700;800;900&display=swap';
      document.head.appendChild(link);
    }
  }, []);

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

  // Game Over SFX & High Score Persistence
  useEffect(() => {
    if (gameState.status === 'GAME_OVER') {
      gameAudio.playDefeatMotif();
      const mode = selectedModeRef.current;
      const finalScore = gameState.score;
      if (mode === 'classic') {
        setClassicBest((prev) => {
          if (finalScore > prev) {
            saveStoredNumber(STORAGE_KEYS.classicBest, finalScore);
            setIsNewBest(true);
            return finalScore;
          }
          return prev;
        });
      } else {
        setZenBest((prev) => {
          if (finalScore > prev) {
            saveStoredNumber(STORAGE_KEYS.zenBest, finalScore);
            setIsNewBest(true);
            return finalScore;
          }
          return prev;
        });
      }
      setRunSummary({...statsRef.current});
    }
  }, [gameState.status, gameState.score]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START';
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status]);

  const inputRef = useInput(canvasRef, true, {
    width: stageSize.w,
    height: stageSize.h,
  });

  // --- SIMULATION & OBJECT POOL REFS (Zero GC Churn at 60/120 FPS) ---
  const nextIdRef = useRef(1);
  const itemsRef = useRef<AirborneItem[]>([]);
  const halvesRef = useRef<SlicedHalf[]>([]);
  const halfFreePoolRef = useRef<SlicedHalf[]>([]);
  const particlesRef = useRef<JuiceParticle[]>([]);
  const particleFreePoolRef = useRef<JuiceParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const popupFreePoolRef = useRef<FloatingPopup[]>([]);
  const bladeTrailRef = useRef<BladePoint[]>([]);
  const windStreaksRef = useRef<WindStreak[]>([]);
  const missedMarkersRef = useRef<MissedMarker[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const shockwaveFreePoolRef = useRef<ShockwaveRing[]>([]);
  const petalsRef = useRef<Petal[]>([]);

  const prevPointerRef = useRef<{x: number; y: number; down: boolean}>({
    x: initialW / 2,
    y: initialH / 2,
    down: false,
  });

  // Real-time buffered pointer drag tracking
  const dragStateRef = useRef<{
    down: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
    curX: number;
    curY: number;
  }>({
    down: false,
    pointerId: null,
    lastX: initialW / 2,
    lastY: initialH / 2,
    curX: initialW / 2,
    curY: initialH / 2,
  });
  const pendingSegmentsRef = useRef<
    Array<{ax: number; ay: number; bx: number; by: number}>
  >([]);
  const dragEndedRef = useRef(false);
  const usedDomDragRef = useRef(false);

  const kbCursorRef = useRef<{x: number; y: number; activeTimer: number}>({
    x: initialW / 2,
    y: initialH / 2,
    activeTimer: 0,
  });

  const waveTimerRef = useRef(0.4);
  const goldenTimerRef = useRef(14);
  const breezeBoostRef = useRef(0);
  const goldenGlowRef = useRef(0);
  const cameraShakeRef = useRef(0);
  const cameraImpulseRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const worldTimeRef = useRef(0);
  const zenTimerAccumRef = useRef(0);

  const comboRef = useRef<{
    count: number;
    timer: number;
    lastX: number;
    lastY: number;
  }>({
    count: 0,
    timer: 0,
    lastX: initialW / 2,
    lastY: initialH / 2,
  });

  const bombCinematicRef = useRef<{
    active: boolean;
    timer: number;
    duration: number;
    x: number;
    y: number;
    flashAlpha: number;
  }>({
    active: false,
    timer: 0,
    duration: 0.55,
    x: initialW / 2,
    y: initialH / 2,
    flashAlpha: 0,
  });

  const statsRef = useRef<RunStats>({
    fruitsSliced: 0,
    perfectSlices: 0,
    maxCombo: 0,
    goldenSliced: 0,
    elapsedSec: 0,
  });

  const livesRef = useRef<number>(getConfig('startingLives'));
  const liveScoreRef = useRef<number>(startScore);

  const sceneTransitionRef = useRef<{
    currentTier: number;
    prevTier: number;
    blend: number;
    lastMilestoneBand: number;
  }>({
    currentTier: 0,
    prevTier: 0,
    blend: 1,
    lastMilestoneBand: 0,
  });

  // Helper: Pooled Spawners
  const isLowQualityMode = useCallback(() => {
    return (
      qualityModeRef.current === 'smooth' ||
      (qualityModeRef.current === 'auto' && autoThrottledRef.current)
    );
  }, []);

  const getEffectiveDpr = useCallback(() => {
    const nativeDpr =
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    if (
      qualityModeRef.current === 'smooth' ||
      (qualityModeRef.current === 'auto' && autoThrottledRef.current)
    ) {
      return 1.0;
    }
    if (qualityModeRef.current === 'high') {
      return Math.min(nativeDpr, 2.0);
    }
    return Math.min(nativeDpr, isMobileRef.current ? 1.35 : 1.75);
  }, []);

  const spawnParticle = useCallback(
    (
      x: number,
      y: number,
      vx: number,
      vy: number,
      radius: number,
      color: string,
      alpha: number,
      maxLife: number,
      gravity: number,
      isSpark = false,
      shape: ParticleShape = 'circle',
      rot = 0,
      vRot = 0,
      rimColor?: string,
    ) => {
      const active = particlesRef.current;
      const cap = isLowQualityMode()
        ? 65
        : qualityModeRef.current === 'high'
          ? 180
          : isMobileRef.current
            ? 95
            : 140;

      let pt: JuiceParticle;
      if (active.length >= cap) {
        // Recycle oldest slot in-place rather than allocating or dropping silently
        pt = active[0];
        active[0] = active[active.length - 1];
        active[active.length - 1] = pt;
      } else {
        const recycled = particleFreePoolRef.current.pop();
        if (recycled) {
          pt = recycled;
        } else {
          pt = {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            radius: 1,
            color: '#fff',
            alpha: 1,
            life: 0,
            maxLife: 1,
            gravity: 0,
            isSpark: false,
            shape: 'circle',
            rot: 0,
            vRot: 0,
          };
        }
        active.push(pt);
      }

      pt.x = x;
      pt.y = y;
      pt.vx = vx;
      pt.vy = vy;
      pt.radius = radius;
      pt.color = color;
      pt.rimColor = rimColor;
      pt.alpha = alpha;
      pt.life = 0;
      pt.maxLife = maxLife;
      pt.gravity = gravity;
      pt.isSpark = isSpark;
      pt.shape = shape;
      pt.rot = rot;
      pt.vRot = vRot;
    },
    [isLowQualityMode],
  );

  const spawnPopup = useCallback(
    (
      x: number,
      y: number,
      vy: number,
      text: string,
      color: string,
      maxLife: number,
      scale: number,
      subText?: string,
    ) => {
      const active = popupsRef.current;
      let pop = popupFreePoolRef.current.pop();
      if (!pop) {
        pop = {
          x: 0,
          y: 0,
          vy: 0,
          text: '',
          color: '#000',
          life: 0,
          maxLife: 1,
          scale: 1,
        };
      }
      pop.x = x;
      pop.y = y;
      pop.vy = vy;
      pop.text = text;
      pop.subText = subText;
      pop.color = color;
      pop.life = 0;
      pop.maxLife = maxLife;
      pop.scale = scale;
      active.push(pop);
    },
    [],
  );

  const spawnShockwave = useCallback(
    (
      x: number,
      y: number,
      radius: number,
      maxRadius: number,
      color: string,
      alpha: number,
      lineWidth: number,
    ) => {
      const active = shockwavesRef.current;
      let sw = shockwaveFreePoolRef.current.pop();
      if (!sw) {
        sw = {
          x: 0,
          y: 0,
          radius: 0,
          maxRadius: 100,
          color: '#fff',
          alpha: 1,
          lineWidth: 3,
        };
      }
      sw.x = x;
      sw.y = y;
      sw.radius = radius;
      sw.maxRadius = maxRadius;
      sw.color = color;
      sw.alpha = alpha;
      sw.lineWidth = lineWidth;
      active.push(sw);
    },
    [],
  );

  const spawnHalf = useCallback(
    (
      kind: FruitKind,
      x: number,
      y: number,
      vx: number,
      vy: number,
      rot: number,
      vRot: number,
      cutAngle: number,
      side: -1 | 1,
      w: number,
      h: number,
      fleshColor: string,
    ) => {
      let half = halfFreePoolRef.current.pop();
      if (!half) {
        half = {
          kind,
          x,
          y,
          vx,
          vy,
          rot,
          vRot,
          cutAngle,
          side,
          w,
          h,
          alpha: 1,
          fleshColor,
        };
      } else {
        half.kind = kind;
        half.x = x;
        half.y = y;
        half.vx = vx;
        half.vy = vy;
        half.rot = rot;
        half.vRot = vRot;
        half.cutAngle = cutAngle;
        half.side = side;
        half.w = w;
        half.h = h;
        half.alpha = 1;
        half.fleshColor = fleshColor;
      }
      halvesRef.current.push(half);
    },
    [],
  );

  useEffect(() => {
    if (!milestoneToast) return;
    const timeoutId = window.setTimeout(() => {
      setMilestoneToast(null);
    }, 2900);
    return () => window.clearTimeout(timeoutId);
  }, [milestoneToast]);

  // Ensure root html/body/#root occupy 100% viewport with zero margin/padding/scrollbars
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const root = document.getElementById('root');
    html.style.width = '100%';
    html.style.height = '100%';
    html.style.margin = '0';
    html.style.padding = '0';
    html.style.overflow = 'hidden';
    body.style.width = '100%';
    body.style.height = '100%';
    body.style.margin = '0';
    body.style.padding = '0';
    body.style.overflow = 'hidden';
    if (root) {
      root.style.width = '100%';
      root.style.height = '100%';
      root.style.margin = '0';
      root.style.padding = '0';
      root.style.overflow = 'hidden';
    }
  }, []);

  // Dynamically measure full container so canvas fills 100% width & height across all screens
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = Math.max(1, el.clientWidth || window.innerWidth);
      const h = Math.max(1, el.clientHeight || window.innerHeight);
      if (viewportRef.current.w !== w || viewportRef.current.h !== h) {
        viewportRef.current = {w, h};
        setStageSize({w, h});
      }
    };
    updateSize();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(el);
    }
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
    };
  }, []);

  // Direct pointer/drag listener for crisp slicing across all speeds & sub-frame flicks
  useEffect(() => {
    const toCanvasCoords = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const vw = viewportRef.current.w || rect.width;
      const vh = viewportRef.current.h || rect.height;
      return {
        x: (clientX - rect.left) * (vw / rect.width),
        y: (clientY - rect.top) * (vh / rect.height),
      };
    };

    const isInteractivePlay = () =>
      gameStateRef.current.status === 'PLAYING' &&
      !isGameMenuOpenRef.current &&
      !isHowToPlayOpenRef.current &&
      !isSettingsOpenRef.current;

    const handlePointerDown = (e: PointerEvent) => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (!canvas || (e.target !== canvas && e.target !== stage)) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!isInteractivePlay()) return;

      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;

      gameAudio.resume();
      try {
        if (canvas.isConnected && typeof canvas.setPointerCapture === 'function') {
          canvas.setPointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic pointerId errors
      }

      usedDomDragRef.current = true;
      dragEndedRef.current = false;
      dragStateRef.current = {
        down: true,
        pointerId: e.pointerId,
        lastX: pt.x,
        lastY: pt.y,
        curX: pt.x,
        curY: pt.y,
      };
      prevPointerRef.current = {x: pt.x, y: pt.y, down: true};
      bladeTrailRef.current = [{x: pt.x, y: pt.y, age: 0}];
    };

    const handlePointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.down) return;
      if (ds.pointerId !== null && e.pointerId !== ds.pointerId) return;
      if (!isInteractivePlay()) return;

      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;

      ds.curX = pt.x;
      ds.curY = pt.y;
      prevPointerRef.current = {x: pt.x, y: pt.y, down: true};

      const dist = Math.hypot(pt.x - ds.lastX, pt.y - ds.lastY);
      if (dist >= 1.2) {
        pendingSegmentsRef.current.push({
          ax: ds.lastX,
          ay: ds.lastY,
          bx: pt.x,
          by: pt.y,
        });
        bladeTrailRef.current.push({x: pt.x, y: pt.y, age: 0});
        if (bladeTrailRef.current.length > 20) {
          bladeTrailRef.current.shift();
        }
        ds.lastX = pt.x;
        ds.lastY = pt.y;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.down) return;
      if (ds.pointerId !== null && e.pointerId !== ds.pointerId) return;

      const canvas = canvasRef.current;
      if (canvas) {
        try {
          if (
            typeof canvas.releasePointerCapture === 'function' &&
            canvas.hasPointerCapture(e.pointerId)
          ) {
            canvas.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore already released capture
        }
      }

      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (pt && isInteractivePlay()) {
        const dist = Math.hypot(pt.x - ds.lastX, pt.y - ds.lastY);
        if (dist >= 1.2) {
          pendingSegmentsRef.current.push({
            ax: ds.lastX,
            ay: ds.lastY,
            bx: pt.x,
            by: pt.y,
          });
          bladeTrailRef.current.push({x: pt.x, y: pt.y, age: 0});
        }
      }

      ds.down = false;
      ds.pointerId = null;
      prevPointerRef.current.down = false;
      dragEndedRef.current = true;
    };

    const handleBlur = () => {
      dragStateRef.current.down = false;
      dragStateRef.current.pointerId = null;
      prevPointerRef.current.down = false;
      dragEndedRef.current = true;
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Seed drifting watercolor petals across the initial full viewport
  useEffect(() => {
    const {w: vw, h: vh} = viewportRef.current;
    const colors = ['#FADADD', '#FCE8C8', '#D8E8C8', '#F9C5BD'];
    const initialPetals: Petal[] = [];
    for (let i = 0; i < 20; i++) {
      initialPetals.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        vx: 24 + Math.random() * 28,
        vy: 14 + Math.random() * 22,
        size: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.8,
        color: colors[i % colors.length],
        alpha: 0.45 + Math.random() * 0.35,
        swayPhase: Math.random() * Math.PI * 2,
      });
    }
    petalsRef.current = initialPetals;
  }, []);

  const triggerHaptic = useCallback((pattern: number | number[]) => {
    if (!hapticsEnabledRef.current) return;
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore browser vibration restrictions
      }
    }
  }, []);

  const resetSimulationRefs = useCallback((startingLives: number) => {
    const {w: vw, h: vh} = viewportRef.current;
    itemsRef.current = [];
    while (halvesRef.current.length > 0) {
      recycleAt(halvesRef.current, halfFreePoolRef.current, halvesRef.current.length - 1);
    }
    while (particlesRef.current.length > 0) {
      recycleAt(
        particlesRef.current,
        particleFreePoolRef.current,
        particlesRef.current.length - 1,
      );
    }
    while (popupsRef.current.length > 0) {
      recycleAt(popupsRef.current, popupFreePoolRef.current, popupsRef.current.length - 1);
    }
    while (shockwavesRef.current.length > 0) {
      recycleAt(
        shockwavesRef.current,
        shockwaveFreePoolRef.current,
        shockwavesRef.current.length - 1,
      );
    }
    bladeTrailRef.current = [];
    pendingSegmentsRef.current = [];
    dragStateRef.current.down = false;
    dragStateRef.current.pointerId = null;
    dragEndedRef.current = false;
    usedDomDragRef.current = false;
    windStreaksRef.current = [];
    missedMarkersRef.current = [];

    waveTimerRef.current = 0.35;
    goldenTimerRef.current = 11 + Math.random() * 7;
    breezeBoostRef.current = 0;
    goldenGlowRef.current = 0;
    cameraShakeRef.current = 0;
    cameraImpulseRef.current = {x: 0, y: 0};
    zenTimerAccumRef.current = 0;

    comboRef.current = {
      count: 0,
      timer: 0,
      lastX: vw / 2,
      lastY: vh / 2,
    };
    bombCinematicRef.current = {
      active: false,
      timer: 0,
      duration: 0.55,
      x: vw / 2,
      y: vh / 2,
      flashAlpha: 0,
    };
    statsRef.current = {
      fruitsSliced: 0,
      perfectSlices: 0,
      maxCombo: 0,
      goldenSliced: 0,
      elapsedSec: 0,
    };
    livesRef.current = startingLives;
    bombGraceTimerRef.current = 0;
    missedGraceTimerRef.current = 0;
    lastGraceBadgeRef.current = null;
    setGraceBadgeLabel(null);
    lastDisplayedComboRef.current = 0;
    setActiveComboDisplay(0);
    setIsNewBest(false);
    setShareFeedback(null);
  }, []);

  // --- Core Game Lifecycle ---
  const startRun = useCallback(
    (level: number, score: number, modeOverride?: GameMode) => {
      const activeMode = modeOverride ?? selectedModeRef.current;
      const startingLives = getConfig('startingLives');
      levelStartScoreRef.current = score;
      prevLevelRef.current = level;
      runWonRef.current = false;

      resetSimulationRefs(startingLives);
      liveScoreRef.current = score;
      const initialBand = Math.floor(score / SCORE_TIER_INTERVAL);
      const initialTier = initialBand % SCENE_THEMES.length;
      sceneTransitionRef.current = {
        currentTier: initialTier,
        prevTier: initialTier,
        blend: 1,
        lastMilestoneBand: initialBand,
      };
      setActiveThemeTier(initialTier);
      setMilestoneToast(null);

      const theme = SCENE_THEMES[initialTier];
      petalsRef.current.forEach((p, idx) => {
        p.color = theme.moteColors[idx % theme.moteColors.length];
      });

      failReasonRef.current = null;
      setFailReason(null);
      revivesUsedRef.current = 0;
      setRevivesUsed(0);
      setIsWatchingRewardAd(false);

      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsSettingsOpen(false);

      setGameState({
        status: 'PLAYING',
        level,
        score,
        lives: activeMode === 'classic' ? startingLives : undefined,
        timer: activeMode === 'zen' ? 0 : undefined,
      });

      notifyGameplayStarted();
      if (sdk) {
        sdk.startGame();
      }
    },
    [sdk, resetSimulationRefs],
  );

  const initGame = useCallback(() => {
    gameAudio.resume();
    gameAudio.playConfirmSelect();
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      startRun(1, 0);
    }
  }, [startRun, persistenceEnabled]);

  const resetGame = useCallback(() => {
    gameAudio.resume();
    gameAudio.playConfirmSelect();
    startRun(1, 0);
  }, [startRun]);

  const quitToMenu = useCallback(() => {
    gameAudio.playCrispClick();
    if (selectedModeRef.current === 'zen' && gameStateRef.current.score > 0) {
      const score = gameStateRef.current.score;
      setZenBest((prev) => {
        if (score > prev) {
          saveStoredNumber(STORAGE_KEYS.zenBest, score);
          return score;
        }
        return prev;
      });
    }
    resetSimulationRefs(getConfig('startingLives'));
    liveScoreRef.current = 0;
    sceneTransitionRef.current = {
      currentTier: 0,
      prevTier: 0,
      blend: 1,
      lastMilestoneBand: 0,
    };
    setActiveThemeTier(0);
    setMilestoneToast(null);
    const morningTheme = SCENE_THEMES[0];
    petalsRef.current.forEach((p, idx) => {
      p.color = morningTheme.moteColors[idx % morningTheme.moteColors.length];
    });
    failReasonRef.current = null;
    setFailReason(null);
    revivesUsedRef.current = 0;
    setRevivesUsed(0);
    setIsWatchingRewardAd(false);

    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setIsSettingsOpen(false);
    notifyGameplayStopped();
    setGameState((prev) => ({
      ...prev,
      status: 'START',
      score: 0,
      level: 1,
      lives: getConfig('startingLives'),
      timer: undefined,
    }));
  }, [resetSimulationRefs]);

  // Unified Ad-Regain Revive for BOTH Classic failure reasons ('bomb' AND 'lives')
  const reviveFromFailure = useCallback(() => {
    const {w: vw, h: vh} = viewportRef.current;
    const reason = failReasonRef.current;
    const startingLives = getConfig('startingLives');

    let restoredLives: number;
    let graceLabel: string;
    let subText: string;

    if (reason === 'lives') {
      restoredLives = startingLives; // Restore 3 fresh blossom lives
      bombGraceTimerRef.current = LIVES_REVIVE_GRACE_SEC;
      missedGraceTimerRef.current = LIVES_REVIVE_GRACE_SEC;
      graceLabel = '2.0s Grace Shield';
      subText = `${restoredLives} Lives • 2.0s Shield`;
    } else {
      restoredLives = Math.max(1, livesRef.current); // Restore at least 1 blossom life
      bombGraceTimerRef.current = BOMB_REVIVE_GRACE_SEC;
      missedGraceTimerRef.current = 0;
      graceLabel = 'Bomb-Free Grace';
      subText = `${BOMB_REVIVE_GRACE_SEC.toFixed(1)}s Bomb-Free Grace`;
    }

    livesRef.current = restoredLives;

    // Clear active bombs and any falling fruits near bottom so player resumes cleanly
    itemsRef.current = [];
    while (halvesRef.current.length > 0) {
      recycleAt(halvesRef.current, halfFreePoolRef.current, halvesRef.current.length - 1);
    }
    while (particlesRef.current.length > 0) {
      recycleAt(
        particlesRef.current,
        particleFreePoolRef.current,
        particlesRef.current.length - 1,
      );
    }
    while (shockwavesRef.current.length > 0) {
      recycleAt(
        shockwavesRef.current,
        shockwaveFreePoolRef.current,
        shockwavesRef.current.length - 1,
      );
    }
    missedMarkersRef.current = [];
    pendingSegmentsRef.current = [];
    bladeTrailRef.current = [];
    dragStateRef.current.down = false;
    dragStateRef.current.pointerId = null;
    dragEndedRef.current = false;

    bombCinematicRef.current.active = false;
    bombCinematicRef.current.flashAlpha = 0;
    cameraShakeRef.current = 0;
    cameraImpulseRef.current = {x: 0, y: 0};

    lastGraceBadgeRef.current = graceLabel;
    setGraceBadgeLabel(graceLabel);
    waveTimerRef.current = 0.4;

    revivesUsedRef.current += 1;
    setRevivesUsed(revivesUsedRef.current);
    failReasonRef.current = null;
    setFailReason(null);
    setIsNewBest(false);
    setIsWatchingRewardAd(false);

    goldenGlowRef.current = 1.1;
    spawnPopup(
      vw / 2,
      vh * 0.42,
      -40,
      'Second Wind!',
      '#B4690E',
      1.6,
      1.25,
      subText,
    );
    spawnShockwave(vw / 2, vh * 0.48, 24, 320, '#F59E0B', 0.85, 6);

    const burstCount = isLowQualityMode() ? 16 : 28;
    for (let p = 0; p < burstCount; p++) {
      const ang = (p / burstCount) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 120 + Math.random() * 280;
      spawnParticle(
        vw / 2,
        vh * 0.48,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 40,
        4 + Math.random() * 5,
        p % 2 === 0 ? '#FDE047' : '#F59E0B',
        0.95,
        0.7 + Math.random() * 0.35,
        160,
        true,
        'starburst',
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * 4,
      );
    }

    gameAudio.playPowerupChime();
    triggerHaptic([25, 30, 40]);

    notifyGameplayStarted();
    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
      lives: restoredLives,
    }));
  }, [
    isLowQualityMode,
    spawnParticle,
    spawnPopup,
    spawnShockwave,
    triggerHaptic,
  ]);

  const runLocalRewardedAd = useCallback(() => {
    return new Promise<boolean>((resolve) => {
      if (fallbackAdResolverRef.current) {
        fallbackAdResolverRef.current(false);
      }
      fallbackAdResolverRef.current = resolve;
      setAdSecondsLeft(REWARDED_AD_DURATION_SEC);
      setAdProgress(0);
      setIsWatchingRewardAd(true);
    });
  }, []);

  const settleLocalRewardedAd = useCallback((rewarded: boolean) => {
    setIsWatchingRewardAd(false);
    const resolver = fallbackAdResolverRef.current;
    fallbackAdResolverRef.current = null;
    if (resolver) {
      resolver(rewarded);
    }
  }, []);

  // Register local fallback modal with modular Playgama bridge
  useEffect(() => {
    return registerFallbackRewardedAd(runLocalRewardedAd);
  }, [runLocalRewardedAd]);

  const handleWatchAdToRegain = useCallback(async () => {
    if (selectedModeRef.current !== 'classic') return;
    const reason = failReasonRef.current;
    if (reason !== 'bomb' && reason !== 'lives') return;
    if (revivesUsedRef.current >= MAX_REVIVES_PER_RUN) return;

    gameAudio.resume();
    gameAudio.playConfirmSelect();

    const wasSfxMuted = gameAudio.getMuteState();
    const result = await showRewardedAd({
      onFallbackStart: runLocalRewardedAd,
      onAudioPause: () => {
        setIsAdAudioPaused(true);
        if (!wasSfxMuted) {
          gameAudio.setMuted(true);
        }
      },
      onAudioResume: () => {
        setIsAdAudioPaused(false);
        if (!wasSfxMuted) {
          gameAudio.setMuted(false);
        }
      },
    });

    setIsAdAudioPaused(false);
    if (!wasSfxMuted) {
      gameAudio.setMuted(false);
    }

    if (result.rewarded) {
      reviveFromFailure();
    }
  }, [reviveFromFailure, runLocalRewardedAd]);

  useEffect(() => {
    if (!isWatchingRewardAd) return;
    const totalMs = REWARDED_AD_DURATION_SEC * 1000;
    const startedAt = performance.now();
    let completed = false;

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const pct = clamp((elapsed / totalMs) * 100, 0, 100);
      const secsRemaining = Math.max(
        0,
        Math.ceil((totalMs - elapsed) / 1000),
      );
      setAdProgress(pct);
      setAdSecondsLeft(secsRemaining);

      if (elapsed >= totalMs && !completed) {
        completed = true;
        window.clearInterval(intervalId);
        settleLocalRewardedAd(true);
      }
    }, 60);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isWatchingRewardAd, settleLocalRewardedAd]);

  usePlaygroundGameLifecycle(gameState, sdk);

  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame();
    }
  }, [initGame]);

  // Helper: Spawn fruit or bomb wave dynamically scaled to actual viewport
  const spawnWave = useCallback((forceSingleGolden = false) => {
    const {w: vw, h: vh} = viewportRef.current;
    const entityScale = clamp(Math.min(vw, vh) / 768, 0.65, 1.35);
    const mode = selectedModeRef.current;
    const score = gameStateRef.current.score;
    const gravity = getConfig('gravity');

    if (forceSingleGolden) {
      const size = getEntityDrawSize('golden', entityScale);
      const fromLeft = Math.random() < 0.5;
      const x = fromLeft ? -size.w * 0.4 : vw + size.w * 0.4;
      const y = vh * (0.52 + Math.random() * 0.2);
      const peakY = vh * 0.2;
      const riseDist = Math.max(120, y - peakY);
      const vy = -Math.sqrt(2 * gravity * riseDist);
      const timeToPeak = Math.abs(vy) / gravity;
      const targetX = vw * (fromLeft ? 0.68 : 0.32);
      const vx = (targetX - x) / Math.max(0.65, timeToPeak * 1.1);

      itemsRef.current.push({
        id: nextIdRef.current++,
        isBomb: false,
        kind: 'golden',
        x,
        y,
        vx,
        vy,
        rot: 0,
        vRot: (fromLeft ? 1 : -1) * 1.4,
        w: size.w,
        h: size.h,
        hitRadius: Math.max(
          36,
          Math.max(size.w, size.h) * FRUIT_SPECS.golden.hitRadiusScale,
        ),
        peakReached: false,
        sliced: false,
        spawnTime: worldTimeRef.current,
      });
      goldenGlowRef.current = 1.0;
      gameAudio.playPowerupChime();
      return;
    }

    const difficultyTier = Math.min(8, Math.floor(score / 45));
    const baseCount =
      mode === 'zen'
        ? 2 + Math.floor(Math.random() * 3)
        : 2 +
          Math.floor(
            Math.random() * (2 + Math.min(3, Math.floor(difficultyTier / 2))),
          );
    const bombChance =
      mode === 'zen'
        ? 0
        : Math.min(0.32, getConfig('bombChanceBase') + difficultyTier * 0.02);

    const spawnedPositions: {x: number; y: number}[] = [];
    let bombsInWave = 0;

    for (let i = 0; i < baseCount; i++) {
      const canSpawnBomb =
        mode === 'classic' &&
        bombGraceTimerRef.current <= 0 &&
        bombsInWave < 2 &&
        score >= 6 &&
        Math.random() < bombChance;

      const isBomb = canSpawnBomb;
      if (isBomb) bombsInWave++;

      const kind: FruitKind =
        REGULAR_FRUITS[Math.floor(Math.random() * REGULAR_FRUITS.length)];
      const size = getEntityDrawSize(isBomb ? 'bomb' : kind, entityScale);

      const lateralLaunch = Math.random() < 0.22;
      let x: number;
      let y: number;
      let vx: number;
      let vy: number;

      if (lateralLaunch) {
        const fromLeft = Math.random() < 0.5;
        x = fromLeft ? vw * 0.08 : vw * 0.92;
        y = vh + size.h * 0.45;
        const targetPeakX =
          vw *
          (fromLeft
            ? 0.35 + Math.random() * 0.35
            : 0.3 + Math.random() * 0.35);
        const peakY = vh * (0.16 + Math.random() * 0.24);
        const riseDist = Math.max(140, y - peakY);
        vy = -Math.sqrt(2 * gravity * riseDist);
        const timeToPeak = Math.abs(vy) / gravity;
        vx = (targetPeakX - x) / Math.max(0.4, timeToPeak);
      } else {
        const safeMargin = Math.min(vw * 0.14, 96);
        const spawnSpan = Math.max(40, vw - safeMargin * 2);
        x = safeMargin + Math.random() * spawnSpan;
        y = vh + size.h * 0.45 + i * 24;

        const minBombDist = Math.min(120, vw * 0.24);
        if (isBomb) {
          for (let attempt = 0; attempt < 5; attempt++) {
            const tooClose = spawnedPositions.some(
              (p) => Math.hypot(p.x - x, p.y - y) < minBombDist,
            );
            if (!tooClose) break;
            x = safeMargin + Math.random() * spawnSpan;
          }
        }

        const peakY =
          mode === 'zen'
            ? vh * (0.18 + Math.random() * 0.26)
            : vh * (0.15 + Math.random() * 0.28);
        const targetPeakHeight = Math.max(180, vh - peakY + size.h * 0.45);
        vy = -Math.sqrt(2 * gravity * targetPeakHeight);
        const totalFlight = (2 * Math.abs(vy)) / gravity;
        const maxDrift = Math.min(440, vw * 0.65);
        const targetLandX = clamp(
          x + (Math.random() - 0.5) * maxDrift,
          safeMargin,
          vw - safeMargin,
        );
        vx = (targetLandX - x) / Math.max(0.7, totalFlight);
      }

      spawnedPositions.push({x, y});

      const spec = FRUIT_SPECS[kind];
      const hitRadius = isBomb
        ? Math.max(32, Math.max(size.w, size.h) * 0.34)
        : Math.max(
            38,
            Math.max(size.w, size.h) * (spec.hitRadiusScale + 0.04),
          );

      itemsRef.current.push({
        id: nextIdRef.current++,
        isBomb,
        kind,
        x,
        y,
        vx,
        vy,
        rot: (Math.random() - 0.5) * 0.8,
        vRot: (Math.random() - 0.5) * 3.2,
        w: size.w,
        h: size.h,
        hitRadius,
        peakReached: false,
        sliced: false,
        spawnTime: worldTimeRef.current,
      });
    }
  }, []);

  const finalizeComboIfReady = useCallback(() => {
    const {w: vw, h: vh} = viewportRef.current;
    const c = comboRef.current;
    const minCombo = getConfig('comboMinCount');
    if (c.count >= minCombo) {
      const bonus = c.count * 2;
      statsRef.current.maxCombo = Math.max(statsRef.current.maxCombo, c.count);

      liveScoreRef.current += bonus;
      setGameState((prev) => {
        if (prev.status !== 'PLAYING') return prev;
        const nextScore = prev.score + bonus;
        liveScoreRef.current = nextScore;
        const step = Math.max(10, getConfig('levelStepScore'));
        const nextLevel = 1 + Math.floor(nextScore / step);
        return {...prev, score: nextScore, level: nextLevel};
      });

      const safePadX = Math.min(140, vw * 0.25);
      spawnPopup(
        clamp(c.lastX, safePadX, Math.max(safePadX, vw - safePadX)),
        clamp(c.lastY - 36, 90, Math.max(110, vh - 120)),
        -55,
        `${c.count} FRUIT COMBO!`,
        '#2D4732',
        1.25,
        1.15,
        `+${bonus} BREEZE BONUS`,
      );

      breezeBoostRef.current = Math.min(1.5, 0.8 + c.count * 0.15);
      const streakCount = isLowQualityMode() ? 3 : 6;
      for (let i = 0; i < streakCount; i++) {
        windStreaksRef.current.push({
          x: -180 - Math.random() * 140,
          y: 90 + Math.random() * Math.max(80, vh - 180),
          len: 140 + Math.random() * 180,
          speed: 950 + Math.random() * 550,
          alpha: 0.45 + Math.random() * 0.3,
          life: 0,
          maxLife: 1.1,
        });
      }

      gameAudio.playLevelUpStinger();
      triggerHaptic([20, 30, 35]);
    }
    c.count = 0;
    c.timer = 0;
    if (lastDisplayedComboRef.current !== 0) {
      lastDisplayedComboRef.current = 0;
      setActiveComboDisplay(0);
    }
  }, [isLowQualityMode, spawnPopup, triggerHaptic]);

  const checkSliceSegment = useCallback(
    (ax: number, ay: number, bx: number, by: number) => {
      if (bombCinematicRef.current.active) return;
      const dx = bx - ax;
      const dy = by - ay;
      const segLen = Math.hypot(dx, dy);
      if (segLen < 0.5) return;

      const sliceAngle = Math.atan2(dy, dx);
      const nx = -Math.sin(sliceAngle);
      const ny = Math.cos(sliceAngle);
      const lowQual = isLowQualityMode();

      for (const item of itemsRef.current) {
        if (item.sliced) continue;
        const hitCenterY =
          !item.isBomb && item.kind === 'pineapple'
            ? item.y + item.h * 0.12
            : item.y;

        const closest = closestPointOnSegment(
          ax,
          ay,
          bx,
          by,
          item.x,
          hitCenterY,
        );
        if (closest.dist > item.hitRadius) continue;

        item.sliced = true;

        // --- EMBER BOMB HIT ---
        if (item.isBomb) {
          finalizeComboIfReady();
          bombCinematicRef.current = {
            active: true,
            timer: 0,
            duration: 0.55,
            x: item.x,
            y: item.y,
            flashAlpha: 0.85,
          };
          cameraShakeRef.current = 24;
          spawnShockwave(item.x, item.y, 20, 380, '#D9443A', 0.9, 10);
          spawnShockwave(item.x, item.y, 10, 260, '#F59E0B', 0.85, 6);

          const bombParticles = lowQual ? 18 : 34;
          for (let p = 0; p < bombParticles; p++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 440;
            spawnParticle(
              item.x,
              item.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              4 + Math.random() * 9,
              p % 3 === 0 ? '#2D2A29' : p % 3 === 1 ? '#D9443A' : '#F59E0B',
              0.95,
              0.55 + Math.random() * 0.45,
              220,
              p % 2 === 0,
            );
          }
          gameAudio.playChiptuneExplosion();
          triggerHaptic([90, 40, 120]);
          return;
        }

        // --- FRUIT SLICED ---
        const spec = FRUIT_SPECS[item.kind];
        const isGolden = item.kind === 'golden';
        const isPerfect =
          closest.dist <= item.hitRadius * getConfig('perfectSliceRatio');

        const basePts = isGolden ? getConfig('goldenFruitBonus') : spec.points;
        const perfectPts = isPerfect ? getConfig('perfectSliceBonus') : 0;
        const gained = basePts + perfectPts;

        statsRef.current.fruitsSliced += 1;
        if (isPerfect) statsRef.current.perfectSlices += 1;
        if (isGolden) statsRef.current.goldenSliced += 1;

        liveScoreRef.current += gained;
        setGameState((prev) => {
          if (prev.status !== 'PLAYING') return prev;
          const nextScore = prev.score + gained;
          liveScoreRef.current = nextScore;
          const step = Math.max(10, getConfig('levelStepScore'));
          const nextLevel = 1 + Math.floor(nextScore / step);
          return {...prev, score: nextScore, level: nextLevel};
        });

        comboRef.current.count += 1;
        comboRef.current.timer = getConfig('comboWindowSec');
        comboRef.current.lastX = item.x;
        comboRef.current.lastY = item.y;
        if (lastDisplayedComboRef.current !== comboRef.current.count) {
          lastDisplayedComboRef.current = comboRef.current.count;
          setActiveComboDisplay(comboRef.current.count);
        }

        const sepSpeed = 140 + Math.min(180, segLen * 3.5);
        for (const side of [-1, 1] as const) {
          spawnHalf(
            item.kind,
            item.x + nx * side * 6,
            item.y + ny * side * 6,
            item.vx + nx * side * sepSpeed + dx * 0.45,
            item.vy + ny * side * sepSpeed - 75,
            item.rot,
            side * (2.5 + Math.random() * 2.2),
            sliceAngle,
            side,
            item.w,
            item.h,
            spec.fleshColor,
          );
        }

        const activeTier = sceneTransitionRef.current.currentTier;
        const activeTheme = SCENE_THEMES[activeTier] ?? SCENE_THEMES[0];
        const baseDrops = isGolden ? 24 : spec.heavy ? 18 : 14;
        const dropCount = lowQual
          ? Math.max(6, Math.round(baseDrops * 0.5))
          : isMobileRef.current
            ? Math.max(8, Math.round(baseDrops * 0.72))
            : baseDrops;

        for (let p = 0; p < dropCount; p++) {
          const spread = (Math.random() - 0.5) * 2.4;
          const ang =
            p % 2 === 0 ? sliceAngle + spread : sliceAngle + Math.PI + spread;
          const spd = 90 + Math.random() * 340;
          let shape: ParticleShape = 'circle';
          let color = spec.juiceColors[p % spec.juiceColors.length];
          let rimColor: string | undefined;
          let gravity = isGolden ? 140 : 480;
          let radius = isGolden
            ? 3 + Math.random() * 6
            : 3.5 + Math.random() * 7.5;
          let maxLife = 0.45 + Math.random() * 0.4;
          let isSpark = isGolden || (isPerfect && p % 3 === 0);

          if (activeTier === 0) {
            if (p % 4 === 1) {
              shape = 'petal';
              color = p % 8 === 1 ? '#FADADD' : '#F9C5BD';
              gravity = 110;
              radius = 5 + Math.random() * 4.5;
              maxLife = 0.65 + Math.random() * 0.35;
            }
          } else if (activeTier === 1) {
            rimColor = '#FDE68A';
            if (p % 4 === 1) {
              shape = 'starburst';
              color = '#FDE047';
              gravity = 120;
              radius = 5.5 + Math.random() * 4.5;
              isSpark = true;
            } else if (p % 4 === 2) {
              shape = 'leaf';
              color = p % 8 === 2 ? '#F59E42' : '#E86A33';
              gravity = 150;
              radius = 5 + Math.random() * 4;
              maxLife = 0.65 + Math.random() * 0.35;
            }
          } else if (activeTier === 2) {
            if (p % 3 === 1) {
              shape = 'shard';
              color = p % 6 === 1 ? '#E879F9' : '#FB7185';
              gravity = 180;
              radius = 4.5 + Math.random() * 4.5;
              isSpark = true;
            } else {
              shape = 'orb';
              rimColor = '#FDE68A';
              gravity = 240;
            }
          } else {
            if (p % 4 === 1) {
              shape = 'diamond';
              color = '#E0F2FE';
              gravity = 90;
              radius = 4.5 + Math.random() * 4.5;
              isSpark = true;
            } else if (p % 4 === 2) {
              shape = 'crescent';
              color = '#5EEAD4';
              gravity = 100;
              radius = 6 + Math.random() * 4;
              maxLife = 0.6 + Math.random() * 0.3;
            } else {
              shape = 'orb';
              rimColor = '#CCFBF1';
              gravity = 260;
            }
          }

          spawnParticle(
            item.x,
            item.y,
            Math.cos(ang) * spd + item.vx * 0.25,
            Math.sin(ang) * spd + item.vy * 0.25 - 40,
            radius,
            color,
            0.92,
            maxLife,
            gravity,
            isSpark,
            shape,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 6,
            rimColor,
          );
        }

        if (!isGolden && !isPerfect && !lowQual) {
          spawnShockwave(
            item.x,
            item.y,
            10,
            activeTier === 2 ? 105 : 85,
            activeTheme.mistRingColor,
            activeTier === 0 ? 0.52 : 0.62,
            activeTier === 2 ? 4 : 3,
          );
        }

        if (isGolden) {
          spawnPopup(
            item.x,
            item.y - 28,
            -65,
            `GOLDEN +${gained}`,
            '#B4690E',
            1.2,
            1.25,
            isPerfect ? 'RADIANT PERFECT!' : 'SUNLIGHT BLESSING',
          );
          goldenGlowRef.current = 1.2;
          spawnShockwave(item.x, item.y, 16, 210, '#F59E0B', 0.8, 5);
          gameAudio.playPowerupChime();
          triggerHaptic([30, 25, 45]);
        } else if (isPerfect) {
          spawnPopup(
            item.x,
            item.y - 24,
            -58,
            `PERFECT +${gained}`,
            '#C05621',
            1.0,
            1.08,
            spec.label,
          );
          spawnShockwave(item.x, item.y, 10, 115, '#FFF7E0', 0.85, 4);
          gameAudio.playSwordClash();
          gameAudio.playConfirmSelect();
          triggerHaptic(22);
        } else {
          spawnPopup(item.x, item.y - 18, -48, `+${gained}`, '#2D4732', 0.8, 0.95);
          if (spec.heavy) {
            gameAudio.playMeleePunch();
          }
          gameAudio.playSwordClash();
          triggerHaptic(12);
        }

        cameraImpulseRef.current.x = clamp(
          cameraImpulseRef.current.x + (dx / segLen) * 5,
          -12,
          12,
        );
        cameraImpulseRef.current.y = clamp(
          cameraImpulseRef.current.y + (dy / segLen) * 5,
          -12,
          12,
        );
      }
    },
    [
      finalizeComboIfReady,
      isLowQualityMode,
      spawnHalf,
      spawnParticle,
      spawnPopup,
      spawnShockwave,
      triggerHaptic,
    ],
  );

  // --- MAIN UPDATE STEP (100% real-dt frame-rate independent) ---
  const update = (deltaTime: number) => {
    const {w: vw, h: vh} = viewportRef.current;
    worldTimeRef.current += deltaTime;

    const activeTier = sceneTransitionRef.current.currentTier;
    const activeTheme = SCENE_THEMES[activeTier] ?? SCENE_THEMES[0];
    const windFactor = 1 + breezeBoostRef.current * 2.2;
    const lowQual = isLowQualityMode();
    const activePetalLimit = lowQual ? 10 : isMobileRef.current ? 14 : 20;

    for (let i = 0; i < Math.min(activePetalLimit, petalsRef.current.length); i++) {
      const p = petalsRef.current[i];
      if (activeTheme.moteKind === 'ember') {
        p.x +=
          (p.vx * 0.45 * windFactor +
            Math.sin(worldTimeRef.current * 2.2 + p.swayPhase) * 20) *
          deltaTime;
        p.y -= p.vy * 1.15 * deltaTime;
        p.rot += p.vRot * deltaTime;
        if (p.x > vw + 30) p.x = -30;
        if (p.y < -30) {
          p.y = vh + 30;
          p.x = Math.random() * vw;
        }
      } else if (activeTheme.moteKind === 'firefly') {
        p.x +=
          (p.vx * 0.3 * windFactor +
            Math.cos(worldTimeRef.current * 1.4 + p.swayPhase) * 24) *
          deltaTime;
        p.y +=
          Math.sin(worldTimeRef.current * 1.9 + p.swayPhase * 1.3) *
          22 *
          deltaTime;
        p.rot += p.vRot * 0.5 * deltaTime;
        if (p.x > vw + 30) p.x = -30;
        if (p.x < -30) p.x = vw + 30;
        if (p.y > vh + 30) p.y = -30;
        if (p.y < -30) p.y = vh + 30;
      } else {
        p.x +=
          (p.vx * windFactor +
            Math.sin(worldTimeRef.current * 1.6 + p.swayPhase) * 16) *
          deltaTime;
        p.y += p.vy * (1 + breezeBoostRef.current * 0.4) * deltaTime;
        p.rot += p.vRot * windFactor * deltaTime;
        if (p.x > vw + 30) p.x = -30;
        if (p.y > vh + 30) {
          p.y = -30;
          p.x = Math.random() * vw;
        }
      }
    }

    if (gameStateRef.current.status !== 'PLAYING' || isGameMenuOpenRef.current) {
      return;
    }

    // Score-interval dynamic background & particle tier evolution (every 200 pts)
    const currentScore = Math.max(liveScoreRef.current, gameStateRef.current.score);
    const targetBand = Math.floor(currentScore / SCORE_TIER_INTERVAL);
    const targetTier = targetBand % SCENE_THEMES.length;
    const st = sceneTransitionRef.current;

    if (targetBand > st.lastMilestoneBand) {
      st.lastMilestoneBand = targetBand;
      if (targetTier !== st.currentTier) {
        st.prevTier = st.currentTier;
        st.currentTier = targetTier;
        st.blend = 0;
      }
      const nextTheme = SCENE_THEMES[targetTier];
      petalsRef.current.forEach((p, idx) => {
        p.color = nextTheme.moteColors[idx % nextTheme.moteColors.length];
      });
      gameAudio.playPowerupChime();
      setActiveThemeTier(targetTier);
      setMilestoneToast({
        id: milestoneToastIdRef.current++,
        score: targetBand * SCORE_TIER_INTERVAL,
        title: nextTheme.name,
        tier: targetTier,
        accentHex: nextTheme.accentHex,
      });
    }

    if (st.blend < 1) {
      st.blend = Math.min(1, st.blend + deltaTime / BACKDROP_CROSSFADE_SEC);
    }

    // Update grace shield / bomb-free timers without redundant React renders
    if (bombGraceTimerRef.current > 0) {
      bombGraceTimerRef.current = Math.max(0, bombGraceTimerRef.current - deltaTime);
    }
    if (missedGraceTimerRef.current > 0) {
      missedGraceTimerRef.current = Math.max(
        0,
        missedGraceTimerRef.current - deltaTime,
      );
    }
    const nextGraceLabel =
      missedGraceTimerRef.current > 0
        ? '2.0s Grace Shield'
        : bombGraceTimerRef.current > 0
          ? 'Bomb-Free Grace'
          : null;
    if (lastGraceBadgeRef.current !== nextGraceLabel) {
      lastGraceBadgeRef.current = nextGraceLabel;
      setGraceBadgeLabel(nextGraceLabel);
    }

    // Track Zen Mode timer (only triggers React state once per whole second)
    if (selectedModeRef.current === 'zen') {
      statsRef.current.elapsedSec += deltaTime;
      zenTimerAccumRef.current += deltaTime;
      if (zenTimerAccumRef.current >= 1) {
        zenTimerAccumRef.current -= 1;
        const sec = Math.floor(statsRef.current.elapsedSec);
        setGameState((prev) =>
          prev.status === 'PLAYING' && prev.timer !== sec
            ? {...prev, timer: sec}
            : prev,
        );
      }
    } else {
      statsRef.current.elapsedSec += deltaTime;
    }

    // Bomb hit slow-motion cinematic
    if (bombCinematicRef.current.active) {
      const bc = bombCinematicRef.current;
      bc.timer += deltaTime;
      bc.flashAlpha = Math.max(0, bc.flashAlpha - deltaTime * 1.6);
      cameraShakeRef.current = Math.max(0, cameraShakeRef.current - deltaTime * 36);

      const slowDt = deltaTime * 0.18;
      const swRate = 1 - Math.exp(-9 * deltaTime);
      for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
        const s = shockwavesRef.current[i];
        s.radius += (s.maxRadius - s.radius) * swRate;
        s.alpha = Math.max(0, s.alpha - deltaTime * 1.5);
        if (s.alpha <= 0.02) {
          recycleAt(shockwavesRef.current, shockwaveFreePoolRef.current, i);
        }
      }
      const pDt = deltaTime * 0.7;
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.life += pDt;
        pt.x += pt.vx * pDt;
        pt.y += pt.vy * pDt;
        pt.vy += pt.gravity * pDt;
        pt.alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        if (pt.life >= pt.maxLife) {
          recycleAt(particlesRef.current, particleFreePoolRef.current, i);
        }
      }
      for (const item of itemsRef.current) {
        item.x += item.vx * slowDt;
        item.y += item.vy * slowDt;
        item.rot += item.vRot * slowDt;
      }

      if (bc.timer >= bc.duration) {
        bc.active = false;
        failReasonRef.current = 'bomb';
        setFailReason('bomb');
        setGameState((prev) => ({...prev, status: 'GAME_OVER'}));
      }
      return;
    }

    // Decay screen impulses & glows (exponentially frame-rate independent)
    breezeBoostRef.current = Math.max(0, breezeBoostRef.current - deltaTime * 0.9);
    goldenGlowRef.current = Math.max(0, goldenGlowRef.current - deltaTime * 0.45);
    cameraShakeRef.current = Math.max(0, cameraShakeRef.current - deltaTime * 40);
    const impulseDecay = Math.pow(0.05, deltaTime);
    cameraImpulseRef.current.x *= impulseDecay;
    cameraImpulseRef.current.y *= impulseDecay;

    // --- INPUT HANDLING ---
    const input = inputRef.current;
    const pointer = input.pointer;
    const prevP = prevPointerRef.current;

    let kbMoving = false;
    const kbSpeed = 950;
    if (input.actions.left) {
      kbCursorRef.current.x = clamp(kbCursorRef.current.x - kbSpeed * deltaTime, 20, vw - 20);
      kbMoving = true;
    }
    if (input.actions.right) {
      kbCursorRef.current.x = clamp(kbCursorRef.current.x + kbSpeed * deltaTime, 20, vw - 20);
      kbMoving = true;
    }
    if (input.actions.up) {
      kbCursorRef.current.y = clamp(kbCursorRef.current.y - kbSpeed * deltaTime, 20, vh - 20);
      kbMoving = true;
    }
    if (input.actions.down) {
      kbCursorRef.current.y = clamp(kbCursorRef.current.y + kbSpeed * deltaTime, 20, vh - 20);
      kbMoving = true;
    }
    if (kbMoving) {
      kbCursorRef.current.activeTimer = 2.0;
    } else {
      kbCursorRef.current.activeTimer = Math.max(0, kbCursorRef.current.activeTimer - deltaTime);
    }

    if (pendingSegmentsRef.current.length > 0) {
      const segments = pendingSegmentsRef.current;
      pendingSegmentsRef.current = [];
      for (const seg of segments) {
        checkSliceSegment(seg.ax, seg.ay, seg.bx, seg.by);
      }
    }

    if (dragEndedRef.current) {
      dragEndedRef.current = false;
      usedDomDragRef.current = false;
      finalizeComboIfReady();
    } else if (!usedDomDragRef.current) {
      if (pointer.down) {
        if (!prevP.down) {
          bladeTrailRef.current = [{x: pointer.x, y: pointer.y, age: 0}];
          prevP.x = pointer.x;
          prevP.y = pointer.y;
          prevP.down = true;
        } else {
          const dist = Math.hypot(pointer.x - prevP.x, pointer.y - prevP.y);
          if (dist >= 1.2) {
            bladeTrailRef.current.push({x: pointer.x, y: pointer.y, age: 0});
            if (bladeTrailRef.current.length > 20) {
              bladeTrailRef.current.shift();
            }
            checkSliceSegment(prevP.x, prevP.y, pointer.x, pointer.y);
            prevP.x = pointer.x;
            prevP.y = pointer.y;
          }
        }
      } else {
        if (prevP.down) {
          finalizeComboIfReady();
        }
        prevP.down = false;
      }
    }

    if (input.actions.confirm && kbCursorRef.current.activeTimer > 0) {
      const kx = kbCursorRef.current.x;
      const ky = kbCursorRef.current.y;
      checkSliceSegment(kx - 75, ky + 35, kx + 75, ky - 35);
      bladeTrailRef.current.push({x: kx - 75, y: ky + 35, age: 0});
      bladeTrailRef.current.push({x: kx + 75, y: ky - 35, age: 0});
    }

    if (comboRef.current.count > 0) {
      comboRef.current.timer -= deltaTime;
      if (comboRef.current.timer <= 0) {
        finalizeComboIfReady();
      }
    }

    // Blade trail decay
    for (let i = bladeTrailRef.current.length - 1; i >= 0; i--) {
      bladeTrailRef.current[i].age += deltaTime;
      if (bladeTrailRef.current[i].age > 0.18) {
        bladeTrailRef.current.splice(i, 1);
      }
    }

    // --- WAVE SPAWNING ---
    waveTimerRef.current -= deltaTime;
    if (waveTimerRef.current <= 0) {
      spawnWave(false);
      const baseInterval = getConfig('spawnIntervalSec');
      const speedUp = Math.min(0.65, gameStateRef.current.score / 280);
      waveTimerRef.current =
        selectedModeRef.current === 'zen'
          ? Math.max(1.25, baseInterval - speedUp * 0.4) + Math.random() * 0.45
          : Math.max(0.85, baseInterval - speedUp) + Math.random() * 0.45;
    }

    goldenTimerRef.current -= deltaTime;
    if (goldenTimerRef.current <= 0) {
      spawnWave(true);
      goldenTimerRef.current = 18 + Math.random() * 12;
    }

    // --- UPDATE AIRBORNE FRUITS & BOMBS (Velocity-Verlet for exact arc invariance) ---
    const gravity = getConfig('gravity');
    const halfGdt2 = 0.5 * gravity * deltaTime * deltaTime;
    const bombSparkProb = lowQual
      ? 1 - Math.pow(0.75, deltaTime * 60)
      : 1 - Math.pow(0.55, deltaTime * 60);
    const goldenSparkProb = lowQual
      ? 1 - Math.pow(0.8, deltaTime * 60)
      : 1 - Math.pow(0.65, deltaTime * 60);

    for (let i = itemsRef.current.length - 1; i >= 0; i--) {
      const item = itemsRef.current[i];
      if (item.sliced) {
        const last = itemsRef.current.length - 1;
        if (i !== last) itemsRef.current[i] = itemsRef.current[last];
        itemsRef.current.pop();
        continue;
      }

      item.x += item.vx * deltaTime;
      item.y += item.vy * deltaTime + halfGdt2;
      item.vy += gravity * deltaTime;
      item.rot += item.vRot * deltaTime;

      if (item.vy > 0) {
        item.peakReached = true;
      }

      if (item.isBomb && Math.random() < bombSparkProb) {
        const lx = item.w * 0.36;
        const ly = -item.h * 0.36;
        const cos = Math.cos(item.rot);
        const sin = Math.sin(item.rot);
        spawnParticle(
          item.x + lx * cos - ly * sin,
          item.y + lx * sin + ly * cos,
          (Math.random() - 0.5) * 90 + item.vx * 0.3,
          -40 - Math.random() * 80,
          2 + Math.random() * 3.5,
          Math.random() < 0.5 ? '#FF5733' : '#FFC300',
          0.95,
          0.25 + Math.random() * 0.2,
          120,
          true,
        );
      }

      if (!item.isBomb && item.kind === 'golden' && Math.random() < goldenSparkProb) {
        spawnParticle(
          item.x + (Math.random() - 0.5) * item.w * 0.7,
          item.y + (Math.random() - 0.5) * item.h * 0.7,
          (Math.random() - 0.5) * 40,
          -20 - Math.random() * 45,
          2 + Math.random() * 3.5,
          '#FFF3B0',
          0.9,
          0.45,
          -15,
          true,
        );
      }

      if (item.y > vh + 110 && item.vy > 0) {
        if (
          selectedModeRef.current === 'classic' &&
          !item.isBomb &&
          item.kind !== 'golden' &&
          item.peakReached &&
          missedGraceTimerRef.current <= 0
        ) {
          livesRef.current = Math.max(0, livesRef.current - 1);
          const remaining = livesRef.current;
          const safeXPad = Math.min(60, vw * 0.15);
          missedMarkersRef.current.push({
            x: clamp(item.x, safeXPad, Math.max(safeXPad, vw - safeXPad)),
            life: 0,
            maxLife: 1.0,
          });
          gameAudio.playErrorBuzz();
          triggerHaptic(35);

          if (remaining <= 0) {
            failReasonRef.current = 'lives';
            setFailReason('lives');
          }

          setGameState((prev) => {
            if (prev.status !== 'PLAYING') return prev;
            return {
              ...prev,
              lives: remaining,
              status: remaining <= 0 ? 'GAME_OVER' : 'PLAYING',
            };
          });
        }
        const last = itemsRef.current.length - 1;
        if (i !== last) itemsRef.current[i] = itemsRef.current[last];
        itemsRef.current.pop();
      }
    }

    // --- UPDATE SLICED HALVES (Pooled) ---
    for (let i = halvesRef.current.length - 1; i >= 0; i--) {
      const h = halvesRef.current[i];
      h.x += h.vx * deltaTime;
      h.y += h.vy * deltaTime + halfGdt2;
      h.vy += gravity * deltaTime;
      h.rot += h.vRot * deltaTime;
      if (h.y > vh + 140) {
        recycleAt(halvesRef.current, halfFreePoolRef.current, i);
      }
    }

    // --- UPDATE PARTICLES (Pooled) ---
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const pt = particlesRef.current[i];
      pt.life += deltaTime;
      pt.x += pt.vx * deltaTime;
      pt.y += pt.vy * deltaTime;
      pt.vy += pt.gravity * deltaTime;
      if (pt.vRot !== 0) {
        pt.rot += pt.vRot * deltaTime;
      }
      pt.alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      if (pt.life >= pt.maxLife) {
        recycleAt(particlesRef.current, particleFreePoolRef.current, i);
      }
    }

    // --- UPDATE POPUPS (Pooled) ---
    const popDrag = Math.pow(0.25, deltaTime);
    for (let i = popupsRef.current.length - 1; i >= 0; i--) {
      const pop = popupsRef.current[i];
      pop.life += deltaTime;
      pop.y += pop.vy * deltaTime;
      pop.vy *= popDrag;
      if (pop.life >= pop.maxLife) {
        recycleAt(popupsRef.current, popupFreePoolRef.current, i);
      }
    }

    // --- UPDATE WIND STREAKS, MISSED MARKERS, SHOCKWAVES ---
    for (let i = windStreaksRef.current.length - 1; i >= 0; i--) {
      const ws = windStreaksRef.current[i];
      ws.life += deltaTime;
      ws.x += ws.speed * deltaTime;
      if (ws.life >= ws.maxLife || ws.x > vw + 240) {
        const last = windStreaksRef.current.length - 1;
        if (i !== last) windStreaksRef.current[i] = windStreaksRef.current[last];
        windStreaksRef.current.pop();
      }
    }

    for (let i = missedMarkersRef.current.length - 1; i >= 0; i--) {
      missedMarkersRef.current[i].life += deltaTime;
      if (missedMarkersRef.current[i].life >= missedMarkersRef.current[i].maxLife) {
        const last = missedMarkersRef.current.length - 1;
        if (i !== last) missedMarkersRef.current[i] = missedMarkersRef.current[last];
        missedMarkersRef.current.pop();
      }
    }

    const swRate = 1 - Math.exp(-8 * deltaTime);
    for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
      const sw = shockwavesRef.current[i];
      sw.radius += (sw.maxRadius - sw.radius) * swRate;
      sw.alpha = Math.max(0, sw.alpha - deltaTime * 1.8);
      if (sw.alpha <= 0.02) {
        recycleAt(shockwavesRef.current, shockwaveFreePoolRef.current, i);
      }
    }
  };

  // Helper: Pre-rendered 1:1 Offscreen Backdrop Blit (eliminates per-frame PNG rescaling)
  const getCachedBackdropCanvas = (
    assetKey: string,
    fallbackColor: string,
    vw: number,
    vh: number,
    dpr: number,
  ): HTMLCanvasElement | null => {
    const padW = vw + 40;
    const padH = vh + 40;
    const pixelW = Math.max(1, Math.floor(padW * dpr));
    const pixelH = Math.max(1, Math.floor(padH * dpr));
    const cache = backdropCacheRef.current;

    if (cache.pixelW !== pixelW || cache.pixelH !== pixelH) {
      cache.pixelW = pixelW;
      cache.pixelH = pixelH;
      cache.canvases.clear();
    }

    const existing = cache.canvases.get(assetKey);
    if (existing) return existing;

    const img = assetsRef.current[assetKey];
    const offscreen = document.createElement('canvas');
    offscreen.width = pixelW;
    offscreen.height = pixelH;
    const octx = offscreen.getContext('2d');
    if (!octx) return null;

    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    octx.translate(padW / 2, padH / 2);
    octx.scale(1.04, 1.04);
    octx.translate(-padW / 2, -padH / 2);
    drawCoverBackdrop(octx, img, padW, padH, fallbackColor);

    // Only lock into cache once image is actually loaded (or if no image expected)
    if (!img || (img.complete && img.naturalWidth > 0)) {
      cache.canvases.set(assetKey, offscreen);
    }
    return offscreen;
  };

  // --- RENDERING ---
  const draw = (ctx: CanvasRenderingContext2D) => {
    const {w: vw, h: vh} = viewportRef.current;
    if (vw <= 0 || vh <= 0) return;

    if (!stampsRef.current) {
      stampsRef.current = buildOffscreenStamps();
    }
    const stamps = stampsRef.current;
    const activeDpr = getEffectiveDpr();
    const lowQual = isLowQualityMode();

    prepareCanvas(ctx, vw, vh, activeDpr);
    ctx.clearRect(0, 0, vw, vh);

    const entityScale = clamp(Math.min(vw, vh) / 768, 0.65, 1.35);
    const shakeX =
      cameraShakeRef.current > 0
        ? (Math.random() - 0.5) * cameraShakeRef.current
        : 0;
    const shakeY =
      cameraShakeRef.current > 0
        ? (Math.random() - 0.5) * cameraShakeRef.current
        : 0;

    ctx.save();
    ctx.translate(
      cameraImpulseRef.current.x + shakeX,
      cameraImpulseRef.current.y + shakeY,
    );

    // Resolve active & crossfading seasonal garden themes (every 200 pts)
    const st = sceneTransitionRef.current;
    const prevTheme = SCENE_THEMES[st.prevTier] ?? SCENE_THEMES[0];
    const currTheme = SCENE_THEMES[st.currentTier] ?? SCENE_THEMES[0];
    const blendT = st.blend < 1 ? smoothstep01(st.blend) : 1;

    // 1. Pre-rendered Offscreen Backdrop Blit (zero per-frame PNG rescaling)
    const currBackdrop = getCachedBackdropCanvas(
      currTheme.assetKey,
      currTheme.fallbackColor,
      vw,
      vh,
      activeDpr,
    );
    if (blendT < 1 && st.prevTier !== st.currentTier) {
      const prevBackdrop = getCachedBackdropCanvas(
        prevTheme.assetKey,
        prevTheme.fallbackColor,
        vw,
        vh,
        activeDpr,
      );
      if (prevBackdrop) {
        ctx.drawImage(prevBackdrop, -20, -20, vw + 40, vh + 40);
      }
      if (currBackdrop) {
        ctx.save();
        ctx.globalAlpha = blendT;
        ctx.drawImage(currBackdrop, -20, -20, vw + 40, vh + 40);
        ctx.restore();
      }
    } else if (currBackdrop) {
      ctx.drawImage(currBackdrop, -20, -20, vw + 40, vh + 40);
    }

    // Soft drifting watercolor clouds (skipped in Smooth mode to maximize fill-rate)
    if (!lowQual) {
      const cloudRgb = lerpRgb(prevTheme.cloudRgb, currTheme.cloudRgb, blendT);
      const cloudAlpha =
        prevTheme.cloudAlpha +
        (currTheme.cloudAlpha - prevTheme.cloudAlpha) * blendT;
      ctx.fillStyle = `rgba(${cloudRgb[0]}, ${cloudRgb[1]}, ${cloudRgb[2]}, ${cloudAlpha.toFixed(3)})`;
      const cloudConfigs = [
        {yFrac: 0.11, speed: 12, scale: 1.0, offset: 0.15},
        {yFrac: 0.18, speed: 8, scale: 0.78, offset: 0.58},
        {yFrac: 0.09, speed: 15, scale: 0.68, offset: 0.85},
      ];
      for (const cc of cloudConfigs) {
        const span = vw + 260;
        const cx =
          (((cc.offset * span + worldTimeRef.current * cc.speed) % span) + span) %
            span -
          130;
        const cy = vh * cc.yFrac;
        const r = 28 * cc.scale * Math.max(0.85, entityScale);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - r * 0.25, Math.max(1, r * 0.82), 0, Math.PI * 2);
        ctx.arc(cx + r * 1.75, cy + r * 0.05, Math.max(1, r * 0.72), 0, Math.PI * 2);
        ctx.arc(cx - r * 0.85, cy + r * 0.12, Math.max(1, r * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tier atmospheric wash
    const washRgb = lerpRgb(prevTheme.washRgb, currTheme.washRgb, blendT);
    const washAlpha =
      prevTheme.washAlpha + (currTheme.washAlpha - prevTheme.washAlpha) * blendT;
    if (washAlpha > 0.005) {
      ctx.fillStyle = `rgba(${washRgb[0]}, ${washRgb[1]}, ${washRgb[2]}, ${washAlpha.toFixed(3)})`;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
    }

    const glowIntensity = Math.min(
      0.28,
      goldenGlowRef.current * 0.22 + breezeBoostRef.current * 0.12,
    );
    if (glowIntensity > 0.01) {
      ctx.fillStyle = `rgba(255, 224, 130, ${glowIntensity.toFixed(3)})`;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
    }

    // 2. Wind Streaks during combo gusts
    if (windStreaksRef.current.length > 0) {
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const ws of windStreaksRef.current) {
        const fade = 1 - ws.life / ws.maxLife;
        ctx.strokeStyle = `rgba(255, 250, 235, ${(ws.alpha * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ws.x, ws.y);
        ctx.quadraticCurveTo(
          ws.x + ws.len * 0.5,
          ws.y - 12,
          ws.x + ws.len,
          ws.y + 4,
        );
        ctx.stroke();
      }
    }

    // 3. Drifting Ambient Motes (using pre-baked glow stamps for embers/fireflies)
    const activePetalLimit = lowQual ? 10 : isMobileRef.current ? 14 : 20;
    for (let i = 0; i < Math.min(activePetalLimit, petalsRef.current.length); i++) {
      const p = petalsRef.current[i];
      if (currTheme.moteKind === 'ember') {
        const pulse =
          0.65 + 0.35 * Math.sin(worldTimeRef.current * 5 + p.swayPhase);
        const r = Math.max(1.5, p.size * 0.55);
        if (!lowQual) {
          const glowR = r * 3.0;
          ctx.globalAlpha = p.alpha * 0.55 * pulse;
          ctx.drawImage(
            stamps.amberGlow,
            p.x - glowR,
            p.y - glowR,
            glowR * 2,
            glowR * 2,
          );
        }
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (currTheme.moteKind === 'firefly') {
        const pulse =
          0.45 + 0.55 * Math.sin(worldTimeRef.current * 3.8 + p.swayPhase);
        const r = Math.max(1.2, p.size * 0.42);
        if (!lowQual) {
          const glowR = r * 3.8;
          ctx.globalAlpha = p.alpha * 0.6 * pulse;
          ctx.drawImage(
            stamps.tealGlow,
            p.x - glowR,
            p.y - glowR,
            glowR * 2,
            glowR * 2,
          );
        }
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (currTheme.moteKind === 'leaf') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        const r = Math.max(2, p.size);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.lineTo(r * 0.7, -r * 0.2);
        ctx.lineTo(r * 0.35, r * 0.75);
        ctx.lineTo(0, r * 0.45);
        ctx.lineTo(-r * 0.35, r * 0.75);
        ctx.lineTo(-r * 0.7, -r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          Math.max(1, p.size),
          Math.max(1, p.size * 0.52),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // 4. Decorative floating fruits on START menu
    if (gameStateRef.current.status === 'START' && assetsReady) {
      const previewKinds: {
        kind: FruitKind;
        xFrac: number;
        yFrac: number;
        phase: number;
      }[] = [
        {kind: 'peach', xFrac: 0.14, yFrac: 0.35, phase: 0},
        {kind: 'watermelon', xFrac: 0.86, yFrac: 0.32, phase: 1.4},
        {kind: 'strawberry', xFrac: 0.19, yFrac: 0.72, phase: 2.8},
        {kind: 'mango', xFrac: 0.82, yFrac: 0.7, phase: 4.1},
      ];
      for (const pk of previewKinds) {
        const size = getEntityDrawSize(pk.kind, entityScale);
        const bobY = Math.sin(worldTimeRef.current * 1.4 + pk.phase) * 14;
        const swayRot = Math.sin(worldTimeRef.current * 0.9 + pk.phase) * 0.14;
        const spec = FRUIT_SPECS[pk.kind];
        ctx.save();
        ctx.translate(vw * pk.xFrac, vh * pk.yFrac + bobY);
        ctx.rotate(swayRot);
        ctx.globalAlpha = 0.85;
        drawAsset(
          ctx,
          assets[spec.assetKey],
          -size.w / 2,
          -size.h / 2,
          size.w,
          size.h,
          (fctx) => {
            fctx.fillStyle = spec.fleshColor;
            fctx.beginPath();
            fctx.arc(0, 0, Math.max(1, size.w * 0.4), 0, Math.PI * 2);
            fctx.fill();
          },
        );
        ctx.restore();
      }
    }

    // 5. Sliced Fruit Halves
    for (const half of halvesRef.current) {
      const spec = FRUIT_SPECS[half.kind];
      const maxDim = Math.max(half.w, half.h) * 1.2;
      const localCutAngle = half.cutAngle - half.rot;

      ctx.save();
      ctx.translate(half.x, half.y);
      ctx.rotate(half.rot);
      ctx.rotate(localCutAngle);

      ctx.beginPath();
      if (half.side === -1) {
        ctx.rect(-maxDim, -maxDim, maxDim * 2, maxDim);
      } else {
        ctx.rect(-maxDim, 0, maxDim * 2, maxDim);
      }
      ctx.clip();

      ctx.rotate(-localCutAngle);
      drawAsset(
        ctx,
        assets[spec.assetKey],
        -half.w / 2,
        -half.h / 2,
        half.w,
        half.h,
        (fctx) => {
          fctx.fillStyle = spec.fleshColor;
          fctx.beginPath();
          fctx.arc(0, 0, Math.max(1, half.w * 0.42), 0, Math.PI * 2);
          fctx.fill();
        },
      );

      ctx.rotate(localCutAngle);
      ctx.fillStyle = half.fleshColor;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(-half.w * 0.44, -2.5, half.w * 0.88, 5);
      ctx.restore();
    }

    // 6. Airborne Fruits & Ember Bombs
    for (const item of itemsRef.current) {
      ctx.save();
      ctx.translate(item.x, item.y);

      const speed = Math.hypot(item.vx, item.vy);
      const stretch = 1 + Math.min(0.06, speed / 9000);
      ctx.scale(1 / stretch, stretch);
      ctx.rotate(item.rot);

      if (item.isBomb) {
        const pulse = 0.55 + 0.35 * Math.sin(worldTimeRef.current * 10);
        ctx.strokeStyle = `rgba(217, 68, 58, ${pulse.toFixed(3)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, item.hitRadius * 1.12), 0, Math.PI * 2);
        ctx.stroke();

        drawAsset(
          ctx,
          assets['ember_bomb'],
          -item.w / 2,
          -item.h / 2,
          item.w,
          item.h,
          (fctx) => {
            fctx.fillStyle = '#2A2726';
            fctx.beginPath();
            fctx.arc(0, 0, Math.max(1, item.hitRadius), 0, Math.PI * 2);
            fctx.fill();
            fctx.strokeStyle = '#D9443A';
            fctx.lineWidth = 4;
            fctx.stroke();
          },
        );
      } else {
        const spec = FRUIT_SPECS[item.kind];

        // Pre-baked Golden Halo Stamp (zero per-frame radial gradient allocation)
        if (item.kind === 'golden') {
          const haloR = Math.max(4, item.hitRadius * 1.45);
          ctx.drawImage(stamps.goldHalo, -haloR, -haloR, haloR * 2, haloR * 2);
        }

        drawAsset(
          ctx,
          assets[spec.assetKey],
          -item.w / 2,
          -item.h / 2,
          item.w,
          item.h,
          (fctx) => {
            fctx.fillStyle = spec.fleshColor;
            fctx.beginPath();
            fctx.arc(0, 0, Math.max(1, item.hitRadius), 0, Math.PI * 2);
            fctx.fill();
          },
        );
      }

      ctx.restore();
    }

    // 7. Shockwave Rings
    for (const sw of shockwavesRef.current) {
      ctx.globalAlpha = clamp(sw.alpha, 0, 1);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, Math.max(0, sw.radius), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 8. Pooled Tier-Evolved Juice Particles (fast paths, zero shadowBlur, stamp-assisted)
    for (const pt of particlesRef.current) {
      const r = Math.max(0.5, pt.radius);
      const a = clamp(pt.alpha, 0, 1);
      ctx.globalAlpha = a;

      if (pt.shape === 'circle') {
        if (pt.rimColor && !lowQual) {
          ctx.strokeStyle = pt.rimColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r + 1.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
        if (pt.isSpark) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.5, r * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (pt.shape === 'orb') {
        if (!lowQual) {
          const glowR = r * 1.9;
          ctx.globalAlpha = a * 0.65;
          ctx.drawImage(
            currTheme.tier === 3 ? stamps.tealGlow : stamps.amberGlow,
            pt.x - glowR,
            pt.y - glowR,
            glowR * 2,
            glowR * 2,
          );
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(
          pt.x - r * 0.25,
          pt.y - r * 0.25,
          Math.max(0.5, r * 0.35),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      } else if (pt.shape === 'starburst') {
        const s = r * 1.45;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        if (pt.rot) ctx.rotate(pt.rot);
        ctx.drawImage(stamps.starburst, -s, -s, s * 2, s * 2);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        if (pt.rot) ctx.rotate(pt.rot);
        if (pt.shape === 'petal' || pt.shape === 'leaf') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, r, Math.max(0.5, r * 0.52), 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.shape === 'shard') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.25);
          ctx.lineTo(r * 0.75, 0);
          ctx.lineTo(0, r * 1.25);
          ctx.lineTo(-r * 0.75, 0);
          ctx.closePath();
          ctx.fill();
        } else if (pt.shape === 'diamond') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.4);
          ctx.lineTo(r * 0.55, 0);
          ctx.lineTo(0, r * 1.4);
          ctx.lineTo(-r * 0.55, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, r * 0.35), 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.shape === 'crescent') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = Math.max(1.5, r * 0.35);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, r, -0.8, 1.4);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // 9. Batched Swaying Foreground Meadow Grass (2 draw calls total instead of 40+)
    const grassCount = lowQual
      ? Math.max(14, Math.floor(vw / 70))
      : Math.max(20, Math.floor(vw / 42));
    const windLean =
      Math.sin(worldTimeRef.current * 2.1) * 7 + breezeBoostRef.current * 28;
    const grassRgbA = lerpRgb(prevTheme.grassRgbA, currTheme.grassRgbA, blendT);
    const grassRgbB = lerpRgb(prevTheme.grassRgbB, currTheme.grassRgbB, blendT);
    const flowerColors = currTheme.flowerColors;

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    ctx.strokeStyle = `rgba(${grassRgbA[0]}, ${grassRgbA[1]}, ${grassRgbA[2]}, 0.62)`;
    ctx.beginPath();
    for (let i = 0; i < grassCount; i += 2) {
      const gx = (i / (grassCount - 1)) * vw;
      const gh = (22 + (i % 4) * 9) * Math.max(0.85, entityScale);
      const tipX = gx + windLean + ((i % 3) - 1) * 6;
      ctx.moveTo(gx, vh + 4);
      ctx.quadraticCurveTo(gx + windLean * 0.5, vh - gh * 0.55, tipX, vh - gh);
    }
    ctx.stroke();

    ctx.strokeStyle = `rgba(${grassRgbB[0]}, ${grassRgbB[1]}, ${grassRgbB[2]}, 0.52)`;
    ctx.beginPath();
    for (let i = 1; i < grassCount; i += 2) {
      const gx = (i / (grassCount - 1)) * vw;
      const gh = (22 + (i % 4) * 9) * Math.max(0.85, entityScale);
      const tipX = gx + windLean + ((i % 3) - 1) * 6;
      ctx.moveTo(gx, vh + 4);
      ctx.quadraticCurveTo(gx + windLean * 0.5, vh - gh * 0.55, tipX, vh - gh);
    }
    ctx.stroke();

    if (!lowQual) {
      for (let i = 2; i < grassCount; i += 5) {
        const gx = (i / (grassCount - 1)) * vw;
        const gh = (22 + (i % 4) * 9) * Math.max(0.85, entityScale);
        const tipX = gx + windLean + ((i % 3) - 1) * 6;
        const tipY = vh - gh;
        ctx.fillStyle = flowerColors[i % flowerColors.length];
        ctx.beginPath();
        ctx.arc(tipX, tipY, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = currTheme.flowerCenter;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 10. Missed Fruit Bottom Markers
    for (const mm of missedMarkersRef.current) {
      const progress = mm.life / mm.maxLife;
      const alpha = 1 - progress;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(mm.x, vh - 36 - progress * 18);
      ctx.strokeStyle = THEME.crimsonAlert;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -12);
      ctx.lineTo(12, 12);
      ctx.moveTo(12, -12);
      ctx.lineTo(-12, 12);
      ctx.stroke();
      ctx.restore();
    }

    // 11. Tier-Evolved Breeze Blade Trail (zero shadowBlur — soft multi-pass stroke)
    const bladeOuterRgb = lerpRgb(
      prevTheme.bladeOuterRgb,
      currTheme.bladeOuterRgb,
      blendT,
    );
    const bladeInnerRgb = lerpRgb(
      prevTheme.bladeInnerRgb,
      currTheme.bladeInnerRgb,
      blendT,
    );
    const bladeTipRgb = lerpRgb(
      prevTheme.bladeTipRgb,
      currTheme.bladeTipRgb,
      blendT,
    );

    const trail = bladeTrailRef.current;
    if (trail.length >= 2) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const lifeRatio = clamp(1 - p1.age / 0.18, 0, 1);
        const progress = i / trail.length;
        const width = Math.max(1.5, progress * 15 * lifeRatio);

        if (!lowQual) {
          ctx.strokeStyle = `rgba(${bladeOuterRgb[0]}, ${bladeOuterRgb[1]}, ${bladeOuterRgb[2]}, ${(0.28 * lifeRatio).toFixed(3)})`;
          ctx.lineWidth = width * 2.5;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        ctx.strokeStyle = `rgba(${bladeOuterRgb[0]}, ${bladeOuterRgb[1]}, ${bladeOuterRgb[2]}, ${(0.72 * lifeRatio).toFixed(3)})`;
        ctx.lineWidth = width * 1.6;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${bladeInnerRgb[0]}, ${bladeInnerRgb[1]}, ${bladeInnerRgb[2]}, ${(0.96 * lifeRatio).toFixed(3)})`;
        ctx.lineWidth = width * 0.7;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    }

    const isPointerDown =
      dragStateRef.current.down || inputRef.current.pointer.down;
    if (isPointerDown && gameStateRef.current.status === 'PLAYING') {
      const tipX = dragStateRef.current.down
        ? dragStateRef.current.curX
        : inputRef.current.pointer.x;
      const tipY = dragStateRef.current.down
        ? dragStateRef.current.curY
        : inputRef.current.pointer.y;
      ctx.fillStyle = `rgba(${bladeTipRgb[0]}, ${bladeTipRgb[1]}, ${bladeTipRgb[2]}, 0.36)`;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${bladeInnerRgb[0]}, ${bladeInnerRgb[1]}, ${bladeInnerRgb[2]}, 0.96)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (
      kbCursorRef.current.activeTimer > 0 &&
      gameStateRef.current.status === 'PLAYING'
    ) {
      ctx.strokeStyle = '#2D4732';
      ctx.fillStyle = 'rgba(255, 252, 240, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(
        kbCursorRef.current.x,
        kbCursorRef.current.y,
        12,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
    }

    // 12. Floating Score / Combo / Perfect Popups
    for (const pop of popupsRef.current) {
      const progress = pop.life / pop.maxLife;
      const alpha = progress < 0.7 ? 1 : clamp(1 - (progress - 0.7) / 0.3, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale, pop.scale);
      ctx.textAlign = 'center';
      ctx.font = `900 28px ${THEME.displayFont}`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(250, 245, 232, 0.95)';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      if (pop.subText) {
        ctx.font = `800 15px ${THEME.bodyFont}`;
        ctx.lineWidth = 3.5;
        ctx.strokeText(pop.subText, 0, 22);
        ctx.fillStyle = '#5C735B';
        ctx.fillText(pop.subText, 0, 22);
      }
      ctx.restore();
    }

    // 13. Bomb Cinematic Flash Overlay
    if (
      bombCinematicRef.current.active &&
      bombCinematicRef.current.flashAlpha > 0
    ) {
      ctx.fillStyle = `rgba(255, 235, 200, ${bombCinematicRef.current.flashAlpha.toFixed(3)})`;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
    }

    ctx.restore();
  };

  // --- REAL-DT GAME LOOP + RUNTIME FPS MONITOR ---
  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P') {
        if (gameStateRef.current.status === 'PLAYING') {
          setIsHowToPlayOpen(false);
          setIsGameMenuOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let raf = 0;
    let lastFrameTime = 0;

    const loop = (time: number) => {
      if (lastFrameTime === 0) {
        lastFrameTime = time;
      }
      const rawDtMs = Math.max(0, time - lastFrameTime);
      lastFrameTime = time;
      const dt = Math.min(rawDtMs / 1000, 0.05);

      // Runtime FPS Monitor for Auto Quality mode
      if (
        qualityModeRef.current === 'auto' &&
        document.visibilityState === 'visible' &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        rawDtMs > 0 &&
        rawDtMs < 250
      ) {
        const fm = fpsMonitorRef.current;
        fm.windowMs += rawDtMs;
        fm.windowFrames += 1;
        if (fm.windowMs >= 500) {
          const avgFrameMs = fm.windowMs / fm.windowFrames;
          if (avgFrameMs > 26) {
            fm.lowFpsMs += fm.windowMs;
            fm.goodFpsMs = 0;
            if (fm.lowFpsMs >= 1500 && !autoThrottledRef.current) {
              autoThrottledRef.current = true;
              setIsAutoThrottled(true);
            }
          } else {
            fm.lowFpsMs = Math.max(0, fm.lowFpsMs - fm.windowMs * 0.5);
            if (autoThrottledRef.current && avgFrameMs < 19) {
              fm.goodFpsMs += fm.windowMs;
              if (fm.goodFpsMs >= 5000) {
                autoThrottledRef.current = false;
                setIsAutoThrottled(false);
                fm.goodFpsMs = 0;
              }
            }
          }
          fm.windowMs = 0;
          fm.windowFrames = 0;
        }
      }

      // Global Escape / Cancel key handling
      if (inputRef.current) {
        const cancelPressed = inputRef.current.actions.cancel;
        if (cancelPressed && !lastCancelRef.current) {
          const currentStatus = gameStateRef.current.status;
          if (currentStatus === 'PLAYING') {
            if (isHowToPlayOpenRef.current) {
              setIsHowToPlayOpen(false);
            } else {
              setIsGameMenuOpen((prev) => !prev);
            }
          } else if (currentStatus === 'PAUSED') {
            setGameState((prev) => ({...prev, status: 'PLAYING'}));
          } else if (currentStatus === 'START') {
            if (isHowToPlayOpenRef.current) {
              setIsHowToPlayOpen(false);
            } else if (isSettingsOpenRef.current) {
              setIsSettingsOpen(false);
            } else {
              exitChat({}).catch(() => {});
            }
          } else if (
            ['GAME_OVER', 'VICTORY', 'LEVEL_COMPLETE'].includes(currentStatus)
          ) {
            if (isWatchingRewardAdRef.current) {
              settleLocalRewardedAd(false);
            } else {
              setGameState((prev) => ({...prev, status: 'START'}));
            }
          }
        }
        lastCancelRef.current = cancelPressed;
      }

      updateRef.current(dt);

      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawRef.current(ctx);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [exitChat, settleLocalRewardedAd]);

  const handleToggleSfx = () => {
    const muted = gameAudio.toggleMute();
    setIsSfxMuted(muted);
    if (!muted) gameAudio.playCrispClick();
  };

  const handleToggleMusic = () => {
    gameAudio.playCrispClick();
    setIsMusicMuted((prev) => !prev);
  };

  const handleToggleHaptics = () => {
    gameAudio.playCrispClick();
    setHapticsEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEYS.hapticsEnabled, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleChangeQualityMode = (mode: QualityMode) => {
    gameAudio.playCrispClick();
    setQualityMode(mode);
    qualityModeRef.current = mode;
    if (mode !== 'auto') {
      autoThrottledRef.current = false;
      setIsAutoThrottled(false);
    }
    fpsMonitorRef.current = {
      windowMs: 0,
      windowFrames: 0,
      lowFpsMs: 0,
      goodFpsMs: 0,
    };
    try {
      window.localStorage.setItem(STORAGE_KEYS.qualityMode, mode);
    } catch {
      // Ignore storage errors
    }
  };

  const handleShareScore = async () => {
    gameAudio.playCrispClick();
    const modeLabel = selectedMode === 'classic' ? 'Classic' : 'Zen';
    const text = `I scored ${gameState.score} points in Fruit Breeze (${modeLabel} Mode) — ${runSummary.fruitsSliced} fruits sliced, max ${runSummary.maxCombo}x combo!`;
    try {
      if (navigator.share) {
        await navigator.share({title: 'Fruit Breeze', text});
        setShareFeedback('Shared!');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setShareFeedback('Copied to clipboard!');
        return;
      }
    } catch {
      // Fallback below
    }
    setShareFeedback('Score ready to share!');
  };

  const isMusicPlaying =
    assetsReady &&
    !isWatchingRewardAd &&
    !isAdAudioPaused &&
    !['GAME_OVER', 'VICTORY'].includes(gameState.status);
  const currentBest = selectedMode === 'classic' ? classicBest : zenBest;
  const currentThemeSpec = SCENE_THEMES[activeThemeTier] ?? SCENE_THEMES[0];
  const maxLives = getConfig('startingLives');
  const currentLives =
    typeof gameState.lives === 'number' ? gameState.lives : maxLives;
  const canRegainClassic =
    selectedMode === 'classic' &&
    (failReason === 'bomb' || failReason === 'lives') &&
    revivesUsed < MAX_REVIVES_PER_RUN;

  return (
    <div
      style={{fontFamily: THEME.bodyFont}}
      className="fixed inset-0 w-screen h-screen overflow-hidden touch-none relative bg-[#F5EBD6] text-[#2D4732] select-none">
      {!assetsReady && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF5E8] text-[#2D4732]">
          <Sparkles className="w-10 h-10 text-[#E8A838] animate-pulse mb-3" />
          <div
            style={{fontFamily: THEME.displayFont}}
            className="text-2xl font-bold tracking-wide">
            Painting the Garden...
          </div>
        </div>
      )}

      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={isMusicMuted}
        volume={getConfig('defaultMusicVolume')}
      />

      {/* Full-Viewport Playable Canvas Stage */}
      <div
        ref={stageRef}
        className="w-full h-full relative overflow-hidden bg-[#F5EBD6]">
        <canvas
          ref={canvasRef}
          style={{width: '100%', height: '100%'}}
          className="block w-full h-full touch-none select-none cursor-crosshair pointer-events-auto"
        />

        {/* Floating Top HUD Overlay (Zero backdrop-blur for silky mobile compositing) */}
        <header className="absolute top-0 left-0 right-0 z-20 pointer-events-none px-4 sm:px-8 pt-2.5 sm:pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <div className="px-2.5 py-1 rounded-full bg-[#FFF9EE]/[0.92] border border-[#C9A87C] text-xs font-extrabold uppercase tracking-wider text-[#5C735B] shadow-sm">
              {selectedMode === 'classic' ? 'Classic' : 'Zen'}
            </div>
            <div className="px-2.5 py-1 rounded-full bg-[#FFF9EE]/[0.94] border border-[#C9A87C] text-xs font-extrabold flex items-center gap-1.5 shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-[#E8A838]" />
              <span>Score: {gameState.score}</span>
            </div>
            <div className="hidden sm:flex px-2.5 py-1 rounded-full bg-[#FFF9EE]/[0.90] border border-[#D7C2A3] text-[11px] font-bold text-[#5C735B] shadow-sm">
              Best: {Math.max(currentBest, gameState.score)}
            </div>
            {gameState.status === 'PLAYING' && (
              <div className="hidden md:flex px-2.5 py-1 rounded-full bg-[#FFF9EE]/[0.90] border border-[#D7C2A3] text-[11px] font-extrabold text-[#5C735B] items-center gap-1.5 shadow-sm">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full"
                  style={{backgroundColor: currentThemeSpec.accentHex}}
                />
                <span>{currentThemeSpec.shortLabel}</span>
              </div>
            )}
            {activeComboDisplay >= 2 && gameState.status === 'PLAYING' && (
              <div className="px-2.5 py-1 rounded-full bg-[#E8A838] text-white text-xs font-black animate-bounce flex items-center gap-1 shadow-sm">
                <Zap className="w-3 h-3" />
                <span>{activeComboDisplay}x</span>
              </div>
            )}
            {graceBadgeLabel && gameState.status === 'PLAYING' && (
              <div className="px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#E8A838] text-[#92400E] text-xs font-black flex items-center gap-1 shadow-sm animate-pulse">
                <Shield className="w-3 h-3 text-[#D97706]" />
                <span>{graceBadgeLabel}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {selectedMode === 'classic' ? (
              <div
                aria-label={`Lives remaining: ${currentLives}`}
                className="px-2.5 py-1.5 rounded-full bg-[#FFF9EE]/[0.94] border border-[#C9A87C] flex items-center gap-1 shadow-sm">
                {Array.from({length: maxLives}).map((_, idx) => {
                  const alive = idx < currentLives;
                  return (
                    <span
                      key={idx}
                      className={`inline-block w-3.5 h-3.5 rounded-full border transition-all ${
                        alive
                          ? 'bg-[#E86F68] border-[#B84A44] scale-100'
                          : 'bg-[#E5D8C0] border-[#C9A87C] scale-75 opacity-50'
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="px-2.5 py-1 rounded-full bg-[#FFF9EE]/[0.94] border border-[#9BB894] text-xs font-bold text-[#2D4732] flex items-center gap-1.5 shadow-sm">
                <Clock className="w-3.5 h-3.5 text-[#5C735B]" />
                <span>{formatTime(gameState.timer ?? 0)}</span>
                <span className="font-black text-[#4B7F52] ml-0.5">∞</span>
              </div>
            )}

            <button
              type="button"
              aria-label="Open Game Menu"
              onClick={() => {
                gameAudio.playCrispClick();
                if (gameState.status === 'PLAYING') {
                  setIsGameMenuOpen((prev) => !prev);
                } else if (gameState.status === 'START') {
                  setIsSettingsOpen(true);
                }
              }}
              onPointerCancel={() => {}}
              className="w-12 h-12 min-w-[48px] min-h-[48px] mr-2 sm:mr-0 rounded-xl bg-[#FFF9EE]/[0.94] hover:bg-[#EFE2C8] active:scale-95 border-2 border-[#B38E62] text-[#2D4732] flex items-center justify-center shadow-md transition-all touch-none pointer-events-auto">
              {gameState.status === 'PLAYING' ? (
                <Menu className="w-5 h-5" />
              ) : (
                <Settings className="w-5 h-5" />
              )}
            </button>
          </div>
        </header>

        {/* Non-blocking 200-Point Garden Evolution Storybook Toast Banner */}
        {milestoneToast && gameState.status === 'PLAYING' && (
          <div
            key={milestoneToast.id}
            aria-live="polite"
            className="absolute top-16 left-0 right-0 z-20 flex justify-center px-4 pointer-events-none">
            <div className="px-5 py-2 rounded-full bg-[#FFF9EE]/[0.96] border-2 border-[#C9A87C] shadow-lg flex items-center gap-2.5">
              <Sparkles
                className="w-4 h-4 shrink-0"
                style={{color: milestoneToast.accentHex}}
              />
              <span
                style={{fontFamily: THEME.displayFont}}
                className="text-sm sm:text-base font-black text-[#2D4732] tracking-wide">
                {milestoneToast.score} PTS • {milestoneToast.title}
              </span>
            </div>
          </div>
        )}

        {/* Mobile Virtual Quick Action Cluster */}
        {assetsReady &&
          isMobile &&
          gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          !isHowToPlayOpen && (
            <div className="absolute right-8 bottom-4 z-20 flex items-center gap-2 pointer-events-none">
              <button
                type="button"
                aria-label="How to Play"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsGameMenuOpen(true);
                  setIsHowToPlayOpen(true);
                }}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#FFF9EE]/[0.94] border-2 border-[#B38E62] text-[#2D4732] shadow-md flex items-center justify-center active:scale-95 pointer-events-auto touch-none">
                <Info className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Pause Game"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsGameMenuOpen(true);
                }}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#FFF9EE]/[0.94] border-2 border-[#B38E62] text-[#2D4732] shadow-md flex items-center justify-center active:scale-95 pointer-events-auto touch-none">
                <Pause className="w-5 h-5" />
              </button>
            </div>
          )}
      </div>

      {/* START MENU OVERLAY */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay tone="neutral" zIndex={30}>
          <div className="w-full max-w-md bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col items-center text-[#2D4732]">
            <div className="px-3 py-1 rounded-full bg-[#EFE2C8] border border-[#C9A87C] text-xs font-extrabold uppercase tracking-widest text-[#8C6D46] mb-3">
              Countryside Slice Arcade
            </div>

            <h1
              style={{fontFamily: THEME.displayFont}}
              className="text-4xl md:text-5xl font-black tracking-tight text-center text-[#2D4732] mb-2">
              FRUIT BREEZE
            </h1>
            <p className="text-sm md:text-base text-[#5C735B] text-center font-semibold mb-5">
              {isMobile
                ? 'Swipe across drifting fruit to slice & chain gentle wind combos.'
                : 'Drag across drifting fruit to slice & chain gentle wind combos.'}
            </p>

            {/* Best Scores */}
            <div className="w-full grid grid-cols-2 gap-2.5 mb-5">
              <div className="bg-[#F3E9D2] border border-[#D4BEA0] rounded-2xl p-2.5 flex flex-col items-center">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C6D46]">
                  Classic Best
                </span>
                <span className="text-xl font-black text-[#2D4732]">
                  {classicBest}
                </span>
              </div>
              <div className="bg-[#E8F0E5] border border-[#B3CBB0] rounded-2xl p-2.5 flex flex-col items-center">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4B7F52]">
                  Zen Best
                </span>
                <span className="text-xl font-black text-[#2D4732]">
                  {zenBest}
                </span>
              </div>
            </div>

            {/* Mode Selector */}
            <div className="w-full grid grid-cols-2 gap-2 mb-5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setSelectedMode('classic');
                }}
                className={`min-h-[48px] px-3 py-2 rounded-2xl border-2 font-extrabold text-sm transition-all flex flex-col items-center justify-center touch-none ${
                  selectedMode === 'classic'
                    ? 'bg-[#E86F68] border-[#B84A44] text-white shadow-md'
                    : 'bg-[#F5EBD6] border-[#C9A87C] text-[#2D4732] hover:bg-[#EDE0C4]'
                }`}>
                <span>Classic Mode</span>
                <span className="text-[10px] font-bold opacity-90">
                  3 Lives • Ember Bombs
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setSelectedMode('zen');
                }}
                className={`min-h-[48px] px-3 py-2 rounded-2xl border-2 font-extrabold text-sm transition-all flex flex-col items-center justify-center touch-none ${
                  selectedMode === 'zen'
                    ? 'bg-[#4B7F52] border-[#2D4732] text-white shadow-md'
                    : 'bg-[#F5EBD6] border-[#C9A87C] text-[#2D4732] hover:bg-[#EDE0C4]'
                }`}>
                <span>Zen Mode</span>
                <span className="text-[10px] font-bold opacity-90">
                  Endless • No Bombs
                </span>
              </button>
            </div>

            {/* Primary PLAY CTA */}
            <button
              type="button"
              onClick={initGame}
              autoFocus
              data-testid="start-button"
              className="w-full min-h-[52px] bg-[#2D4732] hover:bg-[#3A5B40] active:scale-95 text-[#FAF5E8] px-6 py-3 rounded-full font-black text-lg md:text-xl shadow-lg transition-all flex items-center justify-center gap-2 mb-3 touch-none">
              <Play className="w-5 h-5 fill-current" />
              <span>PLAY {selectedMode === 'classic' ? 'CLASSIC' : 'ZEN'}</span>
            </button>

            {/* Secondary Uniform Action Cluster */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="min-h-[48px] px-4 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm text-[#2D4732] flex items-center justify-center gap-1.5 transition-colors touch-none">
                <HelpCircle className="w-4 h-4" />
                <span>How to Play</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsSettingsOpen(true);
                }}
                className="min-h-[48px] px-4 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm text-[#2D4732] flex items-center justify-center gap-1.5 transition-colors touch-none">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* SETTINGS MODAL (Audio, Haptics, & Performance / Quality Selector) */}
      {isSettingsOpen && (
        <MenuOverlay tone="neutral" zIndex={45}>
          <div className="w-full max-w-md bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
            <h2
              style={{fontFamily: THEME.displayFont}}
              className="text-3xl font-black mb-5 text-center">
              Garden Settings
            </h2>
            <div className="w-full flex flex-col gap-3 mb-6">
              <button
                type="button"
                onClick={handleToggleMusic}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold flex items-center justify-between touch-none">
                <span className="flex items-center gap-2">
                  {isMusicMuted ? (
                    <VolumeX className="w-5 h-5 text-[#D9443A]" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-[#4B7F52]" />
                  )}
                  <span>Ambient Music</span>
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-black bg-white border border-[#C9A87C]">
                  {isMusicMuted ? 'OFF' : 'ON'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleSfx}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold flex items-center justify-between touch-none">
                <span className="flex items-center gap-2">
                  {isSfxMuted ? (
                    <VolumeX className="w-5 h-5 text-[#D9443A]" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-[#4B7F52]" />
                  )}
                  <span>Sound Effects</span>
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-black bg-white border border-[#C9A87C]">
                  {isSfxMuted ? 'OFF' : 'ON'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleHaptics}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold flex items-center justify-between touch-none">
                <span className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#E8A838]" />
                  <span>Vibration / Haptics</span>
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-black bg-white border border-[#C9A87C]">
                  {hapticsEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              {/* Performance / Quality Mode Selector */}
              <div className="w-full p-3 rounded-2xl bg-[#F3E9D2] border-2 border-[#C9A87C]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-extrabold text-[#2D4732]">
                    Performance / Quality
                  </span>
                  <span className="text-[11px] font-bold text-[#5C735B]">
                    {qualityMode === 'auto' && isAutoThrottled
                      ? 'Auto (Boosted FPS)'
                      : qualityMode === 'smooth'
                        ? 'Max FPS'
                        : qualityMode === 'high'
                          ? 'Crisp HD'
                          : 'Smart Auto'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['auto', 'high', 'smooth'] as const).map((modeOption) => {
                    const active = qualityMode === modeOption;
                    const label =
                      modeOption === 'auto'
                        ? 'Auto'
                        : modeOption === 'high'
                          ? 'High'
                          : 'Smooth';
                    return (
                      <button
                        key={modeOption}
                        type="button"
                        onClick={() => handleChangeQualityMode(modeOption)}
                        className={`min-h-[44px] rounded-xl border-2 text-xs font-black transition-all touch-none ${
                          active
                            ? 'bg-[#2D4732] border-[#1F3323] text-[#FAF5E8] shadow-sm'
                            : 'bg-[#FAF5E8] border-[#C9A87C] text-[#2D4732] hover:bg-[#EFE2C8]'
                        }`}>
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsSettingsOpen(false);
              }}
              className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] font-black text-base flex items-center justify-center gap-2 touch-none">
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* GAME MENU / PAUSE OVERLAY */}
      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <MenuOverlay tone="neutral" zIndex={40}>
          <div className="w-full max-w-md bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
            <h2
              style={{fontFamily: THEME.displayFont}}
              className="text-3xl md:text-4xl font-black mb-1 text-center">
              Game Menu
            </h2>
            <p className="text-xs font-bold uppercase tracking-wider text-[#8C6D46] mb-5">
              {selectedMode === 'classic' ? 'Classic Mode' : 'Zen Sanctuary'} •
              Score {gameState.score}
            </p>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-lg flex items-center justify-center gap-2 mb-3 shadow-md touch-none">
              <Play className="w-5 h-5 fill-current" />
              <span>Resume</span>
            </button>

            <div className="w-full grid grid-cols-2 gap-2 mb-3">
              <button
                type="button"
                onClick={handleToggleMusic}
                className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none">
                {isMusicMuted ? (
                  <VolumeX className="w-4 h-4 text-[#D9443A]" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#4B7F52]" />
                )}
                <span>Music: {isMusicMuted ? 'Off' : 'On'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleSfx}
                className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none">
                {isSfxMuted ? (
                  <VolumeX className="w-4 h-4 text-[#D9443A]" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#4B7F52]" />
                )}
                <span>SFX: {isSfxMuted ? 'Off' : 'On'}</span>
              </button>
            </div>

            <div className="w-full grid grid-cols-2 gap-2 mb-3">
              <button
                type="button"
                onClick={handleToggleHaptics}
                className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none">
                <Zap className="w-4 h-4 text-[#E8A838]" />
                <span>Vibe: {hapticsEnabled ? 'On' : 'Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const order: QualityMode[] = ['auto', 'high', 'smooth'];
                  const next =
                    order[(order.indexOf(qualityMode) + 1) % order.length];
                  handleChangeQualityMode(next);
                }}
                className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none">
                <Sparkles className="w-4 h-4 text-[#4B7F52]" />
                <span>
                  Perf:{' '}
                  {qualityMode === 'auto'
                    ? 'Auto'
                    : qualityMode === 'high'
                      ? 'High'
                      : 'Smooth'}
                </span>
              </button>
            </div>

            <div className="w-full flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsGameMenuOpen(false);
                  startRun(
                    gameStateRef.current.level,
                    levelStartScoreRef.current,
                  );
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[#F3E9D2] hover:bg-[#E8D8B5] border-2 border-[#B38E62] font-extrabold text-sm flex items-center justify-center gap-2 touch-none">
                <RotateCw className="w-4 h-4" />
                <span>Try Level Again</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[#F3E9D2] hover:bg-[#E8D8B5] border-2 border-[#B38E62] font-extrabold text-sm flex items-center justify-center gap-2 touch-none">
                <HelpCircle className="w-4 h-4" />
                <span>How to Play</span>
              </button>

              <button
                type="button"
                onClick={quitToMenu}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[#F9E4E2] hover:bg-[#F3CFCB] border-2 border-[#D9827C] text-[#9E352E] font-extrabold text-sm flex items-center justify-center gap-2 touch-none">
                <Home className="w-4 h-4" />
                <span>Quit to Menu</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* HOW TO PLAY OVERLAY */}
      {isHowToPlayOpen && (
        <MenuOverlay tone="neutral" zIndex={50}>
          <div className="w-full max-w-md bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
            <h2
              style={{fontFamily: THEME.displayFont}}
              className="text-3xl font-black mb-4 text-center">
              How to Play
            </h2>

            <div className="w-full flex flex-col gap-3 text-sm text-[#3F5943] mb-6">
              <div className="bg-[#F3E9D2] border border-[#D4BEA0] rounded-2xl p-3">
                <div className="font-black text-[#2D4732] mb-0.5">
                  1. Sweep the Breeze Blade
                </div>
                <p>
                  {isMobile
                    ? 'Swipe your finger across airborne fruit to split them along your exact slice angle.'
                    : 'Click and drag across airborne fruit to split them along your exact slice angle.'}
                </p>
              </div>
              <div className="bg-[#F3E9D2] border border-[#D4BEA0] rounded-2xl p-3">
                <div className="font-black text-[#2D4732] mb-0.5">
                  2. Combos &amp; Perfect Cuts
                </div>
                <p>
                  Slice 3 or more fruits in a single swift swipe for a{' '}
                  <strong>Combo Gust</strong> bonus. Cut dead-center for{' '}
                  <strong>Perfect Slice (+5)</strong>, and watch for rare{' '}
                  <strong>Golden Fruit (+25)</strong>!
                </p>
              </div>
              <div className="bg-[#F9E4E2] border border-[#D99B96] rounded-2xl p-3">
                <div className="font-black text-[#9E352E] mb-0.5">
                  3. Classic vs. Zen Mode
                </div>
                <p>
                  In <strong>Classic</strong>, avoid smoky{' '}
                  <strong>Ember Bombs</strong> and do not let 3 regular fruits
                  drop unsliced. In <strong>Zen</strong>, enjoy endless fruit
                  slicing with zero bombs or penalties.
                </p>
              </div>
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-base flex items-center justify-center gap-2 touch-none">
              <X className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* FALLBACK SYSTEM PAUSED OVERLAY */}
      {gameState.status === 'PAUSED' && (
        <Overlay
          title="PAUSED"
          description="Press Esc again to resume"
          actionLabel="RESUME"
          onAction={() =>
            setGameState((prev) => ({...prev, status: 'PLAYING'}))
          }
          icon={<Play size={24} />}
          tone="neutral"
        />
      )}

      {/* GAME OVER OVERLAY (Watch Ad to Regain for ALL Classic failures: bomb OR lives) */}
      {gameState.status === 'GAME_OVER' && !isWatchingRewardAd && (
        <Overlay
          title="GARDEN REST"
          description={
            failReason === 'bomb'
              ? `Ember Bomb Hit • Score: ${gameState.score}`
              : failReason === 'lives'
                ? `3 Fruits Missed • Score: ${gameState.score}`
                : `Final Score: ${gameState.score}`
          }
          actionLabel="RESTART"
          onAction={initGame}
          icon={<RotateCw size={22} />}
          tone="danger">
          <div className="w-full bg-[#FAF5E8] text-[#2D4732] border-4 border-[#C9A87C] rounded-3xl p-4 mt-4 shadow-xl flex flex-col items-center">
            {canRegainClassic && (
              <button
                type="button"
                onClick={handleWatchAdToRegain}
                data-testid="watch-ad-regain-button"
                className="w-full min-h-[54px] mb-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#E8A838] via-[#F2B84B] to-[#E89438] hover:brightness-105 active:scale-[0.98] border-2 border-[#A66A12] text-[#2D1F08] shadow-md flex items-center justify-center gap-3 transition-all touch-none pointer-events-auto">
                <span className="w-9 h-9 rounded-xl bg-[#FAF5E8]/90 border border-[#C6861C] flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 text-[#9A5B0A]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2.5" />
                    <path d="M10 9l5 3-5 3V9z" fill="currentColor" />
                    <path d="M6 4v16M18 4v16" opacity="0.55" />
                  </svg>
                </span>
                <span className="flex flex-col items-start text-left leading-tight">
                  <span className="font-black text-base tracking-tight">
                    Watch Ad to Regain
                  </span>
                  <span className="text-[11px] font-extrabold text-[#5B3B0A]">
                    {failReason === 'lives'
                      ? `Restore 3 lives & keep score (${MAX_REVIVES_PER_RUN - revivesUsed} left)`
                      : `Keep your score & continue (${MAX_REVIVES_PER_RUN - revivesUsed} left)`}
                  </span>
                </span>
              </button>
            )}

            {selectedMode === 'classic' &&
              revivesUsed >= MAX_REVIVES_PER_RUN && (
                <div className="w-full mb-3 px-3 py-1.5 rounded-xl bg-[#EFE2C8] border border-[#C9A87C] text-[11px] font-extrabold text-[#8C6D46] text-center">
                  Second Wind limit reached ({revivesUsed}/{MAX_REVIVES_PER_RUN})
                </div>
              )}

            {isNewBest && (
              <div className="px-3 py-1 rounded-full bg-[#E8A838] text-white text-xs font-black uppercase tracking-wider mb-2">
                New Personal Best!
              </div>
            )}
            <div className="w-full grid grid-cols-3 gap-2 text-center mb-3">
              <div className="bg-[#F3E9D2] rounded-xl p-2 border border-[#D4BEA0]">
                <div className="text-[10px] font-extrabold uppercase text-[#8C6D46]">
                  Sliced
                </div>
                <div className="text-lg font-black">
                  {runSummary.fruitsSliced}
                </div>
              </div>
              <div className="bg-[#F3E9D2] rounded-xl p-2 border border-[#D4BEA0]">
                <div className="text-[10px] font-extrabold uppercase text-[#8C6D46]">
                  Max Combo
                </div>
                <div className="text-lg font-black">
                  {runSummary.maxCombo}x
                </div>
              </div>
              <div className="bg-[#F3E9D2] rounded-xl p-2 border border-[#D4BEA0]">
                <div className="text-[10px] font-extrabold uppercase text-[#8C6D46]">
                  Perfects
                </div>
                <div className="text-lg font-black">
                  {runSummary.perfectSlices}
                </div>
              </div>
            </div>

            <div className="text-xs font-bold text-[#5C735B] mb-3 text-center">
              Best {selectedMode === 'classic' ? 'Classic' : 'Zen'} Score:{' '}
              {selectedMode === 'classic' ? classicBest : zenBest}
              {revivesUsed > 0
                ? ` • Second Winds: ${revivesUsed}/${MAX_REVIVES_PER_RUN}`
                : ''}
            </div>

            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleShareScore}
                className="min-h-[48px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-extrabold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
                <Sparkles className="w-4 h-4 text-[#E8A838]" />
                <span>{shareFeedback ?? 'Share'}</span>
              </button>
              <button
                type="button"
                onClick={quitToMenu}
                className="min-h-[48px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-extrabold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {/* 5-SECOND LOCAL REWARDED AD FALLBACK MODAL (when Playgama window.bridge is absent) */}
      {gameState.status === 'GAME_OVER' && isWatchingRewardAd && (
        <MenuOverlay tone="neutral" zIndex={60}>
          <div className="w-full max-w-md bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
            <div className="w-full flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full bg-[#EFE2C8] border border-[#C9A87C] text-[11px] font-black uppercase tracking-wider text-[#8C6D46]">
                Garden Showcase
              </span>
              <span
                aria-live="polite"
                className="px-3 py-1 rounded-full bg-[#2D4732] text-[#FAF5E8] text-xs font-black tabular-nums">
                {adSecondsLeft}s
              </span>
            </div>

            <h2
              style={{fontFamily: THEME.displayFont}}
              className="text-2xl sm:text-3xl font-black text-center mb-1">
              Summoning Second Wind
            </h2>
            <p className="text-xs sm:text-sm font-bold text-[#5C735B] text-center mb-4">
              {failReason === 'lives'
                ? 'Restoring 3 blossom lives & your breeze blade...'
                : 'Clearing embers & restoring your breeze blade...'}
            </p>

            {/* Animated Watercolor Garden Showcase Preview */}
            <div className="w-full h-40 sm:h-44 rounded-2xl border-2 border-[#C9A87C] overflow-hidden relative bg-gradient-to-b from-[#DCEEF2] via-[#F5EBD6] to-[#CFE3BD] shadow-inner mb-4 flex items-center justify-center">
              <img
                src={
                  ASSETS_MANIFEST[currentThemeSpec.assetKey] ??
                  ASSETS_MANIFEST.garden_backdrop
                }
                alt={currentThemeSpec.name}
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <div className="relative z-10 flex items-center justify-center gap-4">
                <img
                  src={ASSETS_MANIFEST.fruit_peach}
                  alt="Garden Peach"
                  className="w-14 h-14 object-contain drop-shadow-md animate-bounce"
                />
                <img
                  src={ASSETS_MANIFEST.fruit_golden}
                  alt="Golden Fruit"
                  className="w-16 h-16 object-contain drop-shadow-lg animate-pulse"
                />
                <img
                  src={ASSETS_MANIFEST.fruit_strawberry}
                  alt="Sweet Strawberry"
                  className="w-12 h-12 object-contain drop-shadow-md animate-bounce"
                />
              </div>
              <div className="absolute bottom-2 inset-x-3 px-3 py-1 rounded-full bg-[#FAF5E8]/95 border border-[#C9A87C] text-[11px] font-extrabold text-[#2D4732] text-center shadow-sm">
                Score Preserved: {gameState.score} • {currentThemeSpec.name}
              </div>
            </div>

            <div className="w-full mb-4">
              <div className="w-full h-3.5 rounded-full bg-[#E5D8C0] border border-[#C9A87C] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#4B7F52] via-[#76C7C0] to-[#E8A838] transition-[width] duration-75 ease-linear"
                  style={{width: `${adProgress}%`}}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs font-extrabold text-[#5C735B]">
                <span>Rewarded Interlude</span>
                <span>
                  {adSecondsLeft > 0
                    ? `Resuming in ${adSecondsLeft}s...`
                    : 'Ready!'}
                </span>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  settleLocalRewardedAd(false);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-full bg-[#F9E4E2] hover:bg-[#F3CFCB] border-2 border-[#D9827C] text-[#9E352E] font-extrabold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                disabled={adSecondsLeft > 0}
                onClick={() => settleLocalRewardedAd(true)}
                className={`min-h-[48px] px-4 py-2.5 rounded-full border-2 font-black text-sm flex items-center justify-center gap-1.5 transition-all touch-none pointer-events-auto ${
                  adSecondsLeft > 0
                    ? 'bg-[#E5D8C0] border-[#C9A87C] text-[#8C6D46] opacity-70 cursor-not-allowed'
                    : 'bg-[#2D4732] hover:bg-[#3A5B40] border-[#1F3323] text-[#FAF5E8] shadow-md'
                }`}>
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {adSecondsLeft > 0
                    ? `Wait ${adSecondsLeft}s`
                    : 'Claim & Continue'}
                </span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* VICTORY OVERLAY */}
      {gameState.status === 'VICTORY' && (
        <Overlay
          title="YOU WIN"
          description={`Final Score: ${gameState.score}`}
          actionLabel="PLAY AGAIN"
          onAction={resetGame}
          icon={<RotateCw size={24} />}
          tone="victory"
        />
      )}
    </div>
  );
}
