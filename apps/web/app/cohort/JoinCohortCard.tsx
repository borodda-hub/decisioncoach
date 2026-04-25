'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export function JoinCohortCard() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function join() {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ cohortId: string }>('/api/cohorts/join', {
        method: 'POST',
        body: JSON.stringify({ joinCode: code }),
      });
      router.push(`/cohort/${data.cohortId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid join code');
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '40px 24px' }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>
        Join a Cohort
      </h2>
      <p style={{ fontSize: 15, color: '#64748B', marginBottom: 28, lineHeight: 1.5 }}>
        Enter the join code your instructor shared with you.
      </p>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === 'Enter' && void join()}
        placeholder="e.g. ABC123"
        maxLength={8}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: 10,
          border: '1px solid #E2E8F0',
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.15em',
          textAlign: 'center',
          textTransform: 'uppercase',
          outline: 'none',
          marginBottom: 12,
          boxSizing: 'border-box',
        }}
      />
      {error && (
        <p style={{ color: '#EF4444', fontSize: 13, marginBottom: 12 }}>{error}</p>
      )}
      <button
        onClick={() => void join()}
        disabled={!code.trim() || loading}
        style={{
          width: '100%',
          padding: '13px 0',
          borderRadius: 10,
          border: 'none',
          background: code.trim() ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)' : '#E2E8F0',
          color: 'white',
          fontSize: 15,
          fontWeight: 600,
          cursor: code.trim() && !loading ? 'pointer' : 'not-allowed',
        }}
      >
        {loading ? 'Joining…' : 'Join Cohort'}
      </button>
    </div>
  );
}
