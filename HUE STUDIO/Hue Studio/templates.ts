import {ANIMAL_UNITS} from './templates/animals';
import {ENVIRONMENT_UNITS} from './templates/environments';
import {SCENE_UNITS} from './templates/scenes';

export type UnitCategory =
  | 'Animals'
  | 'Scenes'
  | 'Environments'
  | 'Free Canvas'
  | 'Custom';
export type SketchMotif = 'clean' | 'botanical' | 'celestial' | 'swirls';
export type PaperOrientation = 'landscape' | 'portrait' | 'square';
export type PaperGuideMode = 'white' | 'grid' | 'dots';
export type FreeCanvasPreset = 'landscape' | 'portrait' | 'square';

export interface PaletteSwatch {
  hex: string;
  name: string;
}

export interface InkAccent {
  path: string;
  mode: 'stroke' | 'fill' | 'white';
  width?: number;
}

export interface TemplateRegion {
  id: string;
  name: string;
  targetColor: string;
  path: string;
  strokeWidth?: number;
  /** Interior structural lines owned by this region (added to inkMask so they act as fill barriers). */
  accents?: InkAccent[];
  /** Delicate hand-drawn hatching, fur tufts, bark/wood grain, leaf veins, and ripples (non-blocking: does NOT fragment Flood Fill). */
  sketchDetails?: InkAccent[];
}

export interface ColoringUnit {
  id: string;
  level: number;
  title: string;
  category: UnitCategory;
  difficulty: 'Cozy' | 'Detailed' | 'Master';
  description: string;
  palette: PaletteSwatch[];
  regions: TemplateRegion[];
  inkAccents?: InkAccent[];
  /** Non-blocking foreground sketch flourishes (hatching, sparkles, texture wisps) rendered over paint. */
  sketchDetails?: InkAccent[];
  orientation?: PaperOrientation;
  isCustom?: boolean;
  isFreeCanvas?: boolean;
  freeCanvasPreset?: FreeCanvasPreset;
  paperGuide?: PaperGuideMode;
  // Populated for custom imported photos or saved Free Canvas artworks
  customLineArtDataUrl?: string;
  customReferenceDataUrl?: string;
  customPaintDataUrl?: string;
}

export interface FreeCanvasPresetOption {
  id: FreeCanvasPreset;
  title: string;
  subtitle: string;
  width: number;
  height: number;
  aspectLabel: string;
}

export const FREE_CANVAS_PRESETS: FreeCanvasPresetOption[] = [
  {
    id: 'landscape',
    title: 'Landscape Blank Sheet',
    subtitle: 'Classic wide sketchbook sheet for scenes & panoramas',
    width: 640,
    height: 480,
    aspectLabel: '4:3',
  },
  {
    id: 'portrait',
    title: 'Portrait Blank Sheet',
    subtitle: 'Tall sketchbook page for characters & posters',
    width: 480,
    height: 640,
    aspectLabel: '3:4',
  },
  {
    id: 'square',
    title: 'Square Sketch Pad',
    subtitle: 'Balanced 1:1 pad ideal for mandalas & stickers',
    width: 560,
    height: 560,
    aspectLabel: '1:1',
  },
];

export const FREE_CANVAS_DEFAULT_PALETTE: PaletteSwatch[] = [
  {hex: '#E86F52', name: 'Coral Red'},
  {hex: '#F4A236', name: 'Tangerine'},
  {hex: '#F6CE5B', name: 'Sunny Gold'},
  {hex: '#4CA68A', name: 'Mint Teal'},
  {hex: '#4EA8DE', name: 'Sky Blue'},
  {hex: '#9B6EE3', name: 'Orchid Violet'},
  {hex: '#E88D9E', name: 'Blossom Pink'},
  {hex: '#8C5E3C', name: 'Warm Cocoa'},
];

export function createFreeCanvasUnit(
  preset: FreeCanvasPreset,
  guide: PaperGuideMode = 'white',
  customTitle?: string,
): ColoringUnit {
  const opt =
    FREE_CANVAS_PRESETS.find((p) => p.id === preset) ?? FREE_CANVAS_PRESETS[0];
  return {
    id: `free_${preset}_${Date.now()}`,
    level: 1,
    title: customTitle || `Free ${opt.aspectLabel} Canvas`,
    category: 'Free Canvas',
    difficulty: 'Cozy',
    description:
      'Your open studio sketchbook sheet. Draw outlines with the Ink Pen, mirror with Symmetry, and flood-fill or paint freely!',
    palette: FREE_CANVAS_DEFAULT_PALETTE,
    regions: [],
    orientation: preset,
    isFreeCanvas: true,
    freeCanvasPreset: preset,
    paperGuide: guide,
  };
}

// ============================================================================
// CURATED HAND-DRAWN STORYBOOK COLORING CATALOG (20 UNITS: 7 ANIMALS, 7 SCENES, 6 ENVIRONMENTS)
// Rendered in strict Painter's Order with white knockout + organic dip-pen/pencil ink
// and non-blocking sketch hatching details.
// ============================================================================
export const CURATED_UNITS: ColoringUnit[] = [
  ...ANIMAL_UNITS,
  ...SCENE_UNITS,
  ...ENVIRONMENT_UNITS,
];
