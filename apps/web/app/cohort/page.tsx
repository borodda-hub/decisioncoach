import { redirect } from 'next/navigation';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { CreateCohortCard } from './CreateCohortCard';
import { JoinCohortCard } from './JoinCohortCard';
import { CohortLanding } from './CohortLanding';

export default async function CohortPage() {
  const user = await getDbUser();

  // Learner already in a cohort → go straight to analytics.
  if (user.cohortId) {
    redirect(`/cohort/${user.cohortId}`);
  }

  // Instructor → show their cohorts + create form.
  if (user.role === 'INSTRUCTOR' || user.role === 'ADMIN') {
    const cohorts = await prisma.cohort.findMany({
      where: { instructorId: user.id, archivedAt: null },
      select: { id: true, name: true, joinCode: true },
      orderBy: { createdAt: 'desc' },
    });
    return (
      <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 24px' }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
            Instructor Dashboard
          </h1>
          <p style={{ fontSize: 15, color: '#64748B', marginBottom: 32 }}>
            Manage your cohorts and track learner progress.
          </p>
          <CreateCohortCard existingCohorts={cohorts} />
        </div>
      </div>
    );
  }

  // Learner without cohort → choice: join or create.
  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 24px' }}>
        <CohortLanding />
      </div>
    </div>
  );
}
