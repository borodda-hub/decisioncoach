# Prompt Versioning Protocol

**Do not edit `*.v1.ts` files in place once any row in the database
references that version.**

## Why

Every AI-generated row (`message_scores`, `session_scores`, `debriefs`,
`sessions.personaPromptVersion`) stores the prompt version that
generated it. This is what makes pilot data comparable across weeks and
what makes research publication defensible.

If you edit `scoring.v1.ts` on Tuesday, the rows written Monday are no
longer comparable to the rows written Wednesday — but they all say
`v1`. That silently corrupts the dataset.

## How to change a prompt

1. Copy `scoring.v1.ts` to `scoring.v2.ts`.
2. Make your changes in `v2`.
3. Bump `export const version = 'v2';`.
4. Update the import in `packages/ai/src/client.ts` from `scoringV1` to
   `scoringV2`.
5. Commit `v1` untouched, `v2` new, client updated.
6. New sessions will now write `scoringPromptVersion: 'v2'`.
7. Old data is preserved and labeled correctly.

## When you can delete an old version

Never, while any row still references it. If you roll `v1` out of active
use but keep historical `v1` rows, `v1` must stay in the repo so the
scoring-methodology audit trail is complete. A future researcher may need
to reconstruct what `v1` actually said.

## What counts as a version-bump change

- Any wording change to the instructions.
- Any change to the scoring rubric (thresholds, dimension definitions).
- Any change to the JSON output schema.
- Changing the model (`claude-sonnet-4-5` → `claude-opus-4-7`) is
  tracked separately via `modelName` and does not require a prompt
  version bump, but should be commented in the commit.

## What does not require a version bump

- Adding comments to the prompt file.
- Refactoring how the prompt string is constructed (string template →
  array join, etc.), as long as the output string is byte-identical.

## Testing a new version

Before merging a v2:

1. Run both v1 and v2 against the same 10-session transcript corpus.
2. Diff the aggregate score distributions.
3. If the mean shifts by > 0.05 on any dimension, add a note to
   `docs/SCORING.md` explaining the expected effect on historical
   comparisons.
