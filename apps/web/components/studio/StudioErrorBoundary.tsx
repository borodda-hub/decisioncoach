'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class StudioErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[StudioErrorBoundary]', error, info);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div style={{
        height: 'calc(100vh - 64px)', marginTop: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#F8FAFC', padding: 24,
      }}>
        <div style={{
          maxWidth: 460, padding: 28, background: 'white',
          border: '1px solid #FECACA', borderRadius: 12,
          boxShadow: '0 4px 16px rgba(15,23,42,0.06)',
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: '#FEF2F2',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 14,
          }}>
            <AlertTriangle size={22} color="#DC2626" />
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 6 }}>
            Something went wrong in the Studio
          </div>
          <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.55, marginBottom: 16 }}>
            Your latest edits may not have been saved. Reload to recover from the last autosave checkpoint.
          </div>
          <details style={{ marginBottom: 18 }}>
            <summary style={{ fontSize: 12, color: '#94A3B8', cursor: 'pointer', userSelect: 'none' }}>
              Technical details
            </summary>
            <pre style={{
              marginTop: 8, padding: 10, background: '#F8FAFC',
              border: '1px solid #E2E8F0', borderRadius: 6,
              fontSize: 11, color: '#475569', overflow: 'auto', maxHeight: 180,
            }}>
              {this.state.error.message}
              {this.state.error.stack ? '\n\n' + this.state.error.stack.split('\n').slice(0, 6).join('\n') : ''}
            </pre>
          </details>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 16px', fontSize: 13, fontWeight: 600,
                background: 'linear-gradient(135deg,#FF6B4A,#E85D3A)',
                color: 'white', border: 'none', borderRadius: 7,
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              <RotateCcw size={13} /> Reload
            </button>
            <button
              onClick={this.reset}
              style={{
                padding: '8px 16px', fontSize: 13, fontWeight: 500,
                background: 'white', border: '1px solid #CBD5E1',
                color: '#475569', borderRadius: 7,
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }
}
