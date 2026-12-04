import type {GameMode, PowerFruitKind} from './types.ts';

export function clampValue(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes responsive scale for fruits, bombs, power-ups, and trails across mobile & desktop.
 */
export function getResponsiveEntityScale(vw: number, vh: number): number {
  return clampValue(Math.min(vw, vh) / 600, 0.86, 1.3);
}

/**
 * Scales base gravity with viewport height so parabolic flight arcs stay gentle and readable.
 */
export function getEffectiveGravity(baseGravity: number, vh: number): number {
  const heightFactor = clampValue(vh / 768, 0.62, 1.05);
  return baseGravity * heightFactor;
}

/**
 * Returns early-run time dilation factor (0.76x -> 1.0x across the first 12s)
 * so opening fruits hang comfortably in view without shrinking their apex.
 */
export function computeEarlyPaceScale(elapsedSec: number): number {
  if (elapsedSec >= 12) return 1.0;
  return 0.76 + 0.24 * clampValue(elapsedSec / 12, 0, 1);
}

/**
 * Lateral side-throws are disabled during opening warm-up to prevent instant misses.
 */
export function canSpawnSideFruit(
  mode: GameMode,
  elapsedSec: number,
  score: number,
): boolean {
  return elapsedSec >= 14 && (mode !== 'classic' || score >= 20);
}

/**
 * Hard cap on simultaneous normal/bomb airborne items so mobile and desktop stages
 * never flood into an unsliceable swarm during multi-minute sessions.
 */
export function getMaxAirborneCap(
  vw: number,
  vh: number,
  mode: GameMode,
  isFrostActive: boolean,
): number {
  const isCompact = vw < 640 || Math.min(vw, vh) < 520;
  if (isCompact) {
    if (isFrostActive) return mode === 'arcade' ? 4 : 3;
    return mode === 'arcade' ? 6 : 5;
  }
  if (isFrostActive) return mode === 'arcade' ? 5 : 4;
  return mode === 'arcade' ? 8 : 7;
}

/**
 * Caps active Frenzy fruits simultaneously on screen so bonus storms stay clean on mobile.
 */
export function getMaxFrenzyAirborneCap(vw: number, vh: number): number {
  const isCompact = vw < 640 || Math.min(vw, vh) < 520;
  return isCompact ? 6 : 8;
}

/**
 * Balanced wave count over long 5+ minute runs: rhythmic 1..4 normal items,
 * or 4..5 synchronized fruits during bomb-free Garden Gust bonus waves.
 */
export function computeWaveFruitCount(
  mode: GameMode,
  elapsedSec: number,
  score: number,
  isGustWave = false,
  rand: () => number = Math.random,
): number {
  if (isGustWave) {
    return 4 + (score >= 160 && rand() < 0.4 ? 1 : 0);
  }
  const difficultyTier = Math.min(6, Math.floor(score / 75));
  if (mode === 'zen') {
    return 2 + Math.floor(rand() * (elapsedSec < 8 ? 2 : 3));
  }
  if (mode === 'arcade') {
    return elapsedSec < 6
      ? 2 + Math.floor(rand() * 2)
      : 3 + Math.floor(rand() * (elapsedSec > 25 ? 3 : 2));
  }
  if (elapsedSec < 5) {
    return 1 + Math.floor(rand() * 2);
  }
  if (elapsedSec < 14) {
    return 2 + Math.floor(rand() * 2);
  }
  return 2 + Math.floor(rand() * (2 + Math.min(1, Math.floor(difficultyTier / 3))));
}

/**
 * Maintains comfortable wave spacing even past 5 minutes (`score >= 500`)
 * so waves do not stack faster than fruit airtime.
 */
export function computeNextWaveInterval(
  mode: GameMode,
  baseInterval: number,
  score: number,
  elapsedSec: number,
  rand: () => number = Math.random,
): number {
  const speedUp = Math.min(0.6, score / 420);
  const earlyGapBonus = elapsedSec < 12 ? 0.35 * (1 - elapsedSec / 12) : 0;
  const raw =
    mode === 'zen'
      ? Math.max(1.45, baseInterval - speedUp * 0.35) + rand() * 0.35
      : mode === 'arcade'
        ? Math.max(1.2, baseInterval - 0.5) + rand() * 0.3
        : Math.max(1.45, baseInterval - speedUp) + rand() * 0.45;
  return raw + earlyGapBonus;
}

/**
 * Produces evenly separated shuffled horizontal lane fractions across [0.16..0.84]
 * so fruits fan cleanly instead of overlapping bombs at identical coordinates.
 */
export function computeLaneFractions(
  count: number,
  rand: () => number = Math.random,
): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0.32 + rand() * 0.36];
  const minLane = 0.16;
  const maxLane = 0.84;
  const span = maxLane - minLane;
  const lanes: number[] = [];
  const step = span / count;
  for (let i = 0; i < count; i++) {
    const center = minLane + step * (i + 0.5);
    const jitter = (rand() - 0.5) * step * 0.5;
    lanes.push(clampValue(center + jitter, minLane, maxLane));
  }
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = lanes[i];
    lanes[i] = lanes[j];
    lanes[j] = tmp;
  }
  return lanes;
}

export interface WaveHoldInput {
  frenzyTimer: number;
  frenzyCooldownTimer: number;
  hasLotusActive: boolean;
  lotusCooldownTimer: number;
  pendingQueueCount: number;
  activeNormalCount: number;
  maxAirborneCap: number;
}

/**
 * Unified Wave Conductor: prevents normal waves from piling onto Frenzy, cool-time,
 * Lotus events, staggered queues, or an already-busy viewport.
 * Leaves comfortable headroom (maxAirborneCap - 3) before queuing a new multi-fruit wave.
 */
export function shouldHoldWaveSpawn(input: WaveHoldInput): boolean {
  const readyThreshold = Math.max(1, input.maxAirborneCap - 3);
  return (
    input.frenzyTimer > 0 ||
    input.frenzyCooldownTimer > 0 ||
    input.hasLotusActive ||
    input.lotusCooldownTimer > 0 ||
    input.pendingQueueCount > 0 ||
    input.activeNormalCount > readyThreshold
  );
}

export interface SpawnKinematicsInput {
  vw: number;
  vh: number;
  entityW: number;
  entityH: number;
  baseGravity: number;
  fromSide?: 'left' | 'right';
  laneFraction?: number;
  rand?: () => number;
}

export interface SpawnKinematicsResult {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
}

export function computeFruitSpawnKinematics(
  input: SpawnKinematicsInput,
): SpawnKinematicsResult {
  const {vw, vh, entityW, entityH, baseGravity, fromSide, laneFraction} = input;
  const rand = input.rand ?? Math.random;
  const gravity = getEffectiveGravity(baseGravity, vh);

  if (fromSide) {
    const fromLeft = fromSide === 'left';
    const x = fromLeft ? -entityW * 0.15 : vw + entityW * 0.15;
    const y = vh * (0.58 + rand() * 0.16);
    const peakY = vh * (0.14 + rand() * 0.16);
    const riseDist = Math.max(140, y - peakY);
    const vy = -Math.sqrt(2 * gravity * riseDist);
    const timeToPeak = Math.abs(vy) / gravity;
    const targetX = vw * (fromLeft ? 0.36 + rand() * 0.18 : 0.46 + rand() * 0.18);
    const maxSideVx = Math.min(300, vw * 0.42);
    const vx = clampValue(
      (targetX - x) / Math.max(0.95, timeToPeak),
      -maxSideVx,
      maxSideVx,
    );
    return {x, y, vx, vy, gravity};
  }

  const safeMargin = Math.min(vw * 0.15, 110);
  const spawnSpan = Math.max(40, vw - safeMargin * 2);
  const x =
    typeof laneFraction === 'number'
      ? clampValue(vw * laneFraction, safeMargin, vw - safeMargin)
      : safeMargin + rand() * spawnSpan;
  const y = vh + entityH * 0.45;
  const peakY = vh * (0.14 + rand() * 0.24);
  const targetPeakHeight = Math.max(180, vh - peakY + entityH * 0.45);
  const vy = -Math.sqrt(2 * gravity * targetPeakHeight);
  const totalFlight = (2 * Math.abs(vy)) / gravity;
  const maxDrift = Math.min(260, vw * 0.38);
  const targetLandX = clampValue(
    x + (rand() - 0.5) * maxDrift,
    safeMargin,
    vw - safeMargin,
  );
  const vx = (targetLandX - x) / Math.max(0.85, totalFlight);
  return {x, y, vx, vy, gravity};
}

export interface MissCheckItem {
  isBomb: boolean;
  kind: string;
  powerKind?: PowerFruitKind;
  peakReached: boolean;
  noLifeLoss?: boolean;
}

/**
 * Bonus fruits from Starfruit Frenzy / Breeze Fever (noLifeLoss) never penalize Classic lives,
 * even if they fall off-screen after the Frenzy timer and cool-down period finish.
 */
export function shouldDeductLifeOnMiss(
  item: MissCheckItem,
  mode: GameMode,
  missedGraceTimer: number,
): boolean {
  return (
    mode === 'classic' &&
    !item.isBomb &&
    !item.powerKind &&
    !item.noLifeLoss &&
    item.kind !== 'golden' &&
    item.peakReached &&
    missedGraceTimer <= 0
  );
}

export interface FrenzyStepInput {
  frenzyTimer: number;
  frenzyCooldownTimer: number;
  frenzyWaveTimer: number;
  deltaTime: number;
  cooldownDurationSec: number;
  waveIntervalSec?: number;
  stageIsEmpty?: boolean;
}

export interface FrenzyStepResult {
  nextFrenzyTimer: number;
  nextFrenzyCooldownTimer: number;
  nextFrenzyWaveTimer: number;
  spawnFrenzyPair: boolean;
  justEndedFrenzy: boolean;
  justFinishedCooldown: boolean;
  holdNormalWaves: boolean;
}

/**
 * Advances active Frenzy storm -> post-Frenzy cool-down phase before resuming normal waves.
 */
export function stepFrenzyLifecycle(
  input: FrenzyStepInput,
): FrenzyStepResult {
  const {
    frenzyTimer,
    frenzyCooldownTimer,
    frenzyWaveTimer,
    deltaTime,
    cooldownDurationSec,
    waveIntervalSec = 0.56,
  } = input;

  if (frenzyTimer > 0) {
    const nextFrenzyTimer = Math.max(0, frenzyTimer - deltaTime);
    if (nextFrenzyTimer > 0) {
      const nextWave = frenzyWaveTimer - deltaTime;
      const spawnFrenzyPair = nextWave <= 0;
      return {
        nextFrenzyTimer,
        nextFrenzyCooldownTimer: 0,
        nextFrenzyWaveTimer: spawnFrenzyPair ? waveIntervalSec : nextWave,
        spawnFrenzyPair,
        justEndedFrenzy: false,
        justFinishedCooldown: false,
        holdNormalWaves: true,
      };
    }

    // Frenzy burst just completed: enter cool-time settle window
    return {
      nextFrenzyTimer: 0,
      nextFrenzyCooldownTimer: cooldownDurationSec,
      nextFrenzyWaveTimer: 0,
      spawnFrenzyPair: false,
      justEndedFrenzy: true,
      justFinishedCooldown: false,
      holdNormalWaves: true,
    };
  }

  if (frenzyCooldownTimer > 0) {
    const cooldownRate = input.stageIsEmpty ? 3.2 : 1.0;
    const nextCooldown = Math.max(0, frenzyCooldownTimer - deltaTime * cooldownRate);
    return {
      nextFrenzyTimer: 0,
      nextFrenzyCooldownTimer: nextCooldown,
      nextFrenzyWaveTimer: 0,
      spawnFrenzyPair: false,
      justEndedFrenzy: false,
      justFinishedCooldown: nextCooldown <= 0,
      holdNormalWaves: nextCooldown > 0,
    };
  }

  return {
    nextFrenzyTimer: 0,
    nextFrenzyCooldownTimer: 0,
    nextFrenzyWaveTimer: 0,
    spawnFrenzyPair: false,
    justEndedFrenzy: false,
    justFinishedCooldown: false,
    holdNormalWaves: false,
  };
}
