import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDbUser } from '@/lib/getDbUser';
import { prisma } from '@dc/db';

export async function GET() {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ consented: false });
  try {
    const user = await getDbUser();
    return NextResponse.json({ consented: user.consentedAt !== null });
  } catch {
    return NextResponse.json({ consented: false });
  }
}

export async function POST() {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  const user = await getDbUser();
  await prisma.user.update({
    where: { id: user.id },
    data: { consentedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
