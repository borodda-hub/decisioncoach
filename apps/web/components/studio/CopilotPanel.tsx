'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, X, RefreshCw, Loader2, Plus, ArrowRight, Edit3 } from 'lucide-react';
import type { CritiqueSuggestion } from '@dc/ai';
import type { DiagramSnapshot, NodeKind, EdgeKind, DQDimension } from '@dc/diagram';

interface Props {
  diagramId: string;
  snapshot: DiagramSnapshot;
  open: boolean;
  onClose: () => void;
  onAcceptSuggestion: (s: CritiqueSuggestion) => void;
}

type SuggestionState = CritiqueSuggestion & {
  _key: string;
  accepted: boolean;
};

export function CopilotPanel({ diagramId, snapshot, open, onClose, onAcceptSuggestion }: Props) {
  const [loading, setLoading] = useState(false);
  const [markdown, setMarkdown] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestionState[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const runCritique = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    setMarkdown('');
    setSuggestions([]);
    setHasRun(true);

    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const resp = await fetch(`/api/diagrams/${diagramId}/critique`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshotJson: snapshot }),
        signal: ac.signal,
      });

      if (!resp.ok || !resp.body) {
        throw new Error(`Server error: ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const line = evt.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;
          let parsed: { type: string; [k: string]: unknown };
          try {
            parsed = JSON.parse(line.slice(6));
          } catch {
            continue;
          }
          if (parsed.type === 'text') {
            setMarkdown((m) => m + (parsed.delta as string));
          } else if (parsed.type === 'suggestions') {
            const list = parsed.suggestions as CritiqueSuggestion[];
            setSuggestions(list.map((s, i) => ({ ...s, _key: `s${i}`, accepted: false })));
          } else if (parsed.type === 'error') {
            setError(parsed.message as string);
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Critique failed');
    } finally {
      setLoading(false);
    }
  }, [diagramId, snapshot, loading]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [markdown]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!open) return null;

  function handleAccept(s: SuggestionState) {
    onAcceptSuggestion(s);
    setSuggestions((arr) => arr.map((x) => (x._key === s._key ? { ...x, accepted: true } : x)));
  }

  return (
    <aside style={{
      position: 'absolute', top: 0, right: 0, bottom: 0,
      width: 420, background: 'white',
      borderLeft: '1px solid #E2E8F0',
      boxShadow: '-4px 0 16px rgba(15,23,42,0.06)',
      display: 'flex', flexDirection: 'column', zIndex: 20,
    }}>
      <header style={{
        padding: '14px 16px', borderBottom: '1px solid #E2E8F0',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Sparkles size={15} color="white" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>DQ Coach</div>
          <div style={{ fontSize: 11, color: '#94A3B8' }}>Socratic critique · Sonnet 4.6</div>
        </div>
        {hasRun && !loading && (
          <button
            onClick={runCritique}
            title="Re-run critique"
            style={{
              background: 'none', border: 'none', padding: 6,
              cursor: 'pointer', color: '#64748B', borderRadius: 6,
            }}
          >
            <RefreshCw size={15} />
          </button>
        )}
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none', padding: 6,
            cursor: 'pointer', color: '#64748B', borderRadius: 6,
          }}
        >
          <X size={16} />
        </button>
      </header>

      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '0 16px' }}>
        {!hasRun && !loading && (
          <EmptyState onStart={runCritique} nodeCount={snapshot.nodes.length} />
        )}

        {hasRun && (
          <div style={{ paddingTop: 16, paddingBottom: 16 }}>
            {markdown && (
              <div className="critique-md" style={{
                fontSize: 13, lineHeight: 1.6, color: '#1E293B',
              }}>
                <ReactMarkdown>{markdown}</ReactMarkdown>
              </div>
            )}

            {loading && !markdown && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '12px 0', fontSize: 13, color: '#64748B',
              }}>
                <Loader2 size={14} className="spin" color="#FF6B4A" />
                Reading your diagram…
              </div>
            )}

            {loading && markdown && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Loader2 size={11} className="spin" />
                still thinking…
              </div>
            )}

            {suggestions.length > 0 && (
              <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #E2E8F0' }}>
                <div style={{
                  fontSize: 11, fontWeight: 600, color: '#94A3B8',
                  textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
                }}>
                  Suggestions ({suggestions.length})
                </div>
                {suggestions.map((s) => (
                  <SuggestionCard key={s._key} suggestion={s} onAccept={() => handleAccept(s)} />
                ))}
              </div>
            )}

            {error && (
              <div style={{
                marginTop: 16, padding: 12, background: '#FEF2F2',
                border: '1px solid #FECACA', borderRadius: 6, fontSize: 12, color: '#991B1B',
              }}>
                {error}
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx global>{`
        .critique-md h2 {
          font-size: 13px; font-weight: 700; color: #0F172A;
          margin: 18px 0 6px; text-transform: uppercase; letter-spacing: 0.4px;
        }
        .critique-md h2:first-child { margin-top: 4px; }
        .critique-md p { margin: 0 0 10px; }
        .critique-md strong { color: #0F172A; font-weight: 600; }
        .critique-md ul, .critique-md ol { margin: 0 0 10px; padding-left: 20px; }
        .critique-md li { margin-bottom: 4px; }
        .critique-md em { color: #475569; }
      `}</style>
    </aside>
  );
}

function EmptyState({ onStart, nodeCount }: { onStart: () => void; nodeCount: number }) {
  const ready = nodeCount >= 3;
  return (
    <div style={{ padding: '60px 12px', textAlign: 'center' }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: 'linear-gradient(135deg,#FF6B4A20,#E85D3A20)',
        margin: '0 auto 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Sparkles size={22} color="#FF6B4A" />
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>
        Get a Decision Quality critique
      </div>
      <div style={{ fontSize: 12, color: '#64748B', marginBottom: 20, lineHeight: 1.5 }}>
        Claude reviews your diagram against the six DQ dimensions and surfaces what's missing.
      </div>
      <button
        onClick={onStart}
        disabled={!ready}
        style={{
          padding: '10px 18px',
          background: ready ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)' : '#CBD5E1',
          color: 'white', border: 'none', borderRadius: 8,
          fontSize: 13, fontWeight: 600,
          cursor: ready ? 'pointer' : 'not-allowed',
          display: 'inline-flex', alignItems: 'center', gap: 8,
        }}
      >
        <Sparkles size={14} />
        Run critique
      </button>
      {!ready && (
        <div style={{ marginTop: 12, fontSize: 11, color: '#94A3B8' }}>
          Add at least 3 nodes first.
        </div>
      )}
    </div>
  );
}

function SuggestionCard({
  suggestion, onAccept,
}: { suggestion: SuggestionState; onAccept: () => void }) {
  const meta = describeSuggestion(suggestion);
  return (
    <div style={{
      marginBottom: 10, padding: 12,
      background: suggestion.accepted ? '#F0FDF4' : '#F8FAFC',
      border: `1px solid ${suggestion.accepted ? '#BBF7D0' : '#E2E8F0'}`,
      borderRadius: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
        <div style={{
          width: 22, height: 22, borderRadius: 5, flexShrink: 0,
          background: meta.color, color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {meta.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', lineHeight: 1.3 }}>
            {meta.title}
          </div>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
            {meta.subtitle}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, marginBottom: 10 }}>
        {suggestion.rationale}
      </div>
      <button
        onClick={onAccept}
        disabled={suggestion.accepted}
        style={{
          padding: '5px 12px', fontSize: 11, fontWeight: 600,
          background: suggestion.accepted ? '#10B981' : 'white',
          color: suggestion.accepted ? 'white' : '#0F172A',
          border: `1px solid ${suggestion.accepted ? '#10B981' : '#CBD5E1'}`,
          borderRadius: 6, cursor: suggestion.accepted ? 'default' : 'pointer',
        }}
      >
        {suggestion.accepted ? '✓ Accepted' : 'Accept'}
      </button>
    </div>
  );
}

const NODE_COLORS: Record<NodeKind, string> = {
  DECISION: '#3B82F6', UNCERTAINTY: '#F59E0B', VALUE: '#10B981',
  INFORMATION: '#64748B', OUTCOME: '#8B5CF6', STAKEHOLDER: '#14B8A6',
  ASSUMPTION: '#EAB308', COMMITMENT: '#EF4444',
};

function describeSuggestion(s: CritiqueSuggestion): { title: string; subtitle: string; color: string; icon: React.ReactNode } {
  if (s.type === 'add_node') {
    return {
      title: `Add ${s.node.type.toLowerCase()}: ${s.node.label}`,
      subtitle: `tags: ${s.node.dqTags.join(', ') || 'none'}`,
      color: NODE_COLORS[s.node.type as NodeKind] ?? '#64748B',
      icon: <Plus size={12} />,
    };
  }
  if (s.type === 'add_edge') {
    return {
      title: `Connect ${s.edge.source} → ${s.edge.target}`,
      subtitle: `${(s.edge.type as EdgeKind).toLowerCase()} edge${s.edge.label ? ` · ${s.edge.label}` : ''}`,
      color: '#64748B',
      icon: <ArrowRight size={12} />,
    };
  }
  const tags = (s.patch.dqTags as DQDimension[] | undefined)?.join(', ');
  return {
    title: `Update node: ${s.targetNodeId}`,
    subtitle: [s.patch.label && 'label', s.patch.description && 'description', tags && `tags: ${tags}`]
      .filter(Boolean).join(' · '),
    color: '#0EA5E9',
    icon: <Edit3 size={12} />,
  };
}
