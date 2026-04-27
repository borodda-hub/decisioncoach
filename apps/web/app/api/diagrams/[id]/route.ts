import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { writeVersion } from '@/lib/diagramVersioning';
import { scoreDiagram } from '@dc/diagram';
import type { DiagramSnapshot } from '@dc/diagram';

const patchSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  snapshotJson: z.object({
    nodes: z.array(z.record(z.unknown())),
    edges: z.array(z.record(z.unknown())),
  }).optional(),
  layoutJson: z.record(z.unknown()).optional(),
});

interface Ctx { params: { id: string } }

async function getDiagramForUser(id: string, userId: string) {
  const diagram = await prisma.diagram.findUnique({
    where: { id, deletedAt: null },
    select: { id: true, createdById: true },
  });
  if (!diagram || diagram.createdById !== userId) return null;
  return diagram;
}

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const user = await getDbUser();
    const diagram = await prisma.diagram.findUnique({
      where: { id: params.id, deletedAt: null },
    });
    if (!diagram || diagram.createdById !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ diagram });
  } catch (err) {
    console.error('[GET /api/diagrams/[id]]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const [body, user] = await Promise.all([req.json(), getDbUser()]);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }

    const existing = await getDiagramForUser(params.id, user.id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const { title, description, snapshotJson, layoutJson } = parsed.data;

    // Recompute DQ scores if snapshot is being updated
    let dqScores: object | undefined;
    if (snapshotJson) {
      dqScores = scoreDiagram(snapshotJson as unknown as DiagramSnapshot);
    }

    const diagram = await prisma.diagram.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(snapshotJson !== undefined && { snapshotJson: snapshotJson as object }),
        ...(layoutJson !== undefined && { layoutJson: layoutJson as object }),
        ...(dqScores !== undefined && { dqScores: dqScores as object }),
      },
    });

    // Versioning — only when snapshot is being updated. Skip on title-only patches.
    if (snapshotJson !== undefined && dqScores !== undefined) {
      await writeVersion({
        diagramId: params.id,
        userId: user.id,
        snapshotJson,
        dqScores,
      });
    }

    return NextResponse.json({ diagram });
  } catch (err) {
    console.error('[PATCH /api/diagrams/[id]]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}


export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await getDbUser();
    const existing = await getDiagramForUser(params.id, user.id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await prisma.diagram.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/diagrams/[id]]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
