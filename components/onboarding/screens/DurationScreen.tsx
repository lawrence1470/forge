import { View, Text, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { ChipSelect } from '../ChipSelect';
import { WorkoutDuration, WORKOUT_DURATION_OPTIONS } from '@/types/onboarding';
import { Brand, Spacing } from '@/constants/theme';

interface DurationScreenProps {
  value: WorkoutDuration | null;
  onChange: (duration: WorkoutDuration) => void;
}

export function DurationScreen({ value, onChange }: DurationScreenProps) {
  return (
    <OnboardingLayout
      title="SESSION LENGTH"
      subtitle="How long do you want to train?"
      orbHue={60}
    >
      <View style={styles.container}>
        <Text style={styles.hint}>SELECT YOUR PREFERRED DURATION</Text>
        <ChipSelect
          options={WORKOUT_DURATION_OPTIONS.map((opt) => ({
            value: opt.value,
            label: opt.label,
          }))}
          selected={value ? [value] : []}
          onSelect={(selected) => onChange(selected as WorkoutDuration)}
          multiSelect={false}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  hint: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textTertiary,
  },
});
