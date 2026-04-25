'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from './api';

export interface DebriefTurn {
  turnNum: number;
  effective: string;
  improve: string;
  alternative: string;
  elements: string[];
}

export interface DebriefData {
  id: string;
  sessionId: string;
  strengths: string[];
  growthAreas: string[];
  keyInsight: string;
  turnAnalysis: DebriefTurn[];
  createdAt: string;
}

/**
 * Tries to fetch an existing debrief first. If none exists, triggers
 * generation. Idempotent on the server side.
 */
export function useDebrief(sessionId: string | null) {
  const [debrief, setDebrief] = useState<DebriefData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      try {
        const existing = await apiFetch<{ debrief: DebriefData }>(
          `/api/debriefs/${sessionId}`,
        );
        setDebrief(existing.debrief);
        return;
      } catch (e) {
        if ((e as { status?: number }).status !== 404) throw e;
      }

      const generated = await apiFetch<{ debrief: DebriefData }>('/api/debriefs', {
        method: 'POST',
        body: JSON.stringify({ sessionId }),
      });
      setDebrief(generated.debrief);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load debrief');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionId) void load();
  }, [sessionId, load]);

  return { debrief, loading, error, reload: load };
}
