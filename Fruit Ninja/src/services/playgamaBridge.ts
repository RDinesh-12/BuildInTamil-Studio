/**
 * Playgama Bridge v2 SDK Integration Module for Fruit Breeze.
 *
 * Handles:
 * - Safe idempotent `bridge.initialize()` before SDK/storage/readiness calls
 * - Platform lifecycle state (`isAudioEnabled`, `isPaused`, `audio_state_changed`,
 *   `pause_state_changed`, `visibility_state_changed`) + browser fallback listeners
 * - Cloud/platform storage (`bridge.storage.get` / `set`) with localStorage fallback
 *   only when running standalone outside portals
 * - Rewarded, Interstitial, and Banner advertisements via Bridge v2 events
 * - Balanced `game_ready`, `gameplay_started`, and `gameplay_stopped` messaging
 * - Leaderboards, Achievements, Social Share, Safe Area insets, and Platform Language
 */

import type {LeaderboardRow} from '../game/types';

export type PlaygamaRewardedState =
  | 'loading'
  | 'opened'
  | 'rewarded'
  | 'closed'
  | 'failed';

export type PlaygamaInterstitialState =
  | 'loading'
  | 'opened'
  | 'closed'
  | 'failed';

export type PlaygamaPlatformMessage =
  | 'game_ready'
  | 'gameplay_started'
  | 'gameplay_stopped'
  | 'in_game_loading_started'
  | 'in_game_loading_stopped'
  | 'player_got_achievement';

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PlatformLifecycleState {
  audioEnabled: boolean;
  paused: boolean;
  hidden: boolean;
}

export interface RewardedAdResult {
  rewarded: boolean;
  usedNativeSdk: boolean;
}

export interface ShowRewardedAdOptions {
  placementId?: string;
  onFallbackStart?: () => Promise<boolean>;
  onAudioPause?: () => void;
  onAudioResume?: () => void;
}

type FallbackRewardedHandler = () => Promise<boolean>;
type LifecycleListener = (state: PlatformLifecycleState) => void;

const LOCAL_FALLBACK_PREFIX = 'fruit_breeze_pg_fallback_';

let initPromise: Promise<boolean> | null = null;
let bridgeInitializedOk = false;
let listenersAttached = false;
let gameReadySent = false;
let gameplayActive = false;
let rewardedAdInFlight = false;
let interstitialInFlight = false;
let bannerShown = false;
let lastLoadingPercent = 0;
let registeredFallbackHandler: FallbackRewardedHandler | null = null;

const lifecycleState: PlatformLifecycleState = {
  audioEnabled: true,
  paused: false,
  hidden: typeof document !== 'undefined' ? document.hidden : false,
};
const lifecycleListeners = new Set<LifecycleListener>();

function getBridge(): any | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as {bridge?: any; playgamaBridge?: any}).bridge ??
    (window as unknown as {playgamaBridge?: any}).playgamaBridge;
}

function getInitializedBridge(): any | undefined {
  const bridge = getBridge();
  if (!bridge || (!bridgeInitializedOk && !bridge.isInitialized)) {
    return undefined;
  }
  return bridge;
}

function emitLifecycle(): void {
  const snapshot: PlatformLifecycleState = {...lifecycleState};
  lifecycleListeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Ignore listener errors
    }
  });
}

function syncAudioEventsToWindow(): void {
  if (typeof window === 'undefined') return;
  const muted = !lifecycleState.audioEnabled || lifecycleState.hidden;
  window.dispatchEvent(
    new CustomEvent('playgama-audio-state', {
      detail: {enabled: !muted, muted},
    }),
  );
}

function attachPlatformEventListeners(): void {
  if (listenersAttached) return;
  listenersAttached = true;

  const bridge = getInitializedBridge();
  const platform = bridge?.platform;

  if (platform) {
    if (typeof platform.isAudioEnabled === 'boolean') {
      lifecycleState.audioEnabled = platform.isAudioEnabled;
    }
    if (typeof platform.isPaused === 'boolean') {
      lifecycleState.paused = platform.isPaused;
    }

    if (typeof platform.on === 'function') {
      platform.on('audio_state_changed', (isEnabled: unknown) => {
        lifecycleState.audioEnabled = Boolean(isEnabled);
        syncAudioEventsToWindow();
        emitLifecycle();
      });

      platform.on('pause_state_changed', (isPaused: unknown) => {
        lifecycleState.paused = Boolean(isPaused);
        emitLifecycle();
      });

      platform.on('visibility_state_changed', (vis: unknown) => {
        const isHidden = vis === 'hidden';
        lifecycleState.hidden = isHidden;
        if (isHidden) {
          lifecycleState.paused = true;
        }
        syncAudioEventsToWindow();
        emitLifecycle();
      });
    }
  }

  if (typeof document !== 'undefined') {
    const handleVisibility = () => {
      const hidden = document.visibilityState === 'hidden';
      lifecycleState.hidden = hidden;
      if (hidden) {
        lifecycleState.paused = true;
      } else if (platform && typeof platform.isPaused === 'boolean') {
        lifecycleState.paused = platform.isPaused;
      } else {
        lifecycleState.paused = false;
      }
      syncAudioEventsToWindow();
      emitLifecycle();
    };
    document.addEventListener('visibilitychange', handleVisibility);
  }

  syncAudioEventsToWindow();
  emitLifecycle();
}

export function subscribePlatformLifecycle(
  listener: LifecycleListener,
): () => void {
  lifecycleListeners.add(listener);
  listener({...lifecycleState});
  return () => {
    lifecycleListeners.delete(listener);
  };
}

export function getPlatformLifecycleState(): PlatformLifecycleState {
  return {...lifecycleState};
}

export function registerFallbackRewardedAd(
  handler: FallbackRewardedHandler,
): () => void {
  registeredFallbackHandler = handler;
  return () => {
    if (registeredFallbackHandler === handler) {
      registeredFallbackHandler = null;
    }
  };
}

export function isRunningInHostedPortal(): boolean {
  const id = getInitializedBridge()?.platform?.id;
  return Boolean(id && id !== 'standalone' && id !== 'mock');
}

export function initPlaygamaBridge(gameVersion?: string): Promise<boolean> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const bridge = getBridge();
    if (!bridge) {
      attachPlatformEventListeners();
      return false;
    }
    try {
      if (gameVersion) {
        bridge.gameVersion = gameVersion;
      }
      if (!bridge.isInitialized && typeof bridge.initialize === 'function') {
        await bridge.initialize();
      }
      bridgeInitializedOk = Boolean(bridge.isInitialized);
      if (bridgeInitializedOk && gameVersion) {
        bridge.gameVersion = gameVersion;
      }
      if (bridgeInitializedOk && lastLoadingPercent > 0) {
        setGameLoadingProgress(lastLoadingPercent);
      }
      attachPlatformEventListeners();
      return bridgeInitializedOk;
    } catch (err) {
      console.warn('[PlaygamaBridge] Failed to initialize bridge:', err);
      attachPlatformEventListeners();
      return false;
    }
  })();

  return initPromise;
}

export function setGameLoadingProgress(percent: number): void {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  lastLoadingPercent = Math.max(lastLoadingPercent, clamped);
  const bridge = getInitializedBridge();
  if (!bridge || typeof bridge.setGameLoadingProgress !== 'function') return;
  try {
    bridge.setGameLoadingProgress(lastLoadingPercent);
  } catch {
    // Ignore progress reporting errors
  }
}

export function getPlatformLanguage(): string {
  const lang = getInitializedBridge()?.platform?.language;
  if (typeof lang === 'string' && lang.trim().length > 0) {
    return lang.trim();
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language;
  }
  return 'en';
}

export function getPlatformSafeArea(): SafeAreaInsets {
  const sa = getInitializedBridge()?.device?.safeArea;
  if (sa && typeof sa === 'object') {
    return {
      top: Number(sa.top) || 0,
      right: Number(sa.right) || 0,
      bottom: Number(sa.bottom) || 0,
      left: Number(sa.left) || 0,
    };
  }
  return {top: 0, right: 0, bottom: 0, left: 0};
}

function sendPlatformMessage(message: PlaygamaPlatformMessage): void {
  const platform = getInitializedBridge()?.platform;
  if (!platform || typeof platform.sendMessage !== 'function') return;
  try {
    const maybePromise = platform.sendMessage(message);
    if (maybePromise && typeof maybePromise.catch === 'function') {
      maybePromise.catch(() => {});
    }
  } catch {
    // Ignore host platform messaging errors
  }
}

export function notifyGameReady(): void {
  if (gameReadySent) return;
  const bridge = getInitializedBridge();
  if (!bridge) return;
  gameReadySent = true;
  sendPlatformMessage('game_ready');
}

export function notifyGameplayStarted(): void {
  if (gameplayActive) return;
  gameplayActive = true;
  sendPlatformMessage('gameplay_started');
}

export function notifyGameplayStopped(): void {
  if (!gameplayActive) return;
  gameplayActive = false;
  sendPlatformMessage('gameplay_stopped');
}

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(`${LOCAL_FALLBACK_PREFIX}${key}`);
    if (raw === null) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(
      `${LOCAL_FALLBACK_PREFIX}${key}`,
      JSON.stringify(value),
    );
  } catch {
    // Ignore private mode / quota errors
  }
}

export async function loadCloudStorage(
  keys: string[],
): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  if (keys.length === 0) return result;

  await initPlaygamaBridge();
  const bridge = getBridge();
  const storage = bridge?.storage;

  if (bridge?.isInitialized && storage && typeof storage.get === 'function') {
    try {
      const raw = await storage.get(keys, true);
      if (Array.isArray(raw)) {
        keys.forEach((key, idx) => {
          const val = raw[idx];
          if (val !== undefined && val !== null) {
            result[key] = val;
          }
        });
        return result;
      }
      if (raw && typeof raw === 'object') {
        for (const key of keys) {
          const val = (raw as Record<string, unknown>)[key];
          if (val !== undefined && val !== null) {
            result[key] = val;
          }
        }
        return result;
      }
    } catch (err) {
      console.warn('[PlaygamaBridge] storage.get failed, using fallback:', err);
    }
  }

  for (const key of keys) {
    const val = readLocalFallback(key);
    if (val !== undefined) {
      result[key] = val;
    }
  }
  return result;
}

export async function saveCloudStorage(
  entries: Record<string, unknown>,
): Promise<void> {
  const keys = Object.keys(entries);
  if (keys.length === 0) return;
  const values = keys.map((k) => entries[k]);

  await initPlaygamaBridge();
  const bridge = getBridge();
  const storage = bridge?.storage;

  if (bridge?.isInitialized && storage && typeof storage.set === 'function') {
    try {
      await storage.set(keys, values);
      return;
    } catch (err) {
      console.warn('[PlaygamaBridge] storage.set failed:', err);
    }
  }

  if (!isRunningInHostedPortal()) {
    keys.forEach((k, idx) => writeLocalFallback(k, values[idx]));
  }
}

export function isNativeRewardedAvailable(): boolean {
  const adv = getInitializedBridge()?.advertisement;
  return Boolean(
    adv &&
      typeof adv.showRewarded === 'function' &&
      adv.isRewardedSupported === true,
  );
}

export function canOfferRewardedAd(): boolean {
  if (isRunningInHostedPortal()) {
    return isNativeRewardedAvailable();
  }
  return true;
}

export async function showRewardedAd(
  options: ShowRewardedAdOptions = {},
): Promise<RewardedAdResult> {
  if (rewardedAdInFlight) {
    return {rewarded: false, usedNativeSdk: isNativeRewardedAvailable()};
  }

  rewardedAdInFlight = true;
  const {placementId, onFallbackStart, onAudioPause, onAudioResume} = options;

  try {
    await initPlaygamaBridge();
    const bridge = getBridge();
    const adv = bridge?.advertisement;

    if (isNativeRewardedAvailable() && adv) {
      onAudioPause?.();

      const rewarded = await new Promise<boolean>((resolve) => {
        let settled = false;
        let gotReward = false;

        const cleanup = () => {
          if (typeof adv.off === 'function') {
            try {
              adv.off('rewarded_state_changed', handleStateChange);
            } catch {
              // Ignore listener detach errors
            }
          }
        };

        const finish = (didReward: boolean) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(didReward);
        };

        const handleStateChange = (state: string) => {
          if (state === 'opened' || state === 'loading') {
            onAudioPause?.();
          } else if (state === 'rewarded') {
            gotReward = true;
          } else if (state === 'closed') {
            finish(gotReward);
          } else if (state === 'failed') {
            finish(false);
          }
        };

        try {
          if (typeof adv.on === 'function') {
            adv.on('rewarded_state_changed', handleStateChange);
          }
          adv.showRewarded(placementId);
          if (typeof adv.on !== 'function') {
            finish(false);
          }
        } catch {
          finish(false);
        }
      });

      onAudioResume?.();
      return {rewarded, usedNativeSdk: true};
    }

    if (isRunningInHostedPortal()) {
      return {rewarded: false, usedNativeSdk: true};
    }

    const fallbackRunner = onFallbackStart ?? registeredFallbackHandler;
    if (fallbackRunner) {
      onAudioPause?.();
      const rewarded = await fallbackRunner();
      onAudioResume?.();
      return {rewarded, usedNativeSdk: false};
    }

    return {rewarded: false, usedNativeSdk: false};
  } finally {
    rewardedAdInFlight = false;
  }
}

export async function showInterstitialAd(
  placementId = 'game_over',
  callbacks?: {onAudioPause?: () => void; onAudioResume?: () => void},
): Promise<boolean> {
  if (interstitialInFlight || rewardedAdInFlight) return false;

  await initPlaygamaBridge();
  const adv = getBridge()?.advertisement;
  if (
    !adv ||
    typeof adv.showInterstitial !== 'function' ||
    adv.isInterstitialSupported !== true
  ) {
    return false;
  }

  interstitialInFlight = true;
  callbacks?.onAudioPause?.();

  try {
    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        try {
          adv.off?.('interstitial_state_changed', handleState);
        } catch {
          // Ignore detach errors
        }
        resolve();
      };
      const handleState = (state: string) => {
        if (state === 'closed' || state === 'failed') {
          finish();
        }
      };
      try {
        if (typeof adv.on === 'function') {
          adv.on('interstitial_state_changed', handleState);
          adv.showInterstitial(placementId);
        } else {
          adv.showInterstitial(placementId);
          finish();
        }
      } catch {
        finish();
      }
    });
    return true;
  } finally {
    interstitialInFlight = false;
    callbacks?.onAudioResume?.();
  }
}

export function showMenuBanner(placementId = 'main_menu'): void {
  const adv = getInitializedBridge()?.advertisement;
  if (
    !adv ||
    adv.isBannerSupported !== true ||
    typeof adv.showBanner !== 'function'
  ) {
    return;
  }
  try {
    bannerShown = true;
    adv.showBanner('bottom', placementId);
  } catch {
    // Ignore banner errors
  }
}

export function hideMenuBanner(): void {
  if (!bannerShown) return;
  bannerShown = false;
  const adv = getInitializedBridge()?.advertisement;
  if (!adv || typeof adv.hideBanner !== 'function') return;
  try {
    adv.hideBanner();
  } catch {
    // Ignore banner hide errors
  }
}

export function isLeaderboardAvailable(): boolean {
  const lb = getInitializedBridge()?.leaderboards;
  return Boolean(lb && lb.type && lb.type !== 'not_available');
}

export function canShowNativeLeaderboardPopup(): boolean {
  const type = getInitializedBridge()?.leaderboards?.type;
  return type === 'native' || type === 'native_popup';
}

export async function submitLeaderboardScore(
  id: string,
  score: number,
): Promise<void> {
  const lb = getInitializedBridge()?.leaderboards;
  if (!lb || !lb.type || lb.type === 'not_available') return;
  if (typeof lb.setScore !== 'function') return;
  try {
    await lb.setScore(id, Math.max(0, Math.floor(score)));
  } catch {
    // Ignore leaderboard submit errors when unsupported or unauthorized
  }
}

export async function fetchLeaderboardEntries(
  id: string,
): Promise<LeaderboardRow[]> {
  const bridge = getInitializedBridge();
  const lb = bridge?.leaderboards;
  if (!lb || lb.type !== 'in_game' || typeof lb.getEntries !== 'function') {
    return [];
  }
  try {
    const raw = await lb.getEntries(id);
    if (!Array.isArray(raw)) return [];
    const currentId = bridge?.player?.id ?? null;
    return raw.map((entry: any, idx: number) => ({
      rank: Number(entry?.rank) || idx + 1,
      name: String(entry?.name || `Player ${idx + 1}`),
      score: Number(entry?.score) || 0,
      isCurrentPlayer: Boolean(currentId && entry?.id === currentId),
    }));
  } catch {
    return [];
  }
}

export async function openNativeLeaderboard(id: string): Promise<void> {
  const lb = getInitializedBridge()?.leaderboards;
  if (!lb || typeof lb.showNativePopup !== 'function') return;
  try {
    await lb.showNativePopup(id);
  } catch {
    // Ignore unsupported popup errors
  }
}

export async function shareViaPlaygama(
  text: string,
  title = 'Fruit Breeze',
): Promise<'shared' | 'copied' | 'fallback'> {
  const social = getInitializedBridge()?.social;
  if (social?.isShareSupported && typeof social.share === 'function') {
    try {
      await social.share({text, title});
      return 'shared';
    } catch {
      // Fall through to browser Web Share / clipboard
    }
  }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({title, text});
      return 'shared';
    }
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return 'copied';
    }
  } catch {
    // Fall through
  }
  return 'fallback';
}

export async function unlockBridgeAchievement(id: string): Promise<boolean> {
  const ach = getInitializedBridge()?.achievements;
  if (!ach || typeof ach.unlock !== 'function') {
    return false;
  }
  try {
    await ach.unlock(id);
    return true;
  } catch {
    return false;
  }
}

export function trackAnalyticsEvent(
  eventName: string,
  data?: Record<string, string | number | boolean>,
): void {
  const cleanName = eventName.trim();
  if (!cleanName) return;
  const analytics = getInitializedBridge()?.analytics;
  if (!analytics || typeof analytics.send !== 'function') return;

  try {
    if (!data) {
      analytics.send(cleanName);
      return;
    }
    const payload: Record<string, string | number | boolean> = {};
    for (const [k, v] of Object.entries(data)) {
      if (
        typeof v === 'string' ||
        (typeof v === 'number' && Number.isFinite(v)) ||
        typeof v === 'boolean'
      ) {
        payload[k] = v;
      }
    }
    analytics.send(cleanName, payload);
  } catch {
    // Never allow analytics errors to disrupt gameplay
  }
}
