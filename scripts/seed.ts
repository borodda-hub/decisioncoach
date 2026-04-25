// Seed script for local dev + pilot setup.
//
// Creates:
//   - 4 personas (Jamie, Andres, Kavya, Daniel) — same biographies as the prototype
//   - 1 instructor user
//   - 1 demo cohort with 3 learner users (enough to make the cohort dashboard look real)
//
// Usage: pnpm tsx scripts/seed.ts
//
// Re-running is safe: everything is upserted by natural key.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PERSONAS = [
  {
    slug: 'jamie',
    name: 'Jamie',
    age: 19,
    role: 'Engineering Student',
    scenario: 'Considering switching from mechanical engineering to design',
    difficulty: 'Introductory',
    avatar: '👩‍🎓',
    color: '#8B5CF6',
    background: 'linear-gradient(135deg,#8B5CF6,#6366F1)',
    turns: 10,
    biography:
      "You are Jamie, a 19-year-old sophomore in mechanical engineering. First-generation immigrant student. You discovered a passion for design through online courses. Torn between switching your major (exciting) and staying in engineering (parents sacrificed for). The guilt is real, but so is the pull toward design.",
    openingMessage:
      'The coach just sat down with you. Introduce yourself briefly and share what is on your mind.',
  },
  {
    slug: 'andres',
    name: 'Andres',
    age: 32,
    role: 'Senior Software Engineer',
    scenario: 'Weighing a pivot from engineering to product management',
    difficulty: 'Intermediate',
    avatar: '👨‍💻',
    color: '#0EA5E9',
    background: 'linear-gradient(135deg,#0EA5E9,#2563EB)',
    turns: 10,
    biography:
      "You are Andres, a 32-year-old senior software engineer at a high-growth tech company. Nearly a decade in backend systems. Good at it but burned out. Fascinated by product strategy. Considering pivoting to product management but worried about losing your technical identity, pay cut, and whether you are running from burnout.",
    openingMessage: 'You are meeting your coach. Share what brought you here today.',
  },
  {
    slug: 'kavya',
    name: 'Kavya',
    age: 24,
    role: 'Recent Graduate',
    scenario: 'Deciding between a corporate job and launching a startup',
    difficulty: 'Intermediate',
    avatar: '👩‍💼',
    color: '#10B981',
    background: 'linear-gradient(135deg,#10B981,#059669)',
    turns: 10,
    biography:
      "You are Kavya, a 24-year-old recent graduate with a business degree. Solid corporate consulting offer, but you have been building a social impact startup. Significant student loans, parents expect stability, but the startup could matter. Torn between safe path and meaningful one.",
    openingMessage:
      'You are starting your coaching session. Share what is keeping you up at night.',
  },
  {
    slug: 'daniel',
    name: 'Daniel',
    age: 41,
    role: 'Mid-Career Professional',
    scenario: 'Facing a relocation decision that impacts career and family',
    difficulty: 'Advanced',
    avatar: '👨‍👧‍👦',
    color: '#F97316',
    background: 'linear-gradient(135deg,#F97316,#DC2626)',
    turns: 10,
    biography:
      "You are Daniel, a 41-year-old mid-career professional with a family. Offered an exciting leadership role in another city. Relocating means uprooting kids, spouse leaving their job, leaving your community. Opportunity is real, but so is everything you would leave behind.",
    openingMessage: 'You have decided to talk to a coach. Open up about what you are facing.',
  },
];

async function main() {
  console.log('Seeding personas...');
  for (const p of PERSONAS) {
    await prisma.persona.upsert({
      where: { slug: p.slug },
      create: p,
      update: p,
    });
  }

  console.log('Seeding demo users + cohort...');
  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@demo.local' },
    create: {
      email: 'instructor@demo.local',
      name: 'Demo Instructor',
      role: 'INSTRUCTOR',
    },
    update: {},
  });

  const cohort = await prisma.cohort.upsert({
    where: { joinCode: 'DEMO-2026' },
    create: {
      name: 'DQ Coaching Fundamentals — Demo',
      joinCode: 'DEMO-2026',
      instructorId: instructor.id,
    },
    update: {},
  });

  const learnerSpecs = [
    { email: 'alex@demo.local', name: 'Alex Chen' },
    { email: 'maria@demo.local', name: 'Maria Santos' },
    { email: 'priya@demo.local', name: 'Priya Patel' },
  ];
  for (const spec of learnerSpecs) {
    await prisma.user.upsert({
      where: { email: spec.email },
      create: {
        email: spec.email,
        name: spec.name,
        role: 'LEARNER',
        cohortId: cohort.id,
      },
      update: { cohortId: cohort.id },
    });
  }

  console.log(`✓ Seed complete. Demo cohort ID: ${cohort.id}`);
  console.log(`  Join code: ${cohort.joinCode}`);
  console.log(`  Instructor: ${instructor.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
