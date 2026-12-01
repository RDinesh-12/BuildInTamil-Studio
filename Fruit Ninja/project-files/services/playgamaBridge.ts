/**
 * Modular Playgama SDK Bridge & Rewarded Ad Adapter.
 *
 * Automatically detects `window.bridge` when hosted inside Playgama and routes
 * lifecycle messages (`game_ready`, `gameplay_started`, `gameplay_stopped`)
 * plus rewarded / interstitial ads through the native SDK.
 *
 * When `window.bridge` is not attached (e.g. standalone preview / local dev),
 * seamlessly falls back to the game's self-contained 5-second local rewarded
 * showcase modal so "Watch Ad to Regain" works end-to-end with zero external
 * dependencies or real-money references.
 */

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

export interface PlaygamaAdvertisementApi {
  isRewardedSupported?: boolean;
  isInterstitialSupported?: boolean;
  rewardedState?: PlaygamaRewardedState;
  interstitialState?: PlaygamaInterstitialState;
  on?: (
    eventName: 'rewarded_state_changed' | 'interstitial_state_changed',
    listener: (state: string) => void,
  ) => void;
  off?: (
    eventName: 'rewarded_state_changed' | 'interstitial_state_changed',
    listener: (state: string) => void,
  ) => void;
  showRewarded?: (placementId?: string) => Promise<void> | void;
  showInterstitial?: (placementId?: string) => Promise<void> | void;
}

export interface PlaygamaPlatformApi {
  id?: string;
  sendMessage?: (
    message: PlaygamaPlatformMessage | string,
  ) => Promise<void> | void;
}

export interface PlaygamaBridgeInstance {
  initialize?: () => Promise<void> | void;
  platform?: PlaygamaPlatformApi;
  advertisement?: PlaygamaAdvertisementApi;
}

declare global {
  interface Window {
    bridge?: PlaygamaBridgeInstance;
  }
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

let initPromise: Promise<boolean> | null = null;
let gameReadySent = false;
let rewardedAdInFlight = false;
let registeredFallbackHandler: FallbackRewardedHandler | null = null;

function getBridge(): PlaygamaBridgeInstance | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.bridge;
}

/**
 * Registers a default local fallback handler (such as the 5-second showcase
 * modal) used when `showRewardedAd()` is called without an explicit
 * `onFallbackStart` callback and `window.bridge` is absent.
 */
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

/**
 * Initializes the Playgama Bridge if `window.bridge` is present.
 * Safe and idempotent to call multiple times.
 */
export function initPlaygamaBridge(): Promise<boolean> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const bridge = getBridge();
    if (!bridge) {
      return false;
    }
    try {
      if (typeof bridge.initialize === 'function') {
        await bridge.initialize();
      }
      return true;
    } catch (err) {
      console.warn('[PlaygamaBridge] Failed to initialize native bridge:', err);
      return false;
    }
  })();

  return initPromise;
}

/**
 * Returns true if a native Playgama Bridge rewarded ad API is attached and
 * supported.
 */
export function isNativeAdAvailable(): boolean {
  const adv = getBridge()?.advertisement;
  if (!adv || typeof adv.showRewarded !== 'function') {
    return false;
  }
  if (adv.isRewardedSupported === false) {
    return false;
  }
  return true;
}

function sendPlatformMessage(message: PlaygamaPlatformMessage): void {
  const platform = getBridge()?.platform;
  if (!platform || typeof platform.sendMessage !== 'function') return;
  try {
    const maybePromise = platform.sendMessage(message);
    if (
      maybePromise &&
      typeof (maybePromise as Promise<void>).catch === 'function'
    ) {
      (maybePromise as Promise<void>).catch(() => {});
    }
  } catch {
    // Ignore host platform messaging errors
  }
}

/**
 * Notifies Playgama that the game has finished loading and is ready to play.
 * Idempotent: sends `game_ready` at most once per page load.
 */
export function notifyGameReady(): void {
  if (gameReadySent) return;
  const bridge = getBridge();
  if (!bridge) return;
  gameReadySent = true;
  sendPlatformMessage('game_ready');
}

/**
 * Notifies Playgama that active gameplay has started or resumed.
 */
export function notifyGameplayStarted(): void {
  sendPlatformMessage('gameplay_started');
}

/**
 * Notifies Playgama that active gameplay has paused or stopped.
 */
export function notifyGameplayStopped(): void {
  sendPlatformMessage('gameplay_stopped');
}

/**
 * Shows a rewarded ad via Playgama Bridge when available, or falls back to
 * the local self-contained 5-second rewarded preview modal.
 */
export async function showRewardedAd(
  options: ShowRewardedAdOptions = {},
): Promise<RewardedAdResult> {
  if (rewardedAdInFlight) {
    return {rewarded: false, usedNativeSdk: isNativeAdAvailable()};
  }

  rewardedAdInFlight = true;
  const {placementId, onFallbackStart, onAudioPause, onAudioResume} = options;

  try {
    await initPlaygamaBridge();
    const bridge = getBridge();
    const adv = bridge?.advertisement;

    if (isNativeAdAvailable() && adv && typeof adv.showRewarded === 'function') {
      onAudioPause?.();

      // Event-driven Playgama rewarded flow when `on` is supported
      if (typeof adv.on === 'function') {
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
            if (state === 'opened') {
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
            adv.on?.('rewarded_state_changed', handleStateChange);
            const result = adv.showRewarded?.(placementId);
            if (result && typeof (result as Promise<void>).catch === 'function') {
              (result as Promise<void>).catch(() => {
                finish(false);
              });
            }
          } catch {
            finish(false);
          }
        });

        onAudioResume?.();
        return {rewarded, usedNativeSdk: true};
      }

      // Minimal bridge without `.on` event emitter: await showRewarded promise
      try {
        await adv.showRewarded(placementId);
        onAudioResume?.();
        return {rewarded: true, usedNativeSdk: true};
      } catch {
        onAudioResume?.();
        return {rewarded: false, usedNativeSdk: true};
      }
    }

    // Fallback: Local 5-second rewarded showcase modal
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

/**
 * Optionally triggers a Playgama interstitial ad when the native SDK is
 * attached; no-ops cleanly in standalone mode.
 */
export async function showInterstitialAd(
  placementId?: string,
  callbacks?: {onAudioPause?: () => void; onAudioResume?: () => void},
): Promise<boolean> {
  const adv = getBridge()?.advertisement;
  if (!adv || typeof adv.showInterstitial !== 'function') {
    return false;
  }
  if (adv.isInterstitialSupported === false) {
    return false;
  }

  callbacks?.onAudioPause?.();
  try {
    if (typeof adv.on === 'function') {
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
          adv.on?.('interstitial_state_changed', handleState);
          const p = adv.showInterstitial?.(placementId);
          if (p && typeof (p as Promise<void>).catch === 'function') {
            (p as Promise<void>).catch(() => finish());
          }
        } catch {
          finish();
        }
      });
    } else {
      await adv.showInterstitial(placementId);
    }
    callbacks?.onAudioResume?.();
    return true;
  } catch {
    callbacks?.onAudioResume?.();
    return false;
  }
}
