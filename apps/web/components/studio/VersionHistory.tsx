'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { History, RotateCcw, Loader2, X } from 'lucide-react';

interface Version {
  id: string;
  versionNumber: number;
  dqScores: { overall?: number };
  changeSummary: string | null;
  createdAt: string;
  authoredBy: { id: string; name: string; email: string };
}

interface Props {
  diagramId: string;
  onRestored: () => void;
}

export function VersionHistory({ diagramId, onRestored }: Props) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`/api/diagrams/${diagramId}/versions`);
      if (!resp.ok) throw new Error(`Failed to load (${resp.status})`);
      const json = await resp.json();
      setVersions(json.versions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load versions');
    } finally {
      setLoading(false);
    }
  }, [diagramId]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (panelRef.current?.contains(e.target as Node)) return;
      if (buttonRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  async function handleRestore(v: Version) {
    if (restoring !== null) return;
    if (!confirm(`Restore version ${v.versionNumber}? Your current state will be saved as a separate version first, so this is reversible.`)) {
      return;
    }
    setRestoring(v.versionNumber);
    setError(null);
    try {
      const resp = await fetch(`/api/diagrams/${diagramId}/versions/${v.versionNumber}/restore`, {
        method: 'POST',
      });
      if (!resp.ok) throw new Error(`Restore failed (${resp.status})`);
      setOpen(false);
      onRestored();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      setRestoring(null);
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <button
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        title="Version history"
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 10px', borderRadius: 7, cursor: 'pointer',
          background: open ? '#F1F5F9' : 'white',
          color: '#475569',
          border: '1px solid #E2E8F0',
          fontSize: 13, fontWeight: 500,
        }}
      >
        <History size={13} />
        History
      </button>

      {open && (
        <div
          ref={panelRef}
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
            width: 360, maxHeight: 460, overflow: 'hidden',
            background: 'white', borderRadius: 10,
            border: '1px solid #E2E8F0',
            boxShadow: '0 10px 32px rgba(15,23,42,0.12)',
            zIndex: 50, display: 'flex', flexDirection: 'column',
          }}
        >
          <div style={{
            padding: '12px 14px', borderBottom: '1px solid #E2E8F0',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>Version history</span>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: '#94A3B8' }}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {loading && (
              <div style={{
                padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, fontSize: 12, color: '#64748B',
              }}>
                <Loader2 size={13} className="spin" /> Loading…
              </div>
            )}

            {!loading && versions && versions.length === 0 && (
              <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: 12, color: '#94A3B8' }}>
                No versions yet. Edit the diagram to create one.
              </div>
            )}

            {!loading && versions && versions.length > 0 && versions.map((v, i) => (
              <VersionRow
                key={v.id}
                version={v}
                isCurrent={i === 0}
                isRestoring={restoring === v.versionNumber}
                onRestore={() => handleRestore(v)}
              />
            ))}

            {error && (
              <div style={{
                margin: 12, padding: 10, background: '#FEF2F2',
                border: '1px solid #FECACA', borderRadius: 6, fontSize: 12, color: '#991B1B',
              }}>
                {error}
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        :global(.spin) { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function VersionRow({
  version, isCurrent, isRestoring, onRestore,
}: { version: Version; isCurrent: boolean; isRestoring: boolean; onRestore: () => void }) {
  const overall = typeof version.dqScores?.overall === 'number' ? version.dqScores.overall : 0;
  return (
    <div style={{
      padding: '10px 14px',
      borderBottom: '1px solid #F1F5F9',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
            v{version.versionNumber}
          </span>
          {isCurrent && (
            <span style={{
              fontSize: 9, fontWeight: 700, color: '#16A34A',
              background: '#DCFCE7', padding: '1px 6px',
              borderRadius: 100, letterSpacing: 0.4, textTransform: 'uppercase',
            }}>Current</span>
          )}
          <span style={{ fontSize: 11, color: '#94A3B8' }}>·</span>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>{relativeTime(version.createdAt)}</span>
        </div>
        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {version.changeSummary
            ? version.changeSummary
            : `by ${version.authoredBy.name || version.authoredBy.email} · DQ ${overall.toFixed(2)}`}
        </div>
      </div>
      {!isCurrent && (
        <button
          onClick={onRestore}
          disabled={isRestoring}
          title={`Restore version ${version.versionNumber}`}
          style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '4px 9px', fontSize: 11, fontWeight: 500,
            background: 'white', border: '1px solid #CBD5E1',
            color: '#475569', borderRadius: 6,
            cursor: isRestoring ? 'wait' : 'pointer',
          }}
        >
          {isRestoring ? <Loader2 size={11} className="spin" /> : <RotateCcw size={11} />}
          Restore
        </button>
      )}
    </div>
  );
}

function relativeTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 60_000) return 'just now';
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m ago`;
  if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)}h ago`;
  if (ms < 7 * 86_400_000) return `${Math.floor(ms / 86_400_000)}d ago`;
  return new Date(iso).toLocaleDateString();
}
