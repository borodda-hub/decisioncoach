import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';

// Dynamic import prevents React Flow from attempting SSR
const StudioShell = dynamic(
  () => import('@/components/studio/StudioShell').then((m) => m.StudioShell),
  {
    ssr: false,
    loading: () => (
      <div style={{
        height: 'calc(100vh - 64px)', marginTop: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#F8FAFC', color: '#94A3B8', fontSize: 14,
      }}>
        Loading canvas…
      </div>
    ),
  },
);

interface Props {
  params: { diagramId: string };
}

export default async function DiagramPage({ params }: Props) {
  const [user, diagram] = await Promise.all([
    getDbUser(),
    prisma.diagram.findUnique({
      where: { id: params.diagramId, deletedAt: null },
      select: {
        id: true,
        title: true,
        createdById: true,
        snapshotJson: true,
        layoutJson: true,
        dqScores: true,
        updatedAt: true,
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
          select: { authoredBy: { select: { name: true, email: true } }, createdAt: true },
        },
      },
    }),
  ]);

  if (!diagram || diagram.createdById !== user.id) notFound();

  const lastVersion = diagram.versions[0];
  const lastEditedBy = lastVersion
    ? {
        name: lastVersion.authoredBy.name || lastVersion.authoredBy.email,
        at: lastVersion.createdAt.toISOString(),
      }
    : null;

  return (
    <StudioShell
      diagram={{
        id: diagram.id,
        title: diagram.title,
        snapshotJson: diagram.snapshotJson,
        layoutJson: diagram.layoutJson,
        dqScores: diagram.dqScores,
        lastEditedBy,
      }}
    />
  );
}
