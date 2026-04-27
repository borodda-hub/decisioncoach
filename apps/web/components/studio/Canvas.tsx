'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useReactFlow,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { NodeKind } from '@dc/diagram';
import { NODE_CONFIG } from '@dc/diagram';
import { nodeTypes } from './nodes';
import { edgeTypes } from './edges';

interface Props {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onSelectionChange: (params: { nodes: Node[]; edges: Edge[] }) => void;
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
}

const defaultEdgeOptions = {
  type: 'INFLUENCE',
  data: { kind: 'INFLUENCE', label: '', rationale: '' },
};

export function Canvas({
  nodes, edges,
  onNodesChange, onEdgesChange,
  onSelectionChange,
  setNodes, setEdges,
}: Props) {
  const { screenToFlowPosition } = useReactFlow();
  const canvasRef = useRef<HTMLDivElement>(null);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          { ...params, id: crypto.randomUUID(), type: 'INFLUENCE', data: { kind: 'INFLUENCE', label: '', rationale: '' } },
          eds,
        ),
      );
    },
    [setEdges],
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData('nodeKind') as NodeKind;
      if (!kind || !NODE_CONFIG[kind]) return;

      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const newNode: Node = {
        id: crypto.randomUUID(),
        type: kind,
        position,
        data: {
          kind,
          label: kind.charAt(0) + kind.slice(1).toLowerCase().replace('_', ' '),
          description: '',
          dqTags: NODE_CONFIG[kind].dqDimensions,
          confidence: undefined,
        },
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes],
  );

  // Cmd/Ctrl+D — duplicate currently-selected nodes 28px down-right of originals.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) return;

      const cmd = e.metaKey || e.ctrlKey;
      if (cmd && e.key.toLowerCase() === 'd') {
        const selected = nodes.filter((n) => n.selected);
        if (selected.length === 0) return;
        e.preventDefault();
        const dups: Node[] = selected.map((n) => ({
          ...n,
          id: crypto.randomUUID(),
          position: { x: n.position.x + 28, y: n.position.y + 28 },
          selected: false,
          data: { ...n.data },
        }));
        setNodes((nds) => [...nds.map((n) => ({ ...n, selected: false })), ...dups]);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nodes, setNodes]);

  return (
    <div ref={canvasRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        onDragOver={onDragOver}
        onDrop={onDrop}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.15}
        maxZoom={2}
        snapToGrid
        snapGrid={[16, 16]}
        deleteKeyCode={['Backspace', 'Delete']}
        multiSelectionKeyCode="Shift"
        nodesFocusable={false}
        edgesFocusable={false}
        disableKeyboardA11y
        style={{ background: '#F8FAFC' }}
        proOptions={{ hideAttribution: false }}
      >
        <Background color="#CBD5E1" gap={24} size={1} />
        <Controls style={{ bottom: 16, left: 16 }} />
        <MiniMap
          nodeColor={(n) => {
            const kind = n.type as NodeKind;
            return NODE_CONFIG[kind]?.color ?? '#94A3B8';
          }}
          style={{ bottom: 16, right: 16 }}
          zoomable
          pannable
        />
      </ReactFlow>
    </div>
  );
}
