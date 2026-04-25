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
