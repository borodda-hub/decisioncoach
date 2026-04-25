import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@clerk/nextjs/server';
import { generateExpertReply } from '@dc/ai';

const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

const bodySchema = z.object({
  userMessage: z.string().trim().min(1).max(4000),
  history: z.array(messageSchema).default([]),
});

/**
 * Expert Coach mode is stateless in Sprint 1. Conversation history is held
 * on the client. Persisting expert-mode sessions is Sprint 3+ work because
 * they touch real user decisions with higher privacy stakes.
 */
export async function POST(req: Request) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
    }
    const result = await generateExpertReply(parsed.data);
    return NextResponse.json({ reply: result.text });
  } catch (err) {
    console.error('[POST /api/expert-coach]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 },
    );
  }
}
