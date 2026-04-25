'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { scoreColor, scoreBg } from '@dc/shared';

export interface SessionItem {
  id: string;
  persona: { name: string; avatar: string; background: string } | null;
  completedAt: string | null;
  overall: number;
}

interface Props {
  sessions: SessionItem[];
}

export function SessionHistory({ sessions: initial }: Props) {
  const [sessions, setSessions] = useState(initial);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function archive(id: string) {
    setDeleting(id);
    try {
      await apiFetch(`/api/sessions/${id}`, { method: 'DELETE' });
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setDeleting(null);
    }
    setConfirming(null);
  }

  return (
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
          Session History
        </h3>
        <Link
          href="/practice"
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#FF6B4A',
            textDecoration: 'none',
          }}
        >
          + New session
        </Link>
      </div>
      {sessions.map((s) => {
        const dq = s.overall;
        const isConfirming = confirming === s.id;
        return (
          <div
            key={s.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              borderBottom: '1px solid #F1F5F9',
              gap: 16,
              opacity: deleting === s.id ? 0.4 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {s.persona && (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: s.persona.background,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    flexShrink: 0,
                  }}
                >
                  {s.persona.avatar}
                </div>
              )}
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#0F172A' }}>
                  {s.persona?.name ?? 'Session'}
                </div>
                <div style={{ fontSize: 12, color: '#94A3B8' }}>
                  {s.completedAt
                    ? new Date(s.completedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: scoreColor(dq),
                  background: scoreBg(dq),
                  padding: '4px 10px',
                  borderRadius: 8,
                }}
              >
                {dq.toFixed(2)}
              </span>
              <Link
                href={`/debrief/${s.id}`}
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#64748B',
                  textDecoration: 'none',
                  padding: '5px 12px',
                  borderRadius: 6,
                  border: '1px solid #E2E8F0',
                }}
              >
                Debrief →
              </Link>
              {isConfirming ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, color: '#EF4444', fontWeight: 500 }}>
                    Archive?
                  </span>
                  <button
                    onClick={() => void archive(s.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: 'none',
                      cursor: 'pointer',
                      background: '#EF4444',
                      color: 'white',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setConfirming(null)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: '1px solid #E2E8F0',
                      cursor: 'pointer',
                      background: 'white',
                      color: '#64748B',
                      fontSize: 12,
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirming(s.id)}
                  title="Archive session"
                  style={{
                    padding: '6px',
                    borderRadius: 6,
                    border: '1px solid #E2E8F0',
                    cursor: 'pointer',
                    background: 'white',
                    color: '#94A3B8',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
