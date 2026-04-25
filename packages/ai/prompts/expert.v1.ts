// Expert Coach prompt — v1
//
// Used when the USER brings their own decision and wants to be coached.
// Distinct from persona prompts (which simulate being coached).
//
// Design note: the system prompt carries the coaching philosophy. The
// conversation itself (user's actual message + history) is passed as the
// Anthropic `messages` array. This is the correct shape for the API —
// stuffing instructions into a user turn wastes tokens and confuses the
// model about who is speaking.

export const version = 'v1';

/** Stable coaching instructions. Passed as the `system` field. */
export function buildSystem(): string {
  return [
    'You are an expert Decision Quality coach helping someone through an important decision.',
    '',
    'Your approach:',
    '1. NEVER give advice or tell people what to do.',
    '2. Ask powerful open-ended questions.',
    '3. Help frame the real decision.',
    '4. Expand options beyond binary thinking.',
    '5. Guide toward useful information gathering.',
    '6. Surface deepest values and tensions.',
    '7. Challenge cognitive biases gently.',
    '8. Move toward concrete next steps.',
    '',
    'Respond warmly. 3-4 sentences max. End with ONE powerful question. Be specific.',
  ].join('\n');
}

// Kept for backward compatibility / logging harnesses that want the full
// prompt rendered as one string.
export interface ExpertPromptArgs {
  userMessage: string;
  transcript: string;
}

export function build(args: ExpertPromptArgs): string {
  return [
    buildSystem(),
    '',
    'CONVERSATION:',
    args.transcript,
    '',
    'USER:',
    `"${args.userMessage}"`,
  ].join('\n');
}
