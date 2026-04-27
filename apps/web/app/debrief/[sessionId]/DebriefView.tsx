'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  DQ,
  overallScore,
  scoreBg,
  scoreColor,
  type DQScores,
} from '@dc/shared';
import { DQRadar } from '@/components/dq/DQRadar';
import { HBar } from '@/components/dq/HBar';
import { LoadingDots } from '@/components/chat/Bubble';
import { useDebrief } from '@/lib/useDebrief';
import { DiagramGenerateButton } from '@/components/studio/DiagramGenerateButton';

interface Props {
  sessionId: string;
  personaSlug: string;
  personaName: string;
  personaAvatar: string;
  personaBackground: string;
  coachTurns: Array<{ id: string; content: string; turnNumber: number }>;
  transcript: string;
  perTurnScores: DQScores[];
  finalScores: DQScores | null;
}

export function DebriefView({
  sessionId,
  personaSlug,
  personaName,
  personaAvatar,
  personaBackground,
  coachTurns,
  transcript,
  perTurnScores,
  finalScores,
}: Props) {
  const router = useRouter();
  const { debrief, loading, error } = useDebrief(sessionId);
  const [openTurn, setOpenTurn] = useState<number>(-1);
  const [restarting, setRestarting] = useState(false);

  async function tryAgain() {
    setRestarting(true);
    try {
      const data = await apiFetch<{ sessionId: string }>('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({ personaSlug, mode: 'PRACTICE' }),
      });
      router.push(`/practice/${data.sessionId}`);
    } catch {
      setRestarting(false);
    }
  }

  const avg = finalScores ? overallScore(finalScores) : 0;

  return (
    <div
      style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}
    >
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <Link
          href={`/practice/${sessionId}`}
          style={{
            textDecoration: 'none',
            color: '#64748B',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 14,
            marginBottom: 24,
          }}
        >
          <ArrowLeft size={16} /> Back to session
        </Link>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: personaBackground,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
            }}
          >
            {personaAvatar}
          </div>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: '#0F172A' }}>
              Session Debrief
            </h1>
            <p style={{ fontSize: 14, color: '#64748B' }}>
              Coaching {personaName} · {coachTurns.length} turns · Final DQ:{' '}
              {avg.toFixed(2)}
            </p>
          </div>
        </div>

        {loading && !debrief && (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background:
                  'linear-gradient(135deg,#FF6B4A20,#F59E0B20)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <Sparkles size={28} color="#F59E0B" />
            </div>
            <h3
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: '#0F172A',
                marginBottom: 8,
              }}
            >
              Analyzing your coaching session…
            </h3>
            <p style={{ color: '#64748B', fontSize: 14 }}>
              Generating turn-by-turn feedback with specific improvement
              suggestions.
            </p>
            <div style={{ marginTop: 20, display: 'inline-block' }}>
              <LoadingDots />
            </div>
          </div>
        )}

        {error && !debrief && (
          <div
            style={{
              padding: 16,
              borderRadius: 8,
              background: '#EF444415',
              color: '#EF4444',
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}

        {debrief && (
          <div style={{ animation: 'fadeIn 0.5s ease' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 20,
                marginBottom: 32,
              }}
            >
              <div
                style={{
                  padding: 24,
                  borderRadius: 16,
                  background: 'white',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <CheckCircle size={20} color="#10B981" />
                  <h3
                    style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}
                  >
                    Strengths
                  </h3>
                </div>
                {debrief.strengths.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      background: '#10B98108',
                      marginBottom: 8,
                      fontSize: 13,
                      color: '#0F172A',
                      lineHeight: 1.5,
                      borderLeft: '3px solid #10B981',
                    }}
                  >
                    {s}
                  </div>
                ))}
              </div>

              <div
                style={{
                  padding: 24,
                  borderRadius: 16,
                  background: 'white',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <ArrowUpRight size={20} color="#F59E0B" />
                  <h3
                    style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}
                  >
                    Areas for Growth
                  </h3>
                </div>
                {debrief.growthAreas.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      background: '#F59E0B08',
                      marginBottom: 8,
                      fontSize: 13,
                      color: '#0F172A',
                      lineHeight: 1.5,
                      borderLeft: '3px solid #F59E0B',
                    }}
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>

            {debrief.keyInsight && (
              <div
                style={{
                  padding: 20,
                  borderRadius: 12,
                  marginBottom: 32,
                  background:
                    'linear-gradient(135deg,rgba(139,92,246,0.05),rgba(14,165,233,0.05))',
                  border: '1px solid rgba(139,92,246,0.12)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <Lightbulb
                  size={20}
                  color="#8B5CF6"
                  style={{ flexShrink: 0, marginTop: 2 }}
                />
                <div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 14,
                      color: '#8B5CF6',
                      marginBottom: 4,
                    }}
                  >
                    Key Insight
                  </div>
                  <div
                    style={{ fontSize: 14, color: '#0F172A', lineHeight: 1.6 }}
                  >
                    {debrief.keyInsight}
                  </div>
                </div>
              </div>
            )}

            {finalScores && (
              <div
                style={{
                  padding: 24,
                  borderRadius: 16,
                  background: 'white',
                  border: '1px solid #E2E8F0',
                  marginBottom: 32,
                }}
              >
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: 16,
                  }}
                >
                  DQ Score Breakdown
                </h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 16,
                    alignItems: 'start',
                  }}
                >
                  <div>
                    {DQ.map((el) => (
                      <HBar
                        key={el.key}
                        label={`${el.icon} ${el.label}`}
                        value={finalScores[el.key] ?? 0}
                        color={el.color}
                      />
                    ))}
                  </div>
                  <div
                    style={{ display: 'flex', justifyContent: 'center' }}
                  >
                    <DQRadar scores={finalScores} size={220} />
                  </div>
                </div>
              </div>
            )}

            <h3
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: 16,
              }}
            >
              Turn-by-Turn Analysis
            </h3>

            {coachTurns.map((ct, idx) => {
              const turnFeedback = debrief.turnAnalysis[idx];
              const turnScore = perTurnScores[idx];
              const turnAvg = turnScore ? overallScore(turnScore) : 0;
              const isOpen = openTurn === idx;
              return (
                <div
                  key={ct.id}
                  style={{
                    marginBottom: 12,
                    borderRadius: 12,
                    background: 'white',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    onClick={() => setOpenTurn(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          background: scoreBg(turnAvg),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: scoreColor(turnAvg),
                        }}
                      >
                        {turnScore ? turnAvg.toFixed(1) : '-'}
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: '#0F172A',
                          }}
                        >
                          Turn {idx + 1}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: '#64748B',
                            maxWidth: 500,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {ct.content.slice(0, 80)}
                          {ct.content.length > 80 ? '…' : ''}
                        </div>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp size={18} color="#64748B" />
                    ) : (
                      <ChevronDown size={18} color="#64748B" />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        padding: '16px 20px 20px',
                        borderTop: '1px solid #E2E8F0',
                      }}
                    >
                      <div
                        style={{
                          padding: 12,
                          borderRadius: 8,
                          background: '#F8FAFC',
                          marginBottom: 16,
                          fontSize: 13,
                          lineHeight: 1.6,
                          color: '#0F172A',
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 600,
                            marginBottom: 4,
                            color: '#64748B',
                            fontSize: 11,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                          }}
                        >
                          Your message
                        </div>
                        {ct.content}
                      </div>
                      {turnFeedback ? (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 12,
                          }}
                        >
                          <Block
                            label="What worked"
                            color="#10B981"
                            text={turnFeedback.effective}
                          />
                          <Block
                            label="What to improve"
                            color="#F59E0B"
                            text={turnFeedback.improve}
                          />
                          <Block
                            label="Try this instead"
                            color="#8B5CF6"
                            text={`"${turnFeedback.alternative}"`}
                            italic
                          />
                        </div>
                      ) : (
                        <p
                          style={{
                            fontSize: 13,
                            color: '#64748B',
                            fontStyle: 'italic',
                          }}
                        >
                          Detailed feedback not available for this turn.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <DiagramGenerateButton
                description={`${personaName}'s decision: ${personaBackground}`}
                context={transcript}
                coachingPerspective="PERSONA"
                sessionId={sessionId}
                mode="COACHING_SCENARIO"
                label="Diagram this decision"
                subtitle={`Map ${personaName}'s decision as an influence diagram`}
                variant="primary"
              />
              <button
                onClick={() => void tryAgain()}
                disabled={restarting}
                style={{
                  padding: '12px 24px',
                  borderRadius: 10,
                  border: 'none',
                  cursor: restarting ? 'wait' : 'pointer',
                  background: '#10B981',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 600,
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
                  padding: '12px 24px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  background: '#FF6B4A',
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                Coach Another
              </Link>
              <a
                href={`/api/exports/session/${sessionId}`}
                style={{
                  padding: '12px 24px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  background: 'white',
                  color: '#0F172A',
                  fontSize: 14,
                  fontWeight: 500,
                  border: '1px solid #E2E8F0',
                }}
              >
                Download transcript (JSON)
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Block({
  label,
  color,
  text,
  italic,
}: {
  label: string;
  color: string;
  text: string;
  italic?: boolean;
}) {
  return (
    <div
      style={{
        padding: 12,
        borderRadius: 8,
        background: color + '08',
        borderLeft: `3px solid ${color}`,
      }}
    >
      <div
        style={{
          fontWeight: 600,
          fontSize: 12,
          color,
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 13,
          color: '#0F172A',
          lineHeight: 1.5,
          fontStyle: italic ? 'italic' : 'normal',
        }}
      >
        {text}
      </div>
    </div>
  );
}
