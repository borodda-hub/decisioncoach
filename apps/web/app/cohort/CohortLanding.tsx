'use client';

import { useState } from 'react';
import { JoinCohortCard } from './JoinCohortCard';
import { CreateCohortCard } from './CreateCohortCard';

export function CohortLanding() {
  const [mode, setMode] = useState<'join' | 'create'>('join');

  return (
    <div>
      <h1 style={{ fontSize: 32, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>
        Cohorts
      </h1>
      <p style={{ fontSize: 15, color: '#64748B', marginBottom: 28 }}>
        Join a class with a code from your instructor, or create your own.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
        {(['join', 'create'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              padding: '9px 22px',
              borderRadius: 8,
              border: mode === m ? 'none' : '1px solid #E2E8F0',
              background: mode === m ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)' : 'white',
              color: mode === m ? 'white' : '#0F172A',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {m === 'join' ? 'Join a Cohort' : 'Create a Cohort'}
          </button>
        ))}
      </div>

      {mode === 'join' ? <JoinCohortCard /> : <CreateCohortCard existingCohorts={[]} />}
    </div>
  );
}
