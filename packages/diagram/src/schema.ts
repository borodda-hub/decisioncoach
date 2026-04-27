import { z } from 'zod';

const nodeKinds = [
  'DECISION',
  'UNCERTAINTY',
  'VALUE',
  'INFORMATION',
  'OUTCOME',
  'STAKEHOLDER',
  'ASSUMPTION',
  'COMMITMENT',
] as const;

const edgeKinds = ['INFLUENCE', 'INFORMATION', 'VALUE', 'DEPENDENCY'] as const;

const dqDimensions = [
  'frame',
  'alternatives',
  'information',
  'values',
  'reasoning',
  'commitment',
] as const;

export const CanvasNodeSchema = z.object({
  id: z.string(),
  type: z.enum(nodeKinds),
  position: z.object({ x: z.number(), y: z.number() }),
  data: z.object({
    kind: z.enum(nodeKinds),
    label: z.string().min(1).max(200),
    description: z.string().max(1000).optional(),
    dqTags: z.array(z.enum(dqDimensions)),
    confidence: z.number().min(0).max(1).optional(),
    data: z.record(z.unknown()).optional(),
    ghost: z.boolean().optional(),
  }),
});

export const CanvasEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  type: z.enum(edgeKinds),
  data: z.object({
    kind: z.enum(edgeKinds),
    label: z.string().max(200).optional(),
    rationale: z.string().max(1000).optional(),
  }),
});

export const DiagramSnapshotSchema = z.object({
  nodes: z.array(CanvasNodeSchema),
  edges: z.array(CanvasEdgeSchema),
});

// Schema for AI-generated diagram output (positions are optional — layout fills them in)
export const AIDiagramOutputSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  nodes: z.array(
    z.object({
      id: z.string(),
      type: z.enum(nodeKinds),
      label: z.string().min(1).max(200),
      description: z.string().max(1000).optional(),
      dqTags: z.array(z.enum(dqDimensions)),
      confidence: z.number().min(0).max(1).optional(),
    })
  ),
  edges: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      target: z.string(),
      type: z.enum(edgeKinds),
      label: z.string().max(200).optional(),
      rationale: z.string().max(500).optional(),
    })
  ),
});

export const DQScoresSchema = z.object({
  frame: z.number().min(0).max(1),
  alternatives: z.number().min(0).max(1),
  information: z.number().min(0).max(1),
  values: z.number().min(0).max(1),
  reasoning: z.number().min(0).max(1),
  commitment: z.number().min(0).max(1),
  overall: z.number().min(0).max(1),
});

export type AIDiagramOutput = z.infer<typeof AIDiagramOutputSchema>;
export type CanvasNodeInput = z.infer<typeof CanvasNodeSchema>;
export type CanvasEdgeInput = z.infer<typeof CanvasEdgeSchema>;
