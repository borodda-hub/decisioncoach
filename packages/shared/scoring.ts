import { DQ_KEYS, type DQScores } from './dq';
import { tokens } from './tokens';

/**
 * Weighted running-average blend used by the scoring loop.
 *
 * The original prototype used: new = 0.6 * latest + 0.4 * previous.
 * This is intentionally NOT a simple mean across all turns — we want early
 * coaching missteps to fade as the learner recovers, without letting a single
 * brilliant turn erase a pattern of weakness either.
 *
 * See docs/SCORING.md for the reliability discussion.
 */
export function blendScores(
  previous: DQScores | null,
  latest: DQScores,
  latestWeight = 0.6,
): DQScores {
  if (!previous) return { ...latest };
  const prevWeight = 1 - latestWeight;
  const out = {} as DQScores;
  for (const k of DQ_KEYS) {
    out[k] = previous[k] * prevWeight + latest[k] * latestWeight;
  }
  return out;
}

/** Traffic-light color for any 0–1 score. */
export function scoreColor(v: number): string {
  if (v >= 0.7) return tokens.emerald;
  if (v >= 0.4) return tokens.amber;
  return tokens.red;
}

/** Subtle tinted background matching scoreColor. */
export function scoreBg(v: number): string {
  if (v >= 0.7) return '#10B98115';
  if (v >= 0.4) return '#F59E0B15';
  return '#EF444415';
}
