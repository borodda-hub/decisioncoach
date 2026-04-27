'use client';

import type { DQScores } from '@dc/diagram';
import { DQ_DIMENSION_CONFIG } from '@dc/diagram';

const dims = ['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment'] as const;

function scoreColor(v: number) {
  if (v >= 0.7) return '#16A34A';
  if (v >= 0.4) return '#EA580C';
  return '#DC2626';
}

interface Props {
  scores: DQScores;
}

export function DQReadinessBar({ scores }: Props) {
  const overall = scores.overall;

  return (
    <div style={{
      height: 52,
      background: 'white',
      borderTop: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 20,
      flexShrink: 0,
      overflowX: 'auto',
    }}>
      {/* Overall badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>DQ</span>
        <span style={{
          fontSize: 13, fontWeight: 700,
          color: scoreColor(overall),
          background: scoreColor(overall) + '18',
          padding: '2px 8px', borderRadius: 100,
        }}>
          {Math.round(overall * 100)}%
        </span>
      </div>

      <div style={{ width: 1, height: 24, background: '#E2E8F0', flexShrink: 0 }} />

      {/* Per-dimension pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {dims.map((dim) => {
          const val = scores[dim];
          const cfg = DQ_DIMENSION_CONFIG[dim];
          const color = scoreColor(val);
          return (
            <div
              key={dim}
              title={`${cfg.label}: ${Math.round(val * 100)}%`}
              style={{ display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <span style={{ fontSize: 13 }}>{cfg.icon}</span>
              <div style={{ width: 48, height: 5, background: '#F1F5F9', borderRadius: 100, overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.round(val * 100)}%`,
                  height: '100%',
                  background: color,
                  borderRadius: 100,
                  transition: 'width 0.3s ease',
                }} />
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, color, width: 24 }}>
                {Math.round(val * 100)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
