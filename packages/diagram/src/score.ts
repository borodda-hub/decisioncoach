import type { DiagramSnapshot, DQScores } from './types';

function hasCycle(snapshot: DiagramSnapshot): boolean {
  const adj = new Map<string, string[]>();
  for (const node of snapshot.nodes) adj.set(node.id, []);
  for (const edge of snapshot.edges) {
    if (edge.type === 'INFLUENCE' || edge.type === 'DEPENDENCY') {
      adj.get(edge.source)?.push(edge.target);
    }
  }
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(id: string): boolean {
    visited.add(id);
    inStack.add(id);
    for (const neighbor of adj.get(id) ?? []) {
      if (!visited.has(neighbor) && dfs(neighbor)) return true;
      if (inStack.has(neighbor)) return true;
    }
    inStack.delete(id);
    return false;
  }

  for (const node of snapshot.nodes) {
    if (!visited.has(node.id) && dfs(node.id)) return true;
  }
  return false;
}

export function scoreDiagram(snapshot: DiagramSnapshot): DQScores {
  const { nodes, edges } = snapshot;

  const byKind = (kind: string) => nodes.filter((n) => n.type === kind);
  const connectedTo = (nodeId: string) =>
    edges.filter((e) => e.source === nodeId || e.target === nodeId);

  // ─── Frame ────────────────────────────────────────────────────────────
  const decisions = byKind('DECISION');
  const hasOneDecision = decisions.length === 1;
  const decisionHasDescription = (decisions[0]?.data.description?.trim().length ?? 0) > 0;
  const decisionHasStakeholder = decisions[0]
    ? edges.some((e) => {
        const otherNode =
          e.source === decisions[0].id
            ? nodes.find((n) => n.id === e.target)
            : nodes.find((n) => n.id === e.source);
        return otherNode?.type === 'STAKEHOLDER';
      })
    : false;
  const frame =
    !hasOneDecision
      ? 0
      : (decisionHasDescription ? 0.4 : 0) +
        (decisionHasStakeholder ? 0.4 : 0) +
        0.2; // base credit for having a decision

  // ─── Alternatives ─────────────────────────────────────────────────────
  // Count DECISION nodes beyond the first as alternatives, OR
  // count COMMITMENT nodes labeled as alternatives (common pattern)
  const alternativeCount = Math.max(0, decisions.length - 1);
  const alternatives =
    alternativeCount >= 3 ? 1.0 : alternativeCount === 2 ? 0.6 : alternativeCount === 1 ? 0.2 : 0;

  // ─── Information ──────────────────────────────────────────────────────
  const uncertainties = byKind('UNCERTAINTY');
  const infoNodes = byKind('INFORMATION');
  const assumptions = byKind('ASSUMPTION');
  const infoTotal = uncertainties.length + infoNodes.length + assumptions.length;
  const information = infoTotal >= 4 ? 1.0 : infoTotal === 3 ? 0.8 : infoTotal === 2 ? 0.5 : infoTotal === 1 ? 0.2 : 0;

  // ─── Values ───────────────────────────────────────────────────────────
  const valueNodes = byKind('VALUE');
  const connectedValueNodes = valueNodes.filter((v) => connectedTo(v.id).length > 0);
  const values =
    connectedValueNodes.length >= 3
      ? 1.0
      : connectedValueNodes.length === 2
      ? 0.7
      : connectedValueNodes.length === 1
      ? 0.3
      : 0;

  // ─── Reasoning ────────────────────────────────────────────────────────
  const noCycles = !hasCycle(snapshot);
  const edgesHaveDirection = edges.every((e) => e.source !== e.target);
  const orphanNodes = nodes.filter((n) => connectedTo(n.id).length === 0 && nodes.length > 1);
  const orphanPenalty = orphanNodes.length / Math.max(nodes.length, 1);
  const reasoning = (noCycles && edgesHaveDirection ? 0.7 : 0) + (1 - orphanPenalty) * 0.3;

  // ─── Commitment ───────────────────────────────────────────────────────
  const commitments = byKind('COMMITMENT');
  const connectedCommitments = commitments.filter((c) => connectedTo(c.id).length > 0);
  const commitment =
    connectedCommitments.length >= 2
      ? 1.0
      : connectedCommitments.length === 1
      ? 0.5
      : commitments.length > 0
      ? 0.2
      : 0;

  const dimensions = [frame, alternatives, information, values, reasoning, commitment];
  const overall = dimensions.reduce((a, b) => a + b, 0) / dimensions.length;

  return {
    frame: Math.min(1, Math.max(0, frame)),
    alternatives: Math.min(1, Math.max(0, alternatives)),
    information: Math.min(1, Math.max(0, information)),
    values: Math.min(1, Math.max(0, values)),
    reasoning: Math.min(1, Math.max(0, Math.round(reasoning * 100) / 100)),
    commitment: Math.min(1, Math.max(0, commitment)),
    overall: Math.min(1, Math.max(0, Math.round(overall * 100) / 100)),
  };
}
