import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { findTemplate, scoreDiagram } from '@dc/diagram';
import { aiOutputToSnapshot } from '@dc/diagram/src/serialize';
import type { DiagramSnapshot } from '@dc/diagram';

const createSchema = z.object({
  title: z.string().trim().min(1).max(200).default('Untitled Decision'),
  description: z.string().max(1000).optional(),
  mode: z.enum(['PERSONAL', 'COACHING_SCENARIO', 'ASSIGNMENT', 'TEAM']).default('PERSONAL'),
  sessionId: z.string().optional(),
  cohortId: z.string().optional(),
  snapshotJson: z.record(z.unknown()).optional(),
  templateId: z.string().optional(),
});

const emptyScores = {
  frame: 0, alternatives: 0, information: 0,
  values: 0, reasoning: 0, commitment: 0, overall: 0,
};

export async function POST(req: Request) {
  try {
    const [body, user] = await Promise.all([req.json(), getDbUser()]);
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }
    const { title, description, mode, sessionId, cohortId, snapshotJson, templateId } = parsed.data;

    // Template path — turn the template into a positioned snapshot + scores.
    let initialSnapshot: object = (snapshotJson ?? { nodes: [], edges: [] }) as object;
    let initialLayout: object = {};
    let initialScores: object = emptyScores;
    let resolvedTitle = title;
    let resolvedDescription = description;

    if (templateId) {
      const tmpl = findTemplate(templateId);
      if (!tmpl) {
        return NextResponse.json({ error: `Unknown template: ${templateId}` }, { status: 400 });
      }
      const positioned: DiagramSnapshot = aiOutputToSnapshot({
        title: tmpl.diagram.title,
        description: tmpl.diagram.description,
        nodes: tmpl.diagram.nodes,
        edges: tmpl.diagram.edges,
      });
      initialSnapshot = positioned as unknown as object;
      initialLayout = Object.fromEntries(positioned.nodes.map((n) => [n.id, n.position])) as object;
      initialScores = scoreDiagram(positioned) as unknown as object;
      // Title/description default to template values unless explicitly overridden.
      if (title === 'Untitled Decision') resolvedTitle = tmpl.diagram.title;
      if (!resolvedDescription) resolvedDescription = tmpl.diagram.description;
    }

    const diagram = await prisma.diagram.create({
      data: {
        title: resolvedTitle,
        description: resolvedDescription,
        mode,
        createdById: user.id,
        sessionId: sessionId ?? null,
        cohortId: cohortId ?? null,
        snapshotJson: initialSnapshot,
        layoutJson: initialLayout,
        dqScores: initialScores,
      },
    });

    return NextResponse.json({ diagram }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/diagrams]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const user = await getDbUser();
    const diagrams = await prisma.diagram.findMany({
      where: { createdById: user.id, deletedAt: null },
      select: {
        id: true, title: true, mode: true,
        dqScores: true, updatedAt: true, createdAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json({ diagrams });
  } catch (err) {
    console.error('[GET /api/diagrams]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
