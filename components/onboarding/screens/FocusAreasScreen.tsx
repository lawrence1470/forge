import { View, Text, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { ChipSelect } from '../ChipSelect';
import { FocusArea, FOCUS_AREA_OPTIONS } from '@/types/onboarding';
import { Brand, Spacing } from '@/constants/theme';

interface FocusAreasScreenProps {
  value: FocusArea[];
  onChange: (areas: FocusArea[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function FocusAreasScreen({ value, onChange, onNext, onBack }: FocusAreasScreenProps) {
  const handleSelect = (selected: string) => {
    const area = selected as FocusArea;
    if (value.includes(area)) {
      onChange(value.filter((a) => a !== area));
    } else if (value.length < 4) {
      onChange([...value, area]);
    }
  };

  return (
    <OnboardingLayout
      title="FOCUS AREAS"
      subtitle="What do you want to prioritize?"
      currentStep={5}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={value.length === 0}
      orbHue={300}
    >
      <View style={styles.container}>
        <Text style={styles.hint}>SELECT UP TO 4</Text>
        <ChipSelect
          options={FOCUS_AREA_OPTIONS.map((opt) => ({
            value: opt.value,
            label: opt.label,
            icon: opt.icon,
          }))}
          selected={value}
          onSelect={handleSelect}
          multiSelect={true}
          maxSelect={4}
        />
        <Text style={styles.selectedCount}>
          {value.length}/4 SELECTED
        </Text>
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
  selectedCount: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.primary,
    textAlign: 'center',
  },
});
