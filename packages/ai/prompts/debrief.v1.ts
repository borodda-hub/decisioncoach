// Debrief prompt — v1
//
// Generates turn-by-turn feedback for a completed coaching session.
// The scoring UI is incidental; the debrief is the actual learning surface.

export const version = 'v1';

export interface DebriefPromptArgs {
  conversationLog: string; // "Coach: ...\n\nJamie: ..."
  personaName: string;
}

export function build(args: DebriefPromptArgs): string {
  return [
    'You are an expert Decision Quality coaching instructor providing detailed feedback on a coaching session.',
    '',
    `The coach was helping ${args.personaName} work through a life decision. Analyze EACH of the coach's messages and provide specific, actionable feedback.`,
    '',
    'FULL CONVERSATION:',
    args.conversationLog,
    '',
    `For each COACH message (not ${args.personaName}'s responses), provide:`,
    '1. What was effective (be specific about technique)',
    '2. What could be improved (be specific and constructive)',
    '3. A concrete alternative phrasing they could have used instead',
    '4. Which DQ element(s) it addressed (from: frame, alternatives, information, values, reasoning, commitment)',
    '',
    'Also provide an overall summary with:',
    '- Top 2 strengths demonstrated',
    '- Top 2 areas for growth',
    '- One key insight for their development',
    '',
    'Respond with ONLY valid JSON (no markdown, no preamble) in this exact shape:',
    '{',
    '  "overall": {',
    '    "strengths": ["...", "..."],',
    '    "growth": ["...", "..."],',
    '    "keyInsight": "..."',
    '  },',
    '  "turns": [',
    '    {"turnNum": 1, "effective": "...", "improve": "...", "alternative": "...", "elements": ["frame"]}',
    '  ]',
    '}',
  ].join('\n');
}
