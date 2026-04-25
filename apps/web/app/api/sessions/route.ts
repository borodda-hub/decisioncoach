import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@dc/db';
import { generatePersonaOpener, PROMPT_VERSIONS } from '@dc/ai';
import { getDbUser } from '@/lib/getDbUser';

const bodySchema = z.object({
  personaSlug: z.string().min(1),
  mode: z.enum(['PRACTICE', 'EXPERT']).default('PRACTICE'),
});

const PERSONA_OPENERS: Record<string, string> = {
  jamie:
    'The coach just sat down with you. Introduce yourself briefly and share what is on your mind.',
  andres: 'You are meeting your coach. Share what brought you here today.',
  kavya:
    'You are starting your coaching session. Share what is keeping you up at night.',
  daniel: 'You have decided to talk to a coach. Open up about what you are facing.',
};

export async function POST(req: Request) {
  try {
    const [parsed, dbUser] = await Promise.all([
      req.json().then((b) => bodySchema.safeParse(b)),
      getDbUser(),
    ]);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }
    const { personaSlug, mode } = parsed.data;
    const userId = dbUser.id;
    const cohortId = dbUser.cohortId ?? undefined;

    const persona = await prisma.persona.findUnique({ where: { slug: personaSlug } });
    if (!persona || !persona.active) {
      return NextResponse.json({ error: 'Persona not found' }, { status: 404 });
    }

    // Generate opener — the persona speaks first.
    const openerSeed = PERSONA_OPENERS[persona.slug] ?? PERSONA_OPENERS.jamie;
    const opener = await generatePersonaOpener({
      biography: persona.biography,
      openingSeed: openerSeed,
    });

    // Write session + opening message in a single transaction.
    const session = await prisma.session.create({
      data: {
        userId,
        personaId: persona.id,
        cohortId,
        mode,
        modelName: opener.modelName,
        personaPromptVersion: PROMPT_VERSIONS.persona,
        scoringPromptVersion: PROMPT_VERSIONS.scoring,
        messages: {
          create: {
            sender: 'PERSONA',
            turnNumber: 0,
            content: opener.text,
          },
        },
      },
      include: { messages: true, persona: true },
    });

    return NextResponse.json({
      sessionId: session.id,
      persona: {
        slug: persona.slug,
        name: persona.name,
        avatar: persona.avatar,
        background: persona.background,
        turns: persona.turns,
      },
      messages: session.messages,
    });
  } catch (err) {
    console.error('[POST /api/sessions]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
