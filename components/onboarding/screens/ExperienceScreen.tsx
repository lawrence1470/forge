import { View, Text, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { SelectOption } from '../SelectOption';
import { ChipSelect } from '../ChipSelect';
import { ExperienceLevel, AgeRange, EXPERIENCE_LEVEL_OPTIONS, AGE_RANGE_OPTIONS } from '@/types/onboarding';
import { Brand, Spacing } from '@/constants/theme';

interface ExperienceScreenProps {
  experienceLevel: ExperienceLevel | null;
  ageRange: AgeRange | null;
  onExperienceChange: (value: ExperienceLevel) => void;
  onAgeChange: (value: AgeRange) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ExperienceScreen({
  experienceLevel,
  ageRange,
  onExperienceChange,
  onAgeChange,
  onNext,
  onBack,
}: ExperienceScreenProps) {
  return (
    <OnboardingLayout
      title="ABOUT YOU"
      subtitle="Tell us about your fitness background"
      currentStep={2}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={!experienceLevel || !ageRange}
      orbHue={200}
    >
      <View style={styles.container}>
        {/* Experience Level */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>EXPERIENCE LEVEL</Text>
          <View style={styles.options}>
            {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
              <SelectOption
                key={option.value}
                label={option.label}
                description={option.description}
                selected={experienceLevel === option.value}
                onPress={() => onExperienceChange(option.value)}
              />
            ))}
          </View>
        </View>

        {/* Age Range */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>AGE RANGE</Text>
          <ChipSelect
            options={AGE_RANGE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
            selected={ageRange ? [ageRange] : []}
            onSelect={(value) => onAgeChange(value as AgeRange)}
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
