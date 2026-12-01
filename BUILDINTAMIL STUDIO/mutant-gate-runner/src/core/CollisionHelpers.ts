import { SquadTraits } from '../types';

export interface RunnerCollider {
  bodyRadius: number;
  bodyTopLocalY: number;
  headRadius: number;
  headCenterLocalY: number;
  topLocalY: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Computes exact two-zone runner bounds (lower body cylinder + upper head sphere)
 * synchronized 1-to-1 with MutantRunner visual transforms for all mutations & synergies.
 */
export function getRunnerCollider(traits: SquadTraits): RunnerCollider {
  const s = traits.overallScale;
  const hipHeight = 0.34 + 0.38 * traits.legScale;
  const bodyTopLocalY = (hipHeight + 0.38) * s;
  const headCenterLocalY = (hipHeight + 0.38 + 0.24 * traits.headScale) * s;
  const headRadius = Math.max(0.20, 0.32 * traits.headScale * s);
  const bodyRadius = Math.max(0.22, 0.34 * traits.torsoScale * s);
  const topLocalY = headCenterLocalY + headRadius;

  return {
    bodyRadius,
    bodyTopLocalY,
    headRadius,
    headCenterLocalY,
    topLocalY
  };
}

/**
 * Returns squared 2D Euclidean distance from point (px, pz) to segment (ax, az)->(bx, bz).
 */
export function distToSegment2DSq(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq <= 1e-6) {
    const dx = px - ax;
    const dz = pz - az;
    return dx * dx + dz * dz;
  }
  const t = clamp(((px - ax) * abx + (pz - az) * abz) / lenSq, 0, 1);
  const cx = ax + abx * t;
  const cz = az + abz * t;
  const dx = px - cx;
  const dz = pz - cz;
  return dx * dx + dz * dz;
}

/**
 * Tests 3D overlap between a 2-zone runner at (rx, ry, rz) and a vertical capped cylinder
 * (e.g., barrels, sweeper hub, or low-laser totem posts).
 */
export function runnerHitsVerticalCylinder(
  rx: number,
  ry: number,
  rz: number,
  c: RunnerCollider,
  cx: number,
  cyBottom: number,
  cyTop: number,
  cz: number,
  cylRadius: number
): boolean {
  const dx = rx - cx;
  const dz = rz - cz;
  const horizDistSq = dx * dx + dz * dz;

  // Zone 1: Body cylinder vs obstacle cylinder
  if (ry + c.bodyTopLocalY >= cyBottom && ry <= cyTop) {
    const sumR = cylRadius + c.bodyRadius;
    if (horizDistSq <= sumR * sumR) return true;
  }

  // Zone 2: Head sphere vs vertical cylinder
  const headY = ry + c.headCenterLocalY;
  const clampedY = clamp(headY, cyBottom, cyTop);
  const dy = headY - clampedY;
  if (Math.abs(dy) <= c.headRadius) {
    const sliceR = Math.sqrt(Math.max(0, c.headRadius * c.headRadius - dy * dy));
    const sumR = cylRadius + sliceR;
    if (horizDistSq <= sumR * sumR) return true;
  }

  return false;
}

/**
 * Tests 3D overlap between a 2-zone runner and an axis-aligned 3D box
 * (e.g., sliding_crusher, smash_wall, boost_pad, spring_jump).
 */
export function runnerHitsBox(
  rx: number,
  ry: number,
  rz: number,
  c: RunnerCollider,
  bx: number,
  byBottom: number,
  byTop: number,
  bz: number,
  halfW: number,
  halfD: number
): boolean {
  const closestX = clamp(rx, bx - halfW, bx + halfW);
  const closestZ = clamp(rz, bz - halfD, bz + halfD);
  const dx = rx - closestX;
  const dz = rz - closestZ;
  const horizSq = dx * dx + dz * dz;

  // Zone 1: Body vertical cylinder vs Box
  if (ry + c.bodyTopLocalY >= byBottom && ry <= byTop) {
    if (horizSq <= c.bodyRadius * c.bodyRadius) return true;
  }

  // Zone 2: Head sphere vs Box
  const headY = ry + c.headCenterLocalY;
  const closestY = clamp(headY, byBottom, byTop);
  const dy = headY - closestY;
  return horizSq + dy * dy <= c.headRadius * c.headRadius;
}

/**
 * Tests 3D overlap between a 2-zone runner and a horizontal bar/beam capsule
 * spanning (ax, barY, az)->(bx, barY, bz) with radius barRadius (e.g., sweeper arm, low_laser beam).
 */
export function runnerHitsHorizontalBar(
  rx: number,
  ry: number,
  rz: number,
  c: RunnerCollider,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  barY: number,
  barRadius: number
): boolean {
  const segSq = distToSegment2DSq(rx, rz, ax, az, bx, bz);
  const segDist = Math.sqrt(segSq);

  // Zone 1: Body vertical cylinder vs horizontal capsule centerline
  const horizGap = Math.max(0, segDist - c.bodyRadius);
  const bodyTopY = ry + c.bodyTopLocalY;
  const vertGap = barY < ry ? ry - barY : barY > bodyTopY ? barY - bodyTopY : 0;
  if (horizGap * horizGap + vertGap * vertGap <= barRadius * barRadius) {
    return true;
  }

  // Zone 2: Head sphere vs horizontal capsule centerline
  const dyHead = ry + c.headCenterLocalY - barY;
  const sumR = barRadius + c.headRadius;
  return segSq + dyHead * dyHead <= sumR * sumR;
}

/**
 * Tests exact 3D overlap between a 2-zone runner and a sphere obstacle (e.g., pendulum wrecking ball).
 */
export function runnerHitsSphere(
  rx: number,
  ry: number,
  rz: number,
  c: RunnerCollider,
  sx: number,
  sy: number,
  sz: number,
  sphereRadius: number
): boolean {
  const dx = rx - sx;
  const dz = rz - sz;
  const horizDist = Math.hypot(dx, dz);

  // Zone 1: Body vertical cylinder vs sphere
  const horizGap = Math.max(0, horizDist - c.bodyRadius);
  const bodyTopY = ry + c.bodyTopLocalY;
  const vertGap = sy < ry ? ry - sy : sy > bodyTopY ? sy - bodyTopY : 0;
  if (horizGap * horizGap + vertGap * vertGap <= sphereRadius * sphereRadius) {
    return true;
  }

  // Zone 2: Head sphere vs obstacle sphere
  const dyHead = ry + c.headCenterLocalY - sy;
  const sumR = sphereRadius + c.headRadius;
  return dx * dx + dyHead * dyHead + dz * dz <= sumR * sumR;
}

/**
 * Computes deterministic launch velocity (upY, fwdZ) from Ramp top (y=4.6m)
 * so ALL Launch Upgrade levels smash squarely into pins, tower blocks & Boss (10..20m ahead)
 * rather than overshooting overhead into the horizon void.
 */
export function computeLaunchVelocity(
  launchPowerLevel: number,
  legScale: number,
  runnerIndex: number,
  jitterA = 0.5,
  jitterB = 0.5
): { upY: number; fwdZ: number } {
  const levelBoost = 1 + 0.65 * (1 - Math.exp(-(Math.max(1, launchPowerLevel) - 1) * 0.22));
  const legBonus = Math.min(2.6, Math.max(0, legScale - 1) * 1.4);
  const upY = 3.7 + (runnerIndex % 3) * 0.75 + jitterA * 1.1 + legBonus;
  const fwdSpeed = (18.5 + (runnerIndex % 4) * 1.2 + jitterB * 2.2) * levelBoost;
  return { upY, fwdZ: -fwdSpeed };
}
