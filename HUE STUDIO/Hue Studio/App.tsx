// tslint:disable
/* eslint-disable */
import {
  Check,
  Eye,
  Film,
  Flame,
  HelpCircle,
  Home,
  Menu,
  Play,
  RotateCw,
  Settings,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AirbrushIcon,
  BlankPageIcon,
  BlendIcon,
  BrushIcon,
  BucketIcon,
  CatalogIcon,
  CheckCircleIcon,
  DownloadIcon,
  EraserIcon,
  EyedropperIcon,
  GridGuideIcon,
  InkPenIcon,
  LayersIcon,
  LockIcon,
  MarkerIcon,
  PanHandIcon,
  PhotoUploadIcon,
  RedoIcon,
  ResetIcon,
  SaveGalleryIcon,
  SearchIcon,
  SymmetryIcon,
  UndoIcon,
  UnlockIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './StudioIcons';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ColorWheel} from './ColorWheel';
import {
  applyBrushStroke,
  applyInkPenStroke,
  COMIC_INK,
  compileUnit,
  createBlankPaintCanvas,
  drawDecorativeMotifBorder,
  drawPaperGuide,
  drawUnitVectorArtwork,
  eraseInkLines,
  evaluateArtworkScore,
  fillRegionWithTargetColor,
  floodFillCanvas,
  refreshInkMaskFromLineCanvas,
  sampleColorFromCanvas,
  type CompiledUnitData,
  type InkRenderStyle,
  type PaintTool,
  type ScoreEvaluation,
  type SymmetryMode,
} from './coloringEngine';
import {getConfig, STUDIO_ASSETS, THEME} from './constants';
import {
  copyArtworkToClipboard,
  dataUrlToBlob,
  deliverArtworkDownload,
  isEmbeddedIframe,
  printArtworkSheet,
  renderArtworkExport,
  renderCompactGalleryThumb,
  shareArtworkNative,
  type ExportFormat,
  type RenderedArtworkExport,
} from './exportUtils';
import {
  createSampleStudioStillLife,
  processPhotoToColoringUnit,
  type PhotoFilterStyle,
} from './photoImporter';
import {
  getPlatformTarget,
  playgamaBridge,
  type PlaygamaPlatformStatus,
} from './platform/PlaygamaBridge';
import {
  getDailyPickUnitIndex,
  getTodayDateKey,
  studioSaveManager,
  type ArtworkDraftRecord,
  type DraftSummary,
  type StudioPreferences,
  type StudioProfileState,
} from './storage/StudioSaveManager';
import {
  createFreeCanvasUnit,
  CURATED_UNITS,
  FREE_CANVAS_PRESETS,
  type ColoringUnit,
  type FreeCanvasPreset,
  type PaperGuideMode,
  type PaperOrientation,
  type SketchMotif,
  type UnitCategory,
} from './templates';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  createFixedStepper,
  drawBackground,
  formatTime,
  gameAudio,
  MenuOverlay,
  Overlay,
  prepareCanvas,
  useAssets,
  useInput,
  useIsMobile,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

const BACKGROUND_MUSIC_URL = STUDIO_ASSETS.bgmStudio;
const TOTAL_LEVELS = CURATED_UNITS.length;
const STORAGE_KEY = 'hue_studio_gallery_v1';
const FREE_GALLERY_KEY = 'hue_studio_free_gallery_v1';

const ASSETS_MANIFEST: Record<string, string> = {
  pip_mascot: STUDIO_ASSETS.pipMascot,
  studio_backdrop: STUDIO_ASSETS.studioBackdrop,
  trophy_crest: STUDIO_ASSETS.trophyCrest,
};

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
}

interface PaperSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SavedArtworkRecord {
  unitId: string;
  title: string;
  bestAccuracy: number;
  bestPoints: number;
  stars: number;
  thumbnail?: string;
  completedAt: number;
}

interface SavedFreeCanvasRecord {
  id: string;
  title: string;
  preset: FreeCanvasPreset;
  guide: PaperGuideMode;
  paintDataUrl: string;
  lineArtDataUrl: string;
  thumbnail: string;
  strokeCount: number;
  updatedAt: number;
}

interface UndoSnapshot {
  paint: ImageData;
  lineArt?: ImageData;
  detailArt?: ImageData;
  hasCustomInkEdits?: boolean;
}

function loadGalleryRecords(): Record<string, SavedArtworkRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveGalleryRecords(records: Record<string, SavedArtworkRecord>) {
  const json = JSON.stringify(records);
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // Ignore quota exceeded
  }
  void playgamaBridge.storageSet({[STORAGE_KEY]: json});
}

function loadFreeCanvasRecords(): SavedFreeCanvasRecord[] {
  try {
    const raw = localStorage.getItem(FREE_GALLERY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFreeCanvasRecords(records: SavedFreeCanvasRecord[]) {
  const sliced = records.slice(0, 12);
  const json = JSON.stringify(sliced);
  try {
    localStorage.setItem(FREE_GALLERY_KEY, json);
  } catch {
    // Ignore quota exceeded
  }
  void playgamaBridge.storageSet({[FREE_GALLERY_KEY]: json});
}

function getPaperDimensionsForOrientation(
  orient: PaperOrientation,
  baseW: number,
  baseH: number,
): {width: number; height: number} {
  if (orient === 'portrait') return {width: baseH, height: baseW};
  if (orient === 'square') return {width: 560, height: 560};
  return {width: baseW, height: baseH};
}

function getSymmetryPoints(
  x: number,
  y: number,
  w: number,
  h: number,
  mode: SymmetryMode,
): Array<[number, number]> {
  if (mode === 'horizontal') {
    return [
      [x, y],
      [w - x, y],
    ];
  }
  if (mode === 'mandala') {
    return [
      [x, y],
      [w - x, y],
      [x, h - y],
      [w - x, h - y],
    ];
  }
  return [[x, y]];
}

interface UnitPreviewThumbProps {
  unit: ColoringUnit;
  savedThumb?: string;
  showColor: boolean;
  motif?: SketchMotif;
  inkStyle?: InkRenderStyle;
  className?: string;
}

const UnitPreviewThumb: React.FC<UnitPreviewThumbProps> = React.memo(
  ({
    unit,
    savedThumb,
    showColor,
    motif = 'clean',
    inkStyle = 'storybook',
    className,
  }: UnitPreviewThumbProps) => {
    const thumbCanvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
      if (savedThumb && showColor) return;
      const canvas = thumbCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = THEME.paperBg;
      ctx.fillRect(0, 0, w, h);

      if (unit.isCustom) {
        const src = showColor
          ? unit.customReferenceDataUrl
          : unit.customLineArtDataUrl;
        if (src) {
          const img = new Image();
          img.onload = () => {
            ctx.fillStyle = THEME.paperBg;
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            drawDecorativeMotifBorder(ctx, w, h, motif, COMIC_INK, inkStyle);
          };
          img.src = src;
        }
        return;
      }

      drawUnitVectorArtwork(
        ctx,
        unit,
        w,
        h,
        showColor ? 'color-reference' : 'line-only',
        640,
        480,
        motif,
        inkStyle,
      );
    }, [unit, savedThumb, showColor, motif, inkStyle]);

    if (savedThumb && showColor) {
      return (
        <img
          src={savedThumb}
          alt={unit.title}
          className={className ?? 'w-full h-full object-cover'}
        />
      );
    }

    return (
      <canvas
        ref={thumbCanvasRef}
        width={320}
        height={240}
        className={className ?? 'w-full h-full object-contain'}
      />
    );
  },
);

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workspaceContainerRef = useRef<HTMLDivElement>(null);
  const stepperRef = useRef<ReturnType<typeof createFixedStepper> | undefined>(undefined);
  const isMobile = useIsMobile();
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);

  const canvasWidth = getConfig('baseCanvasWidth') as number;
  const canvasHeight = getConfig('baseCanvasHeight') as number;
  const basePaperW = getConfig('paperWidth') as number;
  const basePaperH = getConfig('paperHeight') as number;
  const [initialStudioProfile] = useState<StudioProfileState>(() =>
    studioSaveManager.loadLocalProfile({
      brushSize: getConfig('defaultBrushSize') as number,
      stayInsideLines: getConfig('stayInsideLinesDefault') as boolean,
      showRegionHints: getConfig('showRegionHintsDefault') as boolean,
      isSfxMuted: gameAudio.getMuteState(),
    }),
  );

  const [paperOrientation, setPaperOrientation] =
    useState<PaperOrientation>('landscape');
  const [sketchMotif, setSketchMotif] = useState<SketchMotif>(
    initialStudioProfile.preferences.sketchMotif,
  );
  const [inkStyle, setInkStyle] = useState<InkRenderStyle>(
    initialStudioProfile.preferences.inkStyle,
  );
  const [paperGuide, setPaperGuide] = useState<PaperGuideMode>('white');
  const [symmetryMode, setSymmetryMode] = useState<SymmetryMode>('off');
  const [freePresetChoice, setFreePresetChoice] =
    useState<FreeCanvasPreset>('landscape');
  const [freeGuideChoice, setFreeGuideChoice] =
    useState<PaperGuideMode>('white');
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [zenMode, setZenMode] = useState<boolean>(
    initialStudioProfile.preferences.zenMode,
  );
  const [studioProfile, setStudioProfile] =
    useState<StudioProfileState>(initialStudioProfile);
  const [draftSummaries, setDraftSummaries] = useState<
    Record<string, DraftSummary>
  >(() => studioSaveManager.loadLocalDraftSummaries());
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle',
  );
  const [confirmResetSave, setConfirmResetSave] = useState(false);

  const [platformStatus, setPlatformStatus] = useState<PlaygamaPlatformStatus>(
    () => playgamaBridge.getStatus(),
  );
  const [platformPaused, setPlatformPaused] = useState(false);

  const paperDims = getPaperDimensionsForOrientation(
    paperOrientation,
    basePaperW,
    basePaperH,
  );
  const paperWidth = paperDims.width;
  const paperHeight = paperDims.height;
  const paperWidthRef = useRef(paperWidth);
  paperWidthRef.current = paperWidth;
  const paperHeightRef = useRef(paperHeight);
  paperHeightRef.current = paperHeight;
  const sketchMotifRef = useRef<SketchMotif>(sketchMotif);
  sketchMotifRef.current = sketchMotif;
  const inkStyleRef = useRef<InkRenderStyle>(inkStyle);
  inkStyleRef.current = inkStyle;
  const paperGuideRef = useRef<PaperGuideMode>(paperGuide);
  paperGuideRef.current = paperGuide;
  const symmetryModeRef = useRef<SymmetryMode>(symmetryMode);
  symmetryModeRef.current = symmetryMode;

  const viewportSizeRef = useRef<{width: number; height: number}>({
    width: canvasWidth,
    height: canvasHeight,
  });

  useEffect(() => {
    const el = workspaceContainerRef.current;
    if (!el) return;
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 32 && rect.height >= 32) {
        viewportSizeRef.current = {
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      }
    };
    syncSize();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncSize);
      ro.observe(el);
    }
    window.addEventListener('resize', syncSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  if (!stepperRef.current) {
    stepperRef.current = createFixedStepper(
      getConfig('stepMs') as number,
      getConfig('maxSubSteps') as number,
    );
  }

  // Inject mobile touch/slider CSS cleanly (and external fonts only inside Playground sandbox)
  useEffect(() => {
    if (getPlatformTarget() === 'playground') {
      const id = 'hue-studio-fonts';
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700;800&display=swap';
        document.head.appendChild(link);
      }
    }

    const styleId = 'hue-studio-mobile-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        .hue-tool-strip {
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          touch-action: pan-x;
          overscroll-behavior-x: contain;
        }
        .hue-scroll-sheet {
          -webkit-overflow-scrolling: touch;
          touch-action: pan-y;
          overscroll-behavior-y: contain;
        }
        input[type="range"].hue-slider {
          -webkit-appearance: none;
          appearance: none;
          height: 44px;
          background: transparent;
          touch-action: pan-y;
          cursor: pointer;
        }
        input[type="range"].hue-slider::-webkit-slider-runnable-track {
          height: 8px;
          border-radius: 999px;
          background: #DFD3C3;
        }
        input[type="range"].hue-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 26px;
          height: 26px;
          border-radius: 999px;
          background: #E86F52;
          border: 2.5px solid #FFFEFA;
          box-shadow: 0 2px 6px rgba(45, 39, 36, 0.32);
          margin-top: -9px;
        }
        input[type="range"].hue-slider.hue-slider-sage::-webkit-slider-thumb {
          background: #4A6B65;
        }
        input[type="range"].hue-slider::-moz-range-track {
          height: 8px;
          border-radius: 999px;
          background: #DFD3C3;
        }
        input[type="range"].hue-slider::-moz-range-thumb {
          width: 26px;
          height: 26px;
          border-radius: 999px;
          background: #E86F52;
          border: 2.5px solid #FFFEFA;
          box-shadow: 0 2px 6px rgba(45, 39, 36, 0.32);
        }
        input[type="range"].hue-slider.hue-slider-sage::-moz-range-thumb {
          background: #4A6B65;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // --- SAVE/RESUME HOOK ---
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const startLevel = persistenceEnabled
    ? Math.min(Math.max(1, initialLevel), TOTAL_LEVELS)
    : Math.min(Math.max(1, initialStudioProfile.lastLevel || 1), TOTAL_LEVELS);
  const startScore = persistenceEnabled
    ? initialScore
    : initialStudioProfile.totalCumulativeScore || 0;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<{
    status:
      | 'START'
      | 'PLAYING'
      | 'PAUSED'
      | 'GAME_OVER'
      | 'VICTORY'
      | 'LEVEL_COMPLETE';
    score: number;
    level: number;
    timer: number;
  }>({
    status: 'START',
    score: startScore,
    level: startLevel,
    timer: 0,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START';
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (
      getPlatformTarget() === 'playground' &&
      window.parent &&
      window.parent !== window
    ) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status]);

  // --- PLAYGAMA BRIDGE v2 INITIALIZATION & CLOUD SAVE SYNC ---
  useEffect(() => {
    let active = true;
    const unsubscribe = playgamaBridge.subscribe({
      onStatusChange: (status) => {
        if (active) setPlatformStatus(status);
      },
      onPauseChange: (paused) => {
        if (active) setPlatformPaused(paused);
      },
    });

    playgamaBridge.initialize().then(async (status) => {
      if (!active) return;
      setPlatformStatus(status);
      setPlatformPaused(status.isPaused);

      // Sync persisted custom photo units & IndexedDB + Cloud drafts & profile
      const [savedCustomUnits, synced, saved] = await Promise.all([
        studioSaveManager.loadAllCustomUnits(),
        studioSaveManager.syncFromCloudAndLocal(
          studioProfileRef.current,
          draftSummariesRef.current,
        ),
        playgamaBridge.storageGet([STORAGE_KEY, FREE_GALLERY_KEY]),
      ]);
      if (!active) return;

      if (savedCustomUnits.length > 0) {
        setCustomUnits((prev) => {
          const seen = new Set(prev.map((u) => u.id));
          return [...prev, ...savedCustomUnits.filter((u) => !seen.has(u.id))];
        });
      }

      setStudioProfile(synced.profile);
      studioProfileRef.current = synced.profile;
      setDraftSummaries(synced.summaries);
      draftSummariesRef.current = synced.summaries;

      const prefs = synced.profile.preferences;
      setInkStyle(prefs.inkStyle);
      inkStyleRef.current = prefs.inkStyle;
      setSketchMotif(prefs.sketchMotif);
      sketchMotifRef.current = prefs.sketchMotif;
      setStayInsideLines(prefs.stayInsideLines);
      setShowRegionHints(prefs.showRegionHints);
      setIsMusicMuted(prefs.isMusicMuted);
      if (prefs.isSfxMuted !== gameAudio.getMuteState()) {
        gameAudio.toggleMute();
        setIsSfxMuted(gameAudio.getMuteState());
      }
      setBrushSize(prefs.brushSize);
      setBrushOpacity(prefs.brushOpacity);
      setZenMode(prefs.zenMode);
      if (Array.isArray(prefs.recentColors) && prefs.recentColors.length > 0) {
        setRecentColors(prefs.recentColors);
      }

      if (saved[STORAGE_KEY]) {
        try {
          const remote = JSON.parse(saved[STORAGE_KEY]) as Record<
            string,
            SavedArtworkRecord
          >;
          if (remote && typeof remote === 'object') {
            setGalleryRecords((prev) => {
              const merged: Record<string, SavedArtworkRecord> = {...prev};
              for (const [k, rec] of Object.entries(remote)) {
                const ex = merged[k];
                if (!ex || rec.bestAccuracy > ex.bestAccuracy) {
                  merged[k] = rec;
                }
              }
              return merged;
            });
          }
        } catch {
          // Ignore malformed cloud data
        }
      }

      if (saved[FREE_GALLERY_KEY]) {
        try {
          const remoteFree = JSON.parse(
            saved[FREE_GALLERY_KEY],
          ) as SavedFreeCanvasRecord[];
          if (Array.isArray(remoteFree)) {
            setFreeCanvasRecords((prev) => {
              const byId = new Map<string, SavedFreeCanvasRecord>();
              for (const r of prev) byId.set(r.id, r);
              for (const r of remoteFree) {
                const ex = byId.get(r.id);
                if (!ex || r.updatedAt > ex.updatedAt) {
                  byId.set(r.id, r);
                }
              }
              return Array.from(byId.values())
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .slice(0, 12);
            });
          }
        } catch {
          // Ignore malformed cloud free canvas records
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (assetsReady) {
      playgamaBridge.notifyGameReady();
    }
  }, [assetsReady]);

  const inputRef = useInput(canvasRef, true, {
    width: canvasWidth,
    height: canvasHeight,
  });

  // --- STUDIO UI & MENU STATES ---
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [isMobileColorOpen, setIsMobileColorOpen] = useState(false);
  const [isMobileToolsOpen, setIsMobileToolsOpen] = useState(false);
  const mobileToolStripRef = useRef<HTMLDivElement>(null);
  const [catalogFilter, setCatalogFilter] = useState<
    'All' | UnitCategory | 'Gallery'
  >('All');
  const [catalogShowColor, setCatalogShowColor] = useState<boolean>(false);
  const [hoveredCatalogId, setHoveredCatalogId] = useState<string | null>(null);
  interface ExportBundle {
    rendered: RenderedArtworkExport;
    coloredRendered: RenderedArtworkExport;
    lineArtRendered: RenderedArtworkExport;
    coloredDataUrl: string;
    lineArtDataUrl: string;
    coloredFilename: string;
    lineArtFilename: string;
    widthPx: number;
    heightPx: number;
    activeTab: 'colored' | 'lineart';
    format: ExportFormat;
    scaleFactor: 2 | 4;
    deliveryHint?: string;
  }
  const [exportPreview, setExportPreview] = useState<ExportBundle | null>(null);
  const [overlayExportPreview, setOverlayExportPreview] =
    useState<ExportBundle | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportScale, setExportScale] = useState<2 | 4>(2);
  const [isExportRendering, setIsExportRendering] = useState<boolean>(false);
  const [isAdGatingExport, setIsAdGatingExport] = useState<boolean>(false);
  const adGateInFlightRef = useRef<boolean>(false);
  const [eraseInkMode, setEraseInkMode] = useState<boolean>(false);
  const eraseInkModeRef = useRef<boolean>(false);
  eraseInkModeRef.current = eraseInkMode;
  const [pngToast, setPngToast] = useState<{
    message: string;
    bundle: ExportBundle;
  } | null>(null);
  const [regionToast, setRegionToast] = useState<string | null>(null);
  const [copiedPngFeedback, setCopiedPngFeedback] = useState<boolean>(false);

  const [isMusicMuted, setIsMusicMuted] = useState(
    initialStudioProfile.preferences.isMusicMuted,
  );
  const [isSfxMuted, setIsSfxMuted] = useState(() => {
    if (
      initialStudioProfile.preferences.isSfxMuted &&
      !gameAudio.getMuteState()
    ) {
      gameAudio.toggleMute();
    }
    return gameAudio.getMuteState();
  });

  // --- ACTIVE UNIT & COLORING TOOLS STATE ---
  const [customUnits, setCustomUnits] = useState<ColoringUnit[]>([]);
  const [activeUnit, setActiveUnit] = useState<ColoringUnit>(
    () =>
      CURATED_UNITS.find((u) => u.id === initialStudioProfile.lastUnitId) ??
      CURATED_UNITS[startLevel - 1] ??
      CURATED_UNITS[0],
  );
  const [activeTool, setActiveTool] = useState<PaintTool>('bucket');
  const [activeColor, setActiveColor] = useState<string>(
    () =>
      (
        CURATED_UNITS.find((u) => u.id === initialStudioProfile.lastUnitId) ??
        CURATED_UNITS[startLevel - 1] ??
        CURATED_UNITS[0]
      ).palette[0].hex,
  );
  const [recentColors, setRecentColors] = useState<string[]>(
    initialStudioProfile.preferences.recentColors,
  );
  const [brushSize, setBrushSize] = useState<number>(
    initialStudioProfile.preferences.brushSize,
  );
  const [brushOpacity, setBrushOpacity] = useState<number>(
    initialStudioProfile.preferences.brushOpacity,
  );
  const [stayInsideLines, setStayInsideLines] = useState<boolean>(
    initialStudioProfile.preferences.stayInsideLines,
  );
  const [showRegionHints, setShowRegionHints] = useState<boolean>(
    initialStudioProfile.preferences.showRegionHints,
  );
  const [showReferencePeek, setShowReferencePeek] = useState<boolean>(false);
  const [isPanMode, setIsPanMode] = useState<boolean>(false);
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [hoveredRegionInfo, setHoveredRegionInfo] = useState<{
    name: string;
    targetColor: string;
  } | null>(null);

  // Live Evaluation & History State
  const [liveEval, setLiveEval] = useState<ScoreEvaluation>({
    coveragePct: 0,
    colorMatchPct: 0,
    cleanlinessPct: 100,
    matchingScore: 0,
    stars: 0,
    points: 0,
    uncoloredRegionIndices: [],
    regionCoverage: {},
  });
  const [submittedEval, setSubmittedEval] = useState<ScoreEvaluation | null>(
    null,
  );
  const [galleryRecords, setGalleryRecords] = useState<
    Record<string, SavedArtworkRecord>
  >(() => loadGalleryRecords());
  const [freeCanvasRecords, setFreeCanvasRecords] = useState<
    SavedFreeCanvasRecord[]
  >(() => loadFreeCanvasRecords());
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Photo Importer State
  const [importSensitivity, setImportSensitivity] = useState<number>(52);
  const [importFilterStyle, setImportFilterStyle] =
    useState<PhotoFilterStyle>('sketch');
  const [importOrientation, setImportOrientation] =
    useState<PaperOrientation>('landscape');
  const [importTitle, setImportTitle] = useState<string>('My Studio Photo');
  const importSourceRef = useRef<HTMLImageElement | HTMLCanvasElement | null>(
    null,
  );
  const importPreviewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [hasImportSource, setHasImportSource] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- SIMULATION REFS (60 FPS safe, zero re-render churn) ---
  const compiledUnitRef = useRef<CompiledUnitData | null>(null);
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const customAssetsMapRef = useRef<
    Map<
      string,
      {
        lineArtCanvas: HTMLCanvasElement;
        referenceCanvas: HTMLCanvasElement;
        regionIdMap: Int32Array;
        inkMask: Uint8Array;
        regions: CompiledUnitData['regions'];
      }
    >
  >(new Map());

  const undoStackRef = useRef<UndoSnapshot[]>([]);
  const redoStackRef = useRef<UndoSnapshot[]>([]);

  // Camera state for Paper Canvas inside the studio viewport
  const camRef = useRef({
    zoom: 1,
    targetZoom: 1,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
  });

  // Pointer & Stroke state
  const pointerStateRef = useRef<{
    isPainting: boolean;
    isPanning: boolean;
    lastPaperX: number;
    lastPaperY: number;
    lastScreenX: number;
    lastScreenY: number;
    lockedRegionId: number;
    hoverPaperX: number;
    hoverPaperY: number;
    isInsidePaper: boolean;
    spaceHeld: boolean;
  }>({
    isPainting: false,
    isPanning: false,
    lastPaperX: 0,
    lastPaperY: 0,
    lastScreenX: 0,
    lastScreenY: 0,
    lockedRegionId: 0,
    hoverPaperX: -1,
    hoverPaperY: -1,
    isInsidePaper: false,
    spaceHeld: false,
  });

  const activePointersRef = useRef<Map<number, {x: number; y: number}>>(
    new Map(),
  );
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midX: number;
    midY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const ripplesRef = useRef<RippleEffect[]>([]);
  const confettiRef = useRef<ConfettiParticle[]>([]);
  const paperSparklesRef = useRef<PaperSparkle[]>([]);
  const completedRegionsRef = useRef<Set<number>>(new Set());
  const paperGrainPatternRef = useRef<CanvasPattern | null>(null);
  const pngToastTimerRef = useRef<number | null>(null);
  const regionToastTimerRef = useRef<number | null>(null);
  const uncoloredPulseTimerRef = useRef<number>(0);
  const uncoloredRegionsRef = useRef<number[]>([]);

  // Refs for latest React settings used inside canvas event callbacks & RAF
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const activeColorRef = useRef(activeColor);
  activeColorRef.current = activeColor;
  const brushSizeRef = useRef(brushSize);
  brushSizeRef.current = brushSize;
  const brushOpacityRef = useRef(brushOpacity);
  brushOpacityRef.current = brushOpacity;
  const stayInsideLinesRef = useRef(stayInsideLines);
  stayInsideLinesRef.current = stayInsideLines;
  const showReferencePeekRef = useRef(showReferencePeek);
  showReferencePeekRef.current = showReferencePeek;
  const isPanModeRef = useRef(isPanMode);
  isPanModeRef.current = isPanMode;
  const showRegionHintsRef = useRef(showRegionHints);
  showRegionHintsRef.current = showRegionHints;
  const zenModeRef = useRef(zenMode);
  zenModeRef.current = zenMode;
  const studioProfileRef = useRef(studioProfile);
  studioProfileRef.current = studioProfile;
  const draftSummariesRef = useRef(draftSummaries);
  draftSummariesRef.current = draftSummaries;
  const strokeCountRef = useRef(strokeCount);
  strokeCountRef.current = strokeCount;
  const isDirtyDraftRef = useRef(false);
  const draftSaveTimerRef = useRef<number | null>(null);
  const loadedUnitIdRef = useRef<string>(activeUnit.id);
  const persistCurrentDraftNowRef = useRef<() => Promise<void>>(() =>
    Promise.resolve(),
  );
  const scheduleDraftAutoSaveRef = useRef<() => void>(() => {});

  const isOverlayBlockingCanvas =
    gameState.status !== 'PLAYING' ||
    platformPaused ||
    isGameMenuOpen ||
    isHowToPlayOpen ||
    isCatalogOpen ||
    isImporterOpen ||
    isMobileColorOpen ||
    isMobileToolsOpen ||
    exportPreview !== null;
  const isOverlayBlockingRef = useRef(isOverlayBlockingCanvas);
  isOverlayBlockingRef.current = isOverlayBlockingCanvas;

  // --- PROFILE & AUTO-SAVE PROGRESS HELPERS ---
  const persistProfileUpdate = useCallback(
    (updater: (prev: StudioProfileState) => StudioProfileState) => {
      setStudioProfile((prev) => {
        const next = updater(prev);
        studioProfileRef.current = next;
        studioSaveManager.saveProfile(next);
        return next;
      });
    },
    [],
  );

  const persistPreferencesPatch = useCallback(
    (patch: Partial<StudioPreferences>) => {
      persistProfileUpdate((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        preferences: {
          ...prev.preferences,
          ...patch,
        },
      }));
    },
    [persistProfileUpdate],
  );

  // --- HELPER FUNCTIONS ---
  const pushRecentColor = useCallback(
    (hex: string) => {
      const upper = hex.toUpperCase();
      setRecentColors((prev) => {
        const next = [upper, ...prev.filter((c) => c !== upper)].slice(0, 8);
        persistPreferencesPatch({recentColors: next});
        return next;
      });
    },
    [persistPreferencesPatch],
  );

  const selectColor = useCallback(
    (hex: string) => {
      const upper = hex.toUpperCase();
      setActiveColor(upper);
      pushRecentColor(upper);
    },
    [pushRecentColor],
  );

  const resetView = useCallback(() => {
    camRef.current = {
      zoom: 1,
      targetZoom: 1,
      panX: 0,
      panY: 0,
      targetPanX: 0,
      targetPanY: 0,
    };
    setZoomPct(100);
  }, []);

  const adjustZoom = useCallback((delta: number) => {
    const next = Math.max(0.5, Math.min(4.0, camRef.current.targetZoom + delta));
    camRef.current.targetZoom = next;
    setZoomPct(Math.round(next * 100));
  }, []);

  const refreshLiveEvaluation = useCallback(() => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || !compiled) return;
    if (compiled.unit.isFreeCanvas) return;

    const evalResult = evaluateArtworkScore(paint, compiled);
    setLiveEval(evalResult);

    let newlyCompletedName: string | null = null;
    for (const reg of compiled.regions) {
      if (reg.pixelCount < 45) continue;
      const cov = evalResult.regionCoverage[reg.index] ?? 0;
      if (cov >= 88 && !completedRegionsRef.current.has(reg.index)) {
        completedRegionsRef.current.add(reg.index);
        newlyCompletedName = reg.name;
        const sparkleColors = [reg.targetColor, '#E5A93B', '#FFFEFA', '#E86F52'];
        for (let k = 0; k < 14; k++) {
          const ang = (Math.PI * 2 * k) / 14 + Math.random() * 0.3;
          const spd = 28 + Math.random() * 64;
          paperSparklesRef.current.push({
            x: reg.centroidX,
            y: reg.centroidY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 14,
            size: 3.5 + Math.random() * 4.5,
            color: sparkleColors[k % sparkleColors.length],
            life: 0.75 + Math.random() * 0.35,
            maxLife: 1.0,
          });
        }
      }
    }
    if (newlyCompletedName && gameStateRef.current.status === 'PLAYING') {
      gameAudio.playCoinPickup();
      setRegionToast(`${newlyCompletedName} colored!`);
      if (regionToastTimerRef.current) {
        window.clearTimeout(regionToastTimerRef.current);
      }
      regionToastTimerRef.current = window.setTimeout(() => {
        setRegionToast(null);
      }, 2200);
    }

    setGameState((prev) => {
      if (prev.status !== 'PLAYING') return prev;
      const nextScore = levelStartScoreRef.current + evalResult.points;
      if (prev.score === nextScore) return prev;
      return {...prev, score: nextScore};
    });
  }, []);

  const pushUndoSnapshot = useCallback(() => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint) return;
    const ctx = paint.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;

    const snap: UndoSnapshot = {
      paint: ctx.getImageData(0, 0, paint.width, paint.height),
      hasCustomInkEdits: Boolean(compiled?.hasCustomInkEdits),
    };
    if (
      compiled &&
      (compiled.unit.isFreeCanvas ||
        compiled.hasCustomInkEdits ||
        activeToolRef.current === 'ink_pen' ||
        (activeToolRef.current === 'eraser' && eraseInkModeRef.current))
    ) {
      const lCtx = compiled.lineArtCanvas.getContext('2d', {
        willReadFrequently: true,
      });
      if (lCtx) {
        snap.lineArt = lCtx.getImageData(
          0,
          0,
          compiled.lineArtCanvas.width,
          compiled.lineArtCanvas.height,
        );
      }
      const dCtx = compiled.detailArtCanvas?.getContext('2d', {
        willReadFrequently: true,
      });
      if (dCtx) {
        snap.detailArt = dCtx.getImageData(
          0,
          0,
          compiled.detailArtCanvas.width,
          compiled.detailArtCanvas.height,
        );
      }
    }

    const maxSteps = getConfig('maxUndoSteps') as number;
    undoStackRef.current.push(snap);
    if (undoStackRef.current.length > maxSteps) {
      undoStackRef.current.shift();
    }
    redoStackRef.current = [];
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(false);
  }, []);

  const handleUndo = useCallback(() => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || undoStackRef.current.length === 0) return;
    const ctx = paint.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;

    const currentSnap: UndoSnapshot = {
      paint: ctx.getImageData(0, 0, paint.width, paint.height),
      hasCustomInkEdits: Boolean(compiled?.hasCustomInkEdits),
    };
    const lCtx = compiled?.lineArtCanvas.getContext('2d', {
      willReadFrequently: true,
    });
    const dCtx = compiled?.detailArtCanvas?.getContext('2d', {
      willReadFrequently: true,
    });
    if (lCtx && compiled) {
      currentSnap.lineArt = lCtx.getImageData(
        0,
        0,
        compiled.lineArtCanvas.width,
        compiled.lineArtCanvas.height,
      );
    }
    if (dCtx && compiled) {
      currentSnap.detailArt = dCtx.getImageData(
        0,
        0,
        compiled.detailArtCanvas.width,
        compiled.detailArtCanvas.height,
      );
    }

    const prevSnap = undoStackRef.current.pop()!;
    redoStackRef.current.push(currentSnap);
    ctx.putImageData(prevSnap.paint, 0, 0);

    if (prevSnap.lineArt && lCtx && compiled) {
      lCtx.putImageData(prevSnap.lineArt, 0, 0);
      compiled.hasCustomInkEdits = Boolean(prevSnap.hasCustomInkEdits);
      refreshInkMaskFromLineCanvas(compiled);
    }
    if (prevSnap.detailArt && dCtx && compiled) {
      dCtx.putImageData(prevSnap.detailArt, 0, 0);
    }

    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
    gameAudio.playCrispClick();
    refreshLiveEvaluation();
    scheduleDraftAutoSaveRef.current();
  }, [refreshLiveEvaluation]);

  const handleRedo = useCallback(() => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || redoStackRef.current.length === 0) return;
    const ctx = paint.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;

    const currentSnap: UndoSnapshot = {
      paint: ctx.getImageData(0, 0, paint.width, paint.height),
      hasCustomInkEdits: Boolean(compiled?.hasCustomInkEdits),
    };
    const lCtx = compiled?.lineArtCanvas.getContext('2d', {
      willReadFrequently: true,
    });
    const dCtx = compiled?.detailArtCanvas?.getContext('2d', {
      willReadFrequently: true,
    });
    if (lCtx && compiled) {
      currentSnap.lineArt = lCtx.getImageData(
        0,
        0,
        compiled.lineArtCanvas.width,
        compiled.lineArtCanvas.height,
      );
    }
    if (dCtx && compiled) {
      currentSnap.detailArt = dCtx.getImageData(
        0,
        0,
        compiled.detailArtCanvas.width,
        compiled.detailArtCanvas.height,
      );
    }

    const nextSnap = redoStackRef.current.pop()!;
    undoStackRef.current.push(currentSnap);
    ctx.putImageData(nextSnap.paint, 0, 0);

    if (nextSnap.lineArt && lCtx && compiled) {
      lCtx.putImageData(nextSnap.lineArt, 0, 0);
      compiled.hasCustomInkEdits = Boolean(nextSnap.hasCustomInkEdits);
      refreshInkMaskFromLineCanvas(compiled);
    }
    if (nextSnap.detailArt && dCtx && compiled) {
      dCtx.putImageData(nextSnap.detailArt, 0, 0);
    }

    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
    gameAudio.playCrispClick();
    refreshLiveEvaluation();
    scheduleDraftAutoSaveRef.current();
  }, [refreshLiveEvaluation]);

  const loadUnitOntoEasel = useCallback(
    (unit: ColoringUnit, options?: {skipDraftRestore?: boolean}) => {
      // Flush active dirty canvas draft synchronously before switching sheets
      if (
        compiledUnitRef.current &&
        compiledUnitRef.current.unit.id !== unit.id &&
        isDirtyDraftRef.current
      ) {
        void persistCurrentDraftNowRef.current();
      }
      loadedUnitIdRef.current = unit.id;
      isDirtyDraftRef.current = false;

      const targetOrientation: PaperOrientation = unit.isFreeCanvas
        ? unit.freeCanvasPreset ?? unit.orientation ?? 'landscape'
        : unit.isCustom && unit.orientation
          ? unit.orientation
          : paperOrientation === 'square'
            ? 'landscape'
            : paperOrientation;

      if (targetOrientation !== paperOrientation) {
        setPaperOrientation(targetOrientation);
      }

      const dims = getPaperDimensionsForOrientation(
        targetOrientation,
        basePaperW,
        basePaperH,
      );
      const targetW = dims.width;
      const targetH = dims.height;
      paperWidthRef.current = targetW;
      paperHeightRef.current = targetH;

      setActiveUnit(unit);
      setEraseInkMode(false);
      eraseInkModeRef.current = false;
      if (unit.isFreeCanvas) {
        setPaperGuide(unit.paperGuide ?? 'white');
        paperGuideRef.current = unit.paperGuide ?? 'white';
        setStrokeCount(0);
        setActiveTool('ink_pen');
        setStayInsideLines(false);
      } else {
        setPaperGuide('white');
        paperGuideRef.current = 'white';
        setSymmetryMode('off');
        symmetryModeRef.current = 'off';
        if (activeToolRef.current === 'ink_pen') {
          setActiveTool('bucket');
        }
      }

      const customAssets = unit.isCustom
        ? customAssetsMapRef.current.get(unit.id)
        : undefined;
      const compiled = compileUnit(
        unit,
        targetW,
        targetH,
        customAssets,
        inkStyleRef.current,
      );
      compiledUnitRef.current = compiled;
      const paintCanvas = createBlankPaintCanvas(targetW, targetH);
      paintCanvasRef.current = paintCanvas;

      // Hydrate Custom Photo line-art + reference layers when reopening from storage
      if (unit.isCustom && !customAssets && unit.customLineArtDataUrl) {
        const clImg = new Image();
        clImg.onload = () => {
          if (loadedUnitIdRef.current !== unit.id) return;
          const lCtx = compiled.lineArtCanvas.getContext('2d', {
            willReadFrequently: true,
          });
          if (lCtx) {
            lCtx.clearRect(0, 0, targetW, targetH);
            lCtx.drawImage(clImg, 0, 0, targetW, targetH);
            refreshInkMaskFromLineCanvas(compiled);
          }
        };
        clImg.src = unit.customLineArtDataUrl;

        if (unit.customReferenceDataUrl) {
          const crImg = new Image();
          crImg.onload = () => {
            if (loadedUnitIdRef.current !== unit.id) return;
            const rCtx = compiled.referenceCanvas.getContext('2d', {
              willReadFrequently: true,
            });
            if (rCtx) {
              rCtx.drawImage(crImg, 0, 0, targetW, targetH);
            }
          };
          crImg.src = unit.customReferenceDataUrl;
        }
      }

      // Restore saved Free Canvas paint & line-art layers if reopening from Gallery
      if (
        unit.isFreeCanvas &&
        (unit.customPaintDataUrl || unit.customLineArtDataUrl)
      ) {
        if (unit.customPaintDataUrl) {
          const pImg = new Image();
          pImg.onload = () => {
            if (loadedUnitIdRef.current !== unit.id) return;
            const pCtx = paintCanvas.getContext('2d', {willReadFrequently: true});
            pCtx?.drawImage(pImg, 0, 0, targetW, targetH);
          };
          pImg.src = unit.customPaintDataUrl;
        }
        if (unit.customLineArtDataUrl) {
          const lImg = new Image();
          lImg.onload = () => {
            if (loadedUnitIdRef.current !== unit.id) return;
            const lCtx = compiled.lineArtCanvas.getContext('2d', {
              willReadFrequently: true,
            });
            if (lCtx) {
              lCtx.clearRect(0, 0, targetW, targetH);
              lCtx.drawImage(lImg, 0, 0, targetW, targetH);
              refreshInkMaskFromLineCanvas(compiled);
            }
          };
          lImg.src = unit.customLineArtDataUrl;
        }
      }

      undoStackRef.current = [];
      redoStackRef.current = [];
      ripplesRef.current = [];
      confettiRef.current = [];
      paperSparklesRef.current = [];
      completedRegionsRef.current = new Set();
      uncoloredPulseTimerRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
      setSubmittedEval(null);
      setExportPreview(null);
      setOverlayExportPreview(null);
      setHoveredRegionInfo(null);
      setShowReferencePeek(false);
      setIsPanMode(false);
      resetView();

      if (unit.palette.length > 0) {
        setActiveColor(unit.palette[0].hex.toUpperCase());
      }
      setLiveEval({
        coveragePct: 0,
        colorMatchPct: 0,
        cleanlinessPct: 100,
        matchingScore: 0,
        stars: 0,
        points: 0,
        uncoloredRegionIndices: [],
        regionCoverage: {},
      });

      persistProfileUpdate((prev) => ({
        ...prev,
        lastUnitId: unit.id,
        lastLevel:
          unit.isCustom || unit.isFreeCanvas ? prev.lastLevel : unit.level,
        updatedAt: Date.now(),
      }));

      if (options?.skipDraftRestore) {
        void studioSaveManager
          .deleteDraft(unit.id, draftSummariesRef.current)
          .then((nextSummaries) => {
            draftSummariesRef.current = nextSummaries;
            setDraftSummaries(nextSummaries);
            setSaveStatus('idle');
          });
      } else {
        void studioSaveManager.loadDraft(unit.id).then((draft) => {
          if (
            !draft ||
            loadedUnitIdRef.current !== unit.id ||
            undoStackRef.current.length > 0
          ) {
            return;
          }

          let activeCompiled = compiledUnitRef.current;
          let activePaint = paintCanvasRef.current;
          if (!activeCompiled || !activePaint) return;

          const draftDims = getPaperDimensionsForOrientation(
            draft.orientation,
            basePaperW,
            basePaperH,
          );
          const needsRecompile =
            (draftDims.width !== activeCompiled.width ||
              draftDims.height !== activeCompiled.height ||
              draft.inkStyle !== inkStyleRef.current) &&
            !unit.isCustom &&
            !unit.isFreeCanvas;

          if (draft.inkStyle && draft.inkStyle !== inkStyleRef.current) {
            setInkStyle(draft.inkStyle);
            inkStyleRef.current = draft.inkStyle;
          }
          if (draft.sketchMotif) {
            setSketchMotif(draft.sketchMotif);
            sketchMotifRef.current = draft.sketchMotif;
          }
          if (draft.paperGuide) {
            setPaperGuide(draft.paperGuide);
            paperGuideRef.current = draft.paperGuide;
          }
          if (draft.symmetryMode) {
            setSymmetryMode(draft.symmetryMode);
            symmetryModeRef.current = draft.symmetryMode;
          }

          if (needsRecompile) {
            setPaperOrientation(draft.orientation);
            paperWidthRef.current = draftDims.width;
            paperHeightRef.current = draftDims.height;
            activeCompiled = compileUnit(
              unit,
              draftDims.width,
              draftDims.height,
              undefined,
              draft.inkStyle ?? inkStyleRef.current,
            );
            compiledUnitRef.current = activeCompiled;
            activePaint = createBlankPaintCanvas(
              draftDims.width,
              draftDims.height,
            );
            paintCanvasRef.current = activePaint;
          }

          const targetPaint = activePaint;
          const targetCompiled = activeCompiled;
          const pImg = new Image();
          pImg.onload = () => {
            if (loadedUnitIdRef.current !== unit.id) return;
            const pCtx = targetPaint.getContext('2d', {
              willReadFrequently: true,
            });
            if (pCtx) {
              pCtx.clearRect(0, 0, targetPaint.width, targetPaint.height);
              pCtx.drawImage(
                pImg,
                0,
                0,
                targetPaint.width,
                targetPaint.height,
              );
            }
            if (draft.strokeCount > 0) {
              setStrokeCount(draft.strokeCount);
            }
            if (draft.elapsedSeconds > 0) {
              setGameState((prev) => ({
                ...prev,
                timer: Math.max(prev.timer, draft.elapsedSeconds),
              }));
            }
            isDirtyDraftRef.current = false;
            setSaveStatus('saved');
            refreshLiveEvaluation();
          };
          pImg.src = draft.paintDataUrl;

          if ((draft.isFreeCanvas || draft.hasCustomInkEdits) && draft.lineArtDataUrl) {
            targetCompiled.hasCustomInkEdits = Boolean(draft.hasCustomInkEdits);
            const lImg = new Image();
            lImg.onload = () => {
              if (loadedUnitIdRef.current !== unit.id) return;
              const lCtx = targetCompiled.lineArtCanvas.getContext('2d', {
                willReadFrequently: true,
              });
              if (lCtx) {
                lCtx.clearRect(
                  0,
                  0,
                  targetCompiled.width,
                  targetCompiled.height,
                );
                lCtx.drawImage(
                  lImg,
                  0,
                  0,
                  targetCompiled.width,
                  targetCompiled.height,
                );
                refreshInkMaskFromLineCanvas(targetCompiled);
              }
            };
            lImg.src = draft.lineArtDataUrl;

            if (draft.detailArtDataUrl && targetCompiled.detailArtCanvas) {
              const dImg = new Image();
              dImg.onload = () => {
                if (loadedUnitIdRef.current !== unit.id) return;
                const dCtx = targetCompiled.detailArtCanvas.getContext('2d', {
                  willReadFrequently: true,
                });
                if (dCtx) {
                  dCtx.clearRect(
                    0,
                    0,
                    targetCompiled.width,
                    targetCompiled.height,
                  );
                  dCtx.drawImage(
                    dImg,
                    0,
                    0,
                    targetCompiled.width,
                    targetCompiled.height,
                  );
                }
              };
              dImg.src = draft.detailArtDataUrl;
            }
          }
        });
      }
    },
    [
      basePaperW,
      basePaperH,
      paperOrientation,
      persistProfileUpdate,
      refreshLiveEvaluation,
      resetView,
    ],
  );

  const handleTogglePaperOrientation = useCallback(
    (nextOrient: PaperOrientation) => {
      if (nextOrient === paperOrientation) return;
      if (activeUnit.isCustom || activeUnit.isFreeCanvas) {
        gameAudio.playErrorBuzz();
        return;
      }
      const oldPaint = paintCanvasRef.current;
      const oldW = paperWidthRef.current;
      const oldH = paperHeightRef.current;
      const nextDims = getPaperDimensionsForOrientation(
        nextOrient,
        basePaperW,
        basePaperH,
      );
      const nextW = nextDims.width;
      const nextH = nextDims.height;

      setPaperOrientation(nextOrient);
      paperWidthRef.current = nextW;
      paperHeightRef.current = nextH;

      compiledUnitRef.current = compileUnit(
        activeUnit,
        nextW,
        nextH,
        undefined,
        inkStyleRef.current,
      );
      const nextPaint = createBlankPaintCanvas(nextW, nextH);
      if (oldPaint) {
        const ctx = nextPaint.getContext('2d');
        if (ctx) {
          const calcPlate = (w: number, h: number) => {
            if (w === 640 && h === 480) return {s: 1, ox: 0, oy: 0};
            const s = Math.min((w - 32) / 608, (h - 32) / 448);
            return {s, ox: (w - 640 * s) / 2, oy: (h - 480 * s) / 2};
          };
          const oldP = calcPlate(oldW, oldH);
          const newP = calcPlate(nextW, nextH);
          ctx.drawImage(
            oldPaint,
            oldP.ox + 16 * oldP.s,
            oldP.oy + 16 * oldP.s,
            608 * oldP.s,
            448 * oldP.s,
            newP.ox + 16 * newP.s,
            newP.oy + 16 * newP.s,
            608 * newP.s,
            448 * newP.s,
          );
        }
      }
      paintCanvasRef.current = nextPaint;
      undoStackRef.current = [];
      redoStackRef.current = [];
      setCanUndo(false);
      setCanRedo(false);
      gameAudio.playCrispClick();
      refreshLiveEvaluation();
      scheduleDraftAutoSaveRef.current();
    },
    [
      activeUnit,
      basePaperW,
      basePaperH,
      paperOrientation,
      refreshLiveEvaluation,
    ],
  );

  const handleChangeInkStyle = useCallback(
    (nextStyle: InkRenderStyle) => {
      if (nextStyle === inkStyleRef.current) return;
      setInkStyle(nextStyle);
      inkStyleRef.current = nextStyle;
      persistPreferencesPatch({inkStyle: nextStyle});

      const prevCompiled = compiledUnitRef.current;
      if (!prevCompiled) return;

      if (activeUnit.isFreeCanvas) {
        const recompiled = compileUnit(
          activeUnit,
          prevCompiled.width,
          prevCompiled.height,
          undefined,
          nextStyle,
        );
        const lCtx = recompiled.lineArtCanvas.getContext('2d', {
          willReadFrequently: true,
        });
        if (lCtx) {
          lCtx.clearRect(0, 0, recompiled.width, recompiled.height);
          lCtx.drawImage(prevCompiled.lineArtCanvas, 0, 0);
          refreshInkMaskFromLineCanvas(recompiled);
        }
        compiledUnitRef.current = recompiled;
      } else {
        const customAssets = activeUnit.isCustom
          ? customAssetsMapRef.current.get(activeUnit.id)
          : undefined;
        compiledUnitRef.current = compileUnit(
          activeUnit,
          prevCompiled.width,
          prevCompiled.height,
          customAssets,
          nextStyle,
        );
      }

      gameAudio.playCrispClick();
      refreshLiveEvaluation();
      scheduleDraftAutoSaveRef.current();
    },
    [activeUnit, persistPreferencesPatch, refreshLiveEvaluation],
  );

  // Initialize first easel unit
  useEffect(() => {
    const unit =
      CURATED_UNITS.find((u) => u.id === initialStudioProfile.lastUnitId) ??
      CURATED_UNITS[startLevel - 1] ??
      CURATED_UNITS[0];
    loadUnitOntoEasel(unit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- CENTRALIZED RUN LIFECYCLE FUNCTIONS ---
  const startRun = useCallback(
    (
      level: number,
      score: number,
      overrideUnit?: ColoringUnit,
      skipDraftRestore = false,
    ) => {
      const clampedLevel = Math.min(Math.max(1, level), TOTAL_LEVELS);
      levelStartScoreRef.current = score;
      prevLevelRef.current = clampedLevel;
      runWonRef.current = false;

      const unitToLoad =
        overrideUnit ?? CURATED_UNITS[clampedLevel - 1] ?? CURATED_UNITS[0];
      loadUnitOntoEasel(unitToLoad, {skipDraftRestore});

      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsCatalogOpen(false);
      setIsImporterOpen(false);
      setGameState({
        status: 'PLAYING',
        level: clampedLevel,
        score,
        timer: 0,
      });

      if (sdk) {
        sdk.startGame();
      }
      playgamaBridge.notifyGameplayStarted();
    },
    [loadUnitOntoEasel, sdk],
  );

  const launchBlankCanvas = useCallback(
    (preset: FreeCanvasPreset, guide: PaperGuideMode) => {
      const freeUnit = createFreeCanvasUnit(preset, guide);
      gameAudio.playConfirmSelect();
      startRun(
        gameStateRef.current.level,
        gameStateRef.current.status === 'START' ? 0 : levelStartScoreRef.current,
        freeUnit,
      );
    },
    [startRun],
  );

  const reopenSavedFreeCanvas = useCallback(
    (rec: SavedFreeCanvasRecord) => {
      const unit: ColoringUnit = {
        ...createFreeCanvasUnit(rec.preset, rec.guide, rec.title),
        id: rec.id,
        customPaintDataUrl: rec.paintDataUrl,
        customLineArtDataUrl: rec.lineArtDataUrl,
      };
      gameAudio.playConfirmSelect();
      startRun(
        gameStateRef.current.level,
        gameStateRef.current.status === 'START' ? 0 : levelStartScoreRef.current,
        unit,
      );
      setStrokeCount(rec.strokeCount);
    },
    [startRun],
  );

  const initGame = useCallback(() => {
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
      return;
    }
    const prof = studioProfileRef.current;
    const targetUnit =
      [...customUnits, ...CURATED_UNITS].find((u) => u.id === prof.lastUnitId) ??
      CURATED_UNITS[(prof.lastLevel || 1) - 1] ??
      CURATED_UNITS[0];
    startRun(
      targetUnit.isCustom ? prof.lastLevel || 1 : targetUnit.level,
      prof.totalCumulativeScore || 0,
      targetUnit,
    );
  }, [startRun, persistenceEnabled, customUnits]);

  const resetGame = useCallback(() => {
    startRun(1, 0);
  }, [startRun]);

  usePlaygroundGameLifecycle(gameState, sdk);

  // Auto-start for ?autoplay
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      assetsReady &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame();
    }
  }, [initGame, assetsReady]);

  // --- AUDIO STINGERS ON STATUS TRANSITION ---
  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      gameAudio.playLevelUpStinger();
    } else if (gameState.status === 'LEVEL_COMPLETE') {
      gameAudio.playVictoryFanfare();
    } else if (gameState.status === 'GAME_OVER') {
      gameAudio.playDefeatMotif();
    }
  }, [gameState.status]);

  // --- COORDINATE MAPPING: Canvas Logical <-> Paper Space ---
  const getPaperLayout = useCallback(() => {
    const cam = camRef.current;
    const pw = paperWidthRef.current;
    const ph = paperHeightRef.current;
    const viewW = Math.max(100, viewportSizeRef.current.width);
    const viewH = Math.max(100, viewportSizeRef.current.height);
    const bottomReserved = isMobileRef.current ? 64 : 0;
    const availH = Math.max(100, viewH - bottomReserved);
    const baseFitScale = Math.max(
      0.1,
      Math.min((viewW * 0.9) / pw, (availH * 0.9) / ph),
    );
    const zoom = Number.isFinite(cam.zoom) ? Math.max(0.25, cam.zoom) : 1;
    const scale = baseFitScale * zoom;
    const drawW = pw * scale;
    const drawH = ph * scale;
    const panX = Number.isFinite(cam.panX) ? cam.panX : 0;
    const panY = Number.isFinite(cam.panY) ? cam.panY : 0;
    const originX = (viewW - drawW) / 2 + panX;
    const originY = (availH - drawH) / 2 + panY;
    return {scale, drawW, drawH, originX, originY};
  }, []);

  const screenToLogicalCanvas = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return {lx: 0, ly: 0};
      const rect = canvas.getBoundingClientRect();
      const viewW = Math.max(1, viewportSizeRef.current.width);
      const viewH = Math.max(1, viewportSizeRef.current.height);
      const lx = ((clientX - rect.left) / Math.max(1, rect.width)) * viewW;
      const ly = ((clientY - rect.top) / Math.max(1, rect.height)) * viewH;
      return {lx, ly};
    },
    [],
  );

  const logicalToPaper = useCallback(
    (lx: number, ly: number) => {
      const {scale, originX, originY} = getPaperLayout();
      const px = (lx - originX) / scale;
      const py = (ly - originY) / scale;
      return {px, py};
    },
    [getPaperLayout],
  );

  // --- SUBMIT, SAVE TO GALLERY & EXPORT PNG ---
  const spawnConfetti = useCallback(() => {
    const palette = [
      '#E86F52',
      '#4A6B65',
      '#E6B34B',
      '#3D9970',
      '#4EA8DE',
      '#C47AC0',
    ];
    const viewW = Math.max(100, viewportSizeRef.current.width);
    const viewH = Math.max(100, viewportSizeRef.current.height);
    const parts: ConfettiParticle[] = [];
    for (let i = 0; i < 85; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 140 + Math.random() * 340;
      parts.push({
        x: viewW * (0.25 + Math.random() * 0.5),
        y: viewH * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 220,
        size: 6 + Math.random() * 8,
        color: palette[i % palette.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
        life: 2.5 + Math.random() * 1.2,
      });
    }
    confettiRef.current = parts;
  }, []);

  const buildCompactThumbnail = useCallback((): string | null => {
    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    if (!compiled || !paint) return null;
    const thumb = renderCompactGalleryThumb(
      compiled.unit,
      paint,
      compiled,
      compiled.width,
      compiled.height,
      paperGuideRef.current,
      sketchMotifRef.current,
      inkStyleRef.current,
    );
    return thumb || null;
  }, []);

  const persistCurrentDraftNow = useCallback(async () => {
    if (draftSaveTimerRef.current) {
      window.clearTimeout(draftSaveTimerRef.current);
      draftSaveTimerRef.current = null;
    }
    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    if (!compiled || !paint) return;

    const evalRes = evaluateArtworkScore(paint, compiled);
    const hasCustomStrokes =
      compiled.unit.isFreeCanvas && strokeCountRef.current > 0;
    const hasInkEdits = Boolean(compiled.hasCustomInkEdits);
    const hasActivity =
      evalRes.coveragePct > 0 || hasCustomStrokes || hasInkEdits;

    if (!hasActivity && !isDirtyDraftRef.current) return;

    if (!hasActivity) {
      isDirtyDraftRef.current = false;
      const nextSummaries = await studioSaveManager.deleteDraft(
        compiled.unit.id,
        draftSummariesRef.current,
      );
      draftSummariesRef.current = nextSummaries;
      setDraftSummaries(nextSummaries);
      setSaveStatus('saved');
      return;
    }

    setSaveStatus('saving');
    // Snapshot synchronously BEFORE async IndexedDB write so subsequent canvas switches stay safe
    const paintDataUrl = paint.toDataURL('image/png');
    const lineArtDataUrl =
      compiled.unit.isFreeCanvas || compiled.hasCustomInkEdits
        ? compiled.lineArtCanvas.toDataURL('image/png')
        : undefined;
    const detailArtDataUrl =
      compiled.hasCustomInkEdits && compiled.detailArtCanvas
        ? compiled.detailArtCanvas.toDataURL('image/png')
        : undefined;
    const thumbnailDataUrl =
      renderCompactGalleryThumb(
        compiled.unit,
        paint,
        compiled,
        compiled.width,
        compiled.height,
        paperGuideRef.current,
        sketchMotifRef.current,
        inkStyleRef.current,
      ) || '';

    const draft: ArtworkDraftRecord = {
      unitId: compiled.unit.id,
      title: compiled.unit.title,
      isFreeCanvas: Boolean(compiled.unit.isFreeCanvas),
      isCustom: Boolean(compiled.unit.isCustom),
      orientation:
        compiled.width < compiled.height
          ? 'portrait'
          : compiled.width === compiled.height
            ? 'square'
            : 'landscape',
      paperGuide: paperGuideRef.current,
      inkStyle: inkStyleRef.current,
      sketchMotif: sketchMotifRef.current,
      symmetryMode: symmetryModeRef.current,
      coveragePct: evalRes.coveragePct,
      matchingScore: evalRes.matchingScore,
      elapsedSeconds: gameStateRef.current.timer,
      strokeCount: strokeCountRef.current,
      paintDataUrl,
      lineArtDataUrl,
      detailArtDataUrl,
      hasCustomInkEdits: hasInkEdits,
      thumbnailDataUrl,
      updatedAt: Date.now(),
    };

    isDirtyDraftRef.current = false;
    const nextSummaries = await studioSaveManager.saveDraft(
      draft,
      draftSummariesRef.current,
    );
    draftSummariesRef.current = nextSummaries;
    setDraftSummaries(nextSummaries);

    persistProfileUpdate((prev) => ({
      ...prev,
      lastUnitId: compiled.unit.id,
      lastLevel: compiled.unit.isCustom || compiled.unit.isFreeCanvas
        ? prev.lastLevel
        : compiled.unit.level,
      updatedAt: Date.now(),
    }));
    setSaveStatus('saved');
  }, [persistProfileUpdate]);

  const scheduleDraftAutoSave = useCallback(() => {
    isDirtyDraftRef.current = true;
    setSaveStatus('saving');
    if (draftSaveTimerRef.current) {
      window.clearTimeout(draftSaveTimerRef.current);
    }
    draftSaveTimerRef.current = window.setTimeout(() => {
      void persistCurrentDraftNow();
    }, 650);
  }, [persistCurrentDraftNow]);

  persistCurrentDraftNowRef.current = persistCurrentDraftNow;
  scheduleDraftAutoSaveRef.current = scheduleDraftAutoSave;

  useEffect(() => {
    const flushNow = () => {
      if (isDirtyDraftRef.current) {
        void persistCurrentDraftNow();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('beforeunload', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('beforeunload', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [persistCurrentDraftNow]);

  const handleSaveFreeCanvasToGallery = useCallback(() => {
    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    if (!compiled || !paint || !compiled.unit.isFreeCanvas) return;

    const thumb = buildCompactThumbnail();
    const paintDataUrl = paint.toDataURL('image/png');
    const lineArtDataUrl = compiled.lineArtCanvas.toDataURL('image/png');
    if (!thumb) {
      gameAudio.playErrorBuzz();
      return;
    }

    const preset = compiled.unit.freeCanvasPreset ?? 'landscape';
    const record: SavedFreeCanvasRecord = {
      id: compiled.unit.id,
      title: compiled.unit.title,
      preset,
      guide: paperGuideRef.current,
      paintDataUrl,
      lineArtDataUrl,
      thumbnail: thumb,
      strokeCount,
      updatedAt: Date.now(),
    };

    setFreeCanvasRecords((prev) => {
      const next = [record, ...prev.filter((r) => r.id !== record.id)];
      saveFreeCanvasRecords(next);
      return next;
    });

    // Sparkle celebration around the canvas center
    for (let k = 0; k < 18; k++) {
      const ang = (Math.PI * 2 * k) / 18;
      const spd = 40 + Math.random() * 75;
      paperSparklesRef.current.push({
        x: compiled.width / 2,
        y: compiled.height / 2,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 4 + Math.random() * 4,
        color: ['#E86F52', '#E5A93B', '#3D9970', '#4EA8DE'][k % 4],
        life: 0.9,
        maxLife: 0.9,
      });
    }

    gameAudio.playPowerupChime();
    setRegionToast('Saved to Studio Gallery!');
    if (regionToastTimerRef.current) {
      window.clearTimeout(regionToastTimerRef.current);
    }
    regionToastTimerRef.current = window.setTimeout(() => {
      setRegionToast(null);
    }, 2400);
  }, [buildCompactThumbnail, strokeCount]);

  const handleSaveToGallery = useCallback(() => {
    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    if (!compiled || !paint) {
      gameAudio.playErrorBuzz();
      return;
    }
    if (compiled.unit.isFreeCanvas) {
      handleSaveFreeCanvasToGallery();
      return;
    }

    const thumb = buildCompactThumbnail() ?? undefined;
    const evalRes = evaluateArtworkScore(paint, compiled);
    setLiveEval(evalRes);
    setGalleryRecords((prev) => {
      const existing = prev[activeUnit.id];
      const updated: Record<string, SavedArtworkRecord> = {
        ...prev,
        [activeUnit.id]: {
          unitId: activeUnit.id,
          title: activeUnit.title,
          bestAccuracy: Math.max(
            existing?.bestAccuracy ?? 0,
            evalRes.matchingScore,
          ),
          bestPoints: Math.max(existing?.bestPoints ?? 0, evalRes.points),
          stars: Math.max(existing?.stars ?? 0, evalRes.stars),
          thumbnail: thumb ?? existing?.thumbnail,
          completedAt: Date.now(),
        },
      };
      saveGalleryRecords(updated);
      return updated;
    });

    gameAudio.playPowerupChime();
    setRegionToast('Saved to My Gallery!');
    if (regionToastTimerRef.current) {
      window.clearTimeout(regionToastTimerRef.current);
    }
    regionToastTimerRef.current = window.setTimeout(() => {
      setRegionToast(null);
    }, 2400);
  }, [
    activeUnit.id,
    activeUnit.title,
    buildCompactThumbnail,
    handleSaveFreeCanvasToGallery,
  ]);

  const handleClearCanvas = useCallback(() => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || !compiled) return;

    pushUndoSnapshot();
    const pCtx = paint.getContext('2d', {willReadFrequently: true});
    pCtx?.clearRect(0, 0, paint.width, paint.height);

    if (compiled.unit.isFreeCanvas) {
      const lCtx = compiled.lineArtCanvas.getContext('2d', {
        willReadFrequently: true,
      });
      if (lCtx) {
        lCtx.clearRect(0, 0, compiled.width, compiled.height);
        lCtx.strokeStyle = COMIC_INK;
        lCtx.lineWidth = 2.2;
        lCtx.strokeRect(16, 16, compiled.width - 32, compiled.height - 32);
        refreshInkMaskFromLineCanvas(compiled);
      }
      setStrokeCount(0);
    }

    completedRegionsRef.current.clear();
    uncoloredRegionsRef.current = [];
    uncoloredPulseTimerRef.current = 0;
    refreshLiveEvaluation();
    scheduleDraftAutoSaveRef.current();
    gameAudio.playCrispClick();
    setRegionToast('Canvas cleared (Undo anytime)');
    if (regionToastTimerRef.current) {
      window.clearTimeout(regionToastTimerRef.current);
    }
    regionToastTimerRef.current = window.setTimeout(() => {
      setRegionToast(null);
    }, 2000);
  }, [pushUndoSnapshot, refreshLiveEvaluation]);

  const buildExportBundleForCurrent = useCallback(
    async (
      preferredVariant: 'colored' | 'lineart',
      format: ExportFormat,
      scaleFactor: 2 | 4,
    ): Promise<ExportBundle | null> => {
      const compiled = compiledUnitRef.current;
      const paint = paintCanvasRef.current;
      if (!compiled || !paint) return null;

      const baseOpts = {
        unit: compiled.unit,
        paintCanvas: paint,
        compiled,
        paperWidth: compiled.width,
        paperHeight: compiled.height,
        paperGuide: paperGuideRef.current,
        motif: sketchMotifRef.current,
        inkStyle: inkStyleRef.current,
        format,
        scaleFactor,
      };

      const [coloredRendered, lineArtRendered] = await Promise.all([
        renderArtworkExport({...baseOpts, contentMode: 'colored'}),
        renderArtworkExport({...baseOpts, contentMode: 'line-art'}),
      ]);

      return {
        rendered:
          preferredVariant === 'lineart' ? lineArtRendered : coloredRendered,
        coloredRendered,
        lineArtRendered,
        coloredDataUrl: coloredRendered.dataUrl,
        lineArtDataUrl: lineArtRendered.dataUrl,
        coloredFilename: coloredRendered.filename,
        lineArtFilename: lineArtRendered.filename,
        widthPx: coloredRendered.width,
        heightPx: coloredRendered.height,
        activeTab: preferredVariant,
        format,
        scaleFactor,
      };
    },
    [],
  );

  const showStudioToast = useCallback((message: string, durationMs = 2400) => {
    setRegionToast(message);
    if (regionToastTimerRef.current) {
      window.clearTimeout(regionToastTimerRef.current);
    }
    regionToastTimerRef.current = window.setTimeout(() => {
      setRegionToast(null);
    }, durationMs);
  }, []);

  const runWithExportAdGate = useCallback(
    async (
      setTargetBundle?: React.Dispatch<React.SetStateAction<ExportBundle | null>>,
    ): Promise<boolean> => {
      if (adGateInFlightRef.current) return false;
      adGateInFlightRef.current = true;
      setIsAdGatingExport(true);
      try {
        const adResult = await playgamaBridge.showAdForExport();
        if (!adResult.allowed) {
          gameAudio.playErrorBuzz();
          const msg =
            'Watch the complete ad to unlock artwork export & download.';
          showStudioToast(msg, 3200);
          if (setTargetBundle) {
            setTargetBundle((prev) =>
              prev ? {...prev, deliveryHint: msg} : prev,
            );
          }
          return false;
        }
        return true;
      } finally {
        adGateInFlightRef.current = false;
        setIsAdGatingExport(false);
      }
    },
    [showStudioToast],
  );

  const deliverExportItem = useCallback(
    async (
      item: RenderedArtworkExport,
      setTargetBundle?: React.Dispatch<React.SetStateAction<ExportBundle | null>>,
      skipAdGate = false,
    ) => {
      if (!skipAdGate) {
        const allowed = await runWithExportAdGate(setTargetBundle);
        if (!allowed) return false;
      }
      const res = await deliverArtworkDownload(item);
      if (res.outcome === 'saved-picker' || res.outcome === 'downloaded') {
        gameAudio.playCoinPickup();
        if (setTargetBundle) {
          setTargetBundle((prev) =>
            prev
              ? {
                  ...prev,
                  deliveryHint: `Downloaded ${item.filename}!`,
                }
              : prev,
          );
        }
        return true;
      }
      if (res.outcome === 'iframe-attempted') {
        gameAudio.playConfirmSelect();
        if (setTargetBundle) {
          setTargetBundle((prev) =>
            prev
              ? {
                  ...prev,
                  deliveryHint:
                    'Download requested. If your browser/portal blocks automatic downloads in embedded windows, right-click or press & hold the artwork image above to Save Image, or click Copy Image / Save PDF.',
                }
              : prev,
          );
        }
        return false;
      }
      gameAudio.playErrorBuzz();
      if (setTargetBundle) {
        setTargetBundle((prev) =>
          prev
            ? {
                ...prev,
                deliveryHint:
                  res.message ||
                  'Direct file save was blocked — right-click or press & hold the image above, or use Copy Image / Print PDF.',
              }
            : prev,
        );
      }
      return false;
    },
    [runWithExportAdGate],
  );

  const handleCopyExportItem = useCallback(
    async (
      item: RenderedArtworkExport,
      setTargetBundle?: React.Dispatch<React.SetStateAction<ExportBundle | null>>,
    ) => {
      const allowed = await runWithExportAdGate(setTargetBundle);
      if (!allowed) return false;
      const ok = await copyArtworkToClipboard(item);
      if (ok) {
        setCopiedPngFeedback(true);
        gameAudio.playCoinPickup();
        return true;
      }
      if (setTargetBundle) {
        setTargetBundle((prev) =>
          prev
            ? {
                ...prev,
                deliveryHint:
                  'Clipboard blocked in this browser — right-click the image above and choose Copy Image or Save Image.',
              }
            : prev,
        );
      }
      gameAudio.playErrorBuzz();
      return false;
    },
    [runWithExportAdGate],
  );

  const handlePrintExportItem = useCallback(
    async (
      dataUrl: string,
      title: string,
      setTargetBundle?: React.Dispatch<React.SetStateAction<ExportBundle | null>>,
    ) => {
      const allowed = await runWithExportAdGate(setTargetBundle);
      if (!allowed) return false;
      const ok = printArtworkSheet(dataUrl, title);
      if (ok) {
        gameAudio.playConfirmSelect();
        return true;
      }
      if (setTargetBundle) {
        setTargetBundle((prev) =>
          prev
            ? {
                ...prev,
                deliveryHint:
                  'Print popup was blocked — allow popups or right-click the image above to save.',
              }
            : prev,
        );
      }
      gameAudio.playErrorBuzz();
      return false;
    },
    [runWithExportAdGate],
  );

  const handleShareArtworkItem = useCallback(
    async (
      item: RenderedArtworkExport,
      setTargetBundle?: React.Dispatch<React.SetStateAction<ExportBundle | null>>,
    ) => {
      const allowed = await runWithExportAdGate(setTargetBundle);
      if (!allowed) return;
      const nativeRes = await shareArtworkNative(item, activeUnit.title);
      if (nativeRes === 'shared') {
        gameAudio.playConfirmSelect();
        return;
      }
      if (nativeRes === 'cancelled') return;

      const sharedPlatform = await playgamaBridge.shareOnPlatform(
        `Look what I painted in Hue Studio: ${activeUnit.title}!`,
      );
      if (sharedPlatform) {
        gameAudio.playConfirmSelect();
        return;
      }
      await deliverExportItem(item, setTargetBundle, true);
    },
    [activeUnit.title, deliverExportItem, runWithExportAdGate],
  );

  const handleDownloadSavedThumb = useCallback(
    async (dataUrl: string, title: string) => {
      if (!dataUrl) {
        gameAudio.playErrorBuzz();
        return;
      }
      const allowed = await runWithExportAdGate();
      if (!allowed) return;
      const blob = dataUrlToBlob(dataUrl);
      const isPng = dataUrl.startsWith('data:image/png');
      const format: ExportFormat = isPng ? 'png' : 'jpg';
      const slug =
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'artwork';
      const rendered: RenderedArtworkExport = {
        blob,
        dataUrl,
        previewUrl: dataUrl,
        filename: `hue_studio_${slug}.${format}`,
        mimeType: blob.type || (isPng ? 'image/png' : 'image/jpeg'),
        width: 480,
        height: 360,
        format,
        contentMode: 'colored',
      };
      const res = await deliverArtworkDownload(rendered);
      if (res.outcome === 'failed') {
        await copyArtworkToClipboard(rendered);
      }
      gameAudio.playConfirmSelect();
      showStudioToast(`Exported ${title}!`, 2400);
    },
    [runWithExportAdGate, showStudioToast],
  );

  const handleDownloadArtwork = useCallback(
    async (
      openPreviewDirectly = false,
      preferredVariant: 'colored' | 'lineart' = 'colored',
      formatOverride?: ExportFormat,
      scaleOverride?: 2 | 4,
    ) => {
      if (isExportRendering) return;
      const targetFormat = formatOverride ?? exportFormat;
      const targetScale = scaleOverride ?? exportScale;

      setIsExportRendering(true);
      try {
        const bundle = await buildExportBundleForCurrent(
          preferredVariant,
          targetFormat,
          targetScale,
        );
        if (!bundle) {
          gameAudio.playErrorBuzz();
          return;
        }

        gameAudio.playConfirmSelect();
        setCopiedPngFeedback(false);

        if (
          gameStateRef.current.status === 'LEVEL_COMPLETE' ||
          gameStateRef.current.status === 'VICTORY'
        ) {
          setOverlayExportPreview(bundle);
          return;
        }

        // Always open the Export Studio Preview Modal when requested, on mobile,
        // or inside an embedded iframe (Playgama / Playground) where silent <a download> can be blocked.
        if (
          openPreviewDirectly ||
          isMobileRef.current ||
          isEmbeddedIframe()
        ) {
          setExportPreview(bundle);
          return;
        }

        const allowed = await runWithExportAdGate();
        if (!allowed) return;

        const activeItem =
          preferredVariant === 'lineart'
            ? bundle.lineArtRendered
            : bundle.coloredRendered;
        const downloadedCleanly = await deliverExportItem(
          activeItem,
          undefined,
          true,
        );
        if (!downloadedCleanly) {
          setExportPreview({
            ...bundle,
            deliveryHint:
              'Your browser held the auto-download. Click Download or Copy Image below, or right-click the artwork to save!',
          });
          return;
        }

        setPngToast({
          message: `Saved ${activeItem.filename}`,
          bundle,
        });
        if (pngToastTimerRef.current) {
          window.clearTimeout(pngToastTimerRef.current);
        }
        pngToastTimerRef.current = window.setTimeout(() => {
          setPngToast(null);
        }, 6500);
      } finally {
        setIsExportRendering(false);
      }
    },
    [
      buildExportBundleForCurrent,
      deliverExportItem,
      exportFormat,
      exportScale,
      isExportRendering,
      runWithExportAdGate,
    ],
  );

  const handleSubmitArtwork = useCallback(() => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || !compiled) return;

    if (compiled.unit.isFreeCanvas) {
      handleSaveFreeCanvasToGallery();
      return;
    }

    const evalRes = evaluateArtworkScore(paint, compiled);
    setLiveEval(evalRes);
    setSubmittedEval(evalRes);

    const passThreshold = getConfig('passThreshold') as number;
    const incompleteThreshold = getConfig('incompleteThreshold') as number;

    const todayKey = getTodayDateKey();
    const dailyPickUnit =
      CURATED_UNITS[getDailyPickUnitIndex(CURATED_UNITS.length)];
    const isDailyPickUnit =
      Boolean(dailyPickUnit) && activeUnit.id === dailyPickUnit.id;
    const alreadyEarnedDailyToday =
      studioProfileRef.current.dailyCompletedDates.includes(todayKey);
    const dailyBonus =
      isDailyPickUnit &&
      !alreadyEarnedDailyToday &&
      evalRes.coveragePct >= incompleteThreshold &&
      evalRes.matchingScore >= passThreshold
        ? 250
        : 0;

    const finalRunScore = levelStartScoreRef.current + evalRes.points + dailyBonus;

    if (
      evalRes.coveragePct >= incompleteThreshold &&
      evalRes.matchingScore >= passThreshold
    ) {
      spawnConfetti();
      const thumb = buildCompactThumbnail() ?? undefined;
      setGalleryRecords((prev) => {
        const existing = prev[activeUnit.id];
        const updated: Record<string, SavedArtworkRecord> = {
          ...prev,
          [activeUnit.id]: {
            unitId: activeUnit.id,
            title: activeUnit.title,
            bestAccuracy: Math.max(
              existing?.bestAccuracy ?? 0,
              evalRes.matchingScore,
            ),
            bestPoints: Math.max(existing?.bestPoints ?? 0, evalRes.points),
            stars: Math.max(existing?.stars ?? 0, evalRes.stars),
            thumbnail: thumb ?? existing?.thumbnail,
            completedAt: Date.now(),
          },
        };
        saveGalleryRecords(updated);
        return updated;
      });

      // Update studio progression profile (cumulative score, daily pick bonus & streak)
      persistProfileUpdate((prev) => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        const nextStreak =
          prev.lastPlayedDate === todayKey
            ? Math.max(1, prev.streakDays)
            : prev.lastPlayedDate === yKey
              ? prev.streakDays + 1
              : 1;
        const nextDaily = isDailyPickUnit
          ? Array.from(new Set([...prev.dailyCompletedDates, todayKey])).slice(-60)
          : prev.dailyCompletedDates;

        return {
          ...prev,
          totalCumulativeScore: Math.max(
            prev.totalCumulativeScore,
            finalRunScore,
          ),
          streakDays: nextStreak,
          lastPlayedDate: todayKey,
          dailyCompletedDates: nextDaily,
          updatedAt: Date.now(),
        };
      });
      void persistCurrentDraftNowRef.current();

      const isFinalLevel =
        !activeUnit.isCustom && gameStateRef.current.level >= TOTAL_LEVELS;

      playgamaBridge.notifyLevelCompleted(gameStateRef.current.level);
      playgamaBridge.notifyGameplayStopped();
      void playgamaBridge.submitScore(finalRunScore);

      setGameState((prev) => ({
        ...prev,
        score: finalRunScore,
        status: isFinalLevel ? 'VICTORY' : 'LEVEL_COMPLETE',
      }));
    } else {
      playgamaBridge.notifyGameplayStopped();
      setGameState((prev) => ({
        ...prev,
        score: finalRunScore,
        status: 'GAME_OVER',
      }));
    }
  }, [
    activeUnit,
    buildCompactThumbnail,
    handleSaveFreeCanvasToGallery,
    persistProfileUpdate,
    spawnConfetti,
  ]);

  const handleFindUncolored = useCallback(() => {
    refreshLiveEvaluation();
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || !compiled || compiled.unit.isFreeCanvas) return;
    const res = evaluateArtworkScore(paint, compiled);
    uncoloredRegionsRef.current = res.uncoloredRegionIndices;
    if (res.uncoloredRegionIndices.length > 0) {
      uncoloredPulseTimerRef.current = 2.4;
      gameAudio.playPowerupChime();
    } else {
      gameAudio.playCoinPickup();
    }
  }, [refreshLiveEvaluation]);

  const handleMagicHint = useCallback(async () => {
    const paint = paintCanvasRef.current;
    const compiled = compiledUnitRef.current;
    if (!paint || !compiled || compiled.unit.isFreeCanvas) return;

    const evalNow = evaluateArtworkScore(paint, compiled);
    const candidateIdx = evalNow.uncoloredRegionIndices[0];
    if (candidateIdx === undefined) {
      gameAudio.playCoinPickup();
      setRegionToast('All regions already colored!');
      if (regionToastTimerRef.current) {
        window.clearTimeout(regionToastTimerRef.current);
      }
      regionToastTimerRef.current = window.setTimeout(() => {
        setRegionToast(null);
      }, 2000);
      return;
    }

    const applyHintFill = () => {
      const pCanvas = paintCanvasRef.current;
      const cUnit = compiledUnitRef.current;
      if (!pCanvas || !cUnit) return;
      pushUndoSnapshot();
      const filled = fillRegionWithTargetColor(pCanvas, cUnit, candidateIdx);
      if (!filled) return;

      const regMeta = cUnit.regions.find((r) => r.index === candidateIdx);
      if (regMeta) {
        const cx = regMeta.centroidX;
        const cy = regMeta.centroidY;
        for (let k = 0; k < 14; k++) {
          const ang = (Math.PI * 2 * k) / 14;
          const spd = 28 + Math.random() * 54;
          paperSparklesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 3.5 + Math.random() * 3.5,
            color: regMeta.targetColor,
            life: 0.75,
            maxLife: 0.75,
          });
        }
        setRegionToast(`Pip filled: ${regMeta.name}!`);
        if (regionToastTimerRef.current) {
          window.clearTimeout(regionToastTimerRef.current);
        }
        regionToastTimerRef.current = window.setTimeout(() => {
          setRegionToast(null);
        }, 2200);
      }
      gameAudio.playPowerupChime();
      refreshLiveEvaluation();
      scheduleDraftAutoSaveRef.current();
    };

    if (platformStatus.isRewardedSupported) {
      await playgamaBridge.showRewarded(applyHintFill);
    } else {
      applyHintFill();
    }
  }, [platformStatus.isRewardedSupported, pushUndoSnapshot, refreshLiveEvaluation]);

  // --- CUSTOM PHOTO IMPORTER HANDLERS ---
  const rebuildImportPreview = useCallback(
    (
      sensitivity: number,
      filterStyle: PhotoFilterStyle,
      orient: PaperOrientation,
      motif: SketchMotif,
    ) => {
      const src = importSourceRef.current;
      const preview = importPreviewCanvasRef.current;
      if (!src || !preview) return;
      const impDims = getPaperDimensionsForOrientation(
        orient,
        basePaperW,
        basePaperH,
      );
      const impW = impDims.width;
      const impH = impDims.height;
      const result = processPhotoToColoringUnit(
        src,
        importTitle,
        impW,
        impH,
        sensitivity,
        filterStyle,
      );
      preview.width = impW;
      preview.height = impH;
      const ctx = preview.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = THEME.paperBg;
      ctx.fillRect(0, 0, impW, impH);
      ctx.globalAlpha = 0.08;
      ctx.drawImage(result.referenceCanvas, 0, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(result.lineArtCanvas, 0, 0);
      drawDecorativeMotifBorder(
        ctx,
        impW,
        impH,
        motif,
        COMIC_INK,
        inkStyleRef.current,
      );
    },
    [importTitle, basePaperW, basePaperH],
  );

  useEffect(() => {
    if (isImporterOpen && hasImportSource) {
      rebuildImportPreview(
        importSensitivity,
        importFilterStyle,
        importOrientation,
        sketchMotif,
      );
    }
  }, [
    isImporterOpen,
    hasImportSource,
    importSensitivity,
    importFilterStyle,
    importOrientation,
    sketchMotif,
    rebuildImportPreview,
  ]);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        importSourceRef.current = img;
        const autoOrient: PaperOrientation =
          img.naturalHeight > img.naturalWidth ? 'portrait' : 'landscape';
        setImportOrientation(autoOrient);
        setImportTitle(
          file.name.replace(/\.[^/.]+$/, '').slice(0, 24) || 'Custom Photo',
        );
        setHasImportSource(true);
        setTimeout(
          () =>
            rebuildImportPreview(
              importSensitivity,
              importFilterStyle,
              autoOrient,
              sketchMotif,
            ),
          20,
        );
        gameAudio.playConfirmSelect();
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSamplePhoto = () => {
    const impDims = getPaperDimensionsForOrientation(
      importOrientation,
      basePaperW,
      basePaperH,
    );
    const sample = createSampleStudioStillLife(impDims.width, impDims.height);
    importSourceRef.current = sample;
    setImportTitle('Sunlit Vase Still-Life');
    setHasImportSource(true);
    gameAudio.playConfirmSelect();
  };

  const handleConfirmImportToCanvas = () => {
    const src = importSourceRef.current;
    if (!src) return;
    const impDims = getPaperDimensionsForOrientation(
      importOrientation,
      basePaperW,
      basePaperH,
    );
    const res = processPhotoToColoringUnit(
      src,
      importTitle,
      impDims.width,
      impDims.height,
      importSensitivity,
      importFilterStyle,
    );
    customAssetsMapRef.current.set(res.unit.id, {
      lineArtCanvas: res.lineArtCanvas,
      referenceCanvas: res.referenceCanvas,
      regionIdMap: res.regionIdMap,
      inkMask: res.inkMask,
      regions: res.regions,
    });
    setCustomUnits((prev) => [res.unit, ...prev]);
    void studioSaveManager.saveCustomUnit(res.unit);
    gameAudio.playPowerupChime();
    startRun(gameStateRef.current.level, levelStartScoreRef.current, res.unit);
  };

  // --- KEYBOARD SHORTCUTS (Tools, Undo/Redo, Space-Pan, Escape Menu) ---
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (exportPreview) {
          e.preventDefault();
          setExportPreview(null);
          return;
        }
        if (isMobileColorOpen) {
          e.preventDefault();
          setIsMobileColorOpen(false);
          return;
        }
        if (isMobileToolsOpen) {
          e.preventDefault();
          setIsMobileToolsOpen(false);
          return;
        }
        if (isHowToPlayOpen) {
          e.preventDefault();
          setIsHowToPlayOpen(false);
          return;
        }
        if (isImporterOpen) {
          e.preventDefault();
          setIsImporterOpen(false);
          return;
        }
        if (isCatalogOpen) {
          e.preventDefault();
          setIsCatalogOpen(false);
          return;
        }
        if (gameStateRef.current.status === 'PLAYING') {
          e.preventDefault();
          setIsGameMenuOpen((prev) => !prev);
          return;
        }
        if (gameStateRef.current.status === 'START') {
          if (getPlatformTarget() === 'playground') {
            exitChat({}).catch(() => {});
          }
          return;
        }
        if (
          ['GAME_OVER', 'VICTORY', 'LEVEL_COMPLETE'].includes(
            gameStateRef.current.status,
          )
        ) {
          setGameState((prev) => ({...prev, status: 'START'}));
          return;
        }
      }

      if (isInput || gameStateRef.current.status !== 'PLAYING') return;

      if (e.code === 'Space') {
        pointerStateRef.current.spaceHeld = true;
        return;
      }

      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (isGameMenuOpen || isCatalogOpen || isImporterOpen || isHowToPlayOpen)
        return;

      if (key === 'b') {
        setActiveTool('brush');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'g') {
        setActiveTool('bucket');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'p') {
        setActiveTool('ink_pen');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'm') {
        setActiveTool('marker');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'a') {
        setActiveTool('airbrush');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'd') {
        setActiveTool('blend');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'e') {
        setActiveTool('eraser');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'i') {
        setActiveTool('eyedropper');
        setIsPanMode(false);
        gameAudio.playCrispClick();
      } else if (key === 'z') {
        handleUndo();
      } else if (key === 'y') {
        handleRedo();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        pointerStateRef.current.spaceHeld = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    exitChat,
    exportPreview,
    handleRedo,
    handleUndo,
    isCatalogOpen,
    isGameMenuOpen,
    isHowToPlayOpen,
    isImporterOpen,
    isMobileColorOpen,
    isMobileToolsOpen,
  ]);

  // --- CANVAS POINTER HANDLERS (Painting, Ink Pen, Flood Fill, Symmetry, Pan, Pinch-Zoom) ---
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isOverlayBlockingRef.current) return;
    const canvas = canvasRef.current;
    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    if (!canvas || !compiled || !paint) return;

    if (canvas.isConnected) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors
      }
    }
    const {lx, ly} = screenToLogicalCanvas(e.clientX, e.clientY);
    activePointersRef.current.set(e.pointerId, {x: lx, y: ly});

    if (activePointersRef.current.size === 2) {
      pointerStateRef.current.isPainting = false;
      const pts = Array.from(activePointersRef.current.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      pinchStartRef.current = {
        dist: Math.max(10, Math.sqrt(dx * dx + dy * dy)),
        zoom: camRef.current.targetZoom,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
        panX: camRef.current.targetPanX,
        panY: camRef.current.targetPanY,
      };
      return;
    }

    if (
      e.button === 1 ||
      e.button === 2 ||
      pointerStateRef.current.spaceHeld ||
      isPanModeRef.current
    ) {
      pointerStateRef.current.isPanning = true;
      pointerStateRef.current.lastScreenX = lx;
      pointerStateRef.current.lastScreenY = ly;
      return;
    }

    const {px, py} = logicalToPaper(lx, ly);
    pointerStateRef.current.hoverPaperX = px;
    pointerStateRef.current.hoverPaperY = py;

    const pw = compiled.width;
    const ph = compiled.height;
    if (px < 0 || px >= pw || py < 0 || py >= ph) {
      return;
    }

    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const rid = compiled.regionIdMap[iy * pw + ix] ?? 0;
    const tool = activeToolRef.current;
    const sym = symmetryModeRef.current;

    if (tool === 'eyedropper') {
      const sampled =
        (showReferencePeekRef.current
          ? sampleColorFromCanvas(compiled.referenceCanvas, ix, iy)
          : sampleColorFromCanvas(paint, ix, iy)) ??
        sampleColorFromCanvas(compiled.referenceCanvas, ix, iy);
      if (sampled) {
        selectColor(sampled);
        gameAudio.playCoinPickup();
      } else {
        gameAudio.playErrorBuzz();
      }
      return;
    }

    if (tool === 'bucket') {
      pushUndoSnapshot();
      const tol = getConfig('floodFillTolerance') as number;
      const symPts = getSymmetryPoints(px, py, pw, ph, sym);
      let anyChanged = false;
      for (const [sx, sy] of symPts) {
        const changed = floodFillCanvas(
          paint,
          compiled,
          Math.floor(sx),
          Math.floor(sy),
          activeColorRef.current,
          tol,
          stayInsideLinesRef.current,
        );
        if (changed) {
          anyChanged = true;
          ripplesRef.current.push({
            x: sx,
            y: sy,
            radius: 4,
            maxRadius: 68,
            color: activeColorRef.current,
            alpha: 0.75,
          });
        }
      }
      if (anyChanged) {
        gameAudio.playConfirmSelect();
        if (compiled.unit.isFreeCanvas) {
          setStrokeCount((c) => c + 1);
        }
        refreshLiveEvaluation();
        scheduleDraftAutoSaveRef.current();
      } else {
        undoStackRef.current.pop();
        setCanUndo(undoStackRef.current.length > 0);
      }
      return;
    }

    // Ink Pen / Brush / Marker / Eraser stroke start
    pushUndoSnapshot();
    pointerStateRef.current.isPainting = true;
    pointerStateRef.current.lastPaperX = px;
    pointerStateRef.current.lastPaperY = py;
    pointerStateRef.current.lockedRegionId = rid;

    const symPts = getSymmetryPoints(px, py, pw, ph, sym);
    let didPaint = false;

    if (tool === 'ink_pen') {
      for (const [sx, sy] of symPts) {
        if (
          applyInkPenStroke(
            compiled,
            sx,
            sy,
            sx,
            sy,
            brushSizeRef.current,
            COMIC_INK,
          )
        ) {
          didPaint = true;
        }
      }
    } else {
      for (const [sx, sy] of symPts) {
        if (
          applyBrushStroke(
            paint,
            compiled,
            sx,
            sy,
            sx,
            sy,
            activeColorRef.current,
            brushSizeRef.current,
            brushOpacityRef.current,
            tool,
            stayInsideLinesRef.current,
            rid,
          )
        ) {
          didPaint = true;
        }
        if (
          tool === 'eraser' &&
          (eraseInkModeRef.current ||
            (compiled.unit.isFreeCanvas && !stayInsideLinesRef.current))
        ) {
          if (eraseInkLines(compiled, sx, sy, sx, sy, brushSizeRef.current)) {
            didPaint = true;
          }
        }
      }
    }

    if (didPaint) {
      gameAudio.playCrispClick();
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const {lx, ly} = screenToLogicalCanvas(e.clientX, e.clientY);

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, {x: lx, y: ly});
    }

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const curDist = Math.max(10, Math.sqrt(dx * dx + dy * dy));
      const curMidX = (pts[0].x + pts[1].x) / 2;
      const curMidY = (pts[0].y + pts[1].y) / 2;

      const ratio = curDist / pinchStartRef.current.dist;
      const nextZoom = Math.max(
        0.5,
        Math.min(4.0, pinchStartRef.current.zoom * ratio),
      );
      const maxPanX = Math.max(200, viewportSizeRef.current.width * 0.75);
      const maxPanY = Math.max(200, viewportSizeRef.current.height * 0.75);
      camRef.current.targetZoom = nextZoom;
      camRef.current.targetPanX = Math.max(
        -maxPanX,
        Math.min(
          maxPanX,
          pinchStartRef.current.panX + (curMidX - pinchStartRef.current.midX),
        ),
      );
      camRef.current.targetPanY = Math.max(
        -maxPanY,
        Math.min(
          maxPanY,
          pinchStartRef.current.panY + (curMidY - pinchStartRef.current.midY),
        ),
      );
      setZoomPct(Math.round(nextZoom * 100));
      return;
    }

    if (pointerStateRef.current.isPanning) {
      const dx = lx - pointerStateRef.current.lastScreenX;
      const dy = ly - pointerStateRef.current.lastScreenY;
      pointerStateRef.current.lastScreenX = lx;
      pointerStateRef.current.lastScreenY = ly;
      const maxPanX = Math.max(200, viewportSizeRef.current.width * 0.75);
      const maxPanY = Math.max(200, viewportSizeRef.current.height * 0.75);
      camRef.current.targetPanX = Math.max(
        -maxPanX,
        Math.min(maxPanX, camRef.current.targetPanX + dx),
      );
      camRef.current.targetPanY = Math.max(
        -maxPanY,
        Math.min(maxPanY, camRef.current.targetPanY + dy),
      );
      return;
    }

    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    const pw = compiled?.width ?? paperWidthRef.current;
    const ph = compiled?.height ?? paperHeightRef.current;

    const {px, py} = logicalToPaper(lx, ly);
    pointerStateRef.current.hoverPaperX = px;
    pointerStateRef.current.hoverPaperY = py;
    pointerStateRef.current.isInsidePaper =
      px >= 0 && px < pw && py >= 0 && py < ph;

    if (
      compiled &&
      !compiled.unit.isFreeCanvas &&
      showRegionHintsRef.current &&
      pointerStateRef.current.isInsidePaper
    ) {
      const ix = Math.floor(px);
      const iy = Math.floor(py);
      const rid = compiled.regionIdMap[iy * pw + ix] ?? 0;
      if (rid > 0 && rid <= compiled.regions.length) {
        const reg = compiled.regions[rid - 1];
        setHoveredRegionInfo((prev) =>
          prev?.name === reg.name && prev?.targetColor === reg.targetColor
            ? prev
            : {name: reg.name, targetColor: reg.targetColor},
        );
      } else {
        setHoveredRegionInfo((prev) => (prev ? null : prev));
      }
    } else {
      setHoveredRegionInfo((prev) => (prev ? null : prev));
    }

    if (
      pointerStateRef.current.isPainting &&
      compiled &&
      paint &&
      !isOverlayBlockingRef.current
    ) {
      const tool = activeToolRef.current;
      const sym = symmetryModeRef.current;
      const prevPts = getSymmetryPoints(
        pointerStateRef.current.lastPaperX,
        pointerStateRef.current.lastPaperY,
        pw,
        ph,
        sym,
      );
      const nextPts = getSymmetryPoints(px, py, pw, ph, sym);

      if (tool === 'ink_pen') {
        for (let i = 0; i < prevPts.length; i++) {
          applyInkPenStroke(
            compiled,
            prevPts[i][0],
            prevPts[i][1],
            nextPts[i][0],
            nextPts[i][1],
            brushSizeRef.current,
            COMIC_INK,
          );
        }
        pointerStateRef.current.lastPaperX = px;
        pointerStateRef.current.lastPaperY = py;
      } else if (
        tool === 'brush' ||
        tool === 'marker' ||
        tool === 'airbrush' ||
        tool === 'blend' ||
        tool === 'eraser'
      ) {
        for (let i = 0; i < prevPts.length; i++) {
          applyBrushStroke(
            paint,
            compiled,
            prevPts[i][0],
            prevPts[i][1],
            nextPts[i][0],
            nextPts[i][1],
            activeColorRef.current,
            brushSizeRef.current,
            brushOpacityRef.current,
            tool,
            stayInsideLinesRef.current,
            pointerStateRef.current.lockedRegionId,
          );
          if (
            tool === 'eraser' &&
            (eraseInkModeRef.current ||
              (compiled.unit.isFreeCanvas && !stayInsideLinesRef.current))
          ) {
            eraseInkLines(
              compiled,
              prevPts[i][0],
              prevPts[i][1],
              nextPts[i][0],
              nextPts[i][1],
              brushSizeRef.current,
            );
          }
        }
        pointerStateRef.current.lastPaperX = px;
        pointerStateRef.current.lastPaperY = py;
      }
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture?.(e.pointerId)) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release error
      }
    }
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointerStateRef.current.isPainting) {
      pointerStateRef.current.isPainting = false;
      if (compiledUnitRef.current?.unit.isFreeCanvas) {
        setStrokeCount((c) => c + 1);
      }
      refreshLiveEvaluation();
      scheduleDraftAutoSaveRef.current();
    }
    pointerStateRef.current.isPanning = false;
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (isOverlayBlockingRef.current) return;
    const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextZoom = Math.max(
      0.5,
      Math.min(4.0, camRef.current.targetZoom * zoomFactor),
    );
    camRef.current.targetZoom = nextZoom;
    setZoomPct(Math.round(nextZoom * 100));
  };

  // --- MAIN UPDATE & DRAW LOOP (Ref-Cached) ---
  const timerAccRef = useRef(0);

  const update = (dt: number) => {
    const cam = camRef.current;
    const lerp = Math.min(1, dt * 14);
    cam.zoom += (cam.targetZoom - cam.zoom) * lerp;
    cam.panX += (cam.targetPanX - cam.panX) * lerp;
    cam.panY += (cam.targetPanY - cam.panY) * lerp;

    for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
      const r = ripplesRef.current[i];
      r.radius += dt * 180;
      r.alpha -= dt * 1.9;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        ripplesRef.current.splice(i, 1);
      }
    }

    for (let i = confettiRef.current.length - 1; i >= 0; i--) {
      const c = confettiRef.current[i];
      c.vy += 420 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rotation += c.vRot * dt;
      c.life -= dt;
      if (c.life <= 0) {
        confettiRef.current.splice(i, 1);
      }
    }

    for (let i = paperSparklesRef.current.length - 1; i >= 0; i--) {
      const sp = paperSparklesRef.current[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.life -= dt;
      if (sp.life <= 0) {
        paperSparklesRef.current.splice(i, 1);
      }
    }

    if (uncoloredPulseTimerRef.current > 0) {
      uncoloredPulseTimerRef.current = Math.max(
        0,
        uncoloredPulseTimerRef.current - dt,
      );
    }

    if (
      gameStateRef.current.status === 'PLAYING' &&
      !isOverlayBlockingRef.current
    ) {
      timerAccRef.current += dt;
      if (timerAccRef.current >= 1) {
        const secs = Math.floor(timerAccRef.current);
        timerAccRef.current -= secs;
        setGameState((prev) => ({
          ...prev,
          timer: (prev.timer ?? 0) + secs,
        }));
      }
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    const canvas = ctx.canvas;
    const viewW =
      canvas.clientWidth >= 32
        ? canvas.clientWidth
        : Math.max(100, viewportSizeRef.current.width);
    const viewH =
      canvas.clientHeight >= 32
        ? canvas.clientHeight
        : Math.max(100, viewportSizeRef.current.height);
    viewportSizeRef.current = {width: viewW, height: viewH};

    prepareCanvas(ctx, viewW, viewH);

    // 1. Cozy Sunlit Studio Backdrop + warm wash
    const bgImg = assets['studio_backdrop'];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const coverScale = Math.max(
        viewW / bgImg.naturalWidth,
        viewH / bgImg.naturalHeight,
      );
      const bw = bgImg.naturalWidth * coverScale;
      const bh = bgImg.naturalHeight * coverScale;
      ctx.drawImage(bgImg, (viewW - bw) / 2, (viewH - bh) / 2, bw, bh);
    } else {
      drawBackground(ctx, null, viewW, viewH, THEME.studioBg);
    }
    ctx.fillStyle = 'rgba(250, 245, 236, 0.48)';
    ctx.fillRect(0, 0, viewW, viewH);

    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;

    if (compiled && paint) {
      const {scale, drawW, drawH, originX, originY} = getPaperLayout();

      ctx.save();
      ctx.fillStyle = 'rgba(45, 39, 36, 0.16)';
      traceRoundedRect(ctx, originX + 8, originY + 12, drawW, drawH, 10);
      ctx.fill();

      traceRoundedRect(ctx, originX, originY, drawW, drawH, 8);
      ctx.clip();

      ctx.fillStyle = THEME.paperBg;
      ctx.fillRect(originX, originY, drawW, drawH);

      // Non-destructive Sketch Grid / Dotted Journal Guide (underneath paint!)
      if (paperGuideRef.current !== 'white') {
        drawPaperGuide(
          ctx,
          originX,
          originY,
          drawW,
          drawH,
          compiled.width,
          compiled.height,
          paperGuideRef.current,
          'off',
        );
      }

      if (showReferencePeekRef.current && !compiled.unit.isFreeCanvas) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.drawImage(compiled.referenceCanvas, originX, originY, drawW, drawH);
        ctx.restore();
      }

      // Active Paint Layer
      ctx.drawImage(paint, originX, originY, drawW, drawH);

      // Subtle cotton paper grain
      if (!paperGrainPatternRef.current) {
        const grain = document.createElement('canvas');
        grain.width = 64;
        grain.height = 64;
        const gCtx = grain.getContext('2d');
        if (gCtx) {
          const imgD = gCtx.createImageData(64, 64);
          for (let i = 0; i < imgD.data.length; i += 4) {
            const v = 210 + Math.floor(Math.random() * 45);
            imgD.data[i] = v;
            imgD.data[i + 1] = v - 4;
            imgD.data[i + 2] = v - 10;
            imgD.data[i + 3] = 14;
          }
          gCtx.putImageData(imgD, 0, 0);
          paperGrainPatternRef.current = ctx.createPattern(grain, 'repeat');
        }
      }
      if (paperGrainPatternRef.current) {
        ctx.save();
        ctx.fillStyle = paperGrainPatternRef.current;
        ctx.fillRect(originX, originY, drawW, drawH);
        ctx.restore();
      }

      // Non-blocking hand-drawn shading, hatching & texture details (over paint, under core outlines)
      if (compiled.detailArtCanvas) {
        ctx.drawImage(compiled.detailArtCanvas, originX, originY, drawW, drawH);
      }

      // Ink Line-Art Layer ALWAYS on top so comic outlines stay crisp
      ctx.drawImage(compiled.lineArtCanvas, originX, originY, drawW, drawH);

      // Decorative Framing Motif Border
      ctx.save();
      ctx.translate(originX, originY);
      drawDecorativeMotifBorder(
        ctx,
        drawW,
        drawH,
        sketchMotifRef.current,
        COMIC_INK,
        inkStyleRef.current,
      );
      ctx.restore();

      // Non-destructive Symmetry Axes overlay
      if (symmetryModeRef.current !== 'off') {
        drawPaperGuide(
          ctx,
          originX,
          originY,
          drawW,
          drawH,
          compiled.width,
          compiled.height,
          'white',
          symmetryModeRef.current,
        );
      }

      // Find Uncolored shimmer highlight
      if (uncoloredPulseTimerRef.current > 0 && compiled.regions.length > 0) {
        const pulse =
          0.35 + 0.35 * Math.sin(uncoloredPulseTimerRef.current * 10);
        const uncoloredSet = new Set(uncoloredRegionsRef.current);
        if (
          uncoloredSet.size > 0 &&
          !compiled.unit.isCustom &&
          !compiled.unit.isFreeCanvas
        ) {
          ctx.save();
          ctx.translate(originX, originY);
          ctx.scale(scale, scale);
          ctx.fillStyle = `rgba(229, 169, 59, ${pulse.toFixed(2)})`;
          ctx.strokeStyle = '#E86F52';
          ctx.lineWidth = 3;
          compiled.unit.regions.forEach((reg, idx) => {
            if (uncoloredSet.has(idx + 1)) {
              const p = new Path2D(reg.path);
              ctx.fill(p);
              ctx.stroke(p);
            }
          });
          ctx.restore();
        }
      }

      // Ripples & Sparkles
      if (
        ripplesRef.current.length > 0 ||
        paperSparklesRef.current.length > 0
      ) {
        ctx.save();
        ctx.translate(originX, originY);
        ctx.scale(scale, scale);
        for (const r of ripplesRef.current) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, Math.max(0, r.radius), 0, Math.PI * 2);
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = Math.max(0, r.alpha);
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        for (const sp of paperSparklesRef.current) {
          const alpha = Math.max(0, Math.min(1, sp.life / sp.maxLife));
          const rad = Math.max(0.5, sp.size * alpha);
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.moveTo(0, -rad * 1.4);
          ctx.lineTo(rad * 0.45, -rad * 0.45);
          ctx.lineTo(rad * 1.4, 0);
          ctx.lineTo(rad * 0.45, rad * 0.45);
          ctx.lineTo(0, rad * 1.4);
          ctx.lineTo(-rad * 0.45, rad * 0.45);
          ctx.lineTo(-rad * 1.4, 0);
          ctx.lineTo(-rad * 0.45, -rad * 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      ctx.restore(); // End paper clip

      ctx.save();
      ctx.strokeStyle = '#D7C8B6';
      ctx.lineWidth = 2;
      traceRoundedRect(ctx, originX, originY, drawW, drawH, 8);
      ctx.stroke();
      ctx.restore();

      // Animated Brush / Ink Pen Cursor Ring
      const ps = pointerStateRef.current;
      const tool = activeToolRef.current;
      if (
        ps.isInsidePaper &&
        !isOverlayBlockingRef.current &&
        !isPanModeRef.current &&
        !ps.spaceHeld &&
        (tool === 'brush' ||
          tool === 'marker' ||
          tool === 'airbrush' ||
          tool === 'blend' ||
          tool === 'eraser' ||
          tool === 'ink_pen')
      ) {
        const cx = originX + ps.hoverPaperX * scale;
        const cy = originY + ps.hoverPaperY * scale;
        const radius =
          tool === 'ink_pen'
            ? Math.max(2, brushSizeRef.current * 0.14 * scale)
            : Math.max(2, brushSizeRef.current * 0.5 * scale);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        if (tool === 'airbrush') {
          ctx.setLineDash([4, 3]);
        }
        ctx.strokeStyle =
          tool === 'eraser'
            ? eraseInkModeRef.current
              ? '#C9553A'
              : '#2D2724'
            : tool === 'ink_pen'
              ? COMIC_INK
              : tool === 'blend'
                ? '#4A6B65'
                : activeColorRef.current;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, radius + 1.5), 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 254, 250, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    if (confettiRef.current.length > 0) {
      for (const c of confettiRef.current) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
        ctx.restore();
      }
    }
  };

  // --- FIXED-TIMESTEP ANIMATION LOOP ---
  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  useEffect(() => {
    let raf = 0;
    const loop = (time: number) => {
      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) drawRef.current(ctx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  void inputRef;

  const isMusicPlaying =
    !['START', 'GAME_OVER', 'VICTORY'].includes(gameState.status) &&
    !platformPaused;

  const isEffectiveAudioMuted = isMusicMuted || !platformStatus.isAudioEnabled;

  const passThreshold = getConfig('passThreshold') as number;
  const masteryThreshold = getConfig('masteryThreshold') as number;
  const scoreBarColor =
    liveEval.matchingScore >= masteryThreshold
      ? '#E5A93B'
      : liveEval.matchingScore >= passThreshold
        ? '#3D9970'
        : '#D99B38';

  const allCatalogUnits = useMemo(
    () => [...customUnits, ...CURATED_UNITS],
    [customUnits],
  );
  const dailyPickUnit = useMemo(
    () => CURATED_UNITS[getDailyPickUnitIndex(CURATED_UNITS.length)] ?? CURATED_UNITS[0],
    [],
  );
  const isDailyPickDoneToday = studioProfile.dailyCompletedDates.includes(
    getTodayDateKey(),
  );
  const sortedDrafts = useMemo(
    () =>
      Object.values(draftSummaries).sort((a, b) => b.updatedAt - a.updatedAt),
    [draftSummaries],
  );
  const latestDraft = sortedDrafts[0] ?? null;

  const [catalogFilterMode, setCatalogFilterMode] = useState<'default' | 'drafts'>('default');
  const filteredCatalogUnits = useMemo(() => {
    if (catalogFilterMode === 'drafts') {
      return allCatalogUnits.filter((u) => Boolean(draftSummaries[u.id]));
    }
    if (
      catalogFilter === 'All' ||
      catalogFilter === 'Gallery' ||
      catalogFilter === 'Free Canvas'
    )
      return allCatalogUnits;
    return allCatalogUnits.filter((u) => u.category === catalogFilter);
  }, [allCatalogUnits, catalogFilter, catalogFilterMode, draftSummaries]);

  const handleResumeDraftById = useCallback(
    (unitId: string) => {
      const found =
        allCatalogUnits.find((u) => u.id === unitId) ??
        CURATED_UNITS.find((u) => u.id === studioProfile.lastUnitId) ??
        CURATED_UNITS[0];
      const freeRec = freeCanvasRecords.find((r) => r.id === unitId);
      if (freeRec) {
        reopenSavedFreeCanvas(freeRec);
        return;
      }
      if (draftSummaries[unitId]?.isFreeCanvas && !freeRec) {
        const freeFallback = createFreeCanvasUnit('landscape', 'white', draftSummaries[unitId].title);
        freeFallback.id = unitId;
        startRun(gameStateRef.current.level, studioProfile.totalCumulativeScore || 0, freeFallback);
        return;
      }
      gameAudio.playConfirmSelect();
      startRun(
        found.isCustom ? studioProfile.lastLevel || 1 : found.level,
        studioProfile.totalCumulativeScore || 0,
        found,
      );
    },
    [
      allCatalogUnits,
      draftSummaries,
      freeCanvasRecords,
      reopenSavedFreeCanvas,
      startRun,
      studioProfile.lastLevel,
      studioProfile.lastUnitId,
      studioProfile.totalCumulativeScore,
    ],
  );

  const handleResetAllSavedProgress = useCallback(async () => {
    await studioSaveManager.clearAllProgress();
    setDraftSummaries({});
    draftSummariesRef.current = {};
    setGalleryRecords({});
    saveGalleryRecords({});
    setFreeCanvasRecords([]);
    saveFreeCanvasRecords([]);
    setCustomUnits([]);
    const freshProfile = studioSaveManager.loadLocalProfile({
      brushSize: getConfig('defaultBrushSize') as number,
      stayInsideLines: getConfig('stayInsideLinesDefault') as boolean,
      showRegionHints: getConfig('showRegionHintsDefault') as boolean,
    });
    setStudioProfile(freshProfile);
    studioProfileRef.current = freshProfile;
    studioSaveManager.saveProfile(freshProfile);
    setConfirmResetSave(false);
    setSaveStatus('idle');
    gameAudio.playConfirmSelect();
    startRun(1, 0, CURATED_UNITS[0], true);
  }, [startRun]);

  const showExportAdBadge =
    platformStatus.isRewardedSupported || platformStatus.isInterstitialSupported;
  const pipRatio = getConfig('assetPipMascotAspectRatio') as number;
  const trophyRatio = getConfig('assetTrophyCrestAspectRatio') as number;

  const toolItems: Array<{
    id: PaintTool;
    label: string;
    shortcut: string;
    icon: React.ReactNode;
  }> = [
    {id: 'bucket', label: 'Fill', shortcut: 'G', icon: <BucketIcon size={17} />},
    {
      id: 'ink_pen',
      label: 'Ink Pen',
      shortcut: 'P',
      icon: <InkPenIcon size={17} />,
    },
    {id: 'brush', label: 'Brush', shortcut: 'B', icon: <BrushIcon size={17} />},
    {
      id: 'airbrush',
      label: 'Airbrush',
      shortcut: 'A',
      icon: <AirbrushIcon size={17} />,
    },
    {
      id: 'marker',
      label: 'Marker',
      shortcut: 'M',
      icon: <MarkerIcon size={17} />,
    },
    {
      id: 'blend',
      label: 'Blend',
      shortcut: 'D',
      icon: <BlendIcon size={17} />,
    },
    {id: 'eraser', label: 'Eraser', shortcut: 'E', icon: <EraserIcon size={17} />},
    {
      id: 'eyedropper',
      label: 'Pick',
      shortcut: 'I',
      icon: <EyedropperIcon size={17} />,
    },
  ];

  const cyclePaperGuide = () => {
    const order: PaperGuideMode[] = ['white', 'grid', 'dots'];
    const next = order[(order.indexOf(paperGuide) + 1) % order.length];
    setPaperGuide(next);
    paperGuideRef.current = next;
    gameAudio.playCrispClick();
  };

  const applySymmetryMode = (next: SymmetryMode) => {
    setSymmetryMode(next);
    symmetryModeRef.current = next;
    gameAudio.playCrispClick();
    const compiled = compiledUnitRef.current;
    const paint = paintCanvasRef.current;
    if (!compiled || !paint) return;
    const hasInkOrFree =
      Boolean(compiled.hasCustomInkEdits) ||
      (compiled.unit.isFreeCanvas && strokeCountRef.current > 0) ||
      Boolean(draftSummariesRef.current[compiled.unit.id]);
    if (
      hasInkOrFree ||
      isDirtyDraftRef.current ||
      evaluateArtworkScore(paint, compiled).coveragePct > 0
    ) {
      scheduleDraftAutoSaveRef.current();
    }
  };

  const cycleSymmetryMode = () => {
    const order: SymmetryMode[] = ['off', 'horizontal', 'mandala'];
    const next = order[(order.indexOf(symmetryMode) + 1) % order.length];
    applySymmetryMode(next);
  };

  const guideLabel =
    paperGuide === 'grid'
      ? 'Sketch Grid'
      : paperGuide === 'dots'
        ? 'Dot Journal'
        : 'Pure White';

  const symmetryLabel =
    symmetryMode === 'horizontal'
      ? 'Mirror X'
      : symmetryMode === 'mandala'
        ? 'Mandala 4x'
        : 'Off';

  return (
    <div
      style={{
        fontFamily: getConfig('fontFamily') as string,
        backgroundColor: THEME.studioBg,
        color: THEME.ink,
      }}
      className="fixed inset-0 w-screen h-[100dvh] overflow-hidden flex flex-col select-none">
      {!assetsReady && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF5EC] text-[#2D2724]">
          <div className="w-12 h-12 rounded-full border-4 border-[#DFD3C3] border-t-[#E86F52] animate-spin mb-3" />
          <div
            style={{fontFamily: getConfig('displayFontFamily') as string}}
            className="text-xl font-bold">
            Preparing Hue Studio...
          </div>
        </div>
      )}

      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={isEffectiveAudioMuted}
        volume={getConfig('defaultMusicVolume') as number}
      />

      {/* ==================== TOP STUDIO HUD BAR (DEDICATED FLEX PANEL) ==================== */}
      {gameState.status === 'PLAYING' &&
        (isMobile ? (
          <header className="w-full shrink-0 bg-[#F4EDE1]/95 border-b-2 border-[#DFD3C3] px-2 py-1.5 flex flex-col gap-1 z-20">
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  if (isDirtyDraftRef.current) {
                    void persistCurrentDraftNowRef.current();
                  }
                  setIsCatalogOpen(true);
                }}
                className="min-h-[48px] px-2.5 rounded-xl bg-[#4A6B65] text-[#FFFEFA] hover:bg-[#3A5650] text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0 active:scale-95">
                <CatalogIcon size={15} />
                <span>Catalog</span>
              </button>

              <div className="flex-1 min-w-0 px-2 py-1 rounded-xl bg-[#FFFEFA] border border-[#DFD3C3] flex items-center justify-between gap-1.5">
                <span
                  style={{fontFamily: getConfig('displayFontFamily') as string}}
                  className="text-xs font-bold text-[#2D2724] truncate">
                  {activeUnit.title}
                </span>
                {activeUnit.isFreeCanvas ? (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#E86F52]/15 text-[#C9553A] shrink-0 tabular-nums">
                    {strokeCount} str
                  </span>
                ) : (
                  <span
                    className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-[#FAF5EC] border border-[#DFD3C3] shrink-0 tabular-nums"
                    style={{color: scoreBarColor}}>
                    {liveEval.matchingScore}%
                  </span>
                )}
              </div>

              <button
                type="button"
                aria-label="Undo"
                disabled={!canUndo}
                onClick={handleUndo}
                className="hidden min-[520px]:flex w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA] border border-[#DFD3C3] text-[#2D2724] items-center justify-center shrink-0 disabled:opacity-40 active:scale-95">
                <UndoIcon size={18} />
              </button>
              <button
                type="button"
                aria-label="Redo"
                disabled={!canRedo}
                onClick={handleRedo}
                className="hidden min-[520px]:flex w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA] border border-[#DFD3C3] text-[#2D2724] items-center justify-center shrink-0 disabled:opacity-40 active:scale-95">
                <RedoIcon size={18} />
              </button>

              <button
                type="button"
                onClick={() => handleDownloadArtwork(true)}
                title="Save & Export PNG"
                className="min-h-[48px] px-2.5 rounded-xl bg-[#D99B38] text-[#FFFEFA] hover:bg-[#BA8025] text-xs font-extrabold flex items-center gap-1 shadow-sm shrink-0 active:scale-95">
                <DownloadIcon size={15} />
                <span>Save</span>
              </button>

              <button
                type="button"
                aria-label="Menu"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsGameMenuOpen(true);
                }}
                className="min-h-[48px] px-2.5 rounded-xl bg-[#2D2724] text-[#FFFEFA] hover:bg-[#433A36] text-xs font-bold flex items-center gap-1 shadow-sm shrink-0 active:scale-95">
                <Menu size={16} />
                <span className="hidden min-[400px]:inline">Menu</span>
              </button>
            </div>
          </header>
        ) : (
          <header className="w-full shrink-0 bg-[#F4EDE1]/95 border-b-2 border-[#DFD3C3] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 z-20">
            {/* Left: Catalog + Unit Info + Live Matching Score (or Free Canvas Stats) */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  if (isDirtyDraftRef.current) {
                    void persistCurrentDraftNowRef.current();
                  }
                  setIsCatalogOpen(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#4A6B65] text-[#FFFEFA] hover:bg-[#3A5650] text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95">
                <CatalogIcon size={14} />
                <span>Catalog</span>
              </button>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs">
                <span
                  style={{fontFamily: getConfig('displayFontFamily') as string}}
                  className="font-bold text-[#2D2724]">
                  {activeUnit.title}
                </span>
                <span
                  className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${
                    activeUnit.isFreeCanvas
                      ? 'bg-[#E86F52]/15 text-[#C9553A] border-[#E86F52]/30'
                      : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                  }`}>
                  {activeUnit.isFreeCanvas
                    ? 'Free Canvas'
                    : activeUnit.isCustom
                      ? 'Custom'
                      : `Unit ${gameState.level}/${TOTAL_LEVELS}`}
                </span>
              </div>

              {activeUnit.isFreeCanvas ? (
                <>
                  <div className="px-2.5 py-1 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs font-bold text-[#2D2724] tabular-nums">
                    Strokes: {strokeCount}
                  </div>
                  <button
                    type="button"
                    onClick={cyclePaperGuide}
                    className="px-2.5 py-1 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] hover:bg-[#FAF5EC] text-xs font-bold text-[#4A6B65] flex items-center gap-1.5">
                    <GridGuideIcon size={14} />
                    <span>Guide: {guideLabel}</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Live Matching Score Gauge (hidden in calm Zen Mode) */}
                  {!zenMode && (
                    <>
                      <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs">
                        <span className="font-bold text-[#6B5E57]">Match</span>
                        <div className="w-20 h-2.5 bg-[#EFE6D8] rounded-full overflow-hidden border border-[#DFD3C3]">
                          <div
                            className="h-full transition-all duration-300 rounded-full"
                            style={{
                              width: `${liveEval.matchingScore}%`,
                              backgroundColor: scoreBarColor,
                            }}
                          />
                        </div>
                        <span
                          className="font-extrabold tabular-nums"
                          style={{color: scoreBarColor}}>
                          {liveEval.matchingScore}%
                        </span>
                        <span className="text-[10px] text-[#6B5E57] hidden sm:inline">
                          ({liveEval.coveragePct}% filled)
                        </span>
                      </div>

                      <div className="px-2 py-1 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs font-bold text-[#2D2724] tabular-nums">
                        Score: {gameState.score}
                      </div>
                    </>
                  )}
                </>
              )}

              {!zenMode && (
                <div className="px-2 py-1 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs font-semibold text-[#6B5E57] tabular-nums hidden md:block">
                  {formatTime(gameState.timer)}
                </div>
              )}

              <button
                type="button"
                title={zenMode ? 'Exit Calm Zen View' : 'Hide gauges for calm coloring'}
                onClick={() => {
                  const next = !zenMode;
                  setZenMode(next);
                  persistPreferencesPatch({zenMode: next});
                  gameAudio.playCrispClick();
                }}
                className={`px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors ${
                  zenMode
                    ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                    : 'bg-[#FFFEFA] text-[#6B5E57] border-[#DFD3C3] hover:bg-[#FAF5EC]'
                }`}>
                <Eye size={13} />
                <span>Zen</span>
              </button>

              {saveStatus !== 'idle' && (
                <div
                  title="Progress auto-saves locally and to Playgama Cloud"
                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 hidden lg:flex ${
                    saveStatus === 'saving'
                      ? 'bg-[#FFF6E5] border-[#D99B38]/60 text-[#A9701B]'
                      : 'bg-[#E7F4ED] border-[#3D9970]/40 text-[#2C7A58]'
                  }`}>
                  <Check size={12} />
                  <span>{saveStatus === 'saving' ? 'Saving...' : 'Saved'}</span>
                </div>
              )}
            </div>

            {/* Right: Save PNG + Submit Art / Save to Gallery + Isolated Top-Right Menu Button */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => handleDownloadArtwork(true)}
                title="Export Colored or Transparent Line-Art PNG (300-DPI)"
                className="px-2.5 py-1.5 rounded-lg bg-[#FFFEFA] text-[#2D2724] border border-[#DFD3C3] hover:bg-[#FAF5EC] text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95">
                <DownloadIcon size={14} />
                <span>Save PNG</span>
              </button>

              {activeUnit.isFreeCanvas ? (
                <button
                  type="button"
                  onClick={handleSaveFreeCanvasToGallery}
                  className="px-3 py-1.5 rounded-lg bg-[#E86F52] text-[#FFFEFA] hover:bg-[#D55C3F] text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95">
                  <SaveGalleryIcon size={15} />
                  <span>Save to Gallery</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitArtwork}
                  className="px-3 py-1.5 rounded-lg bg-[#E86F52] text-[#FFFEFA] hover:bg-[#D55C3F] text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95">
                  <CheckCircleIcon size={15} />
                  <span>Submit Art</span>
                </button>
              )}

              <button
                type="button"
                aria-label="Menu"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsGameMenuOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#2D2724] text-[#FFFEFA] hover:bg-[#433A36] text-xs font-bold flex items-center gap-1.5 shadow-sm mr-1">
                <Menu size={15} />
                <span>Menu</span>
              </button>
            </div>
          </header>
        ))}

      {/* ==================== MAIN STUDIO WORKSPACE ==================== */}
      <div className="flex-1 w-full min-h-0 flex flex-row relative overflow-hidden">
        {/* DESKTOP LEFT TOOL & COLOR DOCK */}
        {gameState.status === 'PLAYING' && !isMobile && (
          <aside className="w-60 xl:w-64 shrink-0 h-full min-h-0 bg-[#F4EDE1]/95 border-r-2 border-[#DFD3C3] p-3 flex flex-col gap-3 overflow-y-auto touch-auto z-10">
            {/* Tools Grid (8 tools: 2 rows of 4) */}
            <div className="shrink-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57]">
                  Studio Tools
                </span>
                {activeTool === 'ink_pen' && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#2D2724] text-[#FFFEFA]">
                    Edit Lines
                  </span>
                )}
                {activeTool === 'airbrush' && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#E86F52] text-[#FFFEFA]">
                    Soft Shade
                  </span>
                )}
                {activeTool === 'blend' && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#4A6B65] text-[#FFFEFA]">
                    Pastel Mix
                  </span>
                )}
                {activeTool === 'eraser' && eraseInkMode && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#C9553A] text-[#FFFEFA]">
                    Erase Ink
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1">
                {toolItems.map((t) => {
                  const active = activeTool === t.id && !isPanMode;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      title={`${t.label} (${t.shortcut})`}
                      onClick={() => {
                        setActiveTool(t.id);
                        setIsPanMode(false);
                        gameAudio.playCrispClick();
                      }}
                      className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-lg border text-[10px] font-bold transition-all ${
                        active
                          ? 'bg-[#E86F52] text-[#FFFEFA] border-[#C9553A] shadow-sm scale-[1.03]'
                          : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3] hover:bg-[#FAF5EC]'
                      }`}>
                      {t.icon}
                      <span className="mt-0.5 leading-tight truncate max-w-full">
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {activeTool === 'eraser' && (
                <div className="mt-1.5 grid grid-cols-2 gap-1 bg-[#FAF5EC] p-1 rounded-lg border border-[#DFD3C3]">
                  <button
                    type="button"
                    onClick={() => {
                      setEraseInkMode(false);
                      eraseInkModeRef.current = false;
                      gameAudio.playCrispClick();
                    }}
                    className={`py-1 px-1.5 rounded-md text-[10px] font-bold transition-colors ${
                      !eraseInkMode
                        ? 'bg-[#4A6B65] text-[#FFFEFA]'
                        : 'text-[#6B5E57] hover:text-[#2D2724]'
                    }`}>
                    Paint Only
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEraseInkMode(true);
                      eraseInkModeRef.current = true;
                      gameAudio.playCrispClick();
                    }}
                    title="Erase both paint and black outlines so you can redraw with Ink Pen"
                    className={`py-1 px-1.5 rounded-md text-[10px] font-bold transition-colors ${
                      eraseInkMode
                        ? 'bg-[#C9553A] text-[#FFFEFA]'
                        : 'text-[#6B5E57] hover:text-[#2D2724]'
                    }`}>
                    Paint + Ink
                  </button>
                </div>
              )}
            </div>

            {/* Brush Size & Opacity + Assist & Symmetry Toggles */}
            <div className="shrink-0 bg-[#FFFEFA] rounded-xl p-2.5 border border-[#DFD3C3] flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{activeTool === 'ink_pen' ? 'Nib Size' : 'Brush Size'}</span>
                <span className="text-[#E86F52] tabular-nums">{brushSize}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={60}
                step={1}
                value={brushSize}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setBrushSize(val);
                  persistPreferencesPatch({brushSize: val});
                }}
                className="w-full hue-slider"
              />

              <div className="flex items-center justify-between text-xs font-bold mt-0.5">
                <span>Opacity</span>
                <span className="text-[#4A6B65] tabular-nums">
                  {Math.round(brushOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={100}
                step={5}
                value={Math.round(brushOpacity * 100)}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  setBrushOpacity(val);
                  persistPreferencesPatch({brushOpacity: val});
                }}
                className="w-full hue-slider hue-slider-sage"
              />

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !stayInsideLines;
                    setStayInsideLines(next);
                    persistPreferencesPatch({stayInsideLines: next});
                    gameAudio.playCrispClick();
                  }}
                  title={
                    activeUnit.isFreeCanvas
                      ? 'When On, Eraser protects your Ink Pen outlines'
                      : 'Keep paint inside region outlines'
                  }
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 ${
                    stayInsideLines
                      ? 'bg-[#4A6B65] text-[#FFFEFA] border-[#3A5650]'
                      : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                  }`}>
                  {stayInsideLines ? <LockIcon size={12} /> : <UnlockIcon size={12} />}
                  <span>{activeUnit.isFreeCanvas ? 'Keep Ink' : 'Stay in Lines'}</span>
                </button>

                <button
                  type="button"
                  onClick={cycleSymmetryMode}
                  title="Toggle Mirror / 4-Way Mandala Symmetry"
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 ${
                    symmetryMode !== 'off'
                      ? 'bg-[#E86F52] text-[#FFFEFA] border-[#C9553A]'
                      : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                  }`}>
                  <SymmetryIcon size={12} />
                  <span>{symmetryMode === 'off' ? 'Symmetry' : symmetryLabel}</span>
                </button>
              </div>

              {activeUnit.isFreeCanvas ? (
                <button
                  type="button"
                  onClick={cyclePaperGuide}
                  className="w-full px-2 py-1.5 rounded-lg border border-[#DFD3C3] bg-[#FAF5EC] hover:bg-[#EFE6D8] text-[11px] font-bold text-[#4A6B65] flex items-center justify-center gap-1.5">
                  <GridGuideIcon size={13} />
                  <span>Paper Guide: {guideLabel}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowReferencePeek((v) => !v);
                    gameAudio.playCrispClick();
                  }}
                  className={`w-full px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1.5 ${
                    showReferencePeek
                      ? 'bg-[#D99B38] text-[#FFFEFA] border-[#BA8025]'
                      : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                  }`}>
                  <LayersIcon size={12} />
                  <span>Ref Peek (Original Palette)</span>
                </button>
              )}
            </div>

            {/* Interactive Color Wheel & Hex */}
            <div className="shrink-0 bg-[#FFFEFA] rounded-xl p-2.5 border border-[#DFD3C3]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57]">
                  Color Wheel
                </span>
                {!activeUnit.isFreeCanvas && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showRegionHints;
                      setShowRegionHints(next);
                      persistPreferencesPatch({showRegionHints: next});
                      gameAudio.playCrispClick();
                    }}
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                      showRegionHints
                        ? 'bg-[#FAF5EC] text-[#4A6B65] border-[#4A6B65]/40'
                        : 'bg-transparent text-[#6B5E57] border-[#DFD3C3]'
                    }`}>
                    Hints {showRegionHints ? 'On' : 'Off'}
                  </button>
                )}
              </div>
              <ColorWheel
                color={activeColor}
                onChange={selectColor}
                size={146}
              />

              {hoveredRegionInfo &&
                showRegionHints &&
                !activeUnit.isFreeCanvas && (
                  <div className="mt-2 px-2 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#DFD3C3] flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold truncate text-[#2D2724]">
                      {hoveredRegionInfo.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        selectColor(hoveredRegionInfo.targetColor);
                        gameAudio.playCoinPickup();
                      }}
                      title="Use suggested target color"
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FFFEFA] border border-[#DFD3C3] hover:border-[#E86F52] shrink-0">
                      <span
                        className="w-3 h-3 rounded-full border border-black/20"
                        style={{backgroundColor: hoveredRegionInfo.targetColor}}
                      />
                      <span className="font-mono text-[10px]">Match</span>
                    </button>
                  </div>
                )}
            </div>

            {/* Unit Recommended Palette */}
            <div className="shrink-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57] mb-1.5">
                {activeUnit.isFreeCanvas ? 'Studio Palette' : 'Unit Palette'}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {activeUnit.palette.map((sw) => {
                  const isSel =
                    activeColor.toUpperCase() === sw.hex.toUpperCase();
                  return (
                    <button
                      key={sw.hex + sw.name}
                      type="button"
                      title={`${sw.name} (${sw.hex})`}
                      onClick={() => {
                        selectColor(sw.hex);
                        gameAudio.playCrispClick();
                      }}
                      className={`h-8 rounded-lg border-2 transition-transform ${
                        isSel
                          ? 'border-[#2D2724] scale-105 shadow-md'
                          : 'border-[#DFD3C3] hover:scale-105'
                      }`}
                      style={{backgroundColor: sw.hex}}
                    />
                  );
                })}
              </div>
            </div>

            {/* Recent Colors */}
            <div className="shrink-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57] mb-1">
                Recent Hues
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentColors.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={hex}
                    onClick={() => {
                      selectColor(hex);
                      gameAudio.playCrispClick();
                    }}
                    className={`w-6 h-6 rounded-full border-2 ${
                      activeColor.toUpperCase() === hex
                        ? 'border-[#2D2724] scale-110'
                        : 'border-[#DFD3C3]'
                    }`}
                    style={{backgroundColor: hex}}
                  />
                ))}
              </div>
            </div>

            {/* Actions: Undo / Redo / Zoom / Motif / Gaps / Save */}
            <div className="shrink-0 mt-auto flex flex-col gap-1.5 pt-2 border-t border-[#DFD3C3]">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={handleUndo}
                  className="px-2 py-1.5 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40 hover:bg-[#FAF5EC]">
                  <UndoIcon size={14} /> Undo
                </button>
                <button
                  type="button"
                  disabled={!canRedo}
                  onClick={handleRedo}
                  className="px-2 py-1.5 rounded-lg bg-[#FFFEFA] border border-[#DFD3C3] text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-40 hover:bg-[#FAF5EC]">
                  <RedoIcon size={14} /> Redo
                </button>
              </div>

              <div className="flex items-center justify-between bg-[#FFFEFA] border border-[#DFD3C3] rounded-lg px-2 py-1 text-xs">
                <button
                  type="button"
                  title="Zoom Out"
                  onClick={() => adjustZoom(-0.25)}
                  className="p-1 hover:text-[#E86F52]">
                  <ZoomOutIcon size={14} />
                </button>
                <button
                  type="button"
                  title="Reset View"
                  onClick={resetView}
                  className="font-bold tabular-nums hover:text-[#E86F52]">
                  {zoomPct}%
                </button>
                <button
                  type="button"
                  title="Zoom In"
                  onClick={() => adjustZoom(0.25)}
                  className="p-1 hover:text-[#E86F52]">
                  <ZoomInIcon size={14} />
                </button>
                <button
                  type="button"
                  title="Pan Canvas Mode"
                  onClick={() => {
                    setIsPanMode((p) => !p);
                    gameAudio.playCrispClick();
                  }}
                  className={`p-1 rounded ${
                    isPanMode ? 'bg-[#4A6B65] text-white' : 'hover:text-[#4A6B65]'
                  }`}>
                  <PanHandIcon size={14} />
                </button>
              </div>

              {/* Hand-Drawn Ink Style + Sketch Framing Motif & Sheet Orientation */}
              <div className="bg-[#FFFEFA] border border-[#DFD3C3] rounded-xl p-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#6B5E57]">
                  <span>Ink Look</span>
                  <span className="text-[#4A6B65] capitalize">{inkStyle}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      {id: 'storybook', label: 'Dip Pen'},
                      {id: 'pencil', label: 'Pencil'},
                      {id: 'clean', label: 'Clean'},
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleChangeInkStyle(st.id)}
                      className={`py-1 rounded-md text-[10px] font-bold border transition-colors ${
                        inkStyle === st.id
                          ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                          : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3] hover:bg-[#EFE6D8]'
                      }`}>
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#6B5E57] pt-1 border-t border-[#EAE0CE]">
                  <span>Frame Motif</span>
                  <div className="flex items-center gap-1">
                    {(['landscape', 'portrait'] as const).map((orient) => (
                      <button
                        key={orient}
                        type="button"
                        disabled={activeUnit.isCustom || activeUnit.isFreeCanvas}
                        title={
                          activeUnit.isCustom || activeUnit.isFreeCanvas
                            ? 'Orientation locked for this sheet'
                            : `Switch to ${orient}`
                        }
                        onClick={() => handleTogglePaperOrientation(orient)}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border disabled:opacity-45 ${
                          paperOrientation === orient
                            ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                            : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                        }`}>
                        {orient === 'landscape' ? '4:3' : '3:4'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      {id: 'clean', label: 'Clean'},
                      {id: 'botanical', label: 'Leaves'},
                      {id: 'celestial', label: 'Stars'},
                      {id: 'swirls', label: 'Swirls'},
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSketchMotif(m.id);
                        persistPreferencesPatch({sketchMotif: m.id});
                        scheduleDraftAutoSaveRef.current();
                        gameAudio.playCrispClick();
                      }}
                      className={`py-1 rounded-md text-[10px] font-bold border transition-colors ${
                        sketchMotif === m.id
                          ? 'bg-[#2D2724] text-[#FFFEFA] border-[#2D2724]'
                          : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3] hover:bg-[#EFE6D8]'
                      }`}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {!activeUnit.isFreeCanvas && (
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={handleFindUncolored}
                    className="px-1.5 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#D99B38]/60 text-[#2D2724] text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#F3E6CE]">
                    <SearchIcon size={12} /> Gaps
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMagicHint()}
                    title="Auto-color 1 tricky remaining zone"
                    className="px-1.5 py-1.5 rounded-lg bg-[#FFF6E5] border border-[#D99B38] text-[#B87B1E] text-[10px] font-extrabold flex items-center justify-center gap-1 hover:bg-[#FBEAC8]">
                    <Sparkles size={12} /> Hint
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  disabled={isAdGatingExport || isExportRendering}
                  title="Export Colored Artwork (PNG / JPG / PDF)"
                  onClick={() => void handleDownloadArtwork(false, 'colored')}
                  className="px-1.5 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#DFD3C3] text-[#2D2724] text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-[#EFE6D8] disabled:opacity-60">
                  {showExportAdBadge ? <Film size={11} className="text-[#E86F52]" /> : <DownloadIcon size={12} />}
                  <span>{isAdGatingExport ? 'Ad...' : 'Export Art'}</span>
                </button>
                <button
                  type="button"
                  disabled={isAdGatingExport || isExportRendering}
                  title="Export 300-DPI Transparent Ink Line-Art PNG"
                  onClick={() => void handleDownloadArtwork(false, 'lineart')}
                  className="px-1.5 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#4A6B65]/50 text-[#4A6B65] text-[10px] font-extrabold flex items-center justify-center gap-1 hover:bg-[#E7EFEA] disabled:opacity-60">
                  {showExportAdBadge ? <Film size={11} /> : <DownloadIcon size={12} />}
                  <span>{isAdGatingExport ? 'Ad...' : 'Ink PNG'}</span>
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* CENTRAL INTERACTIVE CANVAS AREA */}
        <div
          ref={workspaceContainerRef}
          className="flex-1 min-w-0 min-h-0 h-full relative flex items-center justify-center bg-[#FAF5EC] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            onWheel={handleCanvasWheel}
            style={{
              cursor: isPanMode
                ? 'grab'
                : activeTool === 'bucket' || activeTool === 'eyedropper'
                  ? 'crosshair'
                  : 'none',
            }}
            className="w-full h-full block touch-none"
          />

          {/* Subtle floating hint pill when hovering a region on desktop */}
          {gameState.status === 'PLAYING' &&
            !isMobile &&
            !activeUnit.isFreeCanvas &&
            hoveredRegionInfo &&
            showRegionHints && (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#2D2724]/85 text-[#FFFEFA] text-xs font-bold flex items-center gap-2 shadow-md z-20">
                <span>{hoveredRegionInfo.name}</span>
                <span
                  className="w-3 h-3 rounded-full border border-white/60"
                  style={{backgroundColor: hoveredRegionInfo.targetColor}}
                />
              </div>
            )}

          {/* Symmetry mode badge across Catalog & Free Canvas */}
          {gameState.status === 'PLAYING' &&
            symmetryMode !== 'off' && (
              <div className="pointer-events-none absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E86F52]/90 text-[#FFFEFA] text-xs font-extrabold flex items-center gap-1.5 shadow-md z-20">
                <SymmetryIcon size={13} />
                <span>Symmetry: {symmetryLabel}</span>
              </div>
            )}

          {/* Floating Region-Complete / Gallery Saved Sparkle Toast */}
          {gameState.status === 'PLAYING' && regionToast && (
            <div className="pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#3D9970] text-[#FFFEFA] text-xs font-extrabold flex items-center gap-1.5 shadow-lg z-20">
              <Sparkles size={13} />
              <span>{regionToast}</span>
            </div>
          )}

          {/* Non-blocking PNG Download Toast with Instant Preview Fallback */}
          {pngToast && (
            <div className="pointer-events-auto absolute bottom-4 right-4 max-w-sm bg-[#2D2724] text-[#FFFEFA] border-2 border-[#E5A93B] rounded-2xl px-3.5 py-2.5 shadow-xl flex items-center gap-2.5 z-30">
              <DownloadIcon size={16} className="text-[#E5A93B] shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold truncate">
                  {pngToast.message}
                </div>
                <div className="text-[10px] text-[#DFD3C3]">
                  {pngToast.bundle.widthPx}×{pngToast.bundle.heightPx} 300-DPI PNG ready
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExportPreview(pngToast.bundle);
                  setPngToast(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#E86F52] hover:bg-[#D55C3F] text-white text-[11px] font-extrabold shrink-0">
                Export / Ink PNG
              </button>
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => setPngToast(null)}
                className="p-1 text-[#DFD3C3] hover:text-white shrink-0">
                <X size={14} />
              </button>
            </div>
          )}

          {/* ==================== MOBILE VIRTUAL QUICK-ACTION CANVAS BUTTONS ==================== */}
          {gameState.status === 'PLAYING' && isMobile && (
            <div className="pointer-events-none absolute inset-x-0 bottom-2 px-8 flex flex-wrap items-center justify-center gap-1.5 z-20">
              <button
                type="button"
                aria-label="Undo"
                disabled={!canUndo}
                onPointerUp={handleUndo}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="pointer-events-auto touch-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA]/95 border-2 border-[#DFD3C3] text-[#2D2724] flex items-center justify-center shadow-md disabled:opacity-40 active:scale-95">
                <UndoIcon size={20} />
              </button>
              <button
                type="button"
                aria-label="Redo"
                disabled={!canRedo}
                onPointerUp={handleRedo}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="pointer-events-auto touch-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA]/95 border-2 border-[#DFD3C3] text-[#2D2724] flex items-center justify-center shadow-md disabled:opacity-40 active:scale-95">
                <RedoIcon size={20} />
              </button>
              <button
                type="button"
                aria-label="Zoom In"
                onPointerUp={() => {
                  adjustZoom(0.35);
                  gameAudio.playCrispClick();
                }}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="pointer-events-auto touch-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA]/95 border-2 border-[#DFD3C3] text-[#2D2724] flex items-center justify-center shadow-md active:scale-95">
                <ZoomInIcon size={20} />
              </button>
              <button
                type="button"
                aria-label="Zoom Out"
                onPointerUp={() => {
                  adjustZoom(-0.35);
                  gameAudio.playCrispClick();
                }}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="pointer-events-auto touch-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA]/95 border-2 border-[#DFD3C3] text-[#2D2724] flex items-center justify-center shadow-md active:scale-95">
                <ZoomOutIcon size={20} />
              </button>
              <button
                type="button"
                aria-label="Reset View"
                onPointerUp={() => {
                  resetView();
                  gameAudio.playCrispClick();
                }}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className="pointer-events-auto touch-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#FFFEFA]/95 border-2 border-[#DFD3C3] text-[#2D2724] flex items-center justify-center shadow-md active:scale-95">
                <ResetIcon size={20} />
              </button>
              <button
                type="button"
                aria-label="Pan Lock Toggle"
                onPointerUp={() => {
                  setIsPanMode((p) => !p);
                  gameAudio.playCrispClick();
                }}
                onPointerLeave={() => {}}
                onPointerCancel={() => {}}
                className={`pointer-events-auto touch-none w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl border-2 flex items-center justify-center shadow-md active:scale-95 ${
                  isPanMode
                    ? 'bg-[#4A6B65] text-[#FFFEFA] border-[#3A5650]'
                    : 'bg-[#FFFEFA]/95 text-[#2D2724] border-[#DFD3C3]'
                }`}>
                <PanHandIcon size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ==================== DEDICATED BOTTOM MOBILE STUDIO DOCK ==================== */}
      {gameState.status === 'PLAYING' && isMobile && (
        <div className="shrink-0 w-full bg-[#F4EDE1]/95 border-t-2 border-[#DFD3C3] px-2 pt-1.5 pb-2 flex flex-col gap-1.5 z-20">
          {/* Quick-Access Action Pills */}
          <div className="flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsMobileToolsOpen(false);
                setIsMobileColorOpen((v) => !v);
                gameAudio.playCrispClick();
              }}
              className="flex-1 min-w-0 min-h-[48px] px-2 rounded-xl bg-[#FFFEFA] border-2 border-[#DFD3C3] flex items-center justify-center gap-1.5 shadow-sm active:scale-95">
              <span
                className="w-5 h-5 rounded-full border-2 border-[#2D2724] shrink-0"
                style={{backgroundColor: activeColor}}
              />
              <span className="text-[11px] font-extrabold text-[#2D2724] truncate font-mono">
                {activeColor}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsMobileColorOpen(false);
                setIsMobileToolsOpen((v) => !v);
                gameAudio.playCrispClick();
              }}
              className={`flex-1 min-w-0 min-h-[48px] px-2 rounded-xl border-2 flex items-center justify-center gap-1.5 shadow-sm active:scale-95 ${
                symmetryMode !== 'off' || showReferencePeek
                  ? 'bg-[#4A6B65] text-[#FFFEFA] border-[#3A5650]'
                  : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3]'
              }`}>
              <Settings size={15} className="shrink-0" />
              <span className="text-[11px] font-extrabold truncate">
                More Tools
              </span>
            </button>

            {activeUnit.isFreeCanvas ? (
              <button
                type="button"
                onClick={handleSaveFreeCanvasToGallery}
                className="flex-1 min-w-0 min-h-[48px] px-2 rounded-xl bg-[#E86F52] hover:bg-[#D55C3F] text-[#FFFEFA] text-[11px] font-extrabold flex items-center justify-center gap-1 shadow-sm active:scale-95">
                <SaveGalleryIcon size={15} className="shrink-0" />
                <span className="truncate">Save Gallery</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitArtwork}
                className="flex-1 min-w-0 min-h-[48px] px-2 rounded-xl bg-[#E86F52] hover:bg-[#D55C3F] text-[#FFFEFA] text-[11px] font-extrabold flex items-center justify-center gap-1 shadow-sm active:scale-95">
                <CheckCircleIcon size={15} className="shrink-0" />
                <span className="truncate">Submit Art</span>
              </button>
            )}
          </div>

          {/* Swipeable Horizontal Tool Strip ("tools listed ruler") with Left/Right Nudge Arrows */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Scroll tools left"
              onClick={() => {
                mobileToolStripRef.current?.scrollBy({
                  left: -140,
                  behavior: 'smooth',
                });
                gameAudio.playCrispClick();
              }}
              className="w-12 h-12 min-w-[48px] min-h-[48px] shrink-0 rounded-xl bg-[#FFFEFA] border border-[#DFD3C3] text-[#2D2724] flex items-center justify-center active:scale-95">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div
              ref={mobileToolStripRef}
              className="hue-tool-strip flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap px-1 py-0.5">
              {toolItems.map((t) => {
                const active = activeTool === t.id && !isPanMode;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTool(t.id);
                      setIsPanMode(false);
                      gameAudio.playCrispClick();
                    }}
                    className={`min-w-[60px] h-12 min-h-[48px] px-2 rounded-xl border flex flex-col items-center justify-center shrink-0 touch-pan-x text-[10px] font-bold transition-colors ${
                      active
                        ? 'bg-[#E86F52] text-[#FFFEFA] border-[#C9553A] shadow-sm'
                        : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3]'
                    }`}>
                    {t.icon}
                    <span className="leading-none mt-1">{t.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setIsMobileToolsOpen(true);
                  gameAudio.playCrispClick();
                }}
                className="min-w-[68px] h-12 min-h-[48px] px-2.5 rounded-xl border border-[#DFD3C3] bg-[#FFFEFA] text-[#2D2724] flex flex-col items-center justify-center shrink-0 touch-pan-x text-[10px] font-bold">
                <span className="text-[#E86F52] font-extrabold leading-none">
                  {brushSize}px
                </span>
                <span className="leading-none mt-1">Size</span>
              </button>

              <button
                type="button"
                onClick={cycleSymmetryMode}
                className={`min-w-[70px] h-12 min-h-[48px] px-2.5 rounded-xl border flex flex-col items-center justify-center shrink-0 touch-pan-x text-[10px] font-bold ${
                  symmetryMode !== 'off'
                    ? 'bg-[#4A6B65] text-[#FFFEFA] border-[#3A5650]'
                    : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3]'
                }`}>
                <SymmetryIcon size={16} />
                <span className="leading-none mt-1">{symmetryLabel}</span>
              </button>
            </div>

            <button
              type="button"
              aria-label="Scroll tools right"
              onClick={() => {
                mobileToolStripRef.current?.scrollBy({
                  left: 140,
                  behavior: 'smooth',
                });
                gameAudio.playCrispClick();
              }}
              className="w-12 h-12 min-w-[48px] min-h-[48px] shrink-0 rounded-xl bg-[#FFFEFA] border border-[#DFD3C3] text-[#2D2724] flex items-center justify-center active:scale-95">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* ==================== MOBILE COLOR WHEEL & PALETTE SHEET ==================== */}
      {gameState.status === 'PLAYING' && isMobile && isMobileColorOpen && (
        <MenuOverlay tone="neutral" zIndex={35}>
          <div className="w-full max-w-sm max-h-[78dvh] bg-[#FAF5EC] border-2 border-[#DFD3C3] rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
            <div className="flex items-center justify-between shrink-0">
              <h2
                style={{fontFamily: getConfig('displayFontFamily') as string}}
                className="text-lg font-bold text-[#2D2724]">
                Color Wheel &amp; Palette
              </h2>
              <button
                type="button"
                aria-label="Close color sheet"
                onClick={() => setIsMobileColorOpen(false)}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#F4EDE1] border border-[#DFD3C3] flex items-center justify-center">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto hue-scroll-sheet flex flex-col gap-3 pr-0.5">
              <div className="bg-[#FFFEFA] p-3 rounded-xl border border-[#DFD3C3] flex flex-col items-center gap-2">
                <ColorWheel
                  color={activeColor}
                  onChange={selectColor}
                  size={156}
                />
                {!activeUnit.isFreeCanvas && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showRegionHints;
                      setShowRegionHints(next);
                      persistPreferencesPatch({showRegionHints: next});
                      gameAudio.playCrispClick();
                    }}
                    className={`w-full min-h-[48px] rounded-xl text-xs font-bold border ${
                      showRegionHints
                        ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                        : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                    }`}>
                    Region Hints: {showRegionHints ? 'On' : 'Off'}
                  </button>
                )}
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57] mb-1.5">
                  {activeUnit.isFreeCanvas ? 'Studio Palette' : 'Unit Palette'}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {activeUnit.palette.map((sw) => (
                    <button
                      key={sw.hex + sw.name}
                      type="button"
                      title={sw.name}
                      onClick={() => {
                        selectColor(sw.hex);
                        gameAudio.playCrispClick();
                      }}
                      className={`h-12 min-h-[48px] rounded-xl border-2 ${
                        activeColor.toUpperCase() === sw.hex.toUpperCase()
                          ? 'border-[#2D2724] scale-105 shadow-md'
                          : 'border-[#DFD3C3]'
                      }`}
                      style={{backgroundColor: sw.hex}}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57] mb-1.5">
                  Recent Hues
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentColors.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      title={hex}
                      onClick={() => {
                        selectColor(hex);
                        gameAudio.playCrispClick();
                      }}
                      className={`w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border-2 ${
                        activeColor.toUpperCase() === hex
                          ? 'border-[#2D2724] scale-105 shadow-md'
                          : 'border-[#DFD3C3]'
                      }`}
                      style={{backgroundColor: hex}}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== MOBILE STUDIO TOOLS SHEET (SLIDERS, SYMMETRY, GUIDES, EXPORT) ==================== */}
      {gameState.status === 'PLAYING' && isMobile && isMobileToolsOpen && (
        <MenuOverlay tone="neutral" zIndex={36}>
          <div className="w-full max-w-sm max-h-[78dvh] bg-[#FAF5EC] border-2 border-[#DFD3C3] rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
            <div className="flex items-center justify-between shrink-0">
              <h2
                style={{fontFamily: getConfig('displayFontFamily') as string}}
                className="text-lg font-bold text-[#2D2724]">
                Studio Tools &amp; Canvas
              </h2>
              <button
                type="button"
                aria-label="Close tools sheet"
                onClick={() => setIsMobileToolsOpen(false)}
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#F4EDE1] border border-[#DFD3C3] flex items-center justify-center">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto hue-scroll-sheet flex flex-col gap-3 pr-0.5">
              {/* Sliders Ruler (Touch-Friendly 44px Height) */}
              <div className="flex flex-col gap-2 bg-[#FFFEFA] p-3 rounded-xl border border-[#DFD3C3]">
                <div className="flex justify-between text-xs font-bold">
                  <span>
                    {activeTool === 'ink_pen' ? 'Nib Size' : 'Brush Size'}
                  </span>
                  <span className="text-[#E86F52] tabular-nums">
                    {brushSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={60}
                  step={1}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full hue-slider"
                />

                <div className="flex justify-between text-xs font-bold mt-1">
                  <span>Opacity</span>
                  <span className="text-[#4A6B65] tabular-nums">
                    {Math.round(brushOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  value={Math.round(brushOpacity * 100)}
                  onChange={(e) =>
                    setBrushOpacity(Number(e.target.value) / 100)
                  }
                  className="w-full hue-slider hue-slider-sage"
                />
              </div>

              {/* Assists: Stay in Lines, Ref Peek, Find Uncolored */}
              <div className="bg-[#FFFEFA] p-3 rounded-xl border border-[#DFD3C3] flex flex-col gap-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57]">
                  Painting Assists
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStayInsideLines((v) => !v);
                      gameAudio.playCrispClick();
                    }}
                    className={`min-h-[48px] px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      stayInsideLines
                        ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                        : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                    }`}>
                    {stayInsideLines ? (
                      <LockIcon size={14} />
                    ) : (
                      <UnlockIcon size={14} />
                    )}
                    <span>
                      {activeUnit.isFreeCanvas
                        ? stayInsideLines
                          ? 'Keep Ink'
                          : 'Erase All'
                        : stayInsideLines
                          ? 'Stay in Lines'
                          : 'Freehand'}
                    </span>
                  </button>

                  {!activeUnit.isFreeCanvas ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowReferencePeek((v) => !v);
                        gameAudio.playCrispClick();
                      }}
                      className={`min-h-[48px] px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                        showReferencePeek
                          ? 'bg-[#D99B38] text-white border-[#BA8025]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      <LayersIcon size={14} />
                      <span>Ref Peek</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileToolsOpen(false);
                        handleSaveToGallery();
                      }}
                      className="min-h-[48px] px-2 rounded-xl text-xs font-extrabold bg-[#E86F52] text-white flex items-center justify-center gap-1.5">
                      <SaveGalleryIcon size={14} />
                      <span>Save Gallery</span>
                    </button>
                  )}
                </div>

                {!activeUnit.isFreeCanvas && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileToolsOpen(false);
                      handleFindUncolored();
                    }}
                    className="w-full min-h-[48px] rounded-xl text-xs font-bold bg-[#FAF5EC] text-[#2D2724] border border-[#D99B38]/60 flex items-center justify-center gap-1.5">
                    <SearchIcon size={15} />
                    <span>Find Uncolored Gaps</span>
                  </button>
                )}

                {activeTool === 'eraser' && (
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEraseInkMode(false);
                        eraseInkModeRef.current = false;
                        gameAudio.playCrispClick();
                      }}
                      className={`min-h-[42px] rounded-xl text-xs font-bold border ${
                        !eraseInkMode
                          ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      Erase Paint Only
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEraseInkMode(true);
                        eraseInkModeRef.current = true;
                        gameAudio.playCrispClick();
                      }}
                      className={`min-h-[42px] rounded-xl text-xs font-bold border ${
                        eraseInkMode
                          ? 'bg-[#C9553A] text-white border-[#B1442B]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      Erase Paint + Ink
                    </button>
                  </div>
                )}
              </div>

              {/* Symmetry Mode */}
              <div className="bg-[#FFFEFA] p-3 rounded-xl border border-[#DFD3C3] flex flex-col gap-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57]">
                  Symmetry Mode
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      {id: 'off', label: 'Off'},
                      {id: 'horizontal', label: 'Mirror X'},
                      {id: 'mandala', label: '4-Way'},
                    ] as const
                  ).map((sym) => (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => applySymmetryMode(sym.id)}
                      className={`min-h-[48px] rounded-xl text-xs font-bold border ${
                        symmetryMode === sym.id
                          ? 'bg-[#E86F52] text-white border-[#C9553A]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      {sym.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Paper Guide & Frame Motif & Orientation */}
              <div className="bg-[#FFFEFA] p-3 rounded-xl border border-[#DFD3C3] flex flex-col gap-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57]">
                  Paper Guide &amp; Frame Motif
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      {id: 'white', label: 'White'},
                      {id: 'grid', label: 'Grid'},
                      {id: 'dots', label: 'Dots'},
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setPaperGuide(g.id);
                        paperGuideRef.current = g.id;
                        gameAudio.playCrispClick();
                      }}
                      className={`min-h-[48px] rounded-xl text-xs font-bold border ${
                        paperGuide === g.id
                          ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      {g.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      {id: 'storybook', label: 'Dip Pen'},
                      {id: 'pencil', label: 'Pencil'},
                      {id: 'clean', label: 'Clean Ink'},
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleChangeInkStyle(st.id)}
                      className={`min-h-[44px] rounded-xl text-xs font-bold border ${
                        inkStyle === st.id
                          ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      {id: 'clean', label: 'Clean'},
                      {id: 'botanical', label: 'Leaves'},
                      {id: 'celestial', label: 'Stars'},
                      {id: 'swirls', label: 'Swirls'},
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSketchMotif(m.id);
                        persistPreferencesPatch({sketchMotif: m.id});
                        scheduleDraftAutoSaveRef.current();
                        gameAudio.playCrispClick();
                      }}
                      className={`min-h-[48px] rounded-xl text-[11px] font-bold border ${
                        sketchMotif === m.id
                          ? 'bg-[#2D2724] text-white border-[#2D2724]'
                          : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      {m.label}
                    </button>
                  ))}
                </div>

                {!activeUnit.isFreeCanvas && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileToolsOpen(false);
                      void handleMagicHint();
                    }}
                    className="w-full min-h-[44px] rounded-xl text-xs font-extrabold bg-[#FFF6E5] text-[#B87B1E] border border-[#D99B38] flex items-center justify-center gap-1.5">
                    <Sparkles size={15} />
                    <span>Pip&apos;s Magic Hint (Color 1 Zone)</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={activeUnit.isCustom || activeUnit.isFreeCanvas}
                  onClick={() =>
                    handleTogglePaperOrientation(
                      paperOrientation === 'landscape'
                        ? 'portrait'
                        : 'landscape',
                    )
                  }
                  className="w-full min-h-[48px] rounded-xl text-xs font-bold bg-[#FAF5EC] text-[#2D2724] border border-[#DFD3C3] disabled:opacity-45">
                  Sheet Aspect: {paperOrientation === 'landscape' ? '4:3 Wide' : '3:4 Tall'}
                </button>
              </div>

              {/* Save, Export & Clear Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileToolsOpen(false);
                    handleSaveToGallery();
                  }}
                  className="min-h-[48px] rounded-xl text-xs font-extrabold bg-[#4A6B65] text-white flex items-center justify-center gap-1.5">
                  <SaveGalleryIcon size={15} />
                  <span>Save Gallery</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileToolsOpen(false);
                    void handleDownloadArtwork(true, 'colored');
                  }}
                  className="min-h-[48px] rounded-xl text-xs font-extrabold bg-[#D99B38] text-white flex items-center justify-center gap-1.5">
                  <DownloadIcon size={15} />
                  <span>Export PNG / JPG</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsMobileToolsOpen(false);
                  handleClearCanvas();
                }}
                className="w-full min-h-[48px] rounded-xl text-xs font-extrabold bg-[#FFFEFA] text-[#C9553A] border-2 border-[#E86F52]/50 flex items-center justify-center gap-1.5">
                <RotateCw size={15} />
                <span>Clear Canvas (Undoable)</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== START SCREEN ==================== */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay tone="neutral" zIndex={40} maxWidthClass="max-w-xl">
          <div className="w-full bg-[#FAF5EC] border-4 border-[#DFD3C3] rounded-3xl p-5 md:p-7 shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
            {/* Mascot Pip + Title Header */}
            <div className="flex flex-col sm:flex-row items-center gap-3 mb-3">
              {assets['pip_mascot'] ? (
                <img
                  src={STUDIO_ASSETS.pipMascot}
                  alt="Pip the Studio Mascot"
                  style={{height: 88, width: Math.round(88 * pipRatio)}}
                  className="drop-shadow-md object-contain shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#4A6B65] flex items-center justify-center text-white shrink-0">
                  <BrushIcon size={32} />
                </div>
              )}
              <div className="text-center sm:text-left">
                <h1
                  style={{fontFamily: getConfig('displayFontFamily') as string}}
                  className="text-4xl md:text-5xl font-bold text-[#2D2724] tracking-tight leading-none mb-1.5">
                  Hue Studio
                </h1>
                <p className="text-xs md:text-sm font-semibold text-[#6B5E57]">
                  Color {TOTAL_LEVELS} comic storybook pages or sketch freely on
                  a Blank Canvas with Ink Pen &amp; Symmetry!
                </p>
              </div>
            </div>

            {/* Studio Progress, Streak & Daily Pick Strip */}
            {(Object.keys(galleryRecords).length > 0 ||
              sortedDrafts.length > 0 ||
              studioProfile.totalCumulativeScore > 0 ||
              Boolean(dailyPickUnit)) && (
              <div className="w-full mb-3 px-3 py-2 rounded-2xl bg-[#FFFEFA] border-2 border-[#DFD3C3] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 font-extrabold text-[#2D2724]">
                  <span className="px-2 py-0.5 rounded-full bg-[#3D9970]/15 text-[#2C7A58]">
                    Mastered {Object.keys(galleryRecords).length}/{TOTAL_LEVELS}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#E86F52]/15 text-[#C9553A] flex items-center gap-1">
                    <Flame size={12} /> {studioProfile.streakDays}d Streak
                  </span>
                  {sortedDrafts.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#D99B38]/15 text-[#A9701B]">
                      {sortedDrafts.length} Draft{sortedDrafts.length > 1 ? 's' : ''} Saved
                    </span>
                  )}
                </div>

                {dailyPickUnit && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      startRun(
                        dailyPickUnit.level,
                        studioProfile.totalCumulativeScore || 0,
                        dailyPickUnit,
                      );
                    }}
                    className={`px-2.5 py-1 rounded-full font-extrabold border transition-colors ${
                      isDailyPickDoneToday
                        ? 'bg-[#E7F4ED] text-[#2C7A58] border-[#3D9970]/40'
                        : 'bg-[#FFF6E5] hover:bg-[#FCE8C2] text-[#A9701B] border-[#D99B38]'
                    }`}>
                    {isDailyPickDoneToday
                      ? `Daily Done: ${dailyPickUnit.title} ✓`
                      : `Daily Pick (+250): ${dailyPickUnit.title} →`}
                  </button>
                )}
              </div>
            )}

            {/* Resume Latest In-Progress Draft Card */}
            {latestDraft && (
              <button
                type="button"
                onClick={() => handleResumeDraftById(latestDraft.unitId)}
                className="w-full mb-3 p-2.5 rounded-2xl bg-[#FFF6E5] hover:bg-[#FCECCB] border-2 border-[#D99B38] flex items-center gap-3 text-left shadow-sm transition-all">
                {latestDraft.thumbnailDataUrl ? (
                  <img
                    src={latestDraft.thumbnailDataUrl}
                    alt={latestDraft.title}
                    className="w-16 h-12 rounded-xl object-cover border border-[#DFD3C3] bg-[#FFFEFA] shrink-0"
                  />
                ) : (
                  <div className="w-16 h-12 rounded-xl bg-[#FFFEFA] border border-[#DFD3C3] flex items-center justify-center shrink-0">
                    <Play size={18} className="text-[#D99B38]" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#A9701B]">
                    Resume Saved Draft
                  </div>
                  <div
                    style={{fontFamily: getConfig('displayFontFamily') as string}}
                    className="text-sm font-bold text-[#2D2724] truncate">
                    {latestDraft.title}
                  </div>
                  <div className="text-[11px] font-bold text-[#6B5E57]">
                    {latestDraft.isFreeCanvas
                      ? `${latestDraft.strokeCount} strokes saved`
                      : `${latestDraft.coveragePct}% filled • ${latestDraft.matchingScore}% match`}
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#D99B38] text-white text-xs font-extrabold shrink-0">
                  Continue &rarr;
                </span>
              </button>
            )}

            {/* Interactive Featured Canvas Showcase */}
            <div className="w-full mb-4">
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#6B5E57] mb-1.5 px-1">
                <span>Featured Comic Pages</span>
                <span className="text-[#4A6B65]">Tap any sheet to start</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[CURATED_UNITS[0], CURATED_UNITS[1], CURATED_UNITS[6]].map(
                  (feat) => {
                    if (!feat) return null;
                    const featDraft = draftSummaries[feat.id];
                    const featMastered = galleryRecords[feat.id];
                    const featThumb =
                      featDraft?.thumbnailDataUrl || featMastered?.thumbnail;
                    return (
                      <button
                        key={feat.id}
                        type="button"
                        onMouseEnter={() => setHoveredCatalogId(feat.id)}
                        onMouseLeave={() =>
                          setHoveredCatalogId((prev) =>
                            prev === feat.id ? null : prev,
                          )
                        }
                        onClick={() => {
                          gameAudio.playConfirmSelect();
                          startRun(
                            feat.level,
                            studioProfile.totalCumulativeScore || 0,
                            feat,
                          );
                        }}
                        className="group bg-[#FFFEFA] border-2 border-[#DFD3C3] hover:border-[#E86F52] rounded-2xl p-1.5 flex flex-col items-center gap-1 transition-all hover:-translate-y-0.5 shadow-sm relative">
                        <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#EAE0CE] bg-[#FFFEFA] relative">
                          <UnitPreviewThumb
                            unit={feat}
                            savedThumb={featThumb}
                            showColor={
                              hoveredCatalogId === feat.id || Boolean(featThumb)
                            }
                            inkStyle={inkStyle}
                          />
                          {featDraft && (
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full bg-[#D99B38] text-white text-[9px] font-extrabold shadow">
                              {featDraft.coveragePct}%
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-extrabold text-[#2D2724] truncate w-full text-center">
                          {feat.title}
                        </span>
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="w-full flex flex-col gap-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    if (latestDraft) {
                      handleResumeDraftById(latestDraft.unitId);
                    } else {
                      initGame();
                    }
                  }}
                  autoFocus
                  data-testid="start-button"
                  className="w-full min-h-[52px] bg-[#E86F52] hover:bg-[#D55C3F] text-[#FFFEFA] px-4 py-3 rounded-2xl font-extrabold text-sm md:text-base whitespace-nowrap shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2">
                  <Play size={19} />
                  <span>
                    {latestDraft ? 'CONTINUE DRAFT' : 'ENTER STUDIO'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => launchBlankCanvas('landscape', 'white')}
                  className="w-full min-h-[52px] bg-[#2D2724] hover:bg-[#433A36] text-[#FFFEFA] px-5 py-3 rounded-2xl font-extrabold text-base md:text-lg shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2">
                  <BlankPageIcon size={20} />
                  <span>BLANK CANVAS</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsCatalogOpen(true);
                  }}
                  className="min-h-[48px] bg-[#4A6B65] hover:bg-[#3A5650] text-[#FFFEFA] px-4 py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2">
                  <CatalogIcon size={16} />
                  <span>Browse Catalog ({TOTAL_LEVELS})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    setIsHowToPlayOpen(true);
                  }}
                  className="min-h-[48px] bg-[#F4EDE1] hover:bg-[#EAE0CE] text-[#2D2724] border-2 border-[#DFD3C3] px-4 py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2">
                  <HelpCircle size={18} />
                  <span>How to Play</span>
                </button>
              </div>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== CATALOG & FREE CANVAS & PHOTO IMPORTER & GALLERY MODAL ==================== */}
      {isCatalogOpen &&
        (gameState.status === 'PLAYING' || gameState.status === 'START') && (
          <MenuOverlay tone="neutral" zIndex={45} maxWidthClass="max-w-4xl">
            <div className="w-full bg-[#FAF5EC] border-2 border-[#DFD3C3] rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {assets['trophy_crest'] && (
                    <img
                      src={STUDIO_ASSETS.trophyCrest}
                      alt="Studio Crest"
                      style={{height: 36, width: Math.round(36 * trophyRatio)}}
                      className="object-contain"
                    />
                  )}
                  <div>
                    <h2
                      style={{
                        fontFamily: getConfig('displayFontFamily') as string,
                      }}
                      className="text-2xl font-bold text-[#2D2724] leading-tight">
                      Studio Catalog
                    </h2>
                    <div className="text-[11px] font-semibold text-[#6B5E57]">
                      {TOTAL_LEVELS} comic coloring sheets, Free Canvas &amp;
                      Photo Importer
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setCatalogFilter('Free Canvas');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#2D2724] text-[#FFFEFA] hover:bg-[#433A36] text-xs font-extrabold flex items-center gap-1.5">
                    <BlankPageIcon size={15} />
                    <span>Blank Canvas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setCatalogShowColor((v) => !v);
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-colors ${
                      catalogShowColor
                        ? 'bg-[#D99B38] text-[#FFFEFA] border-[#BA8025]'
                        : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3] hover:bg-[#F4EDE1]'
                    }`}>
                    <LayersIcon size={14} />
                    <span>{catalogShowColor ? 'Color Preview' : 'Line Art'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      setIsCatalogOpen(false);
                      setIsImporterOpen(true);
                    }}
                    className="px-3 py-2 rounded-xl bg-[#E86F52] text-[#FFFEFA] hover:bg-[#D55C3F] text-xs font-extrabold flex items-center gap-1.5">
                    <PhotoUploadIcon size={15} />
                    <span>Import Photo</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Close catalog"
                    onClick={() => setIsCatalogOpen(false)}
                    className="w-10 h-10 rounded-xl bg-[#F4EDE1] border border-[#DFD3C3] flex items-center justify-center hover:bg-[#EAE0CE]">
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Category Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'All',
                    'Animals',
                    'Scenes',
                    'Environments',
                    'Free Canvas',
                    'Custom',
                    'Gallery',
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setCatalogFilterMode('default');
                      setCatalogFilter(tab);
                      gameAudio.playCrispClick();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      catalogFilterMode === 'default' && catalogFilter === tab
                        ? tab === 'Free Canvas'
                          ? 'bg-[#E86F52] text-[#FFFEFA] border-[#C9553A]'
                          : 'bg-[#4A6B65] text-[#FFFEFA] border-[#3A5650]'
                        : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3] hover:bg-[#F4EDE1]'
                    }`}>
                    {tab === 'Gallery'
                      ? 'My Mastery Gallery'
                      : tab === 'Custom'
                        ? 'Import Photo'
                        : tab}
                  </button>
                ))}
                {sortedDrafts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogFilter('All');
                      setCatalogFilterMode((m) =>
                        m === 'drafts' ? 'default' : 'drafts',
                      );
                      gameAudio.playCrispClick();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors ${
                      catalogFilterMode === 'drafts'
                        ? 'bg-[#D99B38] text-white border-[#BA8025]'
                        : 'bg-[#FFF6E5] text-[#A9701B] border-[#D99B38]/60 hover:bg-[#FCECCB]'
                    }`}>
                    In Progress ({sortedDrafts.length})
                  </button>
                )}
              </div>

              {/* FREE CANVAS STUDIO LAUNCHER TAB */}
              {catalogFilter === 'Free Canvas' ? (
                <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto hue-scroll-sheet pr-1">
                  <div className="bg-[#FFFEFA] border-2 border-[#DFD3C3] rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3
                          style={{
                            fontFamily: getConfig('displayFontFamily') as string,
                          }}
                          className="text-lg font-bold text-[#2D2724]">
                          Create a Blank Canvas
                        </h3>
                        <p className="text-xs text-[#6B5E57] font-semibold">
                          Sketch comic outlines with the Ink Pen, mirror with
                          Mandala Symmetry, and flood-fill inside your own lines!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          launchBlankCanvas(freePresetChoice, freeGuideChoice)
                        }
                        className="px-4 py-2.5 rounded-xl bg-[#E86F52] hover:bg-[#D55C3F] text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm">
                        <BlankPageIcon size={16} />
                        <span>Start Blank Canvas</span>
                      </button>
                    </div>

                    {/* Size Presets */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {FREE_CANVAS_PRESETS.map((preset) => {
                        const selected = freePresetChoice === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setFreePresetChoice(preset.id);
                              gameAudio.playCrispClick();
                            }}
                            className={`p-3 rounded-xl border-2 text-left flex flex-col gap-1.5 transition-all ${
                              selected
                                ? 'bg-[#FFF9F0] border-[#E86F52] shadow-sm'
                                : 'bg-[#FAF5EC] border-[#DFD3C3] hover:border-[#4A6B65]'
                            }`}>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-[#2D2724]">
                                {preset.title}
                              </span>
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#FFFEFA] border border-[#DFD3C3] text-[#4A6B65]">
                                {preset.aspectLabel}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#6B5E57]">
                              {preset.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Paper Guide Selector */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs font-extrabold text-[#6B5E57]">
                        Paper Guide:
                      </span>
                      {(
                        [
                          {id: 'white', label: 'Pure White'},
                          {id: 'grid', label: 'Faint Sketch Grid'},
                          {id: 'dots', label: 'Dotted Journal'},
                        ] as const
                      ).map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            setFreeGuideChoice(g.id);
                            gameAudio.playCrispClick();
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                            freeGuideChoice === g.id
                              ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                              : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                          }`}>
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Saved Free Canvas Drawings */}
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#6B5E57] mb-2">
                      Saved Free Canvas Artworks ({freeCanvasRecords.length})
                    </div>
                    {freeCanvasRecords.length === 0 ? (
                      <div className="py-8 text-center text-xs font-semibold text-[#6B5E57] bg-[#FFFEFA] rounded-2xl border border-[#DFD3C3]">
                        Click &quot;Save to Gallery&quot; while drawing on a
                        Blank Canvas to keep and revisit your creations!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {freeCanvasRecords.map((rec) => (
                          <div
                            key={rec.id}
                            className="bg-[#FFFEFA] border-2 border-[#DFD3C3] rounded-2xl p-3 flex flex-col gap-2 shadow-sm">
                            <img
                              src={rec.thumbnail}
                              alt={rec.title}
                              className="w-full aspect-[4/3] object-contain rounded-xl border border-[#EAE0CE] bg-[#FFFEFA]"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-bold text-sm text-[#2D2724] truncate">
                                {rec.title}
                              </div>
                              <span className="text-[10px] font-bold text-[#6B5E57]">
                                {rec.strokeCount} strokes
                              </span>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => reopenSavedFreeCanvas(rec)}
                                className="flex-1 py-1.5 rounded-lg bg-[#4A6B65] hover:bg-[#3A5650] text-white text-xs font-extrabold">
                                Continue
                              </button>
                              <button
                                type="button"
                                disabled={isAdGatingExport}
                                title="Watch short ad to Download Saved Drawing"
                                onClick={() =>
                                  void handleDownloadSavedThumb(
                                    rec.thumbnail,
                                    rec.title,
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#D99B38] hover:bg-[#BA8025] text-white text-xs font-extrabold flex items-center gap-1 disabled:opacity-60">
                                {showExportAdBadge ? (
                                  <Film size={12} />
                                ) : (
                                  <DownloadIcon size={12} />
                                )}
                                <span>{isAdGatingExport ? 'Ad...' : 'Export'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setFreeCanvasRecords((prev) => {
                                    const next = prev.filter(
                                      (r) => r.id !== rec.id,
                                    );
                                    saveFreeCanvasRecords(next);
                                    return next;
                                  });
                                  gameAudio.playCrispClick();
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#FAF5EC] border border-[#DFD3C3] text-xs font-bold text-[#6B5E57] hover:text-[#E86F52]">
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : catalogFilter === 'Gallery' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto hue-scroll-sheet pr-1">
                  {Object.values(galleryRecords).length === 0 &&
                  freeCanvasRecords.length === 0 ? (
                    <div className="col-span-full py-10 text-center text-sm font-semibold text-[#6B5E57] bg-[#FFFEFA] rounded-2xl border border-[#DFD3C3]">
                      Complete any artwork with 75%+ matching accuracy or save a
                      Free Canvas drawing to showcase it here!
                    </div>
                  ) : (
                    <>
                      {freeCanvasRecords.map((rec) => (
                        <div
                          key={rec.id}
                          className="bg-[#FFFEFA] border-2 border-[#E86F52]/50 rounded-2xl p-3 flex flex-col gap-2 shadow-sm">
                          <img
                            src={rec.thumbnail}
                            alt={rec.title}
                            className="w-full aspect-[4/3] object-contain rounded-xl border border-[#DFD3C3]"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-bold text-sm text-[#2D2724] truncate">
                              {rec.title}
                            </div>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#E86F52]/15 text-[#C9553A]">
                              Free Canvas
                            </span>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => reopenSavedFreeCanvas(rec)}
                              className="flex-1 py-1.5 rounded-lg bg-[#4A6B65] hover:bg-[#3A5650] text-white text-xs font-extrabold">
                              Continue
                            </button>
                            <button
                              type="button"
                              disabled={isAdGatingExport}
                              onClick={() =>
                                void handleDownloadSavedThumb(
                                  rec.thumbnail,
                                  rec.title,
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#D99B38] hover:bg-[#BA8025] text-white text-xs font-extrabold flex items-center gap-1 disabled:opacity-60">
                              {showExportAdBadge ? (
                                <Film size={12} />
                              ) : (
                                <DownloadIcon size={12} />
                              )}
                              <span>{isAdGatingExport ? 'Ad...' : 'Export'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                      {Object.values(galleryRecords)
                        .sort((a, b) => b.bestAccuracy - a.bestAccuracy)
                        .map((rec) => (
                          <div
                            key={rec.unitId}
                            className="bg-[#FFFEFA] border-2 border-[#DFD3C3] rounded-2xl p-3 flex flex-col gap-2 shadow-sm">
                            {rec.thumbnail ? (
                              <img
                                src={rec.thumbnail}
                                alt={rec.title}
                                className="w-full aspect-[4/3] object-cover rounded-xl border border-[#DFD3C3]"
                              />
                            ) : (
                              <div className="w-full aspect-[4/3] rounded-xl bg-[#F4EDE1] flex items-center justify-center">
                                <Trophy size={28} className="text-[#D99B38]" />
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-bold text-sm text-[#2D2724] truncate">
                                {rec.title}
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                {[1, 2, 3].map((s) => (
                                  <Star
                                    key={s}
                                    size={14}
                                    className={
                                      s <= rec.stars
                                        ? 'text-[#E5A93B] fill-[#E5A93B]'
                                        : 'text-[#DFD3C3]'
                                    }
                                  />
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-xs font-extrabold text-[#3D9970]">
                                Best: {rec.bestAccuracy}% • {rec.bestPoints} pts
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleResumeDraftById(rec.unitId)}
                                  className="px-2.5 py-1 rounded-lg bg-[#4A6B65] hover:bg-[#3A5650] text-white text-[11px] font-extrabold">
                                  Open
                                </button>
                                {rec.thumbnail && (
                                  <button
                                    type="button"
                                    disabled={isAdGatingExport}
                                    onClick={() =>
                                      void handleDownloadSavedThumb(
                                        rec.thumbnail!,
                                        rec.title,
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-[#D99B38] hover:bg-[#BA8025] text-white text-[11px] font-extrabold flex items-center gap-1 shrink-0 disabled:opacity-60">
                                    {showExportAdBadge ? (
                                      <Film size={12} />
                                    ) : (
                                      <DownloadIcon size={12} />
                                    )}
                                    <span>
                                      {isAdGatingExport ? 'Ad...' : 'Export'}
                                    </span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto hue-scroll-sheet pr-1">
                  {/* Prominent Blank Canvas launch card inside All tab */}
                  {catalogFilter === 'All' && (
                    <button
                      type="button"
                      onClick={() =>
                        launchBlankCanvas(freePresetChoice, freeGuideChoice)
                      }
                      className="group text-left p-3 rounded-2xl border-2 border-dashed border-[#E86F52] bg-[#FFF9F0] hover:bg-[#FFF2E2] transition-all flex flex-col gap-2 shadow-sm hover:-translate-y-0.5">
                      <div className="w-full aspect-[4/3] rounded-xl border border-[#DFD3C3] bg-[#FFFEFA] flex flex-col items-center justify-center gap-2 p-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#E86F52]/15 text-[#E86F52] flex items-center justify-center">
                          <BlankPageIcon size={26} />
                        </div>
                        <span className="text-xs font-extrabold text-[#2D2724]">
                          Empty Sketch Sheet
                        </span>
                        <span className="text-[10px] font-semibold text-[#6B5E57] text-center">
                          Ink Pen • Symmetry • Grid / Dots
                        </span>
                      </div>
                      <div
                        style={{
                          fontFamily: getConfig('displayFontFamily') as string,
                        }}
                        className="text-base font-bold text-[#2D2724]">
                        Blank Canvas Studio
                      </div>
                      <p className="text-xs text-[#6B5E57]">
                        Start with an empty sheet, draw your own comic outlines,
                        and paint freely!
                      </p>
                      <div className="flex items-center justify-between pt-0.5 mt-auto">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#E86F52]/15 text-[#C9553A]">
                          Free Draw
                        </span>
                        <span className="text-[11px] font-extrabold text-[#E86F52]">
                          Create &rarr;
                        </span>
                      </div>
                    </button>
                  )}

                  {catalogFilter === 'Custom' && customUnits.length === 0 ? (
                    <div className="col-span-full py-10 px-4 text-center flex flex-col items-center gap-3 bg-[#FFFEFA] rounded-2xl border border-[#DFD3C3]">
                      <PhotoUploadIcon size={32} className="text-[#4A6B65]" />
                      <div className="text-sm font-bold text-[#2D2724]">
                        No imported photos yet!
                      </div>
                      <p className="text-xs text-[#6B5E57] max-w-md">
                        Turn any photo into a realistic pencil-sketch or crisp
                        comic-ink coloring sheet.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCatalogOpen(false);
                          setIsImporterOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#E86F52] text-white text-xs font-extrabold">
                        Open Photo Importer
                      </button>
                    </div>
                  ) : (
                    filteredCatalogUnits.map((unit) => {
                      const rec = galleryRecords[unit.id];
                      const draft = draftSummaries[unit.id];
                      const cardThumb = draft?.thumbnailDataUrl || rec?.thumbnail;
                      const isDaily = dailyPickUnit?.id === unit.id;
                      const isCurrent = activeUnit.id === unit.id;
                      const isHovered = hoveredCatalogId === unit.id;
                      const showColor =
                        catalogShowColor || isHovered || Boolean(draft);
                      const diffBadgeClass =
                        unit.difficulty === 'Master'
                          ? 'bg-[#E86F52]/15 text-[#C9553A]'
                          : unit.difficulty === 'Detailed'
                            ? 'bg-[#D99B38]/15 text-[#A9701B]'
                            : 'bg-[#3D9970]/15 text-[#2C7A58]';
                      return (
                        <button
                          key={unit.id}
                          type="button"
                          onMouseEnter={() => setHoveredCatalogId(unit.id)}
                          onMouseLeave={() =>
                            setHoveredCatalogId((prev) =>
                              prev === unit.id ? null : prev,
                            )
                          }
                          onClick={() => {
                            gameAudio.playConfirmSelect();
                            startRun(
                              unit.isCustom ? gameState.level : unit.level,
                              gameState.status === 'START'
                                ? studioProfile.totalCumulativeScore || 0
                                : levelStartScoreRef.current,
                              unit,
                            );
                          }}
                          className={`group text-left p-3 rounded-2xl border-2 transition-all flex flex-col gap-2 shadow-sm hover:-translate-y-0.5 ${
                            isCurrent && gameState.status === 'PLAYING'
                              ? 'bg-[#FFF9F0] border-[#E86F52] shadow-md'
                              : draft
                                ? 'bg-[#FFFDF7] border-[#D99B38]/80 hover:border-[#D99B38]'
                                : 'bg-[#FFFEFA] border-[#DFD3C3] hover:border-[#4A6B65]'
                          }`}>
                          <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#DFD3C3] bg-[#FFFEFA]">
                            <UnitPreviewThumb
                              unit={unit}
                              savedThumb={cardThumb}
                              showColor={showColor}
                              motif={sketchMotif}
                              inkStyle={inkStyle}
                            />
                            <span className="absolute top-1.5 left-1.5 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FAF5EC]/95 text-[#4A6B65] border border-[#DFD3C3]">
                              {unit.category}
                            </span>
                            {isDaily && (
                              <span className="absolute bottom-1.5 left-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#E86F52] text-white shadow">
                                {isDailyPickDoneToday
                                  ? 'Daily ✓'
                                  : 'Daily +250'}
                              </span>
                            )}
                            <span
                              className={`absolute top-1.5 right-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full backdrop-blur-sm ${diffBadgeClass}`}>
                              {unit.difficulty}
                            </span>
                            {draft && (
                              <span className="absolute bottom-1.5 right-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D99B38] text-white shadow">
                                Resume • {draft.coveragePct}%
                              </span>
                            )}
                            {!draft && rec && (
                              <span className="absolute bottom-1.5 right-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#2D2724]/85 text-[#FFFEFA] flex items-center gap-1">
                                <Star
                                  size={11}
                                  className="fill-[#E5A93B] text-[#E5A93B]"
                                />
                                {rec.bestAccuracy}%
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div
                              style={{
                                fontFamily: getConfig(
                                  'displayFontFamily',
                                ) as string,
                              }}
                              className="text-base font-bold text-[#2D2724] truncate">
                              {unit.title}
                            </div>
                            {!unit.isCustom && (
                              <span className="text-[10px] font-bold text-[#6B5E57] shrink-0">
                                {unit.regions.length} zones
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-[#6B5E57] line-clamp-2">
                            {unit.description}
                          </p>

                          <div className="flex items-center justify-between gap-2 pt-0.5 mt-auto">
                            <div className="flex items-center gap-1">
                              {unit.palette.slice(0, 6).map((sw) => (
                                <span
                                  key={sw.hex + sw.name}
                                  className="w-4 h-4 rounded-full border border-black/15"
                                  style={{backgroundColor: sw.hex}}
                                />
                              ))}
                            </div>
                            <span className="text-[11px] font-extrabold text-[#E86F52] group-hover:translate-x-0.5 transition-transform">
                              {draft ? 'Continue' : 'Color'} &rarr;
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </MenuOverlay>
        )}

      {/* ==================== CUSTOM PHOTO-TO-LINE-ART IMPORTER ==================== */}
      {isImporterOpen &&
        (gameState.status === 'PLAYING' || gameState.status === 'START') && (
          <MenuOverlay tone="neutral" zIndex={48}>
            <div className="w-full max-w-lg bg-[#FAF5EC] border-2 border-[#DFD3C3] rounded-3xl p-5 shadow-2xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2
                  style={{fontFamily: getConfig('displayFontFamily') as string}}
                  className="text-xl font-bold text-[#2D2724]">
                  Photo-to-Canvas Importer
                </h2>
                <button
                  type="button"
                  onClick={() => setIsImporterOpen(false)}
                  className="w-10 h-10 rounded-xl bg-[#F4EDE1] border border-[#DFD3C3] flex items-center justify-center">
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-[#6B5E57] font-semibold">
                Upload any PNG, JPG, or WebP photo. Convert it into soft,
                hand-drawn pencil sketch linework or crisp Clean Ink!
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoFileChange}
                className="hidden"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#4A6B65] text-[#FFFEFA] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#3A5650]">
                  <PhotoUploadIcon size={16} />
                  <span>Choose Image File</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadSamplePhoto}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EDE1] text-[#2D2724] border border-[#DFD3C3] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#EAE0CE]">
                  <Sparkles size={15} />
                  <span>Try Sample Photo</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#FFFEFA] border border-[#DFD3C3] rounded-xl p-2 flex flex-col gap-1">
                  <span className="text-[10px] font-extrabold uppercase text-[#6B5E57]">
                    Line Style
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    {(
                      [
                        {id: 'sketch', label: 'Sketch'},
                        {id: 'ink', label: 'Clean Ink'},
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setImportFilterStyle(st.id);
                          gameAudio.playCrispClick();
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          importFilterStyle === st.id
                            ? 'bg-[#E86F52] text-white border-[#C9553A]'
                            : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                        }`}>
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#FFFEFA] border border-[#DFD3C3] rounded-xl p-2 flex flex-col gap-1">
                  <span className="text-[10px] font-extrabold uppercase text-[#6B5E57]">
                    Orientation
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    {(
                      [
                        {id: 'landscape', label: '4:3 Wide'},
                        {id: 'portrait', label: '3:4 Tall'},
                      ] as const
                    ).map((or) => (
                      <button
                        key={or.id}
                        type="button"
                        onClick={() => {
                          setImportOrientation(or.id);
                          gameAudio.playCrispClick();
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          importOrientation === or.id
                            ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                            : 'bg-[#FAF5EC] text-[#2D2724] border-[#DFD3C3]'
                        }`}>
                        {or.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="w-full max-h-60 bg-[#FFFEFA] border-2 border-[#DFD3C3] rounded-2xl overflow-hidden flex items-center justify-center p-1">
                {hasImportSource ? (
                  <canvas
                    ref={importPreviewCanvasRef}
                    className="max-h-56 w-auto h-full object-contain"
                  />
                ) : (
                  <div className="text-xs font-bold text-[#6B5E57] p-8 text-center">
                    Select a photo or click &quot;Try Sample Photo&quot; to
                    preview realistic sketch line-art extraction.
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5 bg-[#FFFEFA] p-3 rounded-xl border border-[#DFD3C3]">
                <div className="flex justify-between text-xs font-bold">
                  <span>Edge Line Sensitivity</span>
                  <span className="text-[#E86F52]">{importSensitivity}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={90}
                  value={importSensitivity}
                  onChange={(e) => setImportSensitivity(Number(e.target.value))}
                  className="w-full hue-slider"
                />
              </div>

              <button
                type="button"
                disabled={!hasImportSource}
                onClick={handleConfirmImportToCanvas}
                className="w-full min-h-[48px] rounded-xl bg-[#E86F52] text-[#FFFEFA] font-extrabold text-sm disabled:opacity-40 hover:bg-[#D55C3F]">
                Create Playable Coloring Sheet
              </button>
            </div>
          </MenuOverlay>
        )}

      {/* ==================== GAME MENU OVERLAY (MANDATORY SHARED FEATURES) ==================== */}
      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <MenuOverlay tone="neutral" zIndex={50}>
          <div className="w-full max-w-md bg-[#FAF5EC] border-4 border-[#DFD3C3] rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-3">
            <h2
              style={{fontFamily: getConfig('displayFontFamily') as string}}
              className="text-3xl font-bold text-[#2D2724] mb-1">
              Studio Menu
            </h2>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#E86F52] hover:bg-[#D55C3F] text-[#FFFEFA] font-extrabold text-lg flex items-center justify-center gap-2 shadow-sm">
              <Play size={20} />
              <span>Resume</span>
            </button>

            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMusicMuted((m) => {
                    const next = !m;
                    persistPreferencesPatch({isMusicMuted: next});
                    return next;
                  });
                  gameAudio.playCrispClick();
                }}
                className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#FFFEFA] border-2 border-[#DFD3C3] text-[#2D2724] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#F4EDE1]">
                {isMusicMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                <span>Music: {isMusicMuted ? 'Off' : 'On'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const muted = gameAudio.toggleMute();
                  setIsSfxMuted(muted);
                  persistPreferencesPatch({isSfxMuted: muted});
                }}
                className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#FFFEFA] border-2 border-[#DFD3C3] text-[#2D2724] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#F4EDE1]">
                {isSfxMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                <span>SFX: {isSfxMuted ? 'Off' : 'On'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsGameMenuOpen(false);
                void handleDownloadArtwork(true);
              }}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#D99B38] hover:bg-[#BA8025] text-[#FFFEFA] font-bold text-base flex items-center justify-center gap-2">
              <DownloadIcon size={18} />
              <span>Save / Preview PNG</span>
            </button>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
                startRun(
                  gameStateRef.current.level,
                  levelStartScoreRef.current,
                  activeUnit.isFreeCanvas
                    ? createFreeCanvasUnit(
                        activeUnit.freeCanvasPreset ?? 'landscape',
                        paperGuide,
                      )
                    : activeUnit,
                  true,
                );
              }}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#4A6B65] hover:bg-[#3A5650] text-[#FFFEFA] font-bold text-base flex items-center justify-center gap-2">
              <RotateCw size={18} />
              <span>
                {activeUnit.isFreeCanvas ? 'Clear Blank Sheet' : 'Try Level Again'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(true);
              }}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FFFEFA] border-2 border-[#DFD3C3] hover:bg-[#F4EDE1] text-[#2D2724] font-bold text-base flex items-center justify-center gap-2">
              <HelpCircle size={18} />
              <span>How to Play</span>
            </button>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                if (isDirtyDraftRef.current) {
                  void persistCurrentDraftNowRef.current();
                }
                setConfirmResetSave(false);
                setIsGameMenuOpen(false);
                setIsHowToPlayOpen(false);
                setIsCatalogOpen(false);
                setIsImporterOpen(false);
                setGameState((prev) => ({...prev, status: 'START'}));
              }}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F4EDE1] border-2 border-[#DFD3C3] hover:bg-[#EAE0CE] text-[#6B5E57] font-bold text-base flex items-center justify-center gap-2">
              <Home size={18} />
              <span>Quit to Menu</span>
            </button>

            <div className="w-full pt-2 border-t border-[#DFD3C3] flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#3D9970]">
                Auto-Save Active ({sortedDrafts.length} draft
                {sortedDrafts.length === 1 ? '' : 's'})
              </span>
              {confirmResetSave ? (
                <button
                  type="button"
                  onClick={() => void handleResetAllSavedProgress()}
                  className="px-2.5 py-1 rounded-lg bg-[#C9553A] text-white font-extrabold flex items-center gap-1">
                  <Trash2 size={12} /> Confirm Wipe Save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetSave(true)}
                  className="px-2 py-1 rounded-lg text-[#6B5E57] hover:text-[#C9553A] font-bold underline">
                  Reset Progress
                </button>
              )}
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== HOW TO PLAY GUIDE ==================== */}
      {isHowToPlayOpen && (
        <MenuOverlay tone="neutral" zIndex={60}>
          <div className="w-full max-w-md bg-[#FAF5EC] border-4 border-[#DFD3C3] rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              {assets['pip_mascot'] && (
                <img
                  src={STUDIO_ASSETS.pipMascot}
                  alt="Pip Guide"
                  style={{height: 54, width: Math.round(54 * pipRatio)}}
                  className="object-contain shrink-0"
                />
              )}
              <div>
                <h2
                  style={{fontFamily: getConfig('displayFontFamily') as string}}
                  className="text-2xl font-bold text-[#2D2724]">
                  How to Play
                </h2>
                <p className="text-xs font-semibold text-[#6B5E57]">
                  Pip&apos;s Guide to Hue Studio
                </p>
              </div>
            </div>

            <div className="bg-[#FFFEFA] border border-[#DFD3C3] rounded-2xl p-4 flex flex-col gap-2.5 text-xs md:text-sm text-[#2D2724]">
              <div>
                <strong className="text-[#E86F52]">1. Paint &amp; Fill:</strong>{' '}
                Use <strong>Bucket Fill (G)</strong> for instant color fills,{' '}
                <strong>Brush (B)</strong> or <strong>Marker (M)</strong> for
                strokes, and <strong>Stay in Lines</strong> to lock paint inside
                each comic outline!
              </div>
              <div>
                <strong className="text-[#2D2724]">
                  2. Free Canvas &amp; Ink Pen:
                </strong>{' '}
                Open <strong>Blank Canvas</strong> to sketch your own comic
                outlines with the <strong>Ink Pen (P)</strong>, toggle{' '}
                <strong>Mirror / 4x Mandala Symmetry</strong>, and flood-fill
                right inside your drawings!
              </div>
              <div>
                <strong className="text-[#D99B38]">3. Matching Score:</strong>{' '}
                On curated pages, reach <strong>{passThreshold}%+</strong> match
                accuracy to complete a unit, or <strong>95%+</strong> for Master
                3-Star rank!
              </div>
              <div>
                <strong className="text-[#3D9970]">
                  4. Photo Import &amp; PNG Export:
                </strong>{' '}
                Turn photos into coloring pages or export crisp 300-DPI Colored
                and Transparent Ink Line-Art PNGs anytime.
              </div>
              <div className="text-xs text-[#6B5E57] pt-1 border-t border-[#DFD3C3]">
                {isMobile
                  ? 'Touch Controls: Pinch with two fingers to zoom/pan, or use the bottom quick-action bar.'
                  : 'Controls: Wheel to Zoom, Space+Drag or Right-Drag to Pan, Ctrl+Z / Ctrl+Y for Undo/Redo.'}
              </div>
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#2D2724] hover:bg-[#433A36] text-[#FFFEFA] font-bold text-base">
              Back
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* ==================== PNG / JPG EXPORT PREVIEW & PRINT STUDIO MODAL ==================== */}
      {exportPreview &&
        (() => {
          const isLineTab = exportPreview.activeTab === 'lineart';
          const activeItem = isLineTab
            ? exportPreview.lineArtRendered
            : exportPreview.coloredRendered;
          const activeUrl = activeItem.dataUrl;

          return (
            <MenuOverlay tone="neutral" zIndex={65} maxWidthClass="max-w-lg">
              <div className="w-full max-h-[86dvh] bg-[#FAF5EC] border-4 border-[#DFD3C3] rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <div>
                    <h2
                      style={{
                        fontFamily: getConfig('displayFontFamily') as string,
                      }}
                      className="text-xl font-bold text-[#2D2724]">
                      Save &amp; Export Studio Artwork
                    </h2>
                    <div className="text-[11px] font-bold text-[#6B5E57]">
                      {exportPreview.widthPx}×{exportPreview.heightPx}px •{' '}
                      {exportPreview.format.toUpperCase()} •{' '}
                      {exportPreview.scaleFactor === 4
                        ? '300-DPI Print HD'
                        : 'Fast Web HD'}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close export preview"
                    onClick={() => setExportPreview(null)}
                    className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-[#F4EDE1] border border-[#DFD3C3] flex items-center justify-center hover:bg-[#EAE0CE]">
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto hue-scroll-sheet flex flex-col gap-2.5 pr-0.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setCopiedPngFeedback(false);
                        setExportPreview((p) =>
                          p ? {...p, activeTab: 'colored', deliveryHint: undefined} : p,
                        );
                      }}
                      className={`min-h-[42px] py-1.5 px-3 rounded-xl text-xs font-extrabold border transition-colors ${
                        !isLineTab
                          ? 'bg-[#E86F52] text-white border-[#C9553A]'
                          : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      Colored Artwork
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        setCopiedPngFeedback(false);
                        setExportPreview((p) =>
                          p ? {...p, activeTab: 'lineart', deliveryHint: undefined} : p,
                        );
                      }}
                      className={`min-h-[42px] py-1.5 px-3 rounded-xl text-xs font-extrabold border transition-colors ${
                        isLineTab
                          ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                          : 'bg-[#FFFEFA] text-[#2D2724] border-[#DFD3C3]'
                      }`}>
                      Line-Art Sheet
                    </button>
                  </div>

                  {/* Format & Resolution Toggle Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFEFA] border border-[#DFD3C3] rounded-xl px-2.5 py-1.5">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-extrabold uppercase text-[#6B5E57] mr-1">
                        Format
                      </span>
                      {(['png', 'jpg'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          disabled={isExportRendering}
                          onClick={() => {
                            setExportFormat(fmt);
                            void handleDownloadArtwork(
                              true,
                              exportPreview.activeTab,
                              fmt,
                              exportPreview.scaleFactor,
                            );
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
                            exportPreview.format === fmt
                              ? 'bg-[#2D2724] text-white border-[#2D2724]'
                              : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                          }`}>
                          {fmt.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-extrabold uppercase text-[#6B5E57] mr-1">
                        Size
                      </span>
                      {([2, 4] as const).map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          disabled={isExportRendering}
                          onClick={() => {
                            setExportScale(sc);
                            void handleDownloadArtwork(
                              true,
                              exportPreview.activeTab,
                              exportPreview.format,
                              sc,
                            );
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
                            exportPreview.scaleFactor === sc
                              ? 'bg-[#4A6B65] text-white border-[#3A5650]'
                              : 'bg-[#FAF5EC] text-[#6B5E57] border-[#DFD3C3]'
                          }`}>
                          {sc === 4 ? 'Ultra 4×' : 'HD 2×'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    style={
                      isLineTab && exportPreview.format === 'png'
                        ? {
                            backgroundColor: '#FFFFFF',
                            backgroundImage:
                              'linear-gradient(45deg, #EAE4D8 25%, transparent 25%), linear-gradient(-45deg, #EAE4D8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #EAE4D8 75%), linear-gradient(-45deg, transparent 75%, #EAE4D8 75%)',
                            backgroundSize: '18px 18px',
                            backgroundPosition:
                              '0 0, 0 9px, 9px -9px, -9px 0px',
                          }
                        : undefined
                    }
                    className="w-full max-h-56 rounded-2xl overflow-hidden border-2 border-[#DFD3C3] bg-[#FFFEFA] shadow-inner flex items-center justify-center p-1">
                    <img
                      src={activeUrl}
                      alt={activeUnit.title}
                      style={{
                        WebkitTouchCallout: 'default',
                        WebkitUserSelect: 'auto',
                        userSelect: 'auto',
                      }}
                      className="max-h-52 w-auto h-full object-contain select-auto"
                    />
                  </div>

                  {exportPreview.deliveryHint ? (
                    <div className="px-3 py-2 rounded-xl bg-[#FFF6E5] border border-[#D99B38] text-[11px] font-bold text-[#7A4F0B] text-center">
                      {exportPreview.deliveryHint}
                    </div>
                  ) : (
                    <p className="text-[11px] font-semibold text-[#6B5E57] text-center">
                      {isLineTab && exportPreview.format === 'png'
                        ? 'Transparent ink background (alpha = 0). Right-click or press & hold the image above anytime to save directly.'
                        : 'Ready for download, print, or sharing. Right-click or press & hold the image above anytime to save directly.'}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isAdGatingExport}
                      onClick={() =>
                        void deliverExportItem(activeItem, setExportPreview)
                      }
                      className="min-h-[46px] px-3 py-2 rounded-xl bg-[#E86F52] hover:bg-[#D55C3F] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 disabled:opacity-60">
                      <DownloadIcon size={15} />
                      <span>
                        {isAdGatingExport
                          ? 'Watching Ad...'
                          : `Download ${exportPreview.format.toUpperCase()}`}
                      </span>
                      {showExportAdBadge && !isAdGatingExport && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/20 text-[10px]">
                          <Film size={10} /> Ad
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isAdGatingExport}
                      onClick={() =>
                        void handleCopyExportItem(activeItem, setExportPreview)
                      }
                      className="min-h-[46px] px-3 py-2 rounded-xl bg-[#FFFEFA] border-2 border-[#DFD3C3] hover:bg-[#F4EDE1] text-[#2D2724] font-extrabold text-xs flex items-center justify-center gap-1.5 disabled:opacity-60">
                      <span>
                        {copiedPngFeedback
                          ? 'Copied to Clipboard!'
                          : isAdGatingExport
                            ? 'Watching Ad...'
                            : 'Copy Image'}
                      </span>
                      {showExportAdBadge &&
                        !copiedPngFeedback &&
                        !isAdGatingExport && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#E86F52]/15 text-[#C9553A] text-[10px]">
                            <Film size={10} /> Ad
                          </span>
                        )}
                    </button>

                    <button
                      type="button"
                      disabled={isAdGatingExport}
                      onClick={() =>
                        void handlePrintExportItem(
                          activeUrl,
                          activeUnit.title,
                          setExportPreview,
                        )
                      }
                      className="min-h-[46px] px-3 py-2 rounded-xl bg-[#4A6B65] hover:bg-[#3A5650] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 disabled:opacity-60">
                      <span>
                        {isAdGatingExport ? 'Watching Ad...' : 'Print / Save PDF'}
                      </span>
                      {showExportAdBadge && !isAdGatingExport && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/20 text-[10px]">
                          <Film size={10} /> Ad
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveToGallery()}
                      className="min-h-[46px] px-3 py-2 rounded-xl bg-[#D99B38] hover:bg-[#BA8025] text-white font-extrabold text-xs flex items-center justify-center gap-1.5">
                      <SaveGalleryIcon size={15} />
                      <span>Save to My Gallery</span>
                    </button>
                  </div>

                  {typeof navigator !== 'undefined' &&
                    typeof navigator.share === 'function' && (
                      <button
                        type="button"
                        disabled={isAdGatingExport}
                        onClick={() =>
                          void handleShareArtworkItem(
                            activeItem,
                            setExportPreview,
                          )
                        }
                        className="w-full min-h-[42px] px-3 py-1.5 rounded-xl bg-[#2D2724] hover:bg-[#433A36] text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-60">
                        <span>
                          {isAdGatingExport
                            ? 'Watching Ad...'
                            : 'Share / Save to Photos'}
                        </span>
                        {showExportAdBadge && !isAdGatingExport && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/15 text-[10px]">
                            <Film size={10} /> Ad
                          </span>
                        )}
                      </button>
                    )}
                </div>
              </div>
            </MenuOverlay>
          );
        })()}

      {/* ==================== PAUSED OVERLAY ==================== */}
      {(gameState.status === 'PAUSED' ||
        (platformPaused && gameState.status === 'PLAYING')) && (
        <Overlay
          title="PAUSED"
          description="Your canvas is waiting for your next brushstroke."
          actionLabel="RESUME"
          onAction={() => {
            setPlatformPaused(false);
            setGameState((prev) => ({...prev, status: 'PLAYING'}));
          }}
          icon={<Play size={22} />}
          tone="neutral"
        />
      )}

      {/* ==================== LEVEL COMPLETE OVERLAY ==================== */}
      {gameState.status === 'LEVEL_COMPLETE' && submittedEval && (
        <Overlay
          title="ARTWORK COMPLETE!"
          description={`Matching Score: ${submittedEval.matchingScore}% • Total Score: ${gameState.score}`}
          actionLabel="NEXT ARTWORK"
          onAction={() => {
            gameAudio.playConfirmSelect();
            const nextLvl = Math.min(TOTAL_LEVELS, gameState.level + 1);
            void playgamaBridge.showInterstitial().finally(() => {
              startRun(nextLvl, gameState.score);
            });
          }}
          icon={<Sparkles size={22} />}
          tone="victory">
          <div className="mt-5 w-full bg-[#FAF5EC] text-[#2D2724] border-2 border-[#DFD3C3] rounded-2xl p-4 flex flex-col items-center gap-3 shadow-xl">
            <div className="flex items-center gap-3">
              {assets['trophy_crest'] && (
                <img
                  src={STUDIO_ASSETS.trophyCrest}
                  alt="Trophy"
                  style={{height: 52, width: Math.round(52 * trophyRatio)}}
                  className="object-contain"
                />
              )}
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    size={26}
                    className={
                      s <= submittedEval.stars
                        ? 'text-[#E5A93B] fill-[#E5A93B]'
                        : 'text-[#DFD3C3]'
                    }
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 w-full text-center text-xs font-bold">
              <div className="bg-[#FFFEFA] p-2 rounded-xl border border-[#DFD3C3]">
                <div className="text-[#6B5E57]">Coverage</div>
                <div className="text-base font-extrabold">
                  {submittedEval.coveragePct}%
                </div>
              </div>
              <div className="bg-[#FFFEFA] p-2 rounded-xl border border-[#DFD3C3]">
                <div className="text-[#6B5E57]">Color Match</div>
                <div className="text-base font-extrabold text-[#3D9970]">
                  {submittedEval.colorMatchPct}%
                </div>
              </div>
              <div className="bg-[#FFFEFA] p-2 rounded-xl border border-[#DFD3C3]">
                <div className="text-[#6B5E57]">Cleanliness</div>
                <div className="text-base font-extrabold text-[#4A6B65]">
                  {submittedEval.cleanlinessPct}%
                </div>
              </div>
            </div>
            <div className="flex gap-2 w-full">
              <button
                type="button"
                onClick={() => void handleDownloadArtwork(false, 'colored')}
                className="flex-1 min-h-[44px] px-2.5 py-2 rounded-xl bg-[#4A6B65] hover:bg-[#3A5650] text-white font-bold text-xs flex items-center justify-center gap-1">
                <DownloadIcon size={14} /> Export Art
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadArtwork(false, 'lineart')}
                className="flex-1 min-h-[44px] px-2.5 py-2 rounded-xl bg-[#2D2724] hover:bg-[#433A36] text-white font-bold text-xs flex items-center justify-center gap-1">
                <DownloadIcon size={14} /> Ink PNG
              </button>
              <button
                type="button"
                onClick={() => {
                  setOverlayExportPreview(null);
                  setGameState((prev) => ({...prev, status: 'PLAYING'}));
                  playgamaBridge.notifyGameplayStarted();
                }}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F4EDE1] border border-[#DFD3C3] text-[#2D2724] font-bold text-xs">
                Refine
              </button>
            </div>
            {overlayExportPreview &&
              (() => {
                const isL = overlayExportPreview.activeTab === 'lineart';
                const item = isL
                  ? overlayExportPreview.lineArtRendered
                  : overlayExportPreview.coloredRendered;
                return (
                  <div className="w-full bg-[#FFFEFA] border border-[#DFD3C3] rounded-xl p-2.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#3D9970]">
                      <span>
                        {isL ? 'Line-Art Sheet' : 'Colored Artwork'} (
                        {overlayExportPreview.widthPx}×
                        {overlayExportPreview.heightPx}{' '}
                        {overlayExportPreview.format.toUpperCase()})
                      </span>
                      <button
                        type="button"
                        onClick={() => setOverlayExportPreview(null)}
                        className="text-[#6B5E57] hover:text-[#2D2724]">
                        Hide
                      </button>
                    </div>
                    <img
                      src={item.dataUrl}
                      alt={activeUnit.title}
                      style={{
                        WebkitTouchCallout: 'default',
                        WebkitUserSelect: 'auto',
                        userSelect: 'auto',
                      }}
                      className="w-full max-h-44 object-contain rounded-lg border border-[#EAE0CE] select-auto"
                    />
                    <p className="text-[10px] font-semibold text-[#6B5E57] text-center">
                      {overlayExportPreview.deliveryHint ||
                        'Tip: You can also right-click or press & hold the image above to Save directly.'}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={isAdGatingExport}
                        onClick={() =>
                          void deliverExportItem(item, setOverlayExportPreview)
                        }
                        className="min-h-[40px] rounded-lg bg-[#E86F52] text-white text-xs font-extrabold flex items-center justify-center gap-1 disabled:opacity-60">
                        {showExportAdBadge && <Film size={11} />}
                        <span>{isAdGatingExport ? 'Ad...' : 'Download'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isAdGatingExport}
                        onClick={() =>
                          void handleCopyExportItem(
                            item,
                            setOverlayExportPreview,
                          )
                        }
                        className="min-h-[40px] rounded-lg bg-[#4A6B65] text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-60">
                        {showExportAdBadge && !copiedPngFeedback && (
                          <Film size={11} />
                        )}
                        <span>
                          {copiedPngFeedback
                            ? 'Copied!'
                            : isAdGatingExport
                              ? 'Ad...'
                              : 'Copy'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDownloadArtwork(
                            false,
                            overlayExportPreview.activeTab,
                            overlayExportPreview.format === 'png'
                              ? 'jpg'
                              : 'png',
                          )
                        }
                        className="min-h-[40px] rounded-lg bg-[#2D2724] text-white text-xs font-bold">
                        Switch{' '}
                        {overlayExportPreview.format === 'png' ? 'JPG' : 'PNG'}
                      </button>
                    </div>
                  </div>
                );
              })()}
          </div>
        </Overlay>
      )}

      {/* ==================== GAME OVER (INCOMPLETE DRAFT) OVERLAY ==================== */}
      {gameState.status === 'GAME_OVER' && (
        <Overlay
          title="INCOMPLETE DRAFT"
          description={`Match Score: ${submittedEval?.matchingScore ?? liveEval.matchingScore}% (${submittedEval?.coveragePct ?? liveEval.coveragePct}% filled). Reach ${passThreshold}% match & 50% fill!`}
          actionLabel="TRY AGAIN"
          onAction={initGame}
          icon={<RotateCw size={22} />}
          tone="danger">
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              setGameState((prev) => ({...prev, status: 'PLAYING'}));
              playgamaBridge.notifyGameplayStarted();
              handleFindUncolored();
            }}
            className="mt-4 bg-[#FAF5EC] text-[#2D2724] px-6 py-2.5 rounded-full font-bold text-sm hover:bg-[#F4EDE1]">
            Refine Current Draft
          </button>
        </Overlay>
      )}

      {/* ==================== FINAL VICTORY OVERLAY ==================== */}
      {gameState.status === 'VICTORY' && (
        <Overlay
          title="MASTER STUDIO ARTIST!"
          description={`All ${TOTAL_LEVELS} curated canvases mastered! Final Score: ${gameState.score}`}
          actionLabel="PLAY AGAIN"
          onAction={() => {
            gameAudio.playConfirmSelect();
            void playgamaBridge.showInterstitial().finally(() => {
              resetGame();
            });
          }}
          icon={<RotateCw size={22} />}
          tone="victory">
          <div className="mt-5 w-full bg-[#FAF5EC] text-[#2D2724] border-2 border-[#DFD3C3] rounded-2xl p-4 flex flex-col gap-3 shadow-xl">
            <div className="flex items-center gap-4">
              {assets['pip_mascot'] && (
                <img
                  src={STUDIO_ASSETS.pipMascot}
                  alt="Pip Celebrates"
                  style={{height: 64, width: Math.round(64 * pipRatio)}}
                  className="object-contain shrink-0"
                />
              )}
              <div className="text-left text-xs font-semibold">
                <div className="text-sm font-extrabold text-[#3D9970]">
                  Studio Collection Complete!
                </div>
                <p className="text-[#6B5E57] mt-0.5">
                  You completed the final canvas with{' '}
                  {submittedEval?.matchingScore ?? liveEval.matchingScore}%
                  accuracy. Replay anytime, draw on Free Canvas, or import
                  photos!
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                onClick={() => void handleDownloadArtwork(false, 'colored')}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#4A6B65] hover:bg-[#3A5650] text-white font-bold text-xs flex items-center justify-center gap-1.5">
                <DownloadIcon size={14} /> Export Art
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadArtwork(false, 'lineart')}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#2D2724] hover:bg-[#433A36] text-white font-bold text-xs flex items-center justify-center gap-1.5">
                <DownloadIcon size={14} /> Ink PNG
              </button>
            </div>
            {overlayExportPreview &&
              (() => {
                const isL = overlayExportPreview.activeTab === 'lineart';
                const item = isL
                  ? overlayExportPreview.lineArtRendered
                  : overlayExportPreview.coloredRendered;
                return (
                  <div className="w-full bg-[#FFFEFA] border border-[#DFD3C3] rounded-xl p-2.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#3D9970]">
                      <span>
                        {isL ? 'Line-Art Sheet' : 'Colored Artwork'} (
                        {overlayExportPreview.widthPx}×
                        {overlayExportPreview.heightPx}{' '}
                        {overlayExportPreview.format.toUpperCase()})
                      </span>
                      <button
                        type="button"
                        onClick={() => setOverlayExportPreview(null)}
                        className="text-[#6B5E57] hover:text-[#2D2724]">
                        Hide
                      </button>
                    </div>
                    <img
                      src={item.dataUrl}
                      alt={activeUnit.title}
                      style={{
                        WebkitTouchCallout: 'default',
                        WebkitUserSelect: 'auto',
                        userSelect: 'auto',
                      }}
                      className="w-full max-h-44 object-contain rounded-lg border border-[#EAE0CE] select-auto"
                    />
                    <p className="text-[10px] font-semibold text-[#6B5E57] text-center">
                      {overlayExportPreview.deliveryHint ||
                        'Tip: You can also right-click or press & hold the image above to Save directly.'}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={isAdGatingExport}
                        onClick={() =>
                          void deliverExportItem(item, setOverlayExportPreview)
                        }
                        className="min-h-[40px] rounded-lg bg-[#E86F52] text-white text-xs font-extrabold flex items-center justify-center gap-1 disabled:opacity-60">
                        {showExportAdBadge && <Film size={11} />}
                        <span>{isAdGatingExport ? 'Ad...' : 'Download'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isAdGatingExport}
                        onClick={() =>
                          void handleCopyExportItem(
                            item,
                            setOverlayExportPreview,
                          )
                        }
                        className="min-h-[40px] rounded-lg bg-[#4A6B65] text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-60">
                        {showExportAdBadge && !copiedPngFeedback && (
                          <Film size={11} />
                        )}
                        <span>
                          {copiedPngFeedback
                            ? 'Copied!'
                            : isAdGatingExport
                              ? 'Ad...'
                              : 'Copy'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={isAdGatingExport}
                        onClick={() =>
                          void handlePrintExportItem(
                            item.dataUrl,
                            activeUnit.title,
                            setOverlayExportPreview,
                          )
                        }
                        className="min-h-[40px] rounded-lg bg-[#2D2724] text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-60">
                        {showExportAdBadge && <Film size={11} />}
                        <span>{isAdGatingExport ? 'Ad...' : 'Save PDF'}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
          </div>
        </Overlay>
      )}
    </div>
  );
}
