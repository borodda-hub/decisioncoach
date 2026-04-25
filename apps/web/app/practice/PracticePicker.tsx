'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Info, Sparkles } from 'lucide-react';
import type { Recommendation } from '@dc/shared';

interface PersonaCardProps {
  slug: string;
  name: string;
  age: number;
  role: string;
  scenario: string;
  difficulty: string;
  avatar: string;
  color: string;
  background: string;
  turns: number;
}

interface Props {
  personas: PersonaCardProps[];
  recommendation?: Recommendation | null;
  activeSessions?: Record<string, string>;
}

export function PracticePicker({ personas, recommendation, activeSessions = {} }: Props) {
  const router = useRouter();
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function resume(sessionId: string) {
    router.push(`/practice/${sessionId}`);
  }

  async function start(slug: string) {
    setStarting(slug);
    setError(null);
    try {
      const data = await apiFetch<{ sessionId: string }>('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({ personaSlug: slug, mode: 'PRACTICE' }),
      });
      router.push(`/practice/${data.sessionId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start session');
      setStarting(null);
    }
  }

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
        <h1
          style={{
            fontSize: 32,
            fontWeight: 700,
            color: '#0F172A',
            marginBottom: 8,
          }}
        >
          Practice Coaching
        </h1>
        <p
          style={{
            fontSize: 16,
            color: '#64748B',
            lineHeight: 1.6,
            marginBottom: 32,
          }}
        >
          Choose a persona to coach. Your coaching quality is scored in
          real-time across six Decision Quality dimensions.
        </p>

        {recommendation && (
            <div
              style={{
                padding: 20,
                borderRadius: 12,
                marginBottom: 16,
                background: 'linear-gradient(135deg,rgba(139,92,246,0.07),rgba(14,165,233,0.07))',
                border: '1px solid rgba(139,92,246,0.18)',
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
              }}
            >
              <Sparkles size={20} color="#8B5CF6" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#8B5CF6', marginBottom: 4 }}>
                  Recommended for you
                </div>
                <div style={{ fontSize: 13, color: '#0F172A', lineHeight: 1.5 }}>
                  {recommendation.reason}
                </div>
              </div>
            </div>
        )}

        <div
          style={{
            padding: 20,
            borderRadius: 12,
            marginBottom: 32,
            background:
              'linear-gradient(135deg,rgba(255,107,74,0.06),rgba(245,158,11,0.06))',
            border: '1px solid rgba(255,107,74,0.12)',
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
          }}
        >
          <Info size={20} color="#FF6B4A" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div
              style={{
                fontWeight: 600,
                fontSize: 14,
                color: '#0F172A',
                marginBottom: 4,
              }}
            >
              Coaching Tip
            </div>
            <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>
              Great coaches ask open-ended questions. Help the persona think
              through their decision rather than telling them what to do.
            </div>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: '#EF444415',
              color: '#EF4444',
              fontSize: 13,
              marginBottom: 20,
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))',
            gap: 20,
          }}
        >
          {personas.map((p) => {
            const isRecommended = recommendation?.personaSlug === p.slug;
            const activeSessionId = activeSessions[p.slug];
            return (
            <div
              key={p.slug}
              style={{
                textAlign: 'left',
                borderRadius: 16,
                overflow: 'hidden',
                background: 'white',
                border: isRecommended ? '2px solid #8B5CF6' : '1px solid #E2E8F0',
                boxShadow: isRecommended
                  ? '0 0 0 4px rgba(139,92,246,0.1), 0 1px 3px rgba(0,0,0,0.04)'
                  : '0 1px 3px rgba(0,0,0,0.04)',
                opacity: starting && starting !== p.slug ? 0.5 : 1,
                position: 'relative',
              }}
            >
              <div
                style={{
                  padding: '24px 24px 16px',
                  background: p.background,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  position: 'relative',
                }}
              >
                {isRecommended && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 10,
                      right: 12,
                      background: 'rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255,255,255,0.35)',
                      borderRadius: 20,
                      padding: '3px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'white',
                      letterSpacing: '0.04em',
                    }}
                  >
                    ✦ Recommended
                  </div>
                )}
                <div style={{ fontSize: 40 }}>{p.avatar}</div>
                <div>
                  <div style={{ color: 'white', fontWeight: 700, fontSize: 20 }}>
                    {p.name}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
                    {`${p.age} · ${p.role}`}
                  </div>
                </div>
              </div>
              <div style={{ padding: 24 }}>
                <p
                  style={{
                    fontSize: 14,
                    color: '#64748B',
                    lineHeight: 1.5,
                    marginBottom: 16,
                  }}
                >
                  {p.scenario}
                </p>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: activeSessionId ? 12 : 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: 6,
                      background: p.color + '15',
                      color: p.color,
                    }}
                  >
                    {p.difficulty}
                  </span>
                  <span style={{ fontSize: 12, color: '#64748B' }}>
                    {p.turns} turns
                  </span>
                </div>
                {activeSessionId ? (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button
                      disabled={!!starting}
                      onClick={() => resume(activeSessionId)}
                      style={{
                        flex: 1,
                        padding: '9px 0',
                        borderRadius: 8,
                        border: 'none',
                        cursor: starting ? 'wait' : 'pointer',
                        background: 'linear-gradient(135deg,#10B981,#059669)',
                        color: 'white',
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      Resume →
                    </button>
                    <button
                      disabled={!!starting}
                      onClick={() => start(p.slug)}
                      style={{
                        padding: '9px 14px',
                        borderRadius: 8,
                        border: '1px solid #E2E8F0',
                        cursor: starting ? 'wait' : 'pointer',
                        background: 'white',
                        color: '#64748B',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      Start fresh
                    </button>
                  </div>
                ) : (
                  <button
                    disabled={!!starting}
                    onClick={() => start(p.slug)}
                    style={{
                      width: '100%',
                      padding: '9px 0',
                      borderRadius: 8,
                      border: 'none',
                      cursor: starting ? 'wait' : 'pointer',
                      background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                      color: 'white',
                      fontSize: 13,
                      fontWeight: 600,
                      marginTop: 12,
                    }}
                  >
                    {starting === p.slug ? 'Starting…' : 'Start session'}
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
