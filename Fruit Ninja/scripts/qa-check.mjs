import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {getStrings, resolveSupportedLanguage} from '../src/game/i18n.ts';
import {
  canSpawnSideFruit,
  computeEarlyPaceScale,
  computeFruitSpawnKinematics,
  computeLaneFractions,
  computeNextWaveInterval,
  computeWaveFruitCount,
  getEffectiveGravity,
  getMaxAirborneCap,
  getMaxFrenzyAirborneCap,
  getResponsiveEntityScale,
  shouldDeductLifeOnMiss,
  shouldHoldWaveSpawn,
  stepFrenzyLifecycle,
} from '../src/game/physicsAndRules.ts';

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const constantsSrc = fs.readFileSync(path.join(root, 'src/constants.ts'), 'utf8');
const bridgeConfig = JSON.parse(
  fs.readFileSync(path.join(root, 'public/playgama-bridge-config.json'), 'utf8'),
);

let passedCount = 0;
function check(name, fn) {
  fn();
  passedCount++;
  console.log(`PASS: ${name}`);
}

check('Config & Version Integrity (v1.2.3, 5 lives, gentle gravity, conductor constants)', () => {
  assert.equal(pkg.version, '1.2.3');
  assert.match(constantsSrc, /export const GAME_VERSION = '1\.2\.3';/);
  assert.match(constantsSrc, /startingLives:\s*\{\s*value:\s*5,/);
  assert.match(constantsSrc, /gravity:\s*\{\s*value:\s*620,/);
  assert.match(constantsSrc, /spawnIntervalSec:\s*\{\s*value:\s*2\.3,/);
  assert.match(constantsSrc, /export const FRENZY_BURST_SEC = 5\.0;/);
  assert.match(constantsSrc, /export const FRENZY_COOLDOWN_SEC = 2\.6;/);
  assert.match(constantsSrc, /export const LOTUS_COOLDOWN_SEC = 1\.6;/);
  assert.match(constantsSrc, /export const LIFE_RECOVERY_SCORE_INTERVAL = 150;/);
  assert.match(constantsSrc, /export const GARDEN_GUST_WAVE_EVERY = 6;/);
});

check('Localization matches 5 lives with zero stale 3-lives labels', () => {
  assert.equal(resolveSupportedLanguage('en-US'), 'en');
  assert.equal(resolveSupportedLanguage('ru-RU'), 'ru');
  assert.equal(resolveSupportedLanguage('es-MX'), 'es');
  assert.match(getStrings('en').classicSub, /5 Lives/);
  assert.match(getStrings('ru').classicSub, /5 жизней/);
  assert.match(getStrings('es').classicSub, /5 Vidas/);
  for (const lang of ['en', 'ru', 'es']) {
    const joined = JSON.stringify(getStrings(lang));
    assert.doesNotMatch(joined, /3 Lives|3 жизни|3 Vidas/);
  }
});

check('Frenzy & Lotus shielded bonus fruits NEVER deduct Classic lives', () => {
  const frenzyBonusFruit = {
    isBomb: false,
    kind: 'apple',
    peakReached: true,
    noLifeLoss: true,
  };
  assert.equal(shouldDeductLifeOnMiss(frenzyBonusFruit, 'classic', 0), false);
  assert.equal(shouldDeductLifeOnMiss(frenzyBonusFruit, 'classic', 2.6), false);

  const regularFruit = {
    isBomb: false,
    kind: 'peach',
    peakReached: true,
    noLifeLoss: false,
  };
  assert.equal(shouldDeductLifeOnMiss(regularFruit, 'classic', 1.2), false);
  assert.equal(shouldDeductLifeOnMiss(regularFruit, 'classic', 0), true);
  assert.equal(shouldDeductLifeOnMiss(regularFruit, 'arcade', 0), false);
  assert.equal(shouldDeductLifeOnMiss(regularFruit, 'zen', 0), false);
  assert.equal(
    shouldDeductLifeOnMiss({isBomb: true, kind: 'apple', peakReached: true}, 'classic', 0),
    false,
  );
});

check('Lane distribution fans items across screen without stacking on one coordinate', () => {
  const lanes = computeLaneFractions(4, () => 0.5);
  assert.equal(lanes.length, 4);
  const sorted = [...lanes].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(sorted[i] - sorted[i - 1] >= 0.12, `Lanes too close: ${sorted}`);
  }
  assert.ok(sorted[0] >= 0.16 && sorted[sorted.length - 1] <= 0.84);
});

check('Unified Wave Conductor blocks waves during Frenzy, Cooldown, Lotus, Queue, & Saturation', () => {
  const base = {
    frenzyTimer: 0,
    frenzyCooldownTimer: 0,
    hasLotusActive: false,
    lotusCooldownTimer: 0,
    pendingQueueCount: 0,
    activeNormalCount: 2,
    maxAirborneCap: 5,
  };
  assert.equal(shouldHoldWaveSpawn(base), false);
  assert.equal(shouldHoldWaveSpawn({...base, frenzyTimer: 2.0}), true);
  assert.equal(shouldHoldWaveSpawn({...base, frenzyCooldownTimer: 1.0}), true);
  assert.equal(shouldHoldWaveSpawn({...base, hasLotusActive: true}), true);
  assert.equal(shouldHoldWaveSpawn({...base, lotusCooldownTimer: 0.8}), true);
  assert.equal(shouldHoldWaveSpawn({...base, pendingQueueCount: 2}), true);
  assert.equal(shouldHoldWaveSpawn({...base, activeNormalCount: 5}), true);
});

check('Early wave pacing, no early side-throws, & slow mobile/desktop physics', () => {
  assert.equal(canSpawnSideFruit('classic', 0, 0), false);
  assert.equal(canSpawnSideFruit('classic', 10, 15), false);
  assert.equal(canSpawnSideFruit('classic', 14, 15), false);
  assert.equal(canSpawnSideFruit('classic', 14, 20), true);
  assert.ok(computeEarlyPaceScale(0) < 0.8);
  assert.equal(computeEarlyPaceScale(12), 1.0);
  assert.ok(computeWaveFruitCount('classic', 0.5, 0, false, () => 0.99) <= 2);
  assert.equal(computeWaveFruitCount('classic', 120, 400, true, () => 0.5), 4);
  assert.equal(computeWaveFruitCount('classic', 120, 400, true, () => 0.1), 5);
  assert.ok(computeNextWaveInterval('classic', 2.3, 0, 1, () => 0) >= 2.5);

  const viewports = [
    {name: 'Small Mobile Portrait', vw: 360, vh: 640},
    {name: 'Mobile Portrait', vw: 390, vh: 844},
    {name: 'Mobile Landscape', vw: 844, vh: 390},
    {name: 'Desktop HD', vw: 1280, vh: 720},
  ];

  for (const vp of viewports) {
    const scale = getResponsiveEntityScale(vp.vw, vp.vh);
    assert.ok(scale >= 0.86 && scale <= 1.3, `${vp.name} scale=${scale}`);
    const grav = getEffectiveGravity(620, vp.vh);
    assert.ok(grav <= 651 && grav >= 384, `${vp.name} grav=${grav}`);

    for (const side of ['left', 'right', undefined]) {
      const kin = computeFruitSpawnKinematics({
        vw: vp.vw,
        vh: vp.vh,
        entityW: 100 * scale,
        entityH: 100 * scale,
        baseGravity: 620,
        fromSide: side,
        laneFraction: side ? undefined : 0.5,
        rand: () => 0.5,
      });
      assert.ok(kin.vy < 0);
      if (side) {
        const maxExpectedVx = Math.min(300, vp.vw * 0.42);
        assert.ok(Math.abs(kin.vx) <= maxExpectedVx + 0.001);
      }
      const timeToPeak = Math.abs(kin.vy) / kin.gravity;
      const peakY = kin.y - (kin.vy * kin.vy) / (2 * kin.gravity);
      assert.ok(peakY >= 0 && peakY < vp.vh * 0.45);
      const fallTime = Math.sqrt((2 * Math.max(100, vp.vh + 60 - peakY)) / kin.gravity);
      const totalAirTime = (timeToPeak + fallTime) / (side ? 1 : computeEarlyPaceScale(0));
      assert.ok(totalAirTime >= 1.85, `${vp.name} airtime too brief: ${totalAirTime.toFixed(2)}s`);
    }
  }
});

check('Full 5-Minute (300s / 18,000-frame) Stress Simulation: zero crowding on Mobile & Desktop', () => {
  // Deterministic PRNG for repeatable 5-minute stress test
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const vp of [
    {name: 'Mobile Portrait 390x844', vw: 390, vh: 844, expectedMaxNormal: 6, expectedMaxTotal: 8},
    {name: 'Mobile Landscape 844x390', vw: 844, vh: 390, expectedMaxNormal: 6, expectedMaxTotal: 8},
    {name: 'Desktop 1280x720', vw: 1280, vh: 720, expectedMaxNormal: 8, expectedMaxTotal: 10},
  ]) {
    const dt = 1 / 60;
    let elapsedSec = 0;
    let score = 0;
    let lives = 5;
    let lifeBandClaimed = 0;
    let waveCount = 0;
    let waveTimer = 0.55;
    let frenzyTimer = 0;
    let frenzyCooldown = 0;
    let frenzyWaveTimer = 0;
    let frostTimer = 0;
    let lotusTimer = 42;
    let lotusCooldown = 0;
    let lotusActiveTimer = 0;
    let nextFrenzyAt = 24;
    let nextFrostAt = 16;
    let missedGrace = 0;
    let altSide = 'left';
    let peakNormalItems = 0;
    let peakTotalItems = 0;
    let lastWaveAt = 0;
    let maxWaveGap = 0;
    let emptyScreenRun = 0;
    let maxEmptyScreenSec = 0;
    let gustWavesSeen = 0;
    let lifeRecoveryEvents = 0;
    let missedFrenzyBonusDrops = 0;

    const pending = [];
    const items = [];

    const spawnItem = (opts) => {
      const kin = computeFruitSpawnKinematics({
        vw: vp.vw,
        vh: vp.vh,
        entityW: 96,
        entityH: 96,
        baseGravity: 620,
        fromSide: opts.fromSide,
        laneFraction: opts.laneFraction,
        rand,
      });
      items.push({
        isBomb: Boolean(opts.isBomb),
        kind: opts.kind ?? 'apple',
        noLifeLoss: Boolean(opts.noLifeLoss),
        willPlayerSlice: !opts.isBomb && (!opts.noLifeLoss || rand() < 0.6),
        x: kin.x,
        y: kin.y,
        vx: kin.vx,
        vy: kin.vy,
        gravity: kin.gravity,
        peakReached: false,
      });
    };

    // Simulate full 300 seconds (5 minutes)
    for (let frame = 0; frame < 300 * 60; frame++) {
      elapsedSec += dt;
      frostTimer = Math.max(0, frostTimer - dt);
      lotusCooldown = Math.max(
        0,
        lotusCooldown - dt * (items.length === 0 ? 3.2 : 1.0),
      );
      missedGrace = Math.max(0, missedGrace - dt);

      // Periodic power-ups during 5-min run
      if (elapsedSec >= nextFrenzyAt && frenzyTimer <= 0 && frenzyCooldown <= 0) {
        nextFrenzyAt += 38;
        frenzyTimer = 5.0;
        frenzyWaveTimer = 0.05;
        pending.length = 0;
        for (const it of items) if (!it.isBomb) it.noLifeLoss = true;
      }
      if (elapsedSec >= nextFrostAt && frostTimer <= 0) {
        nextFrostAt += 31;
        frostTimer = 5.0;
      }
      if (frenzyTimer <= 0 && frenzyCooldown <= 0 && lotusActiveTimer <= 0 && lotusCooldown <= 0) {
        lotusTimer -= dt;
        if (lotusTimer <= 0) {
          lotusActiveTimer = 4.2;
          lotusTimer = 44;
          pending.length = 0;
          for (const it of items) if (!it.isBomb) it.noLifeLoss = true;
        }
      }
      if (lotusActiveTimer > 0) {
        lotusActiveTimer = Math.max(0, lotusActiveTimer - dt);
        if (lotusActiveTimer === 0) {
          lotusCooldown = 1.6;
          missedGrace = Math.max(missedGrace, 1.6);
          waveTimer = Math.max(waveTimer, 0.5);
          for (const it of items) if (!it.isBomb) it.noLifeLoss = true;
        }
      }

      const fStep = stepFrenzyLifecycle({
        frenzyTimer,
        frenzyCooldownTimer: frenzyCooldown,
        frenzyWaveTimer,
        deltaTime: dt,
        cooldownDurationSec: 2.6,
        waveIntervalSec: 0.56,
        stageIsEmpty: items.length === 0,
      });
      frenzyTimer = fStep.nextFrenzyTimer;
      frenzyCooldown = fStep.nextFrenzyCooldownTimer;
      frenzyWaveTimer = fStep.nextFrenzyWaveTimer;
      if (fStep.justEndedFrenzy) {
        missedGrace = Math.max(missedGrace, 2.6);
        waveTimer = Math.max(waveTimer, 0.55);
        lotusTimer = Math.max(lotusTimer, 9.0);
      }

      const simDt = (frostTimer > 0 ? dt * 0.48 : dt) * computeEarlyPaceScale(elapsedSec);
      const holdMajor = fStep.holdNormalWaves || lotusActiveTimer > 0 || lotusCooldown > 0;

      if (pending.length > 0 && !holdMajor) {
        for (let i = pending.length - 1; i >= 0; i--) {
          pending[i].delay -= dt;
          if (pending[i].delay <= 0) {
            const entry = pending.splice(i, 1)[0];
            spawnItem(entry.opts);
          }
        }
      }

      if (fStep.spawnFrenzyPair) {
        const frenzyCap = getMaxFrenzyAirborneCap(vp.vw, vp.vh);
        const curCount = items.length;
        const room = frenzyCap - curCount;
        if (room >= 2) {
          spawnItem({fromSide: 'left', noLifeLoss: true});
          spawnItem({fromSide: 'right', noLifeLoss: true});
        } else if (room === 1) {
          spawnItem({fromSide: altSide, noLifeLoss: true});
          altSide = altSide === 'left' ? 'right' : 'left';
        }
      }

      const activeNormal = items.filter((it) => !it.noLifeLoss).length;
      const maxCap = getMaxAirborneCap(vp.vw, vp.vh, 'classic', frostTimer > 0);
      const holdWave = shouldHoldWaveSpawn({
        frenzyTimer,
        frenzyCooldownTimer: frenzyCooldown,
        hasLotusActive: lotusActiveTimer > 0,
        lotusCooldownTimer: lotusCooldown,
        pendingQueueCount: pending.length,
        activeNormalCount: activeNormal,
        maxAirborneCap: maxCap,
      });

      if (!holdWave) {
        const waveDt = items.length === 0 ? Math.max(simDt, dt * 1.25) : simDt;
        waveTimer -= waveDt;
        if (waveTimer <= 0) {
          waveCount++;
          const isGust = waveCount >= 6 && waveCount % 6 === 0;
          if (isGust) gustWavesSeen++;
          const roomAvailable = Math.max(1, maxCap - activeNormal);
          const rawCnt = computeWaveFruitCount('classic', elapsedSec, score, isGust, rand);
          const cnt = Math.min(rawCnt, roomAvailable);
          const lanes = computeLaneFractions(cnt, rand);
          for (let i = 0; i < cnt; i++) {
            const isBomb = !isGust && elapsedSec >= 12 && score >= 18 && rand() < 0.14;
            const opts = {
              isBomb,
              laneFraction: lanes[i],
              fromSide:
                !isGust && canSpawnSideFruit('classic', elapsedSec, score) && rand() < 0.11
                  ? (rand() < 0.5 ? 'left' : 'right')
                  : undefined,
            };
            if (i === 0) spawnItem(opts);
            else pending.push({delay: i * (isGust ? 0.12 : 0.14), opts});
          }
          maxWaveGap = Math.max(maxWaveGap, elapsedSec - lastWaveAt);
          lastWaveAt = elapsedSec;
          waveTimer = computeNextWaveInterval('classic', 2.3, score, elapsedSec, rand);
        }
      } else if (!holdMajor && activeNormal > Math.max(1, maxCap - 3)) {
        waveTimer = Math.max(0.22, waveTimer);
      }

      // Advance physics + simulate player slicing descending fruits (missing bombs & 35% of Frenzy fruits)
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.x += it.vx * simDt;
        it.y += it.vy * simDt + 0.5 * it.gravity * simDt * simDt;
        it.vy += it.gravity * simDt;
        if (it.vy > 0) it.peakReached = true;

        // Player slices non-bombs shortly after apex (leaving ~40% of Frenzy fruits unsliced to verify zero life loss!)
        if (it.willPlayerSlice && it.peakReached && it.vy > 90) {
          score += 2;
          const lifeBand = Math.floor(score / 150);
          if (lifeBand > lifeBandClaimed) {
            lifeBandClaimed = lifeBand;
            if (lives < 5) {
              lives++;
              lifeRecoveryEvents++;
            } else {
              score += 15;
            }
          }
          items.splice(i, 1);
          continue;
        }

        if (it.y > vp.vh + 110 && it.vy > 0) {
          if (it.noLifeLoss) missedFrenzyBonusDrops++;
          if (shouldDeductLifeOnMiss(it, 'classic', missedGrace)) {
            lives = Math.max(0, lives - 1);
          }
          items.splice(i, 1);
        }
      }

      // Simulate occasional mistake at 160s so +1 Life Bloom recovery gets exercised!
      if (frame === 160 * 60 && lives > 1) {
        lives--;
      }

      const normalNow = items.filter((it) => !it.noLifeLoss).length;
      peakNormalItems = Math.max(peakNormalItems, normalNow);
      peakTotalItems = Math.max(peakTotalItems, items.length);
      if (items.length === 0 && lotusActiveTimer <= 0 && pending.length === 0) {
        emptyScreenRun += dt;
        maxEmptyScreenSec = Math.max(maxEmptyScreenSec, emptyScreenRun);
      } else {
        emptyScreenRun = 0;
      }
    }

    assert.ok(
      peakNormalItems <= vp.expectedMaxNormal,
      `${vp.name} normal rush too crowded: ${peakNormalItems} > ${vp.expectedMaxNormal}`,
    );
    assert.ok(
      peakTotalItems <= vp.expectedMaxTotal,
      `${vp.name} total concurrent items too crowded: ${peakTotalItems} > ${vp.expectedMaxTotal}`,
    );
    assert.ok(missedFrenzyBonusDrops > 10, `${vp.name} should exercise missed frenzy drops`);
    assert.equal(lives, 5, `${vp.name} missed bonus drops cost lives or failed recovery! lives=${lives}`);
    assert.ok(gustWavesSeen >= 6, `${vp.name} too few Garden Gusts: ${gustWavesSeen}`);
    assert.ok(lifeRecoveryEvents >= 1, `${vp.name} should trigger +1 Life Bloom recovery`);
    assert.ok(score >= 420, `${vp.name} 5-min score progression too low: ${score}`);
    assert.ok(
      maxEmptyScreenSec <= 3.5,
      `${vp.name} dead airtime too long: ${maxEmptyScreenSec.toFixed(2)}s`,
    );
    console.log(
      `   [${vp.name}] 5m stats: score=${score}, peakNormal=${peakNormalItems}, peakTotal=${peakTotalItems}, gusts=${gustWavesSeen}, frenzyMissedSafe=${missedFrenzyBonusDrops}, maxEmpty=${maxEmptyScreenSec.toFixed(2)}s, maxNormalGap=${maxWaveGap.toFixed(1)}s`,
    );
  }
});

check('Playgama Bridge Config SaaS leaderboards & placements intact', () => {
  assert.equal(bridgeConfig.saas?.publicToken, 'cmx4of9yl05kckp0hqtkq5acb');
  const ids = (bridgeConfig.leaderboards || []).map((lb) => lb.id);
  assert.deepEqual(ids.sort(), ['arcade_best', 'classic_best', 'zen_best']);
});

console.log(`\nALL ${passedCount} Q/A CHECKS PASSED CLEANLY.`);
