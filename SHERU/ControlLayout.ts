import React from 'react';

export type ControlActionId = 'joystick' | 'dodge' | 'knife' | 'gun' | 'sword' | 'jump';

export type ControlPresetId = 'default' | 'lefty' | 'claw' | 'compact';

export interface ControlSlotLayout {
  xPct: number;
  yPct: number;
  scale: number;
}

export interface ControlLayoutConfig {
  customized: boolean;
  opacity: number;
  slots: Record<ControlActionId, ControlSlotLayout>;
}

export const CONTROL_ACTION_LABELS: Record<ControlActionId, string> = {
  joystick: 'Move Stick',
  dodge: 'Dodge Roll',
  knife: 'Combat Knife',
  gun: 'Firearm Shoot',
  sword: 'Sabre / Katana',
  jump: 'Jump',
};

export const CONTROL_ACTION_IDS: ControlActionId[] = [
  'joystick',
  'dodge',
  'knife',
  'gun',
  'sword',
  'jump',
];

const DEFAULT_SLOTS: Record<ControlActionId, ControlSlotLayout> = {
  joystick: {xPct: 12, yPct: 77, scale: 1},
  dodge: {xPct: 69, yPct: 62, scale: 1},
  knife: {xPct: 80, yPct: 58, scale: 1},
  gun: {xPct: 91, yPct: 55, scale: 1},
  sword: {xPct: 80, yPct: 83, scale: 1},
  jump: {xPct: 91, yPct: 83, scale: 1},
};

export const DEFAULT_CONTROL_LAYOUT: ControlLayoutConfig = {
  customized: false,
  opacity: 0.9,
  slots: DEFAULT_SLOTS,
};

const PRESET_SLOTS: Record<ControlPresetId, Record<ControlActionId, ControlSlotLayout>> = {
  default: DEFAULT_SLOTS,
  lefty: {
    joystick: {xPct: 88, yPct: 77, scale: 1},
    dodge: {xPct: 31, yPct: 62, scale: 1},
    knife: {xPct: 20, yPct: 58, scale: 1},
    gun: {xPct: 9, yPct: 55, scale: 1},
    sword: {xPct: 20, yPct: 83, scale: 1},
    jump: {xPct: 9, yPct: 83, scale: 1},
  },
  claw: {
    joystick: {xPct: 12, yPct: 76, scale: 1},
    dodge: {xPct: 76, yPct: 29, scale: 0.95},
    gun: {xPct: 89, yPct: 29, scale: 1.08},
    knife: {xPct: 78, yPct: 62, scale: 1},
    sword: {xPct: 78, yPct: 84, scale: 1},
    jump: {xPct: 91, yPct: 81, scale: 1.05},
  },
  compact: {
    joystick: {xPct: 11, yPct: 80, scale: 0.9},
    dodge: {xPct: 66, yPct: 84, scale: 0.88},
    sword: {xPct: 75, yPct: 84, scale: 0.92},
    knife: {xPct: 83, yPct: 65, scale: 0.92},
    gun: {xPct: 92, yPct: 63, scale: 0.96},
    jump: {xPct: 92, yPct: 84, scale: 0.96},
  },
};

const clampNum = (v: number, min: number, max: number, fallback: number): number =>
  Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;

export function cloneControlLayout(cfg: ControlLayoutConfig): ControlLayoutConfig {
  const slots = {} as Record<ControlActionId, ControlSlotLayout>;
  for (const id of CONTROL_ACTION_IDS) {
    slots[id] = {...cfg.slots[id]};
  }
  return {
    customized: Boolean(cfg.customized),
    opacity: cfg.opacity,
    slots,
  };
}

export function getPresetControlLayout(preset: ControlPresetId): ControlLayoutConfig {
  const src = PRESET_SLOTS[preset];
  const slots = {} as Record<ControlActionId, ControlSlotLayout>;
  for (const id of CONTROL_ACTION_IDS) {
    slots[id] = {...src[id]};
  }
  return {
    customized: preset !== 'default',
    opacity: 0.9,
    slots,
  };
}

export function sanitizeControlLayout(raw: unknown): ControlLayoutConfig {
  if (!raw || typeof raw !== 'object') {
    return cloneControlLayout(DEFAULT_CONTROL_LAYOUT);
  }
  const obj = raw as Record<string, unknown>;
  const rawSlots =
    obj.slots && typeof obj.slots === 'object'
      ? (obj.slots as Record<string, unknown>)
      : {};
  const slots = {} as Record<ControlActionId, ControlSlotLayout>;
  for (const id of CONTROL_ACTION_IDS) {
    const def = DEFAULT_SLOTS[id];
    const s =
      rawSlots[id] && typeof rawSlots[id] === 'object'
        ? (rawSlots[id] as Record<string, unknown>)
        : {};
    slots[id] = {
      xPct: Math.round(clampNum(Number(s.xPct), 6, 94, def.xPct) * 10) / 10,
      yPct: Math.round(clampNum(Number(s.yPct), 16, 91, def.yPct) * 10) / 10,
      scale: Math.round(clampNum(Number(s.scale), 0.7, 1.45, def.scale) * 100) / 100,
    };
  }
  return {
    customized: Boolean(obj.customized),
    opacity: Math.round(clampNum(Number(obj.opacity), 0.45, 1, 0.9) * 100) / 100,
    slots,
  };
}

export function getViewportCompactScale(viewportHeight: number): number {
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return 1;
  if (viewportHeight < 290) return 0.72;
  if (viewportHeight < 420) return 0.85;
  return 1;
}

export function getSlotContainerStyle(
  slot: ControlSlotLayout,
  compactScale: number,
  opacity: number,
): React.CSSProperties {
  const effScale = Math.max(0.55, Math.min(1.5, slot.scale * compactScale));
  return {
    position: 'absolute',
    left: `${slot.xPct}%`,
    top: `${slot.yPct}%`,
    transform: `translate(-50%, -50%) scale(${effScale.toFixed(3)})`,
    transformOrigin: 'center center',
    opacity,
  };
}
