export type EnemyKind =
  | 'street_brawler'
  | 'neon_gunner'
  | 'roof_ninja'
  | 'heavy_riot_enforcer'
  | 'kala_cheetah'
  | 'iron_rhino'
  | 'viper_queen'
  | 'don_kaal';

export type CrateDrop = 'chai' | 'ammo' | 'weapon' | 'vitality' | 'knife';
export type PickupKind = 'ammo' | 'weapon' | 'chai' | 'vitality' | 'knife';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  oneWay?: boolean;
  isWall?: boolean;
  style?: string;
  moveX?: number;
  moveY?: number;
  speed?: number;
}

export interface HazardDef {
  id: string;
  kind: 'toxic' | 'laser' | 'fire';
  x: number;
  y: number;
  width: number;
  height: number;
  period?: number;
  activeRatio?: number;
  cycleSec?: number;
  phaseOffset?: number;
}

export interface StagePropDef {
  id: string;
  kind:
    | 'streetlamp'
    | 'market_stall'
    | 'neon_sign'
    | 'fire_barrel'
    | 'metro_arch'
    | 'dock_container'
    | 'tower_pillar'
    | 'banner';
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  tint?: string;
}

export interface CrateDef {
  id: string;
  x: number;
  y: number;
  drop: CrateDrop;
}

export interface PickupSpawnDef {
  kind: PickupKind;
  x: number;
  y: number;
}

export interface EnemySpawnDef {
  kind: EnemyKind;
  x: number;
  y: number;
  patrolMinX?: number;
  patrolMaxX?: number;
}

export interface AmbushZoneDef {
  triggerX: number;
  arenaMinX: number;
  arenaMaxX: number;
  spawns: EnemySpawnDef[];
}

export interface BossZoneDef {
  triggerX: number;
  arenaMinX: number;
  arenaMaxX: number;
  bossKind: EnemyKind;
  bossName: string;
  bossTitle: string;
  spawnX: number;
  spawnY: number;
  hpScale?: number;
  auraHex?: string;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  bgKey:
    | 'bg_neon_market'
    | 'bg_metro_construction'
    | 'bg_subway_docks'
    | 'bg_kaal_penthouse';
  accentHex: string;
  billboardText: string;
  worldWidth: number;
  worldHeight: number;
  spawn: {x: number; y: number};
  platforms: PlatformDef[];
  hazards: HazardDef[];
  stageProps?: StagePropDef[];
  crates: CrateDef[];
  pickups: PickupSpawnDef[];
  enemies: EnemySpawnDef[];
  ambush: AmbushZoneDef;
  boss: BossZoneDef;
  raniCage?: {x: number; y: number};
}

export const LEVELS: LevelDef[] = [
  // ==========================================================
  // ZONE 1: GOLDEN MARKET -> BOSS: KALA CHEETAH
  // ==========================================================
  {
    id: 1,
    name: 'ZONE 1: GOLDEN MARKET',
    subtitle: 'Market',
    bgKey: 'bg_neon_market',
    accentHex: '#f59e0b',
    billboardText: 'GOLDEN BAZAAR · DISTRICT 01',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 180, y: 500},
    platforms: [
      {id: 'l1_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l1_p1', x: 420, y: 492, width: 220, height: 24, oneWay: true},
      {id: 'l1_p2', x: 845, y: 472, width: 260, height: 24, oneWay: true},
      {id: 'l1_p3', x: 1410, y: 484, width: 230, height: 24, oneWay: true},
      {id: 'l1_p4', x: 1930, y: 472, width: 245, height: 24, oneWay: true},
      {id: 'l1_p5', x: 2410, y: 486, width: 220, height: 24, oneWay: true},
      {id: 'l1_b1', x: 2940, y: 474, width: 210, height: 24, oneWay: true},
      {id: 'l1_b2', x: 3440, y: 474, width: 210, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l1_h_fire1', kind: 'fire', x: 900, y: 574, width: 150, height: 30},
      {id: 'l1_h_fire2', kind: 'fire', x: 1975, y: 574, width: 160, height: 30},
      {id: 'l1_h_laser1', kind: 'laser', x: 2480, y: 486, width: 22, height: 116, period: 2.9, activeRatio: 0.45},
    ],
    stageProps: [
      {id: 'sp1_1', kind: 'market_stall', x: 110, y: 482, width: 165, height: 120, label: 'CAFE CORNER', tint: '#f59e0b'},
      {id: 'sp1_2', kind: 'streetlamp', x: 350, y: 392, width: 26, height: 210, tint: '#fde047'},
      {id: 'sp1_3', kind: 'banner', x: 520, y: 245, width: 180, height: 48, label: 'GOLDEN BAZAAR', tint: '#fb923c'},
      {id: 'sp1_4', kind: 'fire_barrel', x: 865, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp1_5', kind: 'streetlamp', x: 1250, y: 392, width: 26, height: 210, tint: '#fde047'},
      {id: 'sp1_6', kind: 'market_stall', x: 1680, y: 482, width: 170, height: 120, label: 'NIGHT ARCADE', tint: '#fb7185'},
      {id: 'sp1_7', kind: 'fire_barrel', x: 1940, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp1_8', kind: 'neon_sign', x: 2660, y: 265, width: 140, height: 52, label: 'ARENA ->', tint: '#f59e0b'},
      {id: 'sp1_9', kind: 'streetlamp', x: 2890, y: 392, width: 26, height: 210, tint: '#fde047'},
      {id: 'sp1_10', kind: 'streetlamp', x: 3670, y: 392, width: 26, height: 210, tint: '#fde047'},
    ],
    crates: [
      {id: 'c1_1', x: 690, y: 552, drop: 'chai'},
      {id: 'c1_2', x: 1030, y: 422, drop: 'weapon'},
      {id: 'c1_3', x: 2540, y: 436, drop: 'ammo'},
    ],
    pickups: [
      {kind: 'knife', x: 510, y: 454},
      {kind: 'vitality', x: 2300, y: 554},
    ],
    enemies: [
      {kind: 'street_brawler', x: 580, y: 500, patrolMinX: 460, patrolMaxX: 740},
      {kind: 'street_brawler', x: 800, y: 500, patrolMinX: 720, patrolMaxX: 880},
      {kind: 'neon_gunner', x: 960, y: 376, patrolMinX: 855, patrolMaxX: 1085},
      {kind: 'street_brawler', x: 1200, y: 500, patrolMinX: 1100, patrolMaxX: 1360},
      {kind: 'roof_ninja', x: 2040, y: 376, patrolMinX: 1940, patrolMaxX: 2150},
      {kind: 'street_brawler', x: 2320, y: 500, patrolMinX: 2210, patrolMaxX: 2440},
    ],
    ambush: {
      triggerX: 1520,
      arenaMinX: 1320,
      arenaMaxX: 1910,
      spawns: [
        {kind: 'street_brawler', x: 1380, y: 500},
        {kind: 'street_brawler', x: 1810, y: 500},
        {kind: 'neon_gunner', x: 1500, y: 386},
        {kind: 'roof_ninja', x: 1730, y: 500},
      ],
    },
    boss: {
      triggerX: 2940,
      arenaMinX: 2800,
      arenaMaxX: 3780,
      bossKind: 'kala_cheetah',
      bossName: 'KALA CHEETAH',
      bossTitle: 'Market Shadow Enforcer',
      spawnX: 3480,
      spawnY: 492,
      hpScale: 1.0,
      auraHex: '#f59e0b',
    },
  },

  // ==========================================================
  // ZONE 2: LANTERN SKYWAY -> BOSS: SHADOW STALKER
  // ==========================================================
  {
    id: 2,
    name: 'ZONE 2: LANTERN SKYWAY',
    subtitle: 'Skyway',
    bgKey: 'bg_neon_market',
    accentHex: '#fb7185',
    billboardText: 'LANTERN SKYWAY · ROOFTOP',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 160, y: 500},
    platforms: [
      {id: 'l2_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l2_p1', x: 390, y: 486, width: 220, height: 24, oneWay: true},
      {id: 'l2_m1', x: 820, y: 454, width: 210, height: 24, oneWay: true, moveX: 70, speed: 1.9},
      {id: 'l2_p2', x: 1380, y: 478, width: 230, height: 24, oneWay: true},
      {id: 'l2_p3', x: 1940, y: 468, width: 250, height: 24, oneWay: true},
      {id: 'l2_p4', x: 2440, y: 482, width: 210, height: 24, oneWay: true},
      {id: 'l2_b1', x: 2910, y: 468, width: 205, height: 24, oneWay: true},
      {id: 'l2_b2', x: 3450, y: 468, width: 205, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l2_h_fire1', kind: 'fire', x: 790, y: 574, width: 165, height: 30},
      {id: 'l2_h_laser1', kind: 'laser', x: 1790, y: 446, width: 22, height: 156, period: 2.6, activeRatio: 0.48},
      {id: 'l2_h_fire2', kind: 'fire', x: 2140, y: 574, width: 170, height: 30},
    ],
    stageProps: [
      {id: 'sp2_1', kind: 'market_stall', x: 180, y: 482, width: 170, height: 120, label: 'LANTERN INN', tint: '#fb7185'},
      {id: 'sp2_2', kind: 'streetlamp', x: 460, y: 392, width: 26, height: 210, tint: '#fda4af'},
      {id: 'sp2_3', kind: 'banner', x: 640, y: 245, width: 190, height: 48, label: 'SKYWAY TERRACE', tint: '#fb7185'},
      {id: 'sp2_4', kind: 'fire_barrel', x: 1120, y: 552, width: 32, height: 50, tint: '#f43f5e'},
      {id: 'sp2_5', kind: 'neon_sign', x: 2560, y: 265, width: 160, height: 52, label: 'STALKER LAIR', tint: '#f43f5e'},
    ],
    crates: [
      {id: 'c2_1', x: 470, y: 436, drop: 'chai'},
      {id: 'c2_2', x: 2040, y: 418, drop: 'weapon'},
      {id: 'c2_3', x: 2530, y: 432, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 1480, y: 440}],
    enemies: [
      {kind: 'roof_ninja', x: 520, y: 390, patrolMinX: 400, patrolMaxX: 600},
      {kind: 'neon_gunner', x: 760, y: 500, patrolMinX: 650, patrolMaxX: 780},
      {kind: 'street_brawler', x: 1120, y: 500, patrolMinX: 980, patrolMaxX: 1260},
      {kind: 'roof_ninja', x: 2050, y: 375, patrolMinX: 1960, patrolMaxX: 2170},
      {kind: 'heavy_riot_enforcer', x: 2510, y: 500, patrolMinX: 2360, patrolMaxX: 2700},
    ],
    ambush: {
      triggerX: 1520,
      arenaMinX: 1320,
      arenaMaxX: 1920,
      spawns: [
        {kind: 'roof_ninja', x: 1390, y: 390},
        {kind: 'neon_gunner', x: 1840, y: 500},
        {kind: 'street_brawler', x: 1560, y: 500},
        {kind: 'roof_ninja', x: 1750, y: 500},
      ],
    },
    boss: {
      triggerX: 2940,
      arenaMinX: 2800,
      arenaMaxX: 3780,
      bossKind: 'kala_cheetah',
      bossName: 'SHADOW STALKER',
      bossTitle: 'Crimson Blade Captain',
      spawnX: 3480,
      spawnY: 492,
      hpScale: 1.25,
      auraHex: '#fb7185',
    },
  },

  // ==========================================================
  // ZONE 3: NEON METRO -> BOSS: IRON RHINO
  // ==========================================================
  {
    id: 3,
    name: 'ZONE 3: NEON METRO',
    subtitle: 'Metro',
    bgKey: 'bg_metro_construction',
    accentHex: '#38bdf8',
    billboardText: 'NEON METRO · EXPRESS LINE',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 160, y: 500},
    platforms: [
      {id: 'l3_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l3_p1', x: 460, y: 488, width: 240, height: 24, oneWay: true},
      {id: 'l3_m1', x: 890, y: 462, width: 185, height: 24, oneWay: true, moveX: 80, speed: 1.8},
      {id: 'l3_p2', x: 1360, y: 486, width: 240, height: 24, oneWay: true},
      {id: 'l3_p3', x: 2040, y: 472, width: 250, height: 24, oneWay: true},
      {id: 'l3_p4', x: 2450, y: 488, width: 210, height: 24, oneWay: true},
      {id: 'l3_b1', x: 2880, y: 476, width: 180, height: 24, oneWay: true},
      {id: 'l3_b2', x: 3460, y: 476, width: 180, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l3_h_fire1', kind: 'fire', x: 920, y: 574, width: 160, height: 30},
      {id: 'l3_h_laser1', kind: 'laser', x: 1855, y: 446, width: 22, height: 156, period: 2.7, activeRatio: 0.48},
      {id: 'l3_h_fire2', kind: 'fire', x: 2110, y: 574, width: 160, height: 30},
    ],
    stageProps: [
      {id: 'sp3_1', kind: 'metro_arch', x: 260, y: 310, width: 120, height: 292, tint: '#38bdf8'},
      {id: 'sp3_2', kind: 'neon_sign', x: 560, y: 265, width: 160, height: 54, label: 'METRO LINE 04', tint: '#38bdf8'},
      {id: 'sp3_3', kind: 'fire_barrel', x: 880, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp3_4', kind: 'metro_arch', x: 1280, y: 310, width: 120, height: 292, tint: '#38bdf8'},
      {id: 'sp3_5', kind: 'fire_barrel', x: 2065, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp3_6', kind: 'neon_sign', x: 2560, y: 265, width: 165, height: 54, label: 'RHINO VAULT', tint: '#f59e0b'},
      {id: 'sp3_7', kind: 'metro_arch', x: 3180, y: 310, width: 120, height: 292, tint: '#f59e0b'},
    ],
    crates: [
      {id: 'c3_1', x: 530, y: 438, drop: 'chai'},
      {id: 'c3_2', x: 2120, y: 422, drop: 'weapon'},
      {id: 'c3_3', x: 2540, y: 438, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 960, y: 420}],
    enemies: [
      {kind: 'street_brawler', x: 480, y: 500, patrolMinX: 380, patrolMaxX: 660},
      {kind: 'heavy_riot_enforcer', x: 760, y: 500, patrolMinX: 680, patrolMaxX: 890},
      {kind: 'neon_gunner', x: 1180, y: 500, patrolMinX: 1110, patrolMaxX: 1320},
      {kind: 'roof_ninja', x: 2100, y: 380, patrolMinX: 2050, patrolMaxX: 2270},
      {kind: 'heavy_riot_enforcer', x: 2440, y: 500, patrolMinX: 2300, patrolMaxX: 2620},
    ],
    ambush: {
      triggerX: 1470,
      arenaMinX: 1280,
      arenaMaxX: 1830,
      spawns: [
        {kind: 'heavy_riot_enforcer', x: 1340, y: 500},
        {kind: 'neon_gunner', x: 1750, y: 500},
        {kind: 'roof_ninja', x: 1490, y: 386},
        {kind: 'street_brawler', x: 1640, y: 500},
      ],
    },
    boss: {
      triggerX: 2900,
      arenaMinX: 2770,
      arenaMaxX: 3740,
      bossKind: 'iron_rhino',
      bossName: 'IRON RHINO',
      bossTitle: 'Armored Riot Juggernaut',
      spawnX: 3440,
      spawnY: 472,
      hpScale: 1.0,
      auraHex: '#38bdf8',
    },
  },

  // ==========================================================
  // ZONE 4: OVERPASS VIADUCT -> BOSS: STEEL WARDEN
  // ==========================================================
  {
    id: 4,
    name: 'ZONE 4: OVERPASS VIADUCT',
    subtitle: 'Viaduct',
    bgKey: 'bg_metro_construction',
    accentHex: '#fb923c',
    billboardText: 'OVERPASS BRIDGE · SECTOR 04',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 160, y: 500},
    platforms: [
      {id: 'l4v_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l4v_p1', x: 430, y: 488, width: 220, height: 24, oneWay: true},
      {id: 'l4v_m1', x: 960, y: 462, width: 210, height: 24, oneWay: true, moveY: 36, speed: 2.0},
      {id: 'l4v_p2', x: 1440, y: 484, width: 240, height: 24, oneWay: true},
      {id: 'l4v_p3', x: 1960, y: 470, width: 240, height: 24, oneWay: true},
      {id: 'l4v_p4', x: 2440, y: 484, width: 210, height: 24, oneWay: true},
      {id: 'l4v_b1', x: 2890, y: 472, width: 195, height: 24, oneWay: true},
      {id: 'l4v_b2', x: 3440, y: 472, width: 195, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l4v_h_laser1', kind: 'laser', x: 760, y: 446, width: 22, height: 156, period: 2.5, activeRatio: 0.48},
      {id: 'l4v_h_fire1', kind: 'fire', x: 1210, y: 574, width: 165, height: 30},
      {id: 'l4v_h_fire2', kind: 'fire', x: 2040, y: 574, width: 175, height: 30},
      {id: 'l4v_h_laser2', kind: 'laser', x: 2340, y: 446, width: 22, height: 156, period: 2.4, activeRatio: 0.5},
    ],
    stageProps: [
      {id: 'sp4v_1', kind: 'metro_arch', x: 290, y: 310, width: 120, height: 292, tint: '#fb923c'},
      {id: 'sp4v_2', kind: 'neon_sign', x: 640, y: 265, width: 165, height: 52, label: 'BRIDGE SECTOR', tint: '#fb923c'},
      {id: 'sp4v_3', kind: 'fire_barrel', x: 1170, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp4v_4', kind: 'metro_arch', x: 1640, y: 310, width: 120, height: 292, tint: '#f59e0b'},
      {id: 'sp4v_5', kind: 'neon_sign', x: 2560, y: 265, width: 165, height: 52, label: 'WARDEN GATE', tint: '#f97316'},
    ],
    crates: [
      {id: 'c4v_1', x: 510, y: 438, drop: 'chai'},
      {id: 'c4v_2', x: 1540, y: 434, drop: 'weapon'},
      {id: 'c4v_3', x: 2520, y: 434, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 1030, y: 418}],
    enemies: [
      {kind: 'heavy_riot_enforcer', x: 560, y: 500, patrolMinX: 460, patrolMaxX: 730},
      {kind: 'neon_gunner', x: 990, y: 500, patrolMinX: 840, patrolMaxX: 1170},
      {kind: 'roof_ninja', x: 1990, y: 375, patrolMinX: 1960, patrolMaxX: 2180},
      {kind: 'heavy_riot_enforcer', x: 2500, y: 500, patrolMinX: 2380, patrolMaxX: 2690},
    ],
    ambush: {
      triggerX: 1560,
      arenaMinX: 1400,
      arenaMaxX: 2010,
      spawns: [
        {kind: 'heavy_riot_enforcer', x: 1450, y: 500},
        {kind: 'neon_gunner', x: 1920, y: 380},
        {kind: 'roof_ninja', x: 1750, y: 500},
        {kind: 'heavy_riot_enforcer', x: 1890, y: 500},
      ],
    },
    boss: {
      triggerX: 2900,
      arenaMinX: 2770,
      arenaMaxX: 3740,
      bossKind: 'iron_rhino',
      bossName: 'STEEL WARDEN',
      bossTitle: 'Viaduct Heavy Commander',
      spawnX: 3440,
      spawnY: 472,
      hpScale: 1.28,
      auraHex: '#fb923c',
    },
  },

  // ==========================================================
  // ZONE 5: CRIMSON DOCKS -> BOSS: VIPER QUEEN
  // ==========================================================
  {
    id: 5,
    name: 'ZONE 5: CRIMSON DOCKS',
    subtitle: 'Docks',
    bgKey: 'bg_subway_docks',
    accentHex: '#10b981',
    billboardText: 'CRIMSON DOCKS · HARBOR 09',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 160, y: 500},
    platforms: [
      {id: 'l5_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l5_p1', x: 440, y: 492, width: 220, height: 24, oneWay: true},
      {id: 'l5_p2', x: 750, y: 474, width: 245, height: 24, oneWay: true},
      {id: 'l5_p3', x: 1320, y: 486, width: 230, height: 24, oneWay: true},
      {id: 'l5_p4', x: 1690, y: 472, width: 235, height: 24, oneWay: true},
      {id: 'l5_m1', x: 2340, y: 468, width: 195, height: 24, oneWay: true, moveY: 42, speed: 2.0},
      {id: 'l5_b1', x: 2940, y: 474, width: 195, height: 24, oneWay: true},
      {id: 'l5_b2', x: 3470, y: 474, width: 195, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l5_h_toxic1', kind: 'toxic', x: 775, y: 582, width: 200, height: 22},
      {id: 'l5_h_fire1', kind: 'fire', x: 1680, y: 574, width: 155, height: 30},
      {id: 'l5_h_toxic2', kind: 'toxic', x: 2340, y: 582, width: 210, height: 22},
    ],
    stageProps: [
      {id: 'sp5_1', kind: 'dock_container', x: 170, y: 462, width: 185, height: 140, label: 'DOCK 09', tint: '#10b981'},
      {id: 'sp5_2', kind: 'streetlamp', x: 420, y: 392, width: 26, height: 210, tint: '#34d399'},
      {id: 'sp5_3', kind: 'dock_container', x: 1120, y: 462, width: 185, height: 140, label: 'CARGO X', tint: '#f59e0b'},
      {id: 'sp5_4', kind: 'fire_barrel', x: 1640, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp5_5', kind: 'neon_sign', x: 2580, y: 265, width: 165, height: 56, label: 'BIO LAB PIER', tint: '#10b981'},
      {id: 'sp5_6', kind: 'dock_container', x: 3560, y: 462, width: 195, height: 140, label: 'SYNDICATE', tint: '#e11d48'},
    ],
    crates: [
      {id: 'c5_1', x: 520, y: 442, drop: 'chai'},
      {id: 'c5_2', x: 1775, y: 422, drop: 'weapon'},
      {id: 'c5_3', x: 2660, y: 552, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 855, y: 432}],
    enemies: [
      {kind: 'roof_ninja', x: 510, y: 390, patrolMinX: 450, patrolMaxX: 640},
      {kind: 'neon_gunner', x: 840, y: 380, patrolMinX: 760, patrolMaxX: 980},
      {kind: 'heavy_riot_enforcer', x: 1120, y: 500, patrolMinX: 1020, patrolMaxX: 1290},
      {kind: 'roof_ninja', x: 2120, y: 500, patrolMinX: 1920, patrolMaxX: 2290},
      {kind: 'neon_gunner', x: 2630, y: 500, patrolMinX: 2560, patrolMaxX: 2770},
    ],
    ambush: {
      triggerX: 1480,
      arenaMinX: 1260,
      arenaMaxX: 1960,
      spawns: [
        {kind: 'roof_ninja', x: 1320, y: 390},
        {kind: 'heavy_riot_enforcer', x: 1580, y: 500},
        {kind: 'neon_gunner', x: 1850, y: 380},
        {kind: 'roof_ninja', x: 1880, y: 500},
      ],
    },
    boss: {
      triggerX: 2940,
      arenaMinX: 2820,
      arenaMaxX: 3800,
      bossKind: 'viper_queen',
      bossName: 'VIPER QUEEN',
      bossTitle: 'Syndicate Chemical Assassin',
      spawnX: 3480,
      spawnY: 486,
      hpScale: 1.0,
      auraHex: '#10b981',
    },
  },

  // ==========================================================
  // ZONE 6: SUNKEN REFINERY -> BOSS: VENOM STRIKER
  // ==========================================================
  {
    id: 6,
    name: 'ZONE 6: SUNKEN REFINERY',
    subtitle: 'Refinery',
    bgKey: 'bg_subway_docks',
    accentHex: '#84cc16',
    billboardText: 'REFINERY BASIN · SECTOR 06',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 160, y: 500},
    platforms: [
      {id: 'l6_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l6_p1', x: 450, y: 486, width: 225, height: 24, oneWay: true},
      {id: 'l6_m1', x: 880, y: 458, width: 205, height: 24, oneWay: true, moveX: 75, speed: 2.1},
      {id: 'l6_p2', x: 1380, y: 484, width: 235, height: 24, oneWay: true},
      {id: 'l6_p3', x: 1890, y: 470, width: 240, height: 24, oneWay: true},
      {id: 'l6_m2', x: 2380, y: 462, width: 205, height: 24, oneWay: true, moveY: 44, speed: 2.2},
      {id: 'l6_b1', x: 2920, y: 472, width: 205, height: 24, oneWay: true},
      {id: 'l6_b2', x: 3470, y: 472, width: 205, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l6_h_toxic1', kind: 'toxic', x: 840, y: 582, width: 215, height: 22},
      {id: 'l6_h_fire1', kind: 'fire', x: 1710, y: 574, width: 165, height: 30},
      {id: 'l6_h_toxic2', kind: 'toxic', x: 2360, y: 582, width: 215, height: 22},
    ],
    stageProps: [
      {id: 'sp6_1', kind: 'dock_container', x: 200, y: 462, width: 185, height: 140, label: 'TANK 02', tint: '#84cc16'},
      {id: 'sp6_2', kind: 'fire_barrel', x: 1670, y: 552, width: 32, height: 50, tint: '#fb923c'},
      {id: 'sp6_3', kind: 'neon_sign', x: 2620, y: 265, width: 165, height: 54, label: 'VENOM CORE', tint: '#84cc16'},
      {id: 'sp6_4', kind: 'dock_container', x: 3560, y: 462, width: 185, height: 140, label: 'BIO VAULT', tint: '#10b981'},
    ],
    crates: [
      {id: 'c6_1', x: 520, y: 436, drop: 'chai'},
      {id: 'c6_2', x: 1960, y: 420, drop: 'weapon'},
      {id: 'c6_3', x: 2660, y: 552, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 960, y: 414}],
    enemies: [
      {kind: 'roof_ninja', x: 560, y: 500, patrolMinX: 430, patrolMaxX: 780},
      {kind: 'neon_gunner', x: 950, y: 375, patrolMinX: 880, patrolMaxX: 1080},
      {kind: 'heavy_riot_enforcer', x: 1180, y: 500, patrolMinX: 1080, patrolMaxX: 1360},
      {kind: 'roof_ninja', x: 2150, y: 500, patrolMinX: 1960, patrolMaxX: 2310},
      {kind: 'heavy_riot_enforcer', x: 2630, y: 500, patrolMinX: 2590, patrolMaxX: 2790},
    ],
    ambush: {
      triggerX: 1520,
      arenaMinX: 1320,
      arenaMaxX: 1980,
      spawns: [
        {kind: 'roof_ninja', x: 1380, y: 390},
        {kind: 'heavy_riot_enforcer', x: 1620, y: 500},
        {kind: 'neon_gunner', x: 1890, y: 380},
        {kind: 'roof_ninja', x: 1910, y: 500},
      ],
    },
    boss: {
      triggerX: 2940,
      arenaMinX: 2820,
      arenaMaxX: 3800,
      bossKind: 'viper_queen',
      bossName: 'VENOM STRIKER',
      bossTitle: 'Refinery Acid Specialist',
      spawnX: 3480,
      spawnY: 486,
      hpScale: 1.32,
      auraHex: '#84cc16',
    },
  },

  // ==========================================================
  // ZONE 7: SYNDICATE FORTRESS -> BOSS: ROYAL GUARDIAN
  // ==========================================================
  {
    id: 7,
    name: 'ZONE 7: SYNDICATE FORTRESS',
    subtitle: 'Fortress',
    bgKey: 'bg_kaal_penthouse',
    accentHex: '#f43f5e',
    billboardText: 'SYNDICATE CITADEL · LVL 7',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 150, y: 500},
    platforms: [
      {id: 'l7_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l7_p1', x: 450, y: 488, width: 220, height: 24, oneWay: true},
      {id: 'l7_p2', x: 1260, y: 472, width: 240, height: 24, oneWay: true},
      {id: 'l7_p3', x: 1850, y: 482, width: 230, height: 24, oneWay: true},
      {id: 'l7_m1', x: 2400, y: 466, width: 190, height: 24, oneWay: true, moveX: 65, speed: 2.1},
      {id: 'l7_b1', x: 2900, y: 472, width: 195, height: 24, oneWay: true},
      {id: 'l7_b2', x: 3430, y: 472, width: 195, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l7_h_laser1', kind: 'laser', x: 820, y: 444, width: 22, height: 158, period: 2.4, activeRatio: 0.48},
      {id: 'l7_h_fire1', kind: 'fire', x: 1310, y: 574, width: 160, height: 30},
      {id: 'l7_h_laser2', kind: 'laser', x: 2200, y: 444, width: 22, height: 158, period: 2.2, activeRatio: 0.52},
      {id: 'l7_h_fire2', kind: 'fire', x: 2420, y: 574, width: 155, height: 30},
    ],
    stageProps: [
      {id: 'sp7_1', kind: 'tower_pillar', x: 310, y: 290, width: 82, height: 312, tint: '#f43f5e'},
      {id: 'sp7_2', kind: 'banner', x: 640, y: 245, width: 170, height: 52, label: 'CITADEL GATE', tint: '#e11d48'},
      {id: 'sp7_3', kind: 'tower_pillar', x: 1120, y: 290, width: 82, height: 312, tint: '#f43f5e'},
      {id: 'sp7_4', kind: 'fire_barrel', x: 1275, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp7_5', kind: 'neon_sign', x: 2630, y: 265, width: 170, height: 54, label: 'ROYAL GUARD', tint: '#fbbf24'},
    ],
    crates: [
      {id: 'c7_1', x: 540, y: 438, drop: 'weapon'},
      {id: 'c7_2', x: 1930, y: 432, drop: 'chai'},
      {id: 'c7_3', x: 2650, y: 552, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 2480, y: 422}],
    enemies: [
      {kind: 'heavy_riot_enforcer', x: 620, y: 500, patrolMinX: 520, patrolMaxX: 790},
      {kind: 'neon_gunner', x: 1020, y: 500, patrolMinX: 900, patrolMaxX: 1220},
      {kind: 'roof_ninja', x: 1360, y: 375, patrolMinX: 1290, patrolMaxX: 1490},
      {kind: 'heavy_riot_enforcer', x: 2040, y: 500, patrolMinX: 1850, patrolMaxX: 2170},
      {kind: 'roof_ninja', x: 2640, y: 500, patrolMinX: 2590, patrolMaxX: 2740},
    ],
    ambush: {
      triggerX: 1620,
      arenaMinX: 1500,
      arenaMaxX: 2180,
      spawns: [
        {kind: 'heavy_riot_enforcer', x: 1560, y: 500},
        {kind: 'neon_gunner', x: 1920, y: 390},
        {kind: 'roof_ninja', x: 2080, y: 500},
        {kind: 'heavy_riot_enforcer', x: 2100, y: 500},
      ],
    },
    boss: {
      triggerX: 2880,
      arenaMinX: 2760,
      arenaMaxX: 3820,
      bossKind: 'heavy_riot_enforcer',
      bossName: 'ROYAL GUARDIAN',
      bossTitle: 'Citadel Aegis Commander',
      spawnX: 3440,
      spawnY: 492,
      hpScale: 4.8,
      auraHex: '#f43f5e',
    },
  },

  // ==========================================================
  // ZONE 8: CRIMSON PENTHOUSE -> FINAL BOSS: DON KAAL
  // ==========================================================
  {
    id: 8,
    name: 'ZONE 8: CRIMSON PENTHOUSE',
    subtitle: 'Penthouse',
    bgKey: 'bg_kaal_penthouse',
    accentHex: '#ef4444',
    billboardText: 'SYNDICATE TOWER · DON KAAL',
    worldWidth: 3900,
    worldHeight: 720,
    spawn: {x: 150, y: 500},
    platforms: [
      {id: 'l8_ground', x: 0, y: 602, width: 3900, height: 138},
      {id: 'l8_p1', x: 460, y: 492, width: 220, height: 24, oneWay: true},
      {id: 'l8_p2', x: 1290, y: 472, width: 240, height: 24, oneWay: true},
      {id: 'l8_p3', x: 1840, y: 482, width: 230, height: 24, oneWay: true},
      {id: 'l8_m1', x: 2410, y: 466, width: 190, height: 24, oneWay: true, moveX: 65, speed: 2.0},
      {id: 'l8_b1', x: 2910, y: 474, width: 190, height: 24, oneWay: true},
      {id: 'l8_b2', x: 3420, y: 474, width: 190, height: 24, oneWay: true},
    ],
    hazards: [
      {id: 'l8_h_laser1', kind: 'laser', x: 840, y: 444, width: 22, height: 158, period: 2.4, activeRatio: 0.48},
      {id: 'l8_h_fire1', kind: 'fire', x: 1335, y: 574, width: 155, height: 30},
      {id: 'l8_h_laser2', kind: 'laser', x: 2220, y: 444, width: 22, height: 158, period: 2.2, activeRatio: 0.5},
      {id: 'l8_h_fire2', kind: 'fire', x: 2425, y: 574, width: 145, height: 30},
    ],
    stageProps: [
      {id: 'sp8_1', kind: 'tower_pillar', x: 310, y: 290, width: 82, height: 312, tint: '#ef4444'},
      {id: 'sp8_2', kind: 'banner', x: 640, y: 245, width: 165, height: 52, label: 'SYNDICATE HQ', tint: '#dc2626'},
      {id: 'sp8_3', kind: 'tower_pillar', x: 1120, y: 290, width: 82, height: 312, tint: '#ef4444'},
      {id: 'sp8_4', kind: 'fire_barrel', x: 1300, y: 552, width: 32, height: 50, tint: '#f97316'},
      {id: 'sp8_5', kind: 'tower_pillar', x: 2070, y: 290, width: 82, height: 312, tint: '#ef4444'},
      {id: 'sp8_6', kind: 'neon_sign', x: 2630, y: 265, width: 170, height: 56, label: 'DON KAAL THRONE', tint: '#fbbf24'},
      {id: 'sp8_7', kind: 'tower_pillar', x: 3250, y: 290, width: 90, height: 312, tint: '#fbbf24'},
    ],
    crates: [
      {id: 'c8_1', x: 540, y: 442, drop: 'weapon'},
      {id: 'c8_2', x: 1920, y: 432, drop: 'chai'},
      {id: 'c8_3', x: 2650, y: 552, drop: 'ammo'},
    ],
    pickups: [{kind: 'vitality', x: 2490, y: 422}],
    enemies: [
      {kind: 'heavy_riot_enforcer', x: 620, y: 500, patrolMinX: 520, patrolMaxX: 800},
      {kind: 'neon_gunner', x: 1020, y: 500, patrolMinX: 900, patrolMaxX: 1220},
      {kind: 'roof_ninja', x: 1360, y: 375, patrolMinX: 1300, patrolMaxX: 1510},
      {kind: 'heavy_riot_enforcer', x: 2040, y: 500, patrolMinX: 1850, patrolMaxX: 2180},
      {kind: 'roof_ninja', x: 2640, y: 500, patrolMinX: 2590, patrolMaxX: 2740},
    ],
    ambush: {
      triggerX: 1620,
      arenaMinX: 1500,
      arenaMaxX: 2180,
      spawns: [
        {kind: 'heavy_riot_enforcer', x: 1560, y: 500},
        {kind: 'neon_gunner', x: 1920, y: 390},
        {kind: 'roof_ninja', x: 2080, y: 500},
        {kind: 'heavy_riot_enforcer', x: 2100, y: 500},
      ],
    },
    boss: {
      triggerX: 2880,
      arenaMinX: 2760,
      arenaMaxX: 3860,
      bossKind: 'don_kaal',
      bossName: 'DON KAAL',
      bossTitle: 'Syndicate Supreme Emperor',
      spawnX: 3440,
      spawnY: 472,
      hpScale: 1.15,
      auraHex: '#ef4444',
    },
    raniCage: {x: 3770, y: 492},
  },
];
