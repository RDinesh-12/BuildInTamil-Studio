import React, {useRef, useState} from 'react';
import {Check, RotateCw, X} from 'lucide-react';
import {
  DodgeIcon,
  FirearmIcon,
  GunId,
  JumpIcon,
  KnifeIcon,
  SwordIcon,
} from './ActionIcons';
import {
  CONTROL_ACTION_IDS,
  CONTROL_ACTION_LABELS,
  ControlActionId,
  ControlLayoutConfig,
  ControlPresetId,
  DEFAULT_CONTROL_LAYOUT,
  cloneControlLayout,
  getPresetControlLayout,
  getSlotContainerStyle,
  getViewportCompactScale,
} from './ControlLayout';

interface LayoutCustomizerOverlayProps {
  initialLayout: ControlLayoutConfig;
  equippedGunId: GunId;
  swordTier: number;
  viewportHeight: number;
  onSave: (layout: ControlLayoutConfig) => void;
  onCancel: () => void;
}

const PRESETS: {id: ControlPresetId; label: string}[] = [
  {id: 'default', label: 'Default'},
  {id: 'lefty', label: 'Lefty'},
  {id: 'claw', label: 'Claw'},
  {id: 'compact', label: 'Compact'},
];

export const LayoutCustomizerOverlay: React.FC<LayoutCustomizerOverlayProps> = ({
  initialLayout,
  equippedGunId,
  swordTier,
  viewportHeight,
  onSave,
  onCancel,
}) => {
  const [draft, setDraft] = useState<ControlLayoutConfig>(() =>
    cloneControlLayout(initialLayout),
  );
  const [selectedId, setSelectedId] = useState<ControlActionId>('gun');
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{id: ControlActionId; pointerId: number} | null>(null);

  const compactScale = getViewportCompactScale(viewportHeight);
  const selectedSlot = draft.slots[selectedId];

  const updateSlotFromPointer = (
    id: ControlActionId,
    clientX: number,
    clientY: number,
  ) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const xPct = Math.round(Math.max(6, Math.min(94, rawX)) * 10) / 10;
    const yPct = Math.round(Math.max(16, Math.min(91, rawY)) * 10) / 10;
    setDraft((prev) => ({
      ...prev,
      customized: true,
      slots: {
        ...prev.slots,
        [id]: {
          ...prev.slots[id],
          xPct,
          yPct,
        },
      },
    }));
  };

  const setSelectedScale = (nextScale: number) => {
    const clean = Math.round(Math.max(0.7, Math.min(1.45, nextScale)) * 100) / 100;
    setDraft((prev) => ({
      ...prev,
      customized: true,
      slots: {
        ...prev.slots,
        [selectedId]: {
          ...prev.slots[selectedId],
          scale: clean,
        },
      },
    }));
  };

  const renderControlPreview = (id: ControlActionId) => {
    if (id === 'joystick') {
      return (
        <div className="w-24 h-24 rounded-full border-2 border-amber-300/85 bg-slate-950/60 shadow-[0_0_14px_rgba(245,158,11,0.35)] flex items-center justify-center relative">
          <div className="w-10 h-10 rounded-full border-2 border-white bg-amber-400/90 shadow-md" />
          <span className="absolute -bottom-5 px-1.5 py-0.2 rounded bg-slate-950/90 border border-amber-400/50 text-[9px] font-black text-amber-200 tracking-wider whitespace-nowrap">
            MOVE
          </span>
        </div>
      );
    }
    if (id === 'dodge') {
      return (
        <div className="w-12 h-12 rounded-full border-2 border-emerald-300/95 bg-gradient-to-b from-emerald-600/90 to-emerald-950/90 text-white font-black text-[8px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-lg">
          <DodgeIcon size={17} />
          <span>DODGE</span>
        </div>
      );
    }
    if (id === 'knife') {
      return (
        <div className="w-13 h-13 rounded-full border-2 border-rose-300/95 bg-gradient-to-b from-rose-600/90 to-rose-950/90 text-white font-black text-[8px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-lg">
          <KnifeIcon size={22} />
          <span>KNIFE</span>
        </div>
      );
    }
    if (id === 'gun') {
      return (
        <div className="w-14 h-14 rounded-full border-2 border-sky-200 bg-gradient-to-b from-sky-500/95 via-sky-700/90 to-slate-950/95 text-white font-black text-[8px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-lg">
          <FirearmIcon gunId={equippedGunId} size={25} />
          <span>SHOOT</span>
        </div>
      );
    }
    if (id === 'sword') {
      return (
        <div className="w-13 h-13 rounded-full border-2 border-amber-200 bg-gradient-to-b from-amber-500/95 to-orange-900/95 text-white font-black text-[8px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-lg">
          <SwordIcon size={21} />
          <span>{swordTier === 2 ? 'KATANA' : 'SABRE'}</span>
        </div>
      );
    }
    return (
      <div className="w-15 h-15 rounded-full border-2 border-amber-100 bg-gradient-to-b from-yellow-300/95 via-amber-400/95 to-orange-600/95 text-slate-950 font-black text-[9px] tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-lg">
        <JumpIcon size={20} />
        <span>JUMP</span>
      </div>
    );
  };

  return (
    <div
      ref={stageRef}
      data-overlay-container="true"
      data-testid="layout-customizer-overlay"
      className="fixed inset-0 z-50 touch-none select-none overflow-hidden bg-slate-950/60 backdrop-blur-[2px]">
      {/* Alignment Grid Lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(251,191,36,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(251,191,36,0.22) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-[15%] left-0 right-0 border-t border-dashed border-amber-400/35"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 border-l border-dashed border-amber-400/30"
      />

      {/* Compact Top Inspector Toolbar */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="relative z-20 mx-auto mt-1.5 max-w-4xl px-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-amber-400/60 bg-slate-950/92 px-2.5 py-1.5 shadow-2xl">
          {/* Selected Control Label + Size Slider */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
            <span className="rounded bg-amber-500/20 border border-amber-400/50 px-2 py-0.5 font-black text-amber-300">
              {CONTROL_ACTION_LABELS[selectedId]}
            </span>

            <label className="flex items-center gap-1.5 text-slate-200 font-semibold">
              <span>Size</span>
              <input
                type="range"
                aria-label="Button Size"
                data-testid="layout-size-slider"
                min={0.7}
                max={1.45}
                step={0.05}
                value={selectedSlot.scale}
                onChange={(e) => setSelectedScale(Number(e.target.value))}
                className="w-16 sm:w-24 accent-amber-400 cursor-pointer"
              />
              <span className="w-9 text-right font-mono text-amber-300">
                {Math.round(selectedSlot.scale * 100)}%
              </span>
            </label>

            <label className="flex items-center gap-1.5 text-slate-200 font-semibold">
              <span>Alpha</span>
              <input
                type="range"
                aria-label="Button Opacity"
                data-testid="layout-opacity-slider"
                min={0.45}
                max={1}
                step={0.05}
                value={draft.opacity}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    customized: true,
                    opacity: Math.round(Number(e.target.value) * 100) / 100,
                  }))
                }
                className="w-14 sm:w-20 accent-sky-400 cursor-pointer"
              />
              <span className="w-8 text-right font-mono text-sky-300">
                {Math.round(draft.opacity * 100)}%
              </span>
            </label>
          </div>

          {/* Preset Pills */}
          <div className="flex flex-wrap items-center gap-1">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                data-testid={`layout-preset-${p.id}`}
                onClick={() => setDraft(getPresetControlLayout(p.id))}
                className="rounded-lg border border-slate-600 bg-slate-900 hover:bg-slate-800 hover:border-amber-400/70 px-2 py-1 text-[10px] sm:text-xs font-bold text-slate-200 active:scale-95">
                {p.label}
              </button>
            ))}
          </div>

          {/* Reset / Cancel / Save Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="layout-reset-button"
              onClick={() => setDraft(cloneControlLayout(DEFAULT_CONTROL_LAYOUT))}
              className="flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[10px] sm:text-xs font-bold text-amber-200 active:scale-95">
              <RotateCw size={12} />
              <span>Reset</span>
            </button>
            <button
              type="button"
              data-testid="layout-cancel-button"
              onClick={onCancel}
              className="flex items-center gap-1 rounded-lg border border-rose-500/50 bg-slate-900 hover:bg-rose-950/80 px-2 py-1 text-[10px] sm:text-xs font-bold text-rose-300 active:scale-95">
              <X size={13} />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              data-testid="layout-save-button"
              onClick={() => onSave(cloneControlLayout(draft))}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-400 to-amber-300 hover:from-emerald-300 hover:to-amber-200 px-2.5 py-1 text-[10px] sm:text-xs font-black text-slate-950 shadow-lg active:scale-95">
              <Check size={13} />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Helpful Drag Prompt */}
      <div className="pointer-events-none absolute top-[15.5%] left-1/2 -translate-x-1/2 z-10 rounded-full bg-slate-950/75 border border-amber-400/35 px-3 py-0.5 text-[10px] sm:text-xs font-semibold text-amber-200/90 whitespace-nowrap">
        Drag any action button to move • Tap to resize • Click Save
      </div>

      {/* Draggable Action Controls */}
      {CONTROL_ACTION_IDS.map((id) => {
        const slot = draft.slots[id];
        const isSelected = selectedId === id;
        return (
          <div
            key={id}
            data-testid={`layout-drag-${id}`}
            role="button"
            tabIndex={0}
            aria-label={`Drag ${CONTROL_ACTION_LABELS[id]}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              setSelectedId(id);
              dragRef.current = {id, pointerId: e.pointerId};
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {}
            }}
            onPointerMove={(e) => {
              if (!dragRef.current || dragRef.current.id !== id || dragRef.current.pointerId !== e.pointerId) {
                return;
              }
              updateSlotFromPointer(id, e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (dragRef.current?.id === id && dragRef.current.pointerId === e.pointerId) {
                dragRef.current = null;
              }
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
            style={getSlotContainerStyle(slot, compactScale, draft.opacity)}
            className={`z-10 cursor-grab active:cursor-grabbing rounded-full p-1 transition-shadow ${
              isSelected
                ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950/60 shadow-[0_0_20px_rgba(251,191,36,0.65)]'
                : 'hover:ring-2 hover:ring-white/60'
            }`}>
            {renderControlPreview(id)}
          </div>
        );
      })}
    </div>
  );
};
