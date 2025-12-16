// Workout Engine Types
// Maps our onboarding data to ExerciseDB API and powers the muscle recovery engine

import { Equipment } from './onboarding';

// ============================================
// MUSCLE GROUPS (simplified for fatigue tracking)
// ============================================

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

// Map ExerciseDB's detailed muscles to our simplified groups
export const EXERCISEDB_MUSCLE_MAP: Record<string, MuscleGroup> = {
  // Chest
  'chest': 'chest',
  'pectorals': 'chest',

  // Back
  'back': 'back',
  'lats': 'back',
  'traps': 'back',
  'upper back': 'back',
  'lower back': 'back',
  'spine': 'back',
  'levator scapulae': 'back',
  'serratus anterior': 'back',

  // Shoulders
  'shoulders': 'shoulders',
  'deltoids': 'shoulders',
  'delts': 'shoulders',

  // Arms
  'biceps': 'biceps',
  'forearms': 'biceps',
  'triceps': 'triceps',

  // Legs
  'quadriceps': 'quads',
  'quads': 'quads',
  'hamstrings': 'hamstrings',
  'glutes': 'glutes',
  'calves': 'calves',
  'adductors': 'glutes',
  'abductors': 'glutes',
  'hip flexors': 'quads',

  // Core
  'abs': 'core',
  'abdominals': 'core',
  'obliques': 'core',
  'core': 'core',
};

// ============================================
// EQUIPMENT MAPPING
// ============================================

// Map our equipment options to ExerciseDB equipment values
export const EQUIPMENT_TO_EXERCISEDB: Record<Equipment, string[]> = {
  full_gym: [
    'barbell',
    'olympic barbell',
    'ez barbell',
    'dumbbell',
    'cable',
    'leverage machine',
    'smith machine',
    'kettlebell',
    'resistance band',
    'band',
    'body weight',
    'assisted',
    'medicine ball',
    'stability ball',
    'bosu ball',
    'roller',
    'rope',
    'weighted',
  ],
  dumbbells: ['dumbbell'],
  barbell: ['barbell', 'olympic barbell', 'ez barbell', 'trap bar'],
  kettlebells: ['kettlebell'],
  resistance_bands: ['resistance band', 'band'],
  pullup_bar: ['body weight', 'assisted'], // Pull-ups are bodyweight exercises
  bodyweight: ['body weight', 'assisted'],
};

// ============================================
// EXERCISE TYPES (from ExerciseDB)
// ============================================

export interface Exercise {
  id: string;
  name: string;
  gifUrl: string;
  targetMuscles: string[];
  secondaryMuscles: string[];
  bodyParts: string[];
  equipments: string[];
  instructions: string[];
}

// Simplified exercise for workout display
export interface WorkoutExercise {
  exerciseId: string;
  name: string;
  gifUrl: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: string;
}

// ============================================
// MUSCLE FATIGUE TRACKING
// ============================================

export interface MuscleState {
  muscleGroup: MuscleGroup;
  fatigue: number; // 0-100 (0 = fully recovered, 100 = maxed out)
  lastWorkedAt: Date | null;
  volumeLoad: number; // Accumulated volume (sets × reps × weight)
}

// Default recovery rates per muscle group (hours to full recovery)
export const MUSCLE_RECOVERY_HOURS: Record<MuscleGroup, number> = {
  chest: 72,      // 3 days
  back: 72,       // 3 days
  shoulders: 48,  // 2 days
  biceps: 48,     // 2 days
  triceps: 48,    // 2 days
  quads: 72,      // 3 days
  hamstrings: 72, // 3 days
  glutes: 72,     // 3 days
  calves: 48,     // 2 days
  core: 24,       // 1 day (recovers fastest)
};

// Fatigue added per set (adjustable based on intensity)
export const FATIGUE_PER_SET: Record<'light' | 'moderate' | 'heavy', number> = {
  light: 8,     // ~12 sets to max
  moderate: 12, // ~8 sets to max
  heavy: 16,    // ~6 sets to max
};

// ============================================
// WORKOUT LOGGING
// ============================================

export interface WorkoutSet {
  setNumber: number;
  reps: number;
  weight: number;
  weightUnit: 'lb' | 'kg';
  rpe?: number; // Rate of Perceived Exertion (1-10)
  isWarmup?: boolean;
  isDropSet?: boolean;
  isPR?: boolean; // Personal Record
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  primaryMuscle: MuscleGroup;
  sets: WorkoutSet[];
  notes?: string;
}

export interface WorkoutLog {
  id: string;
  userId: string;
  startedAt: Date;
  completedAt: Date | null;
  exercises: ExerciseLog[];
  totalVolume: number; // Total weight lifted (sets × reps × weight)
  duration: number; // Minutes
  notes?: string;
}

// ============================================
// WORKOUT GENERATION
// ============================================

export interface WorkoutPreferences {
  duration: number; // Minutes
  equipment: Equipment[];
  focusAreas: MuscleGroup[];
  excludedExercises?: string[];
  preferCompoundMovements?: boolean;
}

export interface GeneratedWorkout {
  exercises: WorkoutExercise[];
  targetMuscles: MuscleGroup[];
  estimatedDuration: number;
  estimatedVolume: number;
}

// ============================================
// PROGRESS TRACKING
// ============================================

export interface ExerciseProgress {
  exerciseId: string;
  exerciseName: string;
  history: {
    date: Date;
    bestSet: {
      weight: number;
      reps: number;
      estimated1RM: number; // Estimated one-rep max
    };
  }[];
  currentPR: {
    weight: number;
    reps: number;
    date: Date;
  } | null;
}

// Calculate estimated 1RM using Epley formula
export function calculateEstimated1RM(weight: number, reps: number): number {
  if (reps === 1) return weight;
  if (reps > 12) return weight * (1 + reps / 30); // Less accurate for high reps
  return Math.round(weight * (1 + reps / 30));
}

// Calculate current fatigue based on time since last workout
export function calculateCurrentFatigue(
  lastFatigue: number,
  lastWorkedAt: Date,
  muscleGroup: MuscleGroup
): number {
  const now = new Date();
  const hoursSinceWorked = (now.getTime() - lastWorkedAt.getTime()) / (1000 * 60 * 60);
  const recoveryHours = MUSCLE_RECOVERY_HOURS[muscleGroup];

  // Exponential decay: fatigue = initial * e^(-kt)
  // k = ln(2) / (recoveryHours / 2) so that fatigue halves every half the recovery time
  const decayRate = Math.log(2) / (recoveryHours / 2);
  const remainingFatigue = lastFatigue * Math.exp(-decayRate * hoursSinceWorked);

  return Math.max(0, Math.round(remainingFatigue));
}

// Get muscle groups sorted by freshness (lowest fatigue first)
export function getMusclesByFreshness(muscleStates: MuscleState[]): MuscleGroup[] {
  return [...muscleStates]
    .sort((a, b) => a.fatigue - b.fatigue)
    .map(state => state.muscleGroup);
}

// Check if a muscle is ready for training (fatigue < threshold)
export function isMuscleReady(fatigue: number, threshold: number = 30): boolean {
  return fatigue < threshold;
}
