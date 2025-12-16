// ExerciseDB API Service
// https://www.exercisedb.dev/

import {
  Exercise,
  WorkoutExercise,
  MuscleGroup,
  EXERCISEDB_MUSCLE_MAP,
  EQUIPMENT_TO_EXERCISEDB,
} from '@/types/workout';
import { Equipment } from '@/types/onboarding';

const BASE_URL = 'https://exercisedb-api.vercel.app/api/v1';

// ============================================
// API RESPONSE TYPES
// ============================================

interface ExerciseDBExercise {
  exerciseId: string;
  name: string;
  gifUrl: string;
  targetMuscles: string[];
  secondaryMuscles: string[];
  bodyParts: string[];
  equipments: string[];
  instructions: string[];
}

interface ExerciseDBListResponse {
  success: boolean;
  data: {
    previousPage: string | null;
    nextPage: string | null;
    totalPages: number;
    totalExercises: number;
    currentPage: number;
    exercises: ExerciseDBExercise[];
  };
}

interface ExerciseDBSingleResponse {
  success: boolean;
  data: ExerciseDBExercise;
}

interface ExerciseDBFilterResponse {
  success: boolean;
  data: string[];
}

// ============================================
// CACHING
// ============================================

const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data as T;
  }
  return null;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

// ============================================
// API FUNCTIONS
// ============================================

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const cacheKey = endpoint;
  const cached = getCached<T>(cacheKey);
  if (cached) return cached;

  const response = await fetch(`${BASE_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(`ExerciseDB API error: ${response.status}`);
  }

  const data = await response.json();
  setCache(cacheKey, data);
  return data;
}

// Get list of all available equipment
export async function getEquipmentList(): Promise<string[]> {
  const response = await fetchAPI<ExerciseDBFilterResponse>('/equipments');
  return response.data;
}

// Get list of all muscle groups
export async function getMusclesList(): Promise<string[]> {
  const response = await fetchAPI<ExerciseDBFilterResponse>('/muscles');
  return response.data;
}

// Get list of all body parts
export async function getBodyPartsList(): Promise<string[]> {
  const response = await fetchAPI<ExerciseDBFilterResponse>('/bodyparts');
  return response.data;
}

// Get exercises with pagination
export async function getExercises(
  page: number = 1,
  limit: number = 20
): Promise<ExerciseDBListResponse['data']> {
  const offset = (page - 1) * limit;
  const response = await fetchAPI<ExerciseDBListResponse>(
    `/exercises?offset=${offset}&limit=${limit}`
  );
  return response.data;
}

// Get single exercise by ID
export async function getExerciseById(id: string): Promise<Exercise | null> {
  try {
    const response = await fetchAPI<ExerciseDBSingleResponse>(`/exercises/${id}`);
    return convertToExercise(response.data);
  } catch {
    return null;
  }
}

// Get exercises by equipment type
export async function getExercisesByEquipment(
  equipment: string,
  page: number = 1,
  limit: number = 20
): Promise<ExerciseDBListResponse['data']> {
  const offset = (page - 1) * limit;
  const response = await fetchAPI<ExerciseDBListResponse>(
    `/exercises/equipment/${encodeURIComponent(equipment)}?offset=${offset}&limit=${limit}`
  );
  return response.data;
}

// Get exercises by muscle
export async function getExercisesByMuscle(
  muscle: string,
  page: number = 1,
  limit: number = 20
): Promise<ExerciseDBListResponse['data']> {
  const offset = (page - 1) * limit;
  const response = await fetchAPI<ExerciseDBListResponse>(
    `/exercises/muscle/${encodeURIComponent(muscle)}?offset=${offset}&limit=${limit}`
  );
  return response.data;
}

// Get exercises by body part
export async function getExercisesByBodyPart(
  bodyPart: string,
  page: number = 1,
  limit: number = 20
): Promise<ExerciseDBListResponse['data']> {
  const offset = (page - 1) * limit;
  const response = await fetchAPI<ExerciseDBListResponse>(
    `/exercises/bodyPart/${encodeURIComponent(bodyPart)}?offset=${offset}&limit=${limit}`
  );
  return response.data;
}

// Search exercises by name
export async function searchExercises(
  query: string,
  page: number = 1,
  limit: number = 20
): Promise<ExerciseDBListResponse['data']> {
  const offset = (page - 1) * limit;
  const response = await fetchAPI<ExerciseDBListResponse>(
    `/exercises/search?search=${encodeURIComponent(query)}&offset=${offset}&limit=${limit}`
  );
  return response.data;
}

// ============================================
// CONVERSION UTILITIES
// ============================================

function convertToExercise(raw: ExerciseDBExercise): Exercise {
  return {
    id: raw.exerciseId,
    name: raw.name,
    gifUrl: raw.gifUrl,
    targetMuscles: raw.targetMuscles,
    secondaryMuscles: raw.secondaryMuscles,
    bodyParts: raw.bodyParts,
    equipments: raw.equipments,
    instructions: raw.instructions,
  };
}

// Map ExerciseDB muscle names to our simplified muscle groups
export function mapToMuscleGroup(muscle: string): MuscleGroup | null {
  const lowerMuscle = muscle.toLowerCase();
  return EXERCISEDB_MUSCLE_MAP[lowerMuscle] || null;
}

// Convert an Exercise to a WorkoutExercise
export function toWorkoutExercise(exercise: Exercise): WorkoutExercise | null {
  const primaryMuscle = exercise.targetMuscles
    .map(m => mapToMuscleGroup(m))
    .find(m => m !== null);

  if (!primaryMuscle) return null;

  const secondaryMuscles = exercise.secondaryMuscles
    .map(m => mapToMuscleGroup(m))
    .filter((m): m is MuscleGroup => m !== null && m !== primaryMuscle);

  return {
    exerciseId: exercise.id,
    name: exercise.name,
    gifUrl: exercise.gifUrl,
    primaryMuscle,
    secondaryMuscles: [...new Set(secondaryMuscles)], // Remove duplicates
    equipment: exercise.equipments[0] || 'body weight',
  };
}

// ============================================
// FILTERED EXERCISE FETCHING
// ============================================

// Get exercises filtered by user's available equipment
export async function getExercisesForEquipment(
  userEquipment: Equipment[],
  muscle?: MuscleGroup,
  limit: number = 50
): Promise<WorkoutExercise[]> {
  // Get all ExerciseDB equipment types that match user's equipment
  const allowedEquipment = new Set<string>();
  for (const eq of userEquipment) {
    const mapped = EQUIPMENT_TO_EXERCISEDB[eq];
    mapped.forEach(e => allowedEquipment.add(e));
  }

  let exercises: ExerciseDBExercise[] = [];

  if (muscle) {
    // If a specific muscle is requested, fetch by muscle
    const muscleNames = Object.entries(EXERCISEDB_MUSCLE_MAP)
      .filter(([_, group]) => group === muscle)
      .map(([name]) => name);

    // Fetch exercises for each muscle name that maps to this group
    const fetchPromises = muscleNames.slice(0, 3).map(name =>
      getExercisesByMuscle(name, 1, 50)
    );

    const results = await Promise.all(fetchPromises);
    exercises = results.flatMap(r => r.exercises);
  } else {
    // Fetch by each equipment type
    const equipmentList = [...allowedEquipment].slice(0, 5); // Limit API calls
    const fetchPromises = equipmentList.map(eq =>
      getExercisesByEquipment(eq, 1, 30)
    );

    const results = await Promise.all(fetchPromises);
    exercises = results.flatMap(r => r.exercises);
  }

  // Filter to only include exercises using allowed equipment
  const filtered = exercises.filter(ex =>
    ex.equipments.some(eq => allowedEquipment.has(eq))
  );

  // Convert and remove duplicates
  const workoutExercises: WorkoutExercise[] = [];
  const seenIds = new Set<string>();

  for (const ex of filtered) {
    if (seenIds.has(ex.exerciseId)) continue;
    seenIds.add(ex.exerciseId);

    const workout = toWorkoutExercise(convertToExercise(ex));
    if (workout) {
      workoutExercises.push(workout);
      if (workoutExercises.length >= limit) break;
    }
  }

  return workoutExercises;
}

// Get compound exercises (multi-joint movements)
export async function getCompoundExercises(
  userEquipment: Equipment[],
  limit: number = 20
): Promise<WorkoutExercise[]> {
  // Compound exercises typically target multiple muscles
  // We'll filter for exercises with 2+ secondary muscles
  const exercises = await getExercisesForEquipment(userEquipment, undefined, 100);

  return exercises
    .filter(ex => ex.secondaryMuscles.length >= 1)
    .slice(0, limit);
}

// Get isolation exercises for a specific muscle
export async function getIsolationExercises(
  userEquipment: Equipment[],
  muscle: MuscleGroup,
  limit: number = 10
): Promise<WorkoutExercise[]> {
  const exercises = await getExercisesForEquipment(userEquipment, muscle, 50);

  return exercises
    .filter(ex => ex.primaryMuscle === muscle && ex.secondaryMuscles.length === 0)
    .slice(0, limit);
}
