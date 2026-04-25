'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Download, FileText, User } from 'lucide-react';
import {
  DQ,
  type DQKey,
  scoreBg,
  scoreColor,
  type DQScores,
} from '@dc/shared';
import { DQRadar } from '@/components/dq/DQRadar';
import { HBar } from '@/components/dq/HBar';
import { LoadingDots } from '@/components/chat/Bubble';
import { apiFetch } from '@/lib/api';

interface LearnerSession {
  id: string;
  startedAt: string;
  completedAt: string | null;
  persona: { name: string; avatar: string; background: string } | null;
  overall: number | null;
}

interface Analytics {
  cohort: { id: string; name: string };
  summary: {
    learnerCount: number;
    totalSessions: number;
    cohortAvg: number;
    strongestKey: DQKey;
    weakestKey: DQKey;
    elementAvgs: DQScores;
  };
  learners: Array<{
    id: string;
    name: string;
    sessions: number;
    avgDQ: number;
    scores: DQScores;
    trend: 'up' | 'down' | 'flat';
    lastActive: string | null;
  }>;
}

export function CohortView({ cohortId }: { cohortId: string }) {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sessionMap, setSessionMap] = useState<Record<string, LearnerSession[]>>({});
  const [sessionsLoading, setSessionsLoading] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await apiFetch<Analytics>(
          `/api/cohorts/${cohortId}/analytics`,
        );
        if (!cancelled) {
          setData(d);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load cohort');
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cohortId]);

  if (loading) {
    return (
      <div
        style={{
          background: '#F8FAFC',
          minHeight: '100vh',
          paddingTop: 80,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <LoadingDots />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        style={{
          background: '#F8FAFC',
          minHeight: '100vh',
          paddingTop: 80,
          padding: '80px 24px',
          textAlign: 'center',
          color: '#EF4444',
        }}
      >
        {error ?? 'Cohort not found'}
      </div>
    );
  }

  const { summary, learners } = data;
  const strongest = DQ.find((d) => d.key === summary.strongestKey)!;
  const weakest = DQ.find((d) => d.key === summary.weakestKey)!;
  const lowEngagement = learners.filter((l) => l.sessions <= 2).length;

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 32,
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: 4,
              }}
            >
              {data.cohort.name}
            </h1>
            <p style={{ fontSize: 15, color: '#64748B' }}>
              {summary.learnerCount} learners · {summary.totalSessions} sessions
            </p>
          </div>
          <a
            href={`/api/exports/cohort/${data.cohort.id}`}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              background: 'white',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 500,
              color: '#0F172A',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Download size={14} /> Export CSV
          </a>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
            gap: 16,
            marginBottom: 32,
          }}
        >
          <StatCard
            label="Cohort Avg DQ"
            value={summary.cohortAvg.toFixed(2)}
            valueColor={scoreColor(summary.cohortAvg)}
            sub="across all sessions"
          />
          <StatCard
            label="Total Sessions"
            value={summary.totalSessions.toString()}
            sub={
              summary.learnerCount > 0
                ? `${(summary.totalSessions / summary.learnerCount).toFixed(1)} avg per learner`
                : '0 avg per learner'
            }
          />
          <StatCard
            label="Strongest Element"
            value={`${strongest.icon} ${strongest.label}`}
            valueColor={strongest.color}
            valueSize={18}
            sub={`avg ${summary.elementAvgs[summary.strongestKey].toFixed(2)}`}
          />
          <StatCard
            label="Needs Work"
            value={`${weakest.icon} ${weakest.label}`}
            valueColor={weakest.color}
            valueSize={18}
            sub={`avg ${summary.elementAvgs[summary.weakestKey].toFixed(2)}`}
          />
        </div>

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
              marginBottom: 20,
            }}
          >
            Cohort DQ Profile
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
              alignItems: 'start',
            }}
          >
            <div>
              {DQ.map((el) => (
                <HBar
                  key={el.key}
                  label={`${el.icon} ${el.label}`}
                  value={summary.elementAvgs[el.key] ?? 0}
                  color={el.color}
                />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <DQRadar scores={summary.elementAvgs} size={220} />
            </div>
          </div>
        </div>

        <div
          style={{
            borderRadius: 16,
            background: 'white',
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
              Individual Learners
            </h3>
            <span style={{ fontSize: 12, color: '#64748B' }}>
              {learners.length} learners
            </span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
              padding: '10px 20px',
              background: '#F8FAFC',
              borderBottom: '1px solid #E2E8F0',
              fontSize: 11,
              fontWeight: 600,
              color: '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            <span>Learner</span>
            <span>Sessions</span>
            <span>Avg DQ</span>
            <span>Trend</span>
            <span>Last Active</span>
          </div>
          {learners.length === 0 && (
            <div
              style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: '#64748B',
                fontSize: 14,
              }}
            >
              No learner sessions yet. Completed sessions will appear here.
            </div>
          )}
          {learners.map((learner) => {
            const isSelected = selectedId === learner.id;
            async function toggleLearner() {
              if (isSelected) { setSelectedId(null); return; }
              setSelectedId(learner.id);
              if (!sessionMap[learner.id]) {
                setSessionsLoading(learner.id);
                try {
                  const d = await apiFetch<{ sessions: LearnerSession[] }>(
                    `/api/cohorts/${cohortId}/learners/${learner.id}/sessions`,
                  );
                  setSessionMap((prev) => ({ ...prev, [learner.id]: d.sessions }));
                } finally {
                  setSessionsLoading(null);
                }
              }
            }
            return (
              <div key={learner.id}>
                <button
                  onClick={() => void toggleLearner()}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                    padding: '14px 20px',
                    borderTop: 'none',
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderBottom: '1px solid #E2E8F0',
                    cursor: 'pointer',
                    background: isSelected ? '#F8FAFC' : 'white',
                    alignItems: 'center',
                    transition: 'background 0.15s',
                    width: '100%',
                    textAlign: 'left',
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: scoreBg(learner.avgDQ),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <User size={14} color={scoreColor(learner.avgDQ)} />
                    </div>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        color: '#0F172A',
                      }}
                    >
                      {learner.name}
                    </span>
                  </div>
                  <span style={{ fontSize: 14, color: '#0F172A' }}>
                    {learner.sessions}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: scoreColor(learner.avgDQ),
                    }}
                  >
                    {learner.avgDQ.toFixed(2)}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      color:
                        learner.trend === 'up'
                          ? '#10B981'
                          : learner.trend === 'down'
                            ? '#EF4444'
                            : '#64748B',
                    }}
                  >
                    {learner.trend === 'up'
                      ? '↑ Improving'
                      : learner.trend === 'down'
                        ? '↓ Declining'
                        : '→ Steady'}
                  </span>
                  <span style={{ fontSize: 12, color: '#64748B' }}>
                    {learner.lastActive
                      ? formatRelative(learner.lastActive)
                      : '—'}
                  </span>
                </button>
                {isSelected && (
                  <div
                    style={{
                      padding: '16px 20px',
                      background: '#F8FAFC',
                      borderBottom: '1px solid #E2E8F0',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 20,
                        marginBottom: 20,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 12 }}>
                          DQ Element Scores
                        </div>
                        {DQ.map((el) => (
                          <HBar
                            key={el.key}
                            label={`${el.icon} ${el.label}`}
                            value={learner.scores[el.key] ?? 0}
                            color={el.color}
                          />
                        ))}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <DQRadar scores={learner.scores} size={180} />
                      </div>
                    </div>

                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginBottom: 10 }}>
                      Sessions
                    </div>
                    {sessionsLoading === learner.id ? (
                      <LoadingDots />
                    ) : (sessionMap[learner.id] ?? []).length === 0 ? (
                      <p style={{ fontSize: 13, color: '#64748B' }}>No completed sessions.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {(sessionMap[learner.id] ?? []).map((s) => (
                          <div
                            key={s.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '10px 14px',
                              borderRadius: 8,
                              background: 'white',
                              border: '1px solid #E2E8F0',
                              gap: 12,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {s.persona && (
                                <div
                                  style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 6,
                                    background: s.persona.background,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 14,
                                  }}
                                >
                                  {s.persona.avatar}
                                </div>
                              )}
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>
                                  {s.persona?.name ?? 'Unknown persona'}
                                </div>
                                <div style={{ fontSize: 11, color: '#64748B' }}>
                                  {formatRelative(s.startedAt)}
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {s.overall !== null && (
                                <span
                                  style={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: scoreColor(s.overall),
                                    background: scoreBg(s.overall),
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                  }}
                                >
                                  DQ {s.overall.toFixed(2)}
                                </span>
                              )}
                              <Link
                                href={`/debrief/${s.id}`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '5px 12px',
                                  borderRadius: 6,
                                  border: 'none',
                                  background: '#FF6B4A',
                                  color: 'white',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  textDecoration: 'none',
                                }}
                              >
                                <FileText size={11} /> Debrief
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 24,
            padding: 20,
            borderRadius: 12,
            background:
              'linear-gradient(135deg,rgba(255,107,74,0.06),rgba(245,158,11,0.06))',
            border: '1px solid rgba(255,107,74,0.12)',
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
          }}
        >
          <AlertTriangle
            size={20}
            color="#F59E0B"
            style={{ flexShrink: 0, marginTop: 2 }}
          />
          <div>
            <div
              style={{
                fontWeight: 600,
                fontSize: 14,
                color: '#0F172A',
                marginBottom: 4,
              }}
            >
              Cohort Insight
            </div>
            <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>
              {weakest.label} is the weakest element across your cohort (avg{' '}
              {summary.elementAvgs[summary.weakestKey].toFixed(2)}). Consider
              assigning focused practice sessions targeting this dimension.{' '}
              {lowEngagement > 0 &&
                `${lowEngagement} learner${lowEngagement === 1 ? '' : 's'} ${lowEngagement === 1 ? 'has' : 'have'} completed fewer than 3 sessions — follow up to encourage engagement.`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  valueColor,
  valueSize = 32,
}: {
  label: string;
  value: string;
  sub: string;
  valueColor?: string;
  valueSize?: number;
}) {
  return (
    <div
      style={{
        padding: 20,
        borderRadius: 14,
        background: 'white',
        border: '1px solid #E2E8F0',
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: '#64748B',
          fontWeight: 500,
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: valueSize,
          fontWeight: 700,
          color: valueColor ?? '#0F172A',
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
        {sub}
      </div>
    </div>
  );
}

function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const day = 86_400_000;
  if (diff < day) return 'Today';
  if (diff < 2 * day) return 'Yesterday';
  if (diff < 7 * day) return `${Math.floor(diff / day)} days ago`;
  if (diff < 30 * day) return `${Math.floor(diff / (7 * day))} weeks ago`;
  return d.toLocaleDateString();
}
