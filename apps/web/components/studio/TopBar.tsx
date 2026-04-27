'use client';

import Link from 'next/link';
import { ArrowLeft, Check, Loader2, Sparkles } from 'lucide-react';
import { VersionHistory } from './VersionHistory';
import { ExportMenu } from './ExportMenu';

type SaveStatus = 'saved' | 'saving' | 'unsaved';

interface Props {
  diagramId: string;
  title: string;
  saveStatus: SaveStatus;
  lastEditedBy: { name: string; at: string } | null;
  onTitleChange: (t: string) => void;
  onSave: () => void;
  onExportPng: () => void | Promise<void>;
  onToggleCopilot: () => void;
  copilotOpen: boolean;
  onVersionRestored: () => void;
}

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 60_000) return 'just now';
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m ago`;
  if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)}h ago`;
  return `${Math.floor(ms / 86_400_000)}d ago`;
}

export function TopBar({
  diagramId, title, saveStatus, lastEditedBy, onTitleChange, onSave, onExportPng,
  onToggleCopilot, copilotOpen, onVersionRestored,
}: Props) {
  return (
    <div style={{
      height: 52, flexShrink: 0,
      background: 'white', borderBottom: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'center',
      padding: '0 16px', gap: 12,
    }}>
      <Link
        href="/studio"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 32, height: 32, borderRadius: 8,
          color: '#64748B', textDecoration: 'none',
          border: '1px solid #E2E8F0',
        }}
        title="Back to Studio"
      >
        <ArrowLeft size={15} />
      </Link>

      {/* Editable title */}
      <input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        style={{
          flex: 1, maxWidth: 360,
          fontSize: 14, fontWeight: 600, color: '#0F172A',
          border: 'none', outline: 'none',
          background: 'transparent',
          fontFamily: 'inherit',
          padding: '4px 8px',
          borderRadius: 6,
        }}
        onFocus={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.border = '1px solid #E2E8F0'; }}
        onBlur={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.border = 'none'; }}
      />

      <div style={{ flex: 1 }} />

      {lastEditedBy && (
        <div
          title={`Last edited by ${lastEditedBy.name}`}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 11, color: '#94A3B8',
          }}
        >
          <div style={{
            width: 18, height: 18, borderRadius: '50%',
            background: '#E2E8F0', color: '#475569',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 700,
          }}>
            {lastEditedBy.name.trim().charAt(0).toUpperCase()}
          </div>
          <span>edited {relTime(lastEditedBy.at)}</span>
        </div>
      )}

      {/* Save status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94A3B8' }}>
        {saveStatus === 'saving' && <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>}
        {saveStatus === 'saved' && <><Check size={13} color="#16A34A" /> Saved</>}
        {saveStatus === 'unsaved' && 'Unsaved changes'}
      </div>

      <button
        onClick={onSave}
        disabled={saveStatus === 'saving'}
        style={{
          padding: '6px 14px', borderRadius: 7, cursor: 'pointer',
          background: saveStatus === 'saved' ? '#F1F5F9' : 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
          color: saveStatus === 'saved' ? '#64748B' : 'white',
          border: 'none', fontSize: 13, fontWeight: 600,
          transition: 'background 0.15s',
        }}
      >
        Save
      </button>

      <VersionHistory diagramId={diagramId} onRestored={onVersionRestored} />

      <button
        onClick={onToggleCopilot}
        title="DQ Coach critique"
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 12px', borderRadius: 7, cursor: 'pointer',
          background: copilotOpen ? 'linear-gradient(135deg,#FF6B4A,#E85D3A)' : '#F8FAFC',
          color: copilotOpen ? 'white' : '#475569',
          border: copilotOpen ? 'none' : '1px solid #E2E8F0',
          fontSize: 13, fontWeight: 600,
        }}
      >
        <Sparkles size={13} />
        Critique
      </button>

      <ExportMenu diagramId={diagramId} onExportPng={onExportPng} />
    </div>
  );
}
