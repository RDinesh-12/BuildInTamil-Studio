import {
  COMIC_INK,
  drawDecorativeMotifBorder,
  drawPaperGuide,
  drawUnitVectorArtwork,
  type CompiledUnitData,
  type InkRenderStyle,
} from './coloringEngine';
import {THEME} from './constants';
import {
  type ColoringUnit,
  type PaperGuideMode,
  type SketchMotif,
} from './templates';

export type ExportFormat = 'png' | 'jpg';
export type ExportContentMode = 'colored' | 'line-art';

export interface ArtworkExportOptions {
  unit: ColoringUnit;
  paintCanvas: HTMLCanvasElement;
  compiled: CompiledUnitData | null;
  paperWidth: number;
  paperHeight: number;
  paperGuide: PaperGuideMode;
  motif: SketchMotif;
  inkStyle: InkRenderStyle;
  format: ExportFormat;
  contentMode: ExportContentMode;
  scaleFactor?: number;
  includeSignature?: boolean;
}

export interface RenderedArtworkExport {
  blob: Blob;
  dataUrl: string;
  previewUrl: string;
  filename: string;
  mimeType: string;
  width: number;
  height: number;
  format: ExportFormat;
  contentMode: ExportContentMode;
}

export type DownloadOutcome =
  | 'saved-picker'
  | 'downloaded'
  | 'iframe-attempted'
  | 'failed';

export function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function sanitizeFilenameSlug(title: string): string {
  const clean = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || 'artwork';
}

export function buildExportFilename(
  unit: Pick<ColoringUnit, 'title'>,
  contentMode: ExportContentMode,
  format: ExportFormat,
): string {
  const slug = sanitizeFilenameSlug(unit.title);
  const suffix = contentMode === 'line-art' ? 'line_art' : 'colored';
  return `hue_studio_${slug}_${suffix}.${format}`;
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
            return;
          }
          try {
            const dataUrl = canvas.toDataURL(mimeType, quality);
            resolve(dataUrlToBlob(dataUrl));
          } catch (err) {
            reject(err);
          }
        },
        mimeType,
        quality,
      );
    } catch (err) {
      try {
        const dataUrl = canvas.toDataURL(mimeType, quality);
        resolve(dataUrlToBlob(dataUrl));
      } catch (innerErr) {
        reject(innerErr ?? err);
      }
    }
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    return new Blob([], {type: 'image/png'});
  }
  const header = dataUrl.slice(0, commaIdx);
  const base64 = dataUrl.slice(commaIdx + 1);
  const mimeMatch = /data:([^;]+);base64/i.exec(header);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], {type: mimeType});
}

function drawPaperSubtleWarmth(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.fillStyle = THEME.paperBg;
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    width * 0.12,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
  grad.addColorStop(1, 'rgba(222, 206, 178, 0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawStudioSignature(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  unitTitle: string,
): void {
  const scale = width / 640;
  ctx.save();
  ctx.font = `700 ${Math.round(9 * scale)}px "Nunito", sans-serif`;
  const label = `Hue Studio • ${unitTitle}`;
  const metrics = ctx.measureText(label);
  const padX = 8 * scale;
  const boxW = metrics.width + padX * 2;
  const boxH = 18 * scale;
  const x = width - boxW - 14 * scale;
  const y = height - boxH - 12 * scale;
  ctx.fillStyle = 'rgba(253, 251, 245, 0.84)';
  ctx.strokeStyle = 'rgba(35, 29, 26, 0.16)';
  ctx.lineWidth = Math.max(1, scale);
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 9 * scale);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(42, 34, 29, 0.75)';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + padX, y + boxH * 0.5 + 0.5 * scale);
  ctx.restore();
}

export async function renderArtworkExport(
  opts: ArtworkExportOptions,
): Promise<RenderedArtworkExport> {
  const {
    unit,
    paintCanvas,
    compiled,
    paperWidth,
    paperHeight,
    paperGuide,
    motif,
    inkStyle,
    format,
    contentMode,
    scaleFactor = 2,
    includeSignature = false,
  } = opts;

  const outW = Math.round(paperWidth * scaleFactor);
  const outH = Math.round(paperHeight * scaleFactor);

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = outW;
  exportCanvas.height = outH;
  const ctx = exportCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D export canvas');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (contentMode === 'colored') {
    drawPaperSubtleWarmth(ctx, outW, outH);

    if (paperGuide !== 'white') {
      drawPaperGuide(
        ctx,
        0,
        0,
        outW,
        outH,
        paperWidth,
        paperHeight,
        paperGuide,
        'off',
      );
    }

    ctx.drawImage(paintCanvas, 0, 0, outW, outH);

    if (!unit.isFreeCanvas) {
      if (unit.isCustom && compiled?.lineArtCanvas) {
        if (compiled.detailArtCanvas) {
          ctx.drawImage(compiled.detailArtCanvas, 0, 0, outW, outH);
        }
        ctx.drawImage(compiled.lineArtCanvas, 0, 0, outW, outH);
      } else {
        drawUnitVectorArtwork(
          ctx,
          unit,
          outW,
          outH,
          'line-only',
          paperWidth,
          paperHeight,
          motif,
          inkStyle,
          true,
        );
      }
    }

    drawDecorativeMotifBorder(ctx, outW, outH, motif, COMIC_INK, inkStyle);

    if (includeSignature) {
      drawStudioSignature(ctx, outW, outH, unit.title);
    }
  } else {
    // Line-art export: JPEG gets opaque crisp paper white, PNG stays transparent
    if (format === 'jpg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
    }

    if (!unit.isFreeCanvas) {
      if (unit.isCustom && compiled?.lineArtCanvas) {
        if (compiled.detailArtCanvas) {
          ctx.drawImage(compiled.detailArtCanvas, 0, 0, outW, outH);
        }
        ctx.drawImage(compiled.lineArtCanvas, 0, 0, outW, outH);
      } else {
        drawUnitVectorArtwork(
          ctx,
          unit,
          outW,
          outH,
          'line-only',
          paperWidth,
          paperHeight,
          motif,
          inkStyle,
          true,
        );
      }
    }

    drawDecorativeMotifBorder(ctx, outW, outH, motif, COMIC_INK, inkStyle);
  }

  const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpg' ? 0.94 : undefined;
  const blob = await canvasToBlobAsync(exportCanvas, mimeType, quality);
  const dataUrl = exportCanvas.toDataURL(mimeType, quality);

  // For transparent line-art PNGs shown over white cards, dataUrl is safe & self-contained;
  // keeping previewUrl on dataUrl prevents premature blob URL revocation glitches in iframes.
  return {
    blob,
    dataUrl,
    previewUrl: dataUrl,
    filename: buildExportFilename(unit, contentMode, format),
    mimeType,
    width: outW,
    height: outH,
    format,
    contentMode,
  };
}

export function renderCompactGalleryThumb(
  unit: ColoringUnit,
  paintCanvas: HTMLCanvasElement,
  compiled: CompiledUnitData | null,
  paperWidth: number,
  paperHeight: number,
  paperGuide: PaperGuideMode,
  motif: SketchMotif,
  inkStyle: InkRenderStyle,
): string {
  try {
    const thumbW = 480;
    const thumbH = Math.max(240, Math.round((thumbW * paperHeight) / paperWidth));
    const canvas = document.createElement('canvas');
    canvas.width = thumbW;
    canvas.height = thumbH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawPaperSubtleWarmth(ctx, thumbW, thumbH);

    if (paperGuide !== 'white') {
      drawPaperGuide(
        ctx,
        0,
        0,
        thumbW,
        thumbH,
        paperWidth,
        paperHeight,
        paperGuide,
        'off',
      );
    }

    ctx.drawImage(paintCanvas, 0, 0, thumbW, thumbH);

    if (!unit.isFreeCanvas) {
      if (unit.isCustom && compiled?.lineArtCanvas) {
        if (compiled.detailArtCanvas) {
          ctx.drawImage(compiled.detailArtCanvas, 0, 0, thumbW, thumbH);
        }
        ctx.drawImage(compiled.lineArtCanvas, 0, 0, thumbW, thumbH);
      } else {
        drawUnitVectorArtwork(
          ctx,
          unit,
          thumbW,
          thumbH,
          'line-only',
          paperWidth,
          paperHeight,
          motif,
          inkStyle,
          true,
        );
      }
    }

    drawDecorativeMotifBorder(ctx, thumbW, thumbH, motif, COMIC_INK, inkStyle);
    return canvas.toDataURL('image/jpeg', 0.84);
  } catch {
    return '';
  }
}

export async function deliverArtworkDownload(
  rendered: RenderedArtworkExport,
): Promise<{outcome: DownloadOutcome; message?: string}> {
  const embedded = isEmbeddedIframe();

  // 1. Top-level File System Access API save dialog when supported outside iframes
  const win = window as unknown as {
    showSaveFilePicker?: (opts: unknown) => Promise<{
      createWritable: () => Promise<{
        write: (data: Blob) => Promise<void>;
        close: () => Promise<void>;
      }>;
    }>;
  };

  if (!embedded && typeof win.showSaveFilePicker === 'function') {
    try {
      const ext = `.${rendered.format}`;
      const handle = await win.showSaveFilePicker({
        suggestedName: rendered.filename,
        types: [
          {
            description:
              rendered.format === 'jpg' ? 'JPEG Image' : 'PNG Image',
            accept: {[rendered.mimeType]: [ext]},
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(rendered.blob);
      await writable.close();
      return {outcome: 'saved-picker'};
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'AbortError') {
        return {outcome: 'failed', message: 'Save dialog cancelled'};
      }
      // Fall through to anchor download if SecurityError / NotAllowedError
    }
  }

  // 2. Anchor download with generous 60s URL lifetime
  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(rendered.blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = rendered.filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      try {
        link.remove();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      } catch {
        // Ignore cleanup errors
      }
    }, 60_000);

    return {
      outcome: embedded ? 'iframe-attempted' : 'downloaded',
    };
  } catch {
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // Ignore
      }
    }
  }

  // 3. Data URL anchor fallback
  try {
    const link = document.createElement('a');
    link.href = rendered.dataUrl;
    link.download = rendered.filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => link.remove(), 1000);
    return {
      outcome: embedded ? 'iframe-attempted' : 'downloaded',
    };
  } catch (err) {
    return {
      outcome: 'failed',
      message: err instanceof Error ? err.message : 'Download unavailable',
    };
  }
}

export async function copyArtworkToClipboard(
  rendered: RenderedArtworkExport,
): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }

  try {
    let pngBlob = rendered.blob;
    if (rendered.mimeType !== 'image/png') {
      const img = await loadImageElement(rendered.dataUrl);
      const canvas = document.createElement('canvas');
      canvas.width = rendered.width;
      canvas.height = rendered.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;
      ctx.drawImage(img, 0, 0);
      pngBlob = await canvasToBlobAsync(canvas, 'image/png');
    }
    await navigator.clipboard.write([new ClipboardItem({'image/png': pngBlob})]);
    return true;
  } catch {
    return false;
  }
}

export async function shareArtworkNative(
  rendered: RenderedArtworkExport,
  title: string,
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  try {
    const file = new File([rendered.blob], rendered.filename, {
      type: rendered.mimeType,
    });
    const navWithCanShare = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
    };
    if (
      typeof navWithCanShare.canShare === 'function' &&
      navWithCanShare.canShare({files: [file]})
    ) {
      await navigator.share({
        title: `Hue Studio — ${title}`,
        text: `Look what I painted in Hue Studio: ${title}!`,
        files: [file],
      });
      return 'shared';
    }
    return 'unsupported';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export function printArtworkSheet(
  dataUrl: string,
  title: string,
): boolean {
  try {
    const existing = document.getElementById('hue-studio-print-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'hue-studio-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const safeTitle = title.replace(/[<>&"]/g, '');
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return false;
    }

    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Hue Studio - ${safeTitle}</title>
<style>
  @page { margin: 12mm; size: auto; }
  html, body { margin: 0; padding: 0; background: #ffffff; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
  img { max-width: 100%; max-height: 94vh; object-fit: contain; display: block; }
</style>
</head>
<body>
  <img id="art" src="${dataUrl}" alt="${safeTitle}" />
</body>
</html>`);
    doc.close();

    const triggerPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => iframe.remove(), 60_000);
      }
    };

    const img = doc.getElementById('art') as HTMLImageElement | null;
    if (img && !img.complete) {
      img.onload = triggerPrint;
      img.onerror = () => iframe.remove();
    } else {
      window.setTimeout(triggerPrint, 60);
    }
    return true;
  } catch {
    return false;
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
