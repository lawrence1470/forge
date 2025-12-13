# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"I Dare You" is a social dare and challenge app for TikTok culture. Users create dares, predict outcomes with virtual coins, and share video completions. Features include voting, leaderboards, and sweepstakes entries for real prizes.

## Development Commands

```bash
# Start development server (opens options for iOS/Android/web)
npx expo start

# Start specific platform
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web browser

# Linting
npm run lint

# Reset to blank project (moves starter code to app-example/)
npm run reset-project
```

## Architecture

### Expo SDK 54 with React Native 0.81
- Uses Expo Router for file-based routing
- React 19 with new architecture enabled
- TypeScript with strict mode
- Typed routes experiment enabled
- React Compiler experiment enabled

### File-Based Routing (app/)
Routes are defined by file structure in `app/`:
- `app/_layout.tsx` - Root layout with theme provider, splash screen, and onboarding check
- `app/onboarding.tsx` - 4-slide onboarding flow (shown on first launch)
- `app/(tabs)/` - Tab navigator group (parentheses create route groups)
- `app/(tabs)/index.tsx` - Home tab
- `app/(tabs)/explore.tsx` - Explore tab
- `app/modal.tsx` - Modal screen

### Path Aliases
Use `@/` to import from project root:
```typescript
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
```

### Component Patterns
- Platform-specific files: `*.ios.tsx`, `*.web.ts` (automatically resolved)
- Themed components: `ThemedText`, `ThemedView` for dark/light mode support
- `HapticTab` wraps tab buttons with haptic feedback on iOS

### Design System
- **Brand colors**: Dark theme with lime accent (`#CAFF00`)
- `constants/theme.ts` exports `Brand`, `Colors`, `Spacing`, `BorderRadius`
- `Brand.dark` (#0D0D0D) - Main background
- `Brand.primary` (#CAFF00) - Lime accent for CTAs and highlights
- `Brand.darkCard` (#1A1A1A) - Card backgrounds
- Reusable components in `components/onboarding/` for buttons, slides, pagination

### Storage
- `lib/storage.ts` - AsyncStorage helpers for onboarding state
- `lib/supabase.ts` - Supabase client configuration

### Supabase Backend
- Project: `idareyou` (us-east-1)
- Client: `lib/supabase.ts` exports configured Supabase client
- Import: `import { supabase } from '@/lib/supabase';`
