'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, FileText, Braces, Loader2 } from 'lucide-react';

interface Props {
  diagramId: string;
  onExportPng: () => void | Promise<void>;
}

export function ExportMenu({ diagramId, onExportPng }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<'png' | 'pdf' | 'json' | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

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

  async function downloadFromUrl(format: 'pdf' | 'json') {
    setBusy(format);
    try {
      const resp = await fetch(`/api/diagrams/${diagramId}/export?format=${format}`);
      if (!resp.ok) throw new Error(`Export failed (${resp.status})`);
      const blob = await resp.blob();
      // Pull filename from Content-Disposition if present
      const disposition = resp.headers.get('Content-Disposition') ?? '';
      const match = /filename="([^"]+)"/.exec(disposition);
      const filename = match?.[1] ?? `diagram.${format}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setOpen(false);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setBusy(null);
    }
  }

  async function handlePng() {
    setBusy('png');
    try {
      await onExportPng();
      setOpen(false);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <button
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        title="Export"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 32, height: 32, borderRadius: 7, cursor: 'pointer',
          background: open ? '#F1F5F9' : '#F8FAFC',
          border: '1px solid #E2E8F0', color: '#64748B',
        }}
      >
        <Download size={14} />
      </button>

      {open && (
        <div
          ref={panelRef}
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
            width: 200, background: 'white', borderRadius: 10,
            border: '1px solid #E2E8F0',
            boxShadow: '0 10px 32px rgba(15,23,42,0.12)',
            zIndex: 50, overflow: 'hidden',
          }}
        >
          <MenuItem
            icon={<ImageIcon size={14} />}
            label="PNG image"
            description="Visual snapshot of the canvas"
            busy={busy === 'png'}
            onClick={handlePng}
          />
          <MenuItem
            icon={<FileText size={14} />}
            label="PDF audit"
            description="Decision Quality report"
            busy={busy === 'pdf'}
            onClick={() => void downloadFromUrl('pdf')}
          />
          <MenuItem
            icon={<Braces size={14} />}
            label="JSON"
            description="Raw diagram data"
            busy={busy === 'json'}
            onClick={() => void downloadFromUrl('json')}
          />
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon, label, description, busy, onClick,
}: { icon: React.ReactNode; label: string; description: string; busy: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '10px 12px', background: 'white',
        border: 'none', borderBottom: '1px solid #F1F5F9',
        cursor: busy ? 'wait' : 'pointer', textAlign: 'left',
        color: '#0F172A', fontFamily: 'inherit',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'white'; }}
    >
      <div style={{
        width: 28, height: 28, borderRadius: 6, flexShrink: 0,
        background: '#F1F5F9', color: '#64748B',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {busy ? <Loader2 size={13} className="spin" /> : icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 1 }}>{description}</div>
      </div>
    </button>
  );
}
