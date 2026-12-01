import type {InkRenderStyle} from '../coloringEngine';
import {playgamaBridge} from '../platform/PlaygamaBridge';
import type {
  ColoringUnit,
  PaperGuideMode,
  PaperOrientation,
  SketchMotif,
} from '../templates';
import type {SymmetryMode} from '../coloringEngine';

const DB_NAME = 'hue_studio_db';
const DB_VERSION = 1;
const STORE_DRAFTS = 'drafts';
const STORE_CUSTOM_UNITS = 'custom_units';

export const PROFILE_STORAGE_KEY = 'hue_studio_profile_v1';
export const DRAFT_SUMMARIES_KEY = 'hue_studio_draft_summaries_v1';
export const ACTIVE_CLOUD_DRAFT_KEY = 'hue_studio_active_draft_v1';

export interface ArtworkDraftRecord {
  unitId: string;
  title: string;
  isFreeCanvas: boolean;
  isCustom: boolean;
  orientation: PaperOrientation;
  paperGuide: PaperGuideMode;
  inkStyle: InkRenderStyle;
  sketchMotif: SketchMotif;
  symmetryMode: SymmetryMode;
  coveragePct: number;
  matchingScore: number;
  elapsedSeconds: number;
  strokeCount: number;
  paintDataUrl: string;
  lineArtDataUrl?: string;
  detailArtDataUrl?: string;
  hasCustomInkEdits?: boolean;
  thumbnailDataUrl: string;
  updatedAt: number;
}

export interface DraftSummary {
  unitId: string;
  title: string;
  isFreeCanvas: boolean;
  coveragePct: number;
  matchingScore: number;
  elapsedSeconds: number;
  strokeCount: number;
  thumbnailDataUrl: string;
  updatedAt: number;
}

export interface StudioPreferences {
  inkStyle: InkRenderStyle;
  sketchMotif: SketchMotif;
  stayInsideLines: boolean;
  showRegionHints: boolean;
  isMusicMuted: boolean;
  isSfxMuted: boolean;
  brushSize: number;
  brushOpacity: number;
  zenMode: boolean;
  recentColors: string[];
}

export interface StudioProfileState {
  version: 1;
  lastUnitId: string;
  lastLevel: number;
  totalCumulativeScore: number;
  streakDays: number;
  lastPlayedDate: string;
  dailyCompletedDates: string[];
  updatedAt: number;
  preferences: StudioPreferences;
}

export interface PersistedCustomUnitRecord {
  unit: ColoringUnit;
  paintDataUrl?: string;
  createdAt: number;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyPickUnitIndex(totalUnits: number): number {
  if (totalUnits <= 0) return 0;
  const key = getTodayDateKey();
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % totalUnits;
}

export function createDefaultProfile(
  defaults: Partial<StudioPreferences> = {},
): StudioProfileState {
  return {
    version: 1,
    lastUnitId: 'fox_woodland',
    lastLevel: 1,
    totalCumulativeScore: 0,
    streakDays: 1,
    lastPlayedDate: getTodayDateKey(),
    dailyCompletedDates: [],
    updatedAt: Date.now(),
    preferences: {
      inkStyle: defaults.inkStyle ?? 'storybook',
      sketchMotif: defaults.sketchMotif ?? 'clean',
      stayInsideLines: defaults.stayInsideLines ?? true,
      showRegionHints: defaults.showRegionHints ?? true,
      isMusicMuted: defaults.isMusicMuted ?? false,
      isSfxMuted: defaults.isSfxMuted ?? false,
      brushSize: defaults.brushSize ?? 18,
      brushOpacity: defaults.brushOpacity ?? 1.0,
      zenMode: defaults.zenMode ?? false,
      recentColors: defaults.recentColors ?? [
        '#E86F52',
        '#4A6B65',
        '#E6B34B',
        '#3D9970',
        '#4EA8DE',
        '#FFFEFA',
      ],
    },
  };
}

function toDraftSummary(draft: ArtworkDraftRecord): DraftSummary {
  return {
    unitId: draft.unitId,
    title: draft.title,
    isFreeCanvas: draft.isFreeCanvas,
    coveragePct: draft.coveragePct,
    matchingScore: draft.matchingScore,
    elapsedSeconds: draft.elapsedSeconds,
    strokeCount: draft.strokeCount,
    thumbnailDataUrl: draft.thumbnailDataUrl,
    updatedAt: draft.updatedAt,
  };
}

class StudioSaveManager {
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  private openDb(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
            db.createObjectStore(STORE_DRAFTS, {keyPath: 'unitId'});
          }
          if (!db.objectStoreNames.contains(STORE_CUSTOM_UNITS)) {
            db.createObjectStore(STORE_CUSTOM_UNITS, {keyPath: 'unit.id'});
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  private async idbGet<T>(storeName: string, key: string): Promise<T | null> {
    const db = await this.openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.get(key);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  private async idbPut<T>(storeName: string, value: T): Promise<boolean> {
    const db = await this.openDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.put(value);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  private async idbDelete(storeName: string, key: string): Promise<void> {
    const db = await this.openDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).delete(key);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  private async idbGetAll<T>(storeName: string): Promise<T[]> {
    const db = await this.openDb();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () =>
          resolve(Array.isArray(req.result) ? (req.result as T[]) : []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  public loadLocalProfile(
    defaults: Partial<StudioPreferences> = {},
  ): StudioProfileState {
    const base = createDefaultProfile(defaults);
    try {
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw) as Partial<StudioProfileState>;
      if (!parsed || typeof parsed !== 'object') return base;
      return this.mergeProfiles(base, parsed);
    } catch {
      return base;
    }
  }

  public mergeProfiles(
    local: StudioProfileState,
    incoming: Partial<StudioProfileState>,
  ): StudioProfileState {
    const mergedDaily = Array.from(
      new Set([
        ...(local.dailyCompletedDates ?? []),
        ...(Array.isArray(incoming.dailyCompletedDates)
          ? incoming.dailyCompletedDates
          : []),
      ]),
    ).slice(-60);

    const incomingNewer = (incoming.updatedAt ?? 0) > (local.updatedAt ?? 0);
    const mergedPrefs: StudioPreferences = incomingNewer
      ? {
          ...local.preferences,
          ...(incoming.preferences ?? {}),
        }
      : {
          ...(incoming.preferences ?? {}),
          ...local.preferences,
        };

    return {
      version: 1,
      lastUnitId: incomingNewer
        ? incoming.lastUnitId || local.lastUnitId
        : local.lastUnitId || incoming.lastUnitId || 'fox_woodland',
      lastLevel: incomingNewer
        ? incoming.lastLevel || local.lastLevel
        : local.lastLevel || incoming.lastLevel || 1,
      totalCumulativeScore: Math.max(
        local.totalCumulativeScore ?? 0,
        incoming.totalCumulativeScore ?? 0,
      ),
      streakDays: Math.max(local.streakDays ?? 1, incoming.streakDays ?? 1),
      lastPlayedDate:
        (incoming.lastPlayedDate ?? '') > (local.lastPlayedDate ?? '')
          ? incoming.lastPlayedDate!
          : local.lastPlayedDate,
      dailyCompletedDates: mergedDaily,
      updatedAt: Math.max(local.updatedAt ?? 0, incoming.updatedAt ?? 0),
      preferences: mergedPrefs,
    };
  }

  public saveProfile(profile: StudioProfileState): void {
    const json = JSON.stringify(profile);
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, json);
    } catch {
      // Ignore quota exceeded
    }
    void playgamaBridge.storageSet({[PROFILE_STORAGE_KEY]: json});
  }

  public loadLocalDraftSummaries(): Record<string, DraftSummary> {
    try {
      const raw = window.localStorage.getItem(DRAFT_SUMMARIES_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, DraftSummary>)
        : {};
    } catch {
      return {};
    }
  }

  public saveLocalDraftSummaries(summaries: Record<string, DraftSummary>): void {
    const json = JSON.stringify(summaries);
    try {
      window.localStorage.setItem(DRAFT_SUMMARIES_KEY, json);
    } catch {
      // Strip oldest thumbnails if localStorage tight
      try {
        const compact: Record<string, DraftSummary> = {};
        for (const [k, s] of Object.entries(summaries)) {
          compact[k] = {...s, thumbnailDataUrl: ''};
        }
        window.localStorage.setItem(
          DRAFT_SUMMARIES_KEY,
          JSON.stringify(compact),
        );
      } catch {
        // Ignore
      }
    }
    void playgamaBridge.storageSet({[DRAFT_SUMMARIES_KEY]: json});
  }

  public async saveDraft(
    draft: ArtworkDraftRecord,
    summaries: Record<string, DraftSummary>,
  ): Promise<Record<string, DraftSummary>> {
    const nextSummaries: Record<string, DraftSummary> = {
      ...summaries,
      [draft.unitId]: toDraftSummary(draft),
    };

    const storedInIdb = await this.idbPut(STORE_DRAFTS, draft);

    // Always mirror latest active draft (and fallback if IDB unavailable)
    const draftJson = JSON.stringify(draft);
    if (draftJson.length <= 320_000 || !storedInIdb) {
      try {
        window.localStorage.setItem(ACTIVE_CLOUD_DRAFT_KEY, draftJson);
      } catch {
        // Ignore quota limits on secondary mirror
      }
      if (draftJson.length <= 240_000) {
        void playgamaBridge.storageSet({[ACTIVE_CLOUD_DRAFT_KEY]: draftJson});
      }
    }

    this.saveLocalDraftSummaries(nextSummaries);
    return nextSummaries;
  }

  public async loadDraft(unitId: string): Promise<ArtworkDraftRecord | null> {
    const fromIdb = await this.idbGet<ArtworkDraftRecord>(STORE_DRAFTS, unitId);
    if (fromIdb) return fromIdb;

    try {
      const activeRaw = window.localStorage.getItem(ACTIVE_CLOUD_DRAFT_KEY);
      if (activeRaw) {
        const parsed = JSON.parse(activeRaw) as ArtworkDraftRecord;
        if (parsed && parsed.unitId === unitId) return parsed;
      }
    } catch {
      // Ignore parse error
    }
    return null;
  }

  public async deleteDraft(
    unitId: string,
    summaries: Record<string, DraftSummary>,
  ): Promise<Record<string, DraftSummary>> {
    await this.idbDelete(STORE_DRAFTS, unitId);
    try {
      const activeRaw = window.localStorage.getItem(ACTIVE_CLOUD_DRAFT_KEY);
      if (activeRaw) {
        const parsed = JSON.parse(activeRaw) as ArtworkDraftRecord;
        if (parsed?.unitId === unitId) {
          window.localStorage.removeItem(ACTIVE_CLOUD_DRAFT_KEY);
          void playgamaBridge.storageSet({[ACTIVE_CLOUD_DRAFT_KEY]: ''});
        }
      }
    } catch {
      // Ignore
    }

    const nextSummaries = {...summaries};
    delete nextSummaries[unitId];
    this.saveLocalDraftSummaries(nextSummaries);
    return nextSummaries;
  }

  public async saveCustomUnit(unit: ColoringUnit): Promise<void> {
    const rec: PersistedCustomUnitRecord = {
      unit,
      createdAt: Date.now(),
    };
    await this.idbPut(STORE_CUSTOM_UNITS, rec);
  }

  public async loadAllCustomUnits(): Promise<ColoringUnit[]> {
    const rows = await this.idbGetAll<PersistedCustomUnitRecord>(
      STORE_CUSTOM_UNITS,
    );
    return rows
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
      .map((r) => r.unit)
      .slice(0, 12);
  }

  public async syncFromCloudAndLocal(
    currentProfile: StudioProfileState,
    currentSummaries: Record<string, DraftSummary>,
  ): Promise<{
    profile: StudioProfileState;
    summaries: Record<string, DraftSummary>;
  }> {
    let profile = currentProfile;
    let summaries = {...currentSummaries};

    // Hydrate summaries from IndexedDB so all IDB drafts show accurate WIP state
    const idbDrafts = await this.idbGetAll<ArtworkDraftRecord>(STORE_DRAFTS);
    for (const d of idbDrafts) {
      const existing = summaries[d.unitId];
      if (!existing || d.updatedAt >= existing.updatedAt) {
        summaries[d.unitId] = toDraftSummary(d);
      }
    }

    // Hydrate from Playgama cloud storage
    const cloud = await playgamaBridge.storageGet([
      PROFILE_STORAGE_KEY,
      DRAFT_SUMMARIES_KEY,
      ACTIVE_CLOUD_DRAFT_KEY,
    ]);

    if (cloud[PROFILE_STORAGE_KEY]) {
      try {
        const remoteProfile = JSON.parse(
          cloud[PROFILE_STORAGE_KEY],
        ) as Partial<StudioProfileState>;
        profile = this.mergeProfiles(profile, remoteProfile);
      } catch {
        // Ignore malformed cloud profile
      }
    }

    if (cloud[DRAFT_SUMMARIES_KEY]) {
      try {
        const remoteSummaries = JSON.parse(
          cloud[DRAFT_SUMMARIES_KEY],
        ) as Record<string, DraftSummary>;
        if (remoteSummaries && typeof remoteSummaries === 'object') {
          for (const [k, s] of Object.entries(remoteSummaries)) {
            const ex = summaries[k];
            if (!ex || s.updatedAt > ex.updatedAt) {
              summaries[k] = s;
            }
          }
        }
      } catch {
        // Ignore malformed cloud summaries
      }
    }

    if (cloud[ACTIVE_CLOUD_DRAFT_KEY]) {
      try {
        const remoteDraft = JSON.parse(
          cloud[ACTIVE_CLOUD_DRAFT_KEY],
        ) as ArtworkDraftRecord;
        if (remoteDraft && remoteDraft.unitId) {
          const localDraft = await this.idbGet<ArtworkDraftRecord>(
            STORE_DRAFTS,
            remoteDraft.unitId,
          );
          if (!localDraft || remoteDraft.updatedAt > localDraft.updatedAt) {
            await this.idbPut(STORE_DRAFTS, remoteDraft);
            summaries[remoteDraft.unitId] = toDraftSummary(remoteDraft);
          }
        }
      } catch {
        // Ignore malformed active cloud draft
      }
    }

    return {profile, summaries};
  }

  public async clearAllProgress(): Promise<void> {
    try {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
      window.localStorage.removeItem(DRAFT_SUMMARIES_KEY);
      window.localStorage.removeItem(ACTIVE_CLOUD_DRAFT_KEY);
    } catch {
      // Ignore
    }
    const db = await this.openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(
            [STORE_DRAFTS, STORE_CUSTOM_UNITS],
            'readwrite',
          );
          tx.objectStore(STORE_DRAFTS).clear();
          tx.objectStore(STORE_CUSTOM_UNITS).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
  }
}

export const studioSaveManager = new StudioSaveManager();
