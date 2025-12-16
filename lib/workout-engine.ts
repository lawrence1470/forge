// Workout Generation Engine
// Fitbod-style muscle recovery system with smart exercise selection

import { supabase } from './supabase';
import {
  getExercisesForEquipment,
  getCompoundExercises,
} from './exercisedb';
import {
  MuscleGroup,
  MuscleState,
  WorkoutExercise,
  GeneratedWorkout,
  WorkoutPreferences,
  FATIGUE_PER_SET,
  calculateCurrentFatigue,
  isMuscleReady,
} from '@/types/workout';

// ============================================
// MUSCLE STATE MANAGEMENT
// ============================================

// Fetch user's muscle states from Supabase
export async function getUserMuscleStates(userId: string): Promise<MuscleState[]> {
  const { data, error } = await supabase
    .from('user_muscle_state')
    .select('*')
    .eq('user_id', userId);

  if (error) throw error;

  return (data || []).map(row => ({
    muscleGroup: row.muscle_group as MuscleGroup,
    fatigue: row.fatigue,
    lastWorkedAt: row.last_worked_at ? new Date(row.last_worked_at) : null,
    volumeLoad: row.volume_load,
  }));
}

// Calculate current fatigue levels (with time decay)
export function calculateCurrentMuscleStates(
  rawStates: MuscleState[]
): MuscleState[] {
  return rawStates.map(state => {
    if (!state.lastWorkedAt) {
      return { ...state, fatigue: 0 };
    }

    const currentFatigue = calculateCurrentFatigue(
      state.fatigue,
      state.lastWorkedAt,
      state.muscleGroup
    );

    return { ...state, fatigue: currentFatigue };
  });
}

// Get muscles sorted by freshness (lowest fatigue first)
export function getFreshMuscles(
  states: MuscleState[],
  threshold: number = 30
): MuscleGroup[] {
  return states
    .filter(s => isMuscleReady(s.fatigue, threshold))
    .sort((a, b) => a.fatigue - b.fatigue)
    .map(s => s.muscleGroup);
}

// Update muscle fatigue after completing a workout
export async function updateMuscleFatigue(
  userId: string,
  muscleGroup: MuscleGroup,
  setsCompleted: number,
  intensity: 'light' | 'moderate' | 'heavy' = 'moderate',
  volumeAdded: number = 0
): Promise<void> {
  const fatigueAdded = setsCompleted * FATIGUE_PER_SET[intensity];

  const { error } = await supabase.rpc('update_muscle_fatigue', {
    p_user_id: userId,
    p_muscle_group: muscleGroup,
    p_fatigue_added: fatigueAdded,
    p_volume_added: volumeAdded,
  });

  if (error) throw error;
}

// ============================================
// WORKOUT GENERATION
// ============================================

interface MuscleAllocation {
  muscle: MuscleGroup;
  targetSets: number;
  exercises: WorkoutExercise[];
}

// Main workout generation function
export async function generateWorkout(
  userId: string,
  preferences: WorkoutPreferences
): Promise<GeneratedWorkout> {
  // 1. Get current muscle states
  const rawStates = await getUserMuscleStates(userId);
  const muscleStates = calculateCurrentMuscleStates(rawStates);

  // 2. Determine target muscles based on freshness and preferences
  const freshMuscles = getFreshMuscles(muscleStates, 30);
  const targetMuscles = selectTargetMuscles(
    freshMuscles,
    preferences.focusAreas,
    preferences.duration
  );

  // 3. Allocate sets per muscle group based on duration
  const allocations = allocateSetsToMuscles(targetMuscles, preferences.duration);

  // 4. Select exercises for each muscle group
  const exercisePool = await getExercisesForEquipment(
    preferences.equipment,
    undefined,
    100
  );

  const compoundExercises = await getCompoundExercises(preferences.equipment, 20);

  // 5. Build the workout
  const workout = buildWorkout(
    allocations,
    exercisePool,
    compoundExercises,
    preferences
  );

  return workout;
}

// Select which muscles to target based on freshness and focus areas
function selectTargetMuscles(
  freshMuscles: MuscleGroup[],
  focusAreas: MuscleGroup[],
  duration: number
): MuscleGroup[] {
  // Determine how many muscle groups to target based on duration
  const muscleCount = duration <= 30 ? 2 : duration <= 45 ? 3 : duration <= 60 ? 4 : 5;

  // Prioritize focus areas that are fresh
  const prioritized = focusAreas.filter(m => freshMuscles.includes(m));

  // Fill remaining slots with other fresh muscles
  const remaining = freshMuscles.filter(m => !prioritized.includes(m));

  return [...prioritized, ...remaining].slice(0, muscleCount);
}

// Allocate number of sets per muscle group
function allocateSetsToMuscles(
  muscles: MuscleGroup[],
  duration: number
): MuscleAllocation[] {
  // Estimate ~2.5 minutes per set (including rest)
  const totalSets = Math.floor(duration / 2.5);
  const setsPerMuscle = Math.floor(totalSets / muscles.length);

  return muscles.map(muscle => ({
    muscle,
    targetSets: setsPerMuscle,
    exercises: [],
  }));
}

// Build the final workout with selected exercises
function buildWorkout(
  allocations: MuscleAllocation[],
  exercisePool: WorkoutExercise[],
  compoundExercises: WorkoutExercise[],
  preferences: WorkoutPreferences
): GeneratedWorkout {
  const selectedExercises: WorkoutExercise[] = [];
  const usedExerciseIds = new Set<string>();

  // Exclude user's excluded exercises
  const excluded = new Set(preferences.excludedExercises || []);

  for (const allocation of allocations) {
    const { muscle, targetSets } = allocation;

    // Calculate exercises needed (~3-4 sets per exercise)
    const exercisesNeeded = Math.ceil(targetSets / 3.5);

    // Try to include compound movements first if preferred
    if (preferences.preferCompoundMovements !== false) {
      const compounds = compoundExercises.filter(
        ex =>
          (ex.primaryMuscle === muscle || ex.secondaryMuscles.includes(muscle)) &&
          !usedExerciseIds.has(ex.exerciseId) &&
          !excluded.has(ex.exerciseId)
      );

      for (const ex of compounds.slice(0, 1)) {
        selectedExercises.push(ex);
        usedExerciseIds.add(ex.exerciseId);
      }
    }

    // Fill with isolation/targeted exercises
    const targeted = exercisePool.filter(
      ex =>
        ex.primaryMuscle === muscle &&
        !usedExerciseIds.has(ex.exerciseId) &&
        !excluded.has(ex.exerciseId)
    );

    for (const ex of targeted) {
      if (selectedExercises.filter(e => e.primaryMuscle === muscle).length >= exercisesNeeded) {
        break;
      }
      selectedExercises.push(ex);
      usedExerciseIds.add(ex.exerciseId);
    }
  }

  // Calculate estimates
  const targetMuscles = [...new Set(allocations.map(a => a.muscle))];

  return {
    exercises: selectedExercises,
    targetMuscles,
    estimatedDuration: selectedExercises.length * 8, // ~8 min per exercise
    estimatedVolume: 0, // Will be calculated after user logs weights
  };
}

// ============================================
// SMART RECOMMENDATIONS
// ============================================

// Get recommended weights/reps based on history
export async function getExerciseRecommendation(
  userId: string,
  exerciseId: string
): Promise<{ weight: number; reps: number; sets: number } | null> {
  const { data, error } = await supabase
    .from('exercise_history')
    .select('best_weight, best_reps_at_weight')
    .eq('user_id', userId)
    .eq('exercise_id', exerciseId)
    .single();

  if (error || !data) return null;

  // Recommend slightly below PR for working sets
  return {
    weight: Math.round(data.best_weight * 0.85), // 85% of best
    reps: data.best_reps_at_weight,
    sets: 3,
  };
}

// Suggest progressive overload
export async function suggestProgression(
  userId: string,
  exerciseId: string,
  lastWeight: number,
  lastReps: number
): Promise<{ weight: number; reps: number; message: string }> {
  // Simple progression: if completed 10+ reps, increase weight
  if (lastReps >= 10) {
    return {
      weight: Math.round(lastWeight * 1.05), // 5% increase
      reps: 8,
      message: 'Nice work! Try adding a bit more weight this time.',
    };
  }

  // If under 6 reps, reduce weight
  if (lastReps < 6) {
    return {
      weight: Math.round(lastWeight * 0.95), // 5% decrease
      reps: 8,
      message: 'Let\'s dial back slightly for better form.',
    };
  }

  // Otherwise, try to add a rep
  return {
    weight: lastWeight,
    reps: lastReps + 1,
    message: 'Push for one more rep this time!',
  };
}

// ============================================
// WORKOUT LOGGING
// ============================================

// Create a new workout session
export async function startWorkout(userId: string): Promise<string> {
  const { data, error } = await supabase
    .from('workouts')
    .insert({ user_id: userId })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

// Complete a workout and update muscle states
export async function completeWorkout(
  workoutId: string,
  userId: string,
  musclesFatigued: Map<MuscleGroup, { sets: number; volume: number }>
): Promise<void> {
  // Calculate total volume
  let totalVolume = 0;
  for (const { volume } of musclesFatigued.values()) {
    totalVolume += volume;
  }

  // Update workout record
  const { error: workoutError } = await supabase
    .from('workouts')
    .update({
      completed_at: new Date().toISOString(),
      total_volume: totalVolume,
    })
    .eq('id', workoutId);

  if (workoutError) throw workoutError;

  // Update muscle fatigue for each worked muscle
  for (const [muscle, data] of musclesFatigued) {
    await updateMuscleFatigue(userId, muscle, data.sets, 'moderate', data.volume);
  }
}

// Log a set and check for PRs
export async function logSet(
  userId: string,
  exerciseLogId: string,
  workoutId: string,
  exerciseId: string,
  exerciseName: string,
  setNumber: number,
  weight: number,
  reps: number,
  weightUnit: 'lb' | 'kg' = 'lb'
): Promise<{ isPR: boolean }> {
  // Check for PR
  const { data: isPR } = await supabase.rpc('check_and_update_pr', {
    p_user_id: userId,
    p_exercise_id: exerciseId,
    p_exercise_name: exerciseName,
    p_weight: weight,
    p_reps: reps,
    p_weight_unit: weightUnit,
    p_workout_id: workoutId,
  });

  // Insert the set
  const { error } = await supabase.from('sets').insert({
    exercise_log_id: exerciseLogId,
    user_id: userId,
    set_number: setNumber,
    reps,
    weight,
    weight_unit: weightUnit,
    is_pr: isPR || false,
  });

  if (error) throw error;

  return { isPR: isPR || false };
}
