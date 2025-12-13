import { Pressable, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';
import type { IconName } from '@/types/onboarding';

interface ChipOption {
  value: string;
  label: string;
  icon?: IconName;
}

interface ChipSelectProps {
  options: ChipOption[];
  selected: string[];
  onSelect: (value: string) => void;
  multiSelect?: boolean;
  maxSelect?: number;
}

export function ChipSelect({
  options,
  selected,
  onSelect,
  multiSelect = true,
  maxSelect,
}: ChipSelectProps) {
  const handlePress = (value: string) => {
    if (!multiSelect) {
      onSelect(value);
      return;
    }

    const isSelected = selected.includes(value);
    if (isSelected) {
      onSelect(value); // Will be handled by parent to remove
    } else if (!maxSelect || selected.length < maxSelect) {
      onSelect(value);
    }
  };

  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        return (
          <Pressable
            key={option.value}
            style={({ pressed }) => [
              styles.chip,
              isSelected && styles.chipSelected,
              pressed && styles.chipPressed,
            ]}
            onPress={() => handlePress(option.value)}
          >
            {option.icon && (
              <Ionicons
                name={option.icon}
                size={16}
                color={isSelected ? Brand.primary : Brand.textSecondary}
              />
            )}
            <Text style={[styles.label, isSelected && styles.labelSelected]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  chipSelected: {
    backgroundColor: 'rgba(202, 255, 0, 0.15)',
    borderColor: Brand.primary,
  },
  chipPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: Brand.text,
  },
  labelSelected: {
    color: Brand.primary,
  },
});
