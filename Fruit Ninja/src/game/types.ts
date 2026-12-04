export type GameMode = 'classic' | 'arcade' | 'zen';
export type FailReason = 'bomb' | 'lives' | 'time' | null;

export type ParticleShape =
  | 'circle'
  | 'petal'
  | 'starburst'
  | 'leaf'
  | 'orb'
  | 'shard'
  | 'diamond'
  | 'crescent';

export type PowerFruitKind = 'frost' | 'frenzy' | 'double' | 'lotus';

export type BladeId =
  | 'morning_mist'
  | 'sakura_petal'
  | 'bamboo_jade'
  | 'sunset_ember'
  | 'moonlit_star'
  | 'prism_gust';

export interface BladeSpec {
  id: BladeId;
  name: string;
  cost: number;
  description: string;
  outerRgb: [number, number, number];
  innerRgb: [number, number, number];
  tipRgb: [number, number, number];
  previewHex: string;
  particleShape: ParticleShape;
  rainbow?: boolean;
}

export interface MissionDef {
  id: string;
  title: string;
  metric: 'slices' | 'perfects' | 'combo' | 'special' | 'score_run';
  target: number;
  rewardPetals: number;
}

export interface MissionProgress {
  id: string;
  progress: number;
  completed: boolean;
}

export interface PlayerSaveData {
  classicBest: number;
  arcadeBest: number;
  zenBest: number;
  petals: number;
  unlockedBlades: BladeId[];
  selectedBlade: BladeId;
  hapticsEnabled: boolean;
  qualityMode: 'auto' | 'high' | 'smooth';
  totalSlices: number;
  missions: MissionProgress[];
  unlockedAchievements: string[];
  lastDailyClaimDay?: string;
  dailyStreak?: number;
}

export interface LeaderboardRow {
  rank: number;
  name: string;
  score: number;
  isCurrentPlayer?: boolean;
}
