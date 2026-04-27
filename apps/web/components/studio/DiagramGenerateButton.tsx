'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { Sparkles, Loader2, X } from 'lucide-react';

interface Props {
  description: string;
  context?: string;
  coachingPerspective?: 'PERSONA' | 'USER';
  sessionId?: string;
  cohortId?: string;
  mode?: 'PERSONAL' | 'COACHING_SCENARIO' | 'ASSIGNMENT' | 'TEAM';
  label?: string;
  subtitle?: string;
  variant?: 'primary' | 'subtle';
  disabled?: boolean;
}

interface ProgressEvent { type: 'progress'; stage: string; message: string }
interface DoneEvent { type: 'done'; diagramId: string; nodeCount: number; edgeCount: number }
interface ErrorEvent { type: 'error'; message: string }
type StreamEvent = ProgressEvent | DoneEvent | ErrorEvent;

export function DiagramGenerateButton({
  description, context, coachingPerspective, sessionId, cohortId, mode,
  label = 'Diagram this decision',
  subtitle = 'Open the studio with this conversation pre-mapped',
  variant = 'primary',
  disabled,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async () => {
    if (busy) return;
    if (description.trim().length < 10) {
      setError('Need a longer description before generating.');
      setOpen(true);
      return;
    }
    setOpen(true);
    setBusy(true);
    setError(null);
    setProgress([]);

    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const resp = await fetch('/api/diagrams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: description.trim().slice(0, 4000),
          context: context?.slice(0, 8000),
          coachingPerspective,
          sessionId,
          cohortId,
          mode,
        }),
        signal: ac.signal,
      });

      if (!resp.ok || !resp.body) {
        const body = await resp.text();
        throw new Error(body || `Server error: ${resp.status}`);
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
          try { parsed = JSON.parse(line.slice(6)) as StreamEvent; } catch { continue; }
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
      setError(err instanceof Error ? err.message : 'Generation failed');
      setBusy(false);
    }
  }, [busy, description, context, coachingPerspective, sessionId, cohortId, mode, router]);

  const close = () => {
    abortRef.current?.abort();
    setOpen(false);
    setBusy(false);
  };

  const isPrimary = variant === 'primary';

  return (
    <>
      <button
        onClick={() => void start()}
        disabled={disabled || busy}
        title={subtitle}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: isPrimary ? '10px 16px' : '8px 14px',
          fontSize: isPrimary ? 14 : 13, fontWeight: 600,
          background: isPrimary ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)' : 'white',
          color: isPrimary ? 'white' : '#475569',
          border: isPrimary ? 'none' : '1px solid #CBD5E1',
          borderRadius: 8,
          cursor: disabled || busy ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <Sparkles size={isPrimary ? 14 : 13} />
        {label}
      </button>

      {open && (
        <div
          onClick={close}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(15,23,42,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 440, maxWidth: '90vw',
              background: 'white', borderRadius: 12,
              padding: 24, position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
            }}
          >
            <button
              onClick={close}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'none', border: 'none', padding: 6,
                cursor: 'pointer', color: '#94A3B8',
              }}
            >
              <X size={16} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={18} color="white" />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#0F172A' }}>
                  Building your decision map
                </div>
                <div style={{ fontSize: 12, color: '#64748B' }}>
                  This usually takes 5–10 seconds
                </div>
              </div>
            </div>

            <div style={{ minHeight: 120 }}>
              {progress.length === 0 && busy && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0', fontSize: 13, color: '#64748B' }}>
                  <Loader2 size={14} className="spin" color="#FF6B4A" /> Starting…
                </div>
              )}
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

              {error && (
                <div style={{
                  marginTop: 12, padding: 12, background: '#FEF2F2',
                  border: '1px solid #FECACA', borderRadius: 6, fontSize: 13, color: '#991B1B',
                }}>
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}
