import {CLOUD_SAVE_KEY, STORAGE_KEYS, type QualityMode} from '../constants';
import {
  isRunningInHostedPortal,
  loadCloudStorage,
  saveCloudStorage,
} from '../services/playgamaBridge';
import {BLADE_CATALOG} from './blades';
import {
  createInitialMissions,
  getMissionDef,
  replenishCompletedMissions,
} from './missions';
import type {BladeId, MissionProgress, PlayerSaveData} from './types';

const VALID_BLADE_IDS = new Set<string>(BLADE_CATALOG.map((b) => b.id));

export function createDefaultSaveData(): PlayerSaveData {
  return {
    classicBest: 0,
    arcadeBest: 0,
    zenBest: 0,
    petals: 0,
    unlockedBlades: ['morning_mist'],
    selectedBlade: 'morning_mist',
    hapticsEnabled: true,
    qualityMode: 'auto',
    totalSlices: 0,
    missions: createInitialMissions(),
    unlockedAchievements: [],
    lastDailyClaimDay: '',
    dailyStreak: 0,
  };
}

function readLegacyLocalValue(key: string): string | null {
  if (isRunningInHostedPortal()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function normalizeSaveData(raw: unknown): PlayerSaveData {
  const defaults = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;

  const num = (v: unknown, fallback = 0): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0
      ? Math.floor(v)
      : fallback;

  const unlockedRaw = Array.isArray(obj.unlockedBlades)
    ? obj.unlockedBlades.filter(
        (id): id is BladeId => typeof id === 'string' && VALID_BLADE_IDS.has(id),
      )
    : [];
  const unlockedSet = new Set<BladeId>(['morning_mist', ...unlockedRaw]);

  const selectedBlade =
    typeof obj.selectedBlade === 'string' &&
    unlockedSet.has(obj.selectedBlade as BladeId)
      ? (obj.selectedBlade as BladeId)
      : 'morning_mist';

  const qualityMode: QualityMode =
    obj.qualityMode === 'auto' ||
    obj.qualityMode === 'high' ||
    obj.qualityMode === 'smooth'
      ? obj.qualityMode
      : 'auto';

  const missionsRaw = Array.isArray(obj.missions)
    ? obj.missions
        .filter(
          (m): m is MissionProgress =>
            Boolean(m) &&
            typeof m === 'object' &&
            typeof (m as MissionProgress).id === 'string' &&
            Boolean(getMissionDef((m as MissionProgress).id)),
        )
        .map((m) => ({
          id: m.id,
          progress: num(m.progress),
          completed: Boolean(m.completed),
        }))
    : [];

  const missions =
    missionsRaw.length >= 3
      ? missionsRaw.slice(0, 3)
      : replenishCompletedMissions(missionsRaw);

  const unlockedAchievements = Array.isArray(obj.unlockedAchievements)
    ? obj.unlockedAchievements.filter((a): a is string => typeof a === 'string')
    : [];

  const lastDailyClaimDay =
    typeof obj.lastDailyClaimDay === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(obj.lastDailyClaimDay)
      ? obj.lastDailyClaimDay
      : '';

  return {
    classicBest: num(obj.classicBest),
    arcadeBest: num(obj.arcadeBest),
    zenBest: num(obj.zenBest),
    petals: num(obj.petals),
    unlockedBlades: Array.from(unlockedSet),
    selectedBlade,
    hapticsEnabled:
      typeof obj.hapticsEnabled === 'boolean' ? obj.hapticsEnabled : true,
    qualityMode,
    totalSlices: num(obj.totalSlices),
    missions,
    unlockedAchievements,
    lastDailyClaimDay,
    dailyStreak: num(obj.dailyStreak),
  };
}

export async function hydrateSaveData(): Promise<PlayerSaveData> {
  const cloudMap = await loadCloudStorage([CLOUD_SAVE_KEY]);
  let data = normalizeSaveData(cloudMap[CLOUD_SAVE_KEY]);

  // Migrate legacy standalone localStorage keys if present
  if (!isRunningInHostedPortal()) {
    const legacyClassic = Number(readLegacyLocalValue(STORAGE_KEYS.classicBest) || 0);
    const legacyZen = Number(readLegacyLocalValue(STORAGE_KEYS.zenBest) || 0);
    const legacyHaptics = readLegacyLocalValue(STORAGE_KEYS.hapticsEnabled);
    const legacyQual = readLegacyLocalValue(STORAGE_KEYS.qualityMode);

    if (Number.isFinite(legacyClassic) && legacyClassic > data.classicBest) {
      data.classicBest = Math.floor(legacyClassic);
    }
    if (Number.isFinite(legacyZen) && legacyZen > data.zenBest) {
      data.zenBest = Math.floor(legacyZen);
    }
    if (legacyHaptics === 'false' || legacyHaptics === 'true') {
      data.hapticsEnabled = legacyHaptics === 'true';
    }
    if (
      legacyQual === 'auto' ||
      legacyQual === 'high' ||
      legacyQual === 'smooth'
    ) {
      data.qualityMode = legacyQual;
    }
  }

  return data;
}

export async function persistSaveData(data: PlayerSaveData): Promise<void> {
  await saveCloudStorage({[CLOUD_SAVE_KEY]: data});
}

export interface MissionStepResult {
  missions: MissionProgress[];
  newlyCompleted: Array<{title: string; rewardPetals: number}>;
}

export function applyMissionEvent(
  current: MissionProgress[],
  event: {
    slicesDelta?: number;
    perfectsDelta?: number;
    specialDelta?: number;
    comboCount?: number;
    runScore?: number;
  },
): MissionStepResult {
  const newlyCompleted: Array<{title: string; rewardPetals: number}> = [];
  const next = current.map((m) => {
    if (m.completed) return m;
    const def = getMissionDef(m.id);
    if (!def) return m;

    let nextProgress = m.progress;
    if (def.metric === 'slices' && event.slicesDelta) {
      nextProgress += event.slicesDelta;
    } else if (def.metric === 'perfects' && event.perfectsDelta) {
      nextProgress += event.perfectsDelta;
    } else if (def.metric === 'special' && event.specialDelta) {
      nextProgress += event.specialDelta;
    } else if (def.metric === 'combo' && event.comboCount) {
      nextProgress = Math.max(nextProgress, event.comboCount);
    } else if (def.metric === 'score_run' && event.runScore) {
      nextProgress = Math.max(nextProgress, event.runScore);
    }

    const done = nextProgress >= def.target;
    if (done && !m.completed) {
      newlyCompleted.push({
        title: def.title,
        rewardPetals: def.rewardPetals,
      });
    }
    return {
      ...m,
      progress: Math.min(def.target, nextProgress),
      completed: done,
    };
  });

  return {missions: next, newlyCompleted};
}
