import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@dc/db';
import { DQ_KEYS, overallScore, type DQScores } from '@dc/shared';

/**
 * Real cohort analytics. Replaces MOCK_COHORT from the prototype.
 *
 * Shape is intentionally close to the old mock so the dashboard component
 * needs minimal changes. Every number here is SQL-backed.
 */
export async function GET(
  _req: Request,
  { params }: { params: { cohortId: string } },
) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const cohort = await prisma.cohort.findUnique({
      where: { id: params.cohortId },
      include: {
        learners: {
          include: {
            sessions: {
              include: { sessionScore: true },
              orderBy: { startedAt: 'desc' },
            },
          },
        },
      },
    });
    if (!cohort) return NextResponse.json({ error: 'Cohort not found' }, { status: 404 });

    // Per-learner aggregates.
    const learners = cohort.learners.map((u) => {
      const completed = u.sessions.filter((s) => s.sessionScore);
      const scores = completed.map((s) => s.sessionScore!);

      const avgDims: DQScores = {
        frame: avg(scores.map((s) => s.frame)),
        alternatives: avg(scores.map((s) => s.alternatives)),
        information: avg(scores.map((s) => s.information)),
        values: avg(scores.map((s) => s.values)),
        reasoning: avg(scores.map((s) => s.reasoning)),
        commitment: avg(scores.map((s) => s.commitment)),
      };

      // Naive trend: compare last two completed sessions' overall scores.
      let trend: 'up' | 'down' | 'flat' = 'flat';
      if (scores.length >= 2) {
        const delta = scores[0].overall - scores[1].overall;
        if (delta > 0.05) trend = 'up';
        else if (delta < -0.05) trend = 'down';
      }

      return {
        id: u.id,
        name: u.name,
        sessions: completed.length,
        avgDQ: avg(scores.map((s) => s.overall)),
        scores: avgDims,
        trend,
        lastActive: u.sessions[0]?.startedAt ?? null,
      };
    });

    // Cohort-wide aggregates.
    const allAvgs = learners.map((l) => l.avgDQ).filter((n) => n > 0);
    const cohortAvg = avg(allAvgs);

    const elementAvgs: DQScores = {
      frame: avg(learners.map((l) => l.scores.frame)),
      alternatives: avg(learners.map((l) => l.scores.alternatives)),
      information: avg(learners.map((l) => l.scores.information)),
      values: avg(learners.map((l) => l.scores.values)),
      reasoning: avg(learners.map((l) => l.scores.reasoning)),
      commitment: avg(learners.map((l) => l.scores.commitment)),
    };

    let strongestKey: keyof DQScores = 'frame';
    let weakestKey: keyof DQScores = 'frame';
    for (const k of DQ_KEYS) {
      if (elementAvgs[k] > elementAvgs[strongestKey]) strongestKey = k;
      if (elementAvgs[k] < elementAvgs[weakestKey]) weakestKey = k;
    }

    return NextResponse.json({
      cohort: { id: cohort.id, name: cohort.name },
      summary: {
        learnerCount: cohort.learners.length,
        totalSessions: learners.reduce((n, l) => n + l.sessions, 0),
        cohortAvg,
        strongestKey,
        weakestKey,
        elementAvgs,
      },
      learners,
    });
  } catch (err) {
    console.error('[GET /api/cohorts/:id/analytics]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}

function avg(xs: number[]): number {
  if (xs.length === 0) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}
