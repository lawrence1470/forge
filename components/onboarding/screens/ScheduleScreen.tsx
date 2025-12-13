import { View, Text, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { SelectOption } from '../SelectOption';
import { ChipSelect } from '../ChipSelect';
import { WorkoutFrequency, WorkoutDuration, WORKOUT_FREQUENCY_OPTIONS, WORKOUT_DURATION_OPTIONS } from '@/types/onboarding';
import { Brand, Spacing } from '@/constants/theme';

interface ScheduleScreenProps {
  frequency: WorkoutFrequency | null;
  duration: WorkoutDuration | null;
  onFrequencyChange: (value: WorkoutFrequency) => void;
  onDurationChange: (value: WorkoutDuration) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ScheduleScreen({
  frequency,
  duration,
  onFrequencyChange,
  onDurationChange,
  onNext,
  onBack,
}: ScheduleScreenProps) {
  return (
    <OnboardingLayout
      title="YOUR SCHEDULE"
      subtitle="How often will you train?"
      currentStep={3}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={!frequency || !duration}
      orbHue={140}
    >
      <View style={styles.container}>
        {/* Workout Frequency */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>WORKOUTS PER WEEK</Text>
          <View style={styles.options}>
            {WORKOUT_FREQUENCY_OPTIONS.map((option) => (
              <SelectOption
                key={option.value}
                label={option.label}
                description={option.description}
                selected={frequency === option.value}
                onPress={() => onFrequencyChange(option.value)}
              />
            ))}
          </View>
        </View>

        {/* Workout Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SESSION LENGTH</Text>
          <ChipSelect
            options={WORKOUT_DURATION_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
            selected={duration ? [duration] : []}
            onSelect={(value) => onDurationChange(value as WorkoutDuration)}
            multiSelect={false}
          />
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textSecondary,
  },
  options: {
    gap: Spacing.sm,
  },
});
