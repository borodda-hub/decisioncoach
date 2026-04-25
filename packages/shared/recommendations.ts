import { DQ, type DQKey, type DQScores } from './dq';

// Which DQ elements each persona scenario challenges most.
// Informed by the scenario design: what coaching moves does each persona
// require the coach to make well?
export const PERSONA_TARGETS: Record<string, readonly DQKey[]> = {
  jamie:  ['frame', 'values'],       // "what's the real question?" + parent vs. passion tradeoff
  andres: ['alternatives', 'information'], // hybrid paths + distinguish burnout from genuine pull
  kavya:  ['values', 'commitment'],  // security vs. impact + she keeps postponing the decision
  daniel: ['reasoning', 'frame'],    // multi-stakeholder bias + reframing the opportunity
};

export interface Recommendation {
  personaSlug: string;
  weakestElement: DQKey;
  reason: string;
}

export function getWeakestElement(scores: DQScores): DQKey {
  return (Object.entries(scores) as [DQKey, number][])
    .sort((a, b) => a[1] - b[1])[0][0];
}

export function getRecommendation(
  avgScores: DQScores,
  recentSlug?: string | null,
): Recommendation | null {
  const weakest = getWeakestElement(avgScores);
  const dim = DQ.find((d) => d.key === weakest)!;

  // Prefer a persona that targets the weakest element AND isn't the one just done.
  const candidates = Object.entries(PERSONA_TARGETS).filter(
    ([slug, targets]) => targets.includes(weakest) && slug !== recentSlug,
  );

  const pick =
    candidates[0] ??
    Object.entries(PERSONA_TARGETS).find(([, targets]) => targets.includes(weakest));

  if (!pick) return null;

  const [personaSlug] = pick;
  return {
    personaSlug,
    weakestElement: weakest,
    reason: `Your ${dim.label} (${dim.icon}) score is your lowest. ${capitalize(personaSlug)}'s scenario is designed to sharpen this dimension.`,
  };
}

export function averageScores(scoresList: DQScores[]): DQScores | null {
  if (scoresList.length === 0) return null;
  const keys: DQKey[] = ['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment'];
  const result = {} as DQScores;
  for (const k of keys) {
    result[k] = scoresList.reduce((sum, s) => sum + s[k], 0) / scoresList.length;
  }
  return result;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
