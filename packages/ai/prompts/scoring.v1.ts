// Scoring prompt — v1
//
// Scores the COACH's message (the user), not the persona's response.
// This is the bug-fix that motivated the migration from the original
// prototype. See docs/SCORING.md for reliability notes.

export const version = 'v1';

export interface ScoringPromptArgs {
  coachMessage: string;
  transcript: string; // "Coach: ...\n\nJamie: ...\n\n..."
  turn: number;
}

export function build(args: ScoringPromptArgs): string {
  return [
    "Evaluate a DECISION COACH's message using Decision Quality principles.",
    '',
    'CONVERSATION:',
    args.transcript,
    '',
    "COACH'S LATEST MESSAGE:",
    `"${args.coachMessage}"`,
    '',
    `Turn ${args.turn}. Score the COACH (not the client) from 0.0 to 1.0 per dimension.`,
    '',
    'FRAME: Clarify the real decision? 0=adds confusion, 0.5=basic, 0.8=sharp reframe, 1.0=masterful.',
    'ALTERNATIVES: Expand beyond binary? 0=gives advice, 0.5=hints at options, 0.8=opens genuine options, 1.0=novel framing.',
    'INFORMATION: Guide info-gathering? 0=none, 0.5=vague, 0.8=specific unknowns surfaced, 1.0=systematic.',
    'VALUES: Surface what matters? 0=ignores, 0.5=surface, 0.8=deep tradeoffs, 1.0=hidden value conflicts exposed.',
    'REASONING: Clear thinking? 0=reinforces bias, 0.5=basic, 0.8=challenges assumptions, 1.0=sophisticated pattern-spotting.',
    'COMMITMENT: Toward action? 0=none (FINE on early turns), 0.5=vague, 0.8=concrete steps, 1.0=clear plan.',
    '',
    'Early turns (1-3): low commitment is expected and should not be penalized.',
    'Open questions = HIGH. Leading questions = LOW. Directives = LOW.',
    '',
    'Respond with ONLY a valid JSON object (no markdown, no commentary) in this exact shape:',
    '{"frame":0.0,"alternatives":0.0,"information":0.0,"values":0.0,"reasoning":0.0,"commitment":0.0,"rationale":"one sentence"}',
  ].join('\n');
}
