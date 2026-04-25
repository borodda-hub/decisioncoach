'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { apiFetch } from '@/lib/api';

export function ConsentModal() {
  const { isSignedIn } = useAuth();
  const [show, setShow] = useState(false);
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    apiFetch<{ consented: boolean }>('/api/consent')
      .then((d) => { if (!d.consented) setShow(true); })
      .catch(() => {});
  }, [isSignedIn]);

  async function handleAgree() {
    if (!checked) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/consent', { method: 'POST' });
      setShow(false);
    } catch {
      setSubmitting(false);
    }
  }

  if (!show) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          background: 'white',
          borderRadius: 20,
          padding: '40px 36px',
          maxWidth: 480,
          width: '100%',
          boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: 'linear-gradient(135deg,#FF6B4A,#F59E0B)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            marginBottom: 20,
          }}
        >
          🧭
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>
          Before you start
        </h2>
        <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, marginBottom: 20 }}>
          DecisionCoach records your coaching sessions and scoring data to track
          your progress over time. Your data is never sold and is used only to
          improve your coaching skills and provide analytics to your instructor
          (if you join a cohort).
        </p>
        <ul
          style={{
            margin: '0 0 24px',
            padding: '0 0 0 20px',
            fontSize: 13,
            color: '#475569',
            lineHeight: 1.8,
          }}
        >
          <li>Session transcripts and DQ scores are stored securely.</li>
          <li>You can delete any session from your Progress dashboard.</li>
          <li>You may request full data deletion at any time by contacting us.</li>
        </ul>
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            cursor: 'pointer',
            marginBottom: 24,
            fontSize: 14,
            color: '#0F172A',
            lineHeight: 1.5,
          }}
        >
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            style={{ marginTop: 3, width: 16, height: 16, cursor: 'pointer', flexShrink: 0 }}
          />
          I agree to the Privacy Policy and Terms of Service, and I consent to
          my coaching data being stored and processed as described above.
        </label>
        <button
          onClick={() => void handleAgree()}
          disabled={!checked || submitting}
          style={{
            width: '100%',
            padding: '14px 0',
            borderRadius: 12,
            border: 'none',
            cursor: checked && !submitting ? 'pointer' : 'not-allowed',
            background: checked
              ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)'
              : '#E2E8F0',
            color: checked ? 'white' : '#94A3B8',
            fontSize: 15,
            fontWeight: 600,
            transition: 'background 0.15s',
          }}
        >
          {submitting ? 'Saving…' : 'Continue to DecisionCoach'}
        </button>
      </div>
    </div>
  );
}
