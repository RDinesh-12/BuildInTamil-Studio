import React, {useCallback, useEffect, useRef, useState} from 'react';
import {hexToRgb, isValidHex, rgbToHex} from './coloringEngine';
import {gameAudio} from './utils/helper';

interface ColorWheelProps {
  color: string;
  onChange: (hex: string) => void;
  size?: number;
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const s = max === 0 ? 0 : d / max;
  return [h * 360, s, max];
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

export const ColorWheel: React.FC<ColorWheelProps> = ({
  color,
  onChange,
  size = 152,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragModeRef = useRef<'ring' | 'box' | null>(null);

  const [hsv, setHsv] = useState<[number, number, number]>(() => {
    const [r, g, b] = hexToRgb(color);
    return rgbToHsv(r, g, b);
  });
  const [hexDraft, setHexDraft] = useState(color.toUpperCase());

  // Sync external color updates (e.g. swatch click / eyedropper)
  useEffect(() => {
    const upper = color.toUpperCase();
    setHexDraft(upper);
    const [r, g, b] = hexToRgb(upper);
    const [nh, ns, nv] = rgbToHsv(r, g, b);
    setHsv((prev) => {
      // Preserve hue when picking pure white/black/gray
      const keepH = ns < 0.02 || nv < 0.02 ? prev[0] : nh;
      return [keepH, ns, nv];
    });
  }, [color]);

  const outerR = size * 0.47;
  const innerR = size * 0.35;
  const center = size / 2;
  const boxHalf = Math.floor(innerR * 0.66);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const target = Math.floor(size * dpr);
    if (canvas.width !== target || canvas.height !== target) {
      canvas.width = target;
      canvas.height = target;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // 1. Hue Ring
    const ringThickness = Math.max(4, outerR - innerR);
    const midR = (outerR + innerR) / 2;
    for (let deg = 0; deg < 360; deg += 2) {
      const a0 = ((deg - 1) * Math.PI) / 180;
      const a1 = ((deg + 2) * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(center, center, Math.max(1, midR), a0, a1);
      ctx.strokeStyle = `hsl(${deg}, 92%, 56%)`;
      ctx.lineWidth = ringThickness;
      ctx.stroke();
    }

    // Ring borders
    ctx.strokeStyle = 'rgba(45, 39, 36, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(center, center, Math.max(0, outerR), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(center, center, Math.max(0, innerR), 0, Math.PI * 2);
    ctx.stroke();

    // 2. Inner Saturation/Value Square
    const bx = center - boxHalf;
    const by = center - boxHalf;
    const bw = boxHalf * 2;
    const [hr, hg, hb] = hsvToRgb(hsv[0], 1, 1);

    ctx.fillStyle = `rgb(${hr},${hg},${hb})`;
    ctx.fillRect(bx, by, bw, bw);

    const whiteGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
    whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(bx, by, bw, bw);

    const blackGrad = ctx.createLinearGradient(bx, by, bx, by + bw);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(bx, by, bw, bw);

    ctx.strokeStyle = 'rgba(45, 39, 36, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bw);

    // 3. Hue Selector Knob
    const hRad = (hsv[0] * Math.PI) / 180;
    const kx = center + Math.cos(hRad) * midR;
    const ky = center + Math.sin(hRad) * midR;
    ctx.beginPath();
    ctx.arc(kx, ky, Math.max(2, ringThickness * 0.45), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFEFA';
    ctx.fill();
    ctx.strokeStyle = '#2D2724';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 4. SV Selector Knob
    const sx = bx + hsv[1] * bw;
    const sy = by + (1 - hsv[2]) * bw;
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = hsv[2] > 0.55 ? '#2D2724' : '#FFFEFA';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }, [size, outerR, innerR, center, boxHalf, hsv, color]);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  const updateFromPointer = (clientX: number, clientY: number, isStart: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * size;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * size;
    const dx = x - center;
    const dy = y - center;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (isStart) {
      if (dist >= innerR - 4) {
        dragModeRef.current = 'ring';
      } else {
        dragModeRef.current = 'box';
      }
    }

    if (dragModeRef.current === 'ring') {
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      const nextHsv: [number, number, number] = [deg, hsv[1], hsv[2]];
      setHsv(nextHsv);
      const [r, g, b] = hsvToRgb(nextHsv[0], nextHsv[1], nextHsv[2]);
      onChange(rgbToHex(r, g, b));
    } else if (dragModeRef.current === 'box') {
      const bx = center - boxHalf;
      const by = center - boxHalf;
      const bw = boxHalf * 2;
      const s = Math.max(0, Math.min(1, (x - bx) / bw));
      const v = Math.max(0, Math.min(1, 1 - (y - by) / bw));
      const nextHsv: [number, number, number] = [hsv[0], s, v];
      setHsv(nextHsv);
      const [r, g, b] = hsvToRgb(nextHsv[0], nextHsv[1], nextHsv[2]);
      onChange(rgbToHex(r, g, b));
    }
  };

  const commitHex = () => {
    const formatted = hexDraft.startsWith('#') ? hexDraft.trim() : `#${hexDraft.trim()}`;
    if (isValidHex(formatted)) {
      gameAudio.playCrispClick();
      onChange(formatted.toUpperCase());
    } else {
      gameAudio.playErrorBuzz();
      setHexDraft(color.toUpperCase());
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas
        ref={canvasRef}
        style={{width: size, height: size}}
        className="touch-none select-none cursor-crosshair rounded-full"
        onPointerDown={(e) => {
          if (e.currentTarget.isConnected) {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore synthetic pointer capture error
            }
          }
          updateFromPointer(e.clientX, e.clientY, true);
        }}
        onPointerMove={(e) => {
          if (dragModeRef.current) {
            updateFromPointer(e.clientX, e.clientY, false);
          }
        }}
        onPointerUp={(e) => {
          if (dragModeRef.current) {
            gameAudio.playCrispClick();
          }
          dragModeRef.current = null;
          if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // Ignore release error
            }
          }
        }}
        onPointerCancel={() => {
          dragModeRef.current = null;
        }}
      />

      {/* Active Swatch + Validated Hex Input */}
      <div className="flex items-center gap-1.5 w-full">
        <div
          className="w-10 h-10 rounded-lg border-2 border-[#2D2724]/30 shrink-0 shadow-inner"
          style={{backgroundColor: color}}
          title={`Active Color: ${color}`}
        />
        <input
          type="text"
          value={hexDraft}
          maxLength={7}
          aria-label="Hex color code"
          onChange={(e) => setHexDraft(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitHex();
            }
          }}
          onBlur={commitHex}
          className="flex-1 min-w-0 min-h-[42px] px-2.5 py-1.5 text-xs font-mono font-bold rounded-lg bg-[#FFFEFA] text-[#2D2724] border border-[#DFD3C3] focus:outline-none focus:border-[#E86F52]"
        />
        <button
          type="button"
          onClick={commitHex}
          title="Apply Hex"
          className="min-w-[42px] min-h-[42px] px-2.5 py-1.5 rounded-lg bg-[#4A6B65] text-[#FFFEFA] hover:bg-[#3A5650] text-xs font-bold flex items-center justify-center shrink-0">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
