import { View, Text, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { ChipSelect } from '../ChipSelect';
import { Equipment, EQUIPMENT_OPTIONS } from '@/types/onboarding';
import { Brand, Spacing } from '@/constants/theme';

interface EquipmentScreenProps {
  value: Equipment[];
  onChange: (equipment: Equipment[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function EquipmentScreen({ value, onChange, onNext, onBack }: EquipmentScreenProps) {
  const handleSelect = (selected: string) => {
    const equipment = selected as Equipment;
    if (value.includes(equipment)) {
      onChange(value.filter((e) => e !== equipment));
    } else {
      onChange([...value, equipment]);
    }
  };

  return (
    <OnboardingLayout
      title="YOUR EQUIPMENT"
      subtitle="Select all equipment you have access to"
      currentStep={4}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={value.length === 0}
      orbHue={260}
    >
      <View style={styles.container}>
        <Text style={styles.hint}>SELECT ALL THAT APPLY</Text>
        <ChipSelect
          options={EQUIPMENT_OPTIONS.map((opt) => ({
            value: opt.value,
            label: opt.label,
            icon: opt.icon,
          }))}
          selected={value}
          onSelect={handleSelect}
          multiSelect={true}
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
