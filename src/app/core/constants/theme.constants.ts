/**
 * Theme Color Constants
 *
 * Centralized color palette for the application.
 * These values are mirrored in `src/styles.css` as CSS custom properties.
 * If you change a value here, update the corresponding CSS variable too.
 *
 * Usage in components:
 *   import { THEME } from '@core/constants/theme.constants';
 *   // e.g. THEME.BG_PRIMARY → '#FAFAF7'
 */

export const THEME = {
  // ── Primary Background ──
  /** Main page background — warm off-white */
  BG_PRIMARY: '#FAFAF7',

  /** Secondary background — light warm grey */
  BG_SECONDARY: '#F2F0EB',

  /** Tertiary background — slightly darker warm grey */
  BG_TERTIARY: '#E8E5DE',

  /** Card background — clean white */
  BG_CARD: '#FFFFFF',

  /** Card hover state */
  BG_CARD_HOVER: '#F7F5F0',

  /** Input fields */
  BG_INPUT: '#F2F0EB',

  /** Overlay backdrop */
  BG_OVERLAY: 'rgba(0, 0, 0, 0.45)',

  // ── Primary Accent ──
  /** Primary brand color — natural forest green */
  PRIMARY: '#4A7C59',

  /** Darker primary */
  PRIMARY_DARK: '#3D6649',

  /** Lighter primary */
  PRIMARY_LIGHT: '#6B9E7A',

  /** Primary tint for backgrounds */
  PRIMARY_BG: 'rgba(74, 124, 89, 0.08)',

  // ── Accent ──
  /** Warm terracotta / amber accent */
  ACCENT: '#C4733B',

  /** Darker accent */
  ACCENT_DARK: '#A85F2D',

  /** Lighter accent */
  ACCENT_LIGHT: '#D9925E',

  // ── Text ──
  TEXT_PRIMARY: '#2C2C2C',
  TEXT_SECONDARY: '#6B6B6B',
  TEXT_TERTIARY: '#9E9E9E',
  TEXT_INVERSE: '#FAFAF7',

  // ── Borders ──
  BORDER_COLOR: '#E0DDD6',
  BORDER_LIGHT: '#D4D0C8',

  // ── Glass ──
  GLASS_BG: 'rgba(255, 255, 255, 0.75)',
  GLASS_BORDER: 'rgba(0, 0, 0, 0.06)',
} as const;

export type ThemeKey = keyof typeof THEME;
