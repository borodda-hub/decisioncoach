'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BarChart3,
  FileText,
  RotateCcw,
  Send,
} from 'lucide-react';
import { DQ, overallScore, scoreBg, scoreColor, getWeakestElement, type DQScores } from '@dc/shared';
import { DQRadar } from '@/components/dq/DQRadar';
import { HBar } from '@/components/dq/HBar';
import { Bubble, LoadingDots, type ChatMessage } from '@/components/chat/Bubble';
import { apiFetch } from '@/lib/api';

interface Props {
  sessionId: string;
  persona: {
    slug: string;
    name: string;
    avatar: string;
    background: string;
    turns: number;
  };
  initialMessages: Array<{
    id: string;
    sender: 'COACH' | 'PERSONA';
    content: string;
    turnNumber: number;
  }>;
  initialScores: DQScores | null;
  initialTurn: number;
  initialDone: boolean;
}

interface MessageResponse {
  coachMessage: { id: string; content: string; turnNumber: number };
  personaMessage: { id: string; content: string; turnNumber: number };
  scores: DQScores;
  rationale: string;
  turn: number;
  maxTurns: number;
}

export function CoachingSession({
  sessionId,
  persona,
  initialMessages,
  initialScores,
  initialTurn,
  initialDone,
}: Props) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [scores, setScores] = useState<DQScores | null>(initialScores);
  const [rationale, setRationale] = useState('');
  const [turn, setTurn] = useState(initialTurn);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(initialDone);
  const [error, setError] = useState<string | null>(null);
  const [restarting, setRestarting] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function tryAgain() {
    setRestarting(true);
    try {
      const data = await apiFetch<{ sessionId: string }>('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({ personaSlug: persona.slug, mode: 'PRACTICE' }),
      });
      router.push(`/practice/${data.sessionId}`);
    } catch {
      setRestarting(false);
    }
  }

  async function send() {
    const content = input.trim();
    if (!content || loading || done) return;
    setInput('');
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
        void apiFetch(`/api/sessions/${sessionId}/complete`, { method: 'POST' });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send');
    } finally {
      setLoading(false);
    }
  }

  const avg = scores ? overallScore(scores) : 0;

  const chatMessages: ChatMessage[] = messages.map((m) => ({
    id: m.id,
    text: m.content,
    isUser: m.sender === 'COACH',
  }));

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        paddingTop: 64,
        background: '#F8FAFC',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <div
          style={{
            padding: '12px 24px',
            background: 'white',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link
              href="/practice"
              style={{
                color: '#64748B',
                display: 'flex',
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={20} />
            </Link>
            <div style={{ fontSize: 24 }}>{persona.avatar}</div>
            <div>
              <div
                style={{ fontWeight: 600, fontSize: 15, color: '#0F172A' }}
              >
                Coaching {persona.name}
              </div>
              <div style={{ fontSize: 12, color: '#64748B' }}>
                Turn {turn}/{persona.turns}
              </div>
            </div>
          </div>
          {scores && (
            <div
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                background: scoreBg(avg),
                color: scoreColor(avg),
              }}
            >
              DQ: {avg.toFixed(2)}
            </div>
          )}
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '24px 24px 0' }}>
          {chatMessages.map((m) => (
            <Bubble
              key={m.id}
              message={m}
              avatarBg={persona.background}
              avatarIcon={persona.avatar}
            />
          ))}
          {loading && (
            <div
              style={{
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                  background: persona.background,
                }}
              >
                {persona.avatar}
              </div>
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: 16,
                  background: 'white',
                  border: '1px solid #E2E8F0',
                  borderBottomLeftRadius: 4,
                }}
              >
                <LoadingDots />
              </div>
            </div>
          )}
          {error && (
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: '#EF444415',
                color: '#EF4444',
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}
          {done && (
            <div
              style={{
                padding: 24,
                borderRadius: 16,
                margin: '16px 0',
                background:
                  'linear-gradient(135deg,rgba(16,185,129,0.05),rgba(14,165,233,0.05))',
                border: '1px solid rgba(16,185,129,0.15)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <Award size={20} color="#10B981" />
                <span style={{ fontWeight: 600, fontSize: 16 }}>
                  Session Complete
                </span>
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: '#64748B',
                  marginBottom: 12,
                  lineHeight: 1.5,
                }}
              >
                You coached {persona.name} through {turn} turns. Final DQ:{' '}
                {avg.toFixed(2)}/1.0
              </p>
              {scores && (() => {
                const weakKey = getWeakestElement(scores);
                const dim = DQ.find((d) => d.key === weakKey)!;
                return (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 8,
                      background: dim.color + '15',
                      border: `1px solid ${dim.color}30`,
                      fontSize: 12,
                      fontWeight: 600,
                      color: dim.color,
                      marginBottom: 16,
                    }}
                  >
                    {dim.icon} Focus next: {dim.label}
                  </div>
                );
              })()}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link
                  href={`/debrief/${sessionId}`}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 8,
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg,#FF6B4A,#F59E0B)',
                    color: 'white',
                    fontSize: 14,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <FileText size={14} /> View Debrief
                </Link>
                <button
                  onClick={() => void tryAgain()}
                  disabled={restarting}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: restarting ? 'wait' : 'pointer',
                    background: '#10B981',
                    color: 'white',
                    fontSize: 14,
                    fontWeight: 500,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <RotateCcw size={14} /> {restarting ? 'Starting…' : 'Try Again'}
                </button>
                <Link
                  href="/practice"
                  style={{
                    padding: '10px 20px',
                    borderRadius: 8,
                    textDecoration: 'none',
                    background: 'white',
                    color: '#64748B',
                    fontSize: 14,
                    fontWeight: 500,
                    border: '1px solid #E2E8F0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  Coach Another
                </Link>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {!done && (
          <div
            style={{
              padding: '16px 24px 24px',
              background: 'white',
              borderTop: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
                placeholder={`Coach ${persona.name}…`}
                rows={1}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 12,
                  resize: 'none',
                  border: '1px solid #E2E8F0',
                  fontSize: 14,
                  lineHeight: 1.5,
                  outline: 'none',
                  maxHeight: 120,
                }}
              />
              <button
                onClick={() => void send()}
                disabled={!input.trim() || loading}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  border: 'none',
                  cursor: input.trim() ? 'pointer' : 'not-allowed',
                  background: input.trim() ? '#FF6B4A' : '#E2E8F0',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        className="dqs"
        style={{
          width: 320,
          borderLeft: '1px solid #E2E8F0',
          background: 'white',
          overflow: 'auto',
          padding: 24,
        }}
      >
        <h3
          style={{
            fontSize: 15,
            fontWeight: 700,
            marginBottom: 20,
            color: '#0F172A',
          }}
        >
          Decision Quality Scores
        </h3>
        {scores ? (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <DQRadar scores={scores} size={200} />
            </div>
            {DQ.map((el) => (
              <HBar
                key={el.key}
                label={`${el.icon} ${el.label}`}
                value={scores[el.key] ?? 0}
                color={el.color}
              />
            ))}
            {rationale && (
              <div
                style={{
                  marginTop: 16,
                  padding: 12,
                  borderRadius: 8,
                  background: '#F8FAFC',
                  fontSize: 12,
                  color: '#64748B',
                  lineHeight: 1.5,
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: 4,
                    color: '#0F172A',
                  }}
                >
                  Latest Feedback
                </div>
                {rationale}
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 16px',
              color: '#64748B',
            }}
          >
            <BarChart3
              size={32}
              style={{ opacity: 0.3, marginBottom: 12 }}
            />
            <p style={{ fontSize: 13, lineHeight: 1.5 }}>
              Send your first message to see DQ scores.
            </p>
          </div>
        )}

        <div
          style={{
            marginTop: 24,
            padding: 16,
            borderRadius: 12,
            background: '#F8FAFC',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 600 }}>Progress</span>
            <span style={{ fontSize: 12, color: '#64748B' }}>
              {turn}/{persona.turns}
            </span>
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 3,
              background: '#E2E8F0',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 3,
                background: 'linear-gradient(90deg,#FF6B4A,#F59E0B)',
                width: `${(turn / persona.turns) * 100}%`,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
