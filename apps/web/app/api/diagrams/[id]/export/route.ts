import React from 'react';
import { NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { DiagramPdf } from '@/components/studio/pdf/DiagramPdf';
import type { DiagramSnapshot, DQScores } from '@dc/diagram';

interface Ctx { params: { id: string } }

export const runtime = 'nodejs';

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'diagram';
}

export async function GET(req: Request, { params }: Ctx) {
  const url = new URL(req.url);
  const format = (url.searchParams.get('format') ?? 'json').toLowerCase();

  if (!['json', 'pdf'].includes(format)) {
    return NextResponse.json({ error: 'format must be json or pdf' }, { status: 400 });
  }

  try {
    const user = await getDbUser();
    const diagram = await prisma.diagram.findUnique({
      where: { id: params.id, deletedAt: null },
      select: {
        id: true, title: true, description: true,
        snapshotJson: true, dqScores: true,
        createdById: true, createdAt: true, updatedAt: true,
        createdBy: { select: { name: true, email: true } },
      },
    });
    if (!diagram || diagram.createdById !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const slug = slugify(diagram.title);

    if (format === 'json') {
      const payload = {
        id: diagram.id,
        title: diagram.title,
        description: diagram.description,
        snapshot: diagram.snapshotJson,
        dqScores: diagram.dqScores,
        createdAt: diagram.createdAt,
        updatedAt: diagram.updatedAt,
        author: diagram.createdBy.name || diagram.createdBy.email,
        exportedAt: new Date().toISOString(),
        format: 'decisioncoach.diagram.v1',
      };
      return new Response(JSON.stringify(payload, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${slug}.json"`,
        },
      });
    }

    // PDF
    const snapshot = diagram.snapshotJson as unknown as DiagramSnapshot;
    const dqScores = diagram.dqScores as unknown as DQScores;
    const element = React.createElement(DiagramPdf, {
      title: diagram.title,
      description: diagram.description ?? undefined,
      snapshot,
      dqScores,
      generatedAt: new Date(),
      authorName: diagram.createdBy.name || diagram.createdBy.email,
    });
    const buffer = await renderToBuffer(element);
    // Web Response expects BodyInit; coerce Node Buffer to Uint8Array.
    const body = new Uint8Array(buffer);

    return new Response(body, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${slug}.pdf"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    console.error('[GET /api/diagrams/[id]/export]', err);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
