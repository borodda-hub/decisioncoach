import { prisma } from '@dc/db';
import { notFound } from 'next/navigation';
import { DebriefView } from './DebriefView';
import type { DQScores } from '@dc/shared';

export default async function DebriefPage({
  params,
}: {
  params: { sessionId: string };
}) {
  const session = await prisma.session.findUnique({
    where: { id: params.sessionId },
    include: {
      persona: true,
      messages: {
        orderBy: [{ turnNumber: 'asc' }, { createdAt: 'asc' }],
      },
      messageScores: { orderBy: { createdAt: 'asc' } },
      sessionScore: true,
    },
  });

  if (!session || !session.persona) notFound();

  const coachTurns = session.messages
    .filter((m) => m.sender === 'COACH')
    .map((m) => ({ id: m.id, content: m.content, turnNumber: m.turnNumber }));

  // Full transcript (Coach + Persona) for AI context when diagramming the scenario.
  const transcript = session.messages
    .map((m) => `${m.sender === 'COACH' ? 'Coach' : session.persona!.name}: ${m.content}`)
    .join('\n\n');

  const perTurnScores: DQScores[] = session.messageScores.map((s) => ({
    frame: s.frameBlended,
    alternatives: s.alternativesBlended,
    information: s.informationBlended,
    values: s.valuesBlended,
    reasoning: s.reasoningBlended,
    commitment: s.commitmentBlended,
  }));

  const finalScores: DQScores | null = session.sessionScore
    ? {
        frame: session.sessionScore.frame,
        alternatives: session.sessionScore.alternatives,
        information: session.sessionScore.information,
        values: session.sessionScore.values,
        reasoning: session.sessionScore.reasoning,
        commitment: session.sessionScore.commitment,
      }
    : null;

  return (
    <DebriefView
      sessionId={session.id}
      personaSlug={session.persona.slug}
      personaName={session.persona.name}
      personaAvatar={session.persona.avatar}
      personaBackground={session.persona.background}
      coachTurns={coachTurns}
      transcript={transcript}
      perTurnScores={perTurnScores}
      finalScores={finalScores}
    />
  );
}
