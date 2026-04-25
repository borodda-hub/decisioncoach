'use client';

import type { ReactNode } from 'react';

export interface ChatMessage {
  id: string | number;
  text: string;
  isUser: boolean;
}

interface BubbleProps {
  message: ChatMessage;
  avatarBg: string;
  avatarIcon: ReactNode;
}

export function Bubble({ message, avatarBg, avatarIcon }: BubbleProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: message.isUser ? 'flex-end' : 'flex-start',
        marginBottom: 16,
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      {!message.isUser && (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            flexShrink: 0,
            background: avatarBg,
          }}
        >
          {avatarIcon}
        </div>
      )}
      <div
        style={{
          maxWidth: '75%',
          padding: '12px 16px',
          borderRadius: 16,
          background: message.isUser
            ? 'linear-gradient(135deg,#0B1A2E,#1E293B)'
            : 'white',
          color: message.isUser ? 'white' : '#0F172A',
          border: message.isUser ? 'none' : '1px solid #E2E8F0',
          borderBottomRightRadius: message.isUser ? 4 : 16,
          borderBottomLeftRadius: message.isUser ? 16 : 4,
          fontSize: 14,
          lineHeight: 1.6,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          whiteSpace: 'pre-wrap',
        }}
      >
        {message.text}
      </div>
    </div>
  );
}

export function LoadingDots() {
  const dot = {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#64748B',
    opacity: 0.4,
  } as const;
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <div
        style={{ ...dot, animation: 'pulse 1.4s ease-in-out 0s infinite' }}
      />
      <div
        style={{ ...dot, animation: 'pulse 1.4s ease-in-out 0.2s infinite' }}
      />
      <div
        style={{ ...dot, animation: 'pulse 1.4s ease-in-out 0.4s infinite' }}
      />
    </div>
  );
}
