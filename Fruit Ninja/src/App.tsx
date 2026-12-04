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
  Swords,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ARCADE_DURATION_SEC,
  BACKDROP_CROSSFADE_SEC,
  BOMB_REVIVE_GRACE_SEC,
  DAILY_GIFT_PETALS,
  DOUBLE_SCORE_SEC,
  FEVER_STREAK_TARGET,
  FRENZY_BURST_SEC,
  FRENZY_COOLDOWN_SEC,
  FROST_FREEZE_SEC,
  FRUIT_SPECS,
  GAME_VERSION,
  GARDEN_GUST_WAVE_EVERY,
  LIFE_RECOVERY_SCORE_INTERVAL,
  LIVES_REVIVE_GRACE_SEC,
  LOTUS_COOLDOWN_SEC,
  LOTUS_DURATION_SEC,
  LOTUS_MAX_HITS,
  MAX_OVERTIMES_PER_RUN,
  MAX_REVIVES_PER_RUN,
  OVERTIME_BONUS_SEC,
  POWER_FRUIT_SPECS,
  REWARDED_AD_DURATION_SEC,
  SCENE_THEMES,
  SCORE_TIER_INTERVAL,
  THEME,
  ZEN_DURATION_SEC,
  getConfig,
  type FruitKind,
  type QualityMode,
} from './constants';
import {
  BladeDojoModal,
  HowToPlayModal,
  LeaderboardModal,
  MissionsModal,
  PauseMenuModal,
  SettingsModal,
} from './game/GameModals';
import {SliceToStartStrip} from './game/SliceToStartStrip';
import {BLADE_CATALOG, getBladeById, hslToRgb} from './game/blades';
import {
  buildOffscreenStamps,
  drawJuiceSplashes,
  drawPowerFruit,
  drawSlicedHalfCrossSection,
  type JuiceSplash,
  type OffscreenStamps,
} from './game/canvasDrawing';
import {getStrings, resolveSupportedLanguage} from './game/i18n';
import {replenishCompletedMissions} from './game/missions';
import {
  canSpawnSideFruit,
  computeEarlyPaceScale,
  computeFruitSpawnKinematics,
  computeLaneFractions,
  computeNextWaveInterval,
  computeWaveFruitCount,
  getEffectiveGravity,
  getMaxAirborneCap,
  getMaxFrenzyAirborneCap,
  getResponsiveEntityScale,
  shouldDeductLifeOnMiss,
  shouldHoldWaveSpawn,
  stepFrenzyLifecycle,
} from './game/physicsAndRules';
import {
  applyMissionEvent,
  createDefaultSaveData,
  hydrateSaveData,
  persistSaveData,
} from './game/saveData';
import type {
  BladeId,
  FailReason,
  GameMode,
  LeaderboardRow,
  MissionProgress,
  ParticleShape,
  PlayerSaveData,
  PowerFruitKind,
} from './game/types';
import {
  canOfferRewardedAd,
  canShowNativeLeaderboardPopup,
  fetchLeaderboardEntries,
  getPlatformLanguage,
  getPlatformLifecycleState,
  getPlatformSafeArea,
  hideMenuBanner,
  initPlaygamaBridge,
  notifyGameReady,
  notifyGameplayStarted,
  notifyGameplayStopped,
  openNativeLeaderboard,
  registerFallbackRewardedAd,
  setGameLoadingProgress,
  shareViaPlaygama,
  showInterstitialAd,
  showMenuBanner,
  showRewardedAd,
  submitLeaderboardScore,
  subscribePlatformLifecycle,
  trackAnalyticsEvent,
  unlockBridgeAchievement,
  type PlatformLifecycleState,
  type SafeAreaInsets,
} from './services/playgamaBridge';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  clamp,
  drawAsset,
  formatTime,
  gameAudio,
  prepareCanvas,
  useAssets,
  useInput,
  useIsMobile,
  type GameState,
} from './utils/helper';
import {MenuOverlay, Overlay} from './utils/helper';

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

const POWER_KINDS: Array<'frost' | 'frenzy' | 'double'> = [
  'frost',
  'frenzy',
  'double',
];

function getTodayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}

type RewardOfferKind =
  | 'second_wind'
  | 'overtime_20s'
  | 'double_petals'
  | 'blade_trial'
  | 'daily_double';

interface MilestoneToast {
  id: number;
  title: string;
  subtitle: string;
  accentHex: string;
}

interface AirborneItem {
  id: number;
  isBomb: boolean;
  kind: FruitKind;
  powerKind?: PowerFruitKind;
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
  noLifeLoss?: boolean;
  lotusHits?: number;
  lotusTimer?: number;
  lotusCooldown?: number;
}

interface SlicedHalf {
  kind: FruitKind;
  powerKind?: PowerFruitKind;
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
  bombsHitInArcade: number;
  elapsedSec: number;
}

interface ActivePointerDrag {
  lastX: number;
  lastY: number;
  curX: number;
  curY: number;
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

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const initialW =
    typeof window !== 'undefined' && window.innerWidth > 0
      ? window.innerWidth
      : getConfig('baseCanvasWidth');
  const initialH =
    typeof window !== 'undefined' && window.innerHeight > 0
      ? window.innerHeight
      : getConfig('baseCanvasHeight');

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

  const lastCancelRef = useRef(false);

  // --- PLAYGAMA BRIDGE BOOT & LIFECYCLE STATE ---
  const [bridgeReady, setBridgeReady] = useState(false);
  const [storageHydrated, setStorageHydrated] = useState(false);
  const [platformLifecycle, setPlatformLifecycle] =
    useState<PlatformLifecycleState>(getPlatformLifecycleState);
  const platformLifecycleRef = useRef<PlatformLifecycleState>(platformLifecycle);
  platformLifecycleRef.current = platformLifecycle;

  const [safeArea, setSafeArea] = useState<SafeAreaInsets>({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });
  const [strings, setStrings] = useState(() => getStrings('en'));

  const handleAssetProgress = useCallback((pct: number) => {
    setGameLoadingProgress(pct);
  }, []);
  const {assets, isReady: assetsReady} = useAssets(
    ASSETS_MANIFEST,
    handleAssetProgress,
  );
  const assetsRef = useRef(assets);
  assetsRef.current = assets;

  const bootReady = bridgeReady && storageHydrated && assetsReady;

  // --- SAVE DATA STATE ---
  const saveDataRef = useRef<PlayerSaveData>(createDefaultSaveData());
  const [classicBest, setClassicBest] = useState(0);
  const [arcadeBest, setArcadeBest] = useState(0);
  const [zenBest, setZenBest] = useState(0);
  const [petals, setPetals] = useState(0);
  const [unlockedBlades, setUnlockedBlades] = useState<BladeId[]>([
    'morning_mist',
  ]);
  const [selectedBlade, setSelectedBlade] = useState<BladeId>('morning_mist');
  const selectedBladeRef = useRef<BladeId>('morning_mist');
  selectedBladeRef.current = selectedBlade;
  const [trialBladeId, setTrialBladeId] = useState<BladeId | null>(null);
  const trialBladeIdRef = useRef<BladeId | null>(null);
  trialBladeIdRef.current = trialBladeId;
  const [missions, setMissions] = useState<MissionProgress[]>(
    saveDataRef.current.missions,
  );
  const [lastDailyClaimDay, setLastDailyClaimDay] = useState('');
  const [dailyStreak, setDailyStreak] = useState(0);
  const hasUserActivatedRef = useRef(false);

  // --- PERFORMANCE & QUALITY MANAGEMENT ---
  const [qualityMode, setQualityMode] = useState<QualityMode>('auto');
  const qualityModeRef = useRef<QualityMode>('auto');
  qualityModeRef.current = qualityMode;

  const autoThrottledRef = useRef(false);
  const [isAutoThrottled, setIsAutoThrottled] = useState(false);
  const fpsMonitorRef = useRef({
    windowMs: 0,
    windowFrames: 0,
    lowFpsMs: 0,
    goodFpsMs: 0,
  });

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

  // --- MODE, AUDIO, HAPTICS & MODALS ---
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

  const [isBladeDojoOpen, setIsBladeDojoOpen] = useState(false);
  const isBladeDojoOpenRef = useRef(false);
  isBladeDojoOpenRef.current = isBladeDojoOpen;

  const [isMissionsOpen, setIsMissionsOpen] = useState(false);
  const isMissionsOpenRef = useRef(false);
  isMissionsOpenRef.current = isMissionsOpen;

  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const isLeaderboardOpenRef = useRef(false);
  isLeaderboardOpenRef.current = isLeaderboardOpen;
  const [leaderboardTab, setLeaderboardTab] = useState<GameMode>('classic');
  const [leaderboardRows, setLeaderboardRows] = useState<LeaderboardRow[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [isSfxMuted, setIsSfxMuted] = useState(() => gameAudio.getMuteState());
  const [isAdAudioPaused, setIsAdAudioPaused] = useState(false);
  const isAdAudioPausedRef = useRef(false);
  isAdAudioPausedRef.current = isAdAudioPaused;

  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const hapticsEnabledRef = useRef(hapticsEnabled);
  hapticsEnabledRef.current = hapticsEnabled;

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
  const [overtimesUsed, setOvertimesUsed] = useState(0);
  const overtimesUsedRef = useRef(0);
  const [isWatchingRewardAd, setIsWatchingRewardAd] = useState(false);
  const isWatchingRewardAdRef = useRef(false);
  isWatchingRewardAdRef.current = isWatchingRewardAd;
  const [activeAdRewardKind, setActiveAdRewardKind] =
    useState<RewardOfferKind>('second_wind');
  const [adSecondsLeft, setAdSecondsLeft] = useState(REWARDED_AD_DURATION_SEC);
  const [adProgress, setAdProgress] = useState(0);
  const fallbackAdResolverRef = useRef<((rewarded: boolean) => void) | null>(
    null,
  );

  const [runPetalsEarned, setRunPetalsEarned] = useState(0);
  const [runPetalsDoubled, setRunPetalsDoubled] = useState(false);
  const [arcadeBonuses, setArcadeBonuses] = useState<string[]>([]);
  const didWatchRewardedOnSummaryRef = useRef(false);

  const [graceBadgeLabel, setGraceBadgeLabel] = useState<string | null>(null);
  const lastGraceBadgeRef = useRef<string | null>(null);
  const bombGraceTimerRef = useRef(0);
  const missedGraceTimerRef = useRef(0);

  const [powerBadges, setPowerBadges] = useState<{
    frost: number;
    frenzy: number;
    frenzyCooldown: number;
    double: number;
  }>({frost: 0, frenzy: 0, frenzyCooldown: 0, double: 0});
  const frostTimerRef = useRef(0);
  const frenzyTimerRef = useRef(0);
  const frenzyCooldownTimerRef = useRef(0);
  const doubleTimerRef = useRef(0);
  const frenzyWaveTimerRef = useRef(0);
  const powerBadgeSyncRef = useRef(0);

  const [runSummary, setRunSummary] = useState<RunStats>({
    fruitsSliced: 0,
    perfectSlices: 0,
    maxCombo: 0,
    goldenSliced: 0,
    bombsHitInArcade: 0,
    elapsedSec: 0,
  });

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: 0,
    level: 1,
    lives: getConfig('startingLives'),
  });
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const syncSaveStateToReact = useCallback((next: PlayerSaveData) => {
    saveDataRef.current = next;
    setClassicBest(next.classicBest);
    setArcadeBest(next.arcadeBest);
    setZenBest(next.zenBest);
    setPetals(next.petals);
    setUnlockedBlades(next.unlockedBlades);
    setSelectedBlade(next.selectedBlade);
    setHapticsEnabled(next.hapticsEnabled);
    setQualityMode(next.qualityMode);
    setMissions(next.missions);
    setLastDailyClaimDay(next.lastDailyClaimDay ?? '');
    setDailyStreak(next.dailyStreak ?? 0);
  }, []);

  const commitSaveData = useCallback(
    (updater: (prev: PlayerSaveData) => PlayerSaveData) => {
      const next = updater(saveDataRef.current);
      syncSaveStateToReact(next);
      void persistSaveData(next);
      return next;
    },
    [syncSaveStateToReact],
  );

  const tryUnlockAchievement = useCallback(
    (achievementId: string) => {
      if (saveDataRef.current.unlockedAchievements.includes(achievementId)) {
        return;
      }
      commitSaveData((prev) => ({
        ...prev,
        unlockedAchievements: prev.unlockedAchievements.includes(achievementId)
          ? prev.unlockedAchievements
          : [...prev.unlockedAchievements, achievementId],
      }));
      void unlockBridgeAchievement(achievementId);
    },
    [commitSaveData],
  );

  // --- INITIALIZE PLAYGAMA BRIDGE & CLOUD STORAGE ---
  useEffect(() => {
    let mounted = true;
    gameAudio.setVolume(getConfig('defaultSfxVolume'));

    const unsub = subscribePlatformLifecycle((state) => {
      if (!mounted) return;
      setPlatformLifecycle(state);
      const shouldMute =
        !state.audioEnabled || state.hidden || isAdAudioPausedRef.current;
      gameAudio.setPlatformMuted(shouldMute);

      if (
        (state.paused || state.hidden) &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        !bombCinematicRef.current.active
      ) {
        setIsGameMenuOpen(true);
      }
    });

    (async () => {
      await initPlaygamaBridge(GAME_VERSION);
      if (!mounted) return;
      setStrings(getStrings(resolveSupportedLanguage(getPlatformLanguage())));
      setSafeArea(getPlatformSafeArea());
      setBridgeReady(true);

      const loaded = await hydrateSaveData();
      if (!mounted) return;
      syncSaveStateToReact(loaded);
      setStorageHydrated(true);
    })();

    return () => {
      mounted = false;
      unsub();
    };
  }, [syncSaveStateToReact]);

  // Notify Playgama game_ready strictly once bridge, storage, and assets are ready
  useEffect(() => {
    if (bootReady) {
      backdropCacheRef.current.canvases.clear();
      notifyGameReady();
    }
  }, [bootReady]);

  // Sync balanced gameplay_started / gameplay_stopped and Menu Banners
  useEffect(() => {
    if (!bootReady) return;

    if (gameState.status === 'PLAYING') {
      hideMenuBanner();
      if (isGameMenuOpen || platformLifecycle.paused || platformLifecycle.hidden) {
        notifyGameplayStopped();
      } else {
        notifyGameplayStarted();
      }
    } else {
      notifyGameplayStopped();
      if (
        (gameState.status === 'START' || gameState.status === 'GAME_OVER') &&
        !isWatchingRewardAd &&
        stageSize.h >= 480
      ) {
        showMenuBanner(
          gameState.status === 'START' ? 'main_menu' : 'game_over',
        );
      } else {
        hideMenuBanner();
      }
    }
  }, [
    bootReady,
    gameState.status,
    isGameMenuOpen,
    isWatchingRewardAd,
    platformLifecycle.paused,
    platformLifecycle.hidden,
    stageSize.h,
  ]);

  // Game Over finalizing: audio, best score, cloud save, leaderboard, petals, Arcade bonuses
  const handledGameOverRef = useRef(false);
  const arcadeBonusAppliedRef = useRef(false);
  const petalsAwardedThisRunRef = useRef(0);
  useEffect(() => {
    if (gameState.status !== 'GAME_OVER') {
      handledGameOverRef.current = false;
      return;
    }
    if (handledGameOverRef.current) return;
    handledGameOverRef.current = true;

    const mode = selectedModeRef.current;
    const stats = statsRef.current;
    let finalScore = gameState.score;
    const earnedBadges: string[] = [];

    if (mode === 'arcade' && !arcadeBonusAppliedRef.current) {
      arcadeBonusAppliedRef.current = true;
      if (stats.bombsHitInArcade === 0 && stats.fruitsSliced > 0) {
        finalScore += 15;
        earnedBadges.push('No Bombs Hit +15');
      }
      if (stats.maxCombo >= 4) {
        finalScore += 10;
        earnedBadges.push('Combo Master +10');
      }
      if (stats.perfectSlices >= 3) {
        finalScore += 10;
        earnedBadges.push('Precision Artist +10');
      }
      if (finalScore !== gameState.score) {
        liveScoreRef.current = finalScore;
        setGameState((prev) =>
          prev.status === 'GAME_OVER' ? {...prev, score: finalScore} : prev,
        );
      }
      setArcadeBonuses(earnedBadges);
    } else if (mode !== 'arcade') {
      setArcadeBonuses([]);
    }

    if (failReasonRef.current === 'time' || mode === 'zen') {
      gameAudio.playLevelUpStinger();
    } else {
      gameAudio.playDefeatMotif();
    }

    const totalRunPetals = Math.max(
      stats.fruitsSliced > 0 ? 3 : 0,
      Math.floor(finalScore / 12) + stats.perfectSlices * 2 + stats.goldenSliced * 4,
    );
    const basePetals = Math.max(
      0,
      totalRunPetals - petalsAwardedThisRunRef.current,
    );
    petalsAwardedThisRunRef.current += basePetals;
    setRunPetalsEarned(basePetals);
    setRunPetalsDoubled(false);
    didWatchRewardedOnSummaryRef.current = false;

    const prevSave = saveDataRef.current;
    const prevBest =
      mode === 'classic'
        ? prevSave.classicBest
        : mode === 'arcade'
          ? prevSave.arcadeBest
          : prevSave.zenBest;
    const newRecord = finalScore > prevBest;
    setIsNewBest(newRecord);

    // Advance score_run missions & replenish completed missions after saving
    const missionStep = applyMissionEvent(prevSave.missions, {
      runScore: finalScore,
    });
    let bonusMissionPetals = 0;
    for (const done of missionStep.newlyCompleted) {
      bonusMissionPetals += done.rewardPetals;
    }
    const refreshedMissions = replenishCompletedMissions(missionStep.missions);

    commitSaveData((prev) => ({
      ...prev,
      classicBest:
        mode === 'classic' ? Math.max(prev.classicBest, finalScore) : prev.classicBest,
      arcadeBest:
        mode === 'arcade' ? Math.max(prev.arcadeBest, finalScore) : prev.arcadeBest,
      zenBest: mode === 'zen' ? Math.max(prev.zenBest, finalScore) : prev.zenBest,
      petals: prev.petals + basePetals + bonusMissionPetals,
      missions: refreshedMissions,
    }));

    if (finalScore > 0) {
      const boardId =
        mode === 'classic'
          ? 'classic_best'
          : mode === 'arcade'
            ? 'arcade_best'
            : 'zen_best';
      void submitLeaderboardScore(boardId, finalScore);
    }

    trackAnalyticsEvent('run_ended', {
      mode,
      fail_reason: failReasonRef.current ?? 'unknown',
      score: finalScore,
      duration_sec: Math.round(stats.elapsedSec),
      fruits_sliced: stats.fruitsSliced,
      max_combo: stats.maxCombo,
      revives_used: revivesUsedRef.current,
    });

    setRunSummary({...stats});
  }, [gameState.status, gameState.score, commitSaveData]);

  const inputRef = useInput(canvasRef, true, {
    width: stageSize.w,
    height: stageSize.h,
  });

  // --- SIMULATION & OBJECT POOL REFS ---
  const nextIdRef = useRef(1);
  const itemsRef = useRef<AirborneItem[]>([]);
  const halvesRef = useRef<SlicedHalf[]>([]);
  const halfFreePoolRef = useRef<SlicedHalf[]>([]);
  const particlesRef = useRef<JuiceParticle[]>([]);
  const particleFreePoolRef = useRef<JuiceParticle[]>([]);
  const splashesRef = useRef<JuiceSplash[]>([]);
  const splashFreePoolRef = useRef<JuiceSplash[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const popupFreePoolRef = useRef<FloatingPopup[]>([]);
  const trailsByPointerRef = useRef<Map<number | 'kb', BladePoint[]>>(new Map());
  const activePointersRef = useRef<Map<number, ActivePointerDrag>>(new Map());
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
  const powerTimerRef = useRef(6.5);
  const lotusTimerRef = useRef(30);
  const lotusCooldownTimerRef = useRef(0);
  const waveCountRef = useRef(0);
  const lifeMilestoneBandRef = useRef(0);
  const frenzyAlternateSideRef = useRef<'left' | 'right'>('left');
  const pendingWaveSpawnsRef = useRef<
    Array<{
      delay: number;
      opts: {
        isBomb?: boolean;
        kind?: FruitKind;
        powerKind?: PowerFruitKind;
        fromSide?: 'left' | 'right';
        laneFraction?: number;
        noLifeLoss?: boolean;
      };
    }>
  >([]);
  const feverStreakRef = useRef(0);
  const firstSliceSentRef = useRef(false);
  const runNumberRef = useRef(0);
  const breezeBoostRef = useRef(0);
  const goldenGlowRef = useRef(0);
  const cameraShakeRef = useRef(0);
  const cameraImpulseRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const worldTimeRef = useRef(0);
  const modeClockRef = useRef(0);
  const modeClockWholeSecRef = useRef(0);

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
    bombsHitInArcade: 0,
    elapsedSec: 0,
  });

  const livesRef = useRef<number>(getConfig('startingLives'));
  const liveScoreRef = useRef<number>(0);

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
        pt = active[0];
        active[0] = active[active.length - 1];
        active[active.length - 1] = pt;
      } else {
        const recycled = particleFreePoolRef.current.pop();
        pt = recycled ?? {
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

  const spawnSplash = useCallback(
    (x: number, y: number, radius: number, color: string) => {
      if (isLowQualityMode()) return;
      const active = splashesRef.current;
      const cap = isMobileRef.current ? 14 : 24;
      let sp: JuiceSplash;
      if (active.length >= cap) {
        sp = active[0];
        active[0] = active[active.length - 1];
        active[active.length - 1] = sp;
      } else {
        const recycled = splashFreePoolRef.current.pop();
        sp = recycled ?? {
          x: 0,
          y: 0,
          radius: 20,
          color: '#fff',
          alpha: 0.25,
          life: 0,
          maxLife: 3.5,
          rot: 0,
          lobes: [0, 2, 4],
        };
        active.push(sp);
      }
      sp.x = x;
      sp.y = y;
      sp.radius = radius;
      sp.color = color;
      sp.alpha = 0.28;
      sp.life = 0;
      sp.maxLife = 3.4;
      sp.rot = Math.random() * Math.PI * 2;
      sp.lobes = [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ];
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
      const pop = popupFreePoolRef.current.pop() ?? {
        x: 0,
        y: 0,
        vy: 0,
        text: '',
        color: '#000',
        life: 0,
        maxLife: 1,
        scale: 1,
      };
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
      const sw = shockwaveFreePoolRef.current.pop() ?? {
        x: 0,
        y: 0,
        radius: 0,
        maxRadius: 100,
        color: '#fff',
        alpha: 1,
        lineWidth: 3,
      };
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
      powerKind: PowerFruitKind | undefined,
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
      const half = halfFreePoolRef.current.pop() ?? {
        kind,
        powerKind,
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
      half.kind = kind;
      half.powerKind = powerKind;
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
      halvesRef.current.push(half);
    },
    [],
  );

  const showToastBanner = useCallback(
    (title: string, subtitle: string, accentHex: string) => {
      setMilestoneToast({
        id: milestoneToastIdRef.current++,
        title,
        subtitle,
        accentHex,
      });
    },
    [],
  );

  useEffect(() => {
    if (!milestoneToast) return;
    const timeoutId = window.setTimeout(() => {
      setMilestoneToast(null);
    }, 2800);
    return () => window.clearTimeout(timeoutId);
  }, [milestoneToast]);

  // Dynamically measure full container so canvas fills 100% width & height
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
      setSafeArea(getPlatformSafeArea());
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

  // Multi-touch pointer/drag listener for crisp slicing across all speeds & fingers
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
      !isSettingsOpenRef.current &&
      !isBladeDojoOpenRef.current &&
      !isMissionsOpenRef.current &&
      !isLeaderboardOpenRef.current &&
      !platformLifecycleRef.current.paused &&
      !platformLifecycleRef.current.hidden;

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
      activePointersRef.current.set(e.pointerId, {
        lastX: pt.x,
        lastY: pt.y,
        curX: pt.x,
        curY: pt.y,
      });
      trailsByPointerRef.current.set(e.pointerId, [{x: pt.x, y: pt.y, age: 0}]);
      prevPointerRef.current = {x: pt.x, y: pt.y, down: true};
    };

    const handlePointerMove = (e: PointerEvent) => {
      const tracker = activePointersRef.current.get(e.pointerId);
      if (!tracker) return;
      if (!isInteractivePlay()) return;

      const pt = toCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;

      tracker.curX = pt.x;
      tracker.curY = pt.y;
      prevPointerRef.current = {x: pt.x, y: pt.y, down: true};

      const dist = Math.hypot(pt.x - tracker.lastX, pt.y - tracker.lastY);
      if (dist >= 1.2) {
        pendingSegmentsRef.current.push({
          ax: tracker.lastX,
          ay: tracker.lastY,
          bx: pt.x,
          by: pt.y,
        });
        if (dist > 28) {
          gameAudio.playBladeWhoosh();
        }
        const trail = trailsByPointerRef.current.get(e.pointerId) ?? [];
        trail.push({x: pt.x, y: pt.y, age: 0});
        if (trail.length > 20) {
          trail.shift();
        }
        trailsByPointerRef.current.set(e.pointerId, trail);
        tracker.lastX = pt.x;
        tracker.lastY = pt.y;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const tracker = activePointersRef.current.get(e.pointerId);
      if (!tracker) return;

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
        const dist = Math.hypot(pt.x - tracker.lastX, pt.y - tracker.lastY);
        if (dist >= 1.2) {
          pendingSegmentsRef.current.push({
            ax: tracker.lastX,
            ay: tracker.lastY,
            bx: pt.x,
            by: pt.y,
          });
          const trail = trailsByPointerRef.current.get(e.pointerId) ?? [];
          trail.push({x: pt.x, y: pt.y, age: 0});
          trailsByPointerRef.current.set(e.pointerId, trail);
        }
      }

      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size === 0) {
        prevPointerRef.current.down = false;
        dragEndedRef.current = true;
      }
    };

    const handleBlur = () => {
      activePointersRef.current.clear();
      prevPointerRef.current.down = false;
      dragEndedRef.current = true;
    };

    const markActivated = () => {
      hasUserActivatedRef.current = true;
    };

    window.addEventListener('pointerdown', markActivated, {capture: true, passive: true});
    window.addEventListener('keydown', markActivated, {capture: true, passive: true});
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('pointerdown', markActivated, {capture: true});
      window.removeEventListener('keydown', markActivated, {capture: true});
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Seed drifting watercolor petals across initial viewport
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
      const ua = (
        navigator as Navigator & {userActivation?: {hasBeenActive?: boolean}}
      ).userActivation;
      const canVibrate = ua
        ? Boolean(ua.hasBeenActive)
        : hasUserActivatedRef.current;
      if (!canVibrate) return;
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore vibration API restrictions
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
    while (splashesRef.current.length > 0) {
      recycleAt(
        splashesRef.current,
        splashFreePoolRef.current,
        splashesRef.current.length - 1,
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
    trailsByPointerRef.current.clear();
    activePointersRef.current.clear();
    pendingSegmentsRef.current = [];
    dragEndedRef.current = false;
    usedDomDragRef.current = false;
    windStreaksRef.current = [];
    missedMarkersRef.current = [];

    waveTimerRef.current = 0.55;
    goldenTimerRef.current = 11 + Math.random() * 7;
    powerTimerRef.current = selectedModeRef.current === 'zen' ? 9.5 : 6.5;
    lotusTimerRef.current = 30;
    lotusCooldownTimerRef.current = 0;
    waveCountRef.current = 0;
    lifeMilestoneBandRef.current = 0;
    frenzyAlternateSideRef.current = 'left';
    pendingWaveSpawnsRef.current = [];
    feverStreakRef.current = 0;
    firstSliceSentRef.current = false;
    arcadeBonusAppliedRef.current = false;
    petalsAwardedThisRunRef.current = 0;
    breezeBoostRef.current = 0;
    goldenGlowRef.current = 0;
    cameraShakeRef.current = 0;
    cameraImpulseRef.current = {x: 0, y: 0};

    frostTimerRef.current = 0;
    frenzyTimerRef.current = 0;
    frenzyCooldownTimerRef.current = 0;
    doubleTimerRef.current = 0;
    frenzyWaveTimerRef.current = 0;
    setPowerBadges({frost: 0, frenzy: 0, frenzyCooldown: 0, double: 0});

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
      bombsHitInArcade: 0,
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
    setArcadeBonuses([]);
  }, []);

  const startRun = useCallback(
    (modeOverride?: GameMode) => {
      const activeMode = modeOverride ?? selectedModeRef.current;
      const startingLives = getConfig('startingLives');
      const startSeconds =
        activeMode === 'arcade'
          ? ARCADE_DURATION_SEC
          : activeMode === 'zen'
            ? ZEN_DURATION_SEC
            : undefined;

      resetSimulationRefs(startingLives);
      liveScoreRef.current = 0;
      modeClockRef.current = startSeconds ?? 0;
      modeClockWholeSecRef.current = startSeconds ?? 0;

      sceneTransitionRef.current = {
        currentTier: 0,
        prevTier: 0,
        blend: 1,
        lastMilestoneBand: 0,
      };
      setActiveThemeTier(0);
      setMilestoneToast(null);

      const morning = SCENE_THEMES[0];
      petalsRef.current.forEach((p, idx) => {
        p.color = morning.moteColors[idx % morning.moteColors.length];
      });

      failReasonRef.current = null;
      setFailReason(null);
      revivesUsedRef.current = 0;
      setRevivesUsed(0);
      overtimesUsedRef.current = 0;
      setOvertimesUsed(0);
      setIsWatchingRewardAd(false);
      didWatchRewardedOnSummaryRef.current = false;

      runNumberRef.current += 1;
      const activeBladeId = trialBladeIdRef.current ?? selectedBladeRef.current;
      trackAnalyticsEvent('run_started', {
        mode: activeMode,
        blade_id: activeBladeId,
        run_number: runNumberRef.current,
        is_trial: Boolean(trialBladeIdRef.current),
      });

      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsSettingsOpen(false);
      setIsBladeDojoOpen(false);
      setIsMissionsOpen(false);
      setIsLeaderboardOpen(false);

      setGameState({
        status: 'PLAYING',
        level: 1,
        score: 0,
        lives: activeMode === 'classic' ? startingLives : undefined,
        timer: startSeconds,
      });
    },
    [resetSimulationRefs],
  );

  const initGame = useCallback(() => {
    gameAudio.resume();
    gameAudio.playConfirmSelect();
    startRun();
  }, [startRun]);

  const handleRestartWithInterstitial = useCallback(async () => {
    gameAudio.resume();
    gameAudio.playConfirmSelect();

    if (
      gameStateRef.current.status === 'GAME_OVER' &&
      !didWatchRewardedOnSummaryRef.current
    ) {
      await showInterstitialAd('restart', {
        onAudioPause: () => {
          setIsAdAudioPaused(true);
          gameAudio.setPlatformMuted(true);
        },
        onAudioResume: () => {
          setIsAdAudioPaused(false);
          const st = platformLifecycleRef.current;
          gameAudio.setPlatformMuted(!st.audioEnabled || st.hidden);
        },
      });
    }

    if (trialBladeIdRef.current) {
      trialBladeIdRef.current = null;
      setTrialBladeId(null);
    }

    startRun();
  }, [startRun]);

  const quitToMenu = useCallback(async () => {
    gameAudio.playCrispClick();

    if (
      gameStateRef.current.status === 'GAME_OVER' &&
      !didWatchRewardedOnSummaryRef.current
    ) {
      await showInterstitialAd('menu_return', {
        onAudioPause: () => {
          setIsAdAudioPaused(true);
          gameAudio.setPlatformMuted(true);
        },
        onAudioResume: () => {
          setIsAdAudioPaused(false);
          const st = platformLifecycleRef.current;
          gameAudio.setPlatformMuted(!st.audioEnabled || st.hidden);
        },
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
    overtimesUsedRef.current = 0;
    setOvertimesUsed(0);
    if (trialBladeIdRef.current) {
      trialBladeIdRef.current = null;
      setTrialBladeId(null);
    }
    setIsWatchingRewardAd(false);

    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setIsSettingsOpen(false);
    setIsBladeDojoOpen(false);
    setIsMissionsOpen(false);
    setIsLeaderboardOpen(false);

    setGameState((prev) => ({
      ...prev,
      status: 'START',
      score: 0,
      level: 1,
      lives: getConfig('startingLives'),
      timer: undefined,
    }));
  }, [resetSimulationRefs]);

  const reviveFromFailure = useCallback(() => {
    const {w: vw, h: vh} = viewportRef.current;
    const reason = failReasonRef.current;
    const startingLives = getConfig('startingLives');

    let restoredLives: number;
    let graceLabel: string;
    let subText: string;

    if (reason === 'lives') {
      restoredLives = startingLives;
      bombGraceTimerRef.current = LIVES_REVIVE_GRACE_SEC;
      missedGraceTimerRef.current = LIVES_REVIVE_GRACE_SEC;
      graceLabel = '2.0s Grace Shield';
      subText = `${restoredLives} Lives • 2.0s Shield`;
    } else {
      restoredLives = Math.max(1, livesRef.current);
      bombGraceTimerRef.current = BOMB_REVIVE_GRACE_SEC;
      missedGraceTimerRef.current = 0;
      graceLabel = 'Bomb-Free Grace';
      subText = `${BOMB_REVIVE_GRACE_SEC.toFixed(1)}s Bomb-Free Grace`;
    }

    livesRef.current = restoredLives;
    frenzyTimerRef.current = 0;
    frenzyCooldownTimerRef.current = 0;
    frenzyWaveTimerRef.current = 0;
    lotusCooldownTimerRef.current = 0;
    pendingWaveSpawnsRef.current = [];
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
    trailsByPointerRef.current.clear();
    activePointersRef.current.clear();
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

    gameAudio.playPowerupChime();
    triggerHaptic([25, 30, 40]);

    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
      lives: restoredLives,
    }));
  }, [spawnPopup, spawnShockwave, triggerHaptic]);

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

  useEffect(() => {
    return registerFallbackRewardedAd(runLocalRewardedAd);
  }, [runLocalRewardedAd]);

  const runRewardedPlacement = useCallback(
    async (placementId: RewardOfferKind) => {
      setActiveAdRewardKind(placementId);
      gameAudio.resume();
      gameAudio.playConfirmSelect();

      const result = await showRewardedAd({
        placementId,
        onFallbackStart: runLocalRewardedAd,
        onAudioPause: () => {
          setIsAdAudioPaused(true);
          gameAudio.setPlatformMuted(true);
        },
        onAudioResume: () => {
          setIsAdAudioPaused(false);
          const st = platformLifecycleRef.current;
          gameAudio.setPlatformMuted(!st.audioEnabled || st.hidden);
        },
      });

      setIsAdAudioPaused(false);
      const st = platformLifecycleRef.current;
      gameAudio.setPlatformMuted(!st.audioEnabled || st.hidden);

      if (result.rewarded) {
        trackAnalyticsEvent('rewarded_offer_accepted', {
          placement_id: placementId,
          mode: selectedModeRef.current,
          score: liveScoreRef.current,
        });
      }
      return result.rewarded;
    },
    [runLocalRewardedAd],
  );

  const addOvertimeFromTimeout = useCallback(() => {
    const {w: vw, h: vh} = viewportRef.current;
    modeClockRef.current = OVERTIME_BONUS_SEC;
    modeClockWholeSecRef.current = OVERTIME_BONUS_SEC;
    bombGraceTimerRef.current = 3.0;
    overtimesUsedRef.current += 1;
    setOvertimesUsed(overtimesUsedRef.current);
    failReasonRef.current = null;
    setFailReason(null);
    setIsNewBest(false);
    setIsWatchingRewardAd(false);
    didWatchRewardedOnSummaryRef.current = true;
    waveTimerRef.current = 0.25;
    goldenGlowRef.current = 1.0;

    spawnPopup(
      vw / 2,
      vh * 0.42,
      -40,
      `+${OVERTIME_BONUS_SEC}s OVERTIME!`,
      '#B4690E',
      1.6,
      1.25,
      'Bonus Harvest Time',
    );
    spawnShockwave(vw / 2, vh * 0.48, 24, 320, '#F59E0B', 0.85, 6);
    gameAudio.playPowerupChime();
    triggerHaptic([25, 30, 40]);

    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
      timer: OVERTIME_BONUS_SEC,
    }));
  }, [spawnPopup, spawnShockwave, triggerHaptic]);

  const handleWatchAdToRegain = useCallback(async () => {
    if (selectedModeRef.current !== 'classic') return;
    const reason = failReasonRef.current;
    if (reason !== 'bomb' && reason !== 'lives') return;
    if (revivesUsedRef.current >= MAX_REVIVES_PER_RUN) return;

    const rewarded = await runRewardedPlacement('second_wind');
    if (rewarded) {
      reviveFromFailure();
    }
  }, [reviveFromFailure, runRewardedPlacement]);

  const handleWatchAdOvertime = useCallback(async () => {
    if (
      selectedModeRef.current !== 'arcade' &&
      selectedModeRef.current !== 'zen'
    ) {
      return;
    }
    if (failReasonRef.current !== 'time') return;
    if (overtimesUsedRef.current >= MAX_OVERTIMES_PER_RUN) return;

    const rewarded = await runRewardedPlacement('overtime_20s');
    if (rewarded) {
      addOvertimeFromTimeout();
    }
  }, [addOvertimeFromTimeout, runRewardedPlacement]);

  const handleWatchAdDoublePetals = useCallback(async () => {
    if (runPetalsDoubled || runPetalsEarned <= 0) return;

    const rewarded = await runRewardedPlacement('double_petals');
    if (rewarded) {
      didWatchRewardedOnSummaryRef.current = true;
      setRunPetalsDoubled(true);
      commitSaveData((prev) => ({
        ...prev,
        petals: prev.petals + runPetalsEarned,
      }));
      gameAudio.playPowerupChime();
    }
  }, [runPetalsDoubled, runPetalsEarned, runRewardedPlacement, commitSaveData]);

  const handleWatchAdBladeTrial = useCallback(
    async (bladeId: BladeId) => {
      if (trialBladeIdRef.current) return;
      const rewarded = await runRewardedPlacement('blade_trial');
      if (rewarded) {
        trialBladeIdRef.current = bladeId;
        setTrialBladeId(bladeId);
        gameAudio.playPowerupChime();
        showToastBanner(
          `${getBladeById(bladeId).name} Trial Active`,
          'Equipped for next run',
          getBladeById(bladeId).previewHex,
        );
      }
    },
    [runRewardedPlacement, showToastBanner],
  );

  const claimDailyGiftInternal = useCallback(
    (doubled: boolean) => {
      const todayKey = getTodayUtcKey();
      const prev = saveDataRef.current;
      if (prev.lastDailyClaimDay === todayKey) return;

      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const nextStreak =
        prev.lastDailyClaimDay === yesterday
          ? Math.min(7, (prev.dailyStreak ?? 0) + 1)
          : 1;
      const baseGift = DAILY_GIFT_PETALS + (nextStreak - 1) * 5;
      const grant = doubled ? baseGift * 2 : baseGift;

      commitSaveData((s) => ({
        ...s,
        petals: s.petals + grant,
        lastDailyClaimDay: todayKey,
        dailyStreak: nextStreak,
      }));
      gameAudio.playPowerupChime();
      trackAnalyticsEvent('daily_reward_claimed', {
        day_streak: nextStreak,
        petals: grant,
        doubled,
      });
    },
    [commitSaveData],
  );

  const handleWatchAdDailyDouble = useCallback(async () => {
    if (saveDataRef.current.lastDailyClaimDay === getTodayUtcKey()) return;
    const rewarded = await runRewardedPlacement('daily_double');
    if (rewarded) {
      claimDailyGiftInternal(true);
    }
  }, [claimDailyGiftInternal, runRewardedPlacement]);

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

  // --- SPAWNERS ---
  const spawnSingleFruitItem = useCallback(
    (
      opts: {
        isBomb?: boolean;
        kind?: FruitKind;
        powerKind?: PowerFruitKind;
        fromSide?: 'left' | 'right';
        laneFraction?: number;
        noLifeLoss?: boolean;
      } = {},
    ) => {
      const {w: vw, h: vh} = viewportRef.current;
      const entityScale = getResponsiveEntityScale(vw, vh);

      const isBomb = Boolean(opts.isBomb);
      const kind: FruitKind =
        opts.kind ??
        REGULAR_FRUITS[Math.floor(Math.random() * REGULAR_FRUITS.length)];
      const powerKind = opts.powerKind;

      const size = powerKind
        ? {w: 112 * entityScale, h: 112 * entityScale}
        : getEntityDrawSize(isBomb ? 'bomb' : kind, entityScale);

      const {x, y, vx, vy} = computeFruitSpawnKinematics({
        vw,
        vh,
        entityW: size.w,
        entityH: size.h,
        baseGravity: getConfig('gravity'),
        fromSide: opts.fromSide,
        laneFraction: opts.laneFraction,
      });

      const spec = FRUIT_SPECS[kind];
      const touchFloor = vw < 640 ? 44 : 38;
      const hitRadius = isBomb
        ? Math.max(30, Math.max(size.w, size.h) * 0.31)
        : powerKind
          ? Math.max(44, size.w * 0.46)
          : Math.max(
              touchFloor,
              Math.max(size.w, size.h) * (spec.hitRadiusScale + 0.06),
            );

      itemsRef.current.push({
        id: nextIdRef.current++,
        isBomb,
        kind,
        powerKind,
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
        noLifeLoss: opts.noLifeLoss,
      });

      if (isBomb) {
        gameAudio.playBombFuse();
      }
    },
    [],
  );

  const spawnWave = useCallback(
    (waveType: 'normal' | 'golden' | 'power' | 'lotus') => {
      const mode = selectedModeRef.current;
      const score = gameStateRef.current.score;

      if (waveType === 'golden') {
        spawnSingleFruitItem({
          kind: 'golden',
          fromSide: Math.random() < 0.5 ? 'left' : 'right',
        });
        goldenGlowRef.current = 1.0;
        gameAudio.playPowerupChime();
        return;
      }

      if (waveType === 'lotus') {
        const {w: vw, h: vh} = viewportRef.current;
        const entityScale = getResponsiveEntityScale(vw, vh);
        const size = 128 * entityScale;
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? vw * 0.14 : vw * 0.86;
        const startY = vh * 0.58;
        pendingWaveSpawnsRef.current = [];
        for (const activeItem of itemsRef.current) {
          if (!activeItem.isBomb) {
            activeItem.noLifeLoss = true;
          }
        }
        itemsRef.current.push({
          id: nextIdRef.current++,
          isBomb: false,
          kind: 'golden',
          powerKind: 'lotus',
          x: startX,
          y: startY,
          vx: (fromLeft ? 1 : -1) * Math.min(220, vw * 0.24),
          vy: -220,
          rot: 0,
          vRot: 1.8,
          w: size,
          h: size,
          hitRadius: size * 0.52,
          peakReached: false,
          sliced: false,
          spawnTime: worldTimeRef.current,
          lotusHits: 0,
          lotusTimer: LOTUS_DURATION_SEC,
          lotusCooldown: 0,
        });
        goldenGlowRef.current = 1.1;
        gameAudio.playPowerupChime();
        spawnPopup(
          vw / 2,
          vh * 0.28,
          -30,
          'RADIANT LOTUS!',
          '#BE123C',
          1.4,
          1.2,
          'Slice Fast for Bonus Petals!',
        );
        return;
      }

      if (waveType === 'power') {
        const pk = POWER_KINDS[Math.floor(Math.random() * POWER_KINDS.length)];
        spawnSingleFruitItem({
          kind: 'apple',
          powerKind: pk,
          fromSide: Math.random() < 0.5 ? 'left' : 'right',
        });
        return;
      }

      const elapsedSec = statsRef.current.elapsedSec;
      const {w: vw, h: vh} = viewportRef.current;
      waveCountRef.current += 1;
      const isGustWave =
        waveCountRef.current >= GARDEN_GUST_WAVE_EVERY &&
        waveCountRef.current % GARDEN_GUST_WAVE_EVERY === 0;
      const difficultyTier = Math.min(8, Math.floor(score / 60));
      const maxCap = getMaxAirborneCap(
        vw,
        vh,
        mode,
        frostTimerRef.current > 0,
      );
      const activeNormalNow = itemsRef.current.filter(
        (it) => !it.noLifeLoss && it.powerKind !== 'lotus',
      ).length;
      const roomAvailable = Math.max(1, maxCap - activeNormalNow);
      const rawCount = computeWaveFruitCount(mode, elapsedSec, score, isGustWave);
      const baseCount = Math.min(rawCount, roomAvailable);
      const lanes = computeLaneFractions(baseCount);

      if (isGustWave) {
        spawnPopup(
          vw / 2,
          vh * 0.25,
          -28,
          'GARDEN GUST!',
          '#2D4732',
          1.2,
          1.12,
          'Bomb-Free Combo Wave',
        );
      }

      const bombChance =
        mode === 'zen' || isGustWave
          ? 0
          : mode === 'arcade'
            ? 0.12
            : Math.min(0.32, getConfig('bombChanceBase') + difficultyTier * 0.02);

      const hasLotusActive = itemsRef.current.some((it) => it.powerKind === 'lotus');
      const allowSideThrow = !isGustWave && canSpawnSideFruit(mode, elapsedSec, score);
      const maxBombsInWave =
        vw < 640 && score < 120 ? 1 : mode === 'arcade' ? 1 : 2;
      let bombsInWave = 0;

      for (let i = 0; i < baseCount; i++) {
        const canSpawnBomb =
          mode !== 'zen' &&
          !isGustWave &&
          !hasLotusActive &&
          frenzyTimerRef.current <= 0 &&
          frenzyCooldownTimerRef.current <= 0 &&
          bombGraceTimerRef.current <= 0 &&
          bombsInWave < maxBombsInWave &&
          (mode === 'arcade'
            ? elapsedSec >= 6
            : elapsedSec >= 12 && score >= 18) &&
          Math.random() < bombChance;

        if (canSpawnBomb) bombsInWave++;

        const lateral = allowSideThrow && Math.random() < 0.11;
        const launchOpts = {
          isBomb: canSpawnBomb,
          laneFraction: lanes[i],
          fromSide: lateral
            ? ((Math.random() < 0.5 ? 'left' : 'right') as 'left' | 'right')
            : undefined,
        };
        if (i === 0) {
          spawnSingleFruitItem(launchOpts);
        } else {
          pendingWaveSpawnsRef.current.push({
            delay: i * (isGustWave ? 0.12 : 0.14),
            opts: launchOpts,
          });
        }
      }
    },
    [spawnPopup, spawnSingleFruitItem],
  );

  const recordMissionProgress = useCallback(
    (event: {
      slicesDelta?: number;
      perfectsDelta?: number;
      specialDelta?: number;
      comboCount?: number;
    }) => {
      const prev = saveDataRef.current;
      const res = applyMissionEvent(prev.missions, event);
      let bonusPetals = 0;
      for (const done of res.newlyCompleted) {
        bonusPetals += done.rewardPetals;
        showToastBanner(
          `Mission Complete: ${done.title}`,
          `+${done.rewardPetals} Petals`,
          '#4B7F52',
        );
      }
      if (
        bonusPetals > 0 ||
        JSON.stringify(res.missions) !== JSON.stringify(prev.missions)
      ) {
        commitSaveData((s) => ({
          ...s,
          petals: s.petals + bonusPetals,
          missions: res.missions,
        }));
      }
    },
    [commitSaveData, showToastBanner],
  );

  const finalizeComboIfReady = useCallback(() => {
    const {w: vw, h: vh} = viewportRef.current;
    const c = comboRef.current;
    const minCombo = getConfig('comboMinCount');
    if (c.count >= minCombo) {
      const mult = doubleTimerRef.current > 0 ? 2 : 1;
      const bonus = c.count * 2 * mult;
      statsRef.current.maxCombo = Math.max(statsRef.current.maxCombo, c.count);

      liveScoreRef.current += bonus;
      setGameState((prev) => {
        if (prev.status !== 'PLAYING') return prev;
        const nextScore = prev.score + bonus;
        liveScoreRef.current = nextScore;
        const step = Math.max(10, getConfig('levelStepScore'));
        return {...prev, score: nextScore, level: 1 + Math.floor(nextScore / step)};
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
        `+${bonus}${mult > 1 ? ' (2X!)' : ' BREEZE BONUS'}`,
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

      gameAudio.playComboChime(c.count);
      triggerHaptic([20, 30, 35]);
      recordMissionProgress({comboCount: c.count});
      if (c.count >= 5) {
        tryUnlockAchievement('combo_5');
      }
    }
    c.count = 0;
    c.timer = 0;
    if (lastDisplayedComboRef.current !== 0) {
      lastDisplayedComboRef.current = 0;
      setActiveComboDisplay(0);
    }
  }, [
    isLowQualityMode,
    recordMissionProgress,
    spawnPopup,
    triggerHaptic,
    tryUnlockAchievement,
  ]);

  const completeLotusBurst = useCallback(
    (item: AirborneItem) => {
      const {w: vw, h: vh} = viewportRef.current;
      const hits = item.lotusHits ?? 0;
      const mult = doubleTimerRef.current > 0 ? 2 : 1;
      const burstPts = (20 + hits * 2) * mult;
      const bonusPetals = 4 + Math.floor(hits / 2);

      liveScoreRef.current += burstPts;
      setGameState((prev) => {
        if (prev.status !== 'PLAYING') return prev;
        const nextScore = prev.score + burstPts;
        liveScoreRef.current = nextScore;
        const step = Math.max(10, getConfig('levelStepScore'));
        return {...prev, score: nextScore, level: 1 + Math.floor(nextScore / step)};
      });

      commitSaveData((prev) => ({
        ...prev,
        petals: prev.petals + bonusPetals,
      }));

      spawnShockwave(item.x, item.y, 16, 280, '#E11D48', 0.92, 8);
      spawnShockwave(item.x, item.y, 10, 210, '#F59E0B', 0.9, 6);
      const spec = POWER_FRUIT_SPECS.lotus;
      const burstCount = isLowQualityMode() ? 16 : 28;
      for (let p = 0; p < burstCount; p++) {
        const ang = (p / burstCount) * Math.PI * 2;
        const spd = 160 + Math.random() * 340;
        spawnParticle(
          item.x,
          item.y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 50,
          5 + Math.random() * 5,
          spec.juiceColors[p % spec.juiceColors.length],
          0.95,
          0.7 + Math.random() * 0.3,
          160,
          p % 2 === 0,
          p % 2 === 0 ? 'starburst' : 'petal',
        );
      }
      spawnPopup(
        clamp(item.x, vw * 0.22, vw * 0.78),
        clamp(item.y - 24, vh * 0.2, vh * 0.72),
        -60,
        `LOTUS BURST +${burstPts}`,
        '#BE123C',
        1.45,
        1.25,
        `${hits} Cuts • +${bonusPetals} 🌸`,
      );
      goldenGlowRef.current = 1.1;
      lotusCooldownTimerRef.current = LOTUS_COOLDOWN_SEC;
      powerTimerRef.current = Math.max(powerTimerRef.current, 5.0);
      waveTimerRef.current = Math.max(waveTimerRef.current, 0.5);
      pendingWaveSpawnsRef.current = [];
      for (const activeItem of itemsRef.current) {
        if (!activeItem.isBomb) {
          activeItem.noLifeLoss = true;
        }
      }
      bombGraceTimerRef.current = Math.max(bombGraceTimerRef.current, 1.8);
      missedGraceTimerRef.current = Math.max(missedGraceTimerRef.current, 1.6);
      gameAudio.playPowerupChime();
      triggerHaptic([35, 30, 50]);
      trackAnalyticsEvent('lotus_burst_completed', {
        mode: selectedModeRef.current,
        hits,
        bonus_points: burstPts,
        bonus_petals: bonusPetals,
      });
    },
    [
      commitSaveData,
      isLowQualityMode,
      spawnParticle,
      spawnPopup,
      spawnShockwave,
      triggerHaptic,
    ],
  );

  const startFrenzyStorm = useCallback((durationSec: number) => {
    frenzyCooldownTimerRef.current = 0;
    frenzyTimerRef.current = Math.max(frenzyTimerRef.current, durationSec);
    frenzyWaveTimerRef.current = 0.05;
    pendingWaveSpawnsRef.current = [];
    bombGraceTimerRef.current = Math.max(
      bombGraceTimerRef.current,
      durationSec + FRENZY_COOLDOWN_SEC,
    );
    // Shield existing airborne non-bomb fruits so player isn't penalized while slicing the storm
    for (const activeItem of itemsRef.current) {
      if (!activeItem.isBomb) {
        activeItem.noLifeLoss = true;
      }
    }
  }, []);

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
      const activeBlade = getBladeById(
        trialBladeIdRef.current ?? selectedBladeRef.current,
      );

      for (const item of itemsRef.current) {
        if (item.sliced) continue;
        const hitCenterY =
          !item.isBomb && !item.powerKind && item.kind === 'pineapple'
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

        // --- MULTI-SLICE RADIANT LOTUS ---
        if (item.powerKind === 'lotus') {
          if ((item.lotusCooldown ?? 0) > 0) continue;
          const nextHits = (item.lotusHits ?? 0) + 1;
          item.lotusHits = nextHits;
          item.lotusCooldown = 0.08;
          item.rot += 0.35;

          const mult = doubleTimerRef.current > 0 ? 2 : 1;
          const cutPts = POWER_FRUIT_SPECS.lotus.points * mult;
          statsRef.current.fruitsSliced += 1;
          liveScoreRef.current += cutPts;
          setGameState((prev) => {
            if (prev.status !== 'PLAYING') return prev;
            const nextScore = prev.score + cutPts;
            liveScoreRef.current = nextScore;
            const step = Math.max(10, getConfig('levelStepScore'));
            return {...prev, score: nextScore, level: 1 + Math.floor(nextScore / step)};
          });
          recordMissionProgress({slicesDelta: 1, specialDelta: nextHits === 1 ? 1 : 0});

          spawnShockwave(item.x, item.y, 12, 130, '#F43F5E', 0.72, 4);
          spawnPopup(
            item.x + (Math.random() - 0.5) * 40,
            item.y - 26,
            -48,
            `${nextHits} HIT${nextHits > 1 ? 'S' : ''}! +${cutPts}`,
            '#BE123C',
            0.75,
            1.02 + Math.min(0.25, nextHits * 0.02),
          );
          gameAudio.playComboChime(Math.min(8, nextHits + 1));
          triggerHaptic(18);

          if (nextHits >= LOTUS_MAX_HITS) {
            item.sliced = true;
            completeLotusBurst(item);
          }
          continue;
        }

        item.sliced = true;

        // --- EMBER BOMB HIT ---
        if (item.isBomb) {
          finalizeComboIfReady();
          if (selectedModeRef.current === 'arcade') {
            statsRef.current.bombsHitInArcade += 1;
            cameraShakeRef.current = 18;
            spawnShockwave(item.x, item.y, 16, 260, '#D9443A', 0.85, 8);
            spawnPopup(
              item.x,
              item.y - 20,
              -50,
              '-10 BOMB!',
              '#D9443A',
              1.1,
              1.18,
              'Arcade Blitz Penalty',
            );
            liveScoreRef.current = Math.max(0, liveScoreRef.current - 10);
            setGameState((prev) =>
              prev.status === 'PLAYING'
                ? {...prev, score: Math.max(0, prev.score - 10)}
                : prev,
            );
            gameAudio.playChiptuneExplosion();
            triggerHaptic([60, 30, 80]);
            continue;
          }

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

        // --- POWER FRUIT OR REGULAR/GOLDEN FRUIT SLICED ---
        const isPower = Boolean(item.powerKind);
        const powerSpec = item.powerKind
          ? POWER_FRUIT_SPECS[item.powerKind]
          : null;
        const spec = FRUIT_SPECS[item.kind];
        const isGolden = !isPower && item.kind === 'golden';
        const isPerfect =
          !isPower &&
          closest.dist <= item.hitRadius * getConfig('perfectSliceRatio');

        // Close-call bomb bonus check
        let nearBomb = false;
        for (const other of itemsRef.current) {
          if (other.isBomb && !other.sliced) {
            const dBomb = Math.hypot(other.x - item.x, other.y - item.y);
            if (dBomb <= other.hitRadius * 2.1) {
              nearBomb = true;
              break;
            }
          }
        }

        const mult = doubleTimerRef.current > 0 ? 2 : 1;
        const basePts = powerSpec
          ? powerSpec.points
          : isGolden
            ? getConfig('goldenFruitBonus')
            : spec.points;
        const perfectPts = isPerfect ? getConfig('perfectSliceBonus') : 0;
        const closeCallPts = nearBomb ? 3 : 0;
        const gained = (basePts + perfectPts + closeCallPts) * mult;

        statsRef.current.fruitsSliced += 1;
        if (isPerfect) statsRef.current.perfectSlices += 1;
        if (isGolden) statsRef.current.goldenSliced += 1;

        if (!firstSliceSentRef.current) {
          firstSliceSentRef.current = true;
          trackAnalyticsEvent('first_slice', {
            mode: selectedModeRef.current,
            elapsed_ms: Math.round(statsRef.current.elapsedSec * 1000),
          });
        }

        if (!item.noLifeLoss) {
          feverStreakRef.current += 1;
        }
        if (
          !item.noLifeLoss &&
          frenzyTimerRef.current <= 0 &&
          frenzyCooldownTimerRef.current <= 0 &&
          feverStreakRef.current > 0 &&
          feverStreakRef.current % FEVER_STREAK_TARGET === 0
        ) {
          const {w: vw, h: vh} = viewportRef.current;
          const feverPts = 10 * mult;
          liveScoreRef.current += feverPts;
          setGameState((prev) => {
            if (prev.status !== 'PLAYING') return prev;
            const nextScore = prev.score + feverPts;
            liveScoreRef.current = nextScore;
            const step = Math.max(10, getConfig('levelStepScore'));
            return {...prev, score: nextScore, level: 1 + Math.floor(nextScore / step)};
          });
          startFrenzyStorm(3.6);
          spawnPopup(
            vw / 2,
            vh * 0.3,
            -42,
            `BREEZE FEVER +${feverPts}!`,
            '#E11D48',
            1.3,
            1.16,
            `${feverStreakRef.current} Streak • Bonus Storm!`,
          );
          gameAudio.playComboChime(6);
        }

        tryUnlockAchievement('first_slice');
        if (isGolden) tryUnlockAchievement('golden_hunter');
        if (item.powerKind) {
          trackAnalyticsEvent('power_fruit_sliced', {
            mode: selectedModeRef.current,
            power_kind: item.powerKind,
          });
        }

        liveScoreRef.current += gained;
        setGameState((prev) => {
          if (prev.status !== 'PLAYING') return prev;
          const nextScore = prev.score + gained;
          liveScoreRef.current = nextScore;
          const step = Math.max(10, getConfig('levelStepScore'));
          return {...prev, score: nextScore, level: 1 + Math.floor(nextScore / step)};
        });

        comboRef.current.count += 1;
        comboRef.current.timer = getConfig('comboWindowSec');
        comboRef.current.lastX = item.x;
        comboRef.current.lastY = item.y;
        if (lastDisplayedComboRef.current !== comboRef.current.count) {
          lastDisplayedComboRef.current = comboRef.current.count;
          setActiveComboDisplay(comboRef.current.count);
        }

        // Activate Power Fruit Effect
        if (item.powerKind === 'frost') {
          frostTimerRef.current = FROST_FREEZE_SEC;
          gameAudio.playFrostFreeze();
          spawnShockwave(item.x, item.y, 14, 240, '#38BDF8', 0.9, 6);
          spawnPopup(
            item.x,
            item.y - 26,
            -60,
            'FROST FREEZE!',
            '#0284C7',
            1.3,
            1.18,
            '5s Slow-Mo & Timer Freeze',
          );
          triggerHaptic([20, 30, 35]);
        } else if (item.powerKind === 'frenzy') {
          startFrenzyStorm(FRENZY_BURST_SEC);
          gameAudio.playFrenzyBurst();
          spawnShockwave(item.x, item.y, 14, 250, '#F43F5E', 0.9, 6);
          spawnPopup(
            item.x,
            item.y - 26,
            -60,
            'BLOSSOM FRENZY!',
            '#E11D48',
            1.3,
            1.18,
            'Safe Bonus Fruits + Cool-Time!',
          );
          triggerHaptic([25, 25, 40]);
        } else if (item.powerKind === 'double') {
          doubleTimerRef.current = DOUBLE_SCORE_SEC;
          gameAudio.playDoubleScore();
          spawnShockwave(item.x, item.y, 14, 240, '#F59E0B', 0.9, 6);
          spawnPopup(
            item.x,
            item.y - 26,
            -60,
            '2X SUNBURST!',
            '#B4690E',
            1.3,
            1.18,
            '8s Double Points',
          );
          triggerHaptic([25, 25, 40]);
        }

        // Split halves with true cross-section
        const sepSpeed = 140 + Math.min(180, segLen * 3.5);
        for (const side of [-1, 1] as const) {
          spawnHalf(
            item.kind,
            item.powerKind,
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
            powerSpec ? powerSpec.fleshColor : spec.fleshColor,
          );
        }

        // Watercolor juice splatter decal behind fruits
        const juiceColors = powerSpec ? powerSpec.juiceColors : spec.juiceColors;
        spawnSplash(
          item.x,
          item.y,
          Math.max(item.w, item.h) * (spec.heavy ? 0.56 : 0.44),
          juiceColors[0],
        );

        // Tier + equipped blade particle burst
        const activeTier = sceneTransitionRef.current.currentTier;
        const activeTheme = SCENE_THEMES[activeTier] ?? SCENE_THEMES[0];
        const baseDrops = isGolden || isPower ? 24 : spec.heavy ? 18 : 14;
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
          let color = juiceColors[p % juiceColors.length];
          let rimColor: string | undefined;
          let gravity = isGolden || isPower ? 140 : 480;
          let radius = isGolden || isPower
            ? 3.5 + Math.random() * 5.5
            : 3.5 + Math.random() * 7.5;
          let maxLife = 0.45 + Math.random() * 0.4;
          let isSpark = isGolden || isPower || (isPerfect && p % 3 === 0);

          if (p % 4 === 1) {
            shape =
              activeBlade.id !== 'morning_mist'
                ? activeBlade.particleShape
                : activeTheme.tier === 1
                  ? 'starburst'
                  : activeTheme.tier === 2
                    ? 'shard'
                    : activeTheme.tier === 3
                      ? 'diamond'
                      : 'petal';
            color =
              activeBlade.id !== 'morning_mist'
                ? activeBlade.previewHex
                : color;
            gravity = 120;
            radius = 5 + Math.random() * 4;
            maxLife = 0.65 + Math.random() * 0.35;
          } else if (activeTier === 1) {
            rimColor = '#FDE68A';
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

        if (!isGolden && !isPerfect && !isPower && !lowQual) {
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
        } else if (!isPower && isPerfect) {
          spawnPopup(
            item.x,
            item.y - 24,
            -58,
            `PERFECT +${gained}`,
            '#C05621',
            1.0,
            1.08,
            nearBomb ? 'CLOSE CALL +3!' : spec.label,
          );
          spawnShockwave(item.x, item.y, 10, 115, '#FFF7E0', 0.85, 4);
          gameAudio.playFruitSlice(spec.pitchScale, spec.heavy, true);
          triggerHaptic(22);
        } else if (!isPower) {
          spawnPopup(
            item.x,
            item.y - 18,
            -48,
            `+${gained}`,
            nearBomb ? '#B4690E' : '#2D4732',
            0.85,
            nearBomb ? 1.05 : 0.95,
            nearBomb ? 'CLOSE CALL!' : undefined,
          );
          gameAudio.playFruitSlice(spec.pitchScale, spec.heavy, false);
          triggerHaptic(12);
        }

        recordMissionProgress({
          slicesDelta: 1,
          perfectsDelta: isPerfect ? 1 : 0,
          specialDelta: isGolden || isPower ? 1 : 0,
        });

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
      completeLotusBurst,
      finalizeComboIfReady,
      isLowQualityMode,
      recordMissionProgress,
      spawnHalf,
      spawnParticle,
      spawnPopup,
      spawnShockwave,
      spawnSplash,
      startFrenzyStorm,
      triggerHaptic,
      tryUnlockAchievement,
    ],
  );

  // --- MAIN UPDATE STEP ---
  const update = (deltaTime: number) => {
    const {w: vw, h: vh} = viewportRef.current;
    worldTimeRef.current += deltaTime;

    const activeTier = sceneTransitionRef.current.currentTier;
    const activeTheme = SCENE_THEMES[activeTier] ?? SCENE_THEMES[0];
    const windFactor =
      1 + breezeBoostRef.current * 2.2 + (frenzyTimerRef.current > 0 ? 1.4 : 0);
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

    if (
      gameStateRef.current.status !== 'PLAYING' ||
      isGameMenuOpenRef.current ||
      platformLifecycleRef.current.paused ||
      platformLifecycleRef.current.hidden
    ) {
      return;
    }

    // Score-interval dynamic background tier evolution (every 200 pts)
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
      const cycleNum = 1 + Math.floor(targetBand / SCENE_THEMES.length);
      petalsRef.current.forEach((p, idx) => {
        p.color = nextTheme.moteColors[idx % nextTheme.moteColors.length];
      });
      gameAudio.playPowerupChime();
      setActiveThemeTier(targetTier);
      showToastBanner(
        `${targetBand * SCORE_TIER_INTERVAL} PTS • ${cycleNum > 1 ? `Cycle ${cycleNum}: ` : ''}${nextTheme.name}`,
        cycleNum > 1 ? 'Eternal Breeze Cycle' : 'Seasonal Breeze Shift',
        nextTheme.accentHex,
      );
      if (targetTier >= 1) {
        tryUnlockAchievement('sunset_garden');
      }
    }

    // Earned +1 Life Recovery Milestone every 150 points in Classic (motivates 5+ min runs)
    if (selectedModeRef.current === 'classic') {
      const lifeBand = Math.floor(currentScore / LIFE_RECOVERY_SCORE_INTERVAL);
      if (lifeBand > lifeMilestoneBandRef.current) {
        lifeMilestoneBandRef.current = lifeBand;
        const maxClassicLives = getConfig('startingLives');
        if (livesRef.current < maxClassicLives) {
          const recoveredLives = Math.min(maxClassicLives, livesRef.current + 1);
          livesRef.current = recoveredLives;
          setGameState((prev) =>
            prev.status === 'PLAYING' ? {...prev, lives: recoveredLives} : prev,
          );
          spawnShockwave(vw / 2, vh * 0.36, 18, 240, '#E86F68', 0.88, 6);
          spawnPopup(
            vw / 2,
            vh * 0.34,
            -38,
            '+1 LIFE BLOOM!',
            '#B84A44',
            1.35,
            1.15,
            `${lifeBand * LIFE_RECOVERY_SCORE_INTERVAL} PTS Milestone`,
          );
        } else {
          liveScoreRef.current += 15;
          setGameState((prev) => {
            if (prev.status !== 'PLAYING') return prev;
            const nextScore = prev.score + 15;
            liveScoreRef.current = nextScore;
            const step = Math.max(10, getConfig('levelStepScore'));
            return {
              ...prev,
              score: nextScore,
              level: 1 + Math.floor(nextScore / step),
            };
          });
          spawnPopup(
            vw / 2,
            vh * 0.34,
            -38,
            'MAX LIVES +15!',
            '#B4690E',
            1.25,
            1.12,
            `${maxClassicLives}/${maxClassicLives} Full Basket Bonus`,
          );
        }
        gameAudio.playPowerupChime();
      }
    }

    if (st.blend < 1) {
      st.blend = Math.min(1, st.blend + deltaTime / BACKDROP_CROSSFADE_SEC);
    }

    // Power-up & grace timers
    if (frostTimerRef.current > 0) {
      frostTimerRef.current = Math.max(0, frostTimerRef.current - deltaTime);
    }
    if (doubleTimerRef.current > 0) {
      doubleTimerRef.current = Math.max(0, doubleTimerRef.current - deltaTime);
    }
    if (lotusCooldownTimerRef.current > 0) {
      const lotusCdRate = itemsRef.current.length === 0 ? 3.2 : 1.0;
      lotusCooldownTimerRef.current = Math.max(
        0,
        lotusCooldownTimerRef.current - deltaTime * lotusCdRate,
      );
    }

    const frenzyStep = stepFrenzyLifecycle({
      frenzyTimer: frenzyTimerRef.current,
      frenzyCooldownTimer: frenzyCooldownTimerRef.current,
      frenzyWaveTimer: frenzyWaveTimerRef.current,
      deltaTime,
      cooldownDurationSec: FRENZY_COOLDOWN_SEC,
      waveIntervalSec: 0.56,
      stageIsEmpty: itemsRef.current.length === 0,
    });
    frenzyTimerRef.current = frenzyStep.nextFrenzyTimer;
    frenzyCooldownTimerRef.current = frenzyStep.nextFrenzyCooldownTimer;
    frenzyWaveTimerRef.current = frenzyStep.nextFrenzyWaveTimer;

    if (frenzyStep.justEndedFrenzy) {
      bombGraceTimerRef.current = Math.max(
        bombGraceTimerRef.current,
        FRENZY_COOLDOWN_SEC,
      );
      missedGraceTimerRef.current = Math.max(
        missedGraceTimerRef.current,
        FRENZY_COOLDOWN_SEC,
      );
      waveTimerRef.current = Math.max(waveTimerRef.current, 0.55);
      powerTimerRef.current = Math.max(powerTimerRef.current, 6.0);
      lotusTimerRef.current = Math.max(lotusTimerRef.current, 9.0);
      powerBadgeSyncRef.current = 0.2;
      spawnPopup(
        vw / 2,
        vh * 0.24,
        -24,
        'FRENZY COOL-TIME!',
        '#9D174D',
        1.1,
        1.1,
        'Finish slicing bonus fruit calmly',
      );
    }

    if (bombGraceTimerRef.current > 0) {
      bombGraceTimerRef.current = Math.max(0, bombGraceTimerRef.current - deltaTime);
    }
    if (missedGraceTimerRef.current > 0) {
      missedGraceTimerRef.current = Math.max(0, missedGraceTimerRef.current - deltaTime);
    }
    const nextGraceLabel =
      frenzyCooldownTimerRef.current > 0
        ? null
        : missedGraceTimerRef.current > 0
          ? '2.0s Grace Shield'
          : bombGraceTimerRef.current > 0
            ? 'Bomb-Free Grace'
            : null;
    if (lastGraceBadgeRef.current !== nextGraceLabel) {
      lastGraceBadgeRef.current = nextGraceLabel;
      setGraceBadgeLabel(nextGraceLabel);
    }

    powerBadgeSyncRef.current += deltaTime;
    if (powerBadgeSyncRef.current >= 0.2) {
      powerBadgeSyncRef.current = 0;
      setPowerBadges({
        frost: Math.ceil(frostTimerRef.current),
        frenzy: Math.ceil(frenzyTimerRef.current),
        frenzyCooldown:
          frenzyTimerRef.current <= 0 && frenzyCooldownTimerRef.current > 0
            ? Math.ceil(frenzyCooldownTimerRef.current)
            : 0,
        double: Math.ceil(doubleTimerRef.current),
      });
    }

    // Countdown timer for Arcade 60s & Zen 90s (paused during Frost Freeze!)
    statsRef.current.elapsedSec += deltaTime;
    if (
      selectedModeRef.current === 'arcade' ||
      selectedModeRef.current === 'zen'
    ) {
      if (frostTimerRef.current <= 0) {
        modeClockRef.current = Math.max(0, modeClockRef.current - deltaTime);
        const whole = Math.ceil(modeClockRef.current);
        if (whole !== modeClockWholeSecRef.current) {
          modeClockWholeSecRef.current = whole;
          setGameState((prev) =>
            prev.status === 'PLAYING' ? {...prev, timer: whole} : prev,
          );
        }
        if (modeClockRef.current <= 0 && !bombCinematicRef.current.active) {
          finalizeComboIfReady();
          failReasonRef.current = 'time';
          setFailReason('time');
          setGameState((prev) => ({...prev, status: 'GAME_OVER', timer: 0}));
          return;
        }
      }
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

    // Decay screen impulses & glows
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
          trailsByPointerRef.current.set(-1, [{x: pointer.x, y: pointer.y, age: 0}]);
          prevP.x = pointer.x;
          prevP.y = pointer.y;
          prevP.down = true;
        } else {
          const dist = Math.hypot(pointer.x - prevP.x, pointer.y - prevP.y);
          if (dist >= 1.2) {
            const trail = trailsByPointerRef.current.get(-1) ?? [];
            trail.push({x: pointer.x, y: pointer.y, age: 0});
            if (trail.length > 20) trail.shift();
            trailsByPointerRef.current.set(-1, trail);
            checkSliceSegment(prevP.x, prevP.y, pointer.x, pointer.y);
            prevP.x = pointer.x;
            prevP.y = pointer.y;
          }
        }
      } else {
        if (prevP.down) finalizeComboIfReady();
        prevP.down = false;
      }
    }

    if (input.actions.confirm && kbCursorRef.current.activeTimer > 0) {
      const kx = kbCursorRef.current.x;
      const ky = kbCursorRef.current.y;
      checkSliceSegment(kx - 75, ky + 35, kx + 75, ky - 35);
      trailsByPointerRef.current.set('kb', [
        {x: kx - 75, y: ky + 35, age: 0},
        {x: kx + 75, y: ky - 35, age: 0},
      ]);
    }

    if (comboRef.current.count > 0) {
      comboRef.current.timer -= deltaTime;
      if (comboRef.current.timer <= 0) {
        finalizeComboIfReady();
      }
    }

    // Blade trails decay
    for (const [key, trail] of trailsByPointerRef.current.entries()) {
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += deltaTime;
        if (trail[i].age > 0.18) {
          trail.splice(i, 1);
        }
      }
      if (trail.length === 0 && !activePointersRef.current.has(Number(key))) {
        trailsByPointerRef.current.delete(key);
      }
    }

    // --- WAVE & POWER FRUIT SPAWNING ---
    const elapsedSec = statsRef.current.elapsedSec;
    const earlyPace = computeEarlyPaceScale(elapsedSec);
    const simDt =
      (frostTimerRef.current > 0 ? deltaTime * 0.48 : deltaTime) * earlyPace;
    const hasLotusActive = itemsRef.current.some((it) => it.powerKind === 'lotus');
    const holdMajorEvent =
      frenzyStep.holdNormalWaves ||
      hasLotusActive ||
      lotusCooldownTimerRef.current > 0;

    if (pendingWaveSpawnsRef.current.length > 0 && !holdMajorEvent) {
      for (let i = pendingWaveSpawnsRef.current.length - 1; i >= 0; i--) {
        pendingWaveSpawnsRef.current[i].delay -= deltaTime;
        if (pendingWaveSpawnsRef.current[i].delay <= 0) {
          const entry = pendingWaveSpawnsRef.current[i];
          pendingWaveSpawnsRef.current.splice(i, 1);
          spawnSingleFruitItem(entry.opts);
        }
      }
    }

    if (frenzyStep.spawnFrenzyPair) {
      const frenzyCap = getMaxFrenzyAirborneCap(vw, vh);
      const stageCount = itemsRef.current.filter(
        (it) => it.powerKind !== 'lotus',
      ).length;
      const room = frenzyCap - stageCount;
      if (room >= 2) {
        spawnSingleFruitItem({fromSide: 'left', noLifeLoss: true});
        spawnSingleFruitItem({fromSide: 'right', noLifeLoss: true});
      } else if (room === 1) {
        const side = frenzyAlternateSideRef.current;
        frenzyAlternateSideRef.current = side === 'left' ? 'right' : 'left';
        spawnSingleFruitItem({fromSide: side, noLifeLoss: true});
      }
    }

    const activeNormalCount = itemsRef.current.filter(
      (it) => !it.noLifeLoss && it.powerKind !== 'lotus',
    ).length;
    const maxAirborneCap = getMaxAirborneCap(
      vw,
      vh,
      selectedModeRef.current,
      frostTimerRef.current > 0,
    );
    const holdWave = shouldHoldWaveSpawn({
      frenzyTimer: frenzyTimerRef.current,
      frenzyCooldownTimer: frenzyCooldownTimerRef.current,
      hasLotusActive,
      lotusCooldownTimer: lotusCooldownTimerRef.current,
      pendingQueueCount: pendingWaveSpawnsRef.current.length,
      activeNormalCount,
      maxAirborneCap,
    });

    if (!holdWave) {
      const waveDt =
        itemsRef.current.length === 0 ? Math.max(simDt, deltaTime * 1.25) : simDt;
      waveTimerRef.current -= waveDt;
      if (waveTimerRef.current <= 0) {
        spawnWave('normal');
        waveTimerRef.current = computeNextWaveInterval(
          selectedModeRef.current,
          getConfig('spawnIntervalSec'),
          gameStateRef.current.score,
          elapsedSec,
        );
      }
    } else if (
      !holdMajorEvent &&
      activeNormalCount > Math.max(1, maxAirborneCap - 3)
    ) {
      // Wait a smooth beat after crowded fruits clear before firing the next wave
      waveTimerRef.current = Math.max(0.22, waveTimerRef.current);
    }

    if (!holdMajorEvent) {
      goldenTimerRef.current -= deltaTime;
      if (goldenTimerRef.current <= 0 && itemsRef.current.length < maxAirborneCap) {
        spawnWave('golden');
        goldenTimerRef.current =
          selectedModeRef.current === 'arcade'
            ? 15 + Math.random() * 8
            : 19 + Math.random() * 11;
      }

      powerTimerRef.current -= deltaTime;
      if (powerTimerRef.current <= 0 && itemsRef.current.length < maxAirborneCap) {
        if (
          selectedModeRef.current === 'arcade' ||
          (selectedModeRef.current === 'classic' && gameStateRef.current.score >= 6) ||
          selectedModeRef.current === 'zen'
        ) {
          spawnWave('power');
        }
        powerTimerRef.current =
          selectedModeRef.current === 'arcade'
            ? 8 + Math.random() * 4
            : 13 + Math.random() * 6;
      }

      lotusTimerRef.current -= deltaTime;
      if (lotusTimerRef.current <= 0 && !hasLotusActive) {
        spawnWave('lotus');
        lotusTimerRef.current =
          selectedModeRef.current === 'arcade' ? 32 + Math.random() * 8 : 38 + Math.random() * 10;
      }
    }

    // --- UPDATE AIRBORNE FRUITS & BOMBS ---
    const gravity = getEffectiveGravity(getConfig('gravity'), vh);
    const halfGdt2 = 0.5 * gravity * simDt * simDt;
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

      if (item.powerKind === 'lotus') {
        item.lotusTimer = Math.max(0, (item.lotusTimer ?? LOTUS_DURATION_SEC) - deltaTime);
        item.lotusCooldown = Math.max(0, (item.lotusCooldown ?? 0) - deltaTime);
        item.x += item.vx * deltaTime * 0.65;
        item.y += item.vy * deltaTime + 0.5 * gravity * 0.16 * deltaTime * deltaTime;
        item.vy += gravity * 0.16 * deltaTime;
        item.rot += item.vRot * deltaTime;
        if (item.x < vw * 0.16) {
          item.x = vw * 0.16;
          item.vx = Math.abs(item.vx);
        } else if (item.x > vw * 0.84) {
          item.x = vw * 0.84;
          item.vx = -Math.abs(item.vx);
        }
        if (item.y > vh * 0.62 && item.vy > 0) {
          item.vy = -120;
        } else if (item.y < vh * 0.24 && item.vy < 0) {
          item.vy = 80;
        }
        if (item.lotusTimer <= 0) {
          completeLotusBurst(item);
          const last = itemsRef.current.length - 1;
          if (i !== last) itemsRef.current[i] = itemsRef.current[last];
          itemsRef.current.pop();
          continue;
        }
      } else {
        item.x += item.vx * simDt;
        item.y += item.vy * simDt + halfGdt2;
        item.vy += gravity * simDt;
        item.rot += item.vRot * simDt;
      }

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

      if (
        !item.isBomb &&
        (item.kind === 'golden' || item.powerKind) &&
        Math.random() < goldenSparkProb
      ) {
        const sparkColor = item.powerKind
          ? POWER_FRUIT_SPECS[item.powerKind].innerColor
          : '#FFF3B0';
        spawnParticle(
          item.x + (Math.random() - 0.5) * item.w * 0.7,
          item.y + (Math.random() - 0.5) * item.h * 0.7,
          (Math.random() - 0.5) * 40,
          -20 - Math.random() * 45,
          2 + Math.random() * 3.5,
          sparkColor,
          0.9,
          0.45,
          -15,
          true,
        );
      }

      if (item.y > vh + 110 && item.vy > 0) {
        if (
          shouldDeductLifeOnMiss(
            item,
            selectedModeRef.current,
            missedGraceTimerRef.current,
          )
        ) {
          feverStreakRef.current = 0;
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

    // --- UPDATE SLICED HALVES ---
    for (let i = halvesRef.current.length - 1; i >= 0; i--) {
      const h = halvesRef.current[i];
      h.x += h.vx * simDt;
      h.y += h.vy * simDt + halfGdt2;
      h.vy += gravity * simDt;
      h.rot += h.vRot * simDt;
      if (h.y > vh - 40) {
        h.alpha = clamp(1 - (h.y - (vh - 40)) / 140, 0, 1);
      }
      if (h.y > vh + 140) {
        recycleAt(halvesRef.current, halfFreePoolRef.current, i);
      }
    }

    // --- UPDATE SPLASHES, PARTICLES, POPUPS, STREAKS, SHOCKWAVES ---
    for (let i = splashesRef.current.length - 1; i >= 0; i--) {
      const sp = splashesRef.current[i];
      sp.life += deltaTime;
      if (sp.life >= sp.maxLife) {
        recycleAt(splashesRef.current, splashFreePoolRef.current, i);
      }
    }

    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const pt = particlesRef.current[i];
      pt.life += deltaTime;
      pt.x += pt.vx * deltaTime;
      pt.y += pt.vy * deltaTime;
      pt.vy += pt.gravity * deltaTime;
      if (pt.vRot !== 0) pt.rot += pt.vRot * deltaTime;
      pt.alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      if (pt.life >= pt.maxLife) {
        recycleAt(particlesRef.current, particleFreePoolRef.current, i);
      }
    }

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

  // Pre-rendered 1:1 Offscreen Backdrop Blit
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

    const entityScale = getResponsiveEntityScale(vw, vh);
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

    const st = sceneTransitionRef.current;
    const prevTheme = SCENE_THEMES[st.prevTier] ?? SCENE_THEMES[0];
    const currTheme = SCENE_THEMES[st.currentTier] ?? SCENE_THEMES[0];
    const blendT = st.blend < 1 ? smoothstep01(st.blend) : 1;

    // 1. Backdrop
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

    // Clouds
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

    // Atmospheric washes
    const washRgb = lerpRgb(prevTheme.washRgb, currTheme.washRgb, blendT);
    const washAlpha =
      prevTheme.washAlpha + (currTheme.washAlpha - prevTheme.washAlpha) * blendT;
    if (washAlpha > 0.005) {
      ctx.fillStyle = `rgba(${washRgb[0]}, ${washRgb[1]}, ${washRgb[2]}, ${washAlpha.toFixed(3)})`;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
    }

    if (frostTimerRef.current > 0) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 10;
      ctx.strokeRect(4, 4, vw - 8, vh - 8);
    }

    const glowIntensity = Math.min(
      0.28,
      goldenGlowRef.current * 0.22 +
        breezeBoostRef.current * 0.12 +
        (doubleTimerRef.current > 0 ? 0.08 : 0),
    );
    if (glowIntensity > 0.01) {
      ctx.fillStyle = `rgba(255, 224, 130, ${glowIntensity.toFixed(3)})`;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
    }

    // 2. Watercolor Juice Splashes
    drawJuiceSplashes(ctx, splashesRef.current);

    // 3. Wind Streaks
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

    // 4. Drifting Ambient Motes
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

    // 5. Decorative floating fruits on START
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

    // 6. Sliced Fruit Halves (True Elliptical Cross-Section)
    for (const half of halvesRef.current) {
      const spec = FRUIT_SPECS[half.kind];
      drawSlicedHalfCrossSection(
        ctx,
        half.kind,
        half.powerKind,
        assets[spec.assetKey],
        half.x,
        half.y,
        half.w,
        half.h,
        half.rot,
        half.cutAngle,
        half.side,
        half.fleshColor,
        half.alpha,
        stamps,
      );
    }

    // 7. Airborne Fruits, Power Fruits & Ember Bombs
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
      } else if (item.powerKind) {
        drawPowerFruit(
          ctx,
          item.powerKind,
          Math.max(item.w, item.h) * 0.45,
          worldTimeRef.current,
          stamps,
        );
      } else {
        const spec = FRUIT_SPECS[item.kind];
        if (item.kind === 'golden') {
          const haloR = Math.max(4, item.hitRadius * 1.45);
          ctx.drawImage(stamps.goldHalo, -haloR, -haloR, haloR * 2, haloR * 2);
        } else if (item.noLifeLoss) {
          const bonusHaloR = Math.max(4, item.hitRadius * 1.25);
          ctx.save();
          ctx.globalAlpha *= 0.45;
          ctx.drawImage(
            stamps.frenzyGlow,
            -bonusHaloR,
            -bonusHaloR,
            bonusHaloR * 2,
            bonusHaloR * 2,
          );
          ctx.restore();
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

    // 8. Shockwave Rings
    for (const sw of shockwavesRef.current) {
      ctx.globalAlpha = clamp(sw.alpha, 0, 1);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, Math.max(0, sw.radius), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 9. Juice Particles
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

    // 10. Foreground Swaying Meadow Grass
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

    // 11. Missed Fruit Markers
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

    // 12. Equipped Breeze Blade Multi-Touch Trails
    const activeBlade = getBladeById(
      trialBladeIdRef.current ?? selectedBladeRef.current,
    );
    const useBladeOverride = activeBlade.id !== 'morning_mist';
    const bladeOuterRgb = activeBlade.rainbow
      ? hslToRgb(worldTimeRef.current * 260, 0.85, 0.55)
      : useBladeOverride
        ? activeBlade.outerRgb
        : lerpRgb(prevTheme.bladeOuterRgb, currTheme.bladeOuterRgb, blendT);
    const bladeInnerRgb = activeBlade.innerRgb;
    const bladeTipRgb = activeBlade.rainbow
      ? hslToRgb(worldTimeRef.current * 260 + 90, 0.9, 0.65)
      : useBladeOverride
        ? activeBlade.tipRgb
        : lerpRgb(prevTheme.bladeTipRgb, currTheme.bladeTipRgb, blendT);

    for (const trail of trailsByPointerRef.current.values()) {
      if (trail.length < 2) continue;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const lifeRatio = clamp(1 - p1.age / 0.18, 0, 1);
        const progress = i / trail.length;
        const trailScale = clamp(Math.min(vw, vh) / 620, 0.95, 1.32);
        const width = Math.max(2, progress * 16 * lifeRatio * trailScale);
        const segOuter = activeBlade.rainbow
          ? hslToRgb(worldTimeRef.current * 260 + i * 20, 0.85, 0.55)
          : bladeOuterRgb;

        if (!lowQual) {
          ctx.strokeStyle = `rgba(${segOuter[0]}, ${segOuter[1]}, ${segOuter[2]}, ${(0.28 * lifeRatio).toFixed(3)})`;
          ctx.lineWidth = width * 2.5;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        ctx.strokeStyle = `rgba(${segOuter[0]}, ${segOuter[1]}, ${segOuter[2]}, ${(0.72 * lifeRatio).toFixed(3)})`;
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

    if (gameStateRef.current.status === 'PLAYING') {
      const tips: Array<{x: number; y: number}> = [];
      for (const ptr of activePointersRef.current.values()) {
        tips.push({x: ptr.curX, y: ptr.curY});
      }
      if (tips.length === 0 && inputRef.current.pointer.down) {
        tips.push({x: inputRef.current.pointer.x, y: inputRef.current.pointer.y});
      }
      for (const tip of tips) {
        ctx.fillStyle = `rgba(${bladeTipRgb[0]}, ${bladeTipRgb[1]}, ${bladeTipRgb[2]}, 0.36)`;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${bladeInnerRgb[0]}, ${bladeInnerRgb[1]}, ${bladeInnerRgb[2]}, 0.96)`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (
      kbCursorRef.current.activeTimer > 0 &&
      gameStateRef.current.status === 'PLAYING'
    ) {
      ctx.strokeStyle = '#2D4732';
      ctx.fillStyle = 'rgba(255, 252, 240, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(kbCursorRef.current.x, kbCursorRef.current.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 13. Popups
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

    // 14. Bomb Cinematic Flash
    if (
      bombCinematicRef.current.active &&
      bombCinematicRef.current.flashAlpha > 0
    ) {
      ctx.fillStyle = `rgba(255, 235, 200, ${bombCinematicRef.current.flashAlpha.toFixed(3)})`;
      ctx.fillRect(-30, -30, vw + 60, vh + 60);
    }

    ctx.restore();
  };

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
      if (lastFrameTime === 0) lastFrameTime = time;
      const rawDtMs = Math.max(0, time - lastFrameTime);
      lastFrameTime = time;
      const dt = Math.min(rawDtMs / 1000, 0.05);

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
            if (isHowToPlayOpenRef.current) setIsHowToPlayOpen(false);
            else if (isSettingsOpenRef.current) setIsSettingsOpen(false);
            else if (isBladeDojoOpenRef.current) setIsBladeDojoOpen(false);
            else if (isMissionsOpenRef.current) setIsMissionsOpen(false);
            else if (isLeaderboardOpenRef.current) setIsLeaderboardOpen(false);
          } else if (currentStatus === 'GAME_OVER') {
            if (isWatchingRewardAdRef.current) {
              settleLocalRewardedAd(false);
            } else {
              void quitToMenu();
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
  }, [quitToMenu, settleLocalRewardedAd]);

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
    commitSaveData((prev) => ({
      ...prev,
      hapticsEnabled: !prev.hapticsEnabled,
    }));
  };

  const handleChangeQualityMode = (mode: QualityMode) => {
    gameAudio.playCrispClick();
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
    commitSaveData((prev) => ({
      ...prev,
      qualityMode: mode,
    }));
  };

  const handleUnlockOrSelectBlade = (bladeId: BladeId) => {
    const spec = getBladeById(bladeId);
    const prevSave = saveDataRef.current;
    if (prevSave.unlockedBlades.includes(bladeId)) {
      gameAudio.playCrispClick();
      commitSaveData((s) => ({...s, selectedBlade: bladeId}));
      return;
    }
    if (prevSave.petals < spec.cost) return;
    gameAudio.playPowerupChime();
    if (trialBladeIdRef.current === bladeId) {
      trialBladeIdRef.current = null;
      setTrialBladeId(null);
    }
    commitSaveData((s) => ({
      ...s,
      petals: s.petals - spec.cost,
      unlockedBlades: [...s.unlockedBlades, bladeId],
      selectedBlade: bladeId,
    }));
    trackAnalyticsEvent('blade_unlocked', {
      blade_id: bladeId,
      cost: spec.cost,
    });
    tryUnlockAchievement('blade_collector');
  };

  const handleOpenLeaderboard = async (mode: GameMode) => {
    setLeaderboardTab(mode);
    setIsLeaderboardOpen(true);
    const boardId =
      mode === 'classic'
        ? 'classic_best'
        : mode === 'arcade'
          ? 'arcade_best'
          : 'zen_best';
    if (canShowNativeLeaderboardPopup()) {
      await openNativeLeaderboard(boardId);
    }
    setLeaderboardLoading(true);
    const rows = await fetchLeaderboardEntries(boardId);
    setLeaderboardRows(rows);
    setLeaderboardLoading(false);
  };

  const handleShareScore = async () => {
    gameAudio.playCrispClick();
    const modeLabel =
      selectedMode === 'classic'
        ? strings.classicLabel
        : selectedMode === 'arcade'
          ? strings.arcadeLabel
          : strings.zenLabel;
    const text = `I scored ${gameState.score} points in Fruit Breeze (${modeLabel}) — ${runSummary.fruitsSliced} fruits sliced, max ${runSummary.maxCombo}x combo!`;
    const res = await shareViaPlaygama(text, 'Fruit Breeze');
    if (res === 'shared') setShareFeedback('Shared!');
    else if (res === 'copied') setShareFeedback('Copied!');
    else setShareFeedback('Score Ready!');
  };

  const isMusicPlaying =
    bootReady &&
    !isWatchingRewardAd &&
    !isAdAudioPaused &&
    !platformLifecycle.paused &&
    !platformLifecycle.hidden &&
    !['GAME_OVER', 'VICTORY'].includes(gameState.status);

  const isEffectiveMusicMuted =
    isMusicMuted ||
    !platformLifecycle.audioEnabled ||
    platformLifecycle.hidden ||
    isAdAudioPaused;

  const currentBest =
    selectedMode === 'classic'
      ? classicBest
      : selectedMode === 'arcade'
        ? arcadeBest
        : zenBest;
  const currentThemeSpec = SCENE_THEMES[activeThemeTier] ?? SCENE_THEMES[0];
  const maxLives = getConfig('startingLives');
  const currentLives =
    typeof gameState.lives === 'number' ? gameState.lives : maxLives;
  const canRegainClassic =
    selectedMode === 'classic' &&
    (failReason === 'bomb' || failReason === 'lives') &&
    revivesUsed < MAX_REVIVES_PER_RUN &&
    canOfferRewardedAd();
  const canOvertimeTimed =
    (selectedMode === 'arcade' || selectedMode === 'zen') &&
    failReason === 'time' &&
    overtimesUsed < MAX_OVERTIMES_PER_RUN &&
    canOfferRewardedAd();
  const canDoublePetals =
    !runPetalsDoubled && runPetalsEarned > 0 && canOfferRewardedAd();

  const todayUtcKey = getTodayUtcKey();
  const canClaimDailyGift = storageHydrated && lastDailyClaimDay !== todayUtcKey;
  const nextDailyGiftAmount =
    DAILY_GIFT_PETALS + Math.min(6, dailyStreak) * 5;
  const nextLockedBlade = BLADE_CATALOG.find(
    (b) => !unlockedBlades.includes(b.id),
  );
  const petalsNeededForNextBlade = nextLockedBlade
    ? Math.max(0, nextLockedBlade.cost - petals)
    : 0;

  const activeModePlayLabel =
    selectedMode === 'classic'
      ? strings.playClassic
      : selectedMode === 'arcade'
        ? strings.playArcade
        : strings.playZen;

  const completedMissionCount = missions.filter((m) => m.completed).length;

  return (
    <div
      style={{fontFamily: THEME.bodyFont}}
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden touch-none relative bg-[#F5EBD6] text-[#2D4732] select-none">
      {!bootReady && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF5E8] text-[#2D4732]">
          <Sparkles className="w-10 h-10 text-[#E8A838] animate-pulse mb-3" />
          <div
            style={{fontFamily: THEME.displayFont}}
            className="text-2xl font-bold tracking-wide">
            {strings.loadingGarden}
          </div>
        </div>
      )}

      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={isEffectiveMusicMuted}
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

        {/* Floating Top HUD Overlay (Safe-Area Aware) */}
        <header
          style={{
            paddingTop: `max(10px, calc(var(--safe-top) + 6px), ${safeArea.top}px)`,
            paddingLeft: `max(12px, var(--safe-left), ${safeArea.left}px)`,
            paddingRight: `max(12px, var(--safe-right), ${safeArea.right}px)`,
          }}
          className="absolute top-0 left-0 right-0 z-20 pointer-events-none flex flex-wrap items-center justify-between gap-1.5 sm:gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <div className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#FFF9EE]/[0.92] border border-[#C9A87C] text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#5C735B] shadow-sm">
              {selectedMode === 'classic'
                ? strings.classicLabel
                : selectedMode === 'arcade'
                  ? 'Arcade'
                  : 'Zen'}
            </div>
            <div className="px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#FFF9EE]/[0.94] border border-[#C9A87C] text-sm sm:text-base font-black flex items-center gap-1.5 shadow-sm tabular-nums">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-[#E8A838]" />
              <span>{gameState.score}</span>
            </div>
            <div className="hidden sm:flex px-3 py-1.5 rounded-full bg-[#FFF9EE]/[0.90] border border-[#D7C2A3] text-xs font-bold text-[#5C735B] shadow-sm">
              Best: {Math.max(currentBest, gameState.score)}
            </div>
            {gameState.status === 'PLAYING' && activeComboDisplay >= 2 && (
              <div className="px-3 py-1 sm:py-1.5 rounded-full bg-[#E8A838] text-white text-xs sm:text-sm font-black animate-bounce flex items-center gap-1 shadow-sm">
                <Zap className="w-3.5 h-3.5" />
                <span>{activeComboDisplay}x</span>
              </div>
            )}
            {gameState.status === 'PLAYING' && powerBadges.frost > 0 && (
              <div className="px-2.5 py-1 rounded-full bg-[#E0F2FE] border border-[#38BDF8] text-[#0369A1] text-xs sm:text-sm font-black shadow-sm">
                ❄️ {powerBadges.frost}s
              </div>
            )}
            {gameState.status === 'PLAYING' && powerBadges.frenzy > 0 && (
              <div className="px-2.5 py-1 rounded-full bg-[#FFE4E6] border border-[#F43F5E] text-[#BE123C] text-xs sm:text-sm font-black shadow-sm">
                🌸 Frenzy {powerBadges.frenzy}s
              </div>
            )}
            {gameState.status === 'PLAYING' &&
              powerBadges.frenzy === 0 &&
              powerBadges.frenzyCooldown > 0 && (
                <div className="px-2.5 py-1 rounded-full bg-[#FCE7F3] border border-[#F472B6] text-[#9D174D] text-xs sm:text-sm font-black shadow-sm animate-pulse">
                  🌸 Cool-Time {powerBadges.frenzyCooldown}s
                </div>
              )}
            {gameState.status === 'PLAYING' && powerBadges.double > 0 && (
              <div className="px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#B45309] text-xs sm:text-sm font-black shadow-sm">
                ✨ 2X {powerBadges.double}s
              </div>
            )}
            {graceBadgeLabel && gameState.status === 'PLAYING' && (
              <div className="px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#E8A838] text-[#92400E] text-xs font-black flex items-center gap-1 shadow-sm animate-pulse">
                <Shield className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{graceBadgeLabel}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
            {selectedMode === 'classic' ? (
              <div
                aria-label={`Lives remaining: ${currentLives}`}
                className="px-2.5 sm:px-3 py-1.5 rounded-full bg-[#FFF9EE]/[0.94] border border-[#C9A87C] flex items-center gap-1 sm:gap-1.5 shadow-sm">
                {Array.from({length: maxLives}).map((_, idx) => {
                  const alive = idx < currentLives;
                  return (
                    <span
                      key={idx}
                      className={`inline-block w-3 h-3 sm:w-4 sm:h-4 rounded-full border transition-all ${
                        alive
                          ? 'bg-[#E86F68] border-[#B84A44] scale-100'
                          : 'bg-[#E5D8C0] border-[#C9A87C] scale-75 opacity-50'
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <div
                className={`px-3 py-1 sm:py-1.5 rounded-full bg-[#FFF9EE]/[0.94] border text-sm sm:text-base font-black flex items-center gap-1.5 shadow-sm tabular-nums ${
                  (gameState.timer ?? 0) <= 10
                    ? 'border-[#D9443A] text-[#D9443A] animate-pulse'
                    : 'border-[#9BB894] text-[#2D4732]'
                }`}>
                <Clock className="w-4 h-4" />
                <span>{formatTime(gameState.timer ?? 0)}</span>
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
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FFF9EE]/[0.94] hover:bg-[#EFE2C8] active:scale-95 border-2 border-[#B38E62] text-[#2D4732] flex items-center justify-center shadow-md transition-all touch-none pointer-events-auto">
              {gameState.status === 'PLAYING' ? (
                <Menu className="w-5 h-5" />
              ) : (
                <Settings className="w-5 h-5" />
              )}
            </button>
          </div>
        </header>

        {/* Non-blocking Milestone / Mission Toast */}
        {milestoneToast && gameState.status === 'PLAYING' && (
          <div
            key={milestoneToast.id}
            aria-live="polite"
            className="absolute top-16 left-0 right-0 z-20 flex justify-center px-4 pointer-events-none">
            <div className="px-4 py-1.5 rounded-full bg-[#FFF9EE]/[0.96] border-2 border-[#C9A87C] shadow-lg flex items-center gap-2">
              <Sparkles
                className="w-4 h-4 shrink-0"
                style={{color: milestoneToast.accentHex}}
              />
              <span
                style={{fontFamily: THEME.displayFont}}
                className="text-xs sm:text-sm font-black text-[#2D4732]">
                {milestoneToast.title}
              </span>
              <span className="text-[11px] font-extrabold text-[#B4690E]">
                • {milestoneToast.subtitle}
              </span>
            </div>
          </div>
        )}

        {/* Mobile Virtual Quick Action Cluster */}
        {bootReady &&
          isMobile &&
          gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          !isHowToPlayOpen && (
            <div
              style={{
                bottom: `max(16px, calc(var(--safe-bottom) + 8px), ${safeArea.bottom}px)`,
                right: `max(16px, calc(var(--safe-right) + 8px), ${safeArea.right}px)`,
              }}
              className="absolute z-20 flex items-center gap-2 pointer-events-none">
              <button
                type="button"
                aria-label="How to Play"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsGameMenuOpen(true);
                  setIsHowToPlayOpen(true);
                }}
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
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#FFF9EE]/[0.94] border-2 border-[#B38E62] text-[#2D4732] shadow-md flex items-center justify-center active:scale-95 pointer-events-auto touch-none">
                <Pause className="w-5 h-5" />
              </button>
            </div>
          )}
      </div>

      {/* START MENU OVERLAY */}
      {gameState.status === 'START' && bootReady && (
        <MenuOverlay tone="neutral" zIndex={30}>
          <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
            <div className="w-full flex items-center justify-between gap-2 mb-1.5">
              <div className="px-3 py-1 rounded-full bg-[#EFE2C8] border border-[#C9A87C] text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-[#8C6D46]">
                {strings.subtitle}
              </div>
              <div className="px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#E8A838] text-xs sm:text-sm font-black text-[#92400E]">
                {petals} 🌸
              </div>
            </div>

            <h1
              style={{fontFamily: THEME.displayFont}}
              className="text-3xl sm:text-5xl font-black tracking-tight text-center text-[#2D4732] mb-1">
              FRUIT BREEZE
            </h1>
            <p className="text-xs sm:text-sm text-[#5C735B] text-center font-semibold mb-2.5">
              {isMobile
                ? 'Swipe across fruit to slice, chain combos & unlock blades.'
                : 'Drag across fruit to slice, chain combos & unlock blades.'}
            </p>

            {canClaimDailyGift && (
              <div className="w-full mb-2.5 p-2.5 rounded-2xl bg-[#FEF3C7] border-2 border-[#E8A838] flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-black text-[#92400E] leading-tight pl-1">
                  Daily Gift: +{nextDailyGiftAmount} 🌸
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => claimDailyGiftInternal(false)}
                    className="min-h-[34px] px-3 py-1 rounded-full bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] text-xs font-black touch-none pointer-events-auto">
                    Claim
                  </button>
                  {canOfferRewardedAd() && (
                    <button
                      type="button"
                      onClick={() => void handleWatchAdDailyDouble()}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-[#E8A838] hover:brightness-105 text-[#2D1F08] text-xs font-black flex items-center gap-1 touch-none pointer-events-auto">
                      <Play className="w-3 h-3 fill-current" />
                      <span>2x (Ad)</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 3-Mode Selector */}
            <div className="w-full grid grid-cols-3 gap-2 mb-3">
              {(
                [
                  {
                    id: 'classic',
                    title: strings.classicLabel,
                    sub: `${maxLives} Lives`,
                    best: classicBest,
                    activeClass: 'bg-[#E86F68] border-[#B84A44] text-white',
                  },
                  {
                    id: 'arcade',
                    title: strings.arcadeLabel,
                    sub: 'Power Blitz',
                    best: arcadeBest,
                    activeClass: 'bg-[#E8A838] border-[#B4690E] text-white',
                  },
                  {
                    id: 'zen',
                    title: strings.zenLabel,
                    sub: 'No Bombs',
                    best: zenBest,
                    activeClass: 'bg-[#4B7F52] border-[#2D4732] text-white',
                  },
                ] as const
              ).map((m) => {
                const active = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setSelectedMode(m.id);
                    }}
                    className={`min-h-[62px] sm:min-h-[66px] px-2 py-2 rounded-2xl border-2 font-extrabold transition-all flex flex-col items-center justify-center touch-none pointer-events-auto ${
                      active
                        ? `${m.activeClass} shadow-md`
                        : 'bg-[#F5EBD6] border-[#C9A87C] text-[#2D4732] hover:bg-[#EDE0C4]'
                    }`}>
                    <span className="text-xs sm:text-sm font-black leading-tight">
                      {m.title}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold opacity-85 leading-tight">
                      {m.sub}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-black opacity-95">
                      Best: {m.best}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Slice-to-Start Fruit Strip */}
            <SliceToStartStrip
              fruitImg={assets['fruit_peach']}
              fruitKind="peach"
              isMobile={isMobile}
              label="Start"
              onSliced={initGame}
            />

            {/* Primary PLAY CTA */}
            <button
              type="button"
              onClick={initGame}
              autoFocus
              data-testid="start-button"
              className="w-full min-h-[54px] bg-[#2D4732] hover:bg-[#3A5B40] active:scale-95 text-[#FAF5E8] px-6 py-3 rounded-full font-black text-lg sm:text-xl shadow-lg transition-all flex items-center justify-center gap-2 mb-3 touch-none pointer-events-auto">
              <Play className="w-5 h-5 fill-current" />
              <span>{activeModePlayLabel}</span>
            </button>

            {/* Secondary Action Grid */}
            <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsBladeDojoOpen(true);
                }}
                className="min-h-[46px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-xs sm:text-sm text-[#2D4732] flex items-center justify-center gap-1.5 transition-colors touch-none pointer-events-auto">
                <Swords className="w-4 h-4 text-[#E86F68]" />
                <span>{strings.blades}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsMissionsOpen(true);
                }}
                className="min-h-[46px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-xs sm:text-sm text-[#2D4732] flex items-center justify-center gap-1.5 transition-colors touch-none pointer-events-auto">
                <Target className="w-4 h-4 text-[#4B7F52]" />
                <span>
                  {strings.missions}
                  {completedMissionCount > 0 ? ` (${completedMissionCount})` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  void handleOpenLeaderboard(selectedMode);
                }}
                className="min-h-[46px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-xs sm:text-sm text-[#2D4732] flex items-center justify-center gap-1.5 transition-colors touch-none pointer-events-auto">
                <Trophy className="w-4 h-4 text-[#E8A838]" />
                <span>{strings.leaderboard}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="min-h-[46px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-xs sm:text-sm text-[#2D4732] flex items-center justify-center gap-1.5 transition-colors touch-none pointer-events-auto">
                <HelpCircle className="w-4 h-4" />
                <span>Rules</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {isSettingsOpen && (
        <SettingsModal
          isMusicMuted={isMusicMuted}
          isSfxMuted={isSfxMuted}
          hapticsEnabled={hapticsEnabled}
          qualityMode={qualityMode}
          isAutoThrottled={isAutoThrottled}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onToggleHaptics={handleToggleHaptics}
          onChangeQuality={handleChangeQualityMode}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isBladeDojoOpen && (
        <BladeDojoModal
          petals={petals}
          unlockedBlades={unlockedBlades}
          selectedBlade={selectedBlade}
          trialBladeId={trialBladeId}
          canTrialBlade={!trialBladeId && canOfferRewardedAd()}
          onUnlockOrSelect={handleUnlockOrSelectBlade}
          onTrialBlade={(id) => void handleWatchAdBladeTrial(id)}
          onClose={() => setIsBladeDojoOpen(false)}
        />
      )}

      {isMissionsOpen && (
        <MissionsModal
          missions={missions}
          petals={petals}
          onClaimCompleted={() =>
            commitSaveData((prev) => ({
              ...prev,
              missions: replenishCompletedMissions(prev.missions),
            }))
          }
          onClose={() => setIsMissionsOpen(false)}
        />
      )}

      {isLeaderboardOpen && (
        <LeaderboardModal
          mode={leaderboardTab}
          classicBest={classicBest}
          arcadeBest={arcadeBest}
          zenBest={zenBest}
          entries={leaderboardRows}
          isLoading={leaderboardLoading}
          onSelectMode={(m) => void handleOpenLeaderboard(m)}
          onClose={() => setIsLeaderboardOpen(false)}
        />
      )}

      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <PauseMenuModal
          selectedMode={selectedMode}
          score={gameState.score}
          strings={strings}
          isMusicMuted={isMusicMuted}
          isSfxMuted={isSfxMuted}
          hapticsEnabled={hapticsEnabled}
          qualityMode={qualityMode}
          onResume={() => {
            gameAudio.playCrispClick();
            setIsGameMenuOpen(false);
          }}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onToggleHaptics={handleToggleHaptics}
          onCycleQuality={() => {
            const order: QualityMode[] = ['auto', 'high', 'smooth'];
            const next = order[(order.indexOf(qualityMode) + 1) % order.length];
            handleChangeQualityMode(next);
          }}
          onRetry={() => {
            gameAudio.playCrispClick();
            setIsGameMenuOpen(false);
            startRun();
          }}
          onHowToPlay={() => {
            gameAudio.playCrispClick();
            setIsHowToPlayOpen(true);
          }}
          onQuitToMenu={() => void quitToMenu()}
        />
      )}

      {isHowToPlayOpen && (
        <HowToPlayModal
          isMobile={isMobile}
          onClose={() => setIsHowToPlayOpen(false)}
        />
      )}

      {gameState.status === 'PAUSED' && (
        <Overlay
          title={strings.pausedTitle}
          description={
            isMobile ? strings.pausedHintMobile : strings.pausedHintDesktop
          }
          actionLabel={strings.resume.toUpperCase()}
          onAction={() =>
            setGameState((prev) => ({...prev, status: 'PLAYING'}))
          }
          icon={<Play size={24} />}
          tone="neutral"
        />
      )}

      {/* GAME OVER OVERLAY */}
      {gameState.status === 'GAME_OVER' && !isWatchingRewardAd && (
        <Overlay
          title={
            failReason === 'time' ? 'HARVEST COMPLETE' : 'GARDEN REST'
          }
          description={
            failReason === 'bomb'
              ? `Ember Bomb Hit • Score: ${gameState.score}`
              : failReason === 'lives'
                ? `${maxLives} Fruits Missed • Score: ${gameState.score}`
                : `${selectedMode === 'arcade' ? 'Arcade 60s' : 'Zen 90s'} • Score: ${gameState.score}`
          }
          actionLabel={strings.restart}
          onAction={() => void handleRestartWithInterstitial()}
          icon={<RotateCw size={22} />}
          tone={failReason === 'time' ? 'victory' : 'danger'}>
          <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] text-[#2D4732] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-5 mt-3 sm:mt-4 shadow-xl flex flex-col items-center">
            {canRegainClassic && (
              <button
                type="button"
                onClick={handleWatchAdToRegain}
                data-testid="watch-ad-regain-button"
                className="w-full min-h-[54px] mb-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#E8A838] via-[#F2B84B] to-[#E89438] hover:brightness-105 active:scale-[0.98] border-2 border-[#A66A12] text-[#2D1F08] shadow-md flex items-center justify-center gap-3 transition-all touch-none pointer-events-auto">
                <Play className="w-5 h-5 fill-current shrink-0" />
                <span className="flex flex-col items-start text-left leading-tight">
                  <span className="font-black text-base tracking-tight">
                    Watch Ad to Regain
                  </span>
                  <span className="text-xs font-extrabold text-[#5B3B0A]">
                    {failReason === 'lives'
                      ? `Restore ${maxLives} lives & keep score (${MAX_REVIVES_PER_RUN - revivesUsed} left)`
                      : `Keep your score & continue (${MAX_REVIVES_PER_RUN - revivesUsed} left)`}
                  </span>
                </span>
              </button>
            )}

            {canOvertimeTimed && (
              <button
                type="button"
                onClick={() => void handleWatchAdOvertime()}
                data-testid="watch-ad-overtime-button"
                className="w-full min-h-[54px] mb-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#4B7F52] via-[#5E9B66] to-[#4B7F52] hover:brightness-105 active:scale-[0.98] border-2 border-[#2D4732] text-[#FAF5E8] shadow-md flex items-center justify-center gap-3 transition-all touch-none pointer-events-auto">
                <Clock className="w-5 h-5 shrink-0" />
                <span className="flex flex-col items-start text-left leading-tight">
                  <span className="font-black text-base tracking-tight">
                    Watch Ad for +{OVERTIME_BONUS_SEC}s Overtime
                  </span>
                  <span className="text-xs font-bold text-[#E8F0E5]">
                    Keep your score &amp; stack bonus combos
                  </span>
                </span>
              </button>
            )}

            {canDoublePetals && (
              <button
                type="button"
                onClick={() => void handleWatchAdDoublePetals()}
                className={`w-full ${canRegainClassic || canOvertimeTimed ? 'min-h-[44px] py-2 text-xs sm:text-sm' : 'min-h-[50px] py-2.5 text-sm sm:text-base'} mb-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#E8A838] to-[#F2B84B] hover:brightness-105 border-2 border-[#A66A12] text-[#2D1F08] shadow-sm flex items-center justify-center gap-2 font-black touch-none pointer-events-auto`}>
                <Sparkles className="w-4 h-4" />
                <span>Watch Ad for 2x Petals (+{runPetalsEarned} 🌸)</span>
              </button>
            )}

            {nextLockedBlade && (
              <div className="w-full mb-2.5 px-3 py-2 rounded-xl bg-[#F3E9D2] border border-[#D4BEA0] text-xs font-extrabold text-[#5C735B] flex items-center justify-between gap-2">
                <span>
                  Next Blade: <strong className="text-[#2D4732]">{nextLockedBlade.name}</strong>
                </span>
                <span className="text-[#B4690E]">
                  {petalsNeededForNextBlade === 0
                    ? 'Ready in Dojo!'
                    : `${petalsNeededForNextBlade} 🌸 left`}
                </span>
              </div>
            )}

            {isNewBest && (
              <div className="px-3 py-1 rounded-full bg-[#E8A838] text-white text-xs font-black uppercase tracking-wider mb-2">
                New Personal Best!
              </div>
            )}

            {arcadeBonuses.length > 0 && (
              <div className="w-full flex flex-wrap justify-center gap-1.5 mb-2.5">
                {arcadeBonuses.map((b) => (
                  <span
                    key={b}
                    className="px-2.5 py-0.5 rounded-full bg-[#E8F0E5] border border-[#4B7F52] text-xs font-black text-[#2D4732]">
                    {b}
                  </span>
                ))}
              </div>
            )}

            <div className="w-full grid grid-cols-3 gap-2 text-center mb-3">
              <div className="bg-[#F3E9D2] rounded-xl p-2.5 border border-[#D4BEA0]">
                <div className="text-[11px] font-extrabold uppercase text-[#8C6D46]">
                  Sliced
                </div>
                <div className="text-xl sm:text-2xl font-black">{runSummary.fruitsSliced}</div>
              </div>
              <div className="bg-[#F3E9D2] rounded-xl p-2.5 border border-[#D4BEA0]">
                <div className="text-[11px] font-extrabold uppercase text-[#8C6D46]">
                  Max Combo
                </div>
                <div className="text-xl sm:text-2xl font-black">{runSummary.maxCombo}x</div>
              </div>
              <div className="bg-[#F3E9D2] rounded-xl p-2.5 border border-[#D4BEA0]">
                <div className="text-[11px] font-extrabold uppercase text-[#8C6D46]">
                  Petals
                </div>
                <div className="text-xl sm:text-2xl font-black">
                  +{runPetalsDoubled ? runPetalsEarned * 2 : runPetalsEarned} 🌸
                </div>
              </div>
            </div>

            <div className="text-xs sm:text-sm font-bold text-[#5C735B] mb-3 text-center">
              Best:{' '}
              {selectedMode === 'classic'
                ? classicBest
                : selectedMode === 'arcade'
                  ? arcadeBest
                  : zenBest}
              {' • '}Total Petals: {petals} 🌸
            </div>

            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleShareScore()}
                className="min-h-[48px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
                <Sparkles className="w-4 h-4 text-[#E8A838]" />
                <span>{shareFeedback ?? strings.share}</span>
              </button>
              <button
                type="button"
                onClick={() => void quitToMenu()}
                className="min-h-[48px] px-3 py-2 rounded-full bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
                <Home className="w-4 h-4" />
                <span>{strings.mainMenu}</span>
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {/* 5-SECOND LOCAL REWARDED AD FALLBACK MODAL */}
      {isWatchingRewardAd && (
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
              Summoning Blessing
            </h2>
            <p className="text-xs sm:text-sm font-bold text-[#5C735B] text-center mb-4">
              {activeAdRewardKind === 'overtime_20s'
                ? `Adding +${OVERTIME_BONUS_SEC}s Overtime & bomb-free start...`
                : activeAdRewardKind === 'blade_trial'
                  ? 'Unlocking your chosen Breeze Blade for 1 run...'
                  : activeAdRewardKind === 'daily_double'
                    ? 'Doubling your Daily Harvest Petal gift...'
                    : activeAdRewardKind === 'double_petals'
                      ? 'Doubling your harvested Garden Petals...'
                      : failReason === 'lives'
                        ? 'Restoring 3 blossom lives & your breeze blade...'
                        : 'Clearing embers & restoring your breeze blade...'}
            </p>

            <div className="w-full h-36 sm:h-40 rounded-2xl border-2 border-[#C9A87C] overflow-hidden relative bg-gradient-to-b from-[#DCEEF2] via-[#F5EBD6] to-[#CFE3BD] shadow-inner mb-4 flex items-center justify-center">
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
                Score: {gameState.score} • {currentThemeSpec.name}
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
                <span>Rewarded Preview</span>
                <span>
                  {adSecondsLeft > 0 ? `Resuming in ${adSecondsLeft}s...` : 'Ready!'}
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
                <span>{adSecondsLeft > 0 ? `Wait ${adSecondsLeft}s` : 'Claim'}</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}
    </div>
  );
}
