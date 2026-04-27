import { z } from 'zod';

/**
 * Schemas for structured output from Claude.
 *
 * These exist because the prototype silently fell back to hardcoded defaults
 * when JSON parsing failed. That masked prompt regressions for weeks. Now
 * the server validates every AI response against these schemas and throws
 * `AIValidationError` on mismatch — handlers decide whether to retry or
 * surface the error to the caller.
 */

const unit = z.number().min(0).max(1);

export const scoringResponseSchema = z.object({
  frame: unit,
  alternatives: unit,
  information: unit,
  values: unit,
  reasoning: unit,
  commitment: unit,
  rationale: z.string().min(1).max(500),
});
export type ScoringResponse = z.infer<typeof scoringResponseSchema>;

export const debriefTurnSchema = z.object({
  turnNum: z.number().int().positive(),
  effective: z.string(),
  improve: z.string(),
  alternative: z.string(),
  elements: z.array(
    z.enum([
      'frame',
      'alternatives',
      'information',
      'values',
      'reasoning',
      'commitment',
    ]),
  ),
});

export const debriefResponseSchema = z.object({
  overall: z.object({
    strengths: z.array(z.string()).min(1).max(5),
    growth: z.array(z.string()).min(1).max(5),
    keyInsight: z.string().min(1),
  }),
  turns: z.array(debriefTurnSchema),
});
export type DebriefResponse = z.infer<typeof debriefResponseSchema>;

// Critique suggestion shapes — what the provide_suggestions tool returns.
const dqDimension = z.enum(['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment']);
const nodeKind = z.enum([
  'DECISION', 'UNCERTAINTY', 'VALUE', 'INFORMATION',
  'OUTCOME', 'STAKEHOLDER', 'ASSUMPTION', 'COMMITMENT',
]);
const edgeKind = z.enum(['INFLUENCE', 'INFORMATION', 'VALUE', 'DEPENDENCY']);

export const critiqueSuggestionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('add_node'),
    rationale: z.string().min(1),
    node: z.object({
      id: z.string().min(1),
      type: nodeKind,
      label: z.string().min(1).max(200),
      description: z.string().max(1000).optional(),
      dqTags: z.array(dqDimension),
    }),
  }),
  z.object({
    type: z.literal('add_edge'),
    rationale: z.string().min(1),
    edge: z.object({
      id: z.string().min(1),
      source: z.string().min(1),
      target: z.string().min(1),
      type: edgeKind,
      label: z.string().max(200).optional(),
    }),
  }),
  z.object({
    type: z.literal('update_node'),
    rationale: z.string().min(1),
    targetNodeId: z.string().min(1),
    patch: z.object({
      label: z.string().max(200).optional(),
      description: z.string().max(1000).optional(),
      dqTags: z.array(dqDimension).optional(),
    }),
  }),
]);
export type CritiqueSuggestion = z.infer<typeof critiqueSuggestionSchema>;

export const critiqueSuggestionsSchema = z.object({
  suggestions: z.array(critiqueSuggestionSchema).min(0).max(10),
});
export type CritiqueSuggestions = z.infer<typeof critiqueSuggestionsSchema>;

export class AIValidationError extends Error {
  constructor(
    message: string,
    public readonly raw: string,
    public readonly zodError: z.ZodError,
  ) {
    super(message);
    this.name = 'AIValidationError';
  }
}
