import {
  Award,
  Check,
  HelpCircle,
  Home,
  Lock,
  Play,
  RotateCw,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import React from 'react';
import {THEME, type QualityMode} from '../constants';
import {MenuOverlay, gameAudio} from '../utils/helper';
import {BLADE_CATALOG} from './blades';
import type {LocalizedStrings} from './i18n';
import {getMissionDef} from './missions';
import type {
  BladeId,
  GameMode,
  LeaderboardRow,
  MissionProgress,
} from './types';

interface SettingsModalProps {
  isMusicMuted: boolean;
  isSfxMuted: boolean;
  hapticsEnabled: boolean;
  qualityMode: QualityMode;
  isAutoThrottled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleHaptics: () => void;
  onChangeQuality: (mode: QualityMode) => void;
  onClose: () => void;
}

export function SettingsModal({
  isMusicMuted,
  isSfxMuted,
  hapticsEnabled,
  qualityMode,
  isAutoThrottled,
  onToggleMusic,
  onToggleSfx,
  onToggleHaptics,
  onChangeQuality,
  onClose,
}: SettingsModalProps) {
  return (
    <MenuOverlay tone="neutral" zIndex={45}>
      <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
        <h2
          style={{fontFamily: THEME.displayFont}}
          className="text-3xl font-black mb-5 text-center">
          Garden Settings
        </h2>
        <div className="w-full flex flex-col gap-3 mb-6">
          <button
            type="button"
            onClick={onToggleMusic}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold flex items-center justify-between touch-none pointer-events-auto">
            <span className="flex items-center gap-2">
              {isMusicMuted ? (
                <VolumeX className="w-5 h-5 text-[#D9443A]" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#4B7F52]" />
              )}
              <span>Ambient Music</span>
            </span>
            <span className="px-3 py-0.5 rounded-full text-xs font-black bg-white border border-[#C9A87C]">
              {isMusicMuted ? 'OFF' : 'ON'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold flex items-center justify-between touch-none pointer-events-auto">
            <span className="flex items-center gap-2">
              {isSfxMuted ? (
                <VolumeX className="w-5 h-5 text-[#D9443A]" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#4B7F52]" />
              )}
              <span>Sound Effects</span>
            </span>
            <span className="px-3 py-0.5 rounded-full text-xs font-black bg-white border border-[#C9A87C]">
              {isSfxMuted ? 'OFF' : 'ON'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleHaptics}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold flex items-center justify-between touch-none pointer-events-auto">
            <span className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#E8A838]" />
              <span>Vibration / Haptics</span>
            </span>
            <span className="px-3 py-0.5 rounded-full text-xs font-black bg-white border border-[#C9A87C]">
              {hapticsEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <div className="w-full p-3 rounded-2xl bg-[#F3E9D2] border-2 border-[#C9A87C]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-extrabold text-[#2D4732]">
                Performance / Quality
              </span>
              <span className="text-[11px] font-bold text-[#5C735B]">
                {qualityMode === 'auto' && isAutoThrottled
                  ? 'Auto (Boosted FPS)'
                  : qualityMode === 'smooth'
                    ? 'Max FPS'
                    : qualityMode === 'high'
                      ? 'Crisp HD'
                      : 'Smart Auto'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['auto', 'high', 'smooth'] as const).map((modeOption) => {
                const active = qualityMode === modeOption;
                const label =
                  modeOption === 'auto'
                    ? 'Auto'
                    : modeOption === 'high'
                      ? 'High'
                      : 'Smooth';
                return (
                  <button
                    key={modeOption}
                    type="button"
                    onClick={() => onChangeQuality(modeOption)}
                    className={`min-h-[44px] rounded-xl border-2 text-xs font-black transition-all touch-none pointer-events-auto ${
                      active
                        ? 'bg-[#2D4732] border-[#1F3323] text-[#FAF5E8] shadow-sm'
                        : 'bg-[#FAF5E8] border-[#C9A87C] text-[#2D4732] hover:bg-[#EFE2C8]'
                    }`}>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] font-black text-base flex items-center justify-center gap-2 touch-none pointer-events-auto">
          <X className="w-4 h-4" />
          <span>Close</span>
        </button>
      </div>
    </MenuOverlay>
  );
}

interface HowToPlayModalProps {
  isMobile: boolean;
  onClose: () => void;
}

export function HowToPlayModal({isMobile, onClose}: HowToPlayModalProps) {
  return (
    <MenuOverlay tone="neutral" zIndex={50}>
      <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
        <h2
          style={{fontFamily: THEME.displayFont}}
          className="text-3xl font-black mb-4 text-center">
          How to Play
        </h2>

        <div className="w-full flex flex-col gap-2.5 text-sm text-[#3F5943] mb-5">
          <div className="bg-[#F3E9D2] border border-[#D4BEA0] rounded-2xl p-3">
            <div className="font-black text-[#2D4732] mb-0.5">
              1. Sweep the Breeze Blade
            </div>
            <p className="text-xs sm:text-sm">
              {isMobile
                ? 'Swipe across airborne fruit to split them cleanly along your slice angle.'
                : 'Click and drag across airborne fruit to split them cleanly along your slice angle.'}
            </p>
          </div>
          <div className="bg-[#F3E9D2] border border-[#D4BEA0] rounded-2xl p-3">
            <div className="font-black text-[#2D4732] mb-0.5">
              2. Combos, Perfects &amp; Power Fruits
            </div>
            <p className="text-xs sm:text-sm">
              Chain 3+ fruits in one swipe for <strong>Combo Gusts</strong>, cut
              dead-center for <strong>Perfect (+5)</strong>, and slice{' '}
              <strong>Frost Plums</strong>, <strong>Starfruit Frenzy</strong> (safe bonus storm with cool-time),
              and <strong>2X Sunburst</strong> power fruits!
            </p>
          </div>
          <div className="bg-[#F9E4E2] border border-[#D99B96] rounded-2xl p-3">
            <div className="font-black text-[#9E352E] mb-0.5">
              3. Three Garden Modes
            </div>
            <p className="text-sm leading-relaxed">
              <strong>Classic:</strong> 5 lives (+1 Life every 150 pts), Ember Bombs end the run.{' '}
              <strong>Arcade 60s:</strong> Blitz timer, bombs cost -10 pts.{' '}
              <strong>Zen 90s:</strong> Zero bombs, pure relaxing flow.
            </p>
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-base flex items-center justify-center gap-2 touch-none pointer-events-auto">
          <X className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>
    </MenuOverlay>
  );
}

interface BladeDojoModalProps {
  petals: number;
  unlockedBlades: BladeId[];
  selectedBlade: BladeId;
  trialBladeId: BladeId | null;
  canTrialBlade: boolean;
  onUnlockOrSelect: (bladeId: BladeId) => void;
  onTrialBlade: (bladeId: BladeId) => void;
  onClose: () => void;
}

export function BladeDojoModal({
  petals,
  unlockedBlades,
  selectedBlade,
  trialBladeId,
  canTrialBlade,
  onUnlockOrSelect,
  onTrialBlade,
  onClose,
}: BladeDojoModalProps) {
  return (
    <MenuOverlay tone="neutral" zIndex={46}>
      <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
        <div className="w-full flex items-center justify-between mb-3">
          <h2
            style={{fontFamily: THEME.displayFont}}
            className="text-2xl sm:text-3xl font-black flex items-center gap-2">
            <Swords className="w-6 h-6 text-[#E86F68]" />
            <span>Blade Dojo</span>
          </h2>
          <div className="px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#E8A838] text-xs font-black text-[#92400E] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            <span>{petals} Petals</span>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2.5 max-h-[54vh] overflow-y-auto pr-1 mb-5">
          {BLADE_CATALOG.map((blade) => {
            const isUnlocked = unlockedBlades.includes(blade.id);
            const isTrialActive = !isUnlocked && trialBladeId === blade.id;
            const isSelected = selectedBlade === blade.id || isTrialActive;
            const canAfford = petals >= blade.cost;

            return (
              <div
                key={blade.id}
                className={`w-full p-3 rounded-2xl border-2 transition-all flex items-center gap-2.5 ${
                  isSelected
                    ? 'bg-[#E8F0E5] border-[#2D4732] shadow-sm'
                    : isUnlocked || canAfford
                      ? 'bg-[#F3E9D2] border-[#C9A87C]'
                      : 'bg-[#F5EBD6]/90 border-[#D7C2A3]'
                }`}>
                <button
                  type="button"
                  onClick={() => onUnlockOrSelect(blade.id)}
                  disabled={!isUnlocked && !canAfford}
                  className={`flex-1 min-w-0 text-left flex items-center gap-3 touch-none pointer-events-auto ${
                    !isUnlocked && !canAfford ? 'cursor-not-allowed' : ''
                  }`}>
                  <span
                    className="w-10 h-10 rounded-xl border-2 border-white shadow-sm shrink-0 flex items-center justify-center"
                    style={{
                      background: blade.rainbow
                        ? 'linear-gradient(135deg, #F59E0B, #EC4899, #38BDF8)'
                        : blade.previewHex,
                    }}>
                    {isSelected ? (
                      <Check className="w-5 h-5 text-white drop-shadow" />
                    ) : !isUnlocked ? (
                      <Lock className="w-4 h-4 text-white/95 drop-shadow" />
                    ) : null}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-black text-sm text-[#2D4732]">
                      {blade.name}
                    </span>
                    <span className="block text-[11px] font-semibold text-[#5C735B] leading-snug">
                      {blade.description}
                    </span>
                  </span>
                </button>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  {isTrialActive ? (
                    <span className="px-2.5 py-1 rounded-full bg-[#2D4732] text-[#FAF5E8] text-[11px] font-black">
                      Trial Ready
                    </span>
                  ) : selectedBlade === blade.id ? (
                    <span className="px-2.5 py-1 rounded-full bg-[#2D4732] text-[#FAF5E8] text-[11px] font-black">
                      Equipped
                    </span>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onUnlockOrSelect(blade.id)}
                      className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EFE2C8] border border-[#C9A87C] text-[#2D4732] text-[11px] font-black touch-none pointer-events-auto">
                      Equip
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onUnlockOrSelect(blade.id)}
                        disabled={!canAfford}
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-black touch-none pointer-events-auto ${
                          canAfford
                            ? 'bg-[#E8A838] hover:brightness-105 border-[#B4690E] text-white'
                            : 'bg-[#EFE2C8] border-[#C9A87C] text-[#8C6D46] opacity-75'
                        }`}>
                        {blade.cost} 🌸
                      </button>
                      {canTrialBlade && (
                        <button
                          type="button"
                          onClick={() => onTrialBlade(blade.id)}
                          className="px-2.5 py-1 rounded-full bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] text-[11px] font-black flex items-center gap-1 touch-none pointer-events-auto">
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>Try (Ad)</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-base flex items-center justify-center gap-2 touch-none pointer-events-auto">
          <X className="w-4 h-4" />
          <span>Done</span>
        </button>
      </div>
    </MenuOverlay>
  );
}

interface MissionsModalProps {
  missions: MissionProgress[];
  petals: number;
  onClaimCompleted: () => void;
  onClose: () => void;
}

export function MissionsModal({
  missions,
  petals,
  onClaimCompleted,
  onClose,
}: MissionsModalProps) {
  const hasCompleted = missions.some((m) => m.completed);

  return (
    <MenuOverlay tone="neutral" zIndex={46}>
      <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
        <div className="w-full flex items-center justify-between mb-3">
          <h2
            style={{fontFamily: THEME.displayFont}}
            className="text-2xl sm:text-3xl font-black flex items-center gap-2">
            <Target className="w-6 h-6 text-[#4B7F52]" />
            <span>Garden Missions</span>
          </h2>
          <div className="px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#E8A838] text-xs font-black text-[#92400E]">
            {petals} 🌸
          </div>
        </div>

        <div className="w-full flex flex-col gap-2.5 mb-5">
          {missions.map((mp) => {
            const def = getMissionDef(mp.id);
            if (!def) return null;
            const pct = Math.min(100, Math.round((mp.progress / def.target) * 100));
            return (
              <div
                key={mp.id}
                className={`w-full p-3 rounded-2xl border-2 ${
                  mp.completed
                    ? 'bg-[#E8F0E5] border-[#4B7F52]'
                    : 'bg-[#F3E9D2] border-[#C9A87C]'
                }`}>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-black text-sm text-[#2D4732]">
                    {def.title}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#C9A87C] text-[11px] font-black text-[#B4690E]">
                    +{def.rewardPetals} 🌸
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#E5D8C0] overflow-hidden mb-1">
                  <div
                    className={`h-full transition-all ${
                      mp.completed ? 'bg-[#4B7F52]' : 'bg-[#E8A838]'
                    }`}
                    style={{width: `${pct}%`}}
                  />
                </div>
                <div className="text-[11px] font-extrabold text-[#5C735B] flex justify-between">
                  <span>
                    {mp.progress} / {def.target}
                  </span>
                  <span>{mp.completed ? 'Completed!' : `${pct}%`}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="w-full flex flex-col gap-2">
          {hasCompleted && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playConfirmSelect();
                onClaimCompleted();
              }}
              className="w-full min-h-[48px] bg-[#E8A838] hover:brightness-105 text-white px-6 py-2.5 rounded-full font-black text-sm flex items-center justify-center gap-2 touch-none pointer-events-auto">
              <Sparkles className="w-4 h-4" />
              <span>Refresh Completed Missions</span>
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => {
              gameAudio.playCrispClick();
              onClose();
            }}
            className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-base flex items-center justify-center gap-2 touch-none pointer-events-auto">
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>
    </MenuOverlay>
  );
}

interface LeaderboardModalProps {
  mode: GameMode;
  classicBest: number;
  arcadeBest: number;
  zenBest: number;
  entries: LeaderboardRow[];
  isLoading: boolean;
  onSelectMode: (mode: GameMode) => void;
  onClose: () => void;
}

export function LeaderboardModal({
  mode,
  classicBest,
  arcadeBest,
  zenBest,
  entries,
  isLoading,
  onSelectMode,
  onClose,
}: LeaderboardModalProps) {
  return (
    <MenuOverlay tone="neutral" zIndex={46}>
      <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
        <h2
          style={{fontFamily: THEME.displayFont}}
          className="text-2xl sm:text-3xl font-black mb-3 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-[#E8A838]" />
          <span>Garden Records</span>
        </h2>

        <div className="w-full grid grid-cols-3 gap-1.5 mb-4">
          {(
            [
              {id: 'classic', label: 'Classic', score: classicBest},
              {id: 'arcade', label: 'Arcade', score: arcadeBest},
              {id: 'zen', label: 'Zen 90s', score: zenBest},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                onSelectMode(tab.id);
              }}
              className={`p-2 rounded-2xl border-2 text-center transition-all touch-none pointer-events-auto ${
                mode === tab.id
                  ? 'bg-[#2D4732] border-[#1F3323] text-[#FAF5E8]'
                  : 'bg-[#F3E9D2] border-[#C9A87C] text-[#2D4732]'
              }`}>
              <div className="text-[10px] font-extrabold uppercase">
                {tab.label}
              </div>
              <div className="text-base font-black">{tab.score}</div>
            </button>
          ))}
        </div>

        <div className="w-full bg-[#F3E9D2] border border-[#D4BEA0] rounded-2xl p-3 mb-5 min-h-[120px] max-h-[42vh] overflow-y-auto">
          {isLoading ? (
            <div className="text-center text-xs font-bold text-[#5C735B] py-8">
              Loading leaderboard...
            </div>
          ) : entries.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {entries.map((row) => (
                <div
                  key={`${row.rank}-${row.name}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-extrabold ${
                    row.isCurrentPlayer
                      ? 'bg-[#FEF3C7] border-[#E8A838] text-[#92400E]'
                      : 'bg-[#FAF5E8] border-[#D7C2A3] text-[#2D4732]'
                  }`}>
                  <span className="flex items-center gap-2 truncate">
                    <span className="w-5 text-center font-black">
                      #{row.rank}
                    </span>
                    <span className="truncate">{row.name}</span>
                  </span>
                  <span className="font-black">{row.score} pts</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 flex flex-col items-center gap-1.5">
              <Award className="w-7 h-7 text-[#E8A838]" />
              <div className="text-sm font-black text-[#2D4732]">
                Personal Best:{' '}
                {mode === 'classic'
                  ? classicBest
                  : mode === 'arcade'
                    ? arcadeBest
                    : zenBest}{' '}
                pts
              </div>
              <div className="text-xs font-semibold text-[#5C735B]">
                Portal global scores sync automatically when hosted on supported
                platforms.
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-base flex items-center justify-center gap-2 touch-none pointer-events-auto">
          <X className="w-4 h-4" />
          <span>Close</span>
        </button>
      </div>
    </MenuOverlay>
  );
}

interface PauseMenuModalProps {
  selectedMode: GameMode;
  score: number;
  strings: LocalizedStrings;
  isMusicMuted: boolean;
  isSfxMuted: boolean;
  hapticsEnabled: boolean;
  qualityMode: QualityMode;
  onResume: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleHaptics: () => void;
  onCycleQuality: () => void;
  onRetry: () => void;
  onHowToPlay: () => void;
  onQuitToMenu: () => void;
}

export function PauseMenuModal({
  selectedMode,
  score,
  strings,
  isMusicMuted,
  isSfxMuted,
  hapticsEnabled,
  qualityMode,
  onResume,
  onToggleMusic,
  onToggleSfx,
  onToggleHaptics,
  onCycleQuality,
  onRetry,
  onHowToPlay,
  onQuitToMenu,
}: PauseMenuModalProps) {
  const modeTitle =
    selectedMode === 'classic'
      ? strings.classicLabel
      : selectedMode === 'arcade'
        ? strings.arcadeLabel
        : strings.zenLabel;

  return (
    <MenuOverlay tone="neutral" zIndex={40}>
      <div className="w-full max-w-md md:max-w-lg bg-[#FAF5E8] border-4 border-[#C9A87C] rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-[#2D4732]">
        <h2
          style={{fontFamily: THEME.displayFont}}
          className="text-3xl md:text-4xl font-black mb-1 text-center">
          Game Menu
        </h2>
        <p className="text-xs font-bold uppercase tracking-wider text-[#8C6D46] mb-5">
          {modeTitle} • Score {score}
        </p>

        <button
          type="button"
          autoFocus
          onClick={onResume}
          className="w-full min-h-[48px] bg-[#2D4732] hover:bg-[#3A5B40] text-[#FAF5E8] px-6 py-3 rounded-full font-black text-lg flex items-center justify-center gap-2 mb-3 shadow-md touch-none pointer-events-auto">
          <Play className="w-5 h-5 fill-current" />
          <span>{strings.resume}</span>
        </button>

        <div className="w-full grid grid-cols-2 gap-2 mb-3">
          <button
            type="button"
            onClick={onToggleMusic}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
            {isMusicMuted ? (
              <VolumeX className="w-4 h-4 text-[#D9443A]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#4B7F52]" />
            )}
            <span>Music: {isMusicMuted ? 'Off' : 'On'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSfx}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
            {isSfxMuted ? (
              <VolumeX className="w-4 h-4 text-[#D9443A]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#4B7F52]" />
            )}
            <span>SFX: {isSfxMuted ? 'Off' : 'On'}</span>
          </button>
        </div>

        <div className="w-full grid grid-cols-2 gap-2 mb-3">
          <button
            type="button"
            onClick={onToggleHaptics}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
            <Zap className="w-4 h-4 text-[#E8A838]" />
            <span>Vibe: {hapticsEnabled ? 'On' : 'Off'}</span>
          </button>
          <button
            type="button"
            onClick={onCycleQuality}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-[#EFE2C8] hover:bg-[#E4D1AD] border-2 border-[#C9A87C] font-bold text-sm flex items-center justify-center gap-1.5 touch-none pointer-events-auto">
            <Sparkles className="w-4 h-4 text-[#4B7F52]" />
            <span>
              Perf:{' '}
              {qualityMode === 'auto'
                ? 'Auto'
                : qualityMode === 'high'
                  ? 'High'
                  : 'Smooth'}
            </span>
          </button>
        </div>

        <div className="w-full flex flex-col gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[#F3E9D2] hover:bg-[#E8D8B5] border-2 border-[#B38E62] font-extrabold text-sm flex items-center justify-center gap-2 touch-none pointer-events-auto">
            <RotateCw className="w-4 h-4" />
            <span>Restart Run</span>
          </button>

          <button
            type="button"
            onClick={onHowToPlay}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[#F3E9D2] hover:bg-[#E8D8B5] border-2 border-[#B38E62] font-extrabold text-sm flex items-center justify-center gap-2 touch-none pointer-events-auto">
            <HelpCircle className="w-4 h-4" />
            <span>{strings.howToPlay}</span>
          </button>

          <button
            type="button"
            onClick={onQuitToMenu}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[#F9E4E2] hover:bg-[#F3CFCB] border-2 border-[#D9827C] text-[#9E352E] font-extrabold text-sm flex items-center justify-center gap-2 touch-none pointer-events-auto">
            <Home className="w-4 h-4" />
            <span>{strings.mainMenu}</span>
          </button>
        </div>
      </div>
    </MenuOverlay>
  );
}
