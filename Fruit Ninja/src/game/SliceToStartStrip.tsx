import React, {useEffect, useRef} from 'react';
import {FRUIT_SPECS, THEME, type FruitKind} from '../constants';
import {drawAsset, gameAudio, prepareCanvas} from '../utils/helper';

interface SliceToStartStripProps {
  fruitImg: HTMLImageElement | null | undefined;
  fruitKind: FruitKind;
  isMobile: boolean;
  label: string;
  onSliced: () => void;
}

export function SliceToStartStrip({
  fruitImg,
  fruitKind,
  isMobile,
  label,
  onSliced,
}: SliceToStartStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);
  const lastPtRef = useRef<{x: number; y: number} | null>(null);
  const trailRef = useRef<Array<{x: number; y: number; age: number}>>([]);
  const triggeredRef = useRef(false);
  const onSlicedRef = useRef(onSliced);
  onSlicedRef.current = onSliced;

  useEffect(() => {
    triggeredRef.current = false;
    let raf = 0;
    let lastT = 0;

    const render = (t: number) => {
      if (lastT === 0) lastT = t;
      const dt = Math.min((t - lastT) / 1000, 0.05);
      lastT = t;

      const canvas = canvasRef.current;
      if (canvas) {
        const w = canvas.clientWidth || 320;
        const h = canvas.clientHeight || 68;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          prepareCanvas(ctx, w, h, Math.min(window.devicePixelRatio || 1, 2));
          ctx.clearRect(0, 0, w, h);

          const cx = w * 0.18;
          const cy = h * 0.5 + Math.sin(t * 0.004) * 3;
          const spec = FRUIT_SPECS[fruitKind];

          // Dashed slice guide ring with gentle pulse
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.006);
          ctx.save();
          ctx.strokeStyle = `rgba(232, 111, 104, ${(0.3 + pulse * 0.45).toFixed(2)})`;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, 24 + pulse * 2.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Rotating fruit
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.0016);
          drawAsset(ctx, fruitImg, -22, -22, 44, 44, (fctx) => {
            fctx.fillStyle = spec.fleshColor;
            fctx.beginPath();
            fctx.arc(0, 0, 17, 0, Math.PI * 2);
            fctx.fill();
          });
          ctx.restore();

          // Subtle animated ghost swipe cue across fruit
          const cycle = (t * 0.0012) % 1.4;
          if (cycle < 0.75) {
            const p = cycle / 0.75;
            const alpha = Math.sin(p * Math.PI) * 0.75;
            const sx = cx - 22 + p * 44;
            const sy = cy + 16 - p * 32;
            ctx.save();
            ctx.strokeStyle = `rgba(118, 199, 192, ${alpha.toFixed(2)})`;
            ctx.lineWidth = 3.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - 22, cy + 16);
            ctx.lineTo(sx, sy);
            ctx.stroke();
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Prompt arrow & label
          ctx.fillStyle = '#4B644E';
          ctx.font = `800 ${isMobile ? 14 : 13}px ${THEME.bodyFont}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            isMobile
              ? `Swipe or tap peach to ${label}`
              : `Drag or click peach to ${label}`,
            cx + 34,
            h * 0.5,
          );

          // Blade trail
          for (let i = trailRef.current.length - 1; i >= 0; i--) {
            trailRef.current[i].age += dt;
            if (trailRef.current[i].age > 0.16) {
              trailRef.current.splice(i, 1);
            }
          }
          if (trailRef.current.length >= 2) {
            ctx.lineCap = 'round';
            for (let i = 1; i < trailRef.current.length; i++) {
              const p0 = trailRef.current[i - 1];
              const p1 = trailRef.current[i];
              const a = Math.max(0, 1 - p1.age / 0.16);
              ctx.strokeStyle = `rgba(118, 199, 192, ${a.toFixed(2)})`;
              ctx.lineWidth = 5 * a;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [fruitImg, fruitKind, isMobile, label]);

  const toLocal = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    return {x: clientX - r.left, y: clientY - r.top, w: r.width, h: r.height};
  };

  const checkHit = (ax: number, ay: number, bx: number, by: number, w: number, h: number) => {
    if (triggeredRef.current) return;
    const cx = w * 0.18;
    const cy = h * 0.5;
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 4) return;
    const t = Math.max(0, Math.min(1, ((cx - ax) * abx + (cy - ay) * aby) / lenSq));
    const dist = Math.hypot(cx - (ax + abx * t), cy - (ay + aby * t));
    if (dist <= 26) {
      triggeredRef.current = true;
      gameAudio.resume();
      gameAudio.playFruitSlice(FRUIT_SPECS[fruitKind].pitchScale, false, true);
      onSlicedRef.current();
    }
  };

  return (
    <div className="w-full mb-2.5 rounded-2xl bg-[#F3E9D2] border-2 border-dashed border-[#C9A87C] overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          const pt = toLocal(e.clientX, e.clientY);
          if (!pt) return;
          draggingRef.current = true;
          lastPtRef.current = {x: pt.x, y: pt.y};
          trailRef.current = [{x: pt.x, y: pt.y, age: 0}];
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          const pt = toLocal(e.clientX, e.clientY);
          if (!pt) return;
          trailRef.current.push({x: pt.x, y: pt.y, age: 0});
          if (lastPtRef.current) {
            checkHit(lastPtRef.current.x, lastPtRef.current.y, pt.x, pt.y, pt.w, pt.h);
          }
          lastPtRef.current = {x: pt.x, y: pt.y};
        }}
        onPointerUp={(e) => {
          const pt = toLocal(e.clientX, e.clientY);
          if (pt && !triggeredRef.current) {
            const cx = pt.w * 0.18;
            const cy = pt.h * 0.5;
            if (Math.hypot(pt.x - cx, pt.y - cy) <= 32) {
              triggeredRef.current = true;
              gameAudio.resume();
              gameAudio.playFruitSlice(FRUIT_SPECS[fruitKind].pitchScale, false, true);
              onSlicedRef.current();
            }
          }
          draggingRef.current = false;
          lastPtRef.current = null;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
          lastPtRef.current = null;
        }}
        onPointerLeave={() => {
          draggingRef.current = false;
          lastPtRef.current = null;
        }}
        className="w-full h-[64px] block touch-none cursor-crosshair pointer-events-auto"
      />
    </div>
  );
}
