// Onboarding Data Types

export type FitnessGoal =
  | 'build_muscle'
  | 'lose_weight'
  | 'get_stronger'
  | 'stay_active'
  | 'endurance';

export type ExperienceLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type WorkoutFrequency =
  | '2-3'
  | '4-5'
  | '6-7';

export type WorkoutDuration =
  | '30'
  | '45'
  | '60'
  | '90+';

export type AgeRange =
  | '18-24'
  | '25-34'
  | '35-44'
  | '45-54'
  | '55+';

export type Equipment =
  | 'full_gym'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebells'
  | 'resistance_bands'
  | 'pullup_bar'
  | 'bodyweight';

export type FocusArea =
  | 'upper_body'
  | 'lower_body'
  | 'core'
  | 'full_body'
  | 'back'
  | 'arms'
  | 'chest'
  | 'shoulders';

export type Limitation =
  | 'none'
  | 'back'
  | 'knee'
  | 'shoulder'
  | 'wrist'
  | 'other';

export type WeightUnit = 'lb' | 'kg';

export interface OnboardingData {
  // Tier 1: Essential
  fitnessGoal: FitnessGoal | null;
  experienceLevel: ExperienceLevel | null;
  workoutFrequency: WorkoutFrequency | null;

  // Tier 2: Valuable
  equipment: Equipment[];
  focusAreas: FocusArea[];
  workoutDuration: WorkoutDuration | null;

  // Tier 3: Optional
  ageRange: AgeRange | null;
  currentWeight: number | null;
  targetWeight: number | null;
  weightUnit: WeightUnit;
  limitations: Limitation[];
  limitationsOther: string;
}

export const DEFAULT_ONBOARDING_DATA: OnboardingData = {
  fitnessGoal: null,
  experienceLevel: null,
  workoutFrequency: null,
  equipment: [],
  focusAreas: [],
  workoutDuration: null,
  ageRange: null,
  currentWeight: null,
  targetWeight: null,
  weightUnit: 'lb',
  limitations: [],
  limitationsOther: '',
};

// Icon type for vector icons
export type IconName = keyof typeof import('@expo/vector-icons/Ionicons').default.glyphMap;

// Option configurations for UI
export const FITNESS_GOAL_OPTIONS: { value: FitnessGoal; label: string; icon: IconName }[] = [
  { value: 'build_muscle', label: 'BUILD MUSCLE', icon: 'barbell-outline' },
  { value: 'lose_weight', label: 'LOSE WEIGHT', icon: 'flame-outline' },
  { value: 'get_stronger', label: 'GET STRONGER', icon: 'fitness-outline' },
  { value: 'stay_active', label: 'STAY ACTIVE', icon: 'flash-outline' },
  { value: 'endurance', label: 'IMPROVE ENDURANCE', icon: 'heart-outline' },
];

export const EXPERIENCE_LEVEL_OPTIONS: { value: ExperienceLevel; label: string; description: string }[] = [
  { value: 'beginner', label: 'BEGINNER', description: 'New to working out' },
  { value: 'intermediate', label: 'INTERMEDIATE', description: '1-3 years experience' },
  { value: 'advanced', label: 'ADVANCED', description: '3+ years experience' },
];

export const AGE_RANGE_OPTIONS: { value: AgeRange; label: string }[] = [
  { value: '18-24', label: '18-24' },
  { value: '25-34', label: '25-34' },
  { value: '35-44', label: '35-44' },
  { value: '45-54', label: '45-54' },
  { value: '55+', label: '55+' },
];

export const WORKOUT_FREQUENCY_OPTIONS: { value: WorkoutFrequency; label: string; description: string }[] = [
  { value: '2-3', label: '2-3X', description: 'per week' },
  { value: '4-5', label: '4-5X', description: 'per week' },
  { value: '6-7', label: '6-7X', description: 'per week' },
];

export const WORKOUT_DURATION_OPTIONS: { value: WorkoutDuration; label: string }[] = [
  { value: '30', label: '30 MIN' },
  { value: '45', label: '45 MIN' },
  { value: '60', label: '60 MIN' },
  { value: '90+', label: '90+ MIN' },
];

export const EQUIPMENT_OPTIONS: { value: Equipment; label: string; icon: IconName }[] = [
  { value: 'full_gym', label: 'FULL GYM', icon: 'business-outline' },
  { value: 'dumbbells', label: 'DUMBBELLS', icon: 'barbell-outline' },
  { value: 'barbell', label: 'BARBELL & RACK', icon: 'fitness-outline' },
  { value: 'kettlebells', label: 'KETTLEBELLS', icon: 'disc-outline' },
  { value: 'resistance_bands', label: 'BANDS', icon: 'infinite-outline' },
  { value: 'pullup_bar', label: 'PULL-UP BAR', icon: 'remove-outline' },
  { value: 'bodyweight', label: 'BODYWEIGHT', icon: 'body-outline' },
];

export const FOCUS_AREA_OPTIONS: { value: FocusArea; label: string; icon: IconName }[] = [
  { value: 'upper_body', label: 'UPPER BODY', icon: 'body-outline' },
  { value: 'lower_body', label: 'LOWER BODY', icon: 'footsteps-outline' },
  { value: 'core', label: 'CORE', icon: 'radio-button-on-outline' },
  { value: 'full_body', label: 'FULL BODY', icon: 'accessibility-outline' },
  { value: 'back', label: 'BACK', icon: 'arrow-back-outline' },
  { value: 'arms', label: 'ARMS', icon: 'hand-left-outline' },
  { value: 'chest', label: 'CHEST', icon: 'shield-outline' },
  { value: 'shoulders', label: 'SHOULDERS', icon: 'man-outline' },
];

export const LIMITATION_OPTIONS: { value: Limitation; label: string; icon: IconName }[] = [
  { value: 'none', label: 'NO LIMITATIONS', icon: 'checkmark-circle-outline' },
  { value: 'back', label: 'BACK ISSUES', icon: 'body-outline' },
  { value: 'knee', label: 'KNEE PROBLEMS', icon: 'footsteps-outline' },
  { value: 'shoulder', label: 'SHOULDER INJURY', icon: 'alert-circle-outline' },
  { value: 'wrist', label: 'WRIST/HAND', icon: 'hand-left-outline' },
  { value: 'other', label: 'OTHER', icon: 'create-outline' },
];
