import { Pressable, Text, StyleSheet, View } from 'react-native';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

interface SelectOptionProps {
  label: string;
  icon?: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  variant?: 'default' | 'compact';
}

export function SelectOption({
  label,
  icon,
  description,
  selected,
  onPress,
  variant = 'default',
}: SelectOptionProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        variant === 'compact' && styles.containerCompact,
        selected && styles.containerSelected,
        pressed && styles.containerPressed,
      ]}
      onPress={onPress}
    >
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <View style={styles.textContainer}>
        <Text style={[styles.label, selected && styles.labelSelected]}>
          {label}
        </Text>
        {description && (
          <Text style={[styles.description, selected && styles.descriptionSelected]}>
            {description}
          </Text>
        )}
      </View>
      {selected && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  containerCompact: {
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
  },
  containerSelected: {
    backgroundColor: 'rgba(202, 255, 0, 0.1)',
    borderColor: Brand.primary,
  },
  containerPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.text,
  },
  labelSelected: {
    color: Brand.primary,
  },
  description: {
    fontSize: 12,
    fontWeight: '500',
    color: Brand.textSecondary,
    marginTop: 2,
  },
  descriptionSelected: {
    color: 'rgba(202, 255, 0, 0.7)',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
});
