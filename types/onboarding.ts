// Onboarding Data Types
// Simplified to collect only data the workout engine needs

import { MuscleGroup } from './workout';

// ============================================
// CORE TYPES (Used by workout engine)
// ============================================

export type WorkoutDuration = '30' | '45' | '60' | '90+';

export type Equipment =
  | 'full_gym'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebells'
  | 'resistance_bands'
  | 'pullup_bar'
  | 'bodyweight';

// ============================================
// ONBOARDING DATA
// ============================================

export interface OnboardingData {
  equipment: Equipment[];
  focusAreas: MuscleGroup[];
  workoutDuration: WorkoutDuration | null;
}

export const DEFAULT_ONBOARDING_DATA: OnboardingData = {
  equipment: [],
  focusAreas: [],
  workoutDuration: null,
};

// ============================================
// UI CONFIGURATION
// ============================================

// Icon type for vector icons
export type IconName = keyof typeof import('@expo/vector-icons/Ionicons').default.glyphMap;

export const EQUIPMENT_OPTIONS: { value: Equipment; label: string; icon: IconName }[] = [
  { value: 'full_gym', label: 'FULL GYM', icon: 'business-outline' },
  { value: 'dumbbells', label: 'DUMBBELLS', icon: 'barbell-outline' },
  { value: 'barbell', label: 'BARBELL & RACK', icon: 'fitness-outline' },
  { value: 'kettlebells', label: 'KETTLEBELLS', icon: 'disc-outline' },
  { value: 'resistance_bands', label: 'BANDS', icon: 'infinite-outline' },
  { value: 'pullup_bar', label: 'PULL-UP BAR', icon: 'remove-outline' },
  { value: 'bodyweight', label: 'BODYWEIGHT', icon: 'body-outline' },
];

export const WORKOUT_DURATION_OPTIONS: { value: WorkoutDuration; label: string }[] = [
  { value: '30', label: '30 MIN' },
  { value: '45', label: '45 MIN' },
  { value: '60', label: '60 MIN' },
  { value: '90+', label: '90+ MIN' },
];

// Muscle group options for focus area selection
export const MUSCLE_GROUP_OPTIONS: { value: MuscleGroup; label: string; icon: IconName; category: 'upper' | 'lower' | 'core' }[] = [
  // Upper Body
  { value: 'chest', label: 'CHEST', icon: 'shield-outline', category: 'upper' },
  { value: 'back', label: 'BACK', icon: 'arrow-back-outline', category: 'upper' },
  { value: 'shoulders', label: 'SHOULDERS', icon: 'man-outline', category: 'upper' },
  { value: 'biceps', label: 'BICEPS', icon: 'hand-left-outline', category: 'upper' },
  { value: 'triceps', label: 'TRICEPS', icon: 'hand-right-outline', category: 'upper' },
  // Lower Body
  { value: 'quads', label: 'QUADS', icon: 'footsteps-outline', category: 'lower' },
  { value: 'hamstrings', label: 'HAMSTRINGS', icon: 'fitness-outline', category: 'lower' },
  { value: 'glutes', label: 'GLUTES', icon: 'body-outline', category: 'lower' },
  { value: 'calves', label: 'CALVES', icon: 'walk-outline', category: 'lower' },
  // Core
  { value: 'core', label: 'CORE', icon: 'radio-button-on-outline', category: 'core' },
];
