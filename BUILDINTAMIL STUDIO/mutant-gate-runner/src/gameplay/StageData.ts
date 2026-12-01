import { GateOptionSpec, GatePairSpec, HazardSpec, StageBiome, StageSpec } from '../types';

const BIOMES: StageBiome[] = [
  { name: 'Sunlit Clover Valley', skyTop: '#569cd6', skyBottom: '#e9f2db', trackColor: '#dfd2b8', stripeColor: '#f4c44e', trimColor: '#7eb77f' },
  { name: 'Sakura Blossom Terrace', skyTop: '#719ad4', skyBottom: '#f7dce5', trackColor: '#e8dbd0', stripeColor: '#ee7b9d', trimColor: '#f3b0c4' },
  { name: 'Amber Autumn Ridge', skyTop: '#d47446', skyBottom: '#fbe3b5', trackColor: '#d4b795', stripeColor: '#f6ad3b', trimColor: '#e89d4e' },
  { name: 'Starlight Lantern Festival', skyTop: '#2c3869', skyBottom: '#aba0d1', trackColor: '#948ea9', stripeColor: '#fbbf24', trimColor: '#7968a6' }
];

const MUTANT_GATES: GateOptionSpec[] = [
  { kind: 'mutate', label: 'GIANT HEAD', sublabel: '3x BONK MASS', colorHex: '#3d7a8a', mutation: 'giant_head' },
  { kind: 'mutate', label: 'NOODLE LEGS', sublabel: 'MEGA BOUNCE', colorHex: '#5ca96c', mutation: 'noodle_legs' },
  { kind: 'mutate', label: 'MEGA SUMO', sublabel: 'CRUSH WALLS', colorHex: '#d97724', mutation: 'mega_sumo' },
  { kind: 'mutate', label: 'RUBBER BONES', sublabel: 'PINBALL CHAOS', colorHex: '#d96b70', mutation: 'rubber_bones' },
  { kind: 'mutate', label: 'TINY SQUAD', sublabel: 'DODGE EASY', colorHex: '#7b6ba8', mutation: 'tiny_mini' },
  { kind: 'mutate', label: 'COIN MAGNET', sublabel: 'CHARM PULL', colorHex: '#457b9d', mutation: 'magnetic' },
  { kind: 'mutate', label: 'ROCKET BOOTS', sublabel: 'TURBO SPRINT', colorHex: '#c94a38', mutation: 'rocket_boots' }
];

const GOOD_COUNT_GATES: GateOptionSpec[] = [
  { kind: 'count', label: '+3 CLONES', sublabel: 'SQUAD UP!', colorHex: '#52946b', op: 'add', value: 3 },
  { kind: 'count', label: '+5 CLONES', sublabel: 'PACK IT IN!', colorHex: '#3f8f63', op: 'add', value: 5 },
  { kind: 'count', label: 'x2 CLONES', sublabel: 'DOUBLE TROUBLE', colorHex: '#4e9178', op: 'mul', value: 2 },
  { kind: 'count', label: 'x3 CLONES', sublabel: 'CROWD SURGE!', colorHex: '#2f7f67', op: 'mul', value: 3 },
  { kind: 'count', label: 'x4 CLONES', sublabel: 'ARMY MODE!', colorHex: '#2c6e63', op: 'mul', value: 4 }
];

const TRAP_GATES: GateOptionSpec[] = [
  { kind: 'trap', label: '-3 CLONES', sublabel: 'OOF!', colorHex: '#c94a38', op: 'sub', value: 3 },
  { kind: 'trap', label: '÷ 2 SQUAD', sublabel: 'HALF GONE!', colorHex: '#b3392e', op: 'div', value: 2 },
  { kind: 'trap', label: 'ICE FEET', sublabel: 'SLIPPERY!', colorHex: '#c94a38', trapType: 'slippery' }
];

const MYSTERY_GATE: GateOptionSpec = {
  kind: 'mystery',
  label: '? MYSTERY ?',
  sublabel: 'LUCKY SPIN!',
  colorHex: '#8d6aa8'
};

function seededRandom(seed: number): () => number {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function buildStageSpec(stageNumber: number): StageSpec {
  const rand = seededRandom(stageNumber + 17);
  const biome = BIOMES[(stageNumber - 1) % BIOMES.length];
  // Longer, richer stages (~185m..310m) so every run has exciting obstacle variety & synergy combos
  const length = Math.min(310, 175 + stageNumber * 10);

  const gates: GatePairSpec[] = [];
  const hazards: HazardSpec[] = [];
  const coinArcs: StageSpec['coinArcs'] = [];

  const gateCount = Math.min(10, 5 + Math.floor(stageNumber * 0.7));
  const spacing = (length - 28) / gateCount;

  for (let i = 0; i < gateCount; i++) {
    const z = -(18 + i * spacing);
    const mutantPoolIdx = Math.floor(rand() * MUTANT_GATES.length);
    const mutantGate = MUTANT_GATES[mutantPoolIdx];

    const countPoolIdx = Math.min(GOOD_COUNT_GATES.length - 1, Math.floor(rand() * (2 + Math.min(3, Math.floor(stageNumber / 2)))));
    const goodCountGate = GOOD_COUNT_GATES[countPoolIdx];

    let left: GateOptionSpec;
    let right: GateOptionSpec;

    if (i === 0) {
      // Stage opener always gives an exciting instant choice: Mutant vs Clones!
      left = mutantGate;
      right = goodCountGate;
    } else if (i === gateCount - 1 && rand() > 0.35) {
      // Late-stage tempting Mystery Gate opposite a safe boost!
      left = rand() > 0.5 ? MYSTERY_GATE : goodCountGate;
      right = left === MYSTERY_GATE ? goodCountGate : MYSTERY_GATE;
    } else if (i % 2 === 1 && rand() > 0.35) {
      const trap = TRAP_GATES[Math.floor(rand() * TRAP_GATES.length)];
      if (rand() > 0.5) {
        left = mutantGate;
        right = trap;
      } else {
        left = trap;
        right = goodCountGate;
      }
    } else {
      const secondMutant = MUTANT_GATES[(mutantPoolIdx + 2) % MUTANT_GATES.length];
      left = rand() > 0.5 ? mutantGate : goodCountGate;
      right = left === mutantGate ? goodCountGate : secondMutant;
    }

    gates.push({ z, left, right });

    // Place varied interactive obstacles & bonus coin trails between gates
    const midZ = z - spacing * 0.48;
    if (midZ > -(length - 14)) {
      const laneX = (rand() - 0.5) * 3.8;
      const encounterPattern = (stageNumber + i) % 6;

      if (encounterPattern === 0) {
        // Bouncy Spring Pad launching squad into a floating coin ring (plus optional low laser ahead!)
        hazards.push({ z: midZ + 2.0, type: 'spring_jump', x: laneX * 0.65, speed: 1 });
        if (stageNumber >= 2) {
          hazards.push({ z: midZ - 3.5, type: 'low_laser', x: laneX * 0.65, speed: 1, width: 3.6 });
        }
      } else if (encounterPattern === 1) {
        // Destructible Twin Lane Wall: Thin Glass on one side vs Cracked Brick (bonus for Sumo / 6+ squad) on the other!
        const glassLeft = rand() > 0.5;
        hazards.push({ z: midZ, type: 'smash_wall', x: glassLeft ? -2.2 : 2.2, speed: 0, width: 3.8, variant: 'glass' });
        hazards.push({ z: midZ, type: 'smash_wall', x: glassLeft ? 2.2 : -2.2, speed: 0, width: 3.8, variant: 'brick' });
      } else if (encounterPattern === 2) {
        // Angry Sliding Crusher weaving across the track
        hazards.push({
          z: midZ,
          type: 'sliding_crusher',
          x: 0,
          speed: 1.9 + Math.min(2.1, stageNumber * 0.16),
          width: 2.5
        });
      } else if (encounterPattern === 3) {
        // Rotating Sweeper (becomes Twin Sweepers on Stage 3+!)
        if (stageNumber >= 3) {
          hazards.push({
            z: midZ,
            type: 'sweeper',
            x: -2.1,
            speed: 2.2 + Math.min(1.6, stageNumber * 0.12),
            width: 3.0
          });
          hazards.push({
            z: midZ,
            type: 'sweeper',
            x: 2.1,
            speed: -(2.2 + Math.min(1.6, stageNumber * 0.12)),
            width: 3.0
          });
        } else {
          hazards.push({
            z: midZ,
            type: 'sweeper',
            x: laneX * 0.45,
            speed: (2.1 + Math.min(2.0, stageNumber * 0.14)) * (rand() > 0.5 ? 1 : -1),
            width: 3.5
          });
        }
      } else if (encounterPattern === 4) {
        // Swinging Wrecking Ball OR Low Laser Limbo Gate + Boost Pad
        if (rand() > 0.4) {
          hazards.push({
            z: midZ,
            type: 'pendulum',
            x: laneX * 0.5,
            speed: 2.3 + Math.min(1.6, stageNumber * 0.1)
          });
        } else {
          hazards.push({ z: midZ, type: 'low_laser', x: laneX * 0.6, speed: 1, width: 3.8 });
          hazards.push({ z: midZ + 3.2, type: 'boost_pad', x: -laneX * 0.6, speed: 1 });
        }
      } else {
        // Explosive Barrel Stash + Speed Boost Pad on opposite lane
        hazards.push({ z: midZ, type: 'barrel_cluster', x: laneX >= 0 ? 1.9 : -1.9, speed: 0 });
        hazards.push({ z: midZ, type: 'boost_pad', x: laneX >= 0 ? -2.0 : 2.0, speed: 1 });
      }

      const cX1 = (rand() - 0.5) * 5.0;
      const cX2 = (rand() - 0.5) * 5.0;
      coinArcs.push({
        zStart: z - 4,
        zEnd: midZ + 3,
        xStart: cX1,
        xEnd: cX2,
        count: 5
      });
    }
  }

  const towerStyles: StageSpec['towerStyle'][] = ['jenga_pins', 'barrel_fort', 'glass_pyramid', 'mega_alley'];
  const towerStyle = towerStyles[(stageNumber - 1) % towerStyles.length];

  return {
    stageNumber,
    length,
    biome,
    gates,
    hazards,
    coinArcs,
    towerStyle
  };
}
