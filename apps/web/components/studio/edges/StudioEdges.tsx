'use client';

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useStore,
  Position,
  type EdgeProps,
  type Node,
} from '@xyflow/react';

// ─── Floating-edge geometry ──────────────────────────────────────────────────
// Compute the point on a node's bounding rect where a line from the node's
// center to `target` exits the rect. Used so edges connect to the nearest
// edge of each node rather than always picking the same handle.

interface RectInfo { cx: number; cy: number; halfW: number; halfH: number }

function nodeRect(n: Node): RectInfo {
  const w = n.measured?.width ?? n.width ?? 200;
  const h = n.measured?.height ?? n.height ?? 100;
  return {
    cx: n.position.x + w / 2,
    cy: n.position.y + h / 2,
    halfW: w / 2,
    halfH: h / 2,
  };
}

// Returns where a ray from `from` toward `to` first exits `from`'s rect.
function intersectRectFromCenter(from: RectInfo, to: { cx: number; cy: number }) {
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;
  if (dx === 0 && dy === 0) return { x: from.cx, y: from.cy };
  const tx = dx === 0 ? Infinity : Math.abs(from.halfW / dx);
  const ty = dy === 0 ? Infinity : Math.abs(from.halfH / dy);
  const t = Math.min(tx, ty);
  return { x: from.cx + dx * t, y: from.cy + dy * t };
}

function dominantSide(from: { x: number; y: number }, center: { cx: number; cy: number }): Position {
  const dx = from.x - center.cx;
  const dy = from.y - center.cy;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? Position.Right : Position.Left;
  }
  return dy > 0 ? Position.Bottom : Position.Top;
}

// ─── The shared edge renderer ────────────────────────────────────────────────

function StudioEdge({
  id, source, target, selected, data,
  strokeColor, strokeDasharray, strokeWidth = 2,
}: EdgeProps & { strokeColor: string; strokeDasharray?: string; strokeWidth?: number }) {
  // Subscribe to source/target node positions+sizes from the React Flow store.
  // Re-renders when either moves or resizes.
  const sourceNode = useStore((s) => s.nodeLookup.get(source));
  const targetNode = useStore((s) => s.nodeLookup.get(target));

  if (!sourceNode || !targetNode) return null;

  const sRect = nodeRect(sourceNode as Node);
  const tRect = nodeRect(targetNode as Node);
  const sPoint = intersectRectFromCenter(sRect, { cx: tRect.cx, cy: tRect.cy });
  const tPoint = intersectRectFromCenter(tRect, { cx: sRect.cx, cy: sRect.cy });
  const sPosition = dominantSide(sPoint, sRect);
  const tPosition = dominantSide(tPoint, tRect);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX: sPoint.x, sourceY: sPoint.y, sourcePosition: sPosition,
    targetX: tPoint.x, targetY: tPoint.y, targetPosition: tPosition,
  });

  const label = (data as Record<string, unknown>)?.label as string | undefined;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? strokeColor : strokeColor + 'CC',
          strokeWidth: selected ? strokeWidth + 0.5 : strokeWidth,
          strokeDasharray,
        }}
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              fontSize: 10,
              fontWeight: 500,
              color: strokeColor,
              background: 'white',
              padding: '3px 8px',
              borderRadius: 6,
              border: `1px solid ${strokeColor}40`,
              boxShadow: '0 1px 4px rgba(15,23,42,0.10)',
              maxWidth: 180,
              textAlign: 'center',
              lineHeight: 1.3,
              pointerEvents: 'all',
              zIndex: 1000,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export function InfluenceEdge(props: EdgeProps) {
  return <StudioEdge {...props} strokeColor="#475569" strokeWidth={2} />;
}

export function InformationEdge(props: EdgeProps) {
  return <StudioEdge {...props} strokeColor="#6B7280" strokeDasharray="6 3" strokeWidth={1.5} />;
}

export function ValueEdge(props: EdgeProps) {
  return <StudioEdge {...props} strokeColor="#16A34A" strokeWidth={2.5} />;
}

export function DependencyEdge(props: EdgeProps) {
  return <StudioEdge {...props} strokeColor="#94A3B8" strokeDasharray="3 5" strokeWidth={1.5} />;
}
