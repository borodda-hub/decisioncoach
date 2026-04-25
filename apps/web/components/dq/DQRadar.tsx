'use client';

import { DQ, type DQScores } from '@dc/shared';

interface Props {
  scores: DQScores | null;
  size?: number;
}

/**
 * Six-axis radar chart. Pure SVG — no chart library dependency because we
 * want precise control over ring spacing, axis labels, and fill behavior,
 * and because the component is small enough to render on every score update.
 */
export function DQRadar({ scores, size = 200 }: Props) {
  if (!scores) return null;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;

  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return {
      x: cx + r * value * Math.cos(angle),
      y: cy + r * value * Math.sin(angle),
    };
  };

  const dataPoints = DQ.map((dim, i) => point(i, scores[dim.key] ?? 0));
  const path =
    dataPoints.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ') + 'Z';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25, 0.5, 0.75, 1].map((level, li) => {
        const ringPoints = DQ.map((_, i) => point(i, level));
        const d =
          ringPoints.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ') + 'Z';
        return (
          <path
            key={li}
            d={d}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1"
            opacity="0.5"
          />
        );
      })}

      {DQ.map((_, i) => {
        const end = point(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            stroke="#E2E8F0"
            strokeWidth="1"
            opacity="0.3"
          />
        );
      })}

      <path d={path} fill="rgba(255,107,74,0.15)" stroke="#FF6B4A" strokeWidth="2" />

      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="4"
          fill={DQ[i].color}
          stroke="white"
          strokeWidth="2"
        />
      ))}

      {DQ.map((dim, i) => {
        const labelPoint = point(i, 1.28);
        return (
          <text
            key={`label-${i}`}
            x={labelPoint.x}
            y={labelPoint.y}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ fontSize: '11px', fill: '#64748B' }}
          >
            {dim.icon}
          </text>
        );
      })}
    </svg>
  );
}
