import { Pressable, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';
import type { IconName } from '@/types/onboarding';

interface SelectOptionProps {
  label: string;
  icon?: IconName;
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
  const isCompact = variant === 'compact';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        isCompact && styles.containerCompact,
        selected && styles.containerSelected,
        pressed && styles.containerPressed,
      ]}
      onPress={onPress}
    >
      {icon && (
        <View style={[styles.iconContainer, selected && styles.iconContainerSelected]}>
          <Ionicons
            name={icon}
            size={isCompact ? 18 : 22}
            color={selected ? Brand.primary : Brand.textSecondary}
          />
        </View>
      )}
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
      <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
        {selected && <View style={styles.radioInner} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  containerCompact: {
    paddingVertical: Spacing.xs + 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  containerSelected: {
    backgroundColor: 'rgba(202, 255, 0, 0.06)',
    borderColor: Brand.primary,
    borderWidth: 1.5,
  },
  containerPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerSelected: {
    backgroundColor: 'rgba(202, 255, 0, 0.12)',
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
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
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: Brand.primary,
    backgroundColor: 'rgba(202, 255, 0, 0.1)',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Brand.primary,
  },
});
