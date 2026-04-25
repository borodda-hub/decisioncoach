import { NextResponse } from 'next/server';
import { prisma } from '@dc/db';

export async function GET(
  _req: Request,
  { params }: { params: { sessionId: string } },
) {
  const debrief = await prisma.debrief.findUnique({
    where: { sessionId: params.sessionId },
  });
  if (!debrief) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ debrief });
}
