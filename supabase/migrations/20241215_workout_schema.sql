-- Workout Logging & Muscle Recovery Engine Schema
-- This schema powers the Fitbod-style workout generation system

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE muscle_group AS ENUM (
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'core'
);

CREATE TYPE weight_unit AS ENUM ('lb', 'kg');

-- ============================================
-- USER MUSCLE STATE (Fatigue Tracking)
-- ============================================

CREATE TABLE user_muscle_state (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  muscle_group muscle_group NOT NULL,
  fatigue INTEGER DEFAULT 0 CHECK (fatigue >= 0 AND fatigue <= 100),
  volume_load NUMERIC DEFAULT 0,
  last_worked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(user_id, muscle_group)
);

-- Index for fast lookups
CREATE INDEX idx_user_muscle_state_user ON user_muscle_state(user_id);

-- ============================================
-- WORKOUTS (Main workout sessions)
-- ============================================

CREATE TABLE workouts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  total_volume NUMERIC DEFAULT 0, -- Total weight lifted
  duration INTEGER, -- Minutes
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_workouts_user ON workouts(user_id);
CREATE INDEX idx_workouts_started ON workouts(started_at DESC);

-- ============================================
-- EXERCISE LOGS (Exercises within a workout)
-- ============================================

CREATE TABLE exercise_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL, -- ExerciseDB ID
  exercise_name TEXT NOT NULL,
  primary_muscle muscle_group NOT NULL,
  secondary_muscles muscle_group[] DEFAULT '{}',
  order_index INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_exercise_logs_workout ON exercise_logs(workout_id);
CREATE INDEX idx_exercise_logs_user ON exercise_logs(user_id);
CREATE INDEX idx_exercise_logs_exercise ON exercise_logs(exercise_id);

-- ============================================
-- SETS (Individual sets within an exercise)
-- ============================================

CREATE TABLE sets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  exercise_log_id UUID NOT NULL REFERENCES exercise_logs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL,
  reps INTEGER NOT NULL CHECK (reps > 0),
  weight NUMERIC NOT NULL CHECK (weight >= 0),
  weight_unit weight_unit NOT NULL DEFAULT 'lb',
  rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10), -- Rate of Perceived Exertion
  is_warmup BOOLEAN DEFAULT false,
  is_drop_set BOOLEAN DEFAULT false,
  is_pr BOOLEAN DEFAULT false, -- Personal Record
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sets_exercise_log ON sets(exercise_log_id);
CREATE INDEX idx_sets_user ON sets(user_id);

-- ============================================
-- PERSONAL RECORDS
-- ============================================

CREATE TABLE personal_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  weight NUMERIC NOT NULL,
  reps INTEGER NOT NULL,
  weight_unit weight_unit NOT NULL DEFAULT 'lb',
  estimated_1rm NUMERIC NOT NULL,
  achieved_at TIMESTAMPTZ NOT NULL,
  workout_id UUID REFERENCES workouts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(user_id, exercise_id) -- One PR per exercise per user
);

CREATE INDEX idx_personal_records_user ON personal_records(user_id);
CREATE INDEX idx_personal_records_exercise ON personal_records(exercise_id);

-- ============================================
-- EXERCISE HISTORY (Aggregated stats per exercise)
-- ============================================

CREATE TABLE exercise_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  total_volume NUMERIC DEFAULT 0,
  total_sets INTEGER DEFAULT 0,
  total_reps INTEGER DEFAULT 0,
  best_weight NUMERIC DEFAULT 0,
  best_reps_at_weight INTEGER DEFAULT 0,
  last_performed_at TIMESTAMPTZ,
  times_performed INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(user_id, exercise_id)
);

CREATE INDEX idx_exercise_history_user ON exercise_history(user_id);
CREATE INDEX idx_exercise_history_exercise ON exercise_history(exercise_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE user_muscle_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_history ENABLE ROW LEVEL SECURITY;

-- User can only see/modify their own data
CREATE POLICY "Users can view own muscle state"
  ON user_muscle_state FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own muscle state"
  ON user_muscle_state FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own muscle state"
  ON user_muscle_state FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own workouts"
  ON workouts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own workouts"
  ON workouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own workouts"
  ON workouts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own workouts"
  ON workouts FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own exercise logs"
  ON exercise_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exercise logs"
  ON exercise_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exercise logs"
  ON exercise_logs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own exercise logs"
  ON exercise_logs FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own sets"
  ON sets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sets"
  ON sets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sets"
  ON sets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sets"
  ON sets FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own PRs"
  ON personal_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own PRs"
  ON personal_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own PRs"
  ON personal_records FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own exercise history"
  ON exercise_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exercise history"
  ON exercise_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exercise history"
  ON exercise_history FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to initialize muscle states for a new user
CREATE OR REPLACE FUNCTION initialize_user_muscle_states()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_muscle_state (user_id, muscle_group, fatigue, volume_load)
  VALUES
    (NEW.id, 'chest', 0, 0),
    (NEW.id, 'back', 0, 0),
    (NEW.id, 'shoulders', 0, 0),
    (NEW.id, 'biceps', 0, 0),
    (NEW.id, 'triceps', 0, 0),
    (NEW.id, 'quads', 0, 0),
    (NEW.id, 'hamstrings', 0, 0),
    (NEW.id, 'glutes', 0, 0),
    (NEW.id, 'calves', 0, 0),
    (NEW.id, 'core', 0, 0)
  ON CONFLICT (user_id, muscle_group) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create muscle states when user is created
CREATE TRIGGER on_auth_user_created_muscle_states
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION initialize_user_muscle_states();

-- Function to calculate estimated 1RM (Epley formula)
CREATE OR REPLACE FUNCTION calculate_estimated_1rm(weight NUMERIC, reps INTEGER)
RETURNS NUMERIC AS $$
BEGIN
  IF reps = 1 THEN
    RETURN weight;
  ELSIF reps > 12 THEN
    RETURN ROUND(weight * (1 + reps::NUMERIC / 30), 1);
  ELSE
    RETURN ROUND(weight * (1 + reps::NUMERIC / 30), 1);
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to update muscle fatigue after a workout
CREATE OR REPLACE FUNCTION update_muscle_fatigue(
  p_user_id UUID,
  p_muscle_group muscle_group,
  p_fatigue_added INTEGER,
  p_volume_added NUMERIC
)
RETURNS void AS $$
BEGIN
  UPDATE user_muscle_state
  SET
    fatigue = LEAST(100, fatigue + p_fatigue_added),
    volume_load = volume_load + p_volume_added,
    last_worked_at = now(),
    updated_at = now()
  WHERE user_id = p_user_id AND muscle_group = p_muscle_group;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check and update personal record
CREATE OR REPLACE FUNCTION check_and_update_pr(
  p_user_id UUID,
  p_exercise_id TEXT,
  p_exercise_name TEXT,
  p_weight NUMERIC,
  p_reps INTEGER,
  p_weight_unit weight_unit,
  p_workout_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_new_1rm NUMERIC;
  v_current_1rm NUMERIC;
  v_is_new_pr BOOLEAN := false;
BEGIN
  v_new_1rm := calculate_estimated_1rm(p_weight, p_reps);

  SELECT estimated_1rm INTO v_current_1rm
  FROM personal_records
  WHERE user_id = p_user_id AND exercise_id = p_exercise_id;

  IF v_current_1rm IS NULL OR v_new_1rm > v_current_1rm THEN
    INSERT INTO personal_records (
      user_id, exercise_id, exercise_name, weight, reps,
      weight_unit, estimated_1rm, achieved_at, workout_id
    )
    VALUES (
      p_user_id, p_exercise_id, p_exercise_name, p_weight, p_reps,
      p_weight_unit, v_new_1rm, now(), p_workout_id
    )
    ON CONFLICT (user_id, exercise_id)
    DO UPDATE SET
      weight = p_weight,
      reps = p_reps,
      weight_unit = p_weight_unit,
      estimated_1rm = v_new_1rm,
      achieved_at = now(),
      workout_id = p_workout_id;

    v_is_new_pr := true;
  END IF;

  RETURN v_is_new_pr;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_muscle_state_updated_at
  BEFORE UPDATE ON user_muscle_state
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workouts_updated_at
  BEFORE UPDATE ON workouts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exercise_history_updated_at
  BEFORE UPDATE ON exercise_history
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
