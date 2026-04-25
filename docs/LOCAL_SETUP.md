# DecisionCoach — Local Development Setup

This guide walks an external collaborator through getting DecisionCoach running on their machine from scratch.

---

## Prerequisites

| Tool | Minimum version | Install |
|------|----------------|---------|
| Node.js | 20.x | https://nodejs.org or `nvm install 20` |
| pnpm | 8.x | `npm install -g pnpm@8` |
| Docker (optional) | any recent | https://docs.docker.com/get-docker/ |

Verify before continuing:

```bash
node --version   # should print v20.x.x
pnpm --version   # should print 8.x.x
```

---

## 1. Get the code

```bash
git clone <repo-url> decisioncoach
cd decisioncoach
```

---

## 2. Install dependencies

```bash
pnpm install
```

This installs packages for the monorepo root, `apps/web`, and all packages under `packages/`.

---

## 3. Configure environment variables

DecisionCoach uses a **split env** — there are two files you must create and keep in sync:

| File | Who reads it |
|------|-------------|
| `.env` (repo root) | Prisma CLI and seed scripts |
| `apps/web/.env.local` | Next.js at runtime |

> **Why two files?** Next.js only reads `.env.local` from its own directory (`apps/web/`). It does not traverse up to the monorepo root. Prisma, run from the repo root, reads the root `.env`. Any key that both Prisma and the app need must be in both files.

### 3a. Create root `.env`

```bash
cp .env.example .env
```

Then open `.env` and fill in every placeholder. See the **Variable Reference** section below.

### 3b. Create `apps/web/.env.local`

```bash
cp .env.example apps/web/.env.local
```

This file is intentionally not committed (it is `.gitignore`d). Fill it in with the **same values** you put in the root `.env`, then add the Clerk keys (which are not in `.env.example` because they were added in Sprint 2 — see below).

---

## Variable Reference

### DATABASE_URL

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
```

You have two options:

**Option A — Use the shared Supabase project (recommended for collaborators)**

Get the full connection string from the project owner. A few things to know:

- The host is the **session-mode pooler** (`aws-1-us-east-1.pooler.supabase.com`), **port 5432**.
- Do **not** use port 6543 (transaction mode) — Prisma migrations require session mode.
- Do **not** use the direct Supabase connection string (`db.[ref].supabase.co`) — it is IPv6-only on this plan and will time out.

**Option B — Run a local Postgres with Docker**

```bash
docker run --name dc-postgres \
  -e POSTGRES_PASSWORD=dev \
  -e POSTGRES_DB=decisioncoach \
  -p 5432:5432 \
  -d postgres:16
```

Then set:

```
DATABASE_URL="postgresql://postgres:dev@localhost:5432/decisioncoach?schema=public"
```

With Option B you will run migrations and seed locally (step 4). You will start with an empty database, not the shared one.

---

### ANTHROPIC_API_KEY

```
ANTHROPIC_API_KEY="sk-ant-..."
```

- Get this from the project owner **or** create your own key at https://console.anthropic.com.
- This key is **server-only** — it must never appear in browser-side code or be prefixed `NEXT_PUBLIC_`.

### ANTHROPIC_MODEL

```
ANTHROPIC_MODEL="claude-sonnet-4-6"
```

Leave this as-is unless you have a specific reason to change models.

---

### Clerk keys (Sprint 2 — auth)

Clerk handles authentication. You need four values, all from the Clerk dashboard.

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

You have two options:

**Option A — Use the shared Clerk test application**

Get both keys from the project owner. The test application is `flying-zebra-55.clerk.accounts.dev`.

**Option B — Create your own Clerk dev application**

1. Go to https://dashboard.clerk.com and create a new application.
2. Choose **Email** and **Google** as sign-in options (to match the existing UI).
3. From the API Keys page, copy the **Publishable key** and **Secret key**.
4. Paste them into both your root `.env` and `apps/web/.env.local`.

> With Option B you will have a separate user directory — accounts created locally will not exist in the shared Supabase, but you can still run the app end-to-end.

---

### App config

```
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

Leave these as-is for local development.

---

## Complete `.env` and `apps/web/.env.local` template

Both files should contain the same values:

```env
# ─── Database ─────────────────────────────────────────────────────────────────
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"

# ─── Claude API (server-only — never expose to the browser) ───────────────────
ANTHROPIC_API_KEY="sk-ant-..."
ANTHROPIC_MODEL="claude-sonnet-4-6"

# ─── Auth (Clerk) ─────────────────────────────────────────────────────────────
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# ─── App config ───────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

> **Security reminder:** Neither `.env` nor `apps/web/.env.local` is committed to git. Do not paste real credentials into any file that might be committed (e.g., `.env.example`, source files, commit messages).

---

## 4. Set up the database

Run from the **repo root**:

```bash
# Apply all migrations
pnpm db:migrate

# Seed the 4 personas
pnpm db:seed
```

If you are using the shared Supabase instance (Option A), the database is already migrated and seeded — **skip this step** unless you want to re-seed.

To browse the data visually:

```bash
pnpm db:studio
# Opens Prisma Studio at http://localhost:5555
```

---

## 5. Start the dev server

```bash
pnpm dev
```

This runs `pnpm --filter web dev`, which starts Next.js on **http://localhost:3000**.

---

## Project structure overview

```
apps/
  web/                  Next.js 14 App Router frontend
    app/
      (marketing)/      Public pages: landing, about
      (app)/            Auth-protected: practice, coach, debrief, cohort
      api/              Server routes — all Claude API and DB calls live here
    components/         Reusable UI (dq/, chat/, persona/, debrief/, cohort/)
    lib/                Client-side helpers and fetchers
packages/
  ai/                   Claude service layer — SERVER ONLY, never imported by client components
  db/                   Prisma client export
  shared/               DQ constants, scoring tokens, shared types
prisma/
  schema.prisma         Full data model
scripts/
  seed.ts               Seeds the 4 persona rows
```

---

## Common issues

### `DATABASE_URL` not picked up by Next.js

Next.js does not read the root `.env`. Make sure `apps/web/.env.local` exists and contains `DATABASE_URL`.

### Prisma migration fails with "connection refused" or timeout

- Confirm you are using the **session pooler** on port **5432**, not 6543 or the direct connection.
- If using Docker, confirm the container is running: `docker ps`.

### Clerk redirect loop on sign-in

- Confirm `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are in `apps/web/.env.local`.
- Confirm the values match the correct Clerk application (test vs. production).

### `pnpm install` fails on Apple Silicon

Prisma ships native binaries. If you see a binary mismatch error:

```bash
pnpm prisma generate
```

---

## What is live vs. in progress

| Feature | Status |
|---------|--------|
| Persona coaching chat | Live |
| Real-time DQ scoring | Live |
| Session persistence | Live (Postgres) |
| Debrief storage & view | Live |
| Cohort analytics | Live (SQL-backed) |
| Cohort CRUD + join codes | Sprint 2 (in progress) |
| Instructor accounts | Sprint 2 (in progress) |
| Scenario builder UI | Sprint 3+ |
