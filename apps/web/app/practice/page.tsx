import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { averageScores, getRecommendation, type Recommendation } from '@dc/shared';
import { PracticePicker } from './PracticePicker';
import type { DQScores } from '@dc/shared';

export default async function PracticePage() {
  const [personas, user] = await Promise.all([
    prisma.persona.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } }),
    getDbUser(),
  ]);

  // Load user's completed session scores to compute a recommendation.
  const recentSessions = await prisma.session.findMany({
    where: { userId: user.id, status: 'COMPLETED', deletedAt: null },
    include: {
      sessionScore: true,
      persona: { select: { slug: true } },
    },
    orderBy: { completedAt: 'desc' },
    take: 20,
  });

  const scoresList: DQScores[] = recentSessions
    .filter((s) => s.sessionScore)
    .map((s) => ({
      frame: s.sessionScore!.frame,
      alternatives: s.sessionScore!.alternatives,
      information: s.sessionScore!.information,
      values: s.sessionScore!.values,
      reasoning: s.sessionScore!.reasoning,
      commitment: s.sessionScore!.commitment,
    }));

  // Active (in-progress) sessions the user can resume.
  const activeSessions = await prisma.session.findMany({
    where: { userId: user.id, status: 'ACTIVE', deletedAt: null },
    include: { persona: { select: { slug: true } } },
    orderBy: { startedAt: 'desc' },
  });

  const activeBySlug: Record<string, string> = {};
  for (const s of activeSessions) {
    if (s.persona?.slug && !activeBySlug[s.persona.slug]) {
      activeBySlug[s.persona.slug] = s.id;
    }
  }

  const lastSlug = recentSessions[0]?.persona?.slug ?? null;
  const avgScores = averageScores(scoresList);
  const recommendation: Recommendation | null = avgScores
    ? getRecommendation(avgScores, lastSlug)
    : null;

  return (
    <PracticePicker
      recommendation={recommendation}
      activeSessions={activeBySlug}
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
