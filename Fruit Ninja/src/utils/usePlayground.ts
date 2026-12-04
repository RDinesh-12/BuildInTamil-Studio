/**
 * Offline-safe standalone shim replacing Google Playground external SDK hooks
 * so Playgama builds never fetch external `gstatic.com` scripts.
 */
import {useCallback} from 'react';

export interface BaseGameState {
  status: string;
  score: number;
  level?: number | string;
}

export function usePlayground() {
  return {
    sdk: null as any,
    isReady: true,
    onGameEventRef: {current: null},
    onPresenceEventRef: {current: null},
    onLobbyStatusRef: {current: null},
  };
}

export function usePlaygroundResume() {
  return {
    initialLevel: 1,
    initialScore: 0,
    persistenceEnabled: false,
    autoStartPending: false,
  };
}

export function usePlaygroundGameLifecycle(_gameState: BaseGameState, _sdk?: any) {
  // Handled by Playgama Bridge service
}

export function useRpc<RequestType, ResponseType>(_rpcName: string) {
  const noop = useCallback(
    (_payload: RequestType) => Promise.resolve(undefined as ResponseType),
    [],
  );
  return [noop, false] as const;
}

export function getPlaygroundBootState() {
  return {
    level: 1,
    score: 0,
    autoStart: false,
    persistenceEnabled: false,
  };
}

export type NumberConfigEntry = {
  value: number;
  type: 'number';
  label: string;
  group: string;
  min?: number;
  max?: number;
  step?: number;
};

export type BooleanConfigEntry = {
  value: boolean;
  type: 'boolean';
  label: string;
  group: string;
};

export type ColorConfigEntry = {
  value: string;
  type: 'color';
  label: string;
  group: string;
};

export type SelectConfigEntry = {
  value: string;
  type: 'select';
  label: string;
  group: string;
  options: string[];
};

export type Vector2ConfigEntry = {
  value: {x: number; y: number};
  type: 'vector2';
  label: string;
  group: string;
};

export type ConfigEntry =
  | NumberConfigEntry
  | BooleanConfigEntry
  | ColorConfigEntry
  | SelectConfigEntry
  | Vector2ConfigEntry;

export type GameConfig = Record<string, ConfigEntry>;
export type ConfigValues<T extends GameConfig> = {
  [K in keyof T]: T[K]['value'];
};
export type HostPlaygroundBootState = Record<string, unknown>;
export type PlaygroundBootState = ReturnType<typeof getPlaygroundBootState>;
export type PlaygroundResumeState = ReturnType<typeof usePlaygroundResume>;
export interface UsePlaygroundResumeOptions {
  isReady?: boolean;
  assetsReady?: boolean;
  onAutoStart?: () => void;
  autoStartTimeoutMs?: number;
}
