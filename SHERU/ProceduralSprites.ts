import {EnemyKind, HazardDef, LevelDef, PlatformDef} from './levels';
import {getCachedLinearGradient} from './utils/RenderCache';

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  width: number,
  alpha = 0.42,
) {
  ctx.fillStyle = `rgba(3, 2, 10, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(
    cx,
    groundY,
    Math.max(4, width * 0.5),
    Math.max(2, width * 0.13),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

export function drawArenaBarrier(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  canvasHeight: number,
  accentHex: string,
  time: number,
  side: 'left' | 'right',
) {
  ctx.save();
  const pulse = 0.45 + Math.sin(time * 7) * 0.25;
  const gradWidth = 28;
  const gradX = side === 'left' ? screenX : screenX - gradWidth;
  ctx.translate(gradX, 0);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = getCachedLinearGradient(
    ctx,
    `barrier_${side}_${gradWidth}`,
    side === 'left' ? 0 : gradWidth,
    0,
    side === 'left' ? gradWidth : 0,
    0,
    [
      [0, 'rgba(239, 68, 68, 0.45)'],
      [1, 'rgba(239, 68, 68, 0)'],
    ],
  );
  ctx.fillRect(0, 0, gradWidth, canvasHeight);
  ctx.globalAlpha = 1;
  ctx.translate(-gradX, 0);

  ctx.strokeStyle = Math.floor(time * 12) % 2 === 0 ? '#ef4444' : accentHex;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -time * 55;
  ctx.beginPath();
  ctx.moveTo(screenX, 52);
  ctx.lineTo(screenX, canvasHeight - 24);
  ctx.stroke();

  // Hazard emitter pylon markers top & bottom
  ctx.setLineDash([]);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(screenX - 6, 46, 12, 12);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(screenX - 6, 46, 12, 12);
  ctx.restore();
}

export function drawRiotEnforcerShieldVfx(
  ctx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  ew: number,
  eh: number,
  facingRight: boolean,
  shieldIntact: boolean,
  telegraph: boolean,
  time: number,
) {
  if (!shieldIntact) return;
  const frontX = facingRight ? ex + ew + 4 : ex - 4;
  const dir = facingRight ? 1 : -1;
  const pulse = 0.55 + Math.sin(time * 9) * 0.25;
  ctx.strokeStyle = telegraph
    ? `rgba(250, 204, 21, ${Math.min(1, pulse + 0.3)})`
    : `rgba(249, 115, 22, ${pulse})`;
  ctx.lineWidth = telegraph ? 3.5 : 2.5;
  ctx.beginPath();
  ctx.moveTo(frontX + dir * 2, ey + 14);
  ctx.lineTo(frontX + dir * 2, ey + eh - 4);
  ctx.stroke();

  // Subtle energy viewport scan shimmer
  const scanY = ey + 20 + ((time * 42) % Math.max(20, eh - 34));
  ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.fillRect(frontX - dir * 2 - 3, scanY, 6, 4);
}

export function drawDonKaalGuardBarrier(
  ctx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  ew: number,
  eh: number,
  facingRight: boolean,
  time: number,
) {
  const bx = facingRight ? ex + ew + 6 : ex - 6;
  const dir = facingRight ? 1 : -1;
  const pulse = 0.65 + Math.sin(time * 16) * 0.25;

  // Angled kinetic crimson-gold trident energy wall (cached gradient scaled by pulse opacity)
  ctx.save();
  ctx.translate(bx, ey);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = getCachedLinearGradient(
    ctx,
    `dk_barrier_${dir}_${Math.round(eh)}`,
    -dir * 18,
    0,
    dir * 10,
    eh,
    [
      [0, 'rgba(239, 68, 68, 0.45)'],
      [0.5, 'rgba(249, 115, 22, 0.72)'],
      [1, 'rgba(250, 204, 21, 0.4)'],
    ],
  );
  ctx.beginPath();
  ctx.moveTo(-dir * 10, 10);
  ctx.lineTo(dir * 8, 18);
  ctx.lineTo(dir * 12, eh * 0.5);
  ctx.lineTo(dir * 8, eh - 12);
  ctx.lineTo(-dir * 10, eh - 4);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(dir * 6, 16);
  ctx.lineTo(dir * 11, eh * 0.5);
  ctx.lineTo(dir * 6, eh - 12);
  ctx.stroke();

  // Floating trident rune diamond
  ctx.fillStyle = '#ffffff';
  const midY = eh * 0.48 + Math.sin(time * 12) * 3;
  ctx.fillRect(dir * 2 - 2, midY - 2, 4, 4);
  ctx.restore();
}

export function drawCityMidgroundParallax(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  const scroll = camX * 0.4;
  const span = 900;
  const startIdx = Math.floor(scroll / span) - 1;
  const endIdx = startIdx + Math.ceil(canvasWidth / span) + 2;

  for (let i = startIdx; i <= endIdx; i++) {
    const bx = i * span - scroll;

    // Far-mid architectural skyline towers & lit pixel windows
    ctx.fillStyle = 'rgba(13, 10, 28, 0.65)';
    ctx.fillRect(bx + 20, 210, 120, 460);
    ctx.fillRect(bx + 250, 175, 140, 495);
    ctx.fillRect(bx + 540, 235, 130, 435);
    ctx.fillRect(bx + 730, 195, 110, 475);

    // Subtle glowing window grid on skyline silhouettes
    const winCol =
      level.id === 3
        ? 'rgba(52, 211, 153, 0.25)'
        : level.id === 4
          ? 'rgba(248, 113, 113, 0.25)'
          : 'rgba(251, 191, 36, 0.24)';
    ctx.fillStyle = winCol;
    for (let wy = 230; wy < 510; wy += 24) {
      for (let wx = 34; wx < 120; wx += 22) {
        if ((wx + wy + i * 7) % 3 !== 0) {
          ctx.fillRect(bx + wx, wy, 10, 12);
        }
      }
      for (let wx = 266; wx < 370; wx += 24) {
        if ((wx + wy + i * 11) % 4 !== 0) {
          ctx.fillRect(bx + wx, wy - 20, 11, 12);
        }
      }
    }

    // Zone-specific architectural landmarks
    if (level.id === 2) {
      // Steel crane tower + blinking red aviation beacon
      ctx.fillStyle = 'rgba(41, 37, 36, 0.72)';
      ctx.fillRect(bx + 150, 120, 18, 490);
      ctx.fillRect(bx + 70, 120, 240, 14);
      const beaconOn = Math.sin(time * 5 + i) > 0;
      ctx.fillStyle = beaconOn ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(bx + 159, 114, 5, 0, Math.PI * 2);
      ctx.fill();
      if (beaconOn) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath();
        ctx.arc(bx + 159, 114, 15, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (level.id === 3) {
      // Subway arched concrete pillars + warm hanging tunnel lamps
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(bx + 110, 130, 32, 490);
      ctx.fillRect(bx + 610, 130, 32, 490);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx + 360, 145, 36, 10);
      const lampGrad = ctx.createRadialGradient(bx + 378, 165, 4, bx + 378, 165, 95);
      lampGrad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
      lampGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(bx + 280, 130, 196, 150);
    } else {
      // Water tower / rooftop antenna + blinking hazard light
      ctx.fillStyle = 'rgba(15, 12, 32, 0.65)';
      ctx.fillRect(bx + 80, 260, 18, 360);
      ctx.fillRect(bx + 170, 260, 18, 360);
      ctx.fillRect(bx + 65, 220, 138, 46);
      ctx.fillRect(bx + 420, 310, 14, 320);
      const blink = Math.sin(time * 4 + i * 2) > 0.2;
      ctx.fillStyle = blink ? level.accentHex : '#334155';
      ctx.beginPath();
      ctx.arc(bx + 427, 305, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated steam vent wisps rising in midground
    const steamPhase = (time * 0.7 + i * 0.37) % 1;
    ctx.fillStyle = `rgba(226, 232, 240, ${(1 - steamPhase) * 0.14})`;
    ctx.beginPath();
    ctx.arc(bx + 310 + Math.sin(time * 2 + i) * 10, 560 - steamPhase * 120, 12 + steamPhase * 24, 0, Math.PI * 2);
    ctx.fill();

    // Neon Billboards ("OG SHERU", "KAAL CORP", etc.)
    const text =
      level.billboardText[
        ((i % level.billboardText.length) + level.billboardText.length) %
          level.billboardText.length
      ];
    const boardX = bx + 480;
    const boardY = 175 + (i % 2) * 38;
    const boardW = 216;
    const boardH = 54;

    ctx.fillStyle = 'rgba(10, 8, 26, 0.84)';
    ctx.fillRect(boardX, boardY, boardW, boardH);
    const rimColor = i % 2 === 0 ? '#f59e0b' : level.accentHex;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(boardX, boardY, boardW, boardH);
    // Corner neon rivets
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(boardX + 4, boardY + 4, 3, 3);
    ctx.fillRect(boardX + boardW - 7, boardY + 4, 3, 3);
    ctx.fillRect(boardX + 4, boardY + boardH - 7, 3, 3);
    ctx.fillRect(boardX + boardW - 7, boardY + boardH - 7, 3, 3);

    const flicker = 0.82 + Math.sin(time * 5 + i) * 0.18;
    ctx.globalAlpha = flicker;
    ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f9a8d4';
    ctx.font = 'bold 18px "Chakra Petch", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, boardX + boardW / 2, boardY + boardH / 2);
    ctx.globalAlpha = 1;
  }

  // Penthouse searchlight sweep & glass mullion glow in Level 4
  if (level.id === 4) {
    for (let s = 0; s < 3; s++) {
      const sx = ((s * 460 + 180 - camX * 0.25) % (canvasWidth + 300)) - 100;
      const angle = Math.sin(time * 0.9 + s * 2.1) * 0.35;
      ctx.save();
      ctx.translate(sx, canvasHeight);
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(0, 0, 0, -canvasHeight * 1.2);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.24)');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(-140, -canvasHeight * 1.15);
      ctx.lineTo(140, -canvasHeight * 1.15);
      ctx.lineTo(24, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawForegroundAtmosphere(
  ctx: CanvasRenderingContext2D,
  level: LevelDef,
  camX: number,
  canvasWidth: number,
  canvasHeight: number,
  time: number,
) {
  ctx.save();
  // Layer 4 (1.15x): subtle neon rain / drifting mist & warm embers
  const mistScroll = (camX * 1.15 + time * 40) % canvasWidth;
  ctx.fillStyle =
    level.id === 3
      ? 'rgba(16, 185, 129, 0.06)'
      : level.id === 4
        ? 'rgba(239, 68, 68, 0.06)'
        : 'rgba(236, 72, 153, 0.05)';
  for (let m = -1; m < 3; m++) {
    ctx.beginPath();
    ctx.ellipse(
      m * 560 - mistScroll * 0.4 + 280,
      canvasHeight - 36,
      290,
      44,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  if (level.id === 1 || level.id === 4) {
    ctx.strokeStyle =
      level.id === 4
        ? 'rgba(248, 113, 113, 0.16)'
        : 'rgba(244, 114, 182, 0.14)';
    ctx.lineWidth = 1.2;
    for (let r = 0; r < 22; r++) {
      const rx = ((r * 97 - camX * 1.15 - time * 180) % canvasWidth + canvasWidth) % canvasWidth;
      const ry = ((r * 131 + time * 560) % canvasHeight + canvasHeight) % canvasHeight;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }
  }

  // Rising golden sparks/dust motes
  ctx.fillStyle =
    level.id === 2 ? 'rgba(251, 191, 36, 0.25)' : 'rgba(253, 224, 71, 0.16)';
  for (let e = 0; e < 14; e++) {
    const ex = ((e * 113 - camX * 1.1 + time * 24) % canvasWidth + canvasWidth) % canvasWidth;
    const ey = ((e * 89 - time * 48) % canvasHeight + canvasHeight) % canvasHeight;
    ctx.fillRect(ex, ey, 2.5, 2.5);
  }
  ctx.restore();
}

export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  p: PlatformDef,
  drawX: number,
  drawY: number,
  accentHex: string,
  time = 0,
) {
  ctx.save();
  if (p.oneWay) {
    // Fire escape / steel catwalk / moving girder / penthouse glass bridge
    ctx.fillStyle =
      p.style === 'girder'
        ? '#78350f'
        : p.style === 'penthouse'
          ? '#3b0764'
          : '#1e293b';
    ctx.fillRect(drawX, drawY, p.width, p.height);

    // Dynamic neon/amber rim-light top edge
    const rim = p.moveX || p.moveY ? '#fbbf24' : accentHex;
    ctx.fillStyle = rim;
    ctx.fillRect(drawX, drawY, p.width, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(drawX, drawY + 4, p.width, 1.5);

    // Truss diagonals & rivets
    ctx.strokeStyle =
      p.style === 'penthouse'
        ? 'rgba(248, 113, 113, 0.35)'
        : 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1.5;
    for (let tx = drawX + 10; tx < drawX + p.width - 14; tx += 22) {
      ctx.beginPath();
      ctx.moveTo(tx, drawY + 5);
      ctx.lineTo(tx + 12, drawY + p.height - 3);
      ctx.stroke();
    }

    // Moving platform end beacons
    if (p.moveX || p.moveY) {
      const pulse = Math.sin(time * 8) > 0 ? '#fde047' : '#f97316';
      ctx.fillStyle = pulse;
      ctx.fillRect(drawX + 3, drawY + 7, 5, 5);
      ctx.fillRect(drawX + p.width - 8, drawY + 7, 5, 5);
    }
  } else if (p.isWall) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(drawX, drawY, p.width, p.height);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(drawX, drawY, p.width, p.height);
    // Wall-jump grip chevrons & amber edge trim
    ctx.fillStyle = '#fbbf24';
    for (let gy = drawY + 18; gy < drawY + p.height - 16; gy += 30) {
      ctx.fillRect(drawX + 6, gy, p.width - 12, 4);
    }
  } else {
    // Ground / rooftop / penthouse deck slab
    const bodyGrad = ctx.createLinearGradient(0, drawY, 0, drawY + p.height);
    bodyGrad.addColorStop(
      0,
      p.style === 'girder'
        ? '#292524'
        : p.style === 'subway'
          ? '#0f172a'
          : p.style === 'penthouse'
            ? '#240b24'
            : '#17112b',
    );
    bodyGrad.addColorStop(1, '#05030d');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(drawX, drawY, p.width, p.height);

    // Top neon/amber rim glow
    ctx.fillStyle = accentHex;
    ctx.fillRect(drawX, drawY, p.width, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.fillRect(drawX, drawY + 5, p.width, 2);

    // Architectural surface masonry / riveted girder / penthouse reflection
    ctx.fillStyle =
      p.style === 'penthouse'
        ? 'rgba(251, 191, 36, 0.12)'
        : 'rgba(255,255,255,0.07)';
    for (let bx = drawX + 16; bx < drawX + p.width - 24; bx += 48) {
      ctx.fillRect(bx, drawY + 16, 28, 8);
      if (p.style === 'girder') {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.fillRect(bx + 2, drawY + 11, 3, 3);
        ctx.fillRect(bx + 23, drawY + 11, 3, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
      }
    }
  }
  ctx.restore();
}

export function getLaserPhase(
  h: HazardDef,
  time: number,
): 'OFF' | 'WARN' | 'ON' {
  const cycle = h.cycleSec ?? 3.5;
  const t = (time + (h.phaseOffset ?? 0)) % cycle;
  if (t < cycle * 0.42) return 'OFF';
  if (t < cycle * 0.62) return 'WARN';
  return 'ON';
}

export function drawHazard(
  ctx: CanvasRenderingContext2D,
  h: HazardDef,
  camX: number,
  time: number,
) {
  const dx = h.x - camX;
  ctx.save();
  if (h.kind === 'toxic') {
    const grad = ctx.createLinearGradient(0, h.y, 0, h.y + h.height);
    grad.addColorStop(0, '#34d399');
    grad.addColorStop(1, '#065f46');
    ctx.fillStyle = grad;
    ctx.fillRect(dx, h.y, h.width, h.height);
    ctx.fillStyle = '#a7f3d0';
    for (let b = 0; b < h.width; b += 34) {
      const by = h.y + 4 + Math.sin(time * 5 + b) * 3;
      ctx.beginPath();
      ctx.arc(dx + b + 12, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const phase = getLaserPhase(h, time);
    const centerX = dx + h.width / 2;
    const ledColor =
      phase === 'ON'
        ? '#ef4444'
        : phase === 'WARN'
          ? Math.floor(time * 14) % 2 === 0
            ? '#facc15'
            : '#b45309'
          : '#38bdf8';

    // Top & bottom armored emitter housings + inner focusing nozzles
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dx - 8, h.y - 10, h.width + 16, 13);
    ctx.fillRect(dx - 8, h.y + h.height - 3, h.width + 16, 13);
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx - 6, h.y - 8, h.width + 12, 9);
    ctx.fillRect(dx - 6, h.y + h.height - 1, h.width + 12, 9);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(centerX - 8, h.y + 1, 16, 4);
    ctx.fillRect(centerX - 8, h.y + h.height - 5, 16, 4);

    // Status LED indicators on housings
    ctx.fillStyle = ledColor;
    ctx.fillRect(centerX - 4, h.y - 5, 8, 4);
    ctx.fillRect(centerX - 4, h.y + h.height + 1, 8, 4);

    if (phase === 'OFF') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(centerX, h.y + 4);
      ctx.lineTo(centerX, h.y + h.height - 4);
      ctx.stroke();
    } else if (phase === 'WARN') {
      if (Math.floor(time * 16) % 2 === 0) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(centerX, h.y + 3);
        ctx.lineTo(centerX, h.y + h.height - 3);
        ctx.stroke();
      }
    } else if (phase === 'ON') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.44)';
      ctx.fillRect(dx, h.y + 2, h.width, h.height - 4);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(centerX - 3, h.y + 2, 6, h.height - 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(centerX - 1, h.y + 2, 2, h.height - 4);
    }
  }
  ctx.restore();
}

export function drawVitalityMedkit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const rim = 0.75 + Math.sin(time * 6) * 0.25;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x, y + 2, 5, h - 4);
  ctx.fillRect(x + w - 5, y + 2, 5, h - 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 3, cy - 9, 6, 18);
  ctx.fillRect(cx - 9, cy - 3, 18, 6);
  ctx.strokeStyle = `rgba(251, 191, 36, ${rim})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

export function drawCombatKnifePickup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);

  // Pulsing crimson/silver pickup aura
  const pulse = 0.45 + Math.sin(time * 6) * 0.25;
  ctx.strokeStyle = `rgba(244, 63, 94, ${pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.56, h * 0.56, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tilted 16-bit Tactical Combat Knife
  ctx.rotate(-0.42);
  // Ribbed obsidian grip
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-16, -3.5, 13, 7);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-13, -3.5, 2, 7);
  ctx.fillRect(-9, -3.5, 2, 7);
  // Pommel cap
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-18, -4.5, 3, 9);
  // Brass crossguard
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-4, -7.5, 4, 15);
  // Gleaming clip-point steel blade
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(0, -4.5);
  ctx.lineTo(15, -4.5);
  ctx.lineTo(22, 0);
  ctx.lineTo(14, 4.5);
  ctx.lineTo(0, 4.5);
  ctx.closePath();
  ctx.fill();
  // Fuller groove + sharp crimson-white edge glare
  ctx.fillStyle = '#64748b';
  ctx.fillRect(2, -1.5, 11, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1, -4.5, 13, 1.5);

  // Travelling weapon glint star
  const glintT = (time * 1.8) % 1;
  if (glintT < 0.4) {
    const gx = -2 + glintT * 50;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx - 4, -4, 8, 1.5);
    ctx.fillRect(gx - 0.75, -7, 1.5, 8);
  }

  ctx.restore();
}

const bakedDroneCache = new Map<string, HTMLCanvasElement>();

function getBakedDroneSprite(telegraph: boolean): HTMLCanvasElement {
  const key = telegraph ? '1' : '0';
  const cached = bakedDroneCache.get(key);
  if (cached) return cached;

  const buf = new PixelBuffer(46, 34);
  // Central armored saucer chassis + sensor belly
  buf.rect(11, 11, 24, 13, '#1e293b');
  buf.rect(13, 12, 20, 9, '#334155');
  buf.rect(15, 13, 16, 3, '#64748b'); // top specular ridge
  // Lateral thruster pods
  buf.rect(7, 14, 5, 8, '#0f172a');
  buf.rect(34, 14, 5, 8, '#0f172a');
  buf.rect(8, 22, 3, 2, '#38bdf8');
  buf.rect(35, 22, 3, 2, '#38bdf8');
  // Rotor masts
  buf.rect(9, 7, 3, 7, '#475569');
  buf.rect(34, 7, 3, 7, '#475569');
  // Trim stripe & glowing crimson/amber optic lens
  buf.rect(13, 20, 20, 2, telegraph ? '#facc15' : '#34d399');
  buf.rect(28, 14, 6, 5, '#0f172a');
  buf.rect(29, 15, 4, 3, telegraph ? '#fde047' : '#ef4444');
  buf.px(31, 15, '#ffffff');
  // Under-chassis swivel laser emitter barrel
  buf.rect(25, 24, 11, 4, '#475569');
  buf.rect(34, 25, 3, 2, telegraph ? '#ef4444' : '#38bdf8');

  buf.applySteppedOutline('#0b0e18');
  bakedDroneCache.set(key, buf.canvas);
  return buf.canvas;
}

export function drawMechanicalDrone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  facingRight: boolean,
  time: number,
  telegraph: boolean,
) {
  const frame = getBakedDroneSprite(telegraph);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x + w / 2, y + h / 2);
  if (!facingRight) ctx.scale(-1, 1);

  const hover = Math.sin(time * 11) * 3;
  const rotorW = 14 + Math.sin(time * 44) * 9;

  // Spinning rotor disc blades + plasma downwash cones
  ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
  ctx.fillRect(-13 - rotorW / 2, -12 + hover, rotorW, 2.5);
  ctx.fillRect(13 - rotorW / 2, -12 + hover, rotorW, 2.5);

  ctx.fillStyle = `rgba(56, 189, 248, ${0.45 + Math.sin(time * 30) * 0.2})`;
  ctx.fillRect(-16, 7 + hover, 4, 6);
  ctx.fillRect(11, 7 + hover, 4, 6);

  ctx.drawImage(frame, -w / 2, -h / 2 + hover, w, h);
  ctx.restore();
}

export function drawSwordSlashArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  facingRight: boolean,
  kind: 'SLASH_1' | 'SLASH_2' | 'SLASH_3' | 'UPPERCUT' | 'DIVE_SLASH',
  isKatana: boolean,
  progress: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  if (!facingRight) ctx.scale(-1, 1);

  const alpha = Math.max(0, 1 - progress);
  const coreColor = isKatana ? '#38bdf8' : '#fbbf24';
  const glowColor = isKatana ? 'rgba(56, 189, 248, 0.35)' : 'rgba(245, 158, 11, 0.35)';
  const edgeColor = '#ffffff';
  const radius = isKatana ? 66 : 52;

  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';

  if (kind === 'UPPERCUT') {
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.arc(10, -8, radius, -Math.PI * 0.74, Math.PI * 0.16);
    ctx.stroke();
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = isKatana ? 12 : 9;
    ctx.beginPath();
    ctx.arc(10, -8, radius, -Math.PI * 0.72, Math.PI * 0.15);
    ctx.stroke();
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(12, -8, radius + 3, -Math.PI * 0.68, Math.PI * 0.1);
    ctx.stroke();
  } else if (kind === 'DIVE_SLASH') {
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(10, 14, radius, -Math.PI * 0.16, Math.PI * 0.76);
    ctx.stroke();
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = isKatana ? 12 : 9;
    ctx.beginPath();
    ctx.arc(10, 14, radius, -Math.PI * 0.15, Math.PI * 0.75);
    ctx.stroke();
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(10, 16, radius + 3, -Math.PI * 0.1, Math.PI * 0.7);
    ctx.stroke();
  } else {
    const startA = kind === 'SLASH_2' ? Math.PI * 0.44 : -Math.PI * 0.5;
    const endA = kind === 'SLASH_2' ? -Math.PI * 0.46 : Math.PI * 0.46;
    const r = kind === 'SLASH_3' ? radius + 16 : radius;
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = kind === 'SLASH_3' ? 24 : 16;
    ctx.beginPath();
    ctx.arc(8, 0, r, Math.min(startA, endA), Math.max(startA, endA));
    ctx.stroke();
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = kind === 'SLASH_3' ? 14 : 9;
    ctx.beginPath();
    ctx.arc(8, 0, r, Math.min(startA, endA), Math.max(startA, endA));
    ctx.stroke();
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 0, r + 3, Math.min(startA, endA), Math.max(startA, endA));
    ctx.stroke();
  }

  ctx.restore();
}

export function drawKnifeFlurryArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  facingRight: boolean,
  variant: 'KNIFE_1' | 'KNIFE_2',
  progress: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  if (!facingRight) ctx.scale(-1, 1);

  const alpha = Math.max(0, 1 - progress);
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';

  // Twin rapid crimson-silver diagonal X-streaks
  const yTilt = variant === 'KNIFE_1' ? -14 : 14;
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(4, -yTilt);
  ctx.lineTo(54, yTilt);
  ctx.stroke();

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(6, -yTilt + 2);
  ctx.lineTo(58, yTilt - 2);
  ctx.stroke();

  // Secondary parallel silver claw streak
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, -yTilt * 0.5 - 6);
  ctx.lineTo(48, yTilt * 0.5 - 6);
  ctx.stroke();

  ctx.restore();
}

export type FirearmKind =
  | 'gold_pistol'
  | 'syndicate_smg'
  | 'heavy_shotgun'
  | 'marksman_rifle';

export function getGunMuzzleDistance(weaponId: FirearmKind): number {
  switch (weaponId) {
    case 'gold_pistol':
      return 42;
    case 'syndicate_smg':
      return 44;
    case 'heavy_shotgun':
      return 50;
    case 'marksman_rifle':
      return 52;
  }
}

export type FirearmStance = 'STAND' | 'RUN' | 'JUMP' | 'CROUCH';

/**
 * Exact barrel nozzle & chamber ejection coordinates measured directly from
 * the 512x512 Sheru shooting sprite sheets (scaled into drawSize=112 with footOffsetY=+5),
 * spawning bullets cleanly forward outside each weapon's nozzle tip.
 */
export function getSheruGunWorldAnchors(
  px: number,
  py: number,
  pw: number,
  ph: number,
  drawSize: number,
  facingRight: boolean,
  stance: FirearmStance | string,
  weaponId: FirearmKind,
  aimAngle: number,
): {muzzleX: number; muzzleY: number; ejectX: number; ejectY: number} {
  const dirSign = facingRight ? 1 : -1;
  const centerX = px + pw / 2;
  // SpriteRenderer draws at drawY = (py - (drawSize - ph)) + footOffsetY*(drawSize/112) = py - 15 (for drawSize=112, ph=92)
  const spriteTopY = py - (drawSize - ph) + 5 * (drawSize / 112);

  // Normalized X & Y coordinates from each weapon sheet's level shooting pose
  let normX = 0.79;
  let normY = 0.285;
  let normEjectX = 0.65;

  if (weaponId === 'gold_pistol') {
    normX = stance === 'CROUCH' ? 0.785 : stance === 'JUMP' ? 0.79 : 0.805;
    normY = stance === 'CROUCH' ? 0.565 : stance === 'JUMP' ? 0.305 : 0.285;
    normEjectX = 0.67;
  } else if (weaponId === 'syndicate_smg') {
    normX = stance === 'CROUCH' ? 0.815 : stance === 'RUN' ? 0.805 : 0.795;
    normY = stance === 'CROUCH' ? 0.515 : stance === 'RUN' ? 0.295 : 0.235;
    normEjectX = 0.64;
  } else if (weaponId === 'heavy_shotgun') {
    normX = stance === 'CROUCH' ? 0.805 : stance === 'RUN' ? 0.81 : 0.842;
    normY = stance === 'CROUCH' ? 0.525 : stance === 'RUN' ? 0.275 : 0.232;
    normEjectX = 0.61;
  } else if (weaponId === 'marksman_rifle') {
    normX = stance === 'CROUCH' ? 0.81 : stance === 'JUMP' ? 0.818 : 0.84;
    normY = stance === 'CROUCH' ? 0.545 : stance === 'JUMP' ? 0.285 : 0.205;
    normEjectX = 0.60;
  }

  // Barrel hand pivot sits near front shoulder so aimAngle tilts muzzle cleanly around shoulder
  const shoulderX = centerX + dirSign * 6;
  const barrelTipOffsetX = (normX - 0.5) * drawSize + 5; // +5px clear ahead of sprite barrel pixel tip
  const relTipDist = Math.max(24, barrelTipOffsetX - 6);
  const barrelY = spriteTopY + normY * drawSize;

  const cosA = Math.cos(aimAngle);
  const sinA = Math.sin(aimAngle);
  const ejectDist = Math.max(12, (normEjectX - 0.5) * drawSize);

  return {
    muzzleX: shoulderX + dirSign * (relTipDist * cosA),
    muzzleY: barrelY + relTipDist * sinA,
    ejectX: shoulderX + dirSign * (ejectDist * cosA),
    ejectY: barrelY + ejectDist * sinA - 3,
  };
}

/**
 * Weapon-signature runtime muzzle flash, cordite blast cone & AP rail shock-ring
 * rendered cleanly at the exact barrel muzzle of Sheru's integrated gun sprites.
 */
export function drawGunshotVfx(
  ctx: CanvasRenderingContext2D,
  muzzleX: number,
  muzzleY: number,
  facingRight: boolean,
  weaponId: FirearmKind,
  flashTimer: number,
  aimAngle: number,
  time: number,
  reduceMotion: boolean,
) {
  if (flashTimer <= 0) return;

  const intensity = Math.min(1, flashTimer / 0.09);
  ctx.save();
  ctx.translate(muzzleX, muzzleY);
  if (!facingRight) ctx.scale(-1, 1);
  ctx.rotate(aimAngle);

  if (weaponId === 'marksman_rifle') {
    // High-caliber emerald rail lance + sonic muzzle ring
    ctx.strokeStyle = `rgba(52, 211, 153, ${intensity * 0.9})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(6, 0, 5, 13 * intensity + 4, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(0, -3, 28 * intensity, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -1.5, 34 * intensity, 3);
  } else if (weaponId === 'heavy_shotgun') {
    // Wide fiery orange buckshot cone + blast shockwave
    ctx.fillStyle = `rgba(249, 115, 22, ${intensity * 0.85})`;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(28 * intensity + 8, -16 * intensity - 4);
    ctx.lineTo(24 * intensity + 8, 0);
    ctx.lineTo(28 * intensity + 8, 16 * intensity + 4);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(0, -5, 18 * intensity, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -2.5, 12 * intensity, 5);
  } else if (weaponId === 'syndicate_smg') {
    // Rapid strobing cyan-white plasma burst
    const jitter = reduceMotion ? 0 : Math.sin(time * 95) * 2;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, -6 + jitter * 0.4, 8, 12);
    ctx.fillRect(8, -4 + jitter * 0.4, 10, 8);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, -4 + jitter * 0.4, 12, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -2 + jitter * 0.4, 10, 4);
  } else {
    // Gold Desert Eagle stepped amber-gold starburst
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, -7, 8, 14);
    ctx.fillRect(7, -5, 8, 10);
    ctx.fillRect(14, -2, 7, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(0, -4, 10, 8);
    ctx.fillRect(9, -2, 8, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -2, 9, 4);
  }

  ctx.restore();
}

// --- INTEGER PIXEL-ART BAKER FOR PICKUP WEAPONS & DRONES ---

class PixelBuffer {
  readonly w: number;
  readonly h: number;
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    const c = this.canvas.getContext('2d');
    if (!c) throw new Error('2D context unavailable');
    c.imageSmoothingEnabled = false;
    this.ctx = c;
  }

  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  thickLine(x0: number, y0: number, x1: number, y1: number, thickness: number, color: string) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    const r0 = -Math.floor((thickness - 1) / 2);
    this.ctx.fillStyle = color;
    while (true) {
      this.ctx.fillRect(ix0 + r0, iy0 + r0, thickness, thickness);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  applySteppedOutline(outlineColor: string) {
    const img = this.ctx.getImageData(0, 0, this.w, this.h);
    const src = img.data;
    const out = new Uint8ClampedArray(src);
    const r = parseInt(outlineColor.slice(1, 3), 16);
    const g = parseInt(outlineColor.slice(3, 5), 16);
    const b = parseInt(outlineColor.slice(5, 7), 16);

    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const idx = (y * this.w + x) * 4;
        if (src[idx + 3] > 0) continue;
        const hasNeighbor =
          (x > 0 && src[(y * this.w + (x - 1)) * 4 + 3] > 0) ||
          (x < this.w - 1 && src[(y * this.w + (x + 1)) * 4 + 3] > 0) ||
          (y > 0 && src[((y - 1) * this.w + x) * 4 + 3] > 0) ||
          (y < this.h - 1 && src[((y + 1) * this.w + x) * 4 + 3] > 0);
        if (hasNeighbor) {
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
          out[idx + 3] = 255;
        }
      }
    }
    img.data.set(out);
    this.ctx.putImageData(img, 0, 0);
  }
}

function paintPixelGun(
  buf: PixelBuffer,
  weaponId: FirearmKind,
  gx: number,
  gy: number,
  slideBack: number,
  pumpBack: number,
) {
  if (weaponId === 'gold_pistol') {
    // Grip handle (extends below paw with gold mag floorplate)
    buf.rect(gx - 1, gy, 3, 6, '#1e293b');
    buf.rect(gx, gy + 1, 1, 4, '#475569');
    buf.rect(gx - 1, gy + 5, 3, 1, '#eab308');
    // Trigger guard & trigger
    buf.rect(gx + 2, gy, 3, 1, '#334155');
    buf.rect(gx + 2, gy + 2, 3, 1, '#334155');
    buf.px(gx + 4, gy + 1, '#334155');
    buf.px(gx + 3, gy + 1, '#fbbf24');
    // Lower gunmetal frame + under-rail
    buf.rect(gx, gy - 1, 10, 1, '#334155');
    buf.rect(gx + 6, gy, 3, 1, '#475569');
    // Reciprocating Gold Slide (kicks 2 texels back on shot!)
    const sx = gx - 1 - slideBack;
    buf.rect(sx, gy - 4, 12, 3, '#f59e0b');
    buf.rect(sx + 1, gy - 4, 10, 1, '#fef08a'); // specular gold top ridge
    buf.rect(sx + 4, gy - 3, 3, 1, '#1e293b'); // dark breech / ejection port
    buf.px(sx + 1, gy - 3, '#b45309'); // slide serration
    buf.px(sx + 10, gy - 5, '#fef08a'); // front sight blade
    buf.rect(gx + 11, gy - 3, 1, 2, '#1e293b'); // muzzle crown
  } else if (weaponId === 'syndicate_smg') {
    // Tucked wire skeleton stock
    buf.rect(gx - 7, gy - 3, 5, 1, '#475569');
    buf.rect(gx - 7, gy - 3, 1, 4, '#334155');
    buf.px(gx - 7, gy - 3, '#eab308');
    // Rear pistol grip
    buf.rect(gx - 1, gy + 1, 3, 5, '#1e293b');
    buf.rect(gx - 1, gy + 5, 3, 1, '#eab308');
    // Curved extended magazine
    buf.rect(gx + 4, gy + 1, 3, 4, '#334155');
    buf.rect(gx + 5, gy + 4, 3, 3, '#1e293b');
    buf.rect(gx + 5, gy + 7, 3, 1, '#fbbf24');
    // Vertical tactical foregrip (support paw grabs here)
    buf.rect(gx + 9, gy + 1, 2, 5, '#334155');
    buf.px(gx + 9, gy + 5, '#eab308');
    buf.px(gx + 10, gy + 5, '#eab308');
    // Upper receiver + gold trim + Syndicate cyan strip
    buf.rect(gx - 3, gy - 4, 15, 5, '#334155');
    buf.rect(gx - 2, gy - 4, 8, 1, '#eab308');
    buf.rect(gx + 6, gy - 2, 5, 1, '#38bdf8');
    // Reciprocating bolt
    buf.rect(gx + 2 - slideBack, gy - 3, 3, 1, '#cbd5e1');
    // Holo-sight on top rail
    buf.rect(gx + 1, gy - 6, 4, 2, '#1e293b');
    buf.rect(gx + 2, gy - 5, 2, 1, '#38bdf8');
    // Compact suppressor shroud
    buf.rect(gx + 12, gy - 3, 5, 3, '#1e293b');
    buf.rect(gx + 12, gy - 3, 1, 3, '#eab308');
  } else if (weaponId === 'heavy_shotgun') {
    // Shouldered heavy buttstock (tucked right into Sheru's white blazer shoulder!)
    buf.rect(gx - 9, gy - 2, 7, 4, '#1e293b');
    buf.rect(gx - 9, gy - 1, 2, 4, '#334155');
    buf.rect(gx - 9, gy - 2, 1, 5, '#eab308');
    // Angled grip
    buf.rect(gx - 1, gy + 1, 3, 5, '#1e293b');
    buf.rect(gx + 2, gy + 1, 2, 2, '#334155');
    // Heavy receiver with gold ejection port & orange shell carrier
    buf.rect(gx - 2, gy - 4, 11, 5, '#334155');
    buf.rect(gx + 2, gy - 3, 3, 1, '#fbbf24');
    buf.rect(gx + 1, gy - 1, 6, 1, '#f97316');
    // Over-under steel barrel + tube magazine
    buf.rect(gx + 9, gy - 4, 12, 2, '#64748b');
    buf.rect(gx + 9, gy - 4, 11, 1, '#cbd5e1');
    buf.rect(gx + 9, gy - 2, 10, 2, '#1e293b');
    // Barrel clamp + front bead sight
    buf.rect(gx + 18, gy - 4, 1, 4, '#eab308');
    buf.px(gx + 20, gy - 5, '#f97316');
    // Ribbed wood/orange Pump-Action Forend (slides back with support hand!)
    const px = gx + 9 - pumpBack;
    buf.rect(px, gy - 2, 6, 3, '#92400e');
    buf.rect(px + 1, gy - 1, 4, 1, '#d97706');
    buf.px(px + 1, gy, '#451a03');
    buf.px(px + 3, gy, '#451a03');
    buf.px(px + 5, gy, '#451a03');
  } else {
    // AP Marksman Rifle
    // Precision stock + gold cheek rest tucked into shoulder
    buf.rect(gx - 10, gy - 2, 8, 3, '#1e293b');
    buf.rect(gx - 8, gy - 1, 5, 2, '#334155');
    buf.rect(gx - 8, gy - 3, 4, 1, '#eab308');
    // Ergonomic grip & precision box magazine
    buf.rect(gx - 1, gy + 1, 3, 5, '#1e293b');
    buf.rect(gx + 4, gy + 1, 3, 4, '#334155');
    buf.rect(gx + 4, gy + 5, 3, 1, '#fbbf24');
    // Receiver & ventilated handguard
    buf.rect(gx - 2, gy - 4, 16, 4, '#334155');
    buf.rect(gx + 1, gy - 3, 5, 1, '#eab308');
    buf.rect(gx + 7, gy - 2, 5, 1, '#34d399');
    // Long fluted barrel + perforated muzzle brake
    buf.rect(gx + 14, gy - 3, 8, 2, '#94a3b8');
    buf.rect(gx + 14, gy - 3, 7, 1, '#e2e8f0');
    buf.rect(gx + 22, gy - 4, 3, 3, '#1e293b');
    buf.px(gx + 23, gy - 3, '#34d399');
    // Magnified sniper scope with gold rings & emerald lens
    buf.rect(gx + 1, gy - 7, 10, 2, '#0f172a');
    buf.rect(gx, gy - 7, 2, 3, '#1e293b');
    buf.rect(gx + 10, gy - 7, 2, 3, '#1e293b');
    buf.px(gx + 3, gy - 5, '#eab308');
    buf.px(gx + 8, gy - 5, '#eab308');
    buf.px(gx + 11, gy - 6, '#34d399');
  }
}

const bakedPickupGunCache = new Map<FirearmKind, HTMLCanvasElement>();

function getBakedPickupGunSprite(weaponId: FirearmKind): HTMLCanvasElement {
  const cached = bakedPickupGunCache.get(weaponId);
  if (cached) return cached;

  const gun = new PixelBuffer(46, 22);
  paintPixelGun(gun, weaponId, 14, 10, 0, 0);
  gun.applySteppedOutline('#12101a');
  bakedPickupGunCache.set(weaponId, gun.canvas);
  return gun.canvas;
}

/**
 * Shared crisp 16-bit firearm renderer for pickups (gun silhouette only, no arms).
 */
export function drawDetailedFirearm(
  ctx: CanvasRenderingContext2D,
  weaponId: FirearmKind,
  _slideBlowback = 0,
  _pumpOffset = 0,
  _time = 0,
) {
  const sprite = getBakedPickupGunSprite(weaponId);
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, -14 * 1.5, -10 * 1.5, 46 * 1.5, 22 * 1.5);
  ctx.imageSmoothingEnabled = prevSmooth;
}

/**
 * Draws stage firearm pickups matching the refined in-hand & HUD gun silhouettes.
 */
export function drawFirearmPickup(
  ctx: CanvasRenderingContext2D,
  weaponId: FirearmKind,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  const pulse = 0.45 + Math.sin(time * 6) * 0.25;
  const glowCol =
    weaponId === 'heavy_shotgun'
      ? `rgba(249, 115, 22, ${pulse})`
      : weaponId === 'marksman_rifle'
        ? `rgba(52, 211, 153, ${pulse})`
        : `rgba(56, 189, 248, ${pulse})`;

  ctx.strokeStyle = glowCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.56, h * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.scale(1.35, 1.35);
  ctx.translate(-14, -2);
  drawDetailedFirearm(ctx, weaponId, 0, 0, time);
  ctx.restore();
}

export function drawKatanaPickup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  const pulse = 0.5 + Math.sin(time * 6) * 0.25;
  ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.54, h * 0.58, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate(-0.22);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-24, -2.5, 11, 5);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-13, -6, 3, 12);
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.moveTo(-10, -3);
  ctx.lineTo(22, -4);
  ctx.lineTo(27, 0);
  ctx.lineTo(21, 2.5);
  ctx.lineTo(-10, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-9, 0.5, 29, 1.5);
  ctx.restore();
}

export function drawEnemyCombatVfx(
  ctx: CanvasRenderingContext2D,
  kind: EnemyKind,
  ex: number,
  ey: number,
  ew: number,
  eh: number,
  facingRight: boolean,
  aiState: string,
  time: number,
) {
  if (aiState !== 'ATTACK' && aiState !== 'TELEGRAPH') return;
  const cx = ex + ew / 2;
  const cy = ey + eh * 0.45;
  ctx.save();
  ctx.translate(cx, cy);
  if (!facingRight) ctx.scale(-1, 1);

  if (aiState === 'ATTACK') {
    if (kind === 'street_brawler') {
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.8)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(12, 0, 38, -0.9, 0.85);
      ctx.stroke();
    } else if (kind === 'roof_ninja') {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.88)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(10, 0, 42, -1.0, 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(12, 0, 44, -0.8, 0.7);
      ctx.stroke();
    } else if (kind === 'kala_cheetah') {
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.85)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(14, -4, 48, -0.85, 0.8);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(16, -4, 50, -0.65, 0.65);
      ctx.stroke();
    } else if (kind === 'heavy_riot_enforcer') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(20, -4, 40, -0.75, 0.7);
      ctx.stroke();
    } else if (kind === 'don_kaal') {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(16, 0, 56, -0.95, 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(18, 0, 58, -0.85, 0.8);
      ctx.stroke();
    } else if (kind === 'iron_rhino') {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(18, 6, 52, -0.5, 0.95);
      ctx.stroke();
    }
  } else if (aiState === 'TELEGRAPH' && (kind === 'iron_rhino' || kind === 'kala_cheetah')) {
    const pulse = 0.4 + Math.sin(time * 24) * 0.3;
    ctx.strokeStyle =
      kind === 'kala_cheetah'
        ? `rgba(236, 72, 153, ${pulse})`
        : `rgba(245, 158, 11, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(0, eh * 0.5, 64, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
