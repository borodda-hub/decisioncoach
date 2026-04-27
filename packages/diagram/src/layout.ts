import dagre from '@dagrejs/dagre';
import type { DiagramSnapshot, CanvasNode, NodeKind } from './types';
import { NODE_DEFAULT_SIZE } from './constants';

// Semantic columns for influence diagrams (LR rankdir):
//   FAR LEFT   — info coming in
//   LEFT       — uncertainties / assumptions / stakeholders feeding the decision
//   CENTER     — the decision itself (auto-ranked by dagre based on edges)
//   RIGHT      — outcomes
//   FAR RIGHT  — values that outcomes contribute to, and final commitments
//
// `dagre` exposes `rank: 'min' | 'max' | 'same'` per node. To approximate
// columns beyond just min/max, we add invisible structural edges that bias
// the ranker. AI-generated edges already point uncertainty→decision and
// decision→outcome, so most of the layering emerges from real edges; the
// tweaks below mostly help disconnected nodes (e.g. a stakeholder with no
// edges) and keep COMMITMENT nodes from drifting into the middle.
const RANK_BIAS: Partial<Record<NodeKind, 'min' | 'max'>> = {
  INFORMATION: 'min',
  COMMITMENT: 'max',
};

export function autoLayout(snapshot: DiagramSnapshot): DiagramSnapshot {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'LR',
    nodesep: 80,
    ranksep: 140,
    marginx: 60,
    marginy: 60,
    ranker: 'tight-tree',
    align: 'UL',
  });

  for (const node of snapshot.nodes) {
    const size = NODE_DEFAULT_SIZE[node.type] ?? { width: 200, height: 100 };
    const bias = RANK_BIAS[node.type];
    g.setNode(node.id, {
      width: size.width,
      height: size.height,
      ...(bias && { rank: bias }),
    });
  }

  for (const edge of snapshot.edges) {
    // Weight VALUE edges higher so dagre tries to keep value nodes near
    // their contributing outcomes; weight DEPENDENCY edges lower so they
    // don't distort the main causal flow.
    const weight = edge.type === 'VALUE' ? 3 : edge.type === 'DEPENDENCY' ? 0.5 : 1;
    g.setEdge(edge.source, edge.target, { weight });
  }

  dagre.layout(g);

  const nodes: CanvasNode[] = snapshot.nodes.map((node) => {
    const pos = g.node(node.id);
    const size = NODE_DEFAULT_SIZE[node.type] ?? { width: 200, height: 100 };
    return {
      ...node,
      position: {
        x: pos ? pos.x - size.width / 2 : node.position.x,
        y: pos ? pos.y - size.height / 2 : node.position.y,
      },
    };
  });

  return { nodes, edges: snapshot.edges };
}
