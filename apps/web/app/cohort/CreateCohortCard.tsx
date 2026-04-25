'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, Check } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Cohort {
  id: string;
  name: string;
  joinCode: string;
}

export function CreateCohortCard({ existingCohorts }: { existingCohorts: Cohort[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Cohort | null>(null);
  const [copied, setCopied] = useState(false);

  async function create() {
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ cohort: Cohort }>('/api/cohorts', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      setCreated(data.cohort);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create cohort');
    } finally {
      setLoading(false);
    }
  }

  function copyCode(code: string) {
    void navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      {/* Existing cohorts */}
      {existingCohorts.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 16 }}>
            Your Cohorts
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {existingCohorts.map((c) => (
              <div
                key={c.id}
                style={{
                  padding: '16px 20px',
                  borderRadius: 12,
                  border: '1px solid #E2E8F0',
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: '#0F172A' }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    Join code: <span style={{ fontWeight: 700, letterSpacing: '0.1em' }}>{c.joinCode}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => copyCode(c.joinCode)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: '1px solid #E2E8F0',
                      background: 'white',
                      fontSize: 12,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Copy size={12} /> Copy code
                  </button>
                  <button
                    onClick={() => router.push(`/cohort/${c.id}`)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: 'none',
                      background: '#FF6B4A',
                      color: 'white',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    View Analytics
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create new cohort */}
      <div
        style={{
          padding: 24,
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          background: 'white',
        }}
      >
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
          Create a New Cohort
        </h3>
        <p style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
          Give your class a name and share the join code with learners.
        </p>

        {created ? (
          <div
            style={{
              padding: 20,
              borderRadius: 10,
              background: 'linear-gradient(135deg,rgba(16,185,129,0.06),rgba(14,165,233,0.06))',
              border: '1px solid rgba(16,185,129,0.2)',
            }}
          >
            <div style={{ fontWeight: 600, color: '#10B981', marginBottom: 8 }}>
              ✓ Cohort created!
            </div>
            <div style={{ fontSize: 14, color: '#64748B', marginBottom: 16 }}>
              Share this join code with your learners:
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  letterSpacing: '0.2em',
                  color: '#0F172A',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {created.joinCode}
              </div>
              <button
                onClick={() => copyCode(created.joinCode)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: '1px solid #E2E8F0',
                  background: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                {copied ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <button
              onClick={() => router.push(`/cohort/${created.id}`)}
              style={{
                marginTop: 16,
                padding: '10px 20px',
                borderRadius: 8,
                border: 'none',
                background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                color: 'white',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Go to Analytics →
            </button>
          </div>
        ) : (
          <>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void create()}
              placeholder="e.g. MBA Decision Skills — Fall 2026"
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: 8,
                border: '1px solid #E2E8F0',
                fontSize: 14,
                outline: 'none',
                marginBottom: 12,
                boxSizing: 'border-box',
              }}
            />
            {error && (
              <p style={{ color: '#EF4444', fontSize: 13, marginBottom: 10 }}>{error}</p>
            )}
            <button
              onClick={() => void create()}
              disabled={!name.trim() || loading}
              style={{
                padding: '11px 24px',
                borderRadius: 8,
                border: 'none',
                background: name.trim() ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)' : '#E2E8F0',
                color: 'white',
                fontSize: 14,
                fontWeight: 600,
                cursor: name.trim() && !loading ? 'pointer' : 'not-allowed',
              }}
            >
              {loading ? 'Creating…' : 'Create Cohort'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
