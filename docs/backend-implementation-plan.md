# Backend Implementation Plan: Training Cycles System

> Comprehensive plan for implementing periodized training cycles in Forge's workout engine.

---

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FORGE TRAINING CYCLES SYSTEM                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                  │
│  │  ONBOARDING  │───▶│ INIT CYCLE   │───▶│ ACTIVE CYCLE │                  │
│  │  Complete    │    │ (Week 1)     │    │ In Progress  │                  │
│  └──────────────┘    └──────────────┘    └──────┬───────┘                  │
│                                                  │                          │
│          ┌───────────────────────────────────────┼───────────────┐          │
│          ▼                                       ▼               ▼          │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌────────┐   │
│  │   GENERATE   │───▶│   LOG SETS   │───▶│   UPDATE     │───▶│ WEEK   │   │
│  │   WORKOUT    │    │   & REPS     │    │   VOLUME     │    │ +1?    │   │
│  └──────────────┘    └──────────────┘    └──────────────┘    └───┬────┘   │
│          ▲                                                       │         │
│          │                                                       ▼         │
│          │                                              ┌──────────────┐   │
│          │◀─────────────────────────────────────────────│ WEEK < 4?   │   │
│          │              (Continue Cycle)                │    YES      │   │
│          │                                              └──────────────┘   │
│          │                                                       │ NO      │
│          │                                                       ▼         │
│          │                                              ┌──────────────┐   │
│          └◀─────────────────────────────────────────────│ NEW CYCLE   │   │
│                         (Start Cycle N+1)               │ +5% Weights  │   │
│                                                         └──────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Table of Contents
1. [Database Schema](#database-schema)
2. [TypeScript Types](#typescript-types)
3. [Core Services](#core-services)
4. [Integration Points](#integration-points)
5. [Implementation Order](#implementation-order)
6. [Edge Cases](#edge-cases)

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE SCHEMA                                   │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │     auth.users      │
    │   (Supabase Auth)   │
    │─────────────────────│
    │ PK │ id (UUID)      │
    │    │ email          │
    └──────────┬──────────┘
               │
               │ 1:N
               ▼
    ┌─────────────────────┐         ┌─────────────────────┐
    │   training_cycles   │ 1:N     │ weekly_volume_targets│
    │─────────────────────│────────▶│─────────────────────│
    │ PK │ id             │         │ PK │ id             │
    │ FK │ user_id        │         │ FK │ cycle_id       │
    │    │ cycle_number   │         │    │ week_number    │
    │    │ current_week   │         │    │ muscle_group   │
    │    │ current_phase  │         │    │ target_sets    │
    │    │ base_volume    │         │    │ completed_sets │
    │    │ started_at     │         │    │ target_intensity│
    │    │ ends_at        │         └─────────────────────┘
    │    │ completed_at   │
    └──────────┬──────────┘
               │
               │ 1:N
               ▼
    ┌─────────────────────┐
    │  cycle_progressions │
    │─────────────────────│
    │ PK │ id             │
    │ FK │ user_id        │
    │ FK │ cycle_id       │
    │    │ exercise_id    │
    │    │ starting_weight│
    │    │ ending_weight  │
    │    │ weight_increase│
    └─────────────────────┘


                    ┌─────────────────────────────────────┐
                    │        RELATIONSHIP SUMMARY         │
                    ├─────────────────────────────────────┤
                    │  User ──1:N──▶ Training Cycles      │
                    │  Cycle ──1:N──▶ Weekly Targets      │
                    │  Cycle ──1:N──▶ Progressions        │
                    │  Cycle ──1:1──▶ Active (unique idx) │
                    └─────────────────────────────────────┘
```

### New Tables

#### 1. `training_cycles`

Tracks 4-week mesocycles for each user.

```sql
CREATE TABLE training_cycles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_number INTEGER NOT NULL CHECK (cycle_number > 0),

  -- Timing
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ NOT NULL,
  current_week INTEGER NOT NULL DEFAULT 1 CHECK (current_week >= 1 AND current_week <= 4),
  current_phase TEXT NOT NULL CHECK (current_phase IN ('build', 'peak', 'deload')),

  -- Configuration
  base_volume INTEGER NOT NULL DEFAULT 12, -- Starting sets/muscle/week
  intensity_modifier DECIMAL NOT NULL DEFAULT 1.0,
  split_type TEXT NOT NULL DEFAULT 'upper_lower', -- upper_lower, push_pull_legs, etc.

  -- Status
  completed_at TIMESTAMPTZ,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(user_id, cycle_number)
);

CREATE INDEX idx_training_cycles_user ON training_cycles(user_id);
CREATE INDEX idx_training_cycles_active ON training_cycles(user_id, completed_at)
  WHERE completed_at IS NULL;
```

#### 2. `weekly_volume_targets`

Weekly volume targets per muscle group within a cycle.

```sql
CREATE TABLE weekly_volume_targets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cycle_id UUID NOT NULL REFERENCES training_cycles(id) ON DELETE CASCADE,
  week_number INTEGER NOT NULL CHECK (week_number >= 1 AND week_number <= 4),
  muscle_group muscle_group NOT NULL,

  -- Targets
  target_sets INTEGER NOT NULL CHECK (target_sets > 0),
  completed_sets INTEGER NOT NULL DEFAULT 0,
  target_intensity DECIMAL NOT NULL CHECK (target_intensity >= 0.60 AND target_intensity <= 0.90),

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(cycle_id, week_number, muscle_group)
);

CREATE INDEX idx_weekly_targets_cycle ON weekly_volume_targets(cycle_id);
CREATE INDEX idx_weekly_targets_week ON weekly_volume_targets(cycle_id, week_number);
```

#### 3. `cycle_progressions`

Tracks strength gains between cycles.

```sql
CREATE TABLE cycle_progressions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_id UUID NOT NULL REFERENCES training_cycles(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,

  -- Progression data
  starting_weight NUMERIC NOT NULL,
  ending_weight NUMERIC NOT NULL,
  weight_unit weight_unit NOT NULL DEFAULT 'lb',
  weight_increase NUMERIC NOT NULL,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(cycle_id, exercise_id)
);

CREATE INDEX idx_cycle_progressions_user ON cycle_progressions(user_id);
CREATE INDEX idx_cycle_progressions_cycle ON cycle_progressions(cycle_id);
```

### Migration File

Create: `supabase/migrations/20241216_training_cycles.sql`

```sql
-- Add new tables (see above)

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE training_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_volume_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_progressions ENABLE ROW LEVEL SECURITY;

-- Users can only see/modify their own cycles
CREATE POLICY "Users can view own cycles"
  ON training_cycles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cycles"
  ON training_cycles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cycles"
  ON training_cycles FOR UPDATE
  USING (auth.uid() = user_id);

-- Weekly targets inherit from cycles
CREATE POLICY "Users can view own targets"
  ON weekly_volume_targets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM training_cycles
      WHERE id = cycle_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own targets"
  ON weekly_volume_targets FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM training_cycles
      WHERE id = cycle_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own targets"
  ON weekly_volume_targets FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM training_cycles
      WHERE id = cycle_id AND user_id = auth.uid()
    )
  );

-- Cycle progressions
CREATE POLICY "Users can view own progressions"
  ON cycle_progressions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progressions"
  ON cycle_progressions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to initialize first training cycle after onboarding
CREATE OR REPLACE FUNCTION initialize_first_training_cycle(
  p_user_id UUID,
  p_base_volume INTEGER DEFAULT 12,
  p_split_type TEXT DEFAULT 'upper_lower'
)
RETURNS UUID AS $$
DECLARE
  v_cycle_id UUID;
  v_week INTEGER;
  v_muscle muscle_group;
  v_target_sets INTEGER;
  v_intensity DECIMAL;
BEGIN
  -- Create cycle
  INSERT INTO training_cycles (
    user_id,
    cycle_number,
    started_at,
    ends_at,
    current_week,
    current_phase,
    base_volume,
    split_type
  )
  VALUES (
    p_user_id,
    1,
    now(),
    now() + INTERVAL '28 days',
    1,
    'build',
    p_base_volume,
    p_split_type
  )
  RETURNING id INTO v_cycle_id;

  -- Create weekly targets for all muscle groups
  FOR v_week IN 1..4 LOOP
    -- Determine sets and intensity for this week
    CASE v_week
      WHEN 1 THEN
        v_target_sets := 3;
        v_intensity := 0.725; -- 70-75% avg
      WHEN 2 THEN
        v_target_sets := 4;
        v_intensity := 0.775; -- 75-80% avg
      WHEN 3 THEN
        v_target_sets := 5;
        v_intensity := 0.825; -- 80-85% avg
      WHEN 4 THEN
        v_target_sets := 2;
        v_intensity := 0.625; -- 60-65% avg (deload)
    END CASE;

    -- Create targets for each muscle group
    FOREACH v_muscle IN ARRAY ARRAY['chest', 'back', 'shoulders', 'biceps', 'triceps',
                                     'quads', 'hamstrings', 'glutes', 'calves', 'core']::muscle_group[] LOOP
      INSERT INTO weekly_volume_targets (
        cycle_id,
        week_number,
        muscle_group,
        target_sets,
        target_intensity
      )
      VALUES (
        v_cycle_id,
        v_week,
        v_muscle,
        v_target_sets,
        v_intensity
      );
    END LOOP;
  END LOOP;

  RETURN v_cycle_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to advance cycle week
CREATE OR REPLACE FUNCTION advance_cycle_week(p_cycle_id UUID)
RETURNS void AS $$
DECLARE
  v_current_week INTEGER;
  v_new_phase TEXT;
BEGIN
  SELECT current_week INTO v_current_week
  FROM training_cycles
  WHERE id = p_cycle_id;

  IF v_current_week >= 4 THEN
    RAISE EXCEPTION 'Cycle is already at week 4. Complete the cycle instead.';
  END IF;

  -- Determine new phase
  v_new_phase := CASE v_current_week + 1
    WHEN 1, 2 THEN 'build'
    WHEN 3 THEN 'peak'
    WHEN 4 THEN 'deload'
  END;

  UPDATE training_cycles
  SET
    current_week = v_current_week + 1,
    current_phase = v_new_phase,
    updated_at = now()
  WHERE id = p_cycle_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to complete cycle and start new one
CREATE OR REPLACE FUNCTION complete_cycle_and_start_new(
  p_user_id UUID,
  p_old_cycle_id UUID
)
RETURNS UUID AS $$
DECLARE
  v_old_cycle_number INTEGER;
  v_new_cycle_id UUID;
  v_base_volume INTEGER;
  v_split_type TEXT;
BEGIN
  -- Get old cycle info
  SELECT cycle_number, base_volume, split_type
  INTO v_old_cycle_number, v_base_volume, v_split_type
  FROM training_cycles
  WHERE id = p_old_cycle_id AND user_id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Cycle not found';
  END IF;

  -- Mark old cycle complete
  UPDATE training_cycles
  SET completed_at = now(), updated_at = now()
  WHERE id = p_old_cycle_id;

  -- Create new cycle with progressive overload
  v_new_cycle_id := initialize_first_training_cycle(
    p_user_id,
    v_base_volume, -- Keep same volume structure
    v_split_type
  );

  -- Update new cycle number
  UPDATE training_cycles
  SET cycle_number = v_old_cycle_number + 1
  WHERE id = v_new_cycle_id;

  RETURN v_new_cycle_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment completed sets for a muscle
CREATE OR REPLACE FUNCTION increment_weekly_volume(
  p_cycle_id UUID,
  p_muscle_group muscle_group,
  p_sets_completed INTEGER
)
RETURNS void AS $$
DECLARE
  v_current_week INTEGER;
BEGIN
  SELECT current_week INTO v_current_week
  FROM training_cycles
  WHERE id = p_cycle_id;

  UPDATE weekly_volume_targets
  SET completed_sets = completed_sets + p_sets_completed
  WHERE cycle_id = p_cycle_id
    AND week_number = v_current_week
    AND muscle_group = p_muscle_group;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Updated at trigger
CREATE TRIGGER update_training_cycles_updated_at
  BEFORE UPDATE ON training_cycles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_weekly_volume_targets_updated_at
  BEFORE UPDATE ON weekly_volume_targets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## TypeScript Types

### Cycle State Machine

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TRAINING CYCLE STATE MACHINE                         │
└─────────────────────────────────────────────────────────────────────────────┘

      WEEK 1 (BUILD)         WEEK 2 (BUILD)         WEEK 3 (PEAK)          WEEK 4 (DELOAD)
    ┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
    │ 3 sets/muscle│  7d   │ 4 sets/muscle│  7d   │ 5 sets/muscle│  7d   │ 2 sets/muscle│
    │ 70-75% 1RM   │──────▶│ 75-80% 1RM   │──────▶│ 80-85% 1RM   │──────▶│ 60-65% 1RM   │
    │ 8-12 reps    │       │ 8-10 reps    │       │ 6-10 reps    │       │ 10-15 reps   │
    └──────────────┘       └──────────────┘       └──────────────┘       └──────┬───────┘
           │                      │                      │                      │
           ▼                      ▼                      ▼                      ▼
    ╔══════════════╗       ╔══════════════╗       ╔══════════════╗       ╔══════════════╗
    ║   FATIGUE    ║       ║   FATIGUE    ║       ║   FATIGUE    ║       ║   RECOVERY   ║
    ║    ████░░    ║       ║   █████░░    ║       ║   ███████░   ║       ║    ██░░░░    ║
    ║     40%      ║       ║     60%      ║       ║     85%      ║       ║     20%      ║
    ╚══════════════╝       ╚══════════════╝       ╚══════════════╝       ╚══════════════╝


                              ┌──────────────────────┐
                              │    CYCLE COMPLETE    │
                              │    Start Cycle N+1   │
                              │   +5% Starting Wts   │
                              └──────────────────────┘
                                         ▲
                                         │
                    ┌────────────────────┴────────────────────┐
                    │                                         │
              ┌─────┴─────┐                             ┌─────┴─────┐
              │  Week 4   │                             │  7 days   │
              │ Complete  │                             │  elapsed  │
              └───────────┘                             └───────────┘


    ┌─────────────────────────────────────────────────────────────────┐
    │                     PHASE CONFIGURATION                         │
    ├──────────┬───────────┬────────────┬──────────┬─────────────────┤
    │  Week    │  Phase    │  Sets/Musc │ Intensity│  Rep Range      │
    ├──────────┼───────────┼────────────┼──────────┼─────────────────┤
    │    1     │  BUILD    │     3      │  70-75%  │    8-12         │
    │    2     │  BUILD    │     4      │  75-80%  │    8-10         │
    │    3     │  PEAK     │     5      │  80-85%  │    6-10         │
    │    4     │  DELOAD   │     2      │  60-65%  │   10-15         │
    └──────────┴───────────┴────────────┴──────────┴─────────────────┘
```

Add to `types/workout.ts`:

```typescript
// ============================================
// TRAINING CYCLE TYPES
// ============================================

export type CyclePhase = 'build' | 'peak' | 'deload';
export type SplitType = 'upper_lower' | 'push_pull_legs' | 'full_body' | 'bro_split';

export interface TrainingCycle {
  id: string;
  userId: string;
  cycleNumber: number;

  // Timing
  startedAt: Date;
  endsAt: Date;
  currentWeek: number;
  currentPhase: CyclePhase;

  // Configuration
  baseVolume: number;
  intensityModifier: number;
  splitType: SplitType;

  // Status
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WeeklyVolumeTarget {
  id: string;
  cycleId: string;
  weekNumber: number;
  muscleGroup: MuscleGroup;
  targetSets: number;
  completedSets: number;
  targetIntensity: number;
}

export interface CycleProgression {
  id: string;
  userId: string;
  cycleId: string;
  exerciseId: string;
  exerciseName: string;
  startingWeight: number;
  endingWeight: number;
  weightUnit: 'lb' | 'kg';
  weightIncrease: number;
  createdAt: Date;
}

// Phase configuration
export interface PhaseConfig {
  phase: CyclePhase;
  targetSetsPerMuscle: number;
  intensityRange: { min: number; max: number };
  repRange: { min: number; max: number };
  description: string;
}

export const PHASE_CONFIGS: Record<number, PhaseConfig> = {
  1: {
    phase: 'build',
    targetSetsPerMuscle: 3,
    intensityRange: { min: 0.70, max: 0.75 },
    repRange: { min: 8, max: 12 },
    description: 'Ease in, establish baseline',
  },
  2: {
    phase: 'build',
    targetSetsPerMuscle: 4,
    intensityRange: { min: 0.75, max: 0.80 },
    repRange: { min: 8, max: 10 },
    description: 'Increase volume',
  },
  3: {
    phase: 'peak',
    targetSetsPerMuscle: 5,
    intensityRange: { min: 0.80, max: 0.85 },
    repRange: { min: 6, max: 10 },
    description: 'Maximum productive volume',
  },
  4: {
    phase: 'deload',
    targetSetsPerMuscle: 2,
    intensityRange: { min: 0.60, max: 0.65 },
    repRange: { min: 10, max: 15 },
    description: 'Recovery & supercompensation',
  },
};

export interface CycleSummary {
  cycle: TrainingCycle;
  volumeCompletion: Map<MuscleGroup, { target: number; completed: number }>;
  strengthGains: CycleProgression[];
  prCount: number;
  weeksSummary: WeeklySummary[];
}

export interface WeeklySummary {
  weekNumber: number;
  volumeCompletion: number; // Percentage
  workoutsCompleted: number;
  totalVolume: number;
}
```

---

## Core Services

### Service Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SERVICE LAYER ARCHITECTURE                         │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌─────────────────┐
                              │   React Hooks   │
                              │  (useWorkout)   │
                              └────────┬────────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    ▼                  ▼                  ▼
           ┌───────────────┐  ┌───────────────┐  ┌───────────────┐
           │cycle-service.ts│  │workout-engine │  │ exercisedb.ts │
           │               │  │     .ts       │  │               │
           │ • getActive   │  │ • generate    │  │ • getExercises│
           │ • initFirst   │  │ • complete    │  │ • getCompound │
           │ • advance     │  │ • logSet      │  │ • filter      │
           │ • complete    │  │ • recommend   │  │               │
           └───────┬───────┘  └───────┬───────┘  └───────┬───────┘
                   │                  │                  │
                   └──────────────────┼──────────────────┘
                                      │
                              ┌───────▼───────┐
                              │   supabase.ts │
                              │  (DB Client)  │
                              └───────┬───────┘
                                      │
                              ┌───────▼───────┐
                              │   Supabase    │
                              │   Postgres    │
                              └───────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                      WORKOUT GENERATION FLOW                                │
└─────────────────────────────────────────────────────────────────────────────┘

    User Taps                                                    Generated
    "Start Workout"                                              Workout
         │                                                          ▲
         ▼                                                          │
    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌──┴──────┐
    │ Ensure  │───▶│  Get    │───▶│ Score   │───▶│ Allocate│───▶│ Select  │
    │ Active  │    │ Weekly  │    │ Muscles │    │  Sets   │    │Exercises│
    │ Cycle   │    │ Targets │    │         │    │         │    │         │
    └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘
         │              │              │              │              │
         ▼              ▼              ▼              ▼              ▼
    ┌─────────────────────────────────────────────────────────────────────┐
    │                         DECISION FACTORS                            │
    ├─────────────────────────────────────────────────────────────────────┤
    │  Cycle Week → Phase Config → Volume Targets → Intensity Range       │
    │       │            │              │                 │               │
    │       ▼            ▼              ▼                 ▼               │
    │   Week 3?     Peak Phase     5 sets/muscle     80-85% 1RM          │
    │   Week 4?     Deload         2 sets/muscle     60-65% 1RM          │
    └─────────────────────────────────────────────────────────────────────┘


                     MUSCLE PRIORITIZATION ALGORITHM

    ┌───────────────────────────────────────────────────────────────┐
    │                                                               │
    │   Score = (VolumeDeficit × 0.6) + (Freshness × 0.4)          │
    │                                                               │
    │   Example for CHEST:                                          │
    │   ┌─────────────────────────────────────────────────────┐     │
    │   │  Target: 5 sets    Completed: 2 sets                │     │
    │   │  Deficit: 3/5 = 0.60                                │     │
    │   │                                                     │     │
    │   │  Fatigue: 25%     Freshness: 75% = 0.75            │     │
    │   │                                                     │     │
    │   │  Score = (0.60 × 0.6) + (0.75 × 0.4)               │     │
    │   │        = 0.36 + 0.30 = 0.66                        │     │
    │   └─────────────────────────────────────────────────────┘     │
    │                                                               │
    │   Highest scoring muscles get worked today!                   │
    │                                                               │
    └───────────────────────────────────────────────────────────────┘
```

### 1. Cycle Management Service

Create: `lib/cycle-service.ts`

```typescript
import { supabase } from './supabase';
import {
  TrainingCycle,
  WeeklyVolumeTarget,
  CycleProgression,
  CycleSummary,
  MuscleGroup,
} from '@/types/workout';

// ============================================
// CYCLE LIFECYCLE
// ============================================

/**
 * Get user's active training cycle
 */
export async function getActiveCycle(userId: string): Promise<TrainingCycle | null> {
  const { data, error } = await supabase
    .from('training_cycles')
    .select('*')
    .eq('user_id', userId)
    .is('completed_at', null)
    .order('started_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) return null;

  return convertToTrainingCycle(data);
}

/**
 * Initialize first training cycle after onboarding
 */
export async function initializeFirstCycle(
  userId: string,
  baseVolume: number = 12,
  splitType: string = 'upper_lower'
): Promise<string> {
  const { data, error } = await supabase.rpc('initialize_first_training_cycle', {
    p_user_id: userId,
    p_base_volume: baseVolume,
    p_split_type: splitType,
  });

  if (error) throw error;
  return data; // Returns cycle_id
}

/**
 * Get or create active cycle (ensures user always has one)
 */
export async function ensureActiveCycle(userId: string): Promise<TrainingCycle> {
  let cycle = await getActiveCycle(userId);

  if (!cycle) {
    const cycleId = await initializeFirstCycle(userId);
    const { data } = await supabase
      .from('training_cycles')
      .select('*')
      .eq('id', cycleId)
      .single();

    cycle = convertToTrainingCycle(data);
  }

  return cycle;
}

/**
 * Advance to next week in cycle
 */
export async function advanceToNextWeek(cycleId: string): Promise<void> {
  const { error } = await supabase.rpc('advance_cycle_week', {
    p_cycle_id: cycleId,
  });

  if (error) throw error;
}

/**
 * Complete current cycle and start new one
 */
export async function completeCycleAndStartNew(
  userId: string,
  cycleId: string
): Promise<string> {
  const { data, error } = await supabase.rpc('complete_cycle_and_start_new', {
    p_user_id: userId,
    p_old_cycle_id: cycleId,
  });

  if (error) throw error;
  return data; // Returns new cycle_id
}

// ============================================
// VOLUME TRACKING
// ============================================

/**
 * Get weekly volume targets for current week
 */
export async function getCurrentWeekTargets(
  cycleId: string
): Promise<Map<MuscleGroup, WeeklyVolumeTarget>> {
  // First get current week number
  const { data: cycleData } = await supabase
    .from('training_cycles')
    .select('current_week')
    .eq('id', cycleId)
    .single();

  if (!cycleData) throw new Error('Cycle not found');

  const { data, error } = await supabase
    .from('weekly_volume_targets')
    .select('*')
    .eq('cycle_id', cycleId)
    .eq('week_number', cycleData.current_week);

  if (error) throw error;

  const targetMap = new Map<MuscleGroup, WeeklyVolumeTarget>();
  (data || []).forEach(row => {
    targetMap.set(row.muscle_group as MuscleGroup, {
      id: row.id,
      cycleId: row.cycle_id,
      weekNumber: row.week_number,
      muscleGroup: row.muscle_group as MuscleGroup,
      targetSets: row.target_sets,
      completedSets: row.completed_sets,
      targetIntensity: row.target_intensity,
    });
  });

  return targetMap;
}

/**
 * Update completed volume for a muscle
 */
export async function updateWeeklyVolume(
  cycleId: string,
  muscleGroup: MuscleGroup,
  setsCompleted: number
): Promise<void> {
  const { error } = await supabase.rpc('increment_weekly_volume', {
    p_cycle_id: cycleId,
    p_muscle_group: muscleGroup,
    p_sets_completed: setsCompleted,
  });

  if (error) throw error;
}

/**
 * Check if user has hit weekly volume targets
 */
export async function hasMetWeeklyTargets(cycleId: string): Promise<boolean> {
  const targets = await getCurrentWeekTargets(cycleId);

  for (const target of targets.values()) {
    if (target.completedSets < target.targetSets * 0.8) {
      return false; // Allow 80% completion
    }
  }

  return true;
}

// ============================================
// CYCLE ANALYTICS
// ============================================

/**
 * Get cycle completion summary
 */
export async function getCycleSummary(cycleId: string): Promise<CycleSummary> {
  // Get cycle data
  const { data: cycleData } = await supabase
    .from('training_cycles')
    .select('*')
    .eq('id', cycleId)
    .single();

  // Get all weekly targets
  const { data: targetsData } = await supabase
    .from('weekly_volume_targets')
    .select('*')
    .eq('cycle_id', cycleId);

  // Get progressions
  const { data: progressionsData } = await supabase
    .from('cycle_progressions')
    .select('*')
    .eq('cycle_id', cycleId);

  // Get PR count during this cycle
  const { count: prCount } = await supabase
    .from('personal_records')
    .select('*', { count: 'exact', head: true })
    .gte('achieved_at', cycleData.started_at)
    .lte('achieved_at', cycleData.completed_at || new Date());

  // Build volume completion map
  const volumeCompletion = new Map<MuscleGroup, { target: number; completed: number }>();
  const muscleGroups = [...new Set((targetsData || []).map(t => t.muscle_group))];

  for (const muscle of muscleGroups) {
    const muscleTargets = (targetsData || []).filter(t => t.muscle_group === muscle);
    const totalTarget = muscleTargets.reduce((sum, t) => sum + t.target_sets, 0);
    const totalCompleted = muscleTargets.reduce((sum, t) => sum + t.completed_sets, 0);

    volumeCompletion.set(muscle as MuscleGroup, {
      target: totalTarget,
      completed: totalCompleted,
    });
  }

  return {
    cycle: convertToTrainingCycle(cycleData),
    volumeCompletion,
    strengthGains: (progressionsData || []).map(convertToProgression),
    prCount: prCount || 0,
    weeksSummary: [], // TODO: Calculate from workout logs
  };
}

// ============================================
// UTILITIES
// ============================================

function convertToTrainingCycle(data: any): TrainingCycle {
  return {
    id: data.id,
    userId: data.user_id,
    cycleNumber: data.cycle_number,
    startedAt: new Date(data.started_at),
    endsAt: new Date(data.ends_at),
    currentWeek: data.current_week,
    currentPhase: data.current_phase,
    baseVolume: data.base_volume,
    intensityModifier: data.intensity_modifier,
    splitType: data.split_type,
    completedAt: data.completed_at ? new Date(data.completed_at) : null,
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at),
  };
}

function convertToProgression(data: any): CycleProgression {
  return {
    id: data.id,
    userId: data.user_id,
    cycleId: data.cycle_id,
    exerciseId: data.exercise_id,
    exerciseName: data.exercise_name,
    startingWeight: data.starting_weight,
    endingWeight: data.ending_weight,
    weightUnit: data.weight_unit,
    weightIncrease: data.weight_increase,
    createdAt: new Date(data.created_at),
  };
}
```

### 2. Updated Workout Engine Integration

Update `lib/workout-engine.ts`:

```typescript
import { getCurrentWeekTargets, ensureActiveCycle, updateWeeklyVolume } from './cycle-service';
import { PHASE_CONFIGS } from '@/types/workout';

// ============================================
// ENHANCED WORKOUT GENERATION
// ============================================

/**
 * Enhanced workout generation with cycle phase integration
 */
export async function generateWorkoutWithCycle(
  userId: string,
  preferences: WorkoutPreferences
): Promise<GeneratedWorkout> {
  // 1. Ensure user has active cycle
  const cycle = await ensureActiveCycle(userId);

  // 2. Get current week's volume targets
  const weeklyTargets = await getCurrentWeekTargets(cycle.id);

  // 3. Get current muscle states
  const rawStates = await getUserMuscleStates(userId);
  const muscleStates = calculateCurrentMuscleStates(rawStates);

  // 4. Get phase configuration
  const phaseConfig = PHASE_CONFIGS[cycle.currentWeek];

  // 5. Select muscles prioritizing:
  //    - Fresh muscles (low fatigue)
  //    - Muscles that need volume this week
  const targetMuscles = selectTargetMusclesWithCycle(
    muscleStates,
    weeklyTargets,
    preferences.focusAreas,
    preferences.duration
  );

  // 6. Allocate sets based on weekly targets
  const allocations = allocateSetsWithCycle(
    targetMuscles,
    weeklyTargets,
    preferences.duration
  );

  // 7. Select exercises
  const exercisePool = await getExercisesForEquipment(
    preferences.equipment,
    undefined,
    100
  );

  const compoundExercises = await getCompoundExercises(preferences.equipment, 20);

  // 8. Build workout with phase-specific intensity
  const workout = buildWorkoutWithPhase(
    allocations,
    exercisePool,
    compoundExercises,
    phaseConfig,
    preferences
  );

  // Include cycle metadata in workout
  return {
    ...workout,
    cycleMetadata: {
      cycleId: cycle.id,
      cycleNumber: cycle.cycleNumber,
      currentWeek: cycle.currentWeek,
      currentPhase: cycle.currentPhase,
      phaseConfig,
    },
  };
}

/**
 * Select target muscles considering both freshness and weekly volume needs
 */
function selectTargetMusclesWithCycle(
  muscleStates: MuscleState[],
  weeklyTargets: Map<MuscleGroup, WeeklyVolumeTarget>,
  focusAreas: MuscleGroup[],
  duration: number
): MuscleGroup[] {
  // Score muscles based on:
  // 1. Freshness (lower fatigue = higher priority)
  // 2. Volume deficit (more sets needed = higher priority)

  const scores = new Map<MuscleGroup, number>();

  for (const state of muscleStates) {
    const target = weeklyTargets.get(state.muscleGroup);
    if (!target) continue;

    const freshnessScore = (100 - state.fatigue) / 100; // 0-1
    const volumeDeficit = target.targetSets - target.completedSets;
    const volumeScore = Math.max(0, volumeDeficit / target.targetSets); // 0-1

    // Weighted combination: 60% volume need, 40% freshness
    const totalScore = (volumeScore * 0.6) + (freshnessScore * 0.4);

    scores.set(state.muscleGroup, totalScore);
  }

  // Sort by score descending
  const sortedMuscles = Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([muscle]) => muscle);

  // Prioritize focus areas if they're in top half of scores
  const prioritized = focusAreas.filter(m =>
    sortedMuscles.indexOf(m) < sortedMuscles.length / 2
  );

  // Fill remaining with highest scored muscles
  const muscleCount = duration <= 30 ? 2 : duration <= 45 ? 3 : duration <= 60 ? 4 : 5;
  const remaining = sortedMuscles.filter(m => !prioritized.includes(m));

  return [...prioritized, ...remaining].slice(0, muscleCount);
}

/**
 * Allocate sets based on weekly targets
 */
function allocateSetsWithCycle(
  muscles: MuscleGroup[],
  weeklyTargets: Map<MuscleGroup, WeeklyVolumeTarget>,
  duration: number
): MuscleAllocation[] {
  const allocations: MuscleAllocation[] = [];

  for (const muscle of muscles) {
    const target = weeklyTargets.get(muscle);
    if (!target) continue;

    // How many sets does this muscle still need this week?
    const remainingSets = target.targetSets - target.completedSets;

    // Allocate proportionally based on remaining needs
    allocations.push({
      muscle,
      targetSets: Math.max(2, Math.min(remainingSets, 5)), // 2-5 sets per muscle
      exercises: [],
    });
  }

  return allocations;
}

/**
 * Build workout considering phase-specific intensity and rep ranges
 */
function buildWorkoutWithPhase(
  allocations: MuscleAllocation[],
  exercisePool: WorkoutExercise[],
  compoundExercises: WorkoutExercise[],
  phaseConfig: PhaseConfig,
  preferences: WorkoutPreferences
): GeneratedWorkout {
  // Use existing buildWorkout but add rep range from phase
  const workout = buildWorkout(allocations, exercisePool, compoundExercises, preferences);

  // Add recommended reps based on phase
  const exercisesWithReps = workout.exercises.map(ex => ({
    ...ex,
    recommendedReps: phaseConfig.repRange,
    recommendedIntensity: phaseConfig.intensityRange,
  }));

  return {
    ...workout,
    exercises: exercisesWithReps,
  };
}

// ============================================
// ENHANCED WORKOUT COMPLETION
// ============================================

/**
 * Complete workout and update weekly volume
 */
export async function completeWorkoutWithCycle(
  workoutId: string,
  userId: string,
  cycleId: string,
  musclesFatigued: Map<MuscleGroup, { sets: number; volume: number }>
): Promise<void> {
  // Complete workout as normal
  await completeWorkout(workoutId, userId, musclesFatigued);

  // Update weekly volume targets
  for (const [muscle, data] of musclesFatigued) {
    await updateWeeklyVolume(cycleId, muscle, data.sets);
  }
}
```

---

## Integration Points

### 1. Onboarding Flow Integration

Update `app/profile-setup.tsx`:

```typescript
import { initializeFirstCycle } from '@/lib/cycle-service';

async function completeOnboarding() {
  // ... existing profile setup code ...

  // Initialize first training cycle
  await initializeFirstCycle(
    user.id,
    12, // Base volume
    'upper_lower' // Default split
  );

  // ... redirect to app ...
}
```

### 2. Home Screen Integration

Update `app/(tabs)/index.tsx` to show cycle status:

```typescript
import { getActiveCycle, getCurrentWeekTargets } from '@/lib/cycle-service';

export default function HomeScreen() {
  const [cycle, setCycle] = useState<TrainingCycle | null>(null);
  const [weeklyTargets, setWeeklyTargets] = useState<Map<MuscleGroup, WeeklyVolumeTarget>>(new Map());

  useEffect(() => {
    loadCycleData();
  }, []);

  async function loadCycleData() {
    const activeCycle = await getActiveCycle(user.id);
    if (activeCycle) {
      setCycle(activeCycle);
      const targets = await getCurrentWeekTargets(activeCycle.id);
      setWeeklyTargets(targets);
    }
  }

  // Display cycle progress UI
}
```

### 3. Deload Week Behavior

Special handling during deload weeks:

```typescript
/**
 * Adjust workout generation for deload week
 */
function adjustForDeload(workout: GeneratedWorkout): GeneratedWorkout {
  return {
    ...workout,
    exercises: workout.exercises.map(ex => ({
      ...ex,
      recommendedSets: 2, // Fewer sets
      recommendedReps: { min: 10, max: 15 }, // Higher reps
      recommendedIntensity: { min: 0.60, max: 0.65 }, // Lighter weight
    })),
  };
}
```

---

## Implementation Order

### Implementation Timeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      10-DAY IMPLEMENTATION TIMELINE                         │
└─────────────────────────────────────────────────────────────────────────────┘

    Day 1    Day 2    Day 3    Day 4    Day 5    Day 6    Day 7    Day 8    Day 9    Day 10
      │        │        │        │        │        │        │        │        │        │
      ▼        ▼        ▼        ▼        ▼        ▼        ▼        ▼        ▼        ▼
    ┌────┐
    │ P1 │ Database & Types
    │ DB │ ████████
    └────┘
             ┌────────────────┐
             │       P2       │ Core Services
             │    SERVICES    │ ████████████████
             └────────────────┘
                              ┌────────────────┐
                              │       P3       │ Workout Engine Integration
                              │    ENGINE      │ ████████████████
                              └────────────────┘
                                               ┌────────┐
                                               │   P4   │ Onboarding
                                               │ ONBRD  │ ████████
                                               └────────┘
                                                        ┌────────────────┐
                                                        │       P5       │ UI Integration
                                                        │      UI        │ ████████████████
                                                        └────────────────┘
                                                                         ┌────────┐
                                                                         │   P6   │ Transitions
                                                                         │ TRANS  │ ████████
                                                                         └────────┘
                                                                                  ┌────────┐
                                                                                  │   P7   │ Testing
                                                                                  │ TEST   │ ████████
                                                                                  └────────┘


    ┌─────────────────────────────────────────────────────────────────────────────┐
    │                           PHASE BREAKDOWN                                   │
    ├─────────────────────────────────────────────────────────────────────────────┤
    │                                                                             │
    │  P1 ████ Day 1      │ Migration, Types, DB Functions                       │
    │                     │                                                       │
    │  P2 ████ Days 2-3   │ cycle-service.ts, Lifecycle, Volume Tracking         │
    │                     │                                                       │
    │  P3 ████ Days 4-5   │ generateWorkoutWithCycle(), Phase Integration        │
    │                     │                                                       │
    │  P4 ████ Day 6      │ profile-setup.tsx, First Cycle Init                  │
    │                     │                                                       │
    │  P5 ████ Days 7-8   │ Home Screen, Progress Bars, Deload Notifications     │
    │                     │                                                       │
    │  P6 ████ Day 9      │ Week Advance Logic, Cycle Completion Detection       │
    │                     │                                                       │
    │  P7 ████ Day 10     │ E2E Testing, Performance, Error Handling             │
    │                     │                                                       │
    └─────────────────────────────────────────────────────────────────────────────┘


    DEPENDENCIES:
    ┌─────────────────────────────────────────────────────────────────────────────┐
    │                                                                             │
    │   P1 (DB) ──────┬──────▶ P2 (Services) ──────▶ P3 (Engine)                 │
    │                 │                                    │                      │
    │                 │                                    ▼                      │
    │                 └─────────────────────────────▶ P4 (Onboarding)            │
    │                                                      │                      │
    │                                                      ▼                      │
    │                                                 P5 (UI) ──▶ P6 (Trans)     │
    │                                                                 │           │
    │                                                                 ▼           │
    │                                                            P7 (Test)        │
    │                                                                             │
    └─────────────────────────────────────────────────────────────────────────────┘
```

### Phase 1: Database & Types (Day 1)
1. ✅ Create migration file `20241216_training_cycles.sql`
2. ✅ Run migration on Supabase
3. ✅ Add TypeScript types to `types/workout.ts`
4. ✅ Test database functions with SQL client

### Phase 2: Core Services (Days 2-3)
1. ✅ Create `lib/cycle-service.ts`
2. ✅ Implement cycle lifecycle functions
3. ✅ Implement volume tracking functions
4. ✅ Write unit tests for cycle service

### Phase 3: Workout Engine Integration (Days 4-5)
1. ✅ Update `lib/workout-engine.ts` with cycle awareness
2. ✅ Implement `generateWorkoutWithCycle()`
3. ✅ Implement `completeWorkoutWithCycle()`
4. ✅ Test workout generation with different phases

### Phase 4: Onboarding Integration (Day 6)
1. ✅ Update `app/profile-setup.tsx` to initialize first cycle
2. ✅ Test first cycle creation after onboarding
3. ✅ Verify weekly targets are created correctly

### Phase 5: UI Integration (Days 7-8)
1. ✅ Update Home screen to display cycle progress
2. ✅ Add weekly volume progress bars
3. ✅ Add deload week notification
4. ✅ Create cycle summary view

### Phase 6: Week/Cycle Transitions (Day 9)
1. ✅ Implement automatic week advancement logic
2. ✅ Implement cycle completion detection
3. ✅ Add cycle transition notifications
4. ✅ Test multi-cycle progression

### Phase 7: Testing & Polish (Day 10)
1. ✅ End-to-end testing of full cycle
2. ✅ Performance optimization
3. ✅ Error handling refinement
4. ✅ Documentation updates

---

## Edge Cases

### Edge Case Decision Tree

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        EDGE CASE HANDLING FLOWCHART                         │
└─────────────────────────────────────────────────────────────────────────────┘


        CASE 1: MISSED WORKOUTS                    CASE 2: INCOMPLETE VOLUME
        ────────────────────────                   ────────────────────────

              User returns                              Week ending
                   │                                        │
                   ▼                                        ▼
           ┌─────────────┐                          ┌─────────────┐
           │ Days since  │                          │  Completion │
           │ week start? │                          │   >= 80%?   │
           └──────┬──────┘                          └──────┬──────┘
                  │                                        │
         ┌───────┴───────┐                        ┌────────┴────────┐
         ▼               ▼                        ▼                 ▼
       < 7 days       >= 7 days                  YES                NO
         │               │                        │                  │
         ▼               ▼                        ▼                  ▼
    ┌─────────┐    ┌─────────┐              ┌─────────┐        ┌─────────┐
    │Continue │    │  Auto-  │              │ Normal  │        │ Advance │
    │  Week   │    │ Advance │              │ Advance │        │ Anyway  │
    │         │    │  Week   │              │         │        │ + Warn  │
    └─────────┘    └─────────┘              └─────────┘        └─────────┘



        CASE 3: DELOAD COMPLIANCE                  CASE 4: CYCLE PHASE MISMATCH
        ───────────────────────────                ────────────────────────────

           User logs set                              On cycle load
                │                                          │
                ▼                                          ▼
         ┌─────────────┐                           ┌─────────────┐
         │  Is Deload  │                           │ Week == 3?  │
         │    Week?    │                           │Phase==deload│
         └──────┬──────┘                           └──────┬──────┘
                │                                         │
         ┌──────┴──────┐                          ┌───────┴───────┐
         ▼             ▼                          ▼               ▼
        YES            NO                      MISMATCH         MATCH
         │             │                          │               │
         ▼             ▼                          ▼               ▼
    ┌─────────┐   ┌─────────┐              ┌─────────────┐  ┌─────────┐
    │ Weight  │   │ Log as  │              │ Auto-Correct│  │Continue │
    │ > 70%?  │   │ Normal  │              │   Phase     │  │ Normal  │
    └────┬────┘   └─────────┘              └─────────────┘  └─────────┘
         │
    ┌────┴────┐
    ▼         ▼
   YES        NO
    │         │
    ▼         ▼
┌───────┐ ┌───────┐
│ WARN: │ │Log OK │
│"Heavy"│ │       │
└───────┘ └───────┘


        CASE 5: PROGRESSIVE OVERLOAD              CASE 6: MULTIPLE ACTIVE CYCLES
        ──────────────────────────────            ─────────────────────────────

          Cycle N complete                           Query active cycle
                │                                           │
                ▼                                           ▼
         ┌─────────────┐                            ┌─────────────┐
         │  Get all    │                            │  Count(*)   │
         │  PRs from   │                            │  where null │
         │  Cycle N    │                            │  completed  │
         └──────┬──────┘                            └──────┬──────┘
                │                                          │
                ▼                                   ┌──────┴──────┐
         ┌─────────────┐                           ▼              ▼
         │ Start wt =  │                         == 1            > 1
         │  PR × 0.90  │                           │              │
         │ (90% of PR) │                           ▼              ▼
         └──────┬──────┘                     ┌─────────┐    ┌─────────┐
                │                            │  OK -   │    │  ERROR  │
                ▼                            │ Return  │    │Complete │
         ┌─────────────┐                     │  cycle  │    │ old ones│
         │  Cycle N+1  │                     └─────────┘    └─────────┘
         │ begins with │
         │ higher base │
         └─────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATABASE CONSTRAINTS                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  UNIQUE INDEX: One active cycle per user                            │   │
│  │  ────────────────────────────────────────                           │   │
│  │  CREATE UNIQUE INDEX idx_one_active_cycle_per_user                  │   │
│  │    ON training_cycles(user_id)                                      │   │
│  │    WHERE completed_at IS NULL;                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  CASCADE DELETE: User deletion cleans all data                      │   │
│  │  ─────────────────────────────────────────────                      │   │
│  │  REFERENCES auth.users(id) ON DELETE CASCADE                        │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  CHECK CONSTRAINTS: Data integrity                                  │   │
│  │  ───────────────────────────────                                    │   │
│  │  CHECK (current_week >= 1 AND current_week <= 4)                    │   │
│  │  CHECK (current_phase IN ('build', 'peak', 'deload'))               │   │
│  │  CHECK (target_intensity >= 0.60 AND target_intensity <= 0.90)      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1. User Misses Workouts

**Scenario**: User doesn't work out for a week

**Solution**:
```typescript
/**
 * Check if week should auto-advance based on time
 */
async function checkWeekAutoAdvance(cycle: TrainingCycle): Promise<boolean> {
  const weekStart = new Date(cycle.startedAt);
  weekStart.setDate(weekStart.getDate() + (cycle.currentWeek - 1) * 7);

  const daysSinceWeekStart = Math.floor(
    (Date.now() - weekStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Auto-advance after 7 days regardless of volume completion
  if (daysSinceWeekStart >= 7) {
    await advanceToNextWeek(cycle.id);
    return true;
  }

  return false;
}
```

### 2. Incomplete Volume Targets

**Scenario**: User completes week with only 60% of target volume

**Solution**:
```typescript
/**
 * Allow week advancement even with incomplete volume
 */
async function canAdvanceWeek(cycleId: string): Promise<{ canAdvance: boolean; reason: string }> {
  const targets = await getCurrentWeekTargets(cycleId);

  let totalCompletion = 0;
  for (const target of targets.values()) {
    totalCompletion += target.completedSets / target.targetSets;
  }

  const avgCompletion = totalCompletion / targets.size;

  if (avgCompletion >= 0.5) {
    return { canAdvance: true, reason: 'Sufficient volume completed' };
  }

  return {
    canAdvance: true, // Allow anyway
    reason: 'Volume targets not met, but advancing for progression',
  };
}
```

### 3. User Deletes Account Mid-Cycle

**Handled by**: `ON DELETE CASCADE` in schema ensures clean deletion

### 4. Cycle Phase Mismatch

**Scenario**: Week 3 but phase is 'deload'

**Solution**:
```typescript
/**
 * Validate cycle consistency
 */
async function validateCycleConsistency(cycleId: string): Promise<void> {
  const { data: cycle } = await supabase
    .from('training_cycles')
    .select('current_week, current_phase')
    .eq('id', cycleId)
    .single();

  const expectedPhase = PHASE_CONFIGS[cycle.current_week].phase;

  if (cycle.current_phase !== expectedPhase) {
    // Auto-correct phase
    await supabase
      .from('training_cycles')
      .update({ current_phase: expectedPhase })
      .eq('id', cycleId);
  }
}
```

### 5. Progressive Overload Between Cycles

**Scenario**: How to increase weights for next cycle

**Solution**:
```typescript
/**
 * Calculate starting weights for new cycle
 */
export async function getNextCycleStartingWeights(
  userId: string,
  oldCycleId: string
): Promise<Map<string, number>> {
  // Get all PRs from the completed cycle
  const { data: cycle } = await supabase
    .from('training_cycles')
    .select('started_at, completed_at')
    .eq('id', oldCycleId)
    .single();

  const { data: prs } = await supabase
    .from('personal_records')
    .select('exercise_id, weight, weight_unit')
    .eq('user_id', userId)
    .gte('achieved_at', cycle.started_at)
    .lte('achieved_at', cycle.completed_at);

  const startingWeights = new Map<string, number>();

  for (const pr of prs || []) {
    // Start next cycle at 90% of new PR for progressive overload
    startingWeights.set(pr.exercise_id, pr.weight * 0.90);
  }

  return startingWeights;
}
```

### 6. Deload Week Compliance

**Scenario**: User tries to lift heavy during deload

**Solution**:
```typescript
/**
 * Warn user if lifting too heavy during deload
 */
export function validateDeloadCompliance(
  cycle: TrainingCycle,
  weight: number,
  exerciseId: string,
  previousBest: number
): { isCompliant: boolean; warning?: string } {
  if (cycle.currentPhase !== 'deload') {
    return { isCompliant: true };
  }

  const deloadIntensity = PHASE_CONFIGS[4].intensityRange.max; // 0.65
  const recommendedWeight = previousBest * deloadIntensity;

  if (weight > recommendedWeight * 1.1) {
    return {
      isCompliant: false,
      warning: `This weight is too heavy for deload week. Try ${Math.round(recommendedWeight)} lbs instead.`,
    };
  }

  return { isCompliant: true };
}
```

### 7. Multiple Active Cycles

**Scenario**: Database error creates duplicate active cycles

**Prevention**:
```sql
-- Add unique constraint to prevent multiple active cycles
CREATE UNIQUE INDEX idx_one_active_cycle_per_user
  ON training_cycles(user_id)
  WHERE completed_at IS NULL;
```

### 8. Time Zone Issues

**Solution**: All timestamps stored in UTC, converted to user's timezone in UI

---

## API Endpoints (Optional)

If you want REST endpoints instead of direct Supabase calls:

### GET `/api/cycles/active`
Returns user's active training cycle

### POST `/api/cycles/initialize`
Creates first training cycle after onboarding

### POST `/api/cycles/:id/advance`
Advances to next week

### POST `/api/cycles/:id/complete`
Completes cycle and starts new one

### GET `/api/cycles/:id/summary`
Returns cycle completion summary

### POST `/api/cycles/:id/volume`
Updates weekly volume for a muscle

---

## Testing Checklist

### Test Coverage Matrix

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          TESTING COVERAGE MATRIX                            │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌───────────────────────────────────────────────────────────────────────┐
    │                     UNIT TESTS                                        │
    ├───────────────────────────────────────────────────────────────────────┤
    │                                                                       │
    │  cycle-service.ts          workout-engine.ts          Types           │
    │  ─────────────────         ─────────────────          ─────           │
    │  □ getActiveCycle          □ generateWithCycle        □ TrainingCycle │
    │  □ initializeFirst         □ selectMusclesWithCycle   □ WeeklyTarget  │
    │  □ ensureActiveCycle       □ allocateSetsWithCycle    □ CycleProgress │
    │  □ advanceToNextWeek       □ buildWorkoutWithPhase    □ PhaseConfig   │
    │  □ completeCycleAndNew     □ completeWithCycle                        │
    │  □ getCurrentWeekTargets                                              │
    │  □ updateWeeklyVolume                                                 │
    │  □ hasMetWeeklyTargets                                                │
    │  □ getCycleSummary                                                    │
    │                                                                       │
    └───────────────────────────────────────────────────────────────────────┘

    ┌───────────────────────────────────────────────────────────────────────┐
    │                  INTEGRATION TESTS                                    │
    ├───────────────────────────────────────────────────────────────────────┤
    │                                                                       │
    │  Onboarding Flow          Week Transitions         Cycle Transitions  │
    │  ───────────────          ────────────────         ─────────────────  │
    │  □ Profile setup          □ Week 1 → 2             □ Cycle 1 → 2      │
    │    creates cycle          □ Week 2 → 3             □ PRs carry over   │
    │  □ First workout          □ Week 3 → 4             □ Weights +5%      │
    │    generated              □ Week 4 → New           □ Volume resets    │
    │  □ Volume targets         □ Auto-advance                              │
    │    initialized              after 7 days                              │
    │                                                                       │
    └───────────────────────────────────────────────────────────────────────┘

    ┌───────────────────────────────────────────────────────────────────────┐
    │                    E2E TEST SCENARIOS                                 │
    ├───────────────────────────────────────────────────────────────────────┤
    │                                                                       │
    │  HAPPY PATH:                                                          │
    │  ┌─────────────────────────────────────────────────────────────────┐  │
    │  │ Onboard → Week 1 workouts → Week 2 → Week 3 → Deload → Cycle 2 │  │
    │  └─────────────────────────────────────────────────────────────────┘  │
    │                                                                       │
    │  EDGE CASES:                                                          │
    │  ┌─────────────────────────────────────────────────────────────────┐  │
    │  │ □ User takes 2-week break → auto-advance works                 │  │
    │  │ □ User completes 50% volume → still advances                   │  │
    │  │ □ User lifts heavy on deload → warning shown                   │  │
    │  │ □ App force-closes mid-workout → data preserved                │  │
    │  └─────────────────────────────────────────────────────────────────┘  │
    │                                                                       │
    │  SECURITY:                                                            │
    │  ┌─────────────────────────────────────────────────────────────────┐  │
    │  │ □ User A cannot see User B's cycles (RLS)                      │  │
    │  │ □ User A cannot modify User B's data (RLS)                     │  │
    │  │ □ Malformed requests rejected (validation)                     │  │
    │  └─────────────────────────────────────────────────────────────────┘  │
    │                                                                       │
    └───────────────────────────────────────────────────────────────────────┘
```

- [ ] New user completes onboarding → first cycle created
- [ ] Cycle has 4 weeks with correct targets
- [ ] Week 1-2 phase is 'build'
- [ ] Week 3 phase is 'peak'
- [ ] Week 4 phase is 'deload'
- [ ] Workout generation respects weekly targets
- [ ] Logging sets updates weekly volume
- [ ] Week auto-advances after 7 days
- [ ] Cycle completes after week 4
- [ ] New cycle starts with incremented number
- [ ] Volume targets reset for new cycle
- [ ] Progressive overload applies to new cycle
- [ ] Deload week reduces intensity correctly
- [ ] Muscle freshness + volume needs work together
- [ ] RLS policies prevent cross-user access

---

## Performance Considerations

1. **Caching**: Cache active cycle in React state to avoid repeated queries
2. **Batch Updates**: Update multiple weekly targets in single transaction
3. **Indexes**: All foreign keys indexed for fast joins
4. **Materialized Views**: Consider for cycle analytics if queries slow

---

## Next Steps After Implementation

1. **Analytics Dashboard**: Cycle-over-cycle progression charts
2. **Custom Splits**: Allow users to choose split type
3. **Adaptive Cycles**: AI adjusts volume based on recovery
4. **Notifications**: Push notifications for deload week, cycle completion
5. **Export**: Allow users to export cycle summaries as PDF

---

## Summary

### Complete System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FORGE TRAINING CYCLES - COMPLETE SYSTEM                  │
└─────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════╗
║                              USER JOURNEY                                 ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ONBOARD ──▶ CYCLE 1 ──────────────────────────────────────▶ CYCLE 2    ║
║      │          │                                                │        ║
║      │          ├── Week 1 (BUILD)  │ 3 sets, 70-75% │         │        ║
║      │          ├── Week 2 (BUILD)  │ 4 sets, 75-80% │   +5%   │        ║
║      │          ├── Week 3 (PEAK)   │ 5 sets, 80-85% │  base   │        ║
║      │          └── Week 4 (DELOAD) │ 2 sets, 60-65% │ weights │        ║
║      │                                                          │        ║
║      ▼                                                          ▼        ║
║   First Cycle                                              Stronger!     ║
║   Initialized                                              Repeat!       ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════════╗
║                          DATA ARCHITECTURE                                ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║    ┌───────────────┐    ┌───────────────┐    ┌───────────────┐           ║
║    │training_cycles│───▶│weekly_volume_ │───▶│cycle_         │           ║
║    │               │    │targets        │    │progressions   │           ║
║    │ • cycle_num   │    │ • week_num    │    │ • exercise_id │           ║
║    │ • current_wk  │    │ • muscle      │    │ • start_wt    │           ║
║    │ • phase       │    │ • target_sets │    │ • end_wt      │           ║
║    │ • base_vol    │    │ • completed   │    │ • increase    │           ║
║    └───────────────┘    └───────────────┘    └───────────────┘           ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════════╗
║                           KEY ALGORITHMS                                  ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║    MUSCLE SELECTION:                                                      ║
║    Score = (VolumeDeficit × 0.6) + (Freshness × 0.4)                     ║
║                                                                           ║
║    SET ALLOCATION:                                                        ║
║    Sets = min(RemainingTargets, 5) per muscle                            ║
║                                                                           ║
║    PROGRESSIVE OVERLOAD:                                                  ║
║    NextCycleWeight = PreviousPR × 0.90                                   ║
║                                                                           ║
║    FATIGUE DECAY:                                                         ║
║    CurrentFatigue = InitialFatigue × e^(-t/recoveryHours)                ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════════╗
║                          DELIVERABLES                                     ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║    ✅ 3 New Database Tables      ✅ TypeScript Types                      ║
║    ✅ 4 PostgreSQL Functions     ✅ RLS Policies                          ║
║    ✅ cycle-service.ts           ✅ Workout Engine Integration            ║
║    ✅ UI Components              ✅ Edge Case Handling                    ║
║    ✅ Testing Suite              ✅ Documentation                         ║
║                                                                           ║
║    Timeline: 7-10 days          Dependencies: Supabase, workout-engine   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

This implementation plan provides:
- ✅ Complete database schema with RLS
- ✅ TypeScript types for all entities
- ✅ Core service layer for cycle management
- ✅ Integration with existing workout engine
- ✅ Step-by-step implementation order
- ✅ Comprehensive edge case handling
- ✅ Testing checklist

**Estimated Implementation Time**: 7-10 days for full system

**Dependencies**: Supabase backend, existing workout-engine.ts

**Risks**:
- Migration complexity (mitigated by thorough testing)
- User confusion about phases (mitigated by clear UI)
- Data consistency (mitigated by database constraints)
