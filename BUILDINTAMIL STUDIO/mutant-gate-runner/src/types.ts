export type PlatformTarget = 'standalone' | 'playgama' | 'youtube' | 'crazygames';

export type GamePhase = 'ready' | 'running' | 'ramp' | 'tower' | 'wipeout' | 'results';

export type MutationId =
  | 'giant_head'
  | 'noodle_legs'
  | 'mega_sumo'
  | 'rubber_bones'
  | 'tiny_mini'
  | 'magnetic'
  | 'rocket_boots';

export type SkinId = 'jelly' | 'banana' | 'astro' | 'bot' | 'ninja';

export const SKIN_CATALOG: ReadonlyArray<{ id: SkinId; label: string; cost: number }> = [
  { id: 'jelly', label: 'Spirit', cost: 0 },
  { id: 'banana', label: 'Aviator', cost: 150 },
  { id: 'astro', label: 'Stargazer', cost: 300 },
  { id: 'bot', label: 'Automaton', cost: 450 },
  { id: 'ninja', label: 'Courier', cost: 650 }
];

export interface SquadTraits {
  headScale: number;
  legScale: number;
  torsoScale: number;
  overallScale: number;
  massMult: number;
  restitution: number;
  speedMult: number;
  magnetic: boolean;
  rocketBoots: boolean;
  slippery: boolean;
  humanMeteor: boolean;
  appliedMutations: MutationId[];
  activeLabels: string[];
  synergyLabels: string[];
}

export interface PlayerSave {
  stage: number;
  coins: number;
  startSquadLevel: number;
  launchPowerLevel: number;
  coinMultLevel: number;
  unlockedSkins: SkinId[];
  selectedSkin: SkinId;
  muted: boolean;
  runsCompleted: number;
  discoveredSynergies: string[];
  stageStars: Record<number, number>;
  crateProgress: number;
}

export interface GateOptionSpec {
  kind: 'count' | 'mutate' | 'trap' | 'mystery';
  label: string;
  sublabel: string;
  colorHex: string;
  op?: 'add' | 'mul' | 'sub' | 'div';
  value?: number;
  mutation?: MutationId;
  trapType?: 'tiny_head' | 'slippery';
}

export interface GatePairSpec {
  z: number;
  left: GateOptionSpec;
  right: GateOptionSpec;
}

export type HazardType =
  | 'sweeper'
  | 'pendulum'
  | 'boost_pad'
  | 'spring_jump'
  | 'sliding_crusher'
  | 'smash_wall'
  | 'low_laser'
  | 'barrel_cluster';

export interface HazardSpec {
  z: number;
  type: HazardType;
  x: number;
  speed: number;
  width?: number;
  variant?: 'glass' | 'brick';
}

export interface StageBiome {
  name: string;
  skyTop: string;
  skyBottom: string;
  trackColor: string;
  stripeColor: string;
  trimColor: string;
}

export interface StageSpec {
  stageNumber: number;
  length: number;
  biome: StageBiome;
  gates: GatePairSpec[];
  hazards: HazardSpec[];
  coinArcs: Array<{ zStart: number; zEnd: number; xStart: number; xEnd: number; count: number }>;
  towerStyle: 'jenga_pins' | 'barrel_fort' | 'glass_pyramid' | 'mega_alley';
}
