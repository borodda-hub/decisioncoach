'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { Bubble, LoadingDots } from '@/components/chat/Bubble';
import { useExpertCoach } from '@/lib/useExpertCoach';
import { DiagramGenerateButton } from '@/components/studio/DiagramGenerateButton';

const STARTERS = [
  'Career change',
  'Relocation',
  'Starting a business',
  'Education path',
  'Major purchase',
];

export default function CoachPage() {
  const { messages, loading, error, send } = useExpertCoach();
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function submit() {
    const content = input.trim();
    if (!content || loading) return;
    setInput('');
    await send(content);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        paddingTop: 64,
        background: '#F8FAFC',
      }}
    >
      <div
        style={{
          padding: '16px 24px',
          background: 'white',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'linear-gradient(135deg,#F59E0B,#FF6B4A)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Sparkles size={20} color="white" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#0F172A' }}>
            Expert Decision Coach
          </div>
          <div style={{ fontSize: 12, color: '#64748B' }}>
            AI-powered coaching using the Decision Quality framework
          </div>
        </div>

        {messages.filter((m) => m.role === 'user').length >= 2 && (() => {
          const firstUser = messages.find((m) => m.role === 'user')?.content ?? '';
          const transcript = messages
            .map((m) => `${m.role === 'user' ? 'You' : 'Coach'}: ${m.content}`)
            .join('\n\n');
          return (
            <DiagramGenerateButton
              description={firstUser}
              context={transcript}
              coachingPerspective="USER"
              mode="COACHING_SCENARIO"
              label="Diagram this decision"
              subtitle="Open the studio with this conversation pre-mapped"
              variant="subtle"
            />
          );
        })()}
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        {messages.length === 0 && (
          <div
            style={{
              maxWidth: 600,
              margin: '60px auto',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                margin: '0 auto 24px',
                background:
                  'linear-gradient(135deg,#F59E0B20,#FF6B4A20)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={32} color="#F59E0B" />
            </div>
            <h2
              style={{
                fontSize: 24,
                fontWeight: 700,
                marginBottom: 8,
                color: '#0F172A',
              }}
            >
              What decision are you facing?
            </h2>
            <p
              style={{
                color: '#64748B',
                fontSize: 15,
                lineHeight: 1.6,
                marginBottom: 32,
              }}
            >
              Share what is on your mind, and I will coach you through it using
              the Decision Quality framework.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                justifyContent: 'center',
              }}
            >
              {STARTERS.map((t) => (
                <button
                  key={t}
                  onClick={() =>
                    setInput(
                      `I am thinking about a ${t.toLowerCase()} and I am not sure what to do.`,
                    )
                  }
                  style={{
                    padding: '8px 16px',
                    borderRadius: 100,
                    border: '1px solid #E2E8F0',
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: 13,
                    color: '#64748B',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <Bubble
            key={m.id}
            message={{
              id: m.id,
              text: m.content,
              isUser: m.role === 'user',
            }}
            avatarBg="linear-gradient(135deg,#F59E0B,#FF6B4A)"
            avatarIcon={<Sparkles size={16} color="white" />}
          />
        ))}

        {loading && (
          <div
            style={{
              display: 'flex',
              gap: 10,
              maxWidth: 700,
              margin: '0 auto 16px',
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                flexShrink: 0,
                background: 'linear-gradient(135deg,#F59E0B,#FF6B4A)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={16} color="white" />
            </div>
            <div
              style={{
                padding: '14px 20px',
                borderRadius: 16,
                background: 'white',
                border: '1px solid #E2E8F0',
                borderBottomLeftRadius: 4,
              }}
            >
              <LoadingDots />
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              maxWidth: 700,
              margin: '0 auto 16px',
              padding: 12,
              borderRadius: 8,
              background: '#EF444415',
              color: '#EF4444',
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <div ref={endRef} />
      </div>

      <div
        style={{
          padding: '16px 24px 24px',
          background: 'white',
          borderTop: '1px solid #E2E8F0',
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: '0 auto',
            display: 'flex',
            gap: 12,
            alignItems: 'flex-end',
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void submit();
              }
            }}
            placeholder="Share what is on your mind..."
            rows={1}
            style={{
              flex: 1,
              padding: '12px 16px',
              borderRadius: 12,
              resize: 'none',
              border: '1px solid #E2E8F0',
              fontSize: 14,
              lineHeight: 1.5,
              outline: 'none',
              maxHeight: 120,
            }}
          />
          <button
            onClick={() => void submit()}
            disabled={!input.trim() || loading}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: 'none',
              cursor: input.trim() ? 'pointer' : 'not-allowed',
              background: input.trim()
                ? 'linear-gradient(135deg,#F59E0B,#FF6B4A)'
                : '#E2E8F0',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
