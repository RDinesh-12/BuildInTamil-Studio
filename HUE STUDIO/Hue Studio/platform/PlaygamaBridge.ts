declare const __PLATFORM_TARGET__: string | undefined;

export type PlatformTarget = 'playgama' | 'playground' | 'standalone';

export function getPlatformTarget(): PlatformTarget {
  if (typeof __PLATFORM_TARGET__ !== 'undefined') {
    if (
      __PLATFORM_TARGET__ === 'playgama' ||
      __PLATFORM_TARGET__ === 'playground' ||
      __PLATFORM_TARGET__ === 'standalone'
    ) {
      return __PLATFORM_TARGET__;
    }
  }
  return 'standalone';
}

export interface PlaygamaPlatformStatus {
  target: PlatformTarget;
  bridgeAvailable: boolean;
  initialized: boolean;
  platformId: string;
  language: string;
  isPaused: boolean;
  isAudioEnabled: boolean;
  isExternalLinksAllowed: boolean;
  isInterstitialSupported: boolean;
  isRewardedSupported: boolean;
  isLeaderboardSupported: boolean;
  isShareSupported: boolean;
  isCloudStorageSupported: boolean;
}

interface RawPlaygamaBridge {
  EVENT_NAME?: Record<string, string>;
  PLATFORM_MESSAGE?: Record<string, string>;
  STORAGE_TYPE?: Record<string, string>;
  initialize: () => Promise<void>;
  platform?: {
    id?: string;
    language?: string;
    isAudioEnabled?: boolean;
    isPaused?: boolean;
    isExternalLinksAllowed?: boolean;
    sendMessage?: (message: string, options?: unknown) => Promise<unknown>;
    on?: (eventName: string, listener: (value: unknown) => void) => void;
    off?: (eventName: string, listener: (value: unknown) => void) => void;
  };
  game?: {
    visibilityState?: string;
    on?: (eventName: string, listener: (value: unknown) => void) => void;
    off?: (eventName: string, listener: (value: unknown) => void) => void;
  };
  storage?: {
    defaultType?: string;
    isSupported?: (storageType?: string) => boolean;
    isAvailable?: (storageType?: string) => boolean;
    get: (
      keys: string | string[],
      storageType?: string,
    ) => Promise<unknown>;
    set: (
      keys: string | string[],
      values: unknown | unknown[],
      storageType?: string,
    ) => Promise<void>;
  };
  advertisement?: {
    isInterstitialSupported?: boolean;
    isRewardedSupported?: boolean;
    interstitialState?: string;
    rewardedState?: string;
    minimumDelayBetweenInterstitial?: number;
    setMinimumDelayBetweenInterstitial?: (delaySeconds: number) => void;
    showInterstitial?: () => Promise<void>;
    showRewarded?: () => Promise<void>;
    on?: (eventName: string, listener: (state: string) => void) => void;
    off?: (eventName: string, listener: (state: string) => void) => void;
  };
  leaderboards?: {
    isSupported?: boolean;
    type?: string;
    setScore?: (id: string, score: number) => Promise<unknown>;
  };
  social?: {
    isShareSupported?: boolean;
    share?: (options?: Record<string, unknown>) => Promise<unknown>;
  };
}

export interface BridgeListeners {
  onStatusChange?: (status: PlaygamaPlatformStatus) => void;
  onPauseChange?: (paused: boolean) => void;
  onAudioChange?: (audioEnabled: boolean) => void;
}

const LOCAL_STORAGE_MIRROR_PREFIX = 'hue_studio_cloud_';
const INTERSTITIAL_COOLDOWN_MS = 55_000;

class PlaygamaBridgeService {
  private initPromise: Promise<PlaygamaPlatformStatus> | null = null;
  private gameReadySent = false;
  private lastInterstitialAt = 0;
  private adAudioSuppressionCount = 0;
  private platformPaused = false;
  private platformHidden = false;
  private platformAudioEnabled = true;
  private listeners = new Set<BridgeListeners>();
  private subscribedBridge = false;

  private getBridge(): RawPlaygamaBridge | null {
    if (typeof window === 'undefined') return null;
    const candidate = (window as unknown as {bridge?: RawPlaygamaBridge}).bridge;
    if (candidate && typeof candidate.initialize === 'function') {
      return candidate;
    }
    return null;
  }

  public getStatus(): PlaygamaPlatformStatus {
    const target = getPlatformTarget();
    const bridge = this.getBridge();
    const isPaused = this.platformPaused || this.platformHidden;
    const isAudioEnabled =
      this.platformAudioEnabled && this.adAudioSuppressionCount === 0 && !isPaused;

    return {
      target,
      bridgeAvailable: Boolean(bridge),
      initialized: this.initPromise !== null,
      platformId: bridge?.platform?.id || 'mock',
      language: bridge?.platform?.language || 'en',
      isPaused,
      isAudioEnabled,
      isExternalLinksAllowed: bridge?.platform?.isExternalLinksAllowed !== false,
      isInterstitialSupported: Boolean(
        bridge?.advertisement?.isInterstitialSupported,
      ),
      isRewardedSupported: Boolean(bridge?.advertisement?.isRewardedSupported),
      isLeaderboardSupported: Boolean(bridge?.leaderboards?.isSupported),
      isShareSupported: Boolean(bridge?.social?.isShareSupported),
      isCloudStorageSupported: Boolean(
        bridge?.storage?.isAvailable?.() ?? bridge?.storage?.isSupported?.(),
      ),
    };
  }

  public subscribe(listener: BridgeListeners): () => void {
    this.listeners.add(listener);
    listener.onStatusChange?.(this.getStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private broadcastAudioMute(): void {
    if (typeof window === 'undefined') return;
    const shouldMute =
      !this.platformAudioEnabled ||
      this.platformPaused ||
      this.platformHidden ||
      this.adAudioSuppressionCount > 0;
    window.dispatchEvent(
      new CustomEvent('playground-mute', {detail: {muted: shouldMute}}),
    );
  }

  private emitStatus(): void {
    const status = this.getStatus();
    this.listeners.forEach((listener) => {
      listener.onStatusChange?.(status);
    });
  }

  private handlePauseState(isPaused: boolean): void {
    this.platformPaused = Boolean(isPaused);
    this.broadcastAudioMute();
    this.listeners.forEach((listener) => {
      listener.onPauseChange?.(this.platformPaused || this.platformHidden);
    });
    this.emitStatus();
  }

  private handleVisibilityState(state: string): void {
    this.platformHidden = state === 'hidden';
    this.broadcastAudioMute();
    this.listeners.forEach((listener) => {
      listener.onPauseChange?.(this.platformPaused || this.platformHidden);
    });
    this.emitStatus();
  }

  private handleAudioState(audioEnabled: boolean): void {
    this.platformAudioEnabled = Boolean(audioEnabled);
    this.broadcastAudioMute();
    this.listeners.forEach((listener) => {
      listener.onAudioChange?.(this.platformAudioEnabled);
    });
    this.emitStatus();
  }

  private attachBridgeEvents(bridge: RawPlaygamaBridge): void {
    if (this.subscribedBridge) return;
    this.subscribedBridge = true;

    const pauseEvent =
      bridge.EVENT_NAME?.PAUSE_STATE_CHANGED || 'pause_state_changed';
    const audioEvent =
      bridge.EVENT_NAME?.AUDIO_STATE_CHANGED || 'audio_state_changed';
    const visibilityEvent =
      bridge.EVENT_NAME?.VISIBILITY_STATE_CHANGED || 'visibility_state_changed';

    bridge.platform?.on?.(pauseEvent, (val) => {
      this.handlePauseState(Boolean(val));
    });
    bridge.platform?.on?.(audioEvent, (val) => {
      this.handleAudioState(Boolean(val));
    });
    bridge.game?.on?.(visibilityEvent, (val) => {
      this.handleVisibilityState(String(val || 'visible'));
    });

    if (typeof bridge.platform?.isPaused === 'boolean') {
      this.platformPaused = bridge.platform.isPaused;
    }
    if (typeof bridge.platform?.isAudioEnabled === 'boolean') {
      this.platformAudioEnabled = bridge.platform.isAudioEnabled;
    }
    if (bridge.game?.visibilityState === 'hidden') {
      this.platformHidden = true;
    }
    this.broadcastAudioMute();
  }

  public async initialize(): Promise<PlaygamaPlatformStatus> {
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const bridge = this.getBridge();
      if (!bridge) {
        this.emitStatus();
        return this.getStatus();
      }

      try {
        await Promise.race([
          bridge.initialize(),
          new Promise<void>((resolve) => window.setTimeout(resolve, 4500)),
        ]);
        this.attachBridgeEvents(bridge);
        try {
          bridge.advertisement?.setMinimumDelayBetweenInterstitial?.(45);
        } catch {
          // Non-fatal if platform rejects custom ad delay
        }
      } catch (err) {
        console.warn('[PlaygamaBridge] Initialization warning:', err);
      }

      this.emitStatus();
      return this.getStatus();
    })();

    return this.initPromise;
  }

  public notifyGameReady(): void {
    if (this.gameReadySent) return;
    this.gameReadySent = true;
    const send = () => {
      const bridge = this.getBridge();
      const msg = bridge?.PLATFORM_MESSAGE?.GAME_READY || 'game_ready';
      bridge?.platform?.sendMessage?.(msg).catch(() => {});
    };
    if (this.initPromise) {
      void this.initPromise.then(send);
    } else {
      void this.initialize().then(send);
    }
  }

  public notifyGameplayStarted(): void {
    const bridge = this.getBridge();
    const msg =
      bridge?.PLATFORM_MESSAGE?.GAMEPLAY_STARTED || 'gameplay_started';
    bridge?.platform?.sendMessage?.(msg).catch(() => {});
  }

  public notifyGameplayStopped(): void {
    const bridge = this.getBridge();
    const msg =
      bridge?.PLATFORM_MESSAGE?.GAMEPLAY_STOPPED || 'gameplay_stopped';
    bridge?.platform?.sendMessage?.(msg).catch(() => {});
  }

  public notifyLevelCompleted(level: number): void {
    const bridge = this.getBridge();
    const msg = bridge?.PLATFORM_MESSAGE?.LEVEL_COMPLETED || 'level_completed';
    bridge?.platform?.sendMessage?.(msg, {level}).catch(() => {});
  }

  public async storageGet(keys: string[]): Promise<Record<string, string>> {
    const result: Record<string, string> = {};
    for (const key of keys) {
      try {
        const local = window.localStorage.getItem(
          LOCAL_STORAGE_MIRROR_PREFIX + key,
        );
        if (local !== null) result[key] = local;
      } catch {
        // Ignore storage restrictions
      }
    }

    const bridge = this.getBridge();
    if (!bridge?.storage) return result;

    try {
      const raw = await Promise.race([
        bridge.storage.get(keys),
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3000)),
      ]);

      if (Array.isArray(raw)) {
        keys.forEach((key, idx) => {
          const val = raw[idx];
          if (typeof val === 'string' && val.length > 0) {
            result[key] = val;
          } else if (val !== null && val !== undefined && typeof val === 'object') {
            result[key] = JSON.stringify(val);
          }
        });
      } else if (raw && typeof raw === 'object') {
        const obj = raw as Record<string, unknown>;
        for (const key of keys) {
          const val = obj[key];
          if (typeof val === 'string' && val.length > 0) {
            result[key] = val;
          } else if (val !== null && val !== undefined && typeof val === 'object') {
            result[key] = JSON.stringify(val);
          }
        }
      }
    } catch {
      // Fallback already populated from localStorage mirror
    }

    return result;
  }

  public async storageSet(entries: Record<string, string>): Promise<void> {
    const keys = Object.keys(entries);
    if (keys.length === 0) return;

    for (const key of keys) {
      try {
        window.localStorage.setItem(
          LOCAL_STORAGE_MIRROR_PREFIX + key,
          entries[key],
        );
      } catch {
        // Ignore quota limits on mirror
      }
    }

    const bridge = this.getBridge();
    if (!bridge?.storage) return;

    try {
      const values = keys.map((k) => entries[k]);
      await bridge.storage.set(keys, values);
    } catch {
      // Non-fatal in mock/sandboxed storage
    }
  }

  private pushAdAudioMute(): void {
    this.adAudioSuppressionCount += 1;
    this.broadcastAudioMute();
  }

  private popAdAudioMute(): void {
    this.adAudioSuppressionCount = Math.max(0, this.adAudioSuppressionCount - 1);
    this.broadcastAudioMute();
  }

  public async showInterstitial(ignoreCooldown = false): Promise<boolean> {
    const bridge = this.getBridge();
    const adv = bridge?.advertisement;
    if (!adv?.isInterstitialSupported || typeof adv.showInterstitial !== 'function') {
      return false;
    }

    const now = Date.now();
    if (!ignoreCooldown && now - this.lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) {
      return false;
    }

    const eventName =
      bridge?.EVENT_NAME?.INTERSTITIAL_STATE_CHANGED ||
      'interstitial_state_changed';

    return new Promise<boolean>((resolve) => {
      let settled = false;
      let didOpen = false;

      const cleanup = (outcome: boolean) => {
        if (settled) return;
        settled = true;
        adv.off?.(eventName, onState);
        if (didOpen) {
          this.popAdAudioMute();
        }
        window.clearTimeout(timer);
        if (outcome) {
          this.lastInterstitialAt = Date.now();
        }
        resolve(outcome);
      };

      const onState = (state: string) => {
        if (state === 'opened') {
          if (!didOpen) {
            didOpen = true;
            this.pushAdAudioMute();
          }
        } else if (state === 'closed') {
          cleanup(true);
        } else if (state === 'failed') {
          cleanup(false);
        }
      };

      const timer = window.setTimeout(() => cleanup(false), 15_000);
      adv.on?.(eventName, onState);

      try {
        adv.showInterstitial?.()?.catch(() => cleanup(false));
      } catch {
        cleanup(false);
      }
    });
  }

  public async showRewarded(onReward: () => void): Promise<{
    shown: boolean;
    rewarded: boolean;
  }> {
    const bridge = this.getBridge();
    const adv = bridge?.advertisement;
    if (!adv?.isRewardedSupported || typeof adv.showRewarded !== 'function') {
      return {shown: false, rewarded: false};
    }

    const eventName =
      bridge?.EVENT_NAME?.REWARDED_STATE_CHANGED || 'rewarded_state_changed';

    return new Promise((resolve) => {
      let settled = false;
      let didOpen = false;
      let didReward = false;

      const cleanup = (shown: boolean) => {
        if (settled) return;
        settled = true;
        adv.off?.(eventName, onState);
        if (didOpen) {
          this.popAdAudioMute();
        }
        window.clearTimeout(timer);
        if (didReward) {
          try {
            onReward();
          } catch (err) {
            console.warn('[PlaygamaBridge] Reward callback error:', err);
          }
        }
        resolve({shown, rewarded: didReward});
      };

      const onState = (state: string) => {
        if (state === 'opened') {
          if (!didOpen) {
            didOpen = true;
            this.pushAdAudioMute();
          }
        } else if (state === 'rewarded') {
          didReward = true;
        } else if (state === 'closed') {
          cleanup(true);
        } else if (state === 'failed') {
          cleanup(false);
        }
      };

      const timer = window.setTimeout(() => cleanup(didOpen), 45_000);
      adv.on?.(eventName, onState);

      try {
        adv.showRewarded?.()?.catch(() => cleanup(false));
      } catch {
        cleanup(false);
      }
    });
  }

  /**
   * Plays an ad gate before every artwork export/download action when platform ads
   * are available. Prefers Rewarded Ads (never soft-locking when ad adapters fail
   * or are unsupported offline), and falls back cleanly to Interstitials.
   */
  public isExportAdSupported(): boolean {
    const status = this.getStatus();
    return status.isRewardedSupported || status.isInterstitialSupported;
  }

  public async showAdForExport(): Promise<{
    allowed: boolean;
    cancelledByUser: boolean;
    adType: 'rewarded' | 'interstitial' | 'none';
  }> {
    const bridge = this.getBridge();
    const adv = bridge?.advertisement;
    if (!adv) {
      return {allowed: true, cancelledByUser: false, adType: 'none'};
    }

    if (adv.isRewardedSupported && typeof adv.showRewarded === 'function') {
      const res = await this.showRewarded(() => {});
      if (res.rewarded) {
        return {allowed: true, cancelledByUser: false, adType: 'rewarded'};
      }
      if (res.shown) {
        return {allowed: false, cancelledByUser: true, adType: 'rewarded'};
      }
      // Rewarded ad failed to fill/open — try interstitial cleanly
    }

    if (
      adv.isInterstitialSupported &&
      typeof adv.showInterstitial === 'function'
    ) {
      const shown = await this.showInterstitial(true);
      return {
        allowed: true,
        cancelledByUser: false,
        adType: shown ? 'interstitial' : 'none',
      };
    }

    return {allowed: true, cancelledByUser: false, adType: 'none'};
  }

  public async submitScore(
    score: number,
    leaderboardId = 'hue_studio_mastery',
  ): Promise<boolean> {
    const bridge = this.getBridge();
    if (
      !bridge?.leaderboards?.isSupported ||
      typeof bridge.leaderboards.setScore !== 'function'
    ) {
      return false;
    }
    try {
      await bridge.leaderboards.setScore(leaderboardId, Math.max(0, Math.round(score)));
      return true;
    } catch {
      return false;
    }
  }

  public async shareOnPlatform(text?: string): Promise<boolean> {
    const bridge = this.getBridge();
    if (!bridge?.social?.isShareSupported || typeof bridge.social.share !== 'function') {
      return false;
    }
    try {
      await bridge.social.share(text ? {text} : undefined);
      return true;
    } catch {
      return false;
    }
  }
}

export const playgamaBridge = new PlaygamaBridgeService();
