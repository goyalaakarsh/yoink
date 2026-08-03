/**
 * Centralized Design System Tokens
 * All component styles and content script overlays consume tokens from this single source of truth.
 */
export const THEME_TOKENS = {
  // Brand & Accent Colors
  accent: '#22c55e',
  accentHover: '#16a34a',
  accentRgb: '34, 197, 94',
  accentMuted: 'rgba(34, 197, 94, 0.15)',
  accentGlow: 'rgba(34, 197, 94, 0.35)',

  // Background & Surfaces
  bg: '#090a0f',
  surface: '#12151e',
  surfaceRaised: '#1a1e2b',
  surfaceOverlay: 'rgba(18, 21, 30, 0.92)',

  // Text & Borders
  textPrimary: '#f3f4f6',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  textAccent: '#4ade80',
  border: 'rgba(255, 255, 255, 0.08)',
  borderAccent: 'rgba(34, 197, 94, 0.4)',

  // Status & Feedback Colors
  destructive: '#ef4444',
  info: '#3b82f6',
  warning: '#f59e0b',
} as const;

export type ThemeTokens = typeof THEME_TOKENS;
