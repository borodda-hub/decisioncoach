'use client';

import { Handle, Position, type NodeProps } from '@xyflow/react';
import { User } from 'lucide-react';
import type { DiagramNodeData, NodeKind } from '@dc/diagram';
import { NODE_CONFIG } from '@dc/diagram';

// ─── Shared handle set ────────────────────────────────────────────────────────

function Handles({ color }: { color: string }) {
  const s = { background: color, width: 8, height: 8, border: '2px solid white' };
  // Each side carries both a source and a target handle (stacked) so any side
  // can initiate or receive a connection.
  return (
    <>
      <Handle id="t-s" type="source" position={Position.Top} style={s} />
      <Handle id="t-t" type="target" position={Position.Top} style={s} />
      <Handle id="r-s" type="source" position={Position.Right} style={s} />
      <Handle id="r-t" type="target" position={Position.Right} style={s} />
      <Handle id="b-s" type="source" position={Position.Bottom} style={s} />
      <Handle id="b-t" type="target" position={Position.Bottom} style={s} />
      <Handle id="l-s" type="source" position={Position.Left} style={s} />
      <Handle id="l-t" type="target" position={Position.Left} style={s} />
    </>
  );
}

function KindLabel({ kind, color }: { kind: NodeKind; color: string }) {
  return (
    <div style={{ fontSize: 9, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3, opacity: 0.8 }}>
      {kind.charAt(0) + kind.slice(1).toLowerCase().replace('_', ' ')}
    </div>
  );
}

function NodeText({ label, description }: { label: string; description?: string }) {
  return (
    <>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', wordBreak: 'break-word', lineHeight: 1.3 }}>
        {label || 'Untitled'}
      </div>
      {description && (
        <div style={{ fontSize: 10, color: '#64748B', marginTop: 4, lineHeight: 1.45, wordBreak: 'break-word' }}>
          {description}
        </div>
      )}
    </>
  );
}

function selectedRing(color: string, selected?: boolean) {
  return selected ? `0 0 0 3px ${color}40` : 'none';
}

// ─── DECISION — rectangle ──────────────────────────────────────────────────

export function DecisionNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.DECISION;
  return (
    <div style={{
      padding: '10px 14px', minWidth: 160, maxWidth: 240,
      background: cfg.bg,
      border: `2px solid ${selected ? cfg.color : cfg.color + '80'}`,
      borderRadius: 6,
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <KindLabel kind="DECISION" color={cfg.color} />
      <NodeText label={nd.label} description={nd.description} />
    </div>
  );
}

// ─── UNCERTAINTY — oval ────────────────────────────────────────────────────

export function UncertaintyNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.UNCERTAINTY;
  // Border-radius 50% on a non-square rectangle renders as an ellipse that
  // grows with content. Padding keeps text away from the curved edges.
  return (
    <div style={{
      minWidth: 180, maxWidth: 240, minHeight: 90,
      background: cfg.bg,
      border: `2px solid ${selected ? cfg.color : cfg.color + '80'}`,
      borderRadius: '50%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      textAlign: 'center', padding: '14px 32px',
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <KindLabel kind="UNCERTAINTY" color={cfg.color} />
      <NodeText label={nd.label} description={nd.description} />
    </div>
  );
}

// ─── VALUE — hexagon (SVG background) ─────────────────────────────────────

export function ValueNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.VALUE;
  const borderColor = selected ? cfg.color : cfg.color + '80';
  // Hexagon via clip-path. Outer div is the "border" (filled with border color),
  // inner div is the fill — content sits inside the inner. Both grow with content.
  const hex = 'polygon(14% 0, 86% 0, 100% 50%, 86% 100%, 14% 100%, 0 50%)';
  return (
    <div style={{
      position: 'relative',
      background: borderColor,
      clipPath: hex,
      padding: 2,
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <div style={{
        background: cfg.bg,
        clipPath: hex,
        minWidth: 200, maxWidth: 260, minHeight: 100,
        padding: '14px 36px',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center',
      }}>
        <KindLabel kind="VALUE" color={cfg.color} />
        <NodeText label={nd.label} description={nd.description} />
      </div>
    </div>
  );
}

// ─── INFORMATION — rounded rectangle ──────────────────────────────────────

export function InformationNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.INFORMATION;
  return (
    <div style={{
      padding: '10px 14px', minWidth: 160, maxWidth: 240,
      background: cfg.bg,
      border: `2px solid ${selected ? cfg.color : cfg.color + '80'}`,
      borderRadius: 14,
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <KindLabel kind="INFORMATION" color={cfg.color} />
      <NodeText label={nd.label} description={nd.description} />
    </div>
  );
}

// ─── OUTCOME — double border rectangle ────────────────────────────────────

export function OutcomeNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.OUTCOME;
  const borderColor = selected ? cfg.color : cfg.color + '80';
  return (
    <div style={{
      padding: '10px 14px', minWidth: 160, maxWidth: 240,
      background: cfg.bg,
      border: `2px solid ${borderColor}`,
      outline: `2px solid ${borderColor}`,
      outlineOffset: 3,
      borderRadius: 4,
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <KindLabel kind="OUTCOME" color={cfg.color} />
      <NodeText label={nd.label} description={nd.description} />
    </div>
  );
}

// ─── STAKEHOLDER — circle with person icon ────────────────────────────────

export function StakeholderNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.STAKEHOLDER;
  // aspect-ratio: 1 keeps it circular while the box grows with content.
  return (
    <div style={{
      minWidth: 130, minHeight: 130, maxWidth: 200,
      aspectRatio: '1 / 1',
      background: cfg.bg,
      border: `2px solid ${selected ? cfg.color : cfg.color + '80'}`,
      borderRadius: '50%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      textAlign: 'center', padding: '14px 18px',
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <User size={18} color={cfg.color} strokeWidth={2.5} />
      <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', marginTop: 4, lineHeight: 1.25, wordBreak: 'break-word' }}>
        {nd.label || 'Stakeholder'}
      </div>
      {nd.description && (
        <div style={{ fontSize: 9, color: '#64748B', marginTop: 3, lineHeight: 1.35, wordBreak: 'break-word' }}>
          {nd.description}
        </div>
      )}
    </div>
  );
}

// ─── ASSUMPTION — sticky note ─────────────────────────────────────────────

export function AssumptionNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.ASSUMPTION;
  return (
    <div style={{
      padding: '10px 14px', minWidth: 160, maxWidth: 240,
      background: cfg.bg,
      border: `2px solid ${selected ? cfg.color : cfg.color + '80'}`,
      borderRadius: '4px 18px 4px 4px',
      boxShadow: selected ? `0 0 0 3px ${cfg.color}40` : '2px 3px 8px rgba(0,0,0,0.10)',
    }}>
      <Handles color={cfg.color} />
      <KindLabel kind="ASSUMPTION" color={cfg.color} />
      <NodeText label={nd.label} description={nd.description} />
    </div>
  );
}

// ─── COMMITMENT — pill ────────────────────────────────────────────────────

export function CommitmentNode({ data, selected }: NodeProps) {
  const nd = data as unknown as DiagramNodeData;
  const cfg = NODE_CONFIG.COMMITMENT;
  return (
    <div style={{
      padding: '10px 22px', minWidth: 160, maxWidth: 240,
      background: cfg.bg,
      border: `2px solid ${selected ? cfg.color : cfg.color + '80'}`,
      borderRadius: 100,
      textAlign: 'center',
      boxShadow: selectedRing(cfg.color, selected),
    }}>
      <Handles color={cfg.color} />
      <KindLabel kind="COMMITMENT" color={cfg.color} />
      <NodeText label={nd.label} description={nd.description} />
    </div>
  );
}
