# Roadmap

This is the single source of truth for what is live, what is next, and
what is deferred. Each row has an honest status label.

## Phase 1 — MVP Stabilization (Sprint 1, this commit)

| Item                            | Status   |
|---------------------------------|----------|
| Monorepo split                  | ✓ Live   |
| Server-side AI layer            | ✓ Live   |
| Versioned prompts               | ✓ Live   |
| Postgres + Prisma               | ✓ Live   |
| Session persistence             | ✓ Live   |
| Message scoring persistence     | ✓ Live   |
| Debrief storage                 | ✓ Live   |
| Cohort analytics (real data)    | ✓ Live   |
| CSV / JSON exports              | ✓ Live   |
| Zod validation of AI output     | ✓ Live   |
| Demo seed (4 personas + cohort) | ✓ Live   |

## Phase 2 — Classroom Pilot Readiness (Sprint 2)

- Real auth (email magic-link or Clerk, your call — Sprint 1 uses a
  hardcoded "Demo Learner" row).
- Cohort CRUD: instructors can create a cohort and share a join code.
- Learner join-code flow.
- Instructor view: list sessions in a cohort, open transcripts.
- Privacy copy + consent checkbox on first session.
- Session archival (soft delete).

## Phase 3 — Learning Depth

- Per-learner progress trends (improvement over sessions).
- Retry mode (resume or restart a scenario).
- Recommended next scenario based on weakest DQ element.
- Multi-session persona arcs.
- Reflection prompt + saved journal entries.

## Phase 4 — Institutional Sales

- Organizations table + admin view.
- Branded cohorts (logo, color scheme).
- PDF cohort reports.
- LTI 1.3 grade-passback planning.
- SSO (SAML or OIDC) planning.
- Scenario builder UI (persona + scenario decoupled in DB, UI to edit).

## Phase 5 — Research and Data Moat

- `human_ratings` table + rater UI for pilot transcripts.
- Inter-rater reliability reports (Cohen's / Krippendorff's alpha).
- Prompt-version comparison dashboard.
- Anonymized benchmark dataset export.
- Cross-cohort comparison charts.

## Phase 6 — Enterprise Platform Expansion

- Team decision facilitation mode (multi-user session).
- Enterprise benchmarking (our cohort vs industry median).
- Public API + white-label scoring endpoint.
- Decision audit workflows.
- Leadership development modules tied to org competency frameworks.

## Deliberate non-goals (for now)

- Native mobile apps. The web app is mobile-responsive; native comes
  only after the pilot proves retention.
- Voice coaching. Text-only until scoring validity is established.
- Custom LLM fine-tuning. Claude via API remains the primary provider
  until we have pilot data worth fine-tuning on.
