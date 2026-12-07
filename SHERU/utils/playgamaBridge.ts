// Safe, zero-external-request Playgama Bridge v2 wrapper for SHERU BHAI.
// Guards every SDK call behind bridge.isInitialized and maintains separate platform mute/pause flags.

export interface PlaygamaSaveData {
  maxZoneUnlocked: number;
  highScore: number;
}

export interface BridgeSnapshot {
  initialized: boolean;
  platformId: string;
  platformAudioEnabled: boolean;
  platformPaused: boolean;
  adShowing: boolean;
  isBannerSupported: boolean;
  isInterstitialSupported: boolean;
  isRewardedSupported: boolean;
}

type Listener = (snapshot: BridgeSnapshot) => void;

import {
  ControlLayoutConfig,
  DEFAULT_CONTROL_LAYOUT,
  cloneControlLayout,
  sanitizeControlLayout,
} from '../ControlLayout';

const STORAGE_KEYS = ['sheru_max_zone_v3', 'sheru_high_score_v3'];
const LOCAL_STORAGE_KEY = 'sheru_bhai_save_v3';
const LAYOUT_STORAGE_KEY = 'sheru_layout_v1';

class SheruPlaygamaController {
  private snapshot: BridgeSnapshot = {
    initialized: false,
    platformId: 'mock',
    platformAudioEnabled: true,
    platformPaused: false,
    adShowing: false,
    isBannerSupported: false,
    isInterstitialSupported: false,
    isRewardedSupported: false,
  };

  private initPromise: Promise<BridgeSnapshot> | null = null;
  private gameReadySent = false;
  private gameplayActive = false;
  private bannerVisible = false;
  private listeners = new Set<Listener>();

  private getBridge(): any | null {
    if (typeof window === 'undefined') return null;
    return (window as any).bridge ?? (window as any).playgamaBridge ?? null;
  }

  private emit() {
    const copy = {...this.snapshot};
    this.listeners.forEach((fn) => fn(copy));
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn({...this.snapshot});
    return () => {
      this.listeners.delete(fn);
    };
  }

  getSnapshot(): BridgeSnapshot {
    return {...this.snapshot};
  }

  async init(): Promise<BridgeSnapshot> {
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const b = this.getBridge();
      if (!b) {
        this.snapshot.initialized = false;
        this.emit();
        return this.getSnapshot();
      }

      try {
        try {
          b.gameVersion = '2.0.0';
        } catch {
          // ignore read-only host wrappers
        }
        if (!b.isInitialized) {
          await b.initialize();
        }

        const audioEvent = b.EVENT_NAME?.AUDIO_STATE_CHANGED ?? 'audio_state_changed';
        const pauseEvent = b.EVENT_NAME?.PAUSE_STATE_CHANGED ?? 'pause_state_changed';
        const visEvent = b.EVENT_NAME?.VISIBILITY_STATE_CHANGED ?? 'visibility_state_changed';
        const interEvent =
          b.EVENT_NAME?.INTERSTITIAL_STATE_CHANGED ?? 'interstitial_state_changed';
        const rewardEvent = b.EVENT_NAME?.REWARDED_STATE_CHANGED ?? 'rewarded_state_changed';

        this.snapshot = {
          initialized: Boolean(b.isInitialized),
          platformId: String(b.platform?.id ?? 'mock'),
          platformAudioEnabled: b.platform?.isAudioEnabled !== false,
          platformPaused: Boolean(b.platform?.isPaused),
          adShowing: false,
          isBannerSupported: Boolean(b.advertisement?.isBannerSupported),
          isInterstitialSupported: Boolean(b.advertisement?.isInterstitialSupported),
          isRewardedSupported: Boolean(b.advertisement?.isRewardedSupported),
        };

        const bind = (emitter: any, evt: string, cb: (val: any) => void) => {
          if (emitter && typeof emitter.on === 'function') {
            emitter.on(evt, cb);
          } else if (typeof b.on === 'function') {
            b.on(evt, cb);
          }
        };

        bind(b.platform, audioEvent, (isEnabled: boolean) => {
          this.snapshot.platformAudioEnabled = isEnabled !== false;
          this.emit();
        });

        bind(b.platform, pauseEvent, (isPaused: boolean) => {
          this.snapshot.platformPaused = Boolean(isPaused);
          this.emit();
        });

        bind(b.platform, visEvent, (state: string) => {
          if (state === 'hidden') {
            this.snapshot.platformPaused = true;
            this.emit();
          } else if (state === 'visible' && !b.platform?.isPaused) {
            this.snapshot.platformPaused = false;
            this.emit();
          }
        });

        const handleAdState = (state: string) => {
          const active = state === 'opening' || state === 'opened';
          if (this.snapshot.adShowing !== active) {
            this.snapshot.adShowing = active;
            this.emit();
          }
        };

        bind(b.advertisement, interEvent, handleAdState);
        bind(b.advertisement, rewardEvent, handleAdState);
      } catch (err) {
        console.warn('[PlaygamaBridge] Initialization fallback:', err);
      }

      this.emit();
      return this.getSnapshot();
    })();

    return this.initPromise;
  }

  setLoadingProgress(percent: number) {
    const b = this.getBridge();
    if (!b || !b.isInitialized || typeof b.setGameLoadingProgress !== 'function') return;
    try {
      b.setGameLoadingProgress(Math.max(0, Math.min(100, Math.round(percent))));
    } catch {
      // ignore outside platform host
    }
  }

  sendGameReadyOnce() {
    if (this.gameReadySent) return;
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.platform?.sendMessage) return;
    try {
      const msg = b.PLATFORM_MESSAGE?.GAME_READY ?? 'game_ready';
      b.platform.sendMessage(msg);
      this.gameReadySent = true;
    } catch {
      // ignore
    }
  }

  sendGameplayStarted() {
    if (this.gameplayActive) return;
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.platform?.sendMessage) {
      this.gameplayActive = true;
      return;
    }
    try {
      const msg = b.PLATFORM_MESSAGE?.GAMEPLAY_STARTED ?? 'gameplay_started';
      b.platform.sendMessage(msg);
      this.gameplayActive = true;
    } catch {
      // ignore
    }
  }

  sendGameplayStopped() {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.platform?.sendMessage) return;
    try {
      const msg = b.PLATFORM_MESSAGE?.GAMEPLAY_STOPPED ?? 'gameplay_stopped';
      b.platform.sendMessage(msg);
    } catch {
      // ignore
    }
  }

  showBanner(placement = 'menu_bottom') {
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.advertisement?.isBannerSupported) return;
    if (this.bannerVisible) return;
    try {
      b.advertisement.showBanner('bottom', placement);
      this.bannerVisible = true;
    } catch {
      // ignore
    }
  }

  hideBanner() {
    if (!this.bannerVisible) return;
    this.bannerVisible = false;
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.advertisement?.hideBanner) return;
    try {
      b.advertisement.hideBanner();
    } catch {
      // ignore
    }
  }

  async showInterstitial(placement = 'between_runs'): Promise<boolean> {
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.advertisement?.isInterstitialSupported) {
      return false;
    }
    const state = b.advertisement.interstitialState;
    if (state === 'opening' || state === 'opened' || state === 'loading') {
      return false;
    }

    return new Promise<boolean>((resolve) => {
      let opened = false;
      let settled = false;
      const evtName =
        b.EVENT_NAME?.INTERSTITIAL_STATE_CHANGED ?? 'interstitial_state_changed';

      let loadingTimer = 0;
      let maxTimer = 0;

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (loadingTimer) window.clearTimeout(loadingTimer);
        if (maxTimer) window.clearTimeout(maxTimer);
        this.snapshot.adShowing = false;
        this.emit();
        if (typeof b.advertisement.off === 'function') {
          b.advertisement.off(evtName, onState);
        }
        resolve(ok);
      };

      const onState = (nextState: string) => {
        if (nextState === 'opening' || nextState === 'opened') {
          opened = true;
          if (loadingTimer) {
            window.clearTimeout(loadingTimer);
            loadingTimer = 0;
          }
          if (!this.snapshot.adShowing) {
            this.snapshot.adShowing = true;
            this.emit();
          }
        } else if (nextState === 'closed') {
          finish(true);
        } else if (nextState === 'failed') {
          finish(false);
        }
      };

      loadingTimer = window.setTimeout(() => {
        if (!opened) finish(false);
      }, 4500);
      maxTimer = window.setTimeout(() => finish(opened), 65000);

      try {
        if (typeof b.advertisement.on === 'function') {
          b.advertisement.on(evtName, onState);
        }
        this.snapshot.adShowing = true;
        this.emit();
        b.advertisement.showInterstitial(placement);
      } catch {
        finish(false);
      }
    });
  }

  async showRewarded(placement = 'second_wind'): Promise<boolean> {
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.advertisement?.isRewardedSupported) {
      return false;
    }
    const state = b.advertisement.rewardedState;
    if (
      state === 'opening' ||
      state === 'opened' ||
      state === 'loading' ||
      state === 'rewarded'
    ) {
      return false;
    }

    return new Promise<boolean>((resolve) => {
      let rewarded = false;
      let opened = false;
      let settled = false;
      const evtName = b.EVENT_NAME?.REWARDED_STATE_CHANGED ?? 'rewarded_state_changed';

      let loadingTimer = 0;
      let maxTimer = 0;

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (loadingTimer) window.clearTimeout(loadingTimer);
        if (maxTimer) window.clearTimeout(maxTimer);
        this.snapshot.adShowing = false;
        this.emit();
        if (typeof b.advertisement.off === 'function') {
          b.advertisement.off(evtName, onState);
        }
        resolve(ok);
      };

      const onState = (nextState: string) => {
        if (nextState === 'opening' || nextState === 'opened') {
          opened = true;
          if (loadingTimer) {
            window.clearTimeout(loadingTimer);
            loadingTimer = 0;
          }
        } else if (nextState === 'rewarded') {
          rewarded = true;
        } else if (nextState === 'closed') {
          finish(rewarded);
        } else if (nextState === 'failed') {
          finish(false);
        }
      };

      loadingTimer = window.setTimeout(() => {
        if (!opened) finish(false);
      }, 5000);
      maxTimer = window.setTimeout(() => finish(rewarded), 90000);

      try {
        if (typeof b.advertisement.on === 'function') {
          b.advertisement.on(evtName, onState);
        }
        this.snapshot.adShowing = true;
        this.emit();
        const maybePromise = b.advertisement.showRewarded(placement);
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => finish(false));
        }
      } catch {
        finish(false);
      }
    });
  }

  async loadProgress(): Promise<PlaygamaSaveData> {
    let local: PlaygamaSaveData = {maxZoneUnlocked: 1, highScore: 0};
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        local = {
          maxZoneUnlocked: Math.max(1, Math.min(8, Number(parsed.maxZoneUnlocked) || 1)),
          highScore: Math.max(0, Number(parsed.highScore) || 0),
        };
      }
    } catch {
      // ignore storage privacy blocks
    }

    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.storage?.get) return local;
    try {
      const vals = (await b.storage.get(STORAGE_KEYS, false)) as unknown[];
      if (Array.isArray(vals)) {
        const remoteZone = Math.max(1, Math.min(8, Number(vals[0]) || 1));
        const remoteScore = Math.max(0, Number(vals[1]) || 0);
        return {
          maxZoneUnlocked: Math.max(local.maxZoneUnlocked, remoteZone),
          highScore: Math.max(local.highScore, remoteScore),
        };
      }
    } catch {
      // fallback to local
    }
    return local;
  }

  async saveProgress(maxZoneUnlocked: number, highScore: number): Promise<void> {
    const cleanZone = Math.max(1, Math.min(8, Math.floor(maxZoneUnlocked)));
    const cleanScore = Math.max(0, Math.floor(highScore));
    try {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({maxZoneUnlocked: cleanZone, highScore: cleanScore}),
      );
    } catch {
      // ignore
    }

    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.storage?.set) return;
    try {
      await b.storage.set(STORAGE_KEYS, [cleanZone, cleanScore]);
    } catch {
      // ignore
    }
  }

  async loadControlLayout(): Promise<ControlLayoutConfig> {
    let local = cloneControlLayout(DEFAULT_CONTROL_LAYOUT);
    try {
      const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (raw) {
        local = sanitizeControlLayout(JSON.parse(raw));
      }
    } catch {
      // ignore storage privacy blocks
    }

    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.storage?.get) return local;
    try {
      const vals = (await b.storage.get([LAYOUT_STORAGE_KEY], false)) as unknown[];
      if (Array.isArray(vals) && vals[0]) {
        const rawRemote = typeof vals[0] === 'string' ? JSON.parse(vals[0]) : vals[0];
        const remote = sanitizeControlLayout(rawRemote);
        if (remote.customized || !local.customized) {
          return remote;
        }
      }
    } catch {
      // fallback to local
    }
    return local;
  }

  async saveControlLayout(layout: ControlLayoutConfig): Promise<ControlLayoutConfig> {
    const clean = sanitizeControlLayout(layout);
    const serialized = JSON.stringify(clean);
    try {
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, serialized);
    } catch {
      // ignore
    }

    const b = this.getBridge();
    if (b && b.isInitialized && b.storage?.set) {
      try {
        await b.storage.set([LAYOUT_STORAGE_KEY], [serialized]);
      } catch {
        // ignore
      }
    }
    return clean;
  }
}

export const playgamaBridge = new SheruPlaygamaController();
