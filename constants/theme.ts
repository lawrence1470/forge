/**
 * Theme configuration for Forge app
 * Dark theme with bold typography inspired by onboarding design
 */

import { Platform } from 'react-native';

// Brand colors - Dark theme with white accents
export const Brand = {
  // Primary accent - white for buttons and key elements
  primary: '#FFFFFF',
  primaryDark: '#E5E5E5',

  // Backgrounds
  background: '#000000',
  backgroundSecondary: '#0D0D0D',
  backgroundTertiary: '#1A1A1A',
  surface: '#0D0D0D',

  // Cards
  card: '#1A1A1A',
  cardBorder: 'rgba(255, 255, 255, 0.1)',
  cardShadow: 'rgba(0, 0, 0, 0.3)',

  // Text
  text: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.7)',
  textTertiary: 'rgba(255, 255, 255, 0.5)',
  textMuted: 'rgba(255, 255, 255, 0.3)',

  // Accent colors for stats/highlights
  accent: '#FF6B6B',
  accentGreen: '#34C759',
  accentPurple: '#AF52DE',
  accentBlue: '#007AFF',
  accentCyan: '#4CC9F0',

  // Legacy values for compatibility
  dark: '#000000',
  darkCard: '#1A1A1A',
  darkCardBorder: 'rgba(255, 255, 255, 0.1)',
};

export const Colors = {
  light: {
    text: Brand.text,
    textSecondary: Brand.textSecondary,
    background: Brand.background,
    tint: Brand.primary,
    icon: Brand.textSecondary,
    tabIconDefault: Brand.textTertiary,
    tabIconSelected: Brand.primary,
    card: Brand.card,
    cardBorder: Brand.cardBorder,
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.7)',
    background: '#000000',
    tint: '#FFFFFF',
    icon: 'rgba(255, 255, 255, 0.7)',
    tabIconDefault: 'rgba(255, 255, 255, 0.5)',
    tabIconSelected: '#FFFFFF',
    card: '#1A1A1A',
    cardBorder: 'rgba(255, 255, 255, 0.1)',
  },
};

// Typography scales matching onboarding style
export const Typography = {
  // Display - Hero titles
  displayLarge: {
    fontSize: 42,
    fontWeight: '700' as const,
    lineHeight: 50,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    letterSpacing: -0.3,
  },

  // Headlines
  headlineLarge: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
  },
  headlineMedium: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  headlineSmall: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },

  // Body text
  bodyLarge: {
    fontSize: 18,
    fontWeight: '400' as const,
    lineHeight: 26,
  },
  bodyMedium: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },

  // Labels
  labelLarge: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  labelMedium: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
  labelSmall: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
  },

  // Logo style
  logo: {
    fontSize: 20,
    fontWeight: '800' as const,
    letterSpacing: 4,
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

// Shadow presets for cards on dark backgrounds
export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  cardLarge: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 0,
  },
};
