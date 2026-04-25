import { NextResponse } from 'next/server';
import { getDbUser } from '@/lib/getDbUser';
import { prisma } from '@dc/db';

export async function DELETE(
  _req: Request,
  { params }: { params: { sessionId: string } },
) {
  const user = await getDbUser();
  const session = await prisma.session.findUnique({
    where: { id: params.sessionId },
    select: { userId: true },
  });
  if (!session || session.userId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  await prisma.session.update({
    where: { id: params.sessionId },
    data: { deletedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
