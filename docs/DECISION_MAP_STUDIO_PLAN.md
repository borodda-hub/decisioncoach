# Decision Map Studio — Development Plan

**Status:** Planning
**Owner:** TBD
**Target slot in roadmap:** Phase 3.5 (between Sprint 2 — Cohort CRUD/Auth, and Phase 4 — Institutional Sales)

---

## 0. Strategic positioning

### Why this feature now

Decision Map Studio is **not a side feature**. It is the strategic pivot from "coaching practice tool" to "decision platform." The original roadmap had Phase 4 (Institutional Sales) before any structural decision-modeling capability — but enterprise buyers will not pay institutional pricing for an AI persona chatbot. They will pay for a tool that helps their teams structure real strategic decisions and proves they did so. The Studio is that tool.

Inserting this between Sprint 2 and Phase 4 (rather than after) is therefore not a delay; it is what unlocks Phase 4's commercial premise.

### How it slots in

| Mode | Strategic role | Pricing tier |
|------|----------------|--------------|
| Map My Decision | Consumer hook, viral acquisition, free education | Free |
| Map a Coaching Scenario | Closes the practice → reflection → structure loop | Free w/ session |
| Instructor Assignment Mode | Doubles pedagogical surface area; drives cohort upsells | Cohort (paid) |
| Team Decision Mode | The actual enterprise product | Enterprise |

Every diagram a user creates is a research data point for Phase 5 (calibration, benchmarking). The Studio is therefore the data engine for the long-term moat as well as the near-term sales artifact.

### Differentiation

We are not competing with Analytica (quantitative modeling), Lucidchart/Miro (general diagramming), or Coda (knowledge management). We sit in a deliberate gap: **AI-assisted decision *structuring* in the Howard / SDG tradition, with pedagogy built in.** The DQ critique is the moat — no general-purpose canvas tool has it.

---

## 1. Product description

**Decision Map Studio** lets a user describe a decision in natural language and produces an editable influence diagram annotated with the six Decision Quality elements. The user can edit it manually or with AI assistance, see a real-time DQ readiness score, receive AI critique on weak elements, and hand the diagram off into a coaching session, debrief, instructor assignment, or team workspace.

Core promise: *"Tell us about your decision. We'll show you what you're missing."*

The visual grammar follows the standard influence-diagram conventions (Howard, Matheson, SDG) but extends them with DQ-specific node types so the diagram doubles as a teaching object:

| Node type | Shape | DQ dimension(s) | Color |
|-----------|-------|-----------------|-------|
| **Decision** | Rectangle | Frame, Alternatives | Blue |
| **Uncertainty** | Oval | Information | Orange |
| **Value / Objective** | Hexagon | Values | Green |
| **Information** | Rounded rect | Information | Gray |
| **Outcome** | Double rect | Reasoning | Purple |
| **Stakeholder** | Circle + person icon | Frame, Commitment | Teal |
| **Assumption** | Sticky note | Information, Reasoning | Yellow |
| **Commitment** | Pill | Commitment | Red |

| Edge type | Style | Meaning |
|-----------|-------|---------|
| Influence | Solid arrow | A causes / shapes B |
| Information | Dashed arrow | A is known when B is decided |
| Value | Double arrow | A contributes to value B |
| Dependency | Dotted | Structural dependency |

---

## 2. UX flows

### Common shell

```
┌─────────────────────────────────────────────────────────────────┐
│ Top bar: Save | Export | Share | Present | Versions | Mode     │
├─────────┬───────────────────────────────────────┬───────────────┤
│ L tools │                                       │ R inspector   │
│         │                                       │               │
│ + Node  │           CANVAS (React Flow)         │ Selected node │
│ + Arrow │                                       │ - label/desc  │
│ + Note  │                                       │ - DQ tags     │
│ Tmplts  │                                       │ - AI explain  │
│         │                                       │               │
├─────────┴───────────────────────────────────────┴───────────────┤
│ DQ readiness meter | Frame ●● Alts ● Info ●●● Vals ●● ...      │
└─────────────────────────────────────────────────────────────────┘
        AI Copilot (collapsible) → critique, suggestions, missing
```

### Flow A — Map My Decision (consumer)

1. `/studio` → empty state with prompt: *"Describe a decision you're facing"*
2. User types 1–4 sentences → **Generate**
3. Streaming progress: "Identifying decision nodes… Surfacing uncertainties… Mapping values…"
4. Diagram appears, ~10–20 nodes auto-laid out (dagre)
5. DQ meter on bottom shows initial score (e.g. Frame ✓, Alternatives ⚠, Values ✗)
6. AI Copilot suggests three things: *"You only have one alternative — what else could you do?"* etc.
7. User edits manually or accepts suggestions
8. Save → diagram persisted, shareable URL generated

### Flow B — Map a Coaching Scenario (post-debrief)

1. From `/debrief/[sessionId]`: new CTA **"Diagram this decision"**
2. Auto-generates diagram from session transcript + persona scenario text
3. AI annotates which DQ elements the *learner* helped surface vs missed
4. Diagram is linked to session — appears in session history

### Flow C — Instructor Assignment

1. Instructor in `/cohort/[cohortId]` clicks **New assignment**
2. Picks a persona/scenario or writes a custom prompt
3. Sets DQ rubric weights and a due date
4. Learner sees assignment in dashboard → opens Studio with scenario pre-loaded
5. Learner submits → instructor sees rubric-aligned summary across the cohort

### Flow D — Team Decision Mode (enterprise)

1. Team lead creates a workspace diagram with title + participants
2. Each participant opens the same diagram URL (last-write-wins for MVP, comments + presence chips)
3. Comments thread off any node; resolved comments archive
4. Final state can be exported as a **Decision Quality Audit PDF** (executive summary + diagram + DQ scores + open questions + commitments)

---

## 3. Component architecture

### Route structure

```
apps/web/app/
  (app)/
    studio/
      page.tsx                       # /studio — list + new
      new/page.tsx                   # /studio/new — natural-language intake
      [diagramId]/
        page.tsx                     # /studio/[id] — server-fetched, hydrated
        StudioShell.tsx              # client; mounts canvas + panels
        present/page.tsx             # presenter mode (read-only fullscreen)
    cohort/[cohortId]/assignments/   # instructor assignment flow
      page.tsx
      new/page.tsx
      [assignmentId]/page.tsx
```

### Component tree (apps/web/components/studio/)

```
StudioShell                          (orchestrator, owns canvas store)
├── TopBar                           (save / export / share / versions / mode)
├── LeftToolbar                      (palette of node types + templates)
├── Canvas                           (React Flow instance)
│   ├── nodes/
│   │   ├── DecisionNode.tsx
│   │   ├── UncertaintyNode.tsx
│   │   ├── ValueNode.tsx
│   │   ├── InformationNode.tsx
│   │   ├── OutcomeNode.tsx
│   │   ├── StakeholderNode.tsx
│   │   ├── AssumptionNode.tsx
│   │   └── CommitmentNode.tsx
│   ├── edges/
│   │   ├── InfluenceEdge.tsx
│   │   ├── InformationEdge.tsx
│   │   ├── ValueEdge.tsx
│   │   └── DependencyEdge.tsx
│   ├── MiniMap.tsx
│   └── Controls.tsx
├── Inspector                        (right rail; selected element details)
│   ├── NodeInspector.tsx
│   ├── EdgeInspector.tsx
│   └── DiagramInspector.tsx         (when nothing selected)
├── DQReadinessBar                   (bottom)
├── CopilotPanel                     (collapsible right; AI suggestions)
├── CommentsPanel                    (Team Mode)
└── PresencePips                     (Team Mode)
```

### State management

- **Canvas state** → React Flow's built-in Zustand store (nodes, edges, selection)
- **Server state** → fetch on mount, autosave debounced (3s) + manual save
- **Optimistic UI** → all edits land in the local store immediately; failed saves toast and roll back
- **AI streaming state** → Reader/SSE hook in CopilotPanel

### Shared package: `packages/diagram`

Pure logic that runs on both client (canvas) and server (API routes, AI prompts):

```
packages/diagram/
  src/
    types.ts                # NodeKind, EdgeKind, Diagram, DiagramNode, etc.
    schema.ts               # zod schemas for validation
    score.ts                # programmatic DQ readiness rules
    layout.ts               # dagre auto-layout
    serialize.ts            # canvas state ↔ JSON ↔ DB rows
    constants.ts            # node colors, shapes, default sizes
  index.ts
  package.json
```

This keeps the AI prompt code, the API routes, and the canvas all working off the same type definitions and scoring logic.

---

## 4. Data schema

Additions to `prisma/schema.prisma`:

```prisma
enum DiagramMode {
  PERSONAL          // Map My Decision
  COACHING_SCENARIO // post-debrief diagram
  ASSIGNMENT        // instructor-assigned
  TEAM              // enterprise team decision
}

enum NodeKind {
  DECISION
  UNCERTAINTY
  VALUE
  INFORMATION
  OUTCOME
  STAKEHOLDER
  ASSUMPTION
  COMMITMENT
}

enum EdgeKind {
  INFLUENCE
  INFORMATION
  VALUE
  DEPENDENCY
}

model Diagram {
  id           String       @id @default(cuid())
  title        String
  description  String?      @db.Text
  mode         DiagramMode  @default(PERSONAL)

  // Ownership / linking
  createdBy    User         @relation(fields: [createdById], references: [id])
  createdById  String

  session      Session?     @relation(fields: [sessionId], references: [id])
  sessionId    String?      @unique          // 1:1 with session if COACHING_SCENARIO
  cohort       Cohort?      @relation(fields: [cohortId], references: [id])
  cohortId     String?
  assignment   Assignment?  @relation(fields: [assignmentId], references: [id])
  assignmentId String?

  // Latest snapshot (denormalized for fast load)
  snapshotJson Json
  layoutJson   Json         // node positions only — separated for efficient autosave

  // Score cache (recomputed on save)
  dqScores     Json         // { frame, alternatives, information, values, reasoning, commitment, overall }

  nodes        DiagramNode[]
  edges        DiagramEdge[]
  versions     DiagramVersion[]
  comments     DiagramComment[]

  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  deletedAt    DateTime?

  @@index([createdById])
  @@index([cohortId])
  @@index([assignmentId])
  @@map("diagrams")
}

model DiagramNode {
  id          String    @id @default(cuid())
  diagram     Diagram   @relation(fields: [diagramId], references: [id], onDelete: Cascade)
  diagramId   String
  kind        NodeKind
  label       String
  description String?   @db.Text
  dqTags      String[]                       // ["frame","alternatives"]
  confidence  Float?                         // 0..1, AI's stated confidence in this node
  data        Json                           // freeform — owner, deadline, citations, etc.

  outgoing    DiagramEdge[] @relation("EdgeSource")
  incoming    DiagramEdge[] @relation("EdgeTarget")

  createdAt   DateTime  @default(now())

  @@index([diagramId, kind])
  @@map("diagram_nodes")
}

model DiagramEdge {
  id           String   @id @default(cuid())
  diagram      Diagram  @relation(fields: [diagramId], references: [id], onDelete: Cascade)
  diagramId    String
  kind         EdgeKind
  source       DiagramNode @relation("EdgeSource", fields: [sourceId], references: [id], onDelete: Cascade)
  sourceId     String
  target       DiagramNode @relation("EdgeTarget", fields: [targetId], references: [id], onDelete: Cascade)
  targetId     String
  label        String?
  rationale    String?  @db.Text             // AI explanation of why this edge exists

  createdAt    DateTime @default(now())

  @@index([diagramId])
  @@index([sourceId])
  @@index([targetId])
  @@map("diagram_edges")
}

model DiagramVersion {
  id              String   @id @default(cuid())
  diagram         Diagram  @relation(fields: [diagramId], references: [id], onDelete: Cascade)
  diagramId       String
  versionNumber   Int
  snapshotJson    Json                       // full diagram state at this version
  dqScores        Json
  authoredBy      User     @relation(fields: [authoredById], references: [id])
  authoredById    String
  changeSummary   String?  @db.Text          // human or AI-generated
  promptVersion   String?                    // which AI prompt produced this, if any
  createdAt       DateTime @default(now())

  @@unique([diagramId, versionNumber])
  @@index([diagramId])
  @@map("diagram_versions")
}

model DiagramComment {
  id           String   @id @default(cuid())
  diagram      Diagram  @relation(fields: [diagramId], references: [id], onDelete: Cascade)
  diagramId    String
  nodeId       String?                       // null = comment on diagram as a whole
  author       User     @relation(fields: [authorId], references: [id])
  authorId     String
  body         String   @db.Text
  resolvedAt   DateTime?
  createdAt    DateTime @default(now())

  @@index([diagramId])
  @@map("diagram_comments")
}

model Assignment {
  id            String   @id @default(cuid())
  cohort        Cohort   @relation(fields: [cohortId], references: [id], onDelete: Cascade)
  cohortId      String
  title         String
  prompt        String   @db.Text
  rubricJson    Json                         // weighted DQ dimensions
  dueAt         DateTime?
  createdBy     User     @relation(fields: [createdById], references: [id])
  createdById   String
  diagrams      Diagram[]
  createdAt     DateTime @default(now())

  @@index([cohortId])
  @@map("assignments")
}
```

Update `User`, `Session`, `Cohort` to add reverse relations.

**Why hybrid (snapshot JSON + normalized rows)?** The snapshot loads the canvas in a single query with no joins. The normalized rows let us run analytics across diagrams (most common missing element, average alternative count per cohort, calibration vs human raters in Phase 5) without parsing JSON in SQL. We pay 2× write cost per save, which is fine — diagrams save infrequently.

---

## 5. AI prompt architecture

All prompts live in `packages/ai/prompts/` with `vN` versioning, matching existing `persona.v1.ts` / `scoring.v1.ts` pattern.

### `diagram-generate.v1.ts`

- **Input:** natural-language description (≤500 tokens), optional context (session transcript, scenario)
- **Output:** structured JSON via Anthropic tool use, validated by `packages/diagram/schema.ts`
- **Behavior:** identify a single root decision; surface 2–4 alternatives, 2–5 uncertainties, 2–4 values, 1–3 stakeholders, 1–2 assumptions, 1–2 commitments
- **Constraints:** explicit instruction to *under-suggest* alternatives if the user only mentioned one, so the user feels their thinking represented before AI expands it

### `diagram-critique.v1.ts`

- **Input:** diagram JSON + (optional) original prompt
- **Output:** streaming markdown organized by 6 DQ dimensions + structured `suggestions[]` array (ghost nodes/edges the user can accept)
- **Behavior:** Socratic, not directive. *"Your decision frame is clear, but you have only one alternative. What if [X]? What if [Y]?"* Never says *"You should choose A."*

### `diagram-suggest.v1.ts`

- **Input:** diagram JSON + selected node/edge
- **Output:** 1–3 inline suggestions ("Add a stakeholder for who approves this decision")
- **Behavior:** terse, contextual; surfaces in the inspector for the selected element

### Token budget

| Prompt | Avg input | Avg output | Per-call est cost (Sonnet 4.6) |
|--------|-----------|------------|-------------------------------|
| Generate | 600 | 1500 | ~$0.025 |
| Critique | 2500 | 1500 | ~$0.030 |
| Suggest | 2500 | 200 | ~$0.012 |

Critique is the most expensive. Cache the critique JSON keyed by `(diagramId, version)` so repeated views are free.

### Structural DQ scoring (no AI)

In `packages/diagram/score.ts`, deterministic rules computed on every save:

| Dimension | Rule |
|-----------|------|
| Frame | exactly one DECISION node, has owner stakeholder edge, has non-empty description → 0..1 |
| Alternatives | n alternatives ≥ 3 → 1.0; 2 → 0.6; 1 → 0.2; 0 → 0 |
| Information | n UNCERTAINTY nodes connected to decision ≥ 2 → 1.0; ratio scoring below |
| Values | n VALUE nodes ≥ 2 *and* connected to outcome → 1.0 |
| Reasoning | no cycles in influence edges, all edges have direction → 1.0 |
| Commitment | ≥1 COMMITMENT node with stakeholder + (deadline or sequence) → 1.0 |

Programmatic score is instant and runs on every edit (debounced). AI critique is on-demand.

---

## 6. API routes

All under `apps/web/app/api/diagrams/`. Follow existing pattern (zod validation, `getDbUser`, server-only AI calls).

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/diagrams` | Create blank or from snapshot |
| `GET`  | `/api/diagrams` | List user's diagrams |
| `GET`  | `/api/diagrams/[id]` | Load full diagram |
| `PATCH` | `/api/diagrams/[id]` | Save (writes new version + updates snapshot) |
| `DELETE` | `/api/diagrams/[id]` | Soft delete |
| `POST` | `/api/diagrams/generate` | NL → diagram (streams progress) |
| `POST` | `/api/diagrams/[id]/critique` | Streams DQ critique |
| `POST` | `/api/diagrams/[id]/suggest` | Inline suggestion for selected element |
| `GET`  | `/api/diagrams/[id]/versions` | Version history |
| `POST` | `/api/diagrams/[id]/versions/[v]/restore` | Restore version |
| `POST` | `/api/diagrams/[id]/comments` | Add comment |
| `PATCH` | `/api/diagrams/[id]/comments/[cid]` | Resolve / edit comment |
| `GET`  | `/api/diagrams/[id]/export?format=pdf\|png\|json` | Export |
| `POST` | `/api/cohorts/[id]/assignments` | Instructor: create assignment |
| `GET`  | `/api/cohorts/[id]/assignments/[aid]/submissions` | Instructor: view submissions |

---

## 7. MVP feature list

**In:**
- React Flow canvas with all 8 node types and 4 edge types
- Drag-to-create from left toolbar
- Inspector panel for any selected node/edge
- NL → AI generation (Flow A)
- Programmatic DQ readiness meter (live)
- AI critique on demand (streaming)
- Save / autosave / version history
- Export to PDF and PNG
- Map a Coaching Scenario (Flow B) — diagram-from-debrief CTA
- Single-user editing (last-write-wins if two tabs open; no presence indicator)

**Out (deferred to V2+):**
- Real-time multi-user collaboration (CRDTs / Liveblocks)
- Presence indicators
- Templates marketplace (a few hardcoded templates ship in MVP)
- Probabilistic modeling (no Monte Carlo, no expected utility)
- Mobile editing (read-only on mobile is fine; editing is desktop-first)
- Voice input
- Diagram comparison / diff view
- Public sharing (share-link with sign-in only for MVP)

**Acceptance criteria:**
- A new user can land on `/studio/new`, type 2 sentences, and see a usable diagram in <30 seconds
- DQ score updates within 200ms of any edit
- Save round-trip <500ms p95
- Generation success rate ≥95% (no JSON parse failures, all node references resolve)
- A learner can open a debrief and create a linked diagram in one click

---

## 8. Advanced feature roadmap

### V2 — Collaboration (post-MVP, ~3 weeks)
- Real-time co-editing via Yjs + WebSocket (or Liveblocks managed)
- Presence cursors and selection
- Live comment threads
- Presenter mode with follow-the-leader

### V3 — Templates and pedagogy (~2 weeks)
- Template library (career, hiring, capital allocation, M&A, R&D portfolio)
- Tutorial overlays
- Side-by-side "good vs your diagram" comparison
- Inter-rater calibration tool (Phase 5 enabler)

### V4 — Quantitative layer (enterprise, ~6 weeks)
- Probabilities on uncertainty nodes
- Tradeoff weights on value nodes
- Decision tree expansion view
- Sensitivity analysis (tornado diagrams)
- Expected utility calc with Monte Carlo
- Natural deferral point: only Enterprise customers ask for this

### V5 — Decision audit and benchmarking (~4 weeks)
- Auto-generated Decision Quality Audit PDF (exec summary, diagram, scores, open questions, commitments, sign-offs)
- Cross-diagram benchmarking dashboard (cohort, org, industry medians)
- Anonymized research dataset export
- LTI 1.3 grade-passback (rubric scores → LMS)

---

## 9. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| AI generates structurally invalid diagrams (orphan nodes, cycles) | Medium | High | Strict zod validation; auto-repair pass before render; reject + retry on schema failure |
| Canvas perf collapses past ~100 nodes | Low | Medium | React Flow handles 500+ fine; cap MVP at 100 with friendly limit message |
| Users feel AI does too much, removing the learning | Medium | High | Default mode = AI-suggests, user-accepts; never auto-applies; explicit "Generate from scratch" requires button |
| Instructors don't adopt assignment mode | Medium | Medium | Ship 3 ready-to-use assignment templates with rubric pre-filled |
| Team Mode without real-time collab feels broken | High | Medium | Be explicit in UX copy that it's async-first for V1; presence pips show last-edited-by |
| Competitive response from Lucid/Miro adding "AI decision templates" | Medium | Low | Our moat is the DQ critique + pedagogical context, not the canvas |
| Token cost balloons on Critique calls | Medium | Medium | Cache critique by version hash; rate-limit free tier to 5/day |
| Schema migration touches User, Cohort, Session relations | Low | Medium | Additive only — no destructive changes; relations are optional FKs |
| React Flow license confusion (they sell "Pro" examples) | Low | Low | Core lib is MIT; we use only OSS components; document in package.json comment |
| Export-to-PDF rendering diverges from on-screen canvas | Medium | Low | Use react-pdf with same node component shapes; visual regression tests in CI |

---

## 10. Sprint plan (next sprint = DM-0)

Each sprint ≈ 2–3 working days. Total MVP = ~3 weeks of focused work.

### Sprint DM-0 — Foundations (1 day)
- [ ] Add deps: `@xyflow/react`, `@react-pdf/renderer`, `dagre`, `html-to-image`, `zustand`
- [ ] Scaffold `packages/diagram` (types, zod schemas, score stub, layout stub)
- [ ] Add Prisma models from §4 + migration `add_diagrams`
- [ ] Update `Cohort`, `Session`, `User` reverse relations
- [ ] Empty `apps/web/app/(app)/studio/page.tsx` with shell

### Sprint DM-1 — Canvas MVP (3 days)
- [ ] React Flow integration in `StudioShell`
- [ ] All 8 custom node components with shape + color per §1
- [ ] All 4 edge components
- [ ] LeftToolbar with drag-to-create
- [ ] Inspector for selected node/edge
- [ ] Basic save/load (no versioning yet)
- [ ] Auto-layout via dagre on first paint

### Sprint DM-2 — AI generation (3 days)
- [ ] `packages/ai/prompts/diagram-generate.v1.ts`
- [ ] Anthropic tool-use wiring with zod validation
- [ ] `/api/diagrams/generate` streaming route
- [ ] `/studio/new` page with NL textarea + streaming progress UI
- [ ] Auto-layout newly generated diagrams
- [ ] Error path: schema validation failure → 1 retry with feedback

### Sprint DM-3 — DQ score + critique (3 days)
- [ ] `packages/diagram/score.ts` with all 6 dimension rules
- [ ] DQReadinessBar component, live-updating
- [ ] `packages/ai/prompts/diagram-critique.v1.ts`
- [ ] `/api/diagrams/[id]/critique` streaming route
- [ ] CopilotPanel UI with streaming markdown + acceptable suggestions
- [ ] "Accept suggestion" wires through to canvas store

### Sprint DM-4 — Persistence + export (2 days)
- [ ] DiagramVersion writes on every save
- [ ] Version history dropdown in TopBar
- [ ] Restore version action
- [ ] PDF export via `@react-pdf/renderer` (server route)
- [ ] PNG export via `html-to-image` (client)
- [ ] JSON export (raw)

### Sprint DM-5 — Mode integrations (3 days)
- [ ] **Flow B**: "Diagram this decision" CTA on `/debrief/[sessionId]`; pre-fill from session
- [ ] **Flow C**: Assignment model + `/cohort/[id]/assignments/new` + learner submission flow
- [ ] **Flow D (lite)**: Comments on nodes; last-edited-by chip; share link (sign-in required)
- [ ] Nav link to `/studio` for all signed-in users
- [ ] Pricing-tier check stub (returns true for now; wires up in Phase 4)

### Sprint DM-6 — Polish + acceptance (2 days)
- [ ] Empty states, error boundaries
- [ ] Loading skeletons
- [ ] Keyboard shortcuts (delete, duplicate, undo via React Flow)
- [ ] 3 hardcoded templates (Career Decision, Hiring Decision, Capital Allocation)
- [ ] Performance pass: lazy-load Studio bundle, dynamic import React Flow
- [ ] Acceptance test: each criterion in §7 verified manually

---

## Decisions made (locked in before DM-0)

1. **Pricing.** Free unlimited diagrams for MVP. Premium gate added later. Implementation: stub `canUseStudio(user)` helper that always returns `true`; flip in Phase 4.
2. **Branding & placement.** Ships as **"Decision Map Studio"** but as an in-app feature, not a sub-brand. Add a **"Studio"** item to the main nav (between "Get Coached" and "Cohort"), icon = `Network` from lucide.
3. **Three integration entry points** (all in MVP scope):
   - **Flow A — Standalone:** `/studio` and `/studio/new` from the nav. NL-to-diagram or blank canvas.
   - **Flow B — From practice debrief:** CTA on `/debrief/[sessionId]` → creates a `Diagram` with `mode = COACHING_SCENARIO`, `sessionId` set, pre-filled from persona scenario + learner's coaching transcript. Visualizes the *persona's* decision.
   - **Flow B2 — From Expert Coach session:** CTA on `/coach` (and on its post-session view if one exists) → creates a `Diagram` with `mode = COACHING_SCENARIO`, `sessionId` set (the coach session's id), pre-filled from the user's own decision context. Visualizes the *user's* decision.
   The two B variants share infrastructure; the only difference is which side of the conversation seeds the prompt. Add a `coachingPerspective` field on the AI prompt input ("PERSONA" | "USER") rather than two separate routes.
4. **Mobile.** Desktop-only editing for MVP. Mobile = read-only diagram view (existing PDF-style render).
5. **Anonymous trial.** **Yes**, with a localStorage-only implementation:
   - Unsigned visitor can land on `/studio/new`, generate one diagram, and edit freely
   - All state lives in localStorage; no DB writes
   - "Save" button → Clerk sign-in modal → on first sign-in, import localStorage diagram into the user's account (single POST to `/api/diagrams` with the snapshot)
   - One generation per browser; subsequent generations require sign-in
6. **AI model split:** `claude-sonnet-4-6` for `diagram-generate` and `diagram-suggest`. `claude-opus-4-7` for `diagram-critique` only — quality matters most for the Socratic critique. Cache critique results by `(diagramId, versionNumber)` hash; re-opening a saved diagram never re-bills critique.
7. **Auto-save cadence:** 3-second debounce on canvas edits.

These are committed. If anything below conflicts with them, the decision above wins.
