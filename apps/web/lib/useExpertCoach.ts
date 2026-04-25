'use client';

import { useCallback, useState } from 'react';
import { apiFetch } from './api';

export interface ExpertMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function useExpertCoach() {
  const [messages, setMessages] = useState<ExpertMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (content: string) => {
      if (loading || !content.trim()) return;
      setLoading(true);
      setError(null);

      const userMsg: ExpertMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
      };
      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);

      try {
        const data = await apiFetch<{ reply: string }>('/api/expert-coach', {
          method: 'POST',
          body: JSON.stringify({
            userMessage: content,
            history: messages.map(({ role, content }) => ({ role, content })),
          }),
        });
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), role: 'assistant', content: data.reply },
        ]);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to reach coach');
      } finally {
        setLoading(false);
      }
    },
    [messages, loading],
  );

  return { messages, loading, error, send };
}
