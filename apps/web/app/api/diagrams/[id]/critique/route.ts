import { z } from 'zod';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { streamDiagramCritique } from '@dc/ai';

const bodySchema = z.object({
  snapshotJson: z.object({
    nodes: z.array(z.record(z.unknown())),
    edges: z.array(z.record(z.unknown())),
  }).optional(),
  originalPrompt: z.string().max(4000).optional(),
});

interface Ctx { params: { id: string } }

export const runtime = 'nodejs';
export const maxDuration = 180;

export async function POST(req: Request, { params }: Ctx) {
  let body: unknown = {};
  try { body = await req.json(); } catch { /* empty body is allowed */ }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.format() }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const user = await getDbUser();
  const diagram = await prisma.diagram.findUnique({
    where: { id: params.id, deletedAt: null },
    select: { id: true, title: true, description: true, createdById: true, snapshotJson: true },
  });
  if (!diagram || diagram.createdById !== user.id) {
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const snapshotJson = parsed.data.snapshotJson ?? diagram.snapshotJson;
  const originalPrompt = parsed.data.originalPrompt ?? diagram.description ?? undefined;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        for await (const event of streamDiagramCritique({
          snapshotJson,
          title: diagram.title,
          originalPrompt,
        })) {
          send(event);
        }
      } catch (err) {
        console.error('[POST /api/diagrams/[id]/critique]', err);
        send({
          type: 'error',
          message: err instanceof Error ? err.message : 'Critique failed',
        });
      } finally {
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
