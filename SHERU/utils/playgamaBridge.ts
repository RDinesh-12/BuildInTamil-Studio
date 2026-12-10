// Safe, zero-external-request Playgama Bridge v2 wrapper for SHERU BHAI.
// Guards every SDK call behind bridge.isInitialized and maintains separate platform mute/pause flags.

export interface PlaygamaSaveData {
  maxZoneUnlocked: number;
  highScore: number;
}

export type AdPhase = 'idle' | 'loading' | 'opened';

export interface BridgeSnapshot {
  initialized: boolean;
  platformId: string;
  platformAudioEnabled: boolean;
  platformPaused: boolean;
  adShowing: boolean;
  adPhase: AdPhase;
  adActionLabel: string | null;
  adCountdownSec: number;
  adWaitTotalSec: number;
  adWaitProgressPct: number;
  interstitialCooldownSec: number;
  rewardRetryCooldownSec: number;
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
    adPhase: 'idle',
    adActionLabel: null,
    adCountdownSec: 0,
    adWaitTotalSec: 0,
    adWaitProgressPct: 0,
    interstitialCooldownSec: 0,
    rewardRetryCooldownSec: 0,
    isBannerSupported: false,
    isInterstitialSupported: false,
    isRewardedSupported: false,
  };

  private initPromise: Promise<BridgeSnapshot> | null = null;
  private gameReadySent = false;
  private gameplayActive = false;
  private bannerVisible = false;
  private adRequestInFlight = false;
  private adPostCloseGraceUntil = 0;
  private interstitialCooldownTimer = 0;
  private rewardCooldownTimer = 0;
  private listeners = new Set<Listener>();

  private exitFullscreenSyncIfActive() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    // Only exit element fullscreen if OUR game's inner document requested fullscreen inside a parent iframe
    // (Playgama portal's own fullscreen mode lives on the top document, so document.fullscreenElement is null there)
    if (window.self === window.top) return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (!document.fullscreenElement && !doc.webkitFullscreenElement) return;
    try {
      if (document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        void doc.webkitExitFullscreen();
      }
    } catch {
      // ignore browser exit errors
    }
  }

  private prewarmAds(placementInterstitial = 'retry_zone', placementRewarded = 'supply_drop') {
    const b = this.getBridge();
    if (!b || !b.isInitialized || !b.advertisement) return;
    try {
      b.advertisement.preloadInterstitial?.(placementInterstitial);
    } catch {
      // ignore platform preload limitations
    }
    try {
      b.advertisement.preloadRewarded?.(placementRewarded);
    } catch {
      // ignore platform preload limitations
    }
  }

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
          ...this.snapshot,
          initialized: Boolean(b.isInitialized),
          platformId: String(b.platform?.id ?? 'mock'),
          platformAudioEnabled: b.platform?.isAudioEnabled !== false,
          platformPaused: Boolean(b.platform?.isPaused),
          adShowing: false,
          adPhase: 'idle',
          adActionLabel: null,
          adCountdownSec: 0,
          adWaitTotalSec: 0,
          adWaitProgressPct: 0,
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
          if (!isPaused) {
            this.snapshot.platformPaused = false;
            this.emit();
            return;
          }
          // Ignore transient blur-driven pauses while an ad is in flight or immediately after closing an ad when tab is visible
          if (
            this.adRequestInFlight ||
            Date.now() < this.adPostCloseGraceUntil ||
            (typeof document !== 'undefined' && document.visibilityState === 'visible' && !b.platform?.isPaused)
          ) {
            return;
          }
          this.snapshot.platformPaused = true;
          this.emit();
        });

        bind(b.platform, visEvent, (state: string) => {
          // Only treat visibility as paused if the page itself is truly hidden (not iframe focus loss to parent ad overlay)
          if (state === 'hidden') {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
              this.snapshot.platformPaused = true;
              this.emit();
            }
          } else if (state === 'visible') {
            this.snapshot.platformPaused = false;
            this.emit();
          }
        });

        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
              this.snapshot.platformPaused = true;
              this.emit();
            } else if (document.visibilityState === 'visible' && !this.adRequestInFlight) {
              this.snapshot.platformPaused = false;
              this.emit();
            }
          });
        }

        const handleAdState = (state: string) => {
          const isOpen = state === 'opening' || state === 'opened';
          // Ignore passive background 'loading' events triggered by preloadInterstitial/preloadRewarded
          const isLoad = state === 'loading' && this.adRequestInFlight;
          const nextPhase: AdPhase = isOpen ? 'opened' : isLoad ? 'loading' : 'idle';
          const nextShowing = isOpen || isLoad || this.adRequestInFlight;
          if (
            this.snapshot.adShowing !== nextShowing ||
            this.snapshot.adPhase !== nextPhase
          ) {
            this.snapshot.adShowing = nextShowing;
            this.snapshot.adPhase = nextPhase;
            if (!nextShowing) {
              this.snapshot.adActionLabel = null;
              this.snapshot.adCountdownSec = 0;
              this.snapshot.adWaitTotalSec = 0;
              this.snapshot.adWaitProgressPct = 0;
            }
            this.emit();
          }
        };

        try {
          b.advertisement?.setMinimumDelayBetweenInterstitial?.(0);
        } catch {
          // ignore if unsupported
        }

        bind(b.advertisement, interEvent, handleAdState);
        bind(b.advertisement, rewardEvent, handleAdState);
        this.prewarmAds('retry_zone', 'supply_drop');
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

  private startCooldown(kind: 'interstitial' | 'reward', seconds: number) {
    const cleanSec = Math.max(0, Math.round(seconds));
    const isInter = kind === 'interstitial';
    const activeTimer = isInter ? this.interstitialCooldownTimer : this.rewardCooldownTimer;
    if (activeTimer) {
      window.clearInterval(activeTimer);
    }

    const setField = (val: number) => {
      if (isInter) this.snapshot.interstitialCooldownSec = val;
      else this.snapshot.rewardRetryCooldownSec = val;
    };
    const clearTimerRef = () => {
      if (isInter) this.interstitialCooldownTimer = 0;
      else this.rewardCooldownTimer = 0;
    };

    setField(cleanSec);
    this.emit();
    if (cleanSec <= 0) {
      clearTimerRef();
      return;
    }

    const timerId = window.setInterval(() => {
      const cur = isInter
        ? this.snapshot.interstitialCooldownSec
        : this.snapshot.rewardRetryCooldownSec;
      if (cur <= 1) {
        setField(0);
        window.clearInterval(timerId);
        clearTimerRef();
      } else {
        setField(cur - 1);
      }
      this.emit();
    }, 1000);

    if (isInter) this.interstitialCooldownTimer = timerId;
    else this.rewardCooldownTimer = timerId;
  }

  private runAdWithCountdown(
    kind: 'interstitial' | 'reward',
    placement: string,
    actionLabel: string,
    waitMs = 8000,
  ): Promise<boolean> {
    const b = this.getBridge();
    if (!b || !b.isInitialized || this.adRequestInFlight) {
      return Promise.resolve(false);
    }
    const adv = b.advertisement;
    const isSupported =
      kind === 'interstitial'
        ? Boolean(adv?.isInterstitialSupported)
        : Boolean(adv?.isRewardedSupported);
    if (!isSupported) {
      return Promise.resolve(false);
    }

    const curState =
      kind === 'interstitial' ? adv.interstitialState : adv.rewardedState;
    if (
      curState === 'opening' ||
      curState === 'opened' ||
      curState === 'rewarded'
    ) {
      return Promise.resolve(false);
    }

    return new Promise<boolean>((resolve) => {
      let opened = false;
      let rewarded = false;
      let settled = false;
      const evtName =
        kind === 'interstitial'
          ? b.EVENT_NAME?.INTERSTITIAL_STATE_CHANGED ?? 'interstitial_state_changed'
          : b.EVENT_NAME?.REWARDED_STATE_CHANGED ?? 'rewarded_state_changed';

      const totalSec = Math.max(1, Math.ceil(waitMs / 1000));
      const deadline = Date.now() + waitMs;
      let tickTimer = 0;
      let loadingTimer = 0;
      let closeGraceTimer = 0;
      let maxTimer = 0;

      const clearLoadingTimers = () => {
        if (tickTimer) {
          window.clearInterval(tickTimer);
          tickTimer = 0;
        }
        if (loadingTimer) {
          window.clearTimeout(loadingTimer);
          loadingTimer = 0;
        }
        if (closeGraceTimer) {
          window.clearTimeout(closeGraceTimer);
          closeGraceTimer = 0;
        }
      };

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearLoadingTimers();
        if (maxTimer) window.clearTimeout(maxTimer);
        this.adRequestInFlight = false;
        this.adPostCloseGraceUntil = Date.now() + 900;
        this.snapshot.adShowing = false;
        this.snapshot.adPhase = 'idle';
        this.snapshot.adActionLabel = null;
        this.snapshot.adCountdownSec = 0;
        this.snapshot.adWaitTotalSec = 0;
        this.snapshot.adWaitProgressPct = 0;
        if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
          this.snapshot.platformPaused = false;
          this.snapshot.platformAudioEnabled = b.platform?.isAudioEnabled !== false;
        }
        this.emit();

        if (typeof adv.off === 'function') {
          adv.off(evtName, onState);
        }

        // Restore iframe focus so Playgama SDK's visibility aggregator leaves pause state immediately after parent ad closes
        if (
          typeof window !== 'undefined' &&
          typeof document !== 'undefined' &&
          document.visibilityState === 'visible'
        ) {
          try {
            window.focus();
            window.dispatchEvent(new Event('focus'));
          } catch {
            // ignore
          }
          window.setTimeout(() => {
            if (!this.adRequestInFlight && document.visibilityState === 'visible') {
              this.snapshot.platformPaused = false;
              try {
                window.focus();
                window.dispatchEvent(new Event('focus'));
              } catch {
                // ignore
              }
              this.emit();
            }
          }, 120);
        }

        resolve(ok);
      };

      const onState = (nextState: string) => {
        if (nextState === 'opening' || nextState === 'opened') {
          opened = true;
          clearLoadingTimers();
          this.snapshot.adShowing = true;
          this.snapshot.adPhase = 'opened';
          this.snapshot.adCountdownSec = 0;
          this.snapshot.adWaitProgressPct = 0;
          this.emit();
        } else if (kind === 'reward' && nextState === 'rewarded') {
          rewarded = true;
          if (closeGraceTimer) {
            finish(true);
          }
        } else if (nextState === 'closed') {
          if (kind === 'interstitial') {
            finish(true);
          } else {
            const wasRewarded = rewarded || adv.rewardedState === 'rewarded';
            if (wasRewarded) {
              finish(true);
            } else {
              // Brief grace in case the platform SDK emits 'rewarded' immediately after 'close'
              closeGraceTimer = window.setTimeout(() => {
                finish(rewarded || adv.rewardedState === 'rewarded');
              }, 120);
            }
          }
        } else if (nextState === 'failed') {
          finish(false);
        }
      };

      this.adRequestInFlight = true;
      this.snapshot.adShowing = true;
      this.snapshot.adPhase = 'loading';
      this.snapshot.adActionLabel = actionLabel;
      this.snapshot.adWaitTotalSec = totalSec;
      this.snapshot.adCountdownSec = totalSec;
      this.snapshot.adWaitProgressPct = 100;
      this.emit();

      tickTimer = window.setInterval(() => {
        if (opened || settled) return;
        const remainingMs = Math.max(0, deadline - Date.now());
        this.snapshot.adCountdownSec = Math.max(1, Math.ceil(remainingMs / 1000));
        this.snapshot.adWaitProgressPct = Math.max(
          0,
          Math.min(100, Math.round((remainingMs / waitMs) * 100)),
        );
        this.emit();
      }, 200);

      loadingTimer = window.setTimeout(() => {
        if (!opened) finish(false);
      }, waitMs);
      maxTimer = window.setTimeout(
        () => finish(kind === 'interstitial' ? opened : rewarded),
        90000,
      );

      try {
        // Call Playgama SDK synchronously within user gesture (never defer via async/setTimeout so mobile video/popup activation stays intact)
        this.hideBanner();
        this.exitFullscreenSyncIfActive();
        if (typeof adv.on === 'function') {
          adv.on(evtName, onState);
        }
        const maybePromise =
          kind === 'interstitial'
            ? adv.showInterstitial(placement)
            : adv.showRewarded(placement);
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => finish(false));
        }
      } catch {
        finish(false);
      }
    });
  }

  async showInterstitial(
    placement = 'between_runs',
    actionLabel = 'Preparing Ad...',
  ): Promise<boolean> {
    const ok = await this.runAdWithCountdown('interstitial', placement, actionLabel, 7000);
    window.setTimeout(() => this.prewarmAds(placement, 'supply_drop'), 450);
    return ok;
  }

  async showRewarded(
    placement = 'second_wind',
    actionLabel = 'Loading Reward Ad...',
  ): Promise<boolean> {
    const ok = await this.runAdWithCountdown('reward', placement, actionLabel, 8500);
    window.setTimeout(() => this.prewarmAds('retry_zone', placement), 450);
    return ok;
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
