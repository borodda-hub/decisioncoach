# Migration: DecisionCoach.jsx → Monorepo

This document maps every piece of the original 600-line `DecisionCoach.jsx`
to its new home. Use it as a cross-reference during code review.

## File-by-file mapping

| Original (line range / symbol)             | New location                                         |
|--------------------------------------------|------------------------------------------------------|
| `C` (design tokens)                        | `packages/shared/tokens.ts`                          |
| `DQ` (six-dimension array)                 | `packages/shared/dq.ts`                              |
| `PERSONAS` (4 hardcoded personas)          | `scripts/seed.ts` → `personas` table                 |
| `MOCK_COHORT` (12 fake learners)           | **DELETED**. Dashboard now reads `session_scores`.   |
| `personaPrompt(...)`                       | `packages/ai/prompts/persona.v1.ts`                  |
| `scoringPrompt(...)`                       | `packages/ai/prompts/scoring.v1.ts`                  |
| `debriefPrompt(...)`                       | `packages/ai/prompts/debrief.v1.ts`                  |
| `expertPrompt(...)`                        | `packages/ai/prompts/expert.v1.ts`                   |
| `callAI(...)` (browser fetch)              | `packages/ai/src/client.ts` (server-only)            |
| `callScore(...)` (browser fetch)           | `packages/ai/src/client.ts` + `schemas.ts`           |
| `callDebrief(...)` (browser fetch)         | `packages/ai/src/client.ts` + `schemas.ts`           |
| `DQRadar` component                        | `apps/web/components/dq/DQRadar.tsx`                 |
| `HBar` component                           | `apps/web/components/dq/HBar.tsx`                    |
| `renderBubble` helper                      | `apps/web/components/chat/Bubble.tsx`                |
| `LoadingDots`                              | `apps/web/components/chat/LoadingDots.tsx`           |
| `scoreColor`, `scoreBg`                    | `packages/shared/scoring.ts`                         |
| Landing `<section>` blocks                 | `apps/web/app/(marketing)/page.tsx`                  |
| About view                                 | `apps/web/app/(marketing)/about/page.tsx`            |
| Dashboard (persona picker)                 | `apps/web/app/(app)/practice/page.tsx`               |
| Coaching session view                      | `apps/web/app/(app)/practice/[sessionId]/page.tsx`   |
| Debrief view                               | `apps/web/app/(app)/debrief/[sessionId]/page.tsx`    |
| Cohort dashboard                           | `apps/web/app/(app)/cohort/[cohortId]/page.tsx`      |
| Expert coach view                          | `apps/web/app/(app)/coach/page.tsx`                  |
| `startSession`, `sendCoach`                | `apps/web/lib/useCoachingSession.ts`                 |
| `sendExpert`                               | `apps/web/lib/useExpertCoach.ts`                     |
| `generateDebrief`                          | `apps/web/lib/useDebrief.ts`                         |
| Nav bar + mobile menu                      | `apps/web/components/Nav.tsx`                        |

## Bugs fixed during migration

1. **Persona card rendering bug.** Original line:
   ```jsx
   <div>{p.age} + ' \u00B7 ' + {p.role}</div>
   ```
   rendered literally as `19 + ' · ' + Engineering Student` because the string
   concatenation operators were outside the JSX expression braces. Fixed in
   `components/persona/PersonaCard.tsx`.

2. **Client-side API key exposure.** All Claude calls moved to server routes
   under `app/api/*`. `ANTHROPIC_API_KEY` now lives only in the server
   environment.

3. **Silent JSON parse failures.** `callScore` and `callDebrief` used to
   return hardcoded fallback objects on parse errors. Now the AI client
   validates against zod schemas (`packages/ai/src/schemas.ts`) and surfaces
   errors so they get logged rather than silently degrading the debrief.

4. **`var` → `const`/`let`.** The original file used `var` throughout
   (vestigial ES5 style). All new code uses modern declarations.

## Behavior preserved

- 60/40 weighted scoring (60% new message, 40% prior history) — see
  `packages/shared/scoring.ts::blendScores`.
- Parallel `callScore` + `callAI` on each coach turn — see
  `app/api/sessions/[sessionId]/messages/route.ts`.
- Persona opener flow: first assistant message is generated from an opener
  string, not user input — see `app/api/sessions/route.ts`.
- 10-turn sessions — stored on the persona row, not hardcoded.

## Prompt versioning

Every prompt file exports:

```ts
export const version = 'v1';
export function build(args): string { ... }
```

The version string is written to `message_scores.scoring_prompt_version`,
`debriefs.debrief_prompt_version`, and `sessions.persona_prompt_version` on
every write. When you change a prompt, bump to `v2` by creating
`persona.v2.ts` — **do not edit `v1` files in place**. This keeps historical
data comparable.
