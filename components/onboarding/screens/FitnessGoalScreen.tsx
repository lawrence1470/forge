import { View, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { SelectOption } from '../SelectOption';
import { FitnessGoal, FITNESS_GOAL_OPTIONS } from '@/types/onboarding';
import { Spacing } from '@/constants/theme';

interface FitnessGoalScreenProps {
  value: FitnessGoal | null;
  onChange: (value: FitnessGoal) => void;
  onNext: () => void;
  onBack: () => void;
}

export function FitnessGoalScreen({ value, onChange, onNext, onBack }: FitnessGoalScreenProps) {
  return (
    <OnboardingLayout
      title="WHAT'S YOUR GOAL?"
      subtitle="Choose your primary fitness objective"
      currentStep={1}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={!value}
      orbHue={160}
    >
      <View style={styles.options}>
        {FITNESS_GOAL_OPTIONS.map((option) => (
          <SelectOption
            key={option.value}
            label={option.label}
            icon={option.icon}
            selected={value === option.value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: Spacing.sm,
  },
});
