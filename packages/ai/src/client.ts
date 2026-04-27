// Server-only Claude client.
//
// This module replaces the three browser-side fetch() calls from the
// prototype (callAI, callScore, callDebrief). The API key NEVER leaves
// the server. All callers go through this facade so we can centralize:
//   - timeouts
//   - retries
//   - structured-output validation
//   - prompt/model metadata for DB writes

import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import {
  AIValidationError,
  scoringResponseSchema,
  debriefResponseSchema,
  critiqueSuggestionsSchema,
  type ScoringResponse,
  type DebriefResponse,
  type CritiqueSuggestion,
} from './schemas';

import * as personaV1 from '../prompts/persona.v1';
import * as scoringV1 from '../prompts/scoring.v1';
import * as debriefV1 from '../prompts/debrief.v1';
import * as expertV1 from '../prompts/expert.v1';
import * as diagramGenerateV1 from '../prompts/diagram-generate.v1';
import * as diagramCritiqueV1 from '../prompts/diagram-critique.v1';

import type { DQScores } from '@dc/shared';
import { AIDiagramOutputSchema, type AIDiagramOutput } from '@dc/diagram/src/schema';

// ─── Config ──────────────────────────────────────────────────────────

const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-5';
const DIAGRAM_GENERATE_MODEL = 'claude-sonnet-4-6';
const DIAGRAM_CRITIQUE_MODEL = 'claude-sonnet-4-6';
// Tool-use diagram generation can take 30–60s on Sonnet 4.6 because the
// structured JSON output runs to ~1500–2000 tokens. Keep the per-call
// timeout generous and disable SDK-level retries — we have our own retry
// layer in `callAndParse` / `generateDiagramFromDescription`.
const DEFAULT_TIMEOUT_MS = 120_000;
const MAX_RETRIES = 1;

export const PROMPT_VERSIONS = {
  persona: personaV1.version,
  scoring: scoringV1.version,
  debrief: debriefV1.version,
  expert: expertV1.version,
  diagramGenerate: diagramGenerateV1.version,
  diagramCritique: diagramCritiqueV1.version,
} as const;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        'ANTHROPIC_API_KEY is not set. The AI client is server-only — make sure this module is not being bundled into client code.',
      );
    }
    client = new Anthropic({ apiKey, timeout: DEFAULT_TIMEOUT_MS, maxRetries: 0 });
  }
  return client;
}

// ─── Low-level helpers ───────────────────────────────────────────────

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

async function callClaude(opts: {
  system?: string;
  messages: ChatTurn[];
  maxTokens?: number;
}): Promise<string> {
  const resp = await getClient().messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 1024,
    system: opts.system,
    messages: opts.messages,
  });
  const block = resp.content[0];
  if (!block || block.type !== 'text') {
    throw new Error(`Unexpected Claude response shape: ${resp.content[0]?.type ?? 'empty'}`);
  }
  return block.text;
}

function stripCodeFences(s: string): string {
  return s.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
}

async function callAndParse<T>(
  prompt: string,
  schema: z.ZodType<T>,
  maxTokens = 2048,
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const raw = await callClaude({
        messages: [{ role: 'user', content: prompt }],
        maxTokens,
      });
      const cleaned = stripCodeFences(raw);
      let parsed: unknown;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        throw new Error(`Model returned non-JSON output: ${cleaned.slice(0, 200)}`);
      }
      const result = schema.safeParse(parsed);
      if (!result.success) {
        throw new AIValidationError(
          'AI response failed schema validation',
          cleaned,
          result.error,
        );
      }
      return result.data;
    } catch (err) {
      lastErr = err;
      // Only retry on validation/parse errors, not on network/auth failures.
      const retryable =
        err instanceof AIValidationError ||
        (err instanceof Error && err.message.startsWith('Model returned non-JSON'));
      if (!retryable || attempt === MAX_RETRIES) throw err;
    }
  }
  throw lastErr;
}

// ─── Public API ──────────────────────────────────────────────────────

export interface PersonaReplyArgs {
  biography: string;
  scores: DQScores | null;
  turn: number;
  maxTurns: number;
  /** Full transcript including the coach's latest message. */
  history: ChatTurn[];
  /** The coach's new message — appended to history server-side. */
  coachMessage: string;
}

export async function generatePersonaReply(
  args: PersonaReplyArgs,
): Promise<{ text: string; promptVersion: string; modelName: string }> {
  const system = personaV1.build({
    biography: args.biography,
    scores: args.scores,
    turn: args.turn,
    maxTurns: args.maxTurns,
  });
  const messages = [...args.history, { role: 'user' as const, content: args.coachMessage }];
  const text = await callClaude({ system, messages });
  return { text, promptVersion: personaV1.version, modelName: MODEL };
}

/** First-turn opener: the persona speaks before the coach does. */
export async function generatePersonaOpener(args: {
  biography: string;
  openingSeed: string;
}): Promise<{ text: string; promptVersion: string; modelName: string }> {
  const system = personaV1.build({
    biography: args.biography,
    scores: null,
    turn: 0,
    maxTurns: 10,
  });
  const text = await callClaude({
    system,
    messages: [{ role: 'user', content: args.openingSeed }],
  });
  return { text, promptVersion: personaV1.version, modelName: MODEL };
}

export async function scoreCoachMessage(args: {
  coachMessage: string;
  transcript: string;
  turn: number;
}): Promise<{
  response: ScoringResponse;
  promptVersion: string;
  modelName: string;
}> {
  const prompt = scoringV1.build(args);
  const response = await callAndParse(prompt, scoringResponseSchema, 512);
  return { response, promptVersion: scoringV1.version, modelName: MODEL };
}

export async function generateDebrief(args: {
  conversationLog: string;
  personaName: string;
}): Promise<{
  response: DebriefResponse;
  promptVersion: string;
  modelName: string;
}> {
  const prompt = debriefV1.build(args);
  const response = await callAndParse(prompt, debriefResponseSchema, 3072);
  return { response, promptVersion: debriefV1.version, modelName: MODEL };
}

export async function generateExpertReply(args: {
  userMessage: string;
  history: ChatTurn[];
}): Promise<{ text: string; promptVersion: string; modelName: string }> {
  // The prompt template provides high-level coaching instructions — those
  // belong in `system`. The actual conversation (including the new user
  // message) is the `messages` array. Bundling the prompt into the last
  // user turn, as the prototype did, double-prompts the model and bloats
  // the token count.
  const system = expertV1.buildSystem();
  const messages: ChatTurn[] = [
    ...args.history,
    { role: 'user', content: args.userMessage },
  ];
  const text = await callClaude({ system, messages });
  return { text, promptVersion: expertV1.version, modelName: MODEL };
}

export async function generateDiagramFromDescription(args: {
  description: string;
  context?: string;
  coachingPerspective?: 'PERSONA' | 'USER';
}): Promise<{ result: AIDiagramOutput; promptVersion: string; modelName: string }> {
  const system = diagramGenerateV1.buildSystem();
  const tool = {
    name: 'create_influence_diagram',
    description: 'Creates a structured influence diagram from a decision description',
    input_schema: diagramGenerateV1.toolInputSchema,
  } as const;

  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const userContent = attempt === 0
      ? diagramGenerateV1.buildUserMessage(args)
      : `${diagramGenerateV1.buildUserMessage(args)}\n\nPrevious attempt had schema validation errors. Please double-check that all edge source/target IDs match node IDs, all required fields are present, and labels are non-empty.`;

    const resp = await getClient().messages.create({
      model: DIAGRAM_GENERATE_MODEL,
      max_tokens: 4096,
      system,
      tools: [tool],
      tool_choice: { type: 'tool', name: 'create_influence_diagram' },
      messages: [{ role: 'user', content: userContent }],
    });

    const toolUseBlock = resp.content.find((b) => b.type === 'tool_use');
    if (!toolUseBlock || toolUseBlock.type !== 'tool_use') {
      lastError = new Error('Model did not call the create_influence_diagram tool');
      continue;
    }

    const parsed = AIDiagramOutputSchema.safeParse(toolUseBlock.input);
    if (!parsed.success) {
      lastError = new AIValidationError(
        'Diagram schema validation failed',
        JSON.stringify(toolUseBlock.input),
        parsed.error,
      );
      continue;
    }

    return { result: parsed.data, promptVersion: diagramGenerateV1.version, modelName: DIAGRAM_GENERATE_MODEL };
  }

  throw lastError ?? new Error('generateDiagramFromDescription: unknown error');
}

// Streaming critique — yields text deltas and a final suggestions array.
export type CritiqueStreamEvent =
  | { type: 'text'; delta: string }
  | { type: 'suggestions'; suggestions: CritiqueSuggestion[] }
  | { type: 'done'; promptVersion: string; modelName: string };

export async function* streamDiagramCritique(args: {
  snapshotJson: unknown;
  title: string;
  originalPrompt?: string;
}): AsyncGenerator<CritiqueStreamEvent> {
  const system = diagramCritiqueV1.buildSystem();
  const userMessage = diagramCritiqueV1.buildUserMessage(args);

  const stream = getClient().messages.stream({
    model: DIAGRAM_CRITIQUE_MODEL,
    max_tokens: 4096,
    system,
    tools: [{
      name: 'provide_suggestions',
      description: 'Provide 2–5 concrete improvements to the diagram',
      input_schema: diagramCritiqueV1.toolInputSchema,
    }],
    messages: [{ role: 'user', content: userMessage }],
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      yield { type: 'text', delta: event.delta.text };
    }
  }

  const final = await stream.finalMessage();
  const toolUseBlock = final.content.find((b) => b.type === 'tool_use');
  if (toolUseBlock && toolUseBlock.type === 'tool_use') {
    const parsed = critiqueSuggestionsSchema.safeParse(toolUseBlock.input);
    if (parsed.success) {
      yield { type: 'suggestions', suggestions: parsed.data.suggestions };
    } else {
      console.warn('[critique] suggestions failed schema:', parsed.error.message);
      yield { type: 'suggestions', suggestions: [] };
    }
  } else {
    yield { type: 'suggestions', suggestions: [] };
  }

  yield { type: 'done', promptVersion: diagramCritiqueV1.version, modelName: DIAGRAM_CRITIQUE_MODEL };
}

export { AIValidationError };
export type { ScoringResponse, DebriefResponse, AIDiagramOutput, CritiqueSuggestion };
