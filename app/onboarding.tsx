import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';

import {
  WelcomeScreen,
  FitnessGoalScreen,
  ExperienceScreen,
  ScheduleScreen,
  EquipmentScreen,
  FocusAreasScreen,
  BodyStatsScreen,
  LimitationsScreen,
} from '@/components/onboarding/screens';
import { OnboardingNav } from '@/components/onboarding/OnboardingNav';
import {
  OnboardingData,
  DEFAULT_ONBOARDING_DATA,
  FitnessGoal,
  ExperienceLevel,
  AgeRange,
  WorkoutFrequency,
  WorkoutDuration,
  Equipment,
  FocusArea,
  Limitation,
  WeightUnit,
} from '@/types/onboarding';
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

type OnboardingStep =
  | 'welcome'
  | 'fitness_goal'
  | 'experience'
  | 'schedule'
  | 'equipment'
  | 'focus_areas'
  | 'body_stats'
  | 'limitations';

const STEP_ORDER: OnboardingStep[] = [
  'welcome',
  'fitness_goal',
  'experience',
  'schedule',
  'equipment',
  'focus_areas',
  'body_stats',
  'limitations',
];

// Total steps excluding welcome (welcome doesn't show nav)
const TOTAL_NAV_STEPS = 7;

export default function OnboardingScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [data, setData] = useState<OnboardingData>(DEFAULT_ONBOARDING_DATA);

  // For body stats, we use strings to handle input
  const [currentWeightInput, setCurrentWeightInput] = useState('');
  const [targetWeightInput, setTargetWeightInput] = useState('');

  const currentStepIndex = STEP_ORDER.indexOf(currentStep);
  // Nav step is 1-based and excludes welcome screen
  const navStep = currentStepIndex; // welcome=0, fitness_goal=1, etc.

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

          // If user was on the last step (limitations), auto-complete onboarding
          if (step === 'limitations') {
            await setOnboardingComplete();
            await clearOnboardingProgress();
            router.replace('/auth');
            return;
          }

          if (STEP_ORDER.includes(step)) {
            setCurrentStep(step);
          }
          setCurrentWeightInput(savedProgress.currentWeightInput || '');
          setTargetWeightInput(savedProgress.targetWeightInput || '');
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
  const saveProgress = (step: OnboardingStep, weightCurrent: string, weightTarget: string) => {
    saveOnboardingProgress({
      currentStep: step,
      currentWeightInput: weightCurrent,
      targetWeightInput: weightTarget,
    });
  };

  const goToNextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEP_ORDER.length) {
      const nextStep = STEP_ORDER[nextIndex];
      setCurrentStep(nextStep);
      // Save progress immediately with the NEW step
      saveProgress(nextStep, currentWeightInput, targetWeightInput);
    } else {
      handleComplete();
    }
  };

  const goToPreviousStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      const prevStep = STEP_ORDER[prevIndex];
      setCurrentStep(prevStep);
      // Save progress immediately with the NEW step
      saveProgress(prevStep, currentWeightInput, targetWeightInput);
    }
  };

  const handleComplete = async () => {
    // Convert weight inputs to numbers
    const finalData: OnboardingData = {
      ...data,
      currentWeight: currentWeightInput ? parseFloat(currentWeightInput) : null,
      targetWeight: targetWeightInput ? parseFloat(targetWeightInput) : null,
    };

    // Save onboarding data and mark complete
    await saveOnboardingData(finalData);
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
      // Save data immediately to storage
      saveOnboardingData(newData);
      return newData;
    });
  };

  // Check if we can proceed (validation per step)
  const canProceed = (): boolean => {
    switch (currentStep) {
      case 'welcome':
        return true;
      case 'fitness_goal':
        return !!data.fitnessGoal;
      case 'experience':
        return !!data.experienceLevel && !!data.ageRange;
      case 'schedule':
        return !!data.workoutFrequency && !!data.workoutDuration;
      case 'equipment':
        return data.equipment.length > 0;
      case 'focus_areas':
        return data.focusAreas.length > 0;
      case 'body_stats':
        return true; // Optional
      case 'limitations':
        return true; // Optional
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

  // Welcome screen has its own layout
  if (currentStep === 'welcome') {
    return <WelcomeScreen onNext={goToNextStep} />;
  }

  // Render content based on current step
  const renderContent = () => {
    switch (currentStep) {
      case 'fitness_goal':
        return (
          <FitnessGoalScreen
            value={data.fitnessGoal}
            onChange={(value: FitnessGoal) => updateData('fitnessGoal', value)}
          />
        );

      case 'experience':
        return (
          <ExperienceScreen
            experienceLevel={data.experienceLevel}
            ageRange={data.ageRange}
            onExperienceChange={(value: ExperienceLevel) =>
              updateData('experienceLevel', value)
            }
            onAgeChange={(value: AgeRange) => updateData('ageRange', value)}
          />
        );

      case 'schedule':
        return (
          <ScheduleScreen
            frequency={data.workoutFrequency}
            duration={data.workoutDuration}
            onFrequencyChange={(value: WorkoutFrequency) =>
              updateData('workoutFrequency', value)
            }
            onDurationChange={(value: WorkoutDuration) =>
              updateData('workoutDuration', value)
            }
          />
        );

      case 'equipment':
        return (
          <EquipmentScreen
            value={data.equipment}
            onChange={(equipment: Equipment[]) => updateData('equipment', equipment)}
          />
        );

      case 'focus_areas':
        return (
          <FocusAreasScreen
            value={data.focusAreas}
            onChange={(areas: FocusArea[]) => updateData('focusAreas', areas)}
          />
        );

      case 'body_stats':
        return (
          <BodyStatsScreen
            currentWeight={currentWeightInput}
            targetWeight={targetWeightInput}
            weightUnit={data.weightUnit}
            onCurrentWeightChange={setCurrentWeightInput}
            onTargetWeightChange={setTargetWeightInput}
            onUnitChange={(unit: WeightUnit) => updateData('weightUnit', unit)}
          />
        );

      case 'limitations':
        return (
          <LimitationsScreen
            value={data.limitations}
            otherText={data.limitationsOther}
            onChange={(limitations: Limitation[]) =>
              updateData('limitations', limitations)
            }
            onOtherTextChange={(text: string) =>
              updateData('limitationsOther', text)
            }
          />
        );

      default:
        return null;
    }
  };

  const isLastStep = currentStep === 'limitations';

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
            onBack={currentStepIndex > 1 ? goToPreviousStep : undefined}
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
