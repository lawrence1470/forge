import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingData, DEFAULT_ONBOARDING_DATA } from '@/types/onboarding';

const ONBOARDING_COMPLETE_KEY = '@forge/onboarding_complete';
const ONBOARDING_DATA_KEY = '@forge/onboarding_data';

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
