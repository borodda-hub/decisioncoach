import { InfluenceEdge, InformationEdge, ValueEdge, DependencyEdge } from './StudioEdges';

export const edgeTypes = {
  INFLUENCE: InfluenceEdge,
  INFORMATION: InformationEdge,
  VALUE: ValueEdge,
  DEPENDENCY: DependencyEdge,
} as const;
