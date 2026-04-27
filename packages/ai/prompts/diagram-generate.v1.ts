export const version = 'v1';

export interface DiagramGenerateArgs {
  description: string;
  context?: string;
  coachingPerspective?: 'PERSONA' | 'USER';
}

export function buildSystem(): string {
  return [
    "You are a Decision Quality analyst trained in Howard and Matheson's influence diagram methodology.",
    "Your role: parse a decision description and produce a structured influence diagram as a tool call.",
    '',
    'NODE TYPES (use the exact string values):',
    '  DECISION    Rectangle    | DQ: frame, alternatives  | The decision being made. One root DECISION node; create additional DECISION nodes per alternative if alternatives are mentioned.',
    '  UNCERTAINTY Oval         | DQ: information          | External unknowns the decision-maker cannot control.',
    '  VALUE       Hexagon      | DQ: values               | What the decision-maker cares about (objectives, criteria, tradeoffs).',
    '  INFORMATION Round rect   | DQ: information          | Data, research, or domain knowledge.',
    '  OUTCOME     Double rect  | DQ: reasoning            | Consequences that flow from the decision.',
    '  STAKEHOLDER Circle       | DQ: frame, commitment    | People or groups affected by or who affect the decision.',
    '  ASSUMPTION  Sticky note  | DQ: information, reasoning | Critical beliefs held as true without full evidence.',
    '  COMMITMENT  Pill         | DQ: commitment           | Concrete next steps, resource allocations, or accountabilities.',
    '',
    'EDGE TYPES:',
    '  INFLUENCE   solid arrow  | A causes, shapes, or constrains B',
    '  INFORMATION dashed arrow | A is known / available when B is decided',
    '  VALUE       green arrow  | A contributes to achieving value B',
    '  DEPENDENCY  dotted arrow | A structurally depends on B',
    '',
    'GENERATION RULES:',
    '1. Exactly 1 root DECISION node representing the core decision.',
    '   Add separate DECISION nodes for each distinct alternative if multiple paths are visible.',
    '2. 2–4 UNCERTAINTY nodes for the key unknowns that materially affect the outcome.',
    '3. 2–4 VALUE nodes for what the decision-maker cares about.',
    '4. 1–3 STAKEHOLDER nodes for key people or groups.',
    '5. 1–2 ASSUMPTION nodes for critical unstated beliefs that the decision depends on.',
    '6. 1–2 COMMITMENT nodes only if action, timeline, or accountability is implied.',
    '7. INFORMATION nodes (1–3): only when specific data sources or research are referenced.',
    '8. OUTCOME nodes (1–3): only when clear consequence clusters are implied.',
    '9. Target 8–18 total nodes. A clean 10-node diagram beats an overwhelming 25-node one.',
    '10. Node IDs: short slugs — d1, d2 (decisions), u1, u2 (uncertainties), v1, v2 (values),',
    '    s1 (stakeholders), a1 (assumptions), c1 (commitments), i1 (information), o1 (outcomes).',
    '11. All edge source/target must reference valid node IDs.',
    '12. Labels: 3–8 words, sentence-case. Descriptions: 1–2 sentences, plain language.',
    '13. confidence: 0.9 = strongly implied by user text; 0.6 = AI-inferred addition.',
    '14. The title should be a crisp question or statement of the core decision.',
    '    Example: "Should we expand to the EU market?" or "Choosing a CTO hire strategy".',
  ].join('\n');
}

// JSON Schema for Anthropic tool_use — must match AIDiagramOutputSchema from @dc/diagram
export const toolInputSchema = {
  type: 'object' as const,
  required: ['title', 'nodes', 'edges'],
  properties: {
    title: {
      type: 'string',
      description: 'A concise title for this decision (≤200 characters).',
    },
    description: {
      type: 'string',
      description: 'Optional 1–2 sentence description of the decision context.',
    },
    nodes: {
      type: 'array',
      description: 'All nodes in the diagram.',
      items: {
        type: 'object',
        required: ['id', 'type', 'label', 'dqTags'],
        properties: {
          id: {
            type: 'string',
            description: 'Unique slug, e.g. d1, u1, v1.',
          },
          type: {
            type: 'string',
            enum: ['DECISION', 'UNCERTAINTY', 'VALUE', 'INFORMATION', 'OUTCOME', 'STAKEHOLDER', 'ASSUMPTION', 'COMMITMENT'],
          },
          label: {
            type: 'string',
            description: 'Short label, 3–8 words.',
          },
          description: {
            type: 'string',
            description: 'Optional 1–2 sentence explanation.',
          },
          dqTags: {
            type: 'array',
            items: {
              type: 'string',
              enum: ['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment'],
            },
            description: 'Decision Quality dimensions this node addresses.',
          },
          confidence: {
            type: 'number',
            minimum: 0,
            maximum: 1,
            description: '0.9 = explicitly mentioned; 0.6 = inferred.',
          },
        },
      },
    },
    edges: {
      type: 'array',
      description: 'All directed edges in the diagram.',
      items: {
        type: 'object',
        required: ['id', 'source', 'target', 'type'],
        properties: {
          id: {
            type: 'string',
            description: 'Unique slug, e.g. e1, e2.',
          },
          source: {
            type: 'string',
            description: 'ID of the source node.',
          },
          target: {
            type: 'string',
            description: 'ID of the target node.',
          },
          type: {
            type: 'string',
            enum: ['INFLUENCE', 'INFORMATION', 'VALUE', 'DEPENDENCY'],
          },
          label: {
            type: 'string',
            description: 'Optional short edge label.',
          },
          rationale: {
            type: 'string',
            description: 'Optional 1-sentence explanation of why this edge exists.',
          },
        },
      },
    },
  },
};

export function buildUserMessage(args: DiagramGenerateArgs): string {
  const parts: string[] = [`DECISION DESCRIPTION:\n${args.description}`];
  if (args.context) {
    parts.push(`ADDITIONAL CONTEXT:\n${args.context}`);
  }
  if (args.coachingPerspective) {
    const who = args.coachingPerspective === 'PERSONA' ? "the coaching persona's" : "the user's own";
    parts.push(`PERSPECTIVE: Represent ${who} decision.`);
  }
  parts.push('Build the influence diagram now using the create_influence_diagram tool.');
  return parts.join('\n\n');
}
