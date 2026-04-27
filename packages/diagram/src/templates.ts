// Hardcoded starter templates. Stored in AI-output shape (no positions);
// the API route runs auto-layout before persisting.

import type { NodeKind, EdgeKind, DQDimension } from './types';

export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  diagram: {
    title: string;
    description: string;
    nodes: Array<{
      id: string;
      type: NodeKind;
      label: string;
      description?: string;
      dqTags: DQDimension[];
    }>;
    edges: Array<{
      id: string;
      source: string;
      target: string;
      type: EdgeKind;
      label?: string;
    }>;
  };
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: 'career-decision',
    name: 'Career Move',
    description: 'Should I take this job offer?',
    icon: '💼',
    diagram: {
      title: 'Should I take this job offer?',
      description: 'Evaluating a major career move using the DQ framework.',
      nodes: [
        { id: 'd1', type: 'DECISION', label: 'Take the new offer?', description: 'The core choice — accept, decline, or negotiate.', dqTags: ['frame', 'alternatives'] },
        { id: 'd2', type: 'DECISION', label: 'Stay in current role', description: 'Continue building tenure and equity.', dqTags: ['alternatives'] },
        { id: 'd3', type: 'DECISION', label: 'Negotiate counter-offer', description: 'Use the offer as leverage with current employer.', dqTags: ['alternatives'] },
        { id: 'v1', type: 'VALUE', label: 'Compensation', description: 'Total cash + equity + benefits.', dqTags: ['values'] },
        { id: 'v2', type: 'VALUE', label: 'Career trajectory', description: 'Skill growth, title progression, future optionality.', dqTags: ['values'] },
        { id: 'v3', type: 'VALUE', label: 'Work–life fit', description: 'Hours, flexibility, commute, family impact.', dqTags: ['values'] },
        { id: 'u1', type: 'UNCERTAINTY', label: 'Will the new company succeed?', description: 'Funding runway, market traction, leadership stability.', dqTags: ['information'] },
        { id: 'u2', type: 'UNCERTAINTY', label: 'How will my current employer react?', description: 'Counter-offer or burned bridges.', dqTags: ['information'] },
        { id: 's1', type: 'STAKEHOLDER', label: 'Family / partner', description: 'Their input on lifestyle and risk tolerance.', dqTags: ['frame', 'commitment'] },
        { id: 'a1', type: 'ASSUMPTION', label: 'New role meets job description', description: 'Day-to-day actually matches what was sold in interviews.', dqTags: ['information', 'reasoning'] },
        { id: 'c1', type: 'COMMITMENT', label: 'Decide by offer deadline', description: 'Don\'t let the decision drift; respond by the date.', dqTags: ['commitment'] },
      ],
      edges: [
        { id: 'e1', source: 'd1', target: 'v1', type: 'VALUE' },
        { id: 'e2', source: 'd1', target: 'v2', type: 'VALUE' },
        { id: 'e3', source: 'd1', target: 'v3', type: 'VALUE' },
        { id: 'e4', source: 'u1', target: 'd1', type: 'INFLUENCE' },
        { id: 'e5', source: 'u2', target: 'd3', type: 'INFLUENCE' },
        { id: 'e6', source: 's1', target: 'd1', type: 'INFLUENCE' },
        { id: 'e7', source: 'a1', target: 'd1', type: 'DEPENDENCY' },
        { id: 'e8', source: 'd1', target: 'c1', type: 'INFLUENCE' },
      ],
    },
  },
  {
    id: 'hiring-decision',
    name: 'Senior Hire',
    description: 'Which finalist do we hire?',
    icon: '👤',
    diagram: {
      title: 'Which finalist should we hire?',
      description: 'Evaluating two strong candidates for a senior role.',
      nodes: [
        { id: 'd1', type: 'DECISION', label: 'Choose hire', description: 'Select between candidates A and B.', dqTags: ['frame', 'alternatives'] },
        { id: 'd2', type: 'DECISION', label: 'Hire candidate A', description: 'Stronger technical depth, weaker leadership.', dqTags: ['alternatives'] },
        { id: 'd3', type: 'DECISION', label: 'Hire candidate B', description: 'Stronger leadership, narrower domain expertise.', dqTags: ['alternatives'] },
        { id: 'd4', type: 'DECISION', label: 'Re-open the search', description: 'Neither candidate fits; restart.', dqTags: ['alternatives'] },
        { id: 'v1', type: 'VALUE', label: 'Team velocity in 6 months', description: 'Will they unblock the team quickly?', dqTags: ['values'] },
        { id: 'v2', type: 'VALUE', label: 'Cultural addition', description: 'Diversity of perspective, collaboration style.', dqTags: ['values'] },
        { id: 'v3', type: 'VALUE', label: 'Long-term retention', description: 'Likelihood they\'ll still be here in 3 years.', dqTags: ['values'] },
        { id: 'u1', type: 'UNCERTAINTY', label: 'Counter-offer risk', description: 'Will current employer try to retain them?', dqTags: ['information'] },
        { id: 'u2', type: 'UNCERTAINTY', label: 'Reference check signal', description: 'What back-channel references reveal.', dqTags: ['information'] },
        { id: 's1', type: 'STAKEHOLDER', label: 'Team they\'ll lead', description: 'Reports who will work directly with this hire.', dqTags: ['frame', 'commitment'] },
        { id: 's2', type: 'STAKEHOLDER', label: 'Cross-functional partners', description: 'Product, design, and other leaders they\'ll partner with.', dqTags: ['frame'] },
        { id: 'a1', type: 'ASSUMPTION', label: 'Role scope is well-defined', description: 'Both candidates understood the same job.', dqTags: ['information', 'reasoning'] },
        { id: 'c1', type: 'COMMITMENT', label: '30-60-90 day plan', description: 'Clear expectations and ramp-up plan upon offer.', dqTags: ['commitment'] },
      ],
      edges: [
        { id: 'e1', source: 'd1', target: 'v1', type: 'VALUE' },
        { id: 'e2', source: 'd1', target: 'v2', type: 'VALUE' },
        { id: 'e3', source: 'd1', target: 'v3', type: 'VALUE' },
        { id: 'e4', source: 'u1', target: 'd1', type: 'INFLUENCE' },
        { id: 'e5', source: 'u2', target: 'd1', type: 'INFLUENCE' },
        { id: 'e6', source: 's1', target: 'd1', type: 'INFLUENCE' },
        { id: 'e7', source: 's2', target: 'd1', type: 'INFLUENCE' },
        { id: 'e8', source: 'a1', target: 'd1', type: 'DEPENDENCY' },
        { id: 'e9', source: 'd1', target: 'c1', type: 'INFLUENCE' },
      ],
    },
  },
  {
    id: 'capital-allocation',
    name: 'Capital Allocation',
    description: 'Where should we deploy the next $5M?',
    icon: '💰',
    diagram: {
      title: 'Where do we deploy the next $5M?',
      description: 'Strategic capital allocation across competing investment areas.',
      nodes: [
        { id: 'd1', type: 'DECISION', label: 'Deploy $5M', description: 'How to allocate the next investment cycle.', dqTags: ['frame', 'alternatives'] },
        { id: 'd2', type: 'DECISION', label: 'Double down on enterprise sales', description: 'Hire 5 AEs and a sales leader.', dqTags: ['alternatives'] },
        { id: 'd3', type: 'DECISION', label: 'Build the AI feature suite', description: 'Engineering investment for the next 6 months.', dqTags: ['alternatives'] },
        { id: 'd4', type: 'DECISION', label: 'Expand internationally (EU)', description: 'Open London office, hire local team.', dqTags: ['alternatives'] },
        { id: 'd5', type: 'DECISION', label: 'Return to shareholders', description: 'Buyback or dividend.', dqTags: ['alternatives'] },
        { id: 'v1', type: 'VALUE', label: 'Revenue growth (24 months)', description: 'Top-line acceleration.', dqTags: ['values'] },
        { id: 'v2', type: 'VALUE', label: 'Strategic optionality', description: 'Doors this opens for future moves.', dqTags: ['values'] },
        { id: 'v3', type: 'VALUE', label: 'Capital efficiency', description: 'Return per dollar invested.', dqTags: ['values'] },
        { id: 'u1', type: 'UNCERTAINTY', label: 'Macro environment', description: 'Recession risk, customer budget freezes.', dqTags: ['information'] },
        { id: 'u2', type: 'UNCERTAINTY', label: 'Competitor moves', description: 'What main competitors do in the next 6–12 months.', dqTags: ['information'] },
        { id: 'u3', type: 'UNCERTAINTY', label: 'Hiring market', description: 'Can we attract top talent at planned price?', dqTags: ['information'] },
        { id: 's1', type: 'STAKEHOLDER', label: 'Board', description: 'Approval and ongoing governance.', dqTags: ['frame', 'commitment'] },
        { id: 'a1', type: 'ASSUMPTION', label: 'Revenue model holds', description: 'ACV and net retention assumptions remain valid.', dqTags: ['information', 'reasoning'] },
        { id: 'c1', type: 'COMMITMENT', label: 'Quarterly review checkpoint', description: 'Re-evaluate against KPIs every quarter.', dqTags: ['commitment'] },
      ],
      edges: [
        { id: 'e1', source: 'd1', target: 'v1', type: 'VALUE' },
        { id: 'e2', source: 'd1', target: 'v2', type: 'VALUE' },
        { id: 'e3', source: 'd1', target: 'v3', type: 'VALUE' },
        { id: 'e4', source: 'u1', target: 'd1', type: 'INFLUENCE' },
        { id: 'e5', source: 'u2', target: 'd1', type: 'INFLUENCE' },
        { id: 'e6', source: 'u3', target: 'd2', type: 'INFLUENCE' },
        { id: 'e7', source: 's1', target: 'd1', type: 'INFLUENCE' },
        { id: 'e8', source: 'a1', target: 'd1', type: 'DEPENDENCY' },
        { id: 'e9', source: 'd1', target: 'c1', type: 'INFLUENCE' },
      ],
    },
  },
];

export function findTemplate(id: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
