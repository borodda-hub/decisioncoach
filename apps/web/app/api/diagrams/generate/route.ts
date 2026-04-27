import { z } from 'zod';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { generateDiagramFromDescription, AIValidationError } from '@dc/ai';
import { aiOutputToSnapshot } from '@dc/diagram/src/serialize';
import { scoreDiagram } from '@dc/diagram';

const generateSchema = z.object({
  description: z.string().trim().min(10).max(4000),
  context: z.string().max(8000).optional(),
  coachingPerspective: z.enum(['PERSONA', 'USER']).optional(),
  sessionId: z.string().optional(),
  cohortId: z.string().optional(),
  mode: z.enum(['PERSONAL', 'COACHING_SCENARIO', 'ASSIGNMENT', 'TEAM']).optional(),
});

export const runtime = 'nodejs';
export const maxDuration = 180;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const parsed = generateSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.format() }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const user = await getDbUser();
  const { description, context, coachingPerspective, sessionId, cohortId, mode } = parsed.data;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      // Heartbeat — Sonnet tool-use can take 30–60s for a full diagram.
      // Without periodic updates the modal feels frozen.
      const heartbeats = [
        'Identifying the core decision…',
        'Surfacing alternatives and uncertainties…',
        'Mapping values and stakeholders…',
        'Still thinking — almost there…',
      ];
      let beatIdx = 0;
      const heartbeat = setInterval(() => {
        if (beatIdx < heartbeats.length) {
          send({ type: 'progress', stage: 'analyzing', message: heartbeats[beatIdx] });
          beatIdx++;
        }
      }, 10_000);

      try {
        send({ type: 'progress', stage: 'analyzing', message: 'Analyzing your decision…' });

        const ai = await generateDiagramFromDescription({ description, context, coachingPerspective });

        clearInterval(heartbeat);
        send({ type: 'progress', stage: 'structuring', message: 'Building your influence diagram…' });

        const snapshot = aiOutputToSnapshot(ai.result);
        const dqScores = scoreDiagram(snapshot);

        send({ type: 'progress', stage: 'saving', message: 'Saving…' });

        const diagram = await prisma.diagram.create({
          data: {
            title: ai.result.title,
            description: ai.result.description ?? null,
            mode: mode ?? 'PERSONAL',
            createdById: user.id,
            sessionId: sessionId ?? null,
            cohortId: cohortId ?? null,
            snapshotJson: snapshot as object,
            layoutJson: Object.fromEntries(snapshot.nodes.map((n) => [n.id, n.position])) as object,
            dqScores: dqScores as object,
          },
          select: { id: true },
        });

        send({
          type: 'done',
          diagramId: diagram.id,
          nodeCount: snapshot.nodes.length,
          edgeCount: snapshot.edges.length,
        });
      } catch (err) {
        clearInterval(heartbeat);
        console.error('[POST /api/diagrams/generate]', err);
        const message = err instanceof AIValidationError
          ? 'AI returned invalid diagram structure. Please try again with a clearer description.'
          : err instanceof Error
            ? err.message
            : 'Generation failed';
        send({ type: 'error', message });
      } finally {
        clearInterval(heartbeat);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
