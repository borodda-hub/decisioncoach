import type { DiagramSnapshot, CanvasNode, CanvasEdge } from './types';
import type { AIDiagramOutput } from './schema';
import { autoLayout } from './layout';

// Convert AI output (no positions) into a canvas-ready snapshot with auto-layout
export function aiOutputToSnapshot(ai: AIDiagramOutput): DiagramSnapshot {
  const nodes: CanvasNode[] = ai.nodes.map((n) => ({
    id: n.id,
    type: n.type,
    position: { x: 0, y: 0 }, // filled in by autoLayout
    data: {
      kind: n.type,
      label: n.label,
      description: n.description,
      dqTags: n.dqTags,
      confidence: n.confidence,
    },
  }));

  const edges: CanvasEdge[] = ai.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    type: e.type,
    data: {
      kind: e.type,
      label: e.label,
      rationale: e.rationale,
    },
  }));

  return autoLayout({ nodes, edges });
}

// Extract only position data for efficient layout-only autosaves
export function extractLayoutJson(snapshot: DiagramSnapshot): Record<string, { x: number; y: number }> {
  return Object.fromEntries(snapshot.nodes.map((n) => [n.id, n.position]));
}

// Apply saved positions to a snapshot (for loading from DB)
export function applyLayoutJson(
  snapshot: DiagramSnapshot,
  layout: Record<string, { x: number; y: number }>
): DiagramSnapshot {
  return {
    ...snapshot,
    nodes: snapshot.nodes.map((n) => ({
      ...n,
      position: layout[n.id] ?? n.position,
    })),
  };
}
