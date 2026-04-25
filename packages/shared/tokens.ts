// Design tokens — extracted from the original DecisionCoach.jsx `C` object.
// Exported as a const so TS infers literal types.

export const tokens = {
  navy: '#0B1A2E',
  slate: '#1E293B',
  coral: '#FF6B4A',
  coralLight: '#FF8A6E',
  amber: '#F59E0B',
  teal: '#0EA5E9',
  emerald: '#10B981',
  purple: '#8B5CF6',
  surface: '#F8FAFC',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  red: '#EF4444',
  pink: '#EC4899',
} as const;

export type Token = keyof typeof tokens;
