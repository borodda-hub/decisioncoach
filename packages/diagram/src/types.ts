export type NodeKind =
  | 'DECISION'
  | 'UNCERTAINTY'
  | 'VALUE'
  | 'INFORMATION'
  | 'OUTCOME'
  | 'STAKEHOLDER'
  | 'ASSUMPTION'
  | 'COMMITMENT';

export type EdgeKind = 'INFLUENCE' | 'INFORMATION' | 'VALUE' | 'DEPENDENCY';

export type DQDimension =
  | 'frame'
  | 'alternatives'
  | 'information'
  | 'values'
  | 'reasoning'
  | 'commitment';

export interface DiagramNodeData {
  kind: NodeKind;
  label: string;
  description?: string;
  dqTags: DQDimension[];
  confidence?: number;
  data?: Record<string, unknown>;
  // runtime-only: ghost nodes are AI suggestions not yet committed
  ghost?: boolean;
  // index signature required by React Flow's Node<T>
  [key: string]: unknown;
}

export interface DiagramEdgeData {
  kind: EdgeKind;
  label?: string;
  rationale?: string;
  [key: string]: unknown;
}

export interface DQScores {
  frame: number;
  alternatives: number;
  information: number;
  values: number;
  reasoning: number;
  commitment: number;
  overall: number;
}

// Canonical diagram shape — shared between canvas, API, and AI prompts
export interface CanvasNode {
  id: string;
  type: NodeKind;
  position: { x: number; y: number };
  data: DiagramNodeData;
}

export interface CanvasEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeKind;
  data: DiagramEdgeData;
}

export interface DiagramSnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

export type CoachingPerspective = 'PERSONA' | 'USER';
