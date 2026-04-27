import { NextResponse } from 'next/server';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { writeVersion } from '@/lib/diagramVersioning';

interface Ctx { params: { id: string; v: string } }

export async function POST(_req: Request, { params }: Ctx) {
  try {
    const versionNumber = Number.parseInt(params.v, 10);
    if (!Number.isFinite(versionNumber) || versionNumber < 1) {
      return NextResponse.json({ error: 'Invalid version' }, { status: 400 });
    }

    const user = await getDbUser();
    const diagram = await prisma.diagram.findUnique({
      where: { id: params.id, deletedAt: null },
      select: { id: true, createdById: true, snapshotJson: true, dqScores: true },
    });
    if (!diagram || diagram.createdById !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const target = await prisma.diagramVersion.findUnique({
      where: { diagramId_versionNumber: { diagramId: params.id, versionNumber } },
      select: { snapshotJson: true, dqScores: true, versionNumber: true },
    });
    if (!target) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 });
    }

    // Snapshot the pre-restore state so the restore is itself reversible.
    await writeVersion({
      diagramId: params.id,
      userId: user.id,
      snapshotJson: diagram.snapshotJson as object,
      dqScores: diagram.dqScores as object,
      changeSummary: 'Auto-snapshot before restore',
      forceNew: true,
    });

    const updated = await prisma.diagram.update({
      where: { id: params.id },
      data: {
        snapshotJson: target.snapshotJson as object,
        dqScores: target.dqScores as object,
      },
    });

    // Record the restore as its own version with a clear summary.
    await writeVersion({
      diagramId: params.id,
      userId: user.id,
      snapshotJson: target.snapshotJson as object,
      dqScores: target.dqScores as object,
      changeSummary: `Restored from version ${target.versionNumber}`,
      forceNew: true,
    });

    return NextResponse.json({ diagram: updated });
  } catch (err) {
    console.error('[POST /api/diagrams/[id]/versions/[v]/restore]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
