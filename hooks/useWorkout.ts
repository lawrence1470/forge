// Workout Hooks
// React hooks for the workout engine

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  getUserMuscleStates,
  calculateCurrentMuscleStates,
  getFreshMuscles,
  generateWorkout,
  startWorkout,
  completeWorkout,
  logSet,
  getExerciseRecommendation,
} from '@/lib/workout-engine';
import {
  MuscleGroup,
  MuscleState,
  WorkoutExercise,
  GeneratedWorkout,
  WorkoutPreferences,
  WorkoutSet,
} from '@/types/workout';
import { supabase } from '@/lib/supabase';

// ============================================
// MUSCLE STATE HOOK
// ============================================

export function useMuscleStates() {
  const { session } = useAuth();
  const [muscleStates, setMuscleStates] = useState<MuscleState[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!session?.user?.id) return;

    try {
      setIsLoading(true);
      const raw = await getUserMuscleStates(session.user.id);
      const current = calculateCurrentMuscleStates(raw);
      setMuscleStates(current);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load muscle states'));
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const freshMuscles = getFreshMuscles(muscleStates);

  return {
    muscleStates,
    freshMuscles,
    isLoading,
    error,
    refresh,
  };
}

// ============================================
// WORKOUT GENERATION HOOK
// ============================================

export function useWorkoutGenerator() {
  const { session } = useAuth();
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const generate = useCallback(
    async (preferences: WorkoutPreferences) => {
      if (!session?.user?.id) return null;

      try {
        setIsGenerating(true);
        setError(null);
        const generated = await generateWorkout(session.user.id, preferences);
        setWorkout(generated);
        return generated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to generate workout'));
        return null;
      } finally {
        setIsGenerating(false);
      }
    },
    [session?.user?.id]
  );

  const clear = useCallback(() => {
    setWorkout(null);
    setError(null);
  }, []);

  return {
    workout,
    isGenerating,
    error,
    generate,
    clear,
  };
}

// ============================================
// ACTIVE WORKOUT HOOK
// ============================================

interface ActiveExercise {
  exercise: WorkoutExercise;
  sets: WorkoutSet[];
  exerciseLogId?: string;
}

interface ActiveWorkoutState {
  workoutId: string | null;
  exercises: ActiveExercise[];
  currentExerciseIndex: number;
  isActive: boolean;
  startedAt: Date | null;
}

export function useActiveWorkout() {
  const { session } = useAuth();
  const [state, setState] = useState<ActiveWorkoutState>({
    workoutId: null,
    exercises: [],
    currentExerciseIndex: 0,
    isActive: false,
    startedAt: null,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Start a new workout session
  const start = useCallback(
    async (exercises: WorkoutExercise[]) => {
      if (!session?.user?.id) return;

      try {
        setIsLoading(true);
        const workoutId = await startWorkout(session.user.id);

        // Create exercise logs for each exercise
        const activeExercises: ActiveExercise[] = [];

        for (let i = 0; i < exercises.length; i++) {
          const ex = exercises[i];

          const { data, error } = await supabase
            .from('exercise_logs')
            .insert({
              workout_id: workoutId,
              user_id: session.user.id,
              exercise_id: ex.exerciseId,
              exercise_name: ex.name,
              primary_muscle: ex.primaryMuscle,
              secondary_muscles: ex.secondaryMuscles,
              order_index: i,
            })
            .select('id')
            .single();

          if (error) throw error;

          activeExercises.push({
            exercise: ex,
            sets: [],
            exerciseLogId: data.id,
          });
        }

        setState({
          workoutId,
          exercises: activeExercises,
          currentExerciseIndex: 0,
          isActive: true,
          startedAt: new Date(),
        });
      } catch (err) {
        console.error('Failed to start workout:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user?.id]
  );

  // Log a set for the current exercise
  const addSet = useCallback(
    async (weight: number, reps: number, weightUnit: 'lb' | 'kg' = 'lb') => {
      if (!session?.user?.id || !state.workoutId || !state.isActive) return null;

      const current = state.exercises[state.currentExerciseIndex];
      if (!current?.exerciseLogId) return null;

      const setNumber = current.sets.length + 1;

      try {
        const { isPR } = await logSet(
          session.user.id,
          current.exerciseLogId,
          state.workoutId,
          current.exercise.exerciseId,
          current.exercise.name,
          setNumber,
          weight,
          reps,
          weightUnit
        );

        const newSet: WorkoutSet = {
          setNumber,
          reps,
          weight,
          weightUnit,
          isPR,
        };

        setState(prev => {
          const newExercises = [...prev.exercises];
          newExercises[prev.currentExerciseIndex] = {
            ...current,
            sets: [...current.sets, newSet],
          };
          return { ...prev, exercises: newExercises };
        });

        return { isPR };
      } catch (err) {
        console.error('Failed to log set:', err);
        return null;
      }
    },
    [session?.user?.id, state]
  );

  // Move to next exercise
  const nextExercise = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentExerciseIndex: Math.min(
        prev.currentExerciseIndex + 1,
        prev.exercises.length - 1
      ),
    }));
  }, []);

  // Move to previous exercise
  const prevExercise = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentExerciseIndex: Math.max(prev.currentExerciseIndex - 1, 0),
    }));
  }, []);

  // Complete the workout
  const finish = useCallback(async () => {
    if (!session?.user?.id || !state.workoutId || !state.isActive) return;

    try {
      setIsLoading(true);

      // Calculate fatigue per muscle
      const musclesFatigued = new Map<MuscleGroup, { sets: number; volume: number }>();

      for (const ex of state.exercises) {
        const muscle = ex.exercise.primaryMuscle;
        const current = musclesFatigued.get(muscle) || { sets: 0, volume: 0 };

        const sets = ex.sets.length;
        const volume = ex.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);

        musclesFatigued.set(muscle, {
          sets: current.sets + sets,
          volume: current.volume + volume,
        });

        // Also count secondary muscles (at 50% fatigue)
        for (const secondary of ex.exercise.secondaryMuscles) {
          const curr = musclesFatigued.get(secondary) || { sets: 0, volume: 0 };
          musclesFatigued.set(secondary, {
            sets: curr.sets + Math.floor(sets * 0.5),
            volume: curr.volume + Math.floor(volume * 0.5),
          });
        }
      }

      await completeWorkout(state.workoutId, session.user.id, musclesFatigued);

      setState({
        workoutId: null,
        exercises: [],
        currentExerciseIndex: 0,
        isActive: false,
        startedAt: null,
      });
    } catch (err) {
      console.error('Failed to complete workout:', err);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.id, state]);

  // Cancel workout (delete without saving)
  const cancel = useCallback(async () => {
    if (!state.workoutId) return;

    try {
      await supabase.from('workouts').delete().eq('id', state.workoutId);
    } catch (err) {
      console.error('Failed to cancel workout:', err);
    }

    setState({
      workoutId: null,
      exercises: [],
      currentExerciseIndex: 0,
      isActive: false,
      startedAt: null,
    });
  }, [state.workoutId]);

  const currentExercise = state.exercises[state.currentExerciseIndex] || null;
  const isFirstExercise = state.currentExerciseIndex === 0;
  const isLastExercise = state.currentExerciseIndex === state.exercises.length - 1;

  return {
    ...state,
    currentExercise,
    isFirstExercise,
    isLastExercise,
    isLoading,
    start,
    addSet,
    nextExercise,
    prevExercise,
    finish,
    cancel,
  };
}

// ============================================
// EXERCISE RECOMMENDATION HOOK
// ============================================

export function useExerciseRecommendation(exerciseId: string) {
  const { session } = useAuth();
  const [recommendation, setRecommendation] = useState<{
    weight: number;
    reps: number;
    sets: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id || !exerciseId) {
      setIsLoading(false);
      return;
    }

    getExerciseRecommendation(session.user.id, exerciseId)
      .then(setRecommendation)
      .finally(() => setIsLoading(false));
  }, [session?.user?.id, exerciseId]);

  return { recommendation, isLoading };
}

// ============================================
// PERSONAL RECORDS HOOK
// ============================================

interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  estimated1RM: number;
  achievedAt: Date;
}

export function usePersonalRecords() {
  const { session } = useAuth();
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!session?.user?.id) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('personal_records')
        .select('*')
        .eq('user_id', session.user.id)
        .order('achieved_at', { ascending: false });

      if (error) throw error;

      setRecords(
        (data || []).map(row => ({
          exerciseId: row.exercise_id,
          exerciseName: row.exercise_name,
          weight: row.weight,
          reps: row.reps,
          estimated1RM: row.estimated_1rm,
          achievedAt: new Date(row.achieved_at),
        }))
      );
    } catch (err) {
      console.error('Failed to load PRs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { records, isLoading, refresh };
}
