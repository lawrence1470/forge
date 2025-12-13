import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

interface NumberInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  unit?: string;
  unitOptions?: { value: string; label: string }[];
  selectedUnit?: string;
  onUnitChange?: (unit: string) => void;
  optional?: boolean;
}

export function NumberInput({
  label,
  value,
  onChangeText,
  placeholder = '0',
  unit,
  unitOptions,
  selectedUnit,
  onUnitChange,
  optional = false,
}: NumberInputProps) {
  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {optional && <Text style={styles.optional}>OPTIONAL</Text>}
      </View>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Brand.textTertiary}
          keyboardType="numeric"
        />
        {unit && !unitOptions && (
          <View style={styles.unitBadge}>
            <Text style={styles.unitText}>{unit}</Text>
          </View>
        )}
        {unitOptions && onUnitChange && (
          <View style={styles.unitToggle}>
            {unitOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.unitOption,
                  selectedUnit === option.value && styles.unitOptionSelected,
                ]}
                onPress={() => onUnitChange(option.value)}
              >
                <Text
                  style={[
                    styles.unitOptionText,
                    selectedUnit === option.value && styles.unitOptionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textSecondary,
  },
  optional: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    color: Brand.textTertiary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.text,
  },
  unitBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  unitText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    color: Brand.textSecondary,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.lg,
    padding: 4,
  },
  unitOption: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  unitOptionSelected: {
    backgroundColor: Brand.primary,
  },
  unitOptionText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    color: Brand.textSecondary,
  },
  unitOptionTextSelected: {
    color: '#000000',
  },
});
