# DecisionCoach.io

AI-powered Decision Quality coaching practice, debrief, and cohort analytics platform.

This repository is the **Sprint 1 MVP refactor** of the original single-file
prototype (`DecisionCoach.jsx`, ~600 lines, all state and AI calls in the
browser). Sprint 1 ships:

- A **Next.js** frontend split into focused components and route segments.
- A **server-side AI layer** (`packages/ai`) — no more Claude calls from the browser.
- **Versioned prompts** (`persona.v1.ts`, `scoring.v1.ts`, `debrief.v1.ts`, `expert.v1.ts`).
- **Postgres + Prisma** persistence for users, sessions, messages, scores, and debriefs.
- A **real cohort analytics** endpoint that reads the database (no mock data).
- **CSV/JSON exports** for cohort summaries and session transcripts.
- **Prompt-version metadata** on every AI-generated row.

## What this replaces

The original `DecisionCoach.jsx` held:
- all six views (landing, dashboard, coaching, debrief, cohort, expert, about)
- the `personaPrompt`, `scoringPrompt`, `debriefPrompt`, `expertPrompt` builders
- `callAI`, `callScore`, `callDebrief` with `fetch('https://api.anthropic.com/...')` in the browser
- `MOCK_COHORT` (12 hand-written learners)
- all state in a single `useState` pyramid

All of it is now either moved or deliberately rehomed. See `MIGRATION.md`.

## Layout

```
apps/
  web/                  Next.js App Router frontend
    app/
      (marketing)/      landing, about
      (app)/            practice, coach, debrief/[id], cohort/[id]
      api/              server routes (all AI + DB calls live here)
    components/
      dq/               DQRadar, HBar, score helpers
      chat/             Bubble, LoadingDots, Composer
      persona/          PersonaCard, PersonaHeader
      debrief/          TurnCard, StrengthsPanel
      cohort/           LearnerRow, CohortSummaryCards
    lib/                client-side helpers (fetchers, hooks)
packages/
  ai/                   Claude service layer (SERVER-ONLY)
    prompts/            versioned prompt builders
    src/                client, schemas, types
  db/                   Prisma client export
  shared/               DQ constants, tokens, shared types
prisma/
  schema.prisma         data model
scripts/
  seed.ts               seed the 4 original personas
```

## Setup

```bash
# 1. Install
pnpm install   # or npm install

# 2. Configure
cp .env.example .env
# Fill in DATABASE_URL and ANTHROPIC_API_KEY

# 3. Database
pnpm prisma migrate dev
pnpm tsx scripts/seed.ts

# 4. Run
pnpm --filter web dev
```

## What's next (Sprint 2)

- Cohort CRUD + join codes
- Instructor auth + role-based views
- Scenario table (move persona definitions out of seed script)
- Human-rater calibration table + import UI
- Full retry/history views for learners

See `docs/ROADMAP.md` for the full phased plan.

## Honest status labels

| Feature                 | Status                  |
|-------------------------|-------------------------|
| Persona chat            | Live (server-side AI)   |
| Real-time DQ scoring    | Live (server-side AI)   |
| Session persistence     | Live (Postgres)         |
| Debrief storage         | Live (Postgres)         |
| Cohort analytics        | Live (SQL-backed)       |
| Cohort CRUD + join flow | **Sprint 2**            |
| Instructor accounts     | **Sprint 2**            |
| Scenario builder UI     | **Sprint 3+**           |
| Human calibration       | **Phase 5**             |
| LTI / SSO / white-label | **Phase 4–6**           |
