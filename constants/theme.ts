/**
 * Theme configuration for I Dare You app
 * Dark theme with lime/yellow-green accent inspired by the reference design
 */

import { Platform } from 'react-native';

// Brand colors
export const Brand = {
  primary: '#CAFF00', // Lime/yellow-green accent
  primaryMuted: '#A3CC00',
  dark: '#0D0D0D',
  darkCard: '#1A1A1A',
  darkCardBorder: '#2A2A2A',
  darkSurface: '#141414',
};

export const Colors = {
  light: {
    text: '#11181C',
    textSecondary: '#687076',
    background: '#fff',
    tint: Brand.primary,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: Brand.primary,
    card: '#F5F5F5',
    cardBorder: '#E0E0E0',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#9BA1A6',
    background: Brand.dark,
    tint: Brand.primary,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: Brand.primary,
    card: Brand.darkCard,
    cardBorder: Brand.darkCardBorder,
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
  full: 9999,
};
