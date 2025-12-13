# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Forge** is the first true AI workout tool. Users log workouts, track exercises with weights and reps, monitor progress over time, and celebrate personal records (PRs). Default unit is lbs with kg support.

## Development Commands

```bash
# Start development server
npx expo start

# Platform-specific
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web browser

# Linting
npm run lint
```

## Architecture

### Tech Stack
- Expo SDK 54 / React Native 0.81 / React 19
- Expo Router (file-based routing)
- TypeScript with strict mode
- Supabase (auth + database)
- @shopify/react-native-skia (GPU shader animations)
- react-native-reanimated (animations)

### File-Based Routing
```
app/
├── _layout.tsx        # Root: AuthProvider, splash, navigation logic
├── onboarding.tsx     # Single-screen intro with Skia Orb animation
├── auth.tsx           # Google OAuth + magic link
├── profile-setup.tsx  # Profile completion after auth
└── (tabs)/
    ├── _layout.tsx    # Tab navigator (Home, Profile)
    ├── index.tsx      # Home screen
    └── profile.tsx    # User profile
```

### Path Aliases
```typescript
import { Brand } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
```

### Authentication Flow
1. **Onboarding** → Single-screen intro stored in AsyncStorage (`@forge/onboarding_complete`)
2. **Guest mode** → Unauthenticated users see tabs with sign-in prompts
3. **Auth** → Google OAuth or email magic link via Supabase
4. **Profile setup** → New users complete profile (checks `user_metadata.profile_complete`)
5. **Authenticated** → Full access

Key files:
- `contexts/AuthContext.tsx` - Session state, `useAuth()` hook
- `lib/supabase.ts` - Supabase client with AsyncStorage persistence
- `lib/storage.ts` - AsyncStorage helpers

Deep linking scheme: `forge://auth/callback`

### Design System
All in `constants/theme.ts`:
- `Brand.dark` (#0D0D0D) - Background
- `Brand.primary` (#CAFF00) - Lime accent
- `Brand.darkCard` (#1A1A1A) - Card backgrounds
- `Brand.darkCardBorder` (#2A2A2A) - Borders
- `Spacing` - xs(4), sm(8), md(16), lg(24), xl(32), xxl(48)
- `BorderRadius` - sm(8), md(12), lg(16), xl(24), full(9999)

### Skia Shader Animations
The `components/Orb.tsx` component uses `@shopify/react-native-skia` with GLSL shaders for GPU-accelerated visual effects:
- Uses `Skia.RuntimeEffect.Make()` for custom shader compilation
- Animated via `useClock()` and `useDerivedValue()` from reanimated
- Props: `hue`, `intensity` (SharedValue), `autoRotate`, `hueByIntensity`

### Supabase Backend
Environment variables in `.env`:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
