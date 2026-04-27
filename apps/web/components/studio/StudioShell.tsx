'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from '@xyflow/react';
import { toPng } from 'html-to-image';
import { scoreDiagram } from '@dc/diagram';
import type { DiagramSnapshot, DQScores, DiagramNodeData, DiagramEdgeData } from '@dc/diagram';
import type { CritiqueSuggestion } from '@dc/ai';
import { TopBar } from './TopBar';
import { LeftToolbar } from './LeftToolbar';
import { Canvas } from './Canvas';
import { Inspector } from './Inspector';
import { DQReadinessBar } from './DQReadinessBar';
import { CopilotPanel } from './CopilotPanel';
import { StudioErrorBoundary } from './StudioErrorBoundary';

const emptyScores: DQScores = {
  frame: 0, alternatives: 0, information: 0,
  values: 0, reasoning: 0, commitment: 0, overall: 0,
};

interface InitialDiagram {
  id: string;
  title: string;
  snapshotJson: unknown;
  layoutJson: unknown;
  dqScores: unknown;
  lastEditedBy?: { name: string; at: string } | null;
}

interface Props {
  diagram: InitialDiagram;
}

function snapshotToFlow(snap: DiagramSnapshot): { nodes: Node[]; edges: Edge[] } {
  return {
    nodes: snap.nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: n.data,
    })),
    edges: snap.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: e.type,
      data: e.data,
    })),
  };
}

function flowToSnapshot(nodes: Node[], edges: Edge[]): DiagramSnapshot {
  return {
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type as DiagramSnapshot['nodes'][0]['type'],
      position: n.position,
      data: n.data as unknown as DiagramNodeData,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: e.type as DiagramSnapshot['edges'][0]['type'],
      data: (e.data ?? { kind: 'INFLUENCE' }) as unknown as DiagramEdgeData,
    })),
  };
}

// Inner component — must be inside ReactFlowProvider to use useReactFlow (via Canvas)
function StudioShellInner({ diagram }: Props) {
  const snap = diagram.snapshotJson as DiagramSnapshot | null;
  const { nodes: initNodes, edges: initEdges } = snapshotToFlow(
    snap && snap.nodes ? snap : { nodes: [], edges: [] },
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initEdges);
  const [title, setTitle] = useState(diagram.title);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  // Derive selected node/edge by ID from the live arrays so Inspector always
  // sees the latest data and never holds a stale reference.
  const selectedNode = useMemo<Node | null>(
    () => (selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) ?? null : null),
    [nodes, selectedNodeId],
  );
  const selectedEdge = useMemo<Edge | null>(
    () => (selectedEdgeId ? edges.find((e) => e.id === selectedEdgeId) ?? null : null),
    [edges, selectedEdgeId],
  );
  const [dqScores, setDqScores] = useState<DQScores>(
    (diagram.dqScores as DQScores) ?? emptyScores,
  );
  const [copilotOpen, setCopilotOpen] = useState(false);

  const saveTimerRef = useRef<NodeJS.Timeout>();
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Recompute DQ scores whenever nodes/edges change
  useEffect(() => {
    const snapshot = flowToSnapshot(nodes, edges);
    setDqScores(scoreDiagram(snapshot));
  }, [nodes, edges]);

  // Mark unsaved on any change
  useEffect(() => {
    setSaveStatus('unsaved');
  }, [nodes, edges, title]);

  // Autosave — 3s debounce
  const triggerAutosave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void performSave();
    }, 3000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges, title]);

  useEffect(() => {
    triggerAutosave();
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [triggerAutosave]);

  async function performSave() {
    setSaveStatus('saving');
    const snapshot = flowToSnapshot(nodes, edges);
    try {
      await fetch(`/api/diagrams/${diagram.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, snapshotJson: snapshot }),
      });
      setSaveStatus('saved');
    } catch {
      setSaveStatus('unsaved');
    }
  }

  const onSelectionChange = useCallback(
    ({ nodes: selNodes, edges: selEdges }: { nodes: Node[]; edges: Edge[] }) => {
      setSelectedNodeId(selNodes[0]?.id ?? null);
      setSelectedEdgeId(selEdges[0]?.id ?? null);
    },
    [],
  );

  const onUpdateNode = useCallback((id: string, patch: Partial<DiagramNodeData>) => {
    setNodes((nds) =>
      nds.map((n) => n.id === id ? { ...n, data: { ...n.data, ...patch } } : n),
    );
  }, [setNodes]);

  const onUpdateEdge = useCallback((id: string, patch: Partial<DiagramEdgeData>) => {
    setEdges((eds) =>
      eds.map((e) => e.id === id ? { ...e, data: { ...e.data, ...patch } } : e),
    );
  }, [setEdges]);

  const onDeleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setSelectedNodeId(null);
  }, [setNodes, setEdges]);

  const onDeleteEdge = useCallback((id: string) => {
    setEdges((eds) => eds.filter((e) => e.id !== id));
    setSelectedEdgeId(null);
  }, [setEdges]);

  const onAcceptSuggestion = useCallback((s: CritiqueSuggestion) => {
    if (s.type === 'add_node') {
      // Position relative to the centroid of related nodes; fall back to (0, 0)
      const refIds = edges
        .filter((e) => e.target === s.node.id || e.source === s.node.id)
        .map((e) => (e.source === s.node.id ? e.target : e.source));
      const refNodes = nodes.filter((n) => refIds.includes(n.id));
      let x = 200, y = 200;
      if (refNodes.length > 0) {
        x = refNodes.reduce((acc, n) => acc + n.position.x, 0) / refNodes.length + 220;
        y = refNodes.reduce((acc, n) => acc + n.position.y, 0) / refNodes.length + 80;
      } else if (nodes.length > 0) {
        const maxX = Math.max(...nodes.map((n) => n.position.x));
        x = maxX + 220;
        y = nodes[0].position.y;
      }
      setNodes((nds) => [
        ...nds,
        {
          id: s.node.id,
          type: s.node.type,
          position: { x, y },
          data: {
            kind: s.node.type,
            label: s.node.label,
            description: s.node.description,
            dqTags: s.node.dqTags,
          } as unknown as DiagramNodeData,
        },
      ]);
    } else if (s.type === 'add_edge') {
      // Skip if either endpoint is missing
      const haveSource = nodes.some((n) => n.id === s.edge.source);
      const haveTarget = nodes.some((n) => n.id === s.edge.target);
      if (!haveSource || !haveTarget) return;
      setEdges((eds) => [
        ...eds,
        {
          id: s.edge.id,
          source: s.edge.source,
          target: s.edge.target,
          type: s.edge.type,
          data: { kind: s.edge.type, label: s.edge.label } as unknown as DiagramEdgeData,
        },
      ]);
    } else if (s.type === 'update_node') {
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id !== s.targetNodeId) return n;
          const data = n.data as unknown as DiagramNodeData;
          return {
            ...n,
            data: {
              ...data,
              ...(s.patch.label !== undefined && { label: s.patch.label }),
              ...(s.patch.description !== undefined && { description: s.patch.description }),
              ...(s.patch.dqTags !== undefined && { dqTags: s.patch.dqTags }),
            } as unknown as DiagramNodeData,
          };
        }),
      );
    }
  }, [nodes, edges, setNodes, setEdges]);

  const currentSnapshot: DiagramSnapshot = flowToSnapshot(nodes, edges);

  const onExportPng = useCallback(async () => {
    const el = canvasContainerRef.current?.querySelector('.react-flow__viewport') as HTMLElement | null;
    if (!el) return;
    const dataUrl = await toPng(el, { backgroundColor: '#F8FAFC', pixelRatio: 2 });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${title.replace(/\s+/g, '-').toLowerCase()}.png`;
    a.click();
  }, [title]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: 'calc(100vh - 64px)', marginTop: 64,
      background: '#F8FAFC',
    }}>
      <TopBar
        diagramId={diagram.id}
        title={title}
        saveStatus={saveStatus}
        lastEditedBy={diagram.lastEditedBy ?? null}
        onTitleChange={setTitle}
        onSave={() => void performSave()}
        onExportPng={() => void onExportPng()}
        onToggleCopilot={() => setCopilotOpen((v) => !v)}
        copilotOpen={copilotOpen}
        onVersionRestored={() => {
          window.location.reload();
        }}
      />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        <LeftToolbar />
        <div ref={canvasContainerRef} style={{ flex: 1, position: 'relative', minWidth: 0, minHeight: 0 }}>
          <Canvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onSelectionChange={onSelectionChange}
            setNodes={setNodes}
            setEdges={setEdges}
          />
        </div>
        <Inspector
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onUpdateNode={onUpdateNode}
          onUpdateEdge={onUpdateEdge}
          onDeleteNode={onDeleteNode}
          onDeleteEdge={onDeleteEdge}
        />
        <CopilotPanel
          diagramId={diagram.id}
          snapshot={currentSnapshot}
          open={copilotOpen}
          onClose={() => setCopilotOpen(false)}
          onAcceptSuggestion={onAcceptSuggestion}
        />
      </div>
      <DQReadinessBar scores={dqScores} />
    </div>
  );
}

export function StudioShell(props: Props) {
  return (
    <StudioErrorBoundary>
      <ReactFlowProvider>
        <StudioShellInner {...props} />
      </ReactFlowProvider>
    </StudioErrorBoundary>
  );
}
