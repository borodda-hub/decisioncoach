import { prisma } from '@dc/db';
import { notFound } from 'next/navigation';
import { CoachingSession } from './CoachingSession';
import type { DQScores } from '@dc/shared';

export default async function CoachingSessionPage({
  params,
}: {
  params: { sessionId: string };
}) {
  const session = await prisma.session.findUnique({
    where: { id: params.sessionId },
    include: {
      persona: true,
      messages: { orderBy: [{ turnNumber: 'asc' }, { createdAt: 'asc' }] },
      messageScores: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });

  if (!session || !session.persona) notFound();

  const latest = session.messageScores[0];
  const initialScores: DQScores | null = latest
    ? {
        frame: latest.frameBlended,
        alternatives: latest.alternativesBlended,
        information: latest.informationBlended,
        values: latest.valuesBlended,
        reasoning: latest.reasoningBlended,
        commitment: latest.commitmentBlended,
      }
    : null;

  return (
    <CoachingSession
      sessionId={session.id}
      persona={{
        slug: session.persona.slug,
        name: session.persona.name,
        avatar: session.persona.avatar,
        background: session.persona.background,
        turns: session.persona.turns,
      }}
      initialMessages={session.messages.map((m) => ({
        id: m.id,
        sender: m.sender as 'COACH' | 'PERSONA',
        content: m.content,
        turnNumber: m.turnNumber,
      }))}
      initialScores={initialScores}
      initialTurn={Math.max(0, ...session.messages.map((m) => m.turnNumber))}
      initialDone={session.status === 'COMPLETED'}
    />
  );
}
