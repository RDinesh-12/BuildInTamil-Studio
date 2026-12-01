import assert from 'node:assert/strict';
import {
  computeLaunchVelocity,
  getRunnerCollider,
  runnerHitsBox,
  runnerHitsHorizontalBar,
  runnerHitsSphere,
  runnerHitsVerticalCylinder
} from '../src/core/CollisionHelpers';
import { awaitPlaygamaInterstitial, awaitPlaygamaRewarded, PlaygamaBridgeSDK } from '../src/platform/PlatformBridge';
import { applyMutationToTraits, createDefaultTraits } from '../src/gameplay/MutationSystem';
import { MutationId, SquadTraits } from '../src/types';

function makeTraits(...mutations: MutationId[]): SquadTraits {
  const t = createDefaultTraits();
  for (const m of mutations) {
    applyMutationToTraits(t, m);
  }
  return t;
}

const noodleTraits = makeTraits('noodle_legs');
const frogNinjasTraits = makeTraits('noodle_legs', 'tiny_mini');
const defaults = getRunnerCollider(makeTraits());
const giantHead = getRunnerCollider(makeTraits('giant_head'));
const megaSumo = getRunnerCollider(makeTraits('mega_sumo'));
const tiny = getRunnerCollider(makeTraits('tiny_mini'));
const noodle = getRunnerCollider(noodleTraits);
const frogNinjas = getRunnerCollider(frogNinjasTraits);
const megaTitan = getRunnerCollider(makeTraits('giant_head', 'mega_sumo'));
const rocketTraits = makeTraits('rocket_boots');

// 1. Scale sanity across all mutations & synergies
assert.ok(giantHead.headRadius > 0.68, 'Giant Head should expand upper head collider radius');
assert.ok(giantHead.topLocalY > 2.2, 'Giant Head should expand visual top height');
assert.ok(megaSumo.bodyRadius > 0.55, 'Mega Sumo should widen body cylinder radius');
assert.ok(tiny.topLocalY < 1.1, 'Tiny Squad should fit comfortably below low_laser beam');
assert.ok(noodle.topLocalY > 1.9, 'Noodle Legs should stretch overall runner height');
assert.ok(frogNinjasTraits.legScale > 2.2, 'Frog Ninjas synergy should amplify leg scale');
assert.ok(frogNinjas.topLocalY > 1.25 && frogNinjas.bodyRadius >= 0.22, 'Frog Ninjas collider reflects scaled limbs');
assert.ok(megaTitan.bodyRadius > 0.7 && megaTitan.headRadius > 0.85, 'Mega Titan expands both zones');

// 2. Giant Head misses at foot level sideways? No, touches wide hazards at head height (y = 1.6m)
const pendulumBallY = 1.6;
assert.equal(
  runnerHitsSphere(0, 0, 0, giantHead, 1.35, pendulumBallY, 0, 0.75),
  true,
  'Giant Head sideways at 1.35m hits pendulum ball (0.75 + 0.704 > 1.35)'
);
assert.equal(
  runnerHitsSphere(0, 0, 0, defaults, 1.35, pendulumBallY, 0, 0.75),
  false,
  'Default runner at 1.35m sideways clears pendulum ball cleanly'
);

// 3. Mega Sumo wide shoulders hit crusher edge while default passes
assert.equal(
  runnerHitsBox(1.72, 0, 0, megaSumo, 0, 0, 1.88, 0, 1.25, 0.55),
  true,
  'Mega Sumo at x=1.72 grazes sliding_crusher halfW=1.25 cleanly'
);
assert.equal(
  runnerHitsBox(1.72, 0, 0, defaults, 0, 0, 1.88, 0, 1.25, 0.55),
  false,
  'Default runner at x=1.72 misses crusher cleanly'
);

// 4. Tiny Squad MUST hit ground obstacles (sweeper, pendulum, crusher, barrel, smash_wall)
assert.equal(
  runnerHitsHorizontalBar(0, 0, 0, tiny, -1.75, 0, 1.75, 0, 0.92, 0.3),
  true,
  'Tiny Squad hits sweeper bar when overlapping horizontally on ground'
);
assert.equal(
  runnerHitsSphere(0, 0, 0, tiny, 0, 0.92, 0, 0.75),
  true,
  'Tiny Squad hits low pendulum ball on ground'
);
assert.equal(
  runnerHitsBox(0, 0, 0, tiny, 0, 0, 1.88, 0, 1.25, 0.55),
  true,
  'Tiny Squad hits sliding crusher on ground'
);
assert.equal(
  runnerHitsVerticalCylinder(0.4, 0, 0, tiny, 0, 0, 1.38, 0, 0.45),
  true,
  'Tiny Squad hits barrel cylinder on ground'
);
assert.equal(
  runnerHitsBox(0, 0, 0, tiny, 0, 0, 2.48, 0, 1.9, 0.22),
  true,
  'Tiny Squad hits smash_wall on ground'
);

// 5. Tiny Squad vs low_laser: Ducks beam in middle, STILL hits wooden side posts!
assert.equal(
  runnerHitsHorizontalBar(0, 0.08, 0, tiny, -1.9, 0, 1.9, 0, 1.38, 0.14),
  false,
  'Tiny Squad running at y<=0.08 ducks cleanly beneath low_laser beam'
);
assert.equal(
  runnerHitsVerticalCylinder(-1.9, 0, 0, tiny, -1.9, 0, 2.05, 0, 0.24),
  true,
  'Tiny Squad still collides with solid low_laser wooden totem post'
);

// 6. Combined Tiny + Giant Head visually overlaps laser beam (1.24..1.52m) -> hits!
const tinyBigHead = getRunnerCollider(makeTraits('tiny_mini', 'giant_head'));
assert.equal(
  runnerHitsHorizontalBar(0, 0, 0, tinyBigHead, -1.9, 0, 1.9, 0, 1.38, 0.14),
  true,
  'Tiny + Giant Head oversized head hits low_laser beam matching visual height'
);

// 7. Pendulum at swung peak (y = 2.17m) hits tall / jumping runners mid-air (fixed old 1.85 cutoff)
assert.equal(
  runnerHitsSphere(0, 1.95, 0, defaults, 0, 2.17, 0, 0.75),
  true,
  'Jumping runner overlapping swung pendulum ball above 1.85m still hits accurately'
);
assert.equal(
  runnerHitsSphere(0, 0, 0, noodle, 0, 2.17, 0, 0.75),
  true,
  'Tall Noodle Legs runner reaches swung pendulum at y=2.17m'
);

// 8. Spring jump height cleanly clears low hazards when above them
assert.equal(
  runnerHitsHorizontalBar(0, 1.35, 0, defaults, -1.75, 0, 1.75, 0, 0.92, 0.3),
  false,
  'High jump (y=1.35) clears sweeper bar cleanly'
);
assert.equal(
  runnerHitsHorizontalBar(0, 1.65, 0, defaults, -1.9, 0, 1.9, 0, 1.38, 0.14),
  false,
  'High jump (y=1.65) clears low_laser beam cleanly'
);

// 9. Worst-case Rocket Boots + Boost Pad substep displacement never skips thin barriers
const maxSpeed = 13.5 * Math.max(rocketTraits.speedMult, 1.65);
const maxRawDt = 0.05;
const substeps = Math.min(5, Math.max(1, Math.ceil((maxSpeed * maxRawDt) / 0.24)));
const stepDist = (maxSpeed * maxRawDt) / substeps;
assert.ok(stepDist < 0.24, `Max substep travel (${stepDist.toFixed(3)}m) must stay under thinnest collider depth`);

// 10. Launch ramp parabola stays inside tower & courtyard bounds across Lv.1, Lv.6 & Lv.15
for (const lvl of [1, 6, 15]) {
  for (let idx = 0; idx < 4; idx++) {
    const { upY, fwdZ } = computeLaunchVelocity(lvl, 1.0, idx, 0.5, 0.5);
    const speed = -fwdZ;
    const tTower = 18.5 / speed;
    const yAtTower = 4.6 + upY * tTower - 0.5 * 24 * tTower * tTower;
    const tGround = (upY + Math.sqrt(upY * upY + 2 * 24 * 4.6)) / 24;
    const rangeZ = speed * tGround;
    assert.ok(yAtTower <= 5.5, `Lv.${lvl} idx=${idx} yAtTower (${yAtTower.toFixed(2)}m) must not soar over 6m tower`);
    assert.ok(rangeZ >= 12 && rangeZ <= 36, `Lv.${lvl} idx=${idx} landing (${rangeZ.toFixed(2)}m) must stay inside courtyard pins/bonus pads`);
  }
}

// 11. Playgama Bridge v2 event-driven Rewarded & Interstitial SDK tests
function createMockBridge(eventsToEmit: string[], stateEventName = 'rewarded_state_changed'): PlaygamaBridgeSDK {
  const listeners = new Map<string, Array<(state: string) => void>>();
  return {
    EVENT_NAME: {
      REWARDED_STATE_CHANGED: 'rewarded_state_changed',
      INTERSTITIAL_STATE_CHANGED: 'interstitial_state_changed'
    },
    advertisement: {
      on: (ev, cb) => {
        const list = listeners.get(ev) ?? [];
        list.push(cb);
        listeners.set(ev, list);
      },
      off: (ev, cb) => {
        const list = listeners.get(ev) ?? [];
        listeners.set(ev, list.filter((x) => x !== cb));
      },
      showRewarded: () => {
        setTimeout(() => {
          for (const s of eventsToEmit) {
            (listeners.get(stateEventName) ?? []).forEach((fn) => fn(s));
          }
        }, 5);
        return undefined; // Playgama Bridge v2 returns undefined!
      },
      showInterstitial: () => {
        setTimeout(() => {
          for (const s of eventsToEmit) {
            (listeners.get('interstitial_state_changed') ?? []).forEach((fn) => fn(s));
          }
        }, 5);
        return undefined;
      }
    }
  };
}

assert.equal(
  await awaitPlaygamaRewarded(createMockBridge(['loading', 'opened', 'rewarded', 'closed']), 'double_coins'),
  true,
  'Rewarded ad returning undefined from showRewarded() MUST resolve true when rewarded_state_changed emits rewarded->closed'
);
assert.equal(
  await awaitPlaygamaRewarded(createMockBridge(['loading', 'opened', 'closed']), 'double_coins'),
  false,
  'Rewarded ad closed early without rewarded state MUST resolve false'
);
assert.equal(
  await awaitPlaygamaRewarded(createMockBridge(['loading', 'failed']), 'start_x3'),
  false,
  'Failed rewarded ad MUST resolve false cleanly'
);
await awaitPlaygamaInterstitial(createMockBridge(['loading', 'opened', 'closed']), 'stage_clear');

console.log('ALL COLLISION, LAUNCH TRAJECTORY & PLAYGAMA SDK EVENT CHECKS PASSED!');
