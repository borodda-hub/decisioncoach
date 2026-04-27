'use client';

import type { Node, Edge } from '@xyflow/react';
import type { DiagramNodeData, DiagramEdgeData, NodeKind, EdgeKind } from '@dc/diagram';
import { NODE_CONFIG, EDGE_CONFIG, DQ_DIMENSION_CONFIG } from '@dc/diagram';

interface Props {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  onUpdateNode: (id: string, patch: Partial<DiagramNodeData>) => void;
  onUpdateEdge: (id: string, patch: Partial<DiagramEdgeData>) => void;
  onDeleteNode: (id: string) => void;
  onDeleteEdge: (id: string) => void;
}

export function Inspector({ selectedNode, selectedEdge, onUpdateNode, onUpdateEdge, onDeleteNode, onDeleteEdge }: Props) {
  if (!selectedNode && !selectedEdge) {
    return (
      <div style={{
        width: 272, flexShrink: 0, borderLeft: '1px solid #E2E8F0',
        background: 'white', padding: '20px 16px', overflowY: 'auto',
      }}>
        <p style={{ fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 40 }}>
          Select a node or edge to inspect it.
        </p>
      </div>
    );
  }

  if (selectedNode) {
    const nd = selectedNode.data as unknown as DiagramNodeData;
    const cfg = NODE_CONFIG[nd.kind as NodeKind];
    return (
      <div style={{
        width: 272, flexShrink: 0, borderLeft: '1px solid #E2E8F0',
        background: 'white', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{
          padding: '14px 16px',
          borderBottom: '1px solid #F1F5F9',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 10, height: 10, borderRadius: 2,
              background: cfg.color, flexShrink: 0,
            }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: cfg.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {nd.kind.charAt(0) + nd.kind.slice(1).toLowerCase().replace('_', ' ')}
            </span>
          </div>
          <button
            onClick={() => onDeleteNode(selectedNode.id)}
            style={{
              fontSize: 11, color: '#DC2626', background: '#FEF2F2',
              border: '1px solid #FECACA', borderRadius: 6,
              padding: '3px 8px', cursor: 'pointer', fontWeight: 500,
            }}
          >
            Delete
          </button>
        </div>

        <div style={{ padding: '16px' }}>
          {/* Label */}
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Label</span>
            <input
              value={nd.label}
              onChange={(e) => onUpdateNode(selectedNode.id, { label: e.target.value })}
              style={{
                display: 'block', width: '100%', marginTop: 4,
                padding: '7px 10px', fontSize: 13,
                border: '1px solid #E2E8F0', borderRadius: 7,
                outline: 'none', boxSizing: 'border-box',
                fontFamily: 'inherit',
              }}
            />
          </label>

          {/* Description */}
          <label style={{ display: 'block', marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</span>
            <textarea
              value={nd.description ?? ''}
              onChange={(e) => onUpdateNode(selectedNode.id, { description: e.target.value })}
              rows={3}
              style={{
                display: 'block', width: '100%', marginTop: 4,
                padding: '7px 10px', fontSize: 12,
                border: '1px solid #E2E8F0', borderRadius: 7,
                outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                fontFamily: 'inherit', color: '#374151',
              }}
            />
          </label>

          {/* DQ tags */}
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
              DQ Dimensions
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {(nd.dqTags ?? []).map((tag) => {
                const d = DQ_DIMENSION_CONFIG[tag];
                return (
                  <span key={tag} style={{
                    fontSize: 11, fontWeight: 500,
                    color: d.color, background: d.color + '15',
                    border: `1px solid ${d.color}40`,
                    padding: '2px 7px', borderRadius: 100,
                  }}>
                    {d.icon} {d.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Node type description */}
          <div style={{
            padding: '10px 12px', borderRadius: 8,
            background: '#F8FAFC', border: '1px solid #E2E8F0',
          }}>
            <p style={{ fontSize: 11, color: '#64748B', lineHeight: 1.5, margin: 0 }}>
              {cfg.description}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Edge selected
  const ed = selectedEdge!.data as unknown as DiagramEdgeData | undefined;
  const kind = (selectedEdge!.type ?? 'INFLUENCE') as EdgeKind;
  const cfg = EDGE_CONFIG[kind] ?? EDGE_CONFIG.INFLUENCE;
  return (
    <div style={{
      width: 272, flexShrink: 0, borderLeft: '1px solid #E2E8F0',
      background: 'white', overflowY: 'auto',
    }}>
      <div style={{
        padding: '14px 16px', borderBottom: '1px solid #F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {kind.charAt(0) + kind.slice(1).toLowerCase()} edge
        </span>
        <button
          onClick={() => onDeleteEdge(selectedEdge!.id)}
          style={{
            fontSize: 11, color: '#DC2626', background: '#FEF2F2',
            border: '1px solid #FECACA', borderRadius: 6,
            padding: '3px 8px', cursor: 'pointer', fontWeight: 500,
          }}
        >
          Delete
        </button>
      </div>
      <div style={{ padding: 16 }}>
        <label style={{ display: 'block', marginBottom: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Label</span>
          <input
            value={ed?.label ?? ''}
            onChange={(e) => onUpdateEdge(selectedEdge!.id, { label: e.target.value })}
            placeholder={cfg.label}
            style={{
              display: 'block', width: '100%', marginTop: 4,
              padding: '7px 10px', fontSize: 13,
              border: '1px solid #E2E8F0', borderRadius: 7,
              outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
            }}
          />
        </label>
        <label style={{ display: 'block' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rationale</span>
          <textarea
            value={ed?.rationale ?? ''}
            onChange={(e) => onUpdateEdge(selectedEdge!.id, { rationale: e.target.value })}
            rows={3}
            placeholder="Why does this connection exist?"
            style={{
              display: 'block', width: '100%', marginTop: 4,
              padding: '7px 10px', fontSize: 12,
              border: '1px solid #E2E8F0', borderRadius: 7,
              outline: 'none', resize: 'vertical', boxSizing: 'border-box',
              fontFamily: 'inherit', color: '#374151',
            }}
          />
        </label>
      </div>
    </div>
  );
}
