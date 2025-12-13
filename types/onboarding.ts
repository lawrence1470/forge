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

// Option configurations for UI
export const FITNESS_GOAL_OPTIONS: { value: FitnessGoal; label: string; icon: string }[] = [
  { value: 'build_muscle', label: 'BUILD MUSCLE', icon: '💪' },
  { value: 'lose_weight', label: 'LOSE WEIGHT', icon: '🔥' },
  { value: 'get_stronger', label: 'GET STRONGER', icon: '🏋️' },
  { value: 'stay_active', label: 'STAY ACTIVE', icon: '⚡' },
  { value: 'endurance', label: 'IMPROVE ENDURANCE', icon: '🫀' },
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

export const EQUIPMENT_OPTIONS: { value: Equipment; label: string; icon: string }[] = [
  { value: 'full_gym', label: 'FULL GYM', icon: '🏢' },
  { value: 'dumbbells', label: 'DUMBBELLS', icon: '🏋️' },
  { value: 'barbell', label: 'BARBELL & RACK', icon: '🔩' },
  { value: 'kettlebells', label: 'KETTLEBELLS', icon: '⚫' },
  { value: 'resistance_bands', label: 'BANDS', icon: '〰️' },
  { value: 'pullup_bar', label: 'PULL-UP BAR', icon: '📊' },
  { value: 'bodyweight', label: 'BODYWEIGHT', icon: '🙆' },
];

export const FOCUS_AREA_OPTIONS: { value: FocusArea; label: string; icon: string }[] = [
  { value: 'upper_body', label: 'UPPER BODY', icon: '💪' },
  { value: 'lower_body', label: 'LOWER BODY', icon: '🦵' },
  { value: 'core', label: 'CORE', icon: '🎯' },
  { value: 'full_body', label: 'FULL BODY', icon: '🏃' },
  { value: 'back', label: 'BACK', icon: '🔙' },
  { value: 'arms', label: 'ARMS', icon: '💪' },
  { value: 'chest', label: 'CHEST', icon: '🫁' },
  { value: 'shoulders', label: 'SHOULDERS', icon: '🤷' },
];

export const LIMITATION_OPTIONS: { value: Limitation; label: string; icon: string }[] = [
  { value: 'none', label: 'NO LIMITATIONS', icon: '✅' },
  { value: 'back', label: 'BACK ISSUES', icon: '🔙' },
  { value: 'knee', label: 'KNEE PROBLEMS', icon: '🦵' },
  { value: 'shoulder', label: 'SHOULDER INJURY', icon: '🤕' },
  { value: 'wrist', label: 'WRIST/HAND', icon: '✋' },
  { value: 'other', label: 'OTHER', icon: '📝' },
];
