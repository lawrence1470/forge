import { useState } from 'react';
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
import { saveOnboardingData, setOnboardingComplete } from '@/lib/storage';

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

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [data, setData] = useState<OnboardingData>(DEFAULT_ONBOARDING_DATA);

  // For body stats, we use strings to handle input
  const [currentWeightInput, setCurrentWeightInput] = useState('');
  const [targetWeightInput, setTargetWeightInput] = useState('');

  const currentStepIndex = STEP_ORDER.indexOf(currentStep);

  const goToNextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEP_ORDER.length) {
      setCurrentStep(STEP_ORDER[nextIndex]);
    } else {
      handleComplete();
    }
  };

  const goToPreviousStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEP_ORDER[prevIndex]);
    }
  };

  const handleComplete = async () => {
    // Convert weight inputs to numbers
    const finalData: OnboardingData = {
      ...data,
      currentWeight: currentWeightInput ? parseFloat(currentWeightInput) : null,
      targetWeight: targetWeightInput ? parseFloat(targetWeightInput) : null,
    };

    // Save onboarding data
    await saveOnboardingData(finalData);
    await setOnboardingComplete();

    // Navigate to auth screen
    router.replace('/auth');
  };

  // Update data helpers
  const updateData = <K extends keyof OnboardingData>(
    key: K,
    value: OnboardingData[K]
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  // Render current step
  switch (currentStep) {
    case 'welcome':
      return <WelcomeScreen onNext={goToNextStep} />;

    case 'fitness_goal':
      return (
        <FitnessGoalScreen
          value={data.fitnessGoal}
          onChange={(value: FitnessGoal) => updateData('fitnessGoal', value)}
          onNext={goToNextStep}
          onBack={goToPreviousStep}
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
          onNext={goToNextStep}
          onBack={goToPreviousStep}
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
          onNext={goToNextStep}
          onBack={goToPreviousStep}
        />
      );

    case 'equipment':
      return (
        <EquipmentScreen
          value={data.equipment}
          onChange={(equipment: Equipment[]) => updateData('equipment', equipment)}
          onNext={goToNextStep}
          onBack={goToPreviousStep}
        />
      );

    case 'focus_areas':
      return (
        <FocusAreasScreen
          value={data.focusAreas}
          onChange={(areas: FocusArea[]) => updateData('focusAreas', areas)}
          onNext={goToNextStep}
          onBack={goToPreviousStep}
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
          onNext={goToNextStep}
          onBack={goToPreviousStep}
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
          onNext={handleComplete}
          onBack={goToPreviousStep}
        />
      );

    default:
      return <WelcomeScreen onNext={goToNextStep} />;
  }
}
