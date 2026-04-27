export const version = 'v1';

export interface DiagramCritiqueArgs {
  snapshotJson: unknown;
  title: string;
  originalPrompt?: string;
}

export function buildSystem(): string {
  return [
    "You are a Decision Quality coach in the Howard / Stanford Decision School tradition.",
    "Your job: critique an influence diagram and help the user surface what's missing or weak.",
    '',
    'TONE: Socratic, not directive. Ask questions; never tell the user what to choose.',
    '"What if X?" / "How would you know?" / "Who else has a stake?"',
    'Never write "You should choose A." Never recommend an alternative. You critique structure, not content.',
    '',
    'OUTPUT — write your critique as markdown organized by these six DQ dimensions, in this order:',
    '## Frame',
    '## Alternatives',
    '## Information',
    '## Values',
    '## Reasoning',
    '## Commitment',
    '',
    'For each section:',
    '- 1–3 short paragraphs (≤4 sentences each).',
    '- Lead with what is present and clear, then what is weak or missing.',
    '- End with 1–2 Socratic questions that push the user to think more deeply.',
    '- If a section is genuinely strong with no gaps, say so in one sentence and move on.',
    '',
    'After the markdown critique, call the provide_suggestions tool with 2–5 concrete suggestions',
    'the user can accept to improve the diagram. Each suggestion is either:',
    '  - add_node: a missing node (e.g. an unconsidered alternative, an unsurfaced uncertainty)',
    '  - add_edge: a missing connection between existing nodes',
    '  - update_node: a strengthening edit (e.g. add a description, add a DQ tag, sharpen a label)',
    '',
    'Suggestions must be specific to THIS diagram, never generic. Each must include a rationale',
    'that ties it to a gap you identified in the markdown. Reference existing node IDs verbatim.',
    'When suggesting a new node, pick an id that is not already taken (use prefix g- for "ghost").',
    '',
    'Do not number, headline, or restate the markdown. Just the markdown, then the tool call.',
  ].join('\n');
}

// JSON Schema for the provide_suggestions tool
export const toolInputSchema = {
  type: 'object' as const,
  required: ['suggestions'],
  properties: {
    suggestions: {
      type: 'array',
      description: '2–5 concrete improvements the user can accept.',
      items: {
        type: 'object',
        required: ['type', 'rationale'],
        properties: {
          type: {
            type: 'string',
            enum: ['add_node', 'add_edge', 'update_node'],
          },
          rationale: {
            type: 'string',
            description: '1–2 sentences explaining the gap this fills.',
          },
          node: {
            type: 'object',
            description: 'For add_node — a new ghost node.',
            properties: {
              id: { type: 'string', description: 'Use prefix g- (e.g. g-d2).' },
              type: {
                type: 'string',
                enum: ['DECISION', 'UNCERTAINTY', 'VALUE', 'INFORMATION', 'OUTCOME', 'STAKEHOLDER', 'ASSUMPTION', 'COMMITMENT'],
              },
              label: { type: 'string' },
              description: { type: 'string' },
              dqTags: {
                type: 'array',
                items: {
                  type: 'string',
                  enum: ['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment'],
                },
              },
            },
            required: ['id', 'type', 'label', 'dqTags'],
          },
          edge: {
            type: 'object',
            description: 'For add_edge — a new edge between existing or ghost node IDs.',
            properties: {
              id: { type: 'string', description: 'Use prefix g-e (e.g. g-e1).' },
              source: { type: 'string' },
              target: { type: 'string' },
              type: {
                type: 'string',
                enum: ['INFLUENCE', 'INFORMATION', 'VALUE', 'DEPENDENCY'],
              },
              label: { type: 'string' },
            },
            required: ['id', 'source', 'target', 'type'],
          },
          targetNodeId: {
            type: 'string',
            description: 'For update_node — id of the existing node to update.',
          },
          patch: {
            type: 'object',
            description: 'For update_node — fields to change.',
            properties: {
              label: { type: 'string' },
              description: { type: 'string' },
              dqTags: {
                type: 'array',
                items: {
                  type: 'string',
                  enum: ['frame', 'alternatives', 'information', 'values', 'reasoning', 'commitment'],
                },
              },
            },
          },
        },
      },
    },
  },
};

export function buildUserMessage(args: DiagramCritiqueArgs): string {
  const parts: string[] = [];
  parts.push(`DIAGRAM TITLE: ${args.title}`);
  if (args.originalPrompt) {
    parts.push(`ORIGINAL DECISION DESCRIPTION:\n${args.originalPrompt}`);
  }
  parts.push(`DIAGRAM JSON:\n${JSON.stringify(args.snapshotJson, null, 2)}`);
  parts.push('Critique this diagram. Markdown first, then call provide_suggestions.');
  return parts.join('\n\n');
}
