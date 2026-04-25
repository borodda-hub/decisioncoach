import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';

const bodySchema = z.object({
  joinCode: z.string().trim().min(1).max(20).toUpperCase(),
});

export async function POST(req: Request) {
  try {
    const [parsed, user] = await Promise.all([
      req.json().then((b) => bodySchema.safeParse(b)),
      getDbUser(),
    ]);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }

    const cohort = await prisma.cohort.findUnique({
      where: { joinCode: parsed.data.joinCode },
    });
    if (!cohort || cohort.archivedAt) {
      return NextResponse.json({ error: 'Invalid join code' }, { status: 404 });
    }
    if (cohort.instructorId === user.id) {
      return NextResponse.json({ error: 'You are the instructor of this cohort' }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { cohortId: cohort.id },
    });

    return NextResponse.json({ cohortId: cohort.id, cohortName: cohort.name });
  } catch (err) {
    console.error('[POST /api/cohorts/join]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
