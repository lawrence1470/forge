import { View, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { NumberInput } from '../NumberInput';
import { WeightUnit } from '@/types/onboarding';
import { Spacing } from '@/constants/theme';

interface BodyStatsScreenProps {
  currentWeight: string;
  targetWeight: string;
  weightUnit: WeightUnit;
  onCurrentWeightChange: (value: string) => void;
  onTargetWeightChange: (value: string) => void;
  onUnitChange: (unit: WeightUnit) => void;
  onNext: () => void;
  onBack: () => void;
}

export function BodyStatsScreen({
  currentWeight,
  targetWeight,
  weightUnit,
  onCurrentWeightChange,
  onTargetWeightChange,
  onUnitChange,
  onNext,
  onBack,
}: BodyStatsScreenProps) {
  // Allow continuing even with empty values since these are optional
  return (
    <OnboardingLayout
      title="BODY STATS"
      subtitle="Track your starting point and goal"
      currentStep={6}
      totalSteps={7}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={false}
      orbHue={60}
      showSkip={true}
      onSkip={onNext}
    >
      <View style={styles.container}>
        <NumberInput
          label="CURRENT WEIGHT"
          value={currentWeight}
          onChangeText={onCurrentWeightChange}
          placeholder="0"
          unitOptions={[
            { value: 'lb', label: 'LB' },
            { value: 'kg', label: 'KG' },
          ]}
          selectedUnit={weightUnit}
          onUnitChange={(unit) => onUnitChange(unit as WeightUnit)}
          optional={true}
        />

        <NumberInput
          label="TARGET WEIGHT"
          value={targetWeight}
          onChangeText={onTargetWeightChange}
          placeholder="0"
          unitOptions={[
            { value: 'lb', label: 'LB' },
            { value: 'kg', label: 'KG' },
          ]}
          selectedUnit={weightUnit}
          onUnitChange={(unit) => onUnitChange(unit as WeightUnit)}
          optional={true}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xl,
  },
});
