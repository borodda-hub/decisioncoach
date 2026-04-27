import Link from 'next/link';
import { Map, Plus, Sparkles, LayoutTemplate, FileText } from 'lucide-react';
import { prisma } from '@dc/db';
import { getDbUser } from '@/lib/getDbUser';

export default async function StudioPage() {
  const user = await getDbUser();

  const diagrams = await prisma.diagram.findMany({
    where: { createdById: user.id, deletedAt: null },
    select: {
      id: true,
      title: true,
      mode: true,
      dqScores: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 32,
          }}
        >
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
              Decision Map Studio
            </h1>
            <p style={{ fontSize: 15, color: '#64748B' }}>
              Structure decisions visually using the Decision Quality framework.
            </p>
          </div>
          <Link
            href="/studio/new"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 24px',
              borderRadius: 10,
              background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
              color: 'white',
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            <Plus size={16} /> New Diagram
          </Link>
        </div>

        {diagrams.length === 0 ? (
          <div
            style={{
              padding: 32,
              borderRadius: 16,
              background: 'white',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div
                style={{
                  width: 64, height: 64, borderRadius: 16,
                  background: 'linear-gradient(135deg,#FF6B4A22,#7C3AED22)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <Map size={28} color="#7C3AED" />
              </div>
              <h3 style={{ fontSize: 22, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>
                Map your first decision
              </h3>
              <p style={{ color: '#64748B', fontSize: 14, maxWidth: 460, margin: '0 auto', lineHeight: 1.55 }}>
                Three ways to start. AI generation gets you a usable diagram in under 30 seconds.
              </p>
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12,
            }}>
              <StartCard
                href="/studio/new"
                icon={<Sparkles size={18} color="#FF6B4A" />}
                bg="#FFEDE7"
                title="AI generate"
                copy="Describe a decision in plain language."
                primary
              />
              <StartCard
                href="/studio/new"
                icon={<LayoutTemplate size={18} color="#7C3AED" />}
                bg="#EFE6FE"
                title="Use a template"
                copy="Career, hiring, or capital allocation."
              />
              <StartCard
                href="/studio/new"
                icon={<FileText size={18} color="#0EA5E9" />}
                bg="#DBEAFE"
                title="Blank canvas"
                copy="Drag nodes from the palette."
              />
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))',
              gap: 16,
            }}
          >
            {diagrams.map((d) => {
              const scores = d.dqScores as Record<string, number> | null;
              const overall = scores?.overall ?? null;
              return (
                <Link
                  key={d.id}
                  href={`/studio/${d.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    style={{
                      padding: 20,
                      borderRadius: 14,
                      background: 'white',
                      border: '1px solid #E2E8F0',
                      cursor: 'pointer',
                      transition: 'box-shadow 0.15s',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          background: '#F1F5F9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Map size={18} color="#7C3AED" />
                      </div>
                      {overall !== null && (
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color:
                              overall >= 0.7
                                ? '#16A34A'
                                : overall >= 0.4
                                ? '#EA580C'
                                : '#DC2626',
                            background:
                              overall >= 0.7
                                ? '#DCFCE7'
                                : overall >= 0.4
                                ? '#FFEDD5'
                                : '#FEE2E2',
                            padding: '3px 8px',
                            borderRadius: 100,
                          }}
                        >
                          DQ {Math.round(overall * 100)}%
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        color: '#0F172A',
                        marginBottom: 6,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {d.title}
                    </div>
                    <div style={{ fontSize: 12, color: '#94A3B8' }}>
                      {d.mode === 'COACHING_SCENARIO'
                        ? 'From coaching session'
                        : d.mode === 'ASSIGNMENT'
                        ? 'Assignment'
                        : d.mode === 'TEAM'
                        ? 'Team decision'
                        : 'Personal decision'}{' '}
                      · {new Date(d.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StartCard({
  href, icon, bg, title, copy, primary,
}: { href: string; icon: React.ReactNode; bg: string; title: string; copy: string; primary?: boolean }) {
  return (
    <Link
      href={href}
      style={{
        display: 'block', padding: 16, borderRadius: 10,
        background: 'white', textDecoration: 'none',
        border: `1px solid ${primary ? '#FF6B4A40' : '#E2E8F0'}`,
        transition: 'box-shadow 0.15s, border-color 0.15s',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 10,
      }}>
        {icon}
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 3 }}>{title}</div>
      <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5 }}>{copy}</div>
    </Link>
  );
}
