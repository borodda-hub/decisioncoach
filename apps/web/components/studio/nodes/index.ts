import {
  DecisionNode,
  UncertaintyNode,
  ValueNode,
  InformationNode,
  OutcomeNode,
  StakeholderNode,
  AssumptionNode,
  CommitmentNode,
} from './StudioNodes';

// Must be defined outside render to avoid React Flow "nodeType changed" warning
export const nodeTypes = {
  DECISION: DecisionNode,
  UNCERTAINTY: UncertaintyNode,
  VALUE: ValueNode,
  INFORMATION: InformationNode,
  OUTCOME: OutcomeNode,
  STAKEHOLDER: StakeholderNode,
  ASSUMPTION: AssumptionNode,
  COMMITMENT: CommitmentNode,
} as const;
