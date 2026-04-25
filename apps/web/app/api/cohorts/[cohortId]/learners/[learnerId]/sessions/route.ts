import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@dc/db';

export async function GET(
  _req: Request,
  { params }: { params: { cohortId: string; learnerId: string } },
) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const sessions = await prisma.session.findMany({
      where: {
        userId: params.learnerId,
        cohortId: params.cohortId,
        status: 'COMPLETED',
        deletedAt: null,
      },
      include: {
        persona: { select: { name: true, avatar: true, background: true } },
        sessionScore: true,
      },
      orderBy: { startedAt: 'desc' },
    });

    return NextResponse.json({
      sessions: sessions.map((s) => ({
        id: s.id,
        startedAt: s.startedAt,
        completedAt: s.completedAt,
        persona: s.persona
          ? { name: s.persona.name, avatar: s.persona.avatar, background: s.persona.background }
          : null,
        overall: s.sessionScore?.overall ?? null,
      })),
    });
  } catch (err) {
    console.error('[GET /api/cohorts/:id/learners/:id/sessions]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
