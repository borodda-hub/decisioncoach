import { NextResponse } from 'next/server';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';

interface Ctx { params: { id: string } }

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const user = await getDbUser();
    const diagram = await prisma.diagram.findUnique({
      where: { id: params.id, deletedAt: null },
      select: { id: true, createdById: true },
    });
    if (!diagram || diagram.createdById !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const versions = await prisma.diagramVersion.findMany({
      where: { diagramId: params.id },
      orderBy: { versionNumber: 'desc' },
      select: {
        id: true,
        versionNumber: true,
        dqScores: true,
        changeSummary: true,
        createdAt: true,
        authoredBy: { select: { id: true, name: true, email: true } },
        // snapshotJson omitted from list — fetched only on restore
      },
      take: 50,
    });

    return NextResponse.json({ versions });
  } catch (err) {
    console.error('[GET /api/diagrams/[id]/versions]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
