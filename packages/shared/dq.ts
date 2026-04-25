// The six Decision Quality dimensions.
// This is the canonical source — DO NOT duplicate this list elsewhere.
// Adding or renaming a dimension is a breaking change to the scoring contract
// and requires a prompt version bump (see packages/ai/prompts/).

export type DQKey =
  | 'frame'
  | 'alternatives'
  | 'information'
  | 'values'
  | 'reasoning'
  | 'commitment';

export interface DQDimension {
  key: DQKey;
  label: string;
  color: string;
  icon: string;
  description: string;
}

export const DQ: readonly DQDimension[] = [
  {
    key: 'frame',
    label: 'Useful Frame',
    color: '#F97316',
    icon: '🎯',
    description: 'Clarify the real decision being made',
  },
  {
    key: 'alternatives',
    label: 'Creative Alternatives',
    color: '#10B981',
    icon: '🔀',
    description: 'Explore meaningful options beyond binary thinking',
  },
  {
    key: 'information',
    label: 'Reliable Information',
    color: '#0EA5E9',
    icon: '📊',
    description: 'Gather what you need, not what confirms bias',
  },
  {
    key: 'values',
    label: 'Clear Values',
    color: '#8B5CF6',
    icon: '💎',
    description: 'Understand what truly matters and the tradeoffs',
  },
  {
    key: 'reasoning',
    label: 'Sound Reasoning',
    color: '#EC4899',
    icon: '🧠',
    description: 'Think clearly without cognitive distortions',
  },
  {
    key: 'commitment',
    label: 'Commitment to Action',
    color: '#EF4444',
    icon: '🚀',
    description: 'Move from analysis to concrete next steps',
  },
] as const;

export const DQ_KEYS: readonly DQKey[] = DQ.map((d) => d.key);

export type DQScores = Record<DQKey, number>;

export function emptyScores(): DQScores {
  return {
    frame: 0,
    alternatives: 0,
    information: 0,
    values: 0,
    reasoning: 0,
    commitment: 0,
  };
}

export function overallScore(s: DQScores): number {
  return (
    (s.frame +
      s.alternatives +
      s.information +
      s.values +
      s.reasoning +
      s.commitment) /
    6
  );
}
