import { View, Text, TextInput, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { SelectOption } from '../SelectOption';
import { Limitation, LIMITATION_OPTIONS } from '@/types/onboarding';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

interface LimitationsScreenProps {
  value: Limitation[];
  otherText: string;
  onChange: (limitations: Limitation[]) => void;
  onOtherTextChange: (text: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function LimitationsScreen({
  value,
  otherText,
  onChange,
  onOtherTextChange,
  onNext,
  onBack,
}: LimitationsScreenProps) {
  const handleSelect = (selected: Limitation) => {
    // If selecting 'none', clear all others
    if (selected === 'none') {
      onChange(['none']);
      return;
    }

    // If something else is selected, remove 'none'
    const withoutNone = value.filter((l) => l !== 'none');

    if (value.includes(selected)) {
      const updated = withoutNone.filter((l) => l !== selected);
      onChange(updated.length === 0 ? ['none'] : updated);
    } else {
      onChange([...withoutNone, selected]);
    }
  };

  const showOtherInput = value.includes('other');

  return (
    <OnboardingLayout
      title="ANY LIMITATIONS?"
      subtitle="Help us customize workouts for you"
      currentStep={7}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={value.length === 0}
      nextLabel="FINISH"
      orbHue={20}
    >
      <View style={styles.container}>
        <View style={styles.options}>
          {LIMITATION_OPTIONS.map((option) => (
            <SelectOption
              key={option.value}
              label={option.label}
              icon={option.icon}
              selected={value.includes(option.value)}
              onPress={() => handleSelect(option.value)}
              variant="compact"
            />
          ))}
        </View>

        {showOtherInput && (
          <View style={styles.otherInputContainer}>
            <Text style={styles.otherLabel}>DESCRIBE YOUR LIMITATION</Text>
            <TextInput
              style={styles.otherInput}
              value={otherText}
              onChangeText={onOtherTextChange}
              placeholder="e.g., Hip flexibility issues"
              placeholderTextColor={Brand.textTertiary}
              multiline
              numberOfLines={3}
            />
          </View>
        )}
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xl,
  },
  options: {
    gap: Spacing.sm,
  },
  otherInputContainer: {
    gap: Spacing.sm,
  },
  otherLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textSecondary,
  },
  otherInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    fontWeight: '500',
    color: Brand.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
