'use client';

import { useCallback, useEffect, useState } from 'react';
import type { DQScores } from '@dc/shared';
import { apiFetch } from './api';

/**
 * Drives one coaching practice session.
 *
 * Replaces the `startSession` + `sendCoach` logic that used to live inside
 * the monolithic DecisionCoachApp. The hook is thin by design — all heavy
 * lifting happens in /api/sessions/* routes.
 */

export interface ClientMessage {
  id: string;
  sender: 'COACH' | 'PERSONA';
  content: string;
  turnNumber: number;
}

export interface PersonaSnapshot {
  slug: string;
  name: string;
  avatar: string;
  background: string;
  turns: number;
}

interface StartResponse {
  sessionId: string;
  persona: PersonaSnapshot;
  messages: Array<{
    id: string;
    sender: 'COACH' | 'PERSONA';
    content: string;
    turnNumber: number;
  }>;
}

interface MessageResponse {
  coachMessage: { id: string; content: string; turnNumber: number };
  personaMessage: { id: string; content: string; turnNumber: number };
  scores: DQScores;
  rationale: string;
  turn: number;
  maxTurns: number;
}

export function useCoachingSession(userId: string) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [persona, setPersona] = useState<PersonaSnapshot | null>(null);
  const [messages, setMessages] = useState<ClientMessage[]>([]);
  const [scores, setScores] = useState<DQScores | null>(null);
  const [rationale, setRationale] = useState<string>('');
  const [turn, setTurn] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const start = useCallback(
    async (personaSlug: string, cohortId?: string) => {
      setLoading(true);
      setError(null);
      setMessages([]);
      setScores(null);
      setTurn(0);
      setDone(false);
      try {
        const data = await apiFetch<StartResponse>('/api/sessions', {
          method: 'POST',
          body: JSON.stringify({ userId, personaSlug, cohortId, mode: 'PRACTICE' }),
        });
        setSessionId(data.sessionId);
        setPersona(data.persona);
        setMessages(data.messages);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to start session');
      } finally {
        setLoading(false);
      }
    },
    [userId],
  );

  const sendMessage = useCallback(
    async (content: string) => {
      if (!sessionId || !persona || loading || done) return;
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<MessageResponse>(
          `/api/sessions/${sessionId}/messages`,
          { method: 'POST', body: JSON.stringify({ content }) },
        );
        setMessages((prev) => [
          ...prev,
          {
            id: data.coachMessage.id,
            sender: 'COACH',
            content: data.coachMessage.content,
            turnNumber: data.coachMessage.turnNumber,
          },
          {
            id: data.personaMessage.id,
            sender: 'PERSONA',
            content: data.personaMessage.content,
            turnNumber: data.personaMessage.turnNumber,
          },
        ]);
        setScores(data.scores);
        setRationale(data.rationale);
        setTurn(data.turn);
        if (data.turn >= data.maxTurns) {
          setDone(true);
          // Fire-and-forget: mark completed on the server.
          void apiFetch(`/api/sessions/${sessionId}/complete`, { method: 'POST' });
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to send message');
      } finally {
        setLoading(false);
      }
    },
    [sessionId, persona, loading, done],
  );

  const reset = useCallback(() => {
    setSessionId(null);
    setPersona(null);
    setMessages([]);
    setScores(null);
    setTurn(0);
    setDone(false);
    setError(null);
  }, []);

  return {
    sessionId,
    persona,
    messages,
    scores,
    rationale,
    turn,
    loading,
    error,
    done,
    start,
    sendMessage,
    reset,
  };
}
