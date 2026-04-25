import Link from 'next/link';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';
import { DQ, overallScore, scoreColor, type DQScores } from '@dc/shared';
import { Sparkline } from '@/components/dq/Sparkline';
import { HBar } from '@/components/dq/HBar';
import { SessionHistory, type SessionItem } from '@/components/dashboard/SessionHistory';

export default async function DashboardPage() {
  const user = await getDbUser();

  const sessions = await prisma.session.findMany({
    where: { userId: user.id, status: 'COMPLETED', deletedAt: null },
    include: {
      sessionScore: true,
      persona: { select: { name: true, avatar: true, background: true } },
    },
    orderBy: { completedAt: 'asc' },
  });

  const scored = sessions.filter((s) => s.sessionScore);

  // ── Aggregate stats ──────────────────────────────────────────────────
  const totalSessions = scored.length;
  const overallValues = scored.map((s) => s.sessionScore!.overall);
  const latestDQ = overallValues.at(-1) ?? null;
  const bestDQ = totalSessions > 0 ? Math.max(...overallValues) : null;
  const improvement =
    overallValues.length >= 2 ? overallValues.at(-1)! - overallValues[0] : null;

  // Per-dimension: all-time avg vs. last-3 avg
  const keys: (keyof DQScores)[] = ['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment'];

  function dimAvg(subset: typeof scored, key: keyof DQScores) {
    if (subset.length === 0) return 0;
    return subset.reduce((s, sess) => s + sess.sessionScore![key], 0) / subset.length;
  }

  const allTimeAvg: DQScores = Object.fromEntries(
    keys.map((k) => [k, dimAvg(scored, k)]),
  ) as DQScores;

  const recent3 = scored.slice(-3);
  const recentAvg: DQScores = Object.fromEntries(
    keys.map((k) => [k, dimAvg(recent3, k)]),
  ) as DQScores;

  // ── Sparkline data per dimension ─────────────────────────────────────
  const dimSeries: Record<string, number[]> = Object.fromEntries(
    keys.map((k) => [k, scored.map((s) => s.sessionScore![k])]),
  );

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
            My Progress
          </h1>
          <p style={{ fontSize: 15, color: '#64748B' }}>
            {totalSessions === 0
              ? 'Complete your first session to see your progress here.'
              : `${totalSessions} completed session${totalSessions === 1 ? '' : 's'}`}
          </p>
        </div>

        {totalSessions === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '80px 24px',
              borderRadius: 16,
              background: 'white',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📈</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>
              No sessions yet
            </h3>
            <p style={{ color: '#64748B', fontSize: 15, marginBottom: 24 }}>
              Start coaching a persona to see your DQ trends here.
            </p>
            <Link
              href="/practice"
              style={{
                padding: '12px 28px',
                borderRadius: 10,
                textDecoration: 'none',
                background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                color: 'white',
                fontSize: 15,
                fontWeight: 600,
              }}
            >
              Start Practicing
            </Link>
          </div>
        ) : (
          <>
            {/* ── Stat cards ── */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
                gap: 16,
                marginBottom: 32,
              }}
            >
              <StatCard label="Sessions" value={totalSessions.toString()} sub="completed" />
              {latestDQ !== null && (
                <StatCard
                  label="Latest DQ"
                  value={latestDQ.toFixed(2)}
                  valueColor={scoreColor(latestDQ)}
                  sub="most recent session"
                />
              )}
              {bestDQ !== null && (
                <StatCard
                  label="Personal Best"
                  value={bestDQ.toFixed(2)}
                  valueColor={scoreColor(bestDQ)}
                  sub="highest session score"
                />
              )}
              {improvement !== null && (
                <StatCard
                  label="Improvement"
                  value={`${improvement >= 0 ? '+' : ''}${improvement.toFixed(2)}`}
                  valueColor={improvement >= 0 ? '#10B981' : '#EF4444'}
                  sub="first → latest session"
                />
              )}
            </div>

            {/* ── Overall DQ trend ── */}
            {overallValues.length >= 2 && (
              <div
                style={{
                  padding: 24,
                  borderRadius: 16,
                  background: 'white',
                  border: '1px solid #E2E8F0',
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: 16,
                  }}
                >
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
                    Overall DQ Over Time
                  </h3>
                  <span style={{ fontSize: 12, color: '#94A3B8' }}>
                    {overallValues.length} sessions
                  </span>
                </div>
                <div style={{ width: '100%' }}>
                  <Sparkline
                    values={overallValues}
                    width={900}
                    height={80}
                    color="#FF6B4A"
                    showDots={overallValues.length <= 12}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11,
                    color: '#94A3B8',
                    marginTop: 6,
                  }}
                >
                  <span>Session 1</span>
                  <span>Latest</span>
                </div>
              </div>
            )}

            {/* ── Per-dimension trends ── */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
                gap: 16,
                marginBottom: 32,
              }}
            >
              {DQ.map((dim) => {
                const series = dimSeries[dim.key] ?? [];
                const current = recentAvg[dim.key];
                const all = allTimeAvg[dim.key];
                const delta = current - all;
                return (
                  <div
                    key={dim.key}
                    style={{
                      padding: 20,
                      borderRadius: 14,
                      background: 'white',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>
                        {dim.icon} {dim.label}
                      </span>
                      {series.length >= 2 && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: delta >= 0 ? '#10B981' : '#EF4444',
                          }}
                        >
                          {delta >= 0 ? '↑' : '↓'}{' '}
                          {Math.abs(delta).toFixed(2)} vs avg
                        </span>
                      )}
                    </div>
                    {series.length >= 2 ? (
                      <Sparkline
                        values={series}
                        width={240}
                        height={40}
                        color={dim.color}
                      />
                    ) : (
                      <HBar label="" value={current} color={dim.color} />
                    )}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 11,
                        color: '#94A3B8',
                        marginTop: 6,
                      }}
                    >
                      <span>All-time avg: {all.toFixed(2)}</span>
                      <span style={{ color: dim.color, fontWeight: 600 }}>
                        Recent: {current.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Session history ── */}
            <SessionHistory
              sessions={[...scored].reverse().map((s): SessionItem => ({
                id: s.id,
                persona: s.persona ?? null,
                completedAt: s.completedAt ? s.completedAt.toISOString() : null,
                overall: s.sessionScore!.overall,
              }))}
            />
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  valueColor,
}: {
  label: string;
  value: string;
  sub: string;
  valueColor?: string;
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
      <div style={{ fontSize: 12, color: '#64748B', fontWeight: 500, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 32, fontWeight: 700, color: valueColor ?? '#0F172A' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>{sub}</div>
    </div>
  );
}
