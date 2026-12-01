import { GateOptionSpec, MutationId, SquadTraits } from '../types';

export interface SynergyRecipe {
  id: string;
  title: string;
  pair: [MutationId, MutationId];
  apply: (traits: SquadTraits) => void;
}

export const SYNERGY_RECIPES: SynergyRecipe[] = [
  {
    id: 'wrecking_pinball',
    title: 'WRECKING PINBALL!',
    pair: ['giant_head', 'rubber_bones'],
    apply: (t) => {
      t.restitution = 0.99;
      t.massMult *= 1.4;
    }
  },
  {
    id: 'human_meteor',
    title: 'HUMAN METEOR!',
    pair: ['mega_sumo', 'rocket_boots'],
    apply: (t) => {
      t.humanMeteor = true;
      t.speedMult = Math.max(t.speedMult, 1.6);
    }
  },
  {
    id: 'frog_ninjas',
    title: 'FROG NINJAS!',
    pair: ['noodle_legs', 'tiny_mini'],
    apply: (t) => {
      t.legScale = Math.min(2.8, t.legScale * 1.25);
      t.speedMult = Math.max(t.speedMult, 1.45);
    }
  },
  {
    id: 'mega_titan',
    title: 'MEGA TITAN!',
    pair: ['giant_head', 'mega_sumo'],
    apply: (t) => {
      t.overallScale = Math.min(1.45, t.overallScale * 1.25);
      t.massMult *= 1.65;
    }
  },
  {
    id: 'chaos_magnet',
    title: 'CHAOS MAGNET!',
    pair: ['magnetic', 'rubber_bones'],
    apply: (t) => {
      t.magnetic = true;
      t.restitution = 0.96;
    }
  }
];

export function createDefaultTraits(): SquadTraits {
  return {
    headScale: 1,
    legScale: 1,
    torsoScale: 1,
    overallScale: 1,
    massMult: 1,
    restitution: 0.35,
    speedMult: 1,
    magnetic: false,
    rocketBoots: false,
    slippery: false,
    humanMeteor: false,
    appliedMutations: [],
    activeLabels: [],
    synergyLabels: []
  };
}

export function applyMutationToTraits(
  traits: SquadTraits,
  mutation: MutationId
): { message: string; unlockedSynergy: SynergyRecipe | null } {
  let message = '';
  switch (mutation) {
    case 'giant_head':
      traits.headScale = Math.min(3.1, traits.headScale * 2.2);
      traits.massMult *= 1.35;
      traits.activeLabels.push('GIANT HEAD');
      message = 'GIANT HEAD!';
      break;
    case 'noodle_legs':
      traits.legScale = Math.min(2.4, traits.legScale * 1.9);
      traits.restitution = Math.max(traits.restitution, 0.65);
      traits.speedMult = Math.min(1.45, traits.speedMult * 1.15);
      traits.activeLabels.push('NOODLE LEGS');
      message = 'NOODLE LEGS!';
      break;
    case 'mega_sumo':
      traits.torsoScale = Math.min(2.3, traits.torsoScale * 1.75);
      traits.massMult *= 2.6;
      traits.activeLabels.push('MEGA SUMO');
      message = 'MEGA SUMO!';
      break;
    case 'rubber_bones':
      traits.restitution = 0.94;
      traits.activeLabels.push('RUBBER BONES');
      message = 'RUBBER BONES!';
      break;
    case 'tiny_mini':
      traits.overallScale = Math.max(0.55, traits.overallScale * 0.62);
      traits.speedMult = Math.min(1.5, traits.speedMult * 1.2);
      traits.activeLabels.push('TINY MINI');
      message = 'TINY SQUAD!';
      break;
    case 'magnetic':
      traits.magnetic = true;
      traits.activeLabels.push('MAGNET');
      message = 'COIN MAGNET!';
      break;
    case 'rocket_boots':
      traits.rocketBoots = true;
      traits.speedMult = Math.min(1.6, traits.speedMult * 1.35);
      traits.activeLabels.push('ROCKET BOOTS');
      message = 'TURBO BOOTS!';
      break;
  }

  if (!traits.appliedMutations.includes(mutation)) {
    traits.appliedMutations.push(mutation);
  }

  let unlockedSynergy: SynergyRecipe | null = null;
  for (const recipe of SYNERGY_RECIPES) {
    const [a, b] = recipe.pair;
    if (
      !traits.synergyLabels.includes(recipe.title) &&
      traits.appliedMutations.includes(a) &&
      traits.appliedMutations.includes(b)
    ) {
      traits.synergyLabels.push(recipe.title);
      traits.activeLabels.push(recipe.title);
      recipe.apply(traits);
      unlockedSynergy = recipe;
      break;
    }
  }

  return { message, unlockedSynergy };
}

export function applyGateToCount(currentCount: number, gate: GateOptionSpec): number {
  const val = gate.value ?? 1;
  switch (gate.op) {
    case 'add':
      return currentCount + val;
    case 'mul':
      return currentCount * val;
    case 'sub':
      return Math.max(1, currentCount - val);
    case 'div':
      return Math.max(1, Math.floor(currentCount / Math.max(2, val)));
    default:
      return currentCount;
  }
}
