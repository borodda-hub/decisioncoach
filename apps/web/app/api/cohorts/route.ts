import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';

const bodySchema = z.object({ name: z.string().trim().min(1).max(100) });

function generateJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function POST(req: Request) {
  try {
    const [parsed, user] = await Promise.all([
      req.json().then((b) => bodySchema.safeParse(b)),
      getDbUser(),
    ]);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }

    // Generate a unique join code (retry on collision).
    let joinCode = generateJoinCode();
    for (let i = 0; i < 5; i++) {
      const exists = await prisma.cohort.findUnique({ where: { joinCode } });
      if (!exists) break;
      joinCode = generateJoinCode();
    }

    const [cohort] = await prisma.$transaction([
      prisma.cohort.create({
        data: { name: parsed.data.name, joinCode, instructorId: user.id },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { role: 'INSTRUCTOR' },
      }),
    ]);

    return NextResponse.json({ cohort });
  } catch (err) {
    console.error('[POST /api/cohorts]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const user = await getDbUser();
    const cohorts = await prisma.cohort.findMany({
      where: { instructorId: user.id, archivedAt: null },
      include: { _count: { select: { learners: true, sessions: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ cohorts });
  } catch (err) {
    console.error('[GET /api/cohorts]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
