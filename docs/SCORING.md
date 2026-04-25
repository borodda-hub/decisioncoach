# Scoring Reliability — Design Notes

The DQ score displayed in the UI is a **self-reported heuristic generated
by Claude** evaluating the coach's message against six DQ dimensions. It
is not a validated psychometric instrument. This document explains what
the score is, what it is not, and the path to making it defensible for
research use.

## What the number represents

For each coach message, the scoring prompt (`packages/ai/prompts/scoring.v1.ts`)
asks Claude to return six unit-interval scores plus a one-sentence
rationale. The server blends the raw score into a running average using a
60/40 weight:

```
blended = 0.6 * latest + 0.4 * previous
```

This is **not** a pedagogically or statistically justified weighting —
it's a product decision. The weight was chosen so that:

1. Early messages don't dominate the whole session (a coach who starts
   cold but improves should see the number climb).
2. One lucky turn doesn't erase a pattern of weakness.
3. The final session score has most of its mass on the final few turns,
   which matches how learners will naturally interpret "I got a 0.72
   today" — as a snapshot of where they ended up.

If you change this weighting, you change the meaning of every stored
score. Don't silently edit `blendScores` in `packages/shared/scoring.ts`.
If you need a different weighting, add `blendScoresV2` and version it
alongside the prompts.

## Known limitations

1. **Single-rater.** The score is one Claude call. No inter-rater
   reliability, no self-consistency check. Two calls on the same message
   will return different numbers within some variance band we have not
   measured.

2. **Prompt sensitivity.** Small wording changes to `scoring.v1.ts` can
   meaningfully shift the distribution. This is why the prompt is
   versioned and why stored scores carry their `scoringPromptVersion` —
   so a future researcher can filter to "sessions scored under v1" when
   comparing cohorts.

3. **Persona-dependent.** The scoring prompt has access to the full
   transcript, including the persona's replies. A coach's identical
   message will score differently depending on what the persona just
   said. This is intentional (context matters), but it means
   between-persona comparisons need caution.

4. **No floor for under-specified dimensions.** Commitment, in
   particular, is nearly always low on turns 1-3. The prompt instructs
   Claude not to penalize this, but the raw scores still reflect it.
   Aggregating across learners for "commitment" without controlling for
   session length will produce misleading comparisons.

5. **No calibration against human raters.** This is the single biggest
   gap. The Phase 5 `human_ratings` table exists in the roadmap
   specifically to close it.

## What to do before any external claim

Before saying anything like "learners improved X% after Y sessions" to a
pilot site, an accreditation body, or a publication:

1. Ship the `human_ratings` table (Phase 5).
2. Collect 30-50 sessions where the AI score and a human rater's score
   are both recorded.
3. Compute Cohen's kappa (categorical) or ICC (continuous) between AI
   and human ratings per dimension.
4. If reliability is below commonly accepted thresholds (e.g. ICC <
   0.6), the AI score is a UX feature, not a measurement. Say so.
5. If reliability is acceptable, report it alongside any efficacy claim.

## What's safe to say today

- "The platform gives learners instantaneous formative feedback on six
  DQ dimensions." — true, verifiable.
- "Learners saw their scores improve across sessions." — true within the
  platform, but the measurement itself is uncalibrated.
- "The AI scorer agrees with expert human raters at X% reliability." —
  **do not say** until Phase 5 data supports it.

## Prompt drift protection

Every `message_scores`, `session_scores`, and `debriefs` row carries:

- `scoringPromptVersion` / `debriefPromptVersion`
- `modelName`

A prompt change is a version bump, not an edit. See
`packages/ai/prompts/README.md` for the protocol.
