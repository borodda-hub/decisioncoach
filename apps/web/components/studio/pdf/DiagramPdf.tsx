import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { DiagramSnapshot, DQScores, NodeKind } from '@dc/diagram';

interface Props {
  title: string;
  description?: string;
  snapshot: DiagramSnapshot;
  dqScores: DQScores;
  generatedAt: Date;
  authorName: string;
}

const COLORS = {
  text: '#0F172A',
  muted: '#64748B',
  hairline: '#E2E8F0',
  accent: '#FF6B4A',
  green: '#16A34A',
  amber: '#F59E0B',
  red: '#DC2626',
};

const styles = StyleSheet.create({
  page: { padding: 56, fontSize: 10, color: COLORS.text, fontFamily: 'Helvetica' },

  coverEyebrow: { fontSize: 9, color: COLORS.accent, fontWeight: 700, letterSpacing: 1.4, marginBottom: 8 },
  coverTitle: { fontSize: 28, fontWeight: 700, color: COLORS.text, lineHeight: 1.2, marginBottom: 16 },
  coverDescription: { fontSize: 11, color: COLORS.muted, lineHeight: 1.55, marginBottom: 24 },
  coverMeta: { fontSize: 9, color: COLORS.muted, marginBottom: 2 },

  sectionTitle: {
    fontSize: 11, fontWeight: 700, color: COLORS.text,
    textTransform: 'uppercase', letterSpacing: 1, marginTop: 22, marginBottom: 10,
    paddingBottom: 4, borderBottom: `1pt solid ${COLORS.hairline}`,
  },
  sectionEmpty: { fontSize: 9, color: COLORS.muted, fontStyle: 'italic', marginBottom: 6 },

  scoreRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  scoreLabel: { fontSize: 10, color: COLORS.text, width: 96 },
  scoreBarTrack: { flex: 1, height: 7, backgroundColor: COLORS.hairline, borderRadius: 4 },
  scoreBarFill: { height: 7, borderRadius: 4 },
  scoreValue: { fontSize: 9, color: COLORS.muted, width: 40, textAlign: 'right' },

  nodeCard: {
    paddingTop: 8, paddingBottom: 8,
    borderBottom: `1pt solid ${COLORS.hairline}`,
  },
  nodeLabel: { fontSize: 11, fontWeight: 700, color: COLORS.text, marginBottom: 2 },
  nodeDesc: { fontSize: 9.5, color: '#334155', lineHeight: 1.5, marginBottom: 4 },
  nodeTags: { fontSize: 8, color: COLORS.muted, letterSpacing: 0.4 },

  edgeRow: { flexDirection: 'row', marginBottom: 4 },
  edgeKind: { fontSize: 8, color: COLORS.muted, width: 70, textTransform: 'uppercase', letterSpacing: 0.6 },
  edgeBody: { flex: 1, fontSize: 9, color: '#334155' },

  footer: {
    position: 'absolute', bottom: 28, left: 56, right: 56,
    fontSize: 8, color: COLORS.muted,
    flexDirection: 'row', justifyContent: 'space-between',
    paddingTop: 6, borderTop: `1pt solid ${COLORS.hairline}`,
  },
});

const SECTIONS: Array<{ kind: NodeKind; heading: string; emptyText: string }> = [
  { kind: 'DECISION',    heading: 'The Decision',          emptyText: 'No decision node defined.' },
  { kind: 'VALUE',       heading: 'Values & Tradeoffs',    emptyText: 'No value nodes defined.' },
  { kind: 'UNCERTAINTY', heading: 'Key Uncertainties',     emptyText: 'No uncertainty nodes defined.' },
  { kind: 'STAKEHOLDER', heading: 'Stakeholders',          emptyText: 'No stakeholder nodes defined.' },
  { kind: 'ASSUMPTION',  heading: 'Working Assumptions',   emptyText: 'No assumptions captured.' },
  { kind: 'INFORMATION', heading: 'Information Sources',   emptyText: 'No information sources cited.' },
  { kind: 'OUTCOME',     heading: 'Possible Outcomes',     emptyText: 'No outcome nodes defined.' },
  { kind: 'COMMITMENT',  heading: 'Commitments & Next Steps', emptyText: 'No commitments recorded.' },
];

const DQ_LABELS: Array<[keyof DQScores, string]> = [
  ['frame', 'Frame'],
  ['alternatives', 'Alternatives'],
  ['information', 'Information'],
  ['values', 'Values'],
  ['reasoning', 'Reasoning'],
  ['commitment', 'Commitment'],
];

function scoreColor(v: number): string {
  if (v >= 0.7) return COLORS.green;
  if (v >= 0.4) return COLORS.amber;
  return COLORS.red;
}

export function DiagramPdf({ title, description, snapshot, dqScores, generatedAt, authorName }: Props) {
  const nodesByKind = new Map<NodeKind, typeof snapshot.nodes>();
  for (const n of snapshot.nodes) {
    const list = nodesByKind.get(n.type) ?? [];
    list.push(n);
    nodesByKind.set(n.type, list);
  }

  const dateStr = generatedAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <Document title={`${title} — Decision Quality Audit`} author={authorName} creator="DecisionCoach">
      <Page size="LETTER" style={styles.page}>
        {/* Cover */}
        <Text style={styles.coverEyebrow}>DECISION QUALITY AUDIT</Text>
        <Text style={styles.coverTitle}>{title}</Text>
        {description ? <Text style={styles.coverDescription}>{description}</Text> : null}
        <Text style={styles.coverMeta}>Authored by {authorName}</Text>
        <Text style={styles.coverMeta}>{dateStr}</Text>
        <Text style={styles.coverMeta}>
          {snapshot.nodes.length} nodes · {snapshot.edges.length} relationships · DQ overall {Math.round(dqScores.overall * 100)}%
        </Text>

        {/* DQ Scores */}
        <Text style={styles.sectionTitle}>Decision Quality Scores</Text>
        {DQ_LABELS.map(([k, label]) => {
          const v = dqScores[k] ?? 0;
          return (
            <View key={k} style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>{label}</Text>
              <View style={styles.scoreBarTrack}>
                <View style={[styles.scoreBarFill, { width: `${Math.round(v * 100)}%`, backgroundColor: scoreColor(v) }]} />
              </View>
              <Text style={styles.scoreValue}>{Math.round(v * 100)}%</Text>
            </View>
          );
        })}
        <View style={[styles.scoreRow, { marginTop: 4, paddingTop: 6, borderTop: `1pt solid ${COLORS.hairline}` }]}>
          <Text style={[styles.scoreLabel, { fontWeight: 700 }]}>Overall</Text>
          <View style={styles.scoreBarTrack}>
            <View style={[styles.scoreBarFill, { width: `${Math.round(dqScores.overall * 100)}%`, backgroundColor: scoreColor(dqScores.overall) }]} />
          </View>
          <Text style={[styles.scoreValue, { fontWeight: 700, color: COLORS.text }]}>{Math.round(dqScores.overall * 100)}%</Text>
        </View>

        {/* Sections */}
        {SECTIONS.map(({ kind, heading, emptyText }) => {
          const list = nodesByKind.get(kind) ?? [];
          return (
            <View key={kind} wrap={false}>
              <Text style={styles.sectionTitle}>{heading}</Text>
              {list.length === 0
                ? <Text style={styles.sectionEmpty}>{emptyText}</Text>
                : list.map((n) => (
                    <View key={n.id} style={styles.nodeCard}>
                      <Text style={styles.nodeLabel}>{n.data.label}</Text>
                      {n.data.description
                        ? <Text style={styles.nodeDesc}>{n.data.description}</Text>
                        : null}
                      {n.data.dqTags && n.data.dqTags.length > 0
                        ? <Text style={styles.nodeTags}>DQ: {n.data.dqTags.join(' · ')}</Text>
                        : null}
                    </View>
                  ))}
            </View>
          );
        })}

        {/* Relationships */}
        {snapshot.edges.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Structural Relationships</Text>
            {snapshot.edges.map((e) => {
              const srcLabel = snapshot.nodes.find((n) => n.id === e.source)?.data.label ?? e.source;
              const tgtLabel = snapshot.nodes.find((n) => n.id === e.target)?.data.label ?? e.target;
              return (
                <View key={e.id} style={styles.edgeRow}>
                  <Text style={styles.edgeKind}>{e.type}</Text>
                  <Text style={styles.edgeBody}>
                    {srcLabel} → {tgtLabel}
                    {e.data.label ? `  · ${e.data.label}` : ''}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.footer} fixed>
          <Text>{title}</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} / ${totalPages} · DecisionCoach`} />
        </View>
      </Page>
    </Document>
  );
}
