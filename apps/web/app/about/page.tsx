import Link from 'next/link';
import { DQ } from '@dc/shared';

export default function AboutPage() {
  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>
        <h1
          style={{
            fontSize: 36,
            fontWeight: 700,
            color: '#0F172A',
            marginBottom: 8,
          }}
        >
          The Decision Quality Framework
        </h1>
        <p
          style={{
            fontSize: 17,
            color: '#64748B',
            lineHeight: 1.7,
            marginBottom: 48,
          }}
        >
          Decision Quality is a science-backed framework developed over 40 years
          by the Strategic Decisions Group. Six elements that together determine
          the quality of any decision regardless of outcome.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {DQ.map((el, i) => (
            <div
              key={el.key}
              style={{
                padding: 28,
                borderRadius: 16,
                background: 'white',
                border: '1px solid #E2E8F0',
                display: 'flex',
                gap: 20,
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  flexShrink: 0,
                  background: el.color + '12',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                }}
              >
                {el.icon}
              </div>
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{ fontSize: 12, fontWeight: 700, color: el.color }}
                  >
                    {'0' + (i + 1)}
                  </span>
                  <h3
                    style={{ fontSize: 18, fontWeight: 700, color: '#0F172A' }}
                  >
                    {el.label}
                  </h3>
                </div>
                <p
                  style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6 }}
                >
                  {el.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 48,
            padding: 32,
            borderRadius: 16,
            background: '#0B1A2E',
            color: 'white',
            textAlign: 'center',
          }}
        >
          <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
            The Key Insight
          </h3>
          <p
            style={{
              fontSize: 16,
              color: 'rgba(255,255,255,0.7)',
              lineHeight: 1.7,
              maxWidth: 600,
              margin: '0 auto 24px',
            }}
          >
            Decision quality is determined by the quality of the PROCESS, not
            the outcome. A great decision can have a bad outcome, and a bad
            decision can have a good outcome. The only thing within your control
            is the quality of your decision process.
          </p>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>
            Strategic Decisions Group and Decision Education Foundation
          </p>
        </div>
        <div style={{ marginTop: 32, textAlign: 'center' }}>
          <Link
            href="/practice"
            style={{
              padding: '14px 32px',
              borderRadius: 12,
              textDecoration: 'none',
              background: '#FF6B4A',
              color: 'white',
              fontSize: 15,
              fontWeight: 600,
              display: 'inline-block',
            }}
          >
            Practice Now
          </Link>
        </div>
      </div>
    </div>
  );
}
