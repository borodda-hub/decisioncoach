import { prisma } from '@dc/db';
import { notFound } from 'next/navigation';
import { CohortView } from './CohortView';

/**
 * Resolves /cohort/[cohortId] where `cohortId` may be either a Prisma cuid
 * or the literal string "demo" — which maps to the cohort created by the
 * seed script. Makes linking from the nav trivial without hardcoding IDs.
 */
export default async function CohortPage({
  params,
}: {
  params: { cohortId: string };
}) {
  const cohort =
    params.cohortId === 'demo'
      ? await prisma.cohort.findUnique({ where: { joinCode: 'DEMO-2026' } })
      : await prisma.cohort.findUnique({ where: { id: params.cohortId } });

  if (!cohort) notFound();

  return <CohortView cohortId={cohort.id} />;
}
