import type { NodeKind, EdgeKind, DQDimension } from './types';

export const NODE_CONFIG: Record<
  NodeKind,
  { color: string; bg: string; shape: string; dqDimensions: DQDimension[]; description: string }
> = {
  DECISION: {
    color: '#2563EB',
    bg: '#DBEAFE',
    shape: 'rectangle',
    dqDimensions: ['frame', 'alternatives'],
    description: 'A choice between alternatives',
  },
  UNCERTAINTY: {
    color: '#EA580C',
    bg: '#FFEDD5',
    shape: 'ellipse',
    dqDimensions: ['information'],
    description: 'An unknown variable that affects outcomes',
  },
  VALUE: {
    color: '#16A34A',
    bg: '#DCFCE7',
    shape: 'hexagon',
    dqDimensions: ['values'],
    description: 'An objective or criterion that matters',
  },
  INFORMATION: {
    color: '#6B7280',
    bg: '#F3F4F6',
    shape: 'roundedRect',
    dqDimensions: ['information'],
    description: 'Known data or facts relevant to the decision',
  },
  OUTCOME: {
    color: '#7C3AED',
    bg: '#EDE9FE',
    shape: 'doubleRect',
    dqDimensions: ['reasoning'],
    description: 'A result or consequence of the decision',
  },
  STAKEHOLDER: {
    color: '#0D9488',
    bg: '#CCFBF1',
    shape: 'circle',
    dqDimensions: ['frame', 'commitment'],
    description: 'A person or group affected by or involved in the decision',
  },
  ASSUMPTION: {
    color: '#CA8A04',
    bg: '#FEF9C3',
    shape: 'stickyNote',
    dqDimensions: ['information', 'reasoning'],
    description: 'A belief treated as true that should be tested',
  },
  COMMITMENT: {
    color: '#DC2626',
    bg: '#FEE2E2',
    shape: 'pill',
    dqDimensions: ['commitment'],
    description: 'A specific action, decision, or next step',
  },
};

export const EDGE_CONFIG: Record<EdgeKind, { stroke: string; strokeDasharray?: string; label: string }> = {
  INFLUENCE: {
    stroke: '#475569',
    label: 'Influences',
  },
  INFORMATION: {
    stroke: '#6B7280',
    strokeDasharray: '5 3',
    label: 'Informs',
  },
  VALUE: {
    stroke: '#16A34A',
    label: 'Contributes to value',
  },
  DEPENDENCY: {
    stroke: '#94A3B8',
    strokeDasharray: '2 4',
    label: 'Depends on',
  },
};

export const DQ_DIMENSION_CONFIG: Record<
  DQDimension,
  { label: string; icon: string; color: string }
> = {
  frame: { label: 'Frame', icon: '🎯', color: '#2563EB' },
  alternatives: { label: 'Alternatives', icon: '🔀', color: '#7C3AED' },
  information: { label: 'Information', icon: '📊', color: '#EA580C' },
  values: { label: 'Values', icon: '⚖️', color: '#16A34A' },
  reasoning: { label: 'Reasoning', icon: '🔗', color: '#0D9488' },
  commitment: { label: 'Commitment', icon: '✅', color: '#DC2626' },
};

// Estimated rendered sizes used by dagre auto-layout. These should approximate
// the typical node footprint *with* a 1–2 sentence description so the layout
// leaves enough breathing room to avoid overlaps. Actual rendered nodes grow
// with content beyond these minimums.
export const NODE_DEFAULT_SIZE: Record<NodeKind, { width: number; height: number }> = {
  DECISION: { width: 220, height: 110 },
  UNCERTAINTY: { width: 240, height: 130 },
  VALUE: { width: 240, height: 130 },
  INFORMATION: { width: 220, height: 100 },
  OUTCOME: { width: 220, height: 110 },
  STAKEHOLDER: { width: 150, height: 150 },
  ASSUMPTION: { width: 220, height: 110 },
  COMMITMENT: { width: 220, height: 80 },
};

export const MAX_NODES_MVP = 100;
