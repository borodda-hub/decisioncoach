import { prisma } from '@dc/db';
import { PracticePicker } from './PracticePicker';

/**
 * Server component — queries personas fresh. No more hardcoded PERSONAS list.
 */
export default async function PracticePage() {
  const personas = await prisma.persona.findMany({
    where: { active: true },
    orderBy: { createdAt: 'asc' },
  });

  // TODO (Sprint 2): replace with real session from auth.
  // For now we look up or create a single demo learner to attach sessions to.
  const demoUser = await prisma.user.upsert({
    where: { email: 'learner@demo.local' },
    create: { email: 'learner@demo.local', name: 'Demo Learner', role: 'LEARNER' },
    update: {},
  });

  return (
    <PracticePicker
      userId={demoUser.id}
      personas={personas.map((p) => ({
        slug: p.slug,
        name: p.name,
        age: p.age,
        role: p.role,
        scenario: p.scenario,
        difficulty: p.difficulty,
        avatar: p.avatar,
        color: p.color,
        background: p.background,
        turns: p.turns,
      }))}
    />
  );
}
