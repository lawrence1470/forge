/**
 * Theme configuration for Forge app
 * Clean, light theme inspired by modern fitness app design
 */

import { Platform } from 'react-native';

// Brand colors - Light theme with dark accents
export const Brand = {
  // Primary accent - dark/black for buttons and key elements
  primary: '#1A1A1A',
  primaryLight: '#333333',

  // Backgrounds
  background: '#FFFFFF',
  backgroundSecondary: '#F8F8F8',
  surface: '#FFFFFF',

  // Cards
  card: '#FFFFFF',
  cardBorder: '#F0F0F0',
  cardShadow: 'rgba(0, 0, 0, 0.06)',

  // Text
  text: '#1A1A1A',
  textSecondary: '#8E8E93',
  textTertiary: '#AEAEB2',

  // Accent colors for stats/highlights
  accent: '#FF6B6B',      // Heart rate, alerts
  accentGreen: '#34C759', // Success, active
  accentPurple: '#AF52DE', // Charts, progress
  accentBlue: '#007AFF',  // Links, info

  // Legacy dark values (for tab bar)
  dark: '#1A1A1A',
  darkCard: '#2A2A2A',
};

export const Colors = {
  light: {
    text: Brand.text,
    textSecondary: Brand.textSecondary,
    background: Brand.background,
    tint: Brand.primary,
    icon: Brand.textSecondary,
    tabIconDefault: Brand.textSecondary,
    tabIconSelected: Brand.primary,
    card: Brand.card,
    cardBorder: Brand.cardBorder,
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#9BA1A6',
    background: '#0D0D0D',
    tint: '#FFFFFF',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#FFFFFF',
    card: '#1A1A1A',
    cardBorder: '#2A2A2A',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

// Shadow presets for cards
export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLarge: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
};
