import type {MissionDef, MissionProgress} from './types';

export const MISSION_POOL: MissionDef[] = [
  {
    id: 'slice_35',
    title: 'Slice 35 Fruits',
    metric: 'slices',
    target: 35,
    rewardPetals: 30,
  },
  {
    id: 'perfect_4',
    title: 'Land 4 Perfect Cuts',
    metric: 'perfects',
    target: 4,
    rewardPetals: 40,
  },
  {
    id: 'combo_4',
    title: 'Hit a 4x Combo Gust',
    metric: 'combo',
    target: 4,
    rewardPetals: 35,
  },
  {
    id: 'special_2',
    title: 'Slice 2 Special or Golden Fruits',
    metric: 'special',
    target: 2,
    rewardPetals: 45,
  },
  {
    id: 'score_150',
    title: 'Reach 150 Pts in One Run',
    metric: 'score_run',
    target: 150,
    rewardPetals: 50,
  },
  {
    id: 'slice_75',
    title: 'Slice 75 Fruits',
    metric: 'slices',
    target: 75,
    rewardPetals: 55,
  },
  {
    id: 'combo_5',
    title: 'Hit a 5x Combo Gust',
    metric: 'combo',
    target: 5,
    rewardPetals: 60,
  },
];

export function getMissionDef(id: string): MissionDef | undefined {
  return MISSION_POOL.find((m) => m.id === id);
}

export function createInitialMissions(): MissionProgress[] {
  return MISSION_POOL.slice(0, 3).map((m) => ({
    id: m.id,
    progress: 0,
    completed: false,
  }));
}

export function replenishCompletedMissions(
  current: MissionProgress[],
): MissionProgress[] {
  const activeIds = new Set(
    current.filter((m) => !m.completed).map((m) => m.id),
  );
  const kept = current.filter((m) => !m.completed);
  const candidates = MISSION_POOL.filter((m) => !activeIds.has(m.id));
  let idx = 0;
  while (kept.length < 3 && candidates.length > 0) {
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      candidates[idx % candidates.length];
    if (!activeIds.has(pick.id)) {
      activeIds.add(pick.id);
      kept.push({id: pick.id, progress: 0, completed: false});
    }
    const removeAt = candidates.indexOf(pick);
    if (removeAt >= 0) candidates.splice(removeAt, 1);
    idx++;
  }
  return kept.length > 0 ? kept : createInitialMissions();
}
