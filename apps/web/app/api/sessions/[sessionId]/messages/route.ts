import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@dc/db';
import {
  generatePersonaReply,
  scoreCoachMessage,
  PROMPT_VERSIONS,
} from '@dc/ai';
import {
  blendScores,
  DQ_KEYS,
  emptyScores,
  type DQScores,
} from '@dc/shared';

const bodySchema = z.object({
  content: z.string().trim().min(1).max(4000),
});

/**
 * The central coaching loop.
 *
 * 1. Write the coach's message.
 * 2. In parallel, (a) score the coach's message, (b) generate the persona reply.
 * 3. Blend the new score against the session's running blended score.
 * 4. Write the persona reply + the message_score row.
 * 5. Return the reply and the blended scores to the UI.
 *
 * Parallelizing (a) and (b) preserves the UX from the prototype's
 * Promise.all. Each is ~2-4s; serial would feel sluggish.
 */
export async function POST(
  req: Request,
  { params }: { params: { sessionId: string } },
) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }
    const { content } = parsed.data;

    const session = await prisma.session.findUnique({
      where: { id: params.sessionId },
      include: {
        persona: true,
        messages: { orderBy: { turnNumber: 'asc' } },
        messageScores: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (session.status !== 'ACTIVE')
      return NextResponse.json({ error: 'Session is not active' }, { status: 400 });
    if (!session.persona)
      return NextResponse.json({ error: 'Session has no persona' }, { status: 400 });

    const nextTurn = Math.max(0, ...session.messages.map((m) => m.turnNumber)) + 1;

    // Previous blended scores (for the 60/40 running average).
    const prevBlended: DQScores | null = session.messageScores[0]
      ? {
          frame: session.messageScores[0].frameBlended,
          alternatives: session.messageScores[0].alternativesBlended,
          information: session.messageScores[0].informationBlended,
          values: session.messageScores[0].valuesBlended,
          reasoning: session.messageScores[0].reasoningBlended,
          commitment: session.messageScores[0].commitmentBlended,
        }
      : null;

    // Transcript for the scoring prompt — plain text, used ONLY by the scorer.
    const transcriptText = [
      ...session.messages.map(
        (m) =>
          `${m.sender === 'COACH' ? 'Coach' : session.persona!.name}: ${m.content}`,
      ),
      `Coach: ${content}`,
    ].join('\n\n');

    // Conversation history for the persona reply — structured messages.
    const history = session.messages.map((m) => ({
      role: m.sender === 'COACH' ? ('user' as const) : ('assistant' as const),
      content: m.content,
    }));

    // Persist the coach message FIRST so we have a stable message_id for scoring.
    const coachMessage = await prisma.message.create({
      data: {
        sessionId: session.id,
        sender: 'COACH',
        content,
        turnNumber: nextTurn,
      },
    });

    // Now run scoring + persona reply in parallel.
    const [scoreResult, personaResult] = await Promise.all([
      scoreCoachMessage({ coachMessage: content, transcript: transcriptText, turn: nextTurn }),
      generatePersonaReply({
        biography: session.persona.biography,
        scores: prevBlended,
        turn: nextTurn,
        maxTurns: session.persona.turns,
        history,
        coachMessage: content,
      }),
    ]);

    const rawScores: DQScores = {
      frame: scoreResult.response.frame,
      alternatives: scoreResult.response.alternatives,
      information: scoreResult.response.information,
      values: scoreResult.response.values,
      reasoning: scoreResult.response.reasoning,
      commitment: scoreResult.response.commitment,
    };
    const blended = blendScores(prevBlended, rawScores);

    // Persist the persona reply + the score row.
    const [personaMessage] = await prisma.$transaction([
      prisma.message.create({
        data: {
          sessionId: session.id,
          sender: 'PERSONA',
          content: personaResult.text,
          turnNumber: nextTurn,
        },
      }),
      prisma.messageScore.create({
        data: {
          messageId: coachMessage.id,
          sessionId: session.id,
          frame: rawScores.frame,
          alternatives: rawScores.alternatives,
          information: rawScores.information,
          values: rawScores.values,
          reasoning: rawScores.reasoning,
          commitment: rawScores.commitment,
          frameBlended: blended.frame,
          alternativesBlended: blended.alternatives,
          informationBlended: blended.information,
          valuesBlended: blended.values,
          reasoningBlended: blended.reasoning,
          commitmentBlended: blended.commitment,
          rationale: scoreResult.response.rationale,
          scoringPromptVersion: PROMPT_VERSIONS.scoring,
          modelName: scoreResult.modelName,
        },
      }),
    ]);

    return NextResponse.json({
      coachMessage,
      personaMessage,
      scores: blended,
      rawScores,
      rationale: scoreResult.response.rationale,
      turn: nextTurn,
      maxTurns: session.persona.turns,
    });
  } catch (err) {
    console.error('[POST /api/sessions/:id/messages]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
