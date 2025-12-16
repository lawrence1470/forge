import { View, Text, StyleSheet } from 'react-native';
import { OnboardingLayout } from '../OnboardingLayout';
import { ChipSelect } from '../ChipSelect';
import { MUSCLE_GROUP_OPTIONS } from '@/types/onboarding';
import { MuscleGroup } from '@/types/workout';
import { Brand, Spacing } from '@/constants/theme';

interface MuscleGroupScreenProps {
  value: MuscleGroup[];
  onChange: (muscles: MuscleGroup[]) => void;
}

const MAX_SELECTIONS = 4;

export function MuscleGroupScreen({ value, onChange }: MuscleGroupScreenProps) {
  const handleSelect = (selected: string) => {
    const muscle = selected as MuscleGroup;
    if (value.includes(muscle)) {
      onChange(value.filter((m) => m !== muscle));
    } else if (value.length < MAX_SELECTIONS) {
      onChange([...value, muscle]);
    }
  };

  // Group options by category
  const upperBody = MUSCLE_GROUP_OPTIONS.filter((opt) => opt.category === 'upper');
  const lowerBody = MUSCLE_GROUP_OPTIONS.filter((opt) => opt.category === 'lower');
  const core = MUSCLE_GROUP_OPTIONS.filter((opt) => opt.category === 'core');

  return (
    <OnboardingLayout
      title="FOCUS AREAS"
      subtitle="Which muscles do you want to prioritize?"
      orbHue={280}
    >
      <View style={styles.container}>
        <Text style={styles.counter}>
          {value.length}/{MAX_SELECTIONS} SELECTED
        </Text>

        {/* Upper Body */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>UPPER BODY</Text>
          <ChipSelect
            options={upperBody.map((opt) => ({
              value: opt.value,
              label: opt.label,
              icon: opt.icon,
            }))}
            selected={value}
            onSelect={handleSelect}
            multiSelect={true}
            maxSelect={MAX_SELECTIONS}
          />
        </View>

        {/* Lower Body */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>LOWER BODY</Text>
          <ChipSelect
            options={lowerBody.map((opt) => ({
              value: opt.value,
              label: opt.label,
              icon: opt.icon,
            }))}
            selected={value}
            onSelect={handleSelect}
            multiSelect={true}
            maxSelect={MAX_SELECTIONS}
          />
        </View>

        {/* Core */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CORE</Text>
          <ChipSelect
            options={core.map((opt) => ({
              value: opt.value,
              label: opt.label,
              icon: opt.icon,
            }))}
            selected={value}
            onSelect={handleSelect}
            multiSelect={true}
            maxSelect={MAX_SELECTIONS}
          />
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  counter: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.primary,
    textAlign: 'center',
  },
  section: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textTertiary,
  },
});
