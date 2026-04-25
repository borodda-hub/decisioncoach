'use client';

interface Props {
  label: string;
  value: number;
  color: string;
  max?: number;
}

export function HBar({ label, value, color, max = 1 }: Props) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 3,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>
          {label}
        </span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>
          {value.toFixed(2)}
        </span>
      </div>
      <div
        style={{
          height: 8,
          borderRadius: 4,
          background: '#F1F5F9',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: 4,
            background: color,
            width: `${(value / max) * 100}%`,
            transition: 'width 0.6s ease',
          }}
        />
      </div>
    </div>
  );
}
