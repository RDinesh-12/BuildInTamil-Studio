import {THEME} from './constants';
import {rgbToHex, type RegionMeta} from './coloringEngine';
import type {ColoringUnit, PaletteSwatch, PaperOrientation} from './templates';

export type PhotoFilterStyle = 'sketch' | 'ink';

export interface ImportedLineArtResult {
  unit: ColoringUnit;
  lineArtCanvas: HTMLCanvasElement;
  referenceCanvas: HTMLCanvasElement;
  regionIdMap: Int32Array;
  inkMask: Uint8Array;
  regions: RegionMeta[];
}

/**
 * Converts any loaded HTMLImageElement into crisp black-and-white line art:
 * - 'sketch': Realistic pencil/charcoal sketch via Difference-of-Gaussians + thinned Sobel 1-2px contours
 * - 'ink': Classic bold graphic Sobel line art
 * Extracts enclosed flood-fillable regions and dominant color swatches.
 */
export function processPhotoToColoringUnit(
  img: HTMLImageElement | HTMLCanvasElement,
  title: string,
  width: number,
  height: number,
  lineSensitivity: number, // 1..100 (higher = more lines detected)
  filterStyle: PhotoFilterStyle = 'sketch',
): ImportedLineArtResult {
  const orientation: PaperOrientation = width >= height ? 'landscape' : 'portrait';
  const refCanvas = document.createElement('canvas');
  refCanvas.width = width;
  refCanvas.height = height;
  const refCtx = refCanvas.getContext('2d', {willReadFrequently: true})!;
  refCtx.fillStyle = THEME.paperBg;
  refCtx.fillRect(0, 0, width, height);

  const srcW = img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const srcH = img instanceof HTMLImageElement ? img.naturalHeight || img.height : img.height;

  // Fit inside 16px studio frame margin
  const pad = 16;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const scale = Math.min(innerW / Math.max(1, srcW), innerH / Math.max(1, srcH));
  const drawW = Math.round(srcW * scale);
  const drawH = Math.round(srcH * scale);
  const offsetX = Math.round((width - drawW) / 2);
  const offsetY = Math.round((height - drawH) / 2);

  refCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const refImgData = refCtx.getImageData(0, 0, width, height);
  const src = refImgData.data;
  const total = width * height;

  // 1. Luminance array with mild 3x3 box blur to suppress camera noise
  const lum = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const p4 = i * 4;
    lum[i] = 0.299 * src[p4] + 0.587 * src[p4 + 1] + 0.114 * src[p4 + 2];
  }

  const smooth = new Float32Array(total);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      smooth[idx] =
        (lum[idx - width - 1] +
          lum[idx - width] +
          lum[idx - width + 1] +
          lum[idx - 1] +
          lum[idx] +
          lum[idx + 1] +
          lum[idx + width - 1] +
          lum[idx + width] +
          lum[idx + width + 1]) /
        9;
    }
  }

  // 2. Edge Detection: Realistic Pencil/Charcoal Sketch (DoG + thinned Sobel) vs Clean Ink
  const edgeThreshold = Math.max(22, 152 - lineSensitivity * 1.25);
  const inkMask = new Uint8Array(total);
  const lineCanvas = document.createElement('canvas');
  lineCanvas.width = width;
  lineCanvas.height = height;
  const lineCtx = lineCanvas.getContext('2d', {willReadFrequently: true})!;
  const lineData = lineCtx.createImageData(width, height);
  const out = lineData.data;

  if (filterStyle === 'sketch') {
    // Wider 5x5 blur for Difference-of-Gaussians fine pencil contour detail
    const wideBlur = new Float32Array(total);
    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        let sum = 0;
        for (let ky = -2; ky <= 2; ky++) {
          const row = (y + ky) * width + x;
          sum +=
            lum[row - 2] +
            lum[row - 1] +
            lum[row] +
            lum[row + 1] +
            lum[row + 2];
        }
        wideBlur[y * width + x] = sum / 25;
      }
    }

    const gradMag = new Float32Array(total);
    const gradGx = new Float32Array(total);
    const gradGy = new Float32Array(total);

    for (let y = pad + 1; y < height - pad - 1; y++) {
      for (let x = pad + 1; x < width - pad - 1; x++) {
        const idx = y * width + x;
        const tl = smooth[idx - width - 1];
        const tc = smooth[idx - width];
        const tr = smooth[idx - width + 1];
        const ml = smooth[idx - 1];
        const mr = smooth[idx + 1];
        const bl = smooth[idx + width - 1];
        const bc = smooth[idx + width];
        const br = smooth[idx + width + 1];

        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        gradGx[idx] = gx;
        gradGy[idx] = gy;
        gradMag[idx] = Math.sqrt(gx * gx + gy * gy);
      }
    }

    const lowThresh = edgeThreshold * 0.62;
    const dogThresh = Math.max(3.5, 16 - lineSensitivity * 0.12);

    for (let y = pad; y < height - pad; y++) {
      for (let x = pad; x < width - pad; x++) {
        const idx = y * width + x;
        const isBorder =
          x <= pad + 1 || x >= width - pad - 2 || y <= pad + 1 || y >= height - pad - 2;

        if (isBorder) {
          inkMask[idx] = 1;
          const p4 = idx * 4;
          out[p4] = 30;
          out[p4 + 1] = 26;
          out[p4 + 2] = 23;
          out[p4 + 3] = 255;
          continue;
        }

        const mag = gradMag[idx];
        const dog = wideBlur[idx] - smooth[idx];
        let isSketchEdge = false;
        let alpha = 0;

        if (mag > lowThresh) {
          // Non-maximum suppression along gradient normal -> crisp 1-2px pencil lines
          const gx = Math.abs(gradGx[idx]);
          const gy = Math.abs(gradGy[idx]);
          let n1 = 0;
          let n2 = 0;
          if (gx > gy * 1.4) {
            n1 = gradMag[idx - 1];
            n2 = gradMag[idx + 1];
          } else if (gy > gx * 1.4) {
            n1 = gradMag[idx - width];
            n2 = gradMag[idx + width];
          } else if (gradGx[idx] * gradGy[idx] > 0) {
            n1 = gradMag[idx - width - 1];
            n2 = gradMag[idx + width + 1];
          } else {
            n1 = gradMag[idx - width + 1];
            n2 = gradMag[idx + width - 1];
          }

          if (mag >= n1 * 0.92 && mag >= n2 * 0.92) {
            isSketchEdge = true;
            const norm = Math.min(1, (mag - lowThresh) / Math.max(20, edgeThreshold * 1.2));
            alpha = Math.round(165 + norm * 90);
          }
        }

        // Add delicate DoG contour details (interior petal/fur/sketch veins)
        if (!isSketchEdge && dog > dogThresh && mag > lowThresh * 0.45) {
          isSketchEdge = true;
          alpha = Math.min(215, Math.round(135 + (dog - dogThresh) * 14));
        }

        if (isSketchEdge) {
          inkMask[idx] = 1;
          const p4 = idx * 4;
          out[p4] = 30;
          out[p4 + 1] = 26;
          out[p4 + 2] = 23;
          out[p4 + 3] = alpha;
        }
      }
    }
  } else {
    // Classic bold Clean Ink Sobel thresholding
    for (let y = pad; y < height - pad; y++) {
      for (let x = pad; x < width - pad; x++) {
        const idx = y * width + x;
        const isBorder =
          x <= pad + 1 || x >= width - pad - 2 || y <= pad + 1 || y >= height - pad - 2;

        if (isBorder) {
          inkMask[idx] = 1;
        } else if (x > pad + 1 && x < width - pad - 2 && y > pad + 1 && y < height - pad - 2) {
          const tl = smooth[idx - width - 1];
          const tc = smooth[idx - width];
          const tr = smooth[idx - width + 1];
          const ml = smooth[idx - 1];
          const mr = smooth[idx + 1];
          const bl = smooth[idx + width - 1];
          const bc = smooth[idx + width];
          const br = smooth[idx + width + 1];

          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const mag = Math.sqrt(gx * gx + gy * gy);

          if (mag > edgeThreshold) {
            inkMask[idx] = 1;
          }
        }

        if (inkMask[idx] === 1) {
          const p4 = idx * 4;
          out[p4] = 30;
          out[p4 + 1] = 26;
          out[p4 + 2] = 23;
          out[p4 + 3] = 255;
        }
      }
    }
  }
  lineCtx.putImageData(lineData, 0, 0);

  // 3. Connected-component labeling inside the sheet frame to partition regions
  const regionIdMap = new Int32Array(total);
  const regions: RegionMeta[] = [];
  const queue = new Int32Array(total);
  let nextRid = 1;

  for (let y = pad + 2; y < height - pad - 2; y++) {
    for (let x = pad + 2; x < width - pad - 2; x++) {
      const start = y * width + x;
      if (inkMask[start] === 1 || regionIdMap[start] !== 0) continue;

      let head = 0;
      let tail = 0;
      queue[tail++] = start;
      regionIdMap[start] = nextRid;

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let sumX = 0;
      let sumY = 0;
      let count = 0;

      while (head < tail) {
        const idx = queue[head++];
        const p4 = idx * 4;
        sumR += src[p4];
        sumG += src[p4 + 1];
        sumB += src[p4 + 2];
        count++;

        const cy = Math.floor(idx / width);
        const cx = idx - cy * width;
        sumX += cx;
        sumY += cy;

        const neighbors = [
          cx > pad + 2 ? idx - 1 : -1,
          cx < width - pad - 3 ? idx + 1 : -1,
          cy > pad + 2 ? idx - width : -1,
          cy < height - pad - 3 ? idx + width : -1,
        ];
        for (let n = 0; n < 4; n++) {
          const nIdx = neighbors[n];
          if (nIdx >= 0 && inkMask[nIdx] === 0 && regionIdMap[nIdx] === 0) {
            regionIdMap[nIdx] = nextRid;
            queue[tail++] = nIdx;
          }
        }
      }

      if (count >= 20) {
        const avgR = Math.round(sumR / count);
        const avgG = Math.round(sumG / count);
        const avgB = Math.round(sumB / count);
        const hex = rgbToHex(avgR, avgG, avgB);
        regions.push({
          id: `custom_reg_${nextRid}`,
          index: nextRid,
          name: `Photo Zone ${regions.length + 1}`,
          targetColor: hex,
          targetRgb: [avgR, avgG, avgB],
          pixelCount: count,
          centroidX: sumX / count,
          centroidY: sumY / count,
        });
        nextRid++;
      } else {
        // Tiny speck -> leave outside region map so Stay-in-Lines never leaks across distant specks
        for (let q = 0; q < tail; q++) {
          regionIdMap[queue[q]] = 0;
        }
      }
    }
  }

  // Extract top 8 distinct dominant color swatches from the photo
  const palette: PaletteSwatch[] = [];
  const sortedBySize = [...regions].sort((a, b) => b.pixelCount - a.pixelCount);
  for (const r of sortedBySize) {
    if (palette.length >= 8) break;
    const tooClose = palette.some((p) => {
      const dr = parseInt(p.hex.slice(1, 3), 16) - r.targetRgb[0];
      const dg = parseInt(p.hex.slice(3, 5), 16) - r.targetRgb[1];
      const db = parseInt(p.hex.slice(5, 7), 16) - r.targetRgb[2];
      return dr * dr + dg * dg + db * db < 1800;
    });
    if (!tooClose) {
      palette.push({hex: r.targetColor, name: `Zone Tone ${palette.length + 1}`});
    }
  }
  if (palette.length === 0) {
    palette.push(
      {hex: '#E86F52', name: 'Warm Coral'},
      {hex: '#4A6B65', name: 'Studio Sage'},
      {hex: '#E6B34B', name: 'Sunbeam Gold'},
      {hex: '#4EA8DE', name: 'Sky Blue'},
    );
  }

  const unit: ColoringUnit = {
    id: `custom_${Date.now()}`,
    level: 10,
    title: title || 'Custom Photo Sheet',
    category: 'Custom',
    difficulty: 'Detailed',
    description:
      filterStyle === 'sketch'
        ? 'Converted from your photo using the Realistic Sketch line-art filter.'
        : 'Converted from your photo using the Clean Ink edge filter.',
    palette,
    regions: [],
    orientation,
    isCustom: true,
    customLineArtDataUrl: lineCanvas.toDataURL(),
    customReferenceDataUrl: refCanvas.toDataURL(),
  };

  return {
    unit,
    lineArtCanvas: lineCanvas,
    referenceCanvas: refCanvas,
    regionIdMap,
    inkMask,
    regions,
  };
}

/**
 * Generates a vibrant sample still-life painting canvas so users can test
 * Photo-to-Line-Art import in one click even without uploading a local file.
 */
export function createSampleStudioStillLife(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;

  // Warm sunlit backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#9BD1E5');
  bg.addColorStop(0.62, '#F7E3AF');
  bg.addColorStop(0.62, '#C89F74');
  bg.addColorStop(1, '#A67C52');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Ceramic Vase
  ctx.fillStyle = '#3C8DAD';
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.62, 72, 92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2B6E8A';
  ctx.fillRect(width * 0.5 - 32, height * 0.42, 64, 48);

  // Sunflowers & Poppies
  const blooms = [
    {x: width * 0.42, y: height * 0.28, r: 44, col: '#F4B942'},
    {x: width * 0.58, y: height * 0.26, r: 40, col: '#E86F52'},
    {x: width * 0.5, y: height * 0.2, r: 46, col: '#F6D55C'},
  ];
  blooms.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5C3A21';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  });

  // Oranges on table
  ctx.fillStyle = '#F28F3B';
  ctx.beginPath();
  ctx.arc(width * 0.28, height * 0.75, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6A994E';
  ctx.beginPath();
  ctx.ellipse(width * 0.72, height * 0.76, 42, 30, -0.2, 0, Math.PI * 2);
  ctx.fill();

  return c;
}
