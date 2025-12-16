import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';

import {
  EquipmentScreen,
  MuscleGroupScreen,
  DurationScreen,
} from '@/components/onboarding/screens';
import { OnboardingNav } from '@/components/onboarding/OnboardingNav';
import {
  OnboardingData,
  DEFAULT_ONBOARDING_DATA,
  WorkoutDuration,
  Equipment,
} from '@/types/onboarding';
import { MuscleGroup } from '@/types/workout';
import {
  saveOnboardingData,
  getOnboardingData,
  setOnboardingComplete,
  saveOnboardingProgress,
  getOnboardingProgress,
  clearOnboardingProgress,
  isOnboardingComplete,
} from '@/lib/storage';
import { Brand, Spacing } from '@/constants/theme';

type OnboardingStep = 'equipment' | 'muscle_focus' | 'duration';

const STEP_ORDER: OnboardingStep[] = ['equipment', 'muscle_focus', 'duration'];
const TOTAL_NAV_STEPS = 3;

export default function OnboardingScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('equipment');
  const [data, setData] = useState<OnboardingData>(DEFAULT_ONBOARDING_DATA);

  const currentStepIndex = STEP_ORDER.indexOf(currentStep);
  const navStep = currentStepIndex + 1;

  // Load saved progress and data on mount
  useEffect(() => {
    const loadSavedState = async () => {
      try {
        // Check if onboarding is already complete
        const completed = await isOnboardingComplete();
        if (completed) {
          router.replace('/auth');
          return;
        }

        const [savedData, savedProgress] = await Promise.all([
          getOnboardingData(),
          getOnboardingProgress(),
        ]);

        if (savedData) {
          setData(savedData);
        }

        if (savedProgress) {
          const step = savedProgress.currentStep as OnboardingStep;

          // If user was on the last step (duration), auto-complete onboarding
          if (step === 'duration') {
            await setOnboardingComplete();
            await clearOnboardingProgress();
            router.replace('/auth');
            return;
          }

          if (STEP_ORDER.includes(step)) {
            setCurrentStep(step);
          }
        }
      } catch (error) {
        console.error('Error loading onboarding state:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSavedState();
  }, []);

  // Helper to save current progress
  const saveProgress = (step: OnboardingStep) => {
    saveOnboardingProgress({
      currentStep: step,
    });
  };

  const goToNextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEP_ORDER.length) {
      const nextStep = STEP_ORDER[nextIndex];
      setCurrentStep(nextStep);
      saveProgress(nextStep);
    } else {
      handleComplete();
    }
  };

  const goToPreviousStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      const prevStep = STEP_ORDER[prevIndex];
      setCurrentStep(prevStep);
      saveProgress(prevStep);
    }
  };

  const handleComplete = async () => {
    // Save onboarding data and mark complete
    await saveOnboardingData(data);
    await setOnboardingComplete();
    await clearOnboardingProgress();

    // Navigate to auth screen
    router.replace('/auth');
  };

  // Update data helpers - save immediately to prevent data loss
  const updateData = <K extends keyof OnboardingData>(
    key: K,
    value: OnboardingData[K]
  ) => {
    setData((prev) => {
      const newData = { ...prev, [key]: value };
      saveOnboardingData(newData);
      return newData;
    });
  };

  // Check if we can proceed (validation per step)
  const canProceed = (): boolean => {
    switch (currentStep) {
      case 'equipment':
        return data.equipment.length > 0;
      case 'muscle_focus':
        return data.focusAreas.length > 0 && data.focusAreas.length <= 4;
      case 'duration':
        return !!data.workoutDuration;
      default:
        return true;
    }
  };

  // Show loading indicator while restoring saved state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  // Render content based on current step
  const renderContent = () => {
    switch (currentStep) {
      case 'equipment':
        return (
          <EquipmentScreen
            value={data.equipment}
            onChange={(equipment: Equipment[]) => updateData('equipment', equipment)}
          />
        );

      case 'muscle_focus':
        return (
          <MuscleGroupScreen
            value={data.focusAreas}
            onChange={(muscles: MuscleGroup[]) => updateData('focusAreas', muscles)}
          />
        );

      case 'duration':
        return (
          <DurationScreen
            value={data.workoutDuration}
            onChange={(duration: WorkoutDuration) => updateData('workoutDuration', duration)}
          />
        );

      default:
        return null;
    }
  };

  const isLastStep = currentStep === 'duration';

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Header - persistent */}
          <View style={styles.header}>
            <Text style={styles.logo}>FORGE</Text>
          </View>

          {/* Step Navigation - persistent, animates on step change */}
          <OnboardingNav
            currentStep={navStep}
            totalSteps={TOTAL_NAV_STEPS}
            onBack={currentStepIndex > 0 ? goToPreviousStep : undefined}
          />

          {/* Content - changes per step */}
          <View style={styles.content}>
            {renderContent()}
          </View>

          {/* Footer - persistent */}
          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.continueButton,
                !canProceed() && styles.continueButtonDisabled,
                pressed && canProceed() && styles.buttonPressed,
              ]}
              onPress={isLastStep ? handleComplete : goToNextStep}
              disabled={!canProceed()}
            >
              <Text style={[
                styles.continueButtonText,
                !canProceed() && styles.continueButtonTextDisabled,
              ]}>
                {isLastStep ? 'FINISH' : 'CONTINUE'}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Brand.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.text,
    letterSpacing: 4,
    opacity: 0.9,
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  continueButton: {
    backgroundColor: Brand.primary,
    borderRadius: 12,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#333',
  },
  buttonPressed: {
    opacity: 0.8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#000',
  },
  continueButtonTextDisabled: {
    color: '#666',
  },
});
