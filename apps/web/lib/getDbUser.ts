import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@dc/db';

export async function getDbUser() {
  const clerk = await currentUser();
  if (!clerk) throw new Error('Not authenticated');
  const email = clerk.emailAddresses[0]?.emailAddress;
  if (!email) throw new Error('Clerk user has no email');
  return prisma.user.upsert({
    where: { email },
    create: {
      email,
      name: [clerk.firstName, clerk.lastName].filter(Boolean).join(' ') || email,
      role: 'LEARNER',
    },
    update: {},
  });
}
