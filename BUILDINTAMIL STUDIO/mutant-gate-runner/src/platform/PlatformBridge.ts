import { PlatformTarget, PlayerSave } from '../types';

declare const __PLATFORM_TARGET__: PlatformTarget;

// ─── CrazyGames SDK v3 type declarations ───────────────────────────────────
interface CrazyGamesAdCallbacks {
  adStarted?: () => void;
  adFinished?: () => void;
  adError?: (error: unknown, errorData?: unknown) => void;
}

interface CrazyGamesSDK {
  game: {
    sdkGameLoadingStart: () => void;
    sdkGameLoadingStop: () => void;
    gameplayStart: () => void;
    gameplayStop: () => void;
    happytime: () => void;
  };
  ad: {
    requestAd: (type: 'midgame' | 'rewarded', callbacks: CrazyGamesAdCallbacks) => void;
    hasAdblock: () => Promise<boolean>;
  };
  data?: {
    getItem: (key: string) => Promise<string | null>;
    setItem: (key: string, value: string) => Promise<void>;
  };
  user?: {
    getUser: () => Promise<{ username: string; profilePicture: string } | null>;
  };
}

declare global {
  interface Window {
    CrazyGames?: { SDK: CrazyGamesSDK };
  }
}

interface YTGameSDK {
  game?: {
    firstFrameReady?: () => void;
    gameReady?: () => void;
    saveData?: (data: string) => Promise<void>;
    loadData?: () => Promise<string>;
  };
  system?: {
    onAudioEnabledChange?: (cb: (enabled: boolean) => void) => void;
    onPause?: (cb: () => void) => void;
    onResume?: (cb: () => void) => void;
    isAudioEnabled?: () => boolean;
  };
  ads?: {
    requestRewardedAd?: () => Promise<{ completed?: boolean } | boolean>;
  };
  engagement?: {
    sendScore?: (score: { value: number }) => Promise<void>;
  };
}

export interface PlaygamaBridgeSDK {
  EVENT_NAME?: {
    INTERSTITIAL_STATE_CHANGED?: string;
    REWARDED_STATE_CHANGED?: string;
    VISIBILITY_STATE_CHANGED?: string;
  };
  initialize?: () => Promise<void>;
  platform?: {
    sendMessage?: (msg: string) => void;
  };
  game?: {
    on?: (eventName: string, cb: (state: string) => void) => void;
  };
  advertisement?: {
    rewardedState?: string;
    interstitialState?: string;
    showRewarded?: (placement?: string) => unknown;
    showInterstitial?: (placement?: string) => unknown;
    on?: (eventName: string, cb: (state: string) => void) => void;
    off?: (eventName: string, cb: (state: string) => void) => void;
  };
  storage?: {
    get?: (keys: string[]) => Promise<Record<string, string>>;
    set?: (keys: string[], values: string[]) => Promise<void>;
  };
  payments?: {
    isSupported?: boolean;
    purchase?: (id: string) => Promise<boolean>;
  };
  social?: {
    isShareSupported?: boolean;
    share?: (opts?: { link?: string }) => Promise<void>;
  };
  leaderboards?: {
    isSupported?: boolean;
    setScore?: (opts: { leaderboardName: string; score: number }) => Promise<void>;
  };
}

declare global {
  interface Window {
    ytgame?: YTGameSDK;
    bridge?: PlaygamaBridgeSDK;
    pgAds?: {
      showRewarded?: () => Promise<boolean>;
      showInterstitial?: () => Promise<void>;
    };
  }
}

const STORAGE_KEY = 'mutant_gate_runner_save_v1';

export const DEFAULT_SAVE: PlayerSave = {
  stage: 1,
  coins: 100,
  startSquadLevel: 1,
  launchPowerLevel: 1,
  coinMultLevel: 1,
  unlockedSkins: ['jelly'],
  selectedSkin: 'jelly',
  muted: false,
  runsCompleted: 0,
  discoveredSynergies: [],
  stageStars: {},
  crateProgress: 0
};

/**
 * Awaits a Playgama Bridge v2 rewarded ad cycle using `rewarded_state_changed`.
 * Handles both event-based Bridge v2 (`showRewarded()` returns void/undefined)
 * and boolean-Promise shims cleanly.
 */
export async function awaitPlaygamaRewarded(
  bridge: PlaygamaBridgeSDK,
  placement?: string,
  timeoutMs = 90000
): Promise<boolean> {
  const adv = bridge.advertisement;
  if (!adv?.showRewarded) return false;

  const eventName = bridge.EVENT_NAME?.REWARDED_STATE_CHANGED ?? 'rewarded_state_changed';

  if (typeof adv.on !== 'function') {
    const res = await Promise.resolve(adv.showRewarded(placement));
    return typeof res === 'boolean' ? res : false;
  }

  return await new Promise<boolean>((resolve) => {
    let settled = false;
    let earnedReward = false;
    let settleTimer: number | null = null;

    const cleanup = (): void => {
      if (settleTimer !== null) {
        clearTimeout(settleTimer);
        settleTimer = null;
      }
      clearTimeout(safetyTimer);
      adv.off?.(eventName, onStateChange);
    };

    const finish = (ok: boolean): void => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ok);
    };

    const onStateChange = (state: string): void => {
      if (state === 'rewarded') {
        earnedReward = true;
      } else if (state === 'failed') {
        finish(false);
      } else if (state === 'closed') {
        // Brief micro-settle in case an adapter emits 'rewarded' immediately after 'closed'
        settleTimer = setTimeout(() => {
          finish(earnedReward || adv.rewardedState === 'rewarded');
        }, 120) as unknown as number;
      }
    };

    const safetyTimer = setTimeout(() => finish(earnedReward), timeoutMs);

    adv.on!(eventName, onStateChange);
    try {
      const ret = adv.showRewarded!(placement);
      if (ret instanceof Promise) {
        void ret.then((val) => {
          if (typeof val === 'boolean') {
            finish(val);
          }
        }).catch(() => finish(false));
      } else if (typeof ret === 'boolean') {
        finish(ret);
      }
    } catch {
      finish(false);
    }
  });
}

/**
 * Awaits a Playgama Bridge v2 interstitial cycle (`closed` or `failed`) cleanly.
 */
export async function awaitPlaygamaInterstitial(
  bridge: PlaygamaBridgeSDK,
  placement?: string,
  timeoutMs = 45000
): Promise<void> {
  const adv = bridge.advertisement;
  if (!adv?.showInterstitial) return;

  const eventName = bridge.EVENT_NAME?.INTERSTITIAL_STATE_CHANGED ?? 'interstitial_state_changed';

  if (typeof adv.on !== 'function') {
    await Promise.resolve(adv.showInterstitial(placement));
    return;
  }

  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      clearTimeout(safetyTimer);
      adv.off?.(eventName, onStateChange);
      resolve();
    };

    const onStateChange = (state: string): void => {
      if (state === 'closed' || state === 'failed') {
        finish();
      }
    };

    const safetyTimer = setTimeout(finish, timeoutMs);
    adv.on!(eventName, onStateChange);

    try {
      const ret = adv.showInterstitial!(placement);
      if (ret instanceof Promise) {
        void ret.catch(() => finish());
      }
    } catch {
      finish();
    }
  });
}

/**
 * Unified Dual-SDK Adapter routing lifecycle, ads, audio-pause, and save data
 * cleanly to YouTube Playables, Playgama Bridge, or standalone browser play.
 */
export class PlatformBridge {
  public readonly target: PlatformTarget = typeof __PLATFORM_TARGET__ !== 'undefined' ? __PLATFORM_TARGET__ : 'standalone';
  private firstFrameSent = false;
  private gameReadySent = false;

  public async init(callbacks: { onPauseChange: (paused: boolean) => void; onPlatformAudio: (enabled: boolean) => void }): Promise<void> {
    if (this.target === 'youtube' && window.ytgame?.system) {
      const sys = window.ytgame.system;
      sys.onAudioEnabledChange?.((enabled) => callbacks.onPlatformAudio(enabled));
      sys.onPause?.(() => callbacks.onPauseChange(true));
      sys.onResume?.(() => callbacks.onPauseChange(false));
      if (sys.isAudioEnabled) {
        callbacks.onPlatformAudio(sys.isAudioEnabled());
      }
    } else if (this.target === 'playgama' && window.bridge?.initialize) {
      try {
        await window.bridge.initialize();
        const visEvent = window.bridge.EVENT_NAME?.VISIBILITY_STATE_CHANGED ?? 'visibility_state_changed';
        window.bridge.game?.on?.(visEvent, (state) => {
          const paused = state === 'hidden';
          callbacks.onPauseChange(paused);
          callbacks.onPlatformAudio(!paused);
        });
      } catch {
        // Standalone fallback if tested outside Playgama container
      }
    } else if (this.target === 'crazygames') {
      // Signal loading start immediately so CrazyGames can track time-to-interactive
      window.CrazyGames?.SDK?.game?.sdkGameLoadingStart();
    }
  }

  public notifyFirstFrame(): void {
    if (this.firstFrameSent) return;
    this.firstFrameSent = true;
    if (this.target === 'youtube') {
      window.ytgame?.game?.firstFrameReady?.();
    } else if (this.target === 'crazygames') {
      // sdkGameLoadingStart was called in init; first frame is tracked automatically
    }
  }

  public notifyGameReady(): void {
    if (this.gameReadySent) return;
    this.gameReadySent = true;
    if (this.target === 'youtube') {
      window.ytgame?.game?.gameReady?.();
    } else if (this.target === 'playgama') {
      window.bridge?.platform?.sendMessage?.('game_ready');
    } else if (this.target === 'crazygames') {
      window.CrazyGames?.SDK?.game?.sdkGameLoadingStop();
      window.CrazyGames?.SDK?.game?.gameplayStart();
    }
  }

  public async showRewardedAd(onPauseAndMute: (active: boolean) => void, placement?: string): Promise<boolean> {
    onPauseAndMute(true);
    try {
      if (this.target === 'youtube' && window.ytgame?.ads?.requestRewardedAd) {
        const res = await window.ytgame.ads.requestRewardedAd();
        return typeof res === 'boolean' ? res : Boolean(res?.completed ?? true);
      }
      if (this.target === 'playgama') {
        if (window.bridge?.advertisement?.showRewarded) {
          return await awaitPlaygamaRewarded(window.bridge, placement);
        }
        if (window.pgAds?.showRewarded) {
          return Boolean(await window.pgAds.showRewarded());
        }
      }
      if (this.target === 'crazygames' && window.CrazyGames?.SDK?.ad) {
        return await new Promise<boolean>((resolve) => {
          window.CrazyGames!.SDK.game.gameplayStop();
          window.CrazyGames!.SDK.ad.requestAd('rewarded', {
            adStarted: () => { /* already paused */ },
            adFinished: () => {
              window.CrazyGames!.SDK.game.gameplayStart();
              resolve(true);
            },
            adError: () => {
              window.CrazyGames!.SDK.game.gameplayStart();
              resolve(false);
            }
          });
        });
      }
      // Clean standalone simulation delay so local testers feel the exact ad UX
      await new Promise((r) => setTimeout(r, 350));
      return true;
    } catch {
      return false;
    } finally {
      onPauseAndMute(false);
    }
  }

  public async showInterstitial(onPauseAndMute: (active: boolean) => void, placement?: string): Promise<void> {
    onPauseAndMute(true);
    try {
      if (this.target === 'playgama') {
        if (window.bridge?.advertisement?.showInterstitial) {
          await awaitPlaygamaInterstitial(window.bridge, placement);
        } else if (window.pgAds?.showInterstitial) {
          await window.pgAds.showInterstitial();
        }
      } else if (this.target === 'crazygames' && window.CrazyGames?.SDK?.ad) {
        await new Promise<void>((resolve) => {
          window.CrazyGames!.SDK.game.gameplayStop();
          window.CrazyGames!.SDK.ad.requestAd('midgame', {
            adStarted: () => { /* audio already paused */ },
            adFinished: () => {
              window.CrazyGames!.SDK.game.gameplayStart();
              resolve();
            },
            adError: () => {
              window.CrazyGames!.SDK.game.gameplayStart();
              resolve(); // Always resolve — game must continue even on ad error
            }
          });
        });
      }
    } catch {
      // Ignore ad-block or missing host container
    } finally {
      onPauseAndMute(false);
    }
  }

  /**
   * Notify CrazyGames that active gameplay has started (e.g. player taps Play).
   * No-op on other platforms.
   */
  public notifyGameplayStart(): void {
    if (this.target === 'crazygames') {
      window.CrazyGames?.SDK?.game?.gameplayStart();
    }
  }

  /**
   * Notify CrazyGames that active gameplay has stopped (e.g. menu, results, wipeout).
   * No-op on other platforms.
   */
  public notifyGameplayStop(): void {
    if (this.target === 'crazygames') {
      window.CrazyGames?.SDK?.game?.gameplayStop();
    }
  }

  /**
   * Fire a happytime event when the player has a great moment (boss kill, x5 jackpot…).
   * CrazyGames uses this to gauge engagement quality.
   */
  public notifyHappyTime(): void {
    if (this.target === 'crazygames') {
      window.CrazyGames?.SDK?.game?.happytime();
    }
  }

  public sendScore(value: number, leaderboardName = 'high_score'): void {
    const cleanScore = Math.max(0, Math.round(value));
    if (this.target === 'youtube') {
      void window.ytgame?.engagement?.sendScore?.({ value: cleanScore });
    } else if (this.target === 'playgama' && window.bridge?.leaderboards?.isSupported && window.bridge.leaderboards.setScore) {
      void window.bridge.leaderboards.setScore({ leaderboardName, score: cleanScore }).catch(() => undefined);
    }
  }

  public async purchaseProduct(productId: string): Promise<boolean> {
    if (this.target !== 'playgama' || !window.bridge?.payments?.isSupported || !window.bridge.payments.purchase) {
      return false;
    }
    try {
      return await window.bridge.payments.purchase(productId);
    } catch {
      return false;
    }
  }

  public async shareProgress(): Promise<boolean> {
    if (this.target !== 'playgama' || !window.bridge?.social?.isShareSupported || !window.bridge.social.share) {
      return false;
    }
    try {
      await window.bridge.social.share();
      return true;
    } catch {
      return false;
    }
  }

  public async loadSave(): Promise<PlayerSave> {
    try {
      let raw: string | null = null;
      if (this.target === 'youtube' && window.ytgame?.game?.loadData) {
        raw = await window.ytgame.game.loadData();
      } else if (this.target === 'playgama' && window.bridge?.storage?.get) {
        const map = await window.bridge.storage.get([STORAGE_KEY]);
        raw = map?.[STORAGE_KEY] ?? null;
      } else if (this.target === 'crazygames' && window.CrazyGames?.SDK?.data) {
        // CrazyGames Data Module: cloud save tied to CG account
        raw = await window.CrazyGames!.SDK.data!.getItem(STORAGE_KEY);
      }
      if (!raw) {
        raw = localStorage.getItem(STORAGE_KEY);
      }
      if (raw) {
        return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
      }
    } catch {
      // Fallback cleanly to default save
    }
    return { ...DEFAULT_SAVE };
  }

  public async writeSave(save: PlayerSave): Promise<void> {
    const serialized = JSON.stringify(save);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Sandboxed storage fallback
    }
    try {
      if (this.target === 'youtube' && window.ytgame?.game?.saveData) {
        await window.ytgame.game.saveData(serialized);
      } else if (this.target === 'playgama' && window.bridge?.storage?.set) {
        await window.bridge.storage.set([STORAGE_KEY], [serialized]);
      } else if (this.target === 'crazygames' && window.CrazyGames?.SDK?.data) {
        await window.CrazyGames!.SDK.data!.setItem(STORAGE_KEY, serialized);
      }
    } catch {
      // Ignore host storage errors
    }
  }
}
