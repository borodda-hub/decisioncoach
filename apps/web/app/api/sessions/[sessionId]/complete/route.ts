import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@dc/db';
import { overallScore, type DQScores } from '@dc/shared';

/**
 * Mark a session completed and denormalize the final blended scores into
 * session_scores for cheap cohort-dashboard queries.
 */
export async function POST(
  _req: Request,
  { params }: { params: { sessionId: string } },
) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const session = await prisma.session.findUnique({
      where: { id: params.sessionId },
      include: {
        messageScores: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (session.status === 'COMPLETED') {
      return NextResponse.json({ ok: true, alreadyCompleted: true });
    }

    const latest = session.messageScores[0];
    const finalScores: DQScores = latest
      ? {
          frame: latest.frameBlended,
          alternatives: latest.alternativesBlended,
          information: latest.informationBlended,
          values: latest.valuesBlended,
          reasoning: latest.reasoningBlended,
          commitment: latest.commitmentBlended,
        }
      : { frame: 0, alternatives: 0, information: 0, values: 0, reasoning: 0, commitment: 0 };

    await prisma.$transaction([
      prisma.session.update({
        where: { id: session.id },
        data: { status: 'COMPLETED', completedAt: new Date() },
      }),
      prisma.sessionScore.upsert({
        where: { sessionId: session.id },
        create: {
          sessionId: session.id,
          ...finalScores,
          overall: overallScore(finalScores),
        },
        update: {
          ...finalScores,
          overall: overallScore(finalScores),
        },
      }),
    ]);

    return NextResponse.json({ ok: true, finalScores });
  } catch (err) {
    console.error('[POST /api/sessions/:id/complete]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
