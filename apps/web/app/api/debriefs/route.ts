import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@dc/db';
import { generateDebrief, PROMPT_VERSIONS } from '@dc/ai';

const bodySchema = z.object({ sessionId: z.string().min(1) });

/**
 * Idempotent debrief generation:
 *   - If a debrief already exists for the session, return it (cheap).
 *   - Otherwise, build the conversation log, call Claude, persist, return.
 */
export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }
    const { sessionId } = parsed.data;

    const existing = await prisma.debrief.findUnique({ where: { sessionId } });
    if (existing) return NextResponse.json({ debrief: existing, cached: true });

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        persona: true,
        messages: { orderBy: [{ turnNumber: 'asc' }, { createdAt: 'asc' }] },
      },
    });
    if (!session)
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (!session.persona)
      return NextResponse.json({ error: 'Session has no persona' }, { status: 400 });

    const conversationLog = session.messages
      .map(
        (m) =>
          `${m.sender === 'COACH' ? 'Coach' : session.persona!.name}: ${m.content}`,
      )
      .join('\n\n');

    const result = await generateDebrief({
      conversationLog,
      personaName: session.persona.name,
    });

    const debrief = await prisma.debrief.create({
      data: {
        sessionId,
        strengths: result.response.overall.strengths,
        growthAreas: result.response.overall.growth,
        keyInsight: result.response.overall.keyInsight,
        turnAnalysis: result.response.turns,
        debriefPromptVersion: PROMPT_VERSIONS.debrief,
        modelName: result.modelName,
      },
    });

    return NextResponse.json({ debrief, cached: false });
  } catch (err) {
    console.error('[POST /api/debriefs]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
