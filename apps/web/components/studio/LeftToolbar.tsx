'use client';

import type { NodeKind } from '@dc/diagram';
import { NODE_CONFIG } from '@dc/diagram';

const NODE_PALETTE: { kind: NodeKind; icon: string }[] = [
  { kind: 'DECISION', icon: '▭' },
  { kind: 'UNCERTAINTY', icon: '◯' },
  { kind: 'VALUE', icon: '⬡' },
  { kind: 'INFORMATION', icon: '▢' },
  { kind: 'OUTCOME', icon: '▣' },
  { kind: 'STAKEHOLDER', icon: '◉' },
  { kind: 'ASSUMPTION', icon: '🗒' },
  { kind: 'COMMITMENT', icon: '⬭' },
];

export function LeftToolbar() {
  const onDragStart = (e: React.DragEvent, kind: NodeKind) => {
    e.dataTransfer.setData('nodeKind', kind);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div style={{
      width: 68, flexShrink: 0,
      background: 'white', borderRight: '1px solid #E2E8F0',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', padding: '12px 0', gap: 4,
      overflowY: 'auto',
    }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: '#CBD5E1', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
        Nodes
      </div>

      {NODE_PALETTE.map(({ kind, icon }) => {
        const cfg = NODE_CONFIG[kind];
        return (
          <div
            key={kind}
            draggable
            onDragStart={(e) => onDragStart(e, kind)}
            title={`${kind.charAt(0) + kind.slice(1).toLowerCase()} — drag to canvas`}
            style={{
              width: 48, height: 48,
              borderRadius: 10,
              background: cfg.bg,
              border: `1.5px solid ${cfg.color}50`,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              cursor: 'grab',
              gap: 2,
              userSelect: 'none',
              transition: 'transform 0.1s, box-shadow 0.1s',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.08)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = `0 2px 8px ${cfg.color}30`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: 18, color: cfg.color, lineHeight: 1 }}>{icon}</span>
            <span style={{ fontSize: 8, fontWeight: 600, color: cfg.color, letterSpacing: '0.04em' }}>
              {kind.slice(0, 3)}
            </span>
          </div>
        );
      })}

      <div style={{ width: 36, height: 1, background: '#E2E8F0', margin: '8px 0' }} />

      {/* Edge type legend */}
      <div style={{ fontSize: 9, fontWeight: 700, color: '#CBD5E1', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
        Edges
      </div>
      {[
        { label: 'INF', color: '#475569', dash: undefined },
        { label: 'NFO', color: '#6B7280', dash: '4 2' },
        { label: 'VAL', color: '#16A34A', dash: undefined },
        { label: 'DEP', color: '#94A3B8', dash: '2 3' },
      ].map(({ label, color, dash }) => (
        <div key={label} title={label} style={{ display: 'flex', alignItems: 'center', gap: 4, height: 24 }}>
          <svg width={28} height={8}>
            <line
              x1={2} y1={4} x2={26} y2={4}
              stroke={color} strokeWidth={1.5}
              strokeDasharray={dash}
            />
          </svg>
          <span style={{ fontSize: 8, color, fontWeight: 600 }}>{label}</span>
        </div>
      ))}
    </div>
  );
}
