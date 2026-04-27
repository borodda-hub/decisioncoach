import { prisma } from '@dc/db';

// Coalesce versions written by the same user within this window — keeps
// editing-burst noise out of history.
const VERSION_COALESCE_WINDOW_MS = 60_000;

export async function writeVersion(opts: {
  diagramId: string;
  userId: string;
  snapshotJson: object;
  dqScores: object;
  changeSummary?: string;
  forceNew?: boolean;
}) {
  const { diagramId, userId, snapshotJson, dqScores, changeSummary, forceNew } = opts;

  const last = await prisma.diagramVersion.findFirst({
    where: { diagramId },
    orderBy: { versionNumber: 'desc' },
    select: { id: true, versionNumber: true, snapshotJson: true, authoredById: true, createdAt: true },
  });

  // Byte-identical to last version? Skip.
  if (last && JSON.stringify(last.snapshotJson) === JSON.stringify(snapshotJson)) {
    return;
  }

  const inWindow = !!last
    && !forceNew
    && last.authoredById === userId
    && Date.now() - last.createdAt.getTime() < VERSION_COALESCE_WINDOW_MS;

  if (inWindow && last) {
    await prisma.diagramVersion.update({
      where: { id: last.id },
      data: { snapshotJson: snapshotJson as object, dqScores: dqScores as object },
    });
  } else {
    await prisma.diagramVersion.create({
      data: {
        diagramId,
        versionNumber: (last?.versionNumber ?? 0) + 1,
        snapshotJson: snapshotJson as object,
        dqScores: dqScores as object,
        authoredById: userId,
        changeSummary: changeSummary ?? null,
      },
    });
  }
}
