'use client';

import { useRouter } from 'next/navigation';
import { useState, useRef } from 'react';
import { Sparkles, FileText, Loader2, LayoutTemplate } from 'lucide-react';
import { TEMPLATES } from '@dc/diagram';

interface ProgressEvent {
  type: 'progress';
  stage: string;
  message: string;
}
interface DoneEvent {
  type: 'done';
  diagramId: string;
  nodeCount: number;
  edgeCount: number;
}
interface ErrorEvent {
  type: 'error';
  message: string;
}
type StreamEvent = ProgressEvent | DoneEvent | ErrorEvent;

const samplePrompts = [
  'Should we expand to the European market in Q3? We have $2M in runway, two competitors already there, and our CTO thinks we should focus on US enterprise instead.',
  'I have an offer from a Series B startup at $180k + equity, and one from FAANG at $260k cash. I have two kids and value flexibility. The startup is closer to home.',
  'Our team is split on whether to migrate from Postgres to a managed graph database for the social features. Migration would take a quarter and the new DB costs 4x more.',
];

export default function NewDiagramPage() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<'ai' | 'template' | 'blank'>('ai');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (description.trim().length < 10) {
      setError('Please describe your decision in at least a sentence or two.');
      return;
    }
    setError(null);
    setBusy(true);
    setProgress([]);

    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const resp = await fetch('/api/diagrams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: description.trim() }),
        signal: ac.signal,
      });

      if (!resp.ok || !resp.body) {
        const text = await resp.text();
        throw new Error(text || `Server error: ${resp.status}`);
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
          let parsed: StreamEvent;
          try {
            parsed = JSON.parse(line.slice(6)) as StreamEvent;
          } catch {
            continue;
          }
          if (parsed.type === 'progress') {
            setProgress((p) => [...p, parsed.message]);
          } else if (parsed.type === 'done') {
            router.push(`/studio/${parsed.diagramId}`);
            return;
          } else if (parsed.type === 'error') {
            setError(parsed.message);
            setBusy(false);
            return;
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setBusy(false);
    }
  }

  async function handleCreateBlank(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const resp = await fetch('/api/diagrams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() || 'Untitled Decision' }),
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json?.error?.formErrors?.[0] ?? 'Failed to create diagram');
      router.push(`/studio/${json.diagram.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create diagram');
      setBusy(false);
    }
  }

  async function handlePickTemplate(templateId: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const resp = await fetch('/api/diagrams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, title: 'Untitled Decision' }),
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json?.error ?? 'Failed to create from template');
      router.push(`/studio/${json.diagram.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create from template');
      setBusy(false);
    }
  }

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingTop: 80 }}>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 24px 80px' }}>
        <h1 style={{ fontSize: 30, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>
          New Decision Map
        </h1>
        <p style={{ fontSize: 15, color: '#64748B', marginBottom: 32 }}>
          Describe a decision in plain language and we'll structure it into an influence diagram.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24, padding: 4, background: '#E2E8F0', borderRadius: 10, width: 'fit-content' }}>
          <ModeButton active={mode === 'ai'} onClick={() => setMode('ai')} icon={<Sparkles size={14} />} label="AI generate" />
          <ModeButton active={mode === 'template'} onClick={() => setMode('template')} icon={<LayoutTemplate size={14} />} label="Template" />
          <ModeButton active={mode === 'blank'} onClick={() => setMode('blank')} icon={<FileText size={14} />} label="Blank canvas" />
        </div>

        {mode === 'template' ? (
          <div>
            <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
              Pre-built diagrams you can edit as a starting point.
            </p>
            <div style={{ display: 'grid', gap: 12 }}>
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => void handlePickTemplate(t.id)}
                  disabled={busy}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 14,
                    padding: '14px 16px', background: 'white',
                    border: '1px solid #E2E8F0', borderRadius: 10,
                    cursor: busy ? 'wait' : 'pointer', textAlign: 'left',
                    fontFamily: 'inherit', color: '#0F172A',
                    transition: 'border-color 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    if (busy) return;
                    e.currentTarget.style.borderColor = '#FF6B4A';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(255,107,74,0.10)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>{t.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                      {t.description}
                    </div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                      {t.diagram.nodes.length} nodes · {t.diagram.edges.length} edges
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : mode === 'ai' ? (
          <form onSubmit={handleGenerate}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
              Describe your decision
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Should we expand to the EU market in Q3? Two competitors are already there, our CTO wants to focus on US enterprise instead, and we have $2M in runway."
              autoFocus
              disabled={busy}
              rows={6}
              style={{
                display: 'block', width: '100%', padding: '12px 14px',
                fontSize: 14, lineHeight: 1.5, border: '1px solid #D1D5DB', borderRadius: 8,
                outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
                color: '#0F172A', resize: 'vertical', minHeight: 140,
                background: busy ? '#F8FAFC' : 'white',
              }}
            />

            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 500 }}>Or try one of these:</span>
              {samplePrompts.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setDescription(s)}
                  disabled={busy}
                  style={{
                    textAlign: 'left', padding: '8px 12px', background: 'white',
                    border: '1px solid #E2E8F0', borderRadius: 6, fontSize: 12,
                    color: '#475569', cursor: busy ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit', lineHeight: 1.4,
                  }}
                >
                  {s.length > 110 ? s.slice(0, 110) + '…' : s}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={busy || description.trim().length < 10}
              style={{
                marginTop: 24, width: '100%', padding: '12px 0',
                background: busy || description.trim().length < 10
                  ? '#CBD5E1'
                  : 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                color: 'white', border: 'none', borderRadius: 8,
                fontSize: 14, fontWeight: 600, cursor: busy ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {busy ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
              {busy ? 'Generating…' : 'Generate diagram'}
            </button>

            {progress.length > 0 && (
              <div style={{ marginTop: 20, padding: 16, background: 'white', border: '1px solid #E2E8F0', borderRadius: 8 }}>
                {progress.map((msg, i) => {
                  const isLast = i === progress.length - 1;
                  return (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '6px 0', fontSize: 13,
                      color: isLast ? '#0F172A' : '#94A3B8',
                    }}>
                      {isLast && busy ? (
                        <Loader2 size={14} className="spin" color="#FF6B4A" />
                      ) : (
                        <span style={{
                          width: 14, height: 14, borderRadius: '50%',
                          background: '#10B981', display: 'inline-flex',
                          alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontSize: 9,
                        }}>✓</span>
                      )}
                      {msg}
                    </div>
                  );
                })}
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleCreateBlank}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
              Diagram title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Should we expand to the EU market?"
              autoFocus
              disabled={busy}
              style={{
                display: 'block', width: '100%', padding: '10px 14px',
                fontSize: 14, border: '1px solid #D1D5DB', borderRadius: 8,
                outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
                color: '#0F172A',
              }}
            />
            <button
              type="submit"
              disabled={busy}
              style={{
                marginTop: 20, width: '100%', padding: '12px 0',
                background: busy ? '#CBD5E1' : 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                color: 'white', border: 'none', borderRadius: 8,
                fontSize: 14, fontWeight: 600, cursor: busy ? 'not-allowed' : 'pointer',
              }}
            >
              {busy ? 'Creating…' : 'Open blank canvas →'}
            </button>
          </form>
        )}

        {error && (
          <div style={{
            marginTop: 16, padding: 12, background: '#FEF2F2',
            border: '1px solid #FECACA', borderRadius: 8, fontSize: 13, color: '#991B1B',
          }}>
            {error}
          </div>
        )}
      </div>

      <style jsx global>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function ModeButton({
  active, onClick, icon, label,
}: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '6px 14px', fontSize: 13, fontWeight: 500,
        background: active ? 'white' : 'transparent',
        color: active ? '#0F172A' : '#64748B',
        border: 'none', borderRadius: 6, cursor: 'pointer',
        boxShadow: active ? '0 1px 2px rgba(0,0,0,0.04)' : 'none',
        fontFamily: 'inherit',
      }}
    >
      {icon}
      {label}
    </button>
  );
}
