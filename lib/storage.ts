import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingData, DEFAULT_ONBOARDING_DATA } from '@/types/onboarding';

const ONBOARDING_COMPLETE_KEY = '@forge/onboarding_complete';
const ONBOARDING_DATA_KEY = '@forge/onboarding_data';
const ONBOARDING_PROGRESS_KEY = '@forge/onboarding_progress';

export async function setOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
}

export async function isOnboardingComplete(): Promise<boolean> {
  const value = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
  return value === 'true';
}

export async function resetOnboarding(): Promise<void> {
  await AsyncStorage.multiRemove([ONBOARDING_COMPLETE_KEY, ONBOARDING_DATA_KEY]);
}

// Onboarding data storage
export async function saveOnboardingData(data: OnboardingData): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_DATA_KEY, JSON.stringify(data));
}

export async function getOnboardingData(): Promise<OnboardingData> {
  const value = await AsyncStorage.getItem(ONBOARDING_DATA_KEY);
  if (value) {
    return { ...DEFAULT_ONBOARDING_DATA, ...JSON.parse(value) };
  }
  return DEFAULT_ONBOARDING_DATA;
}

export async function clearOnboardingData(): Promise<void> {
  await AsyncStorage.removeItem(ONBOARDING_DATA_KEY);
}

// Onboarding progress (current step + weight inputs)
export interface OnboardingProgress {
  currentStep: string;
  currentWeightInput: string;
  targetWeightInput: string;
}

export async function saveOnboardingProgress(progress: OnboardingProgress): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_PROGRESS_KEY, JSON.stringify(progress));
}

export async function getOnboardingProgress(): Promise<OnboardingProgress | null> {
  const value = await AsyncStorage.getItem(ONBOARDING_PROGRESS_KEY);
  if (value) {
    return JSON.parse(value);
  }
  return null;
}

export async function clearOnboardingProgress(): Promise<void> {
  await AsyncStorage.removeItem(ONBOARDING_PROGRESS_KEY);
}
