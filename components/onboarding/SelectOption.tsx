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
      {/* Glow effect when selected */}
      {selected && <View style={styles.glowOverlay} />}

      {icon && (
        <View style={[styles.iconContainer, selected && styles.iconContainerSelected]}>
          <Text style={styles.icon}>{icon}</Text>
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
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md + 4,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  containerCompact: {
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  containerSelected: {
    backgroundColor: 'rgba(202, 255, 0, 0.08)',
    borderColor: Brand.primary,
    borderWidth: 2,
  },
  containerPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  glowOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(202, 255, 0, 0.05)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerSelected: {
    backgroundColor: 'rgba(202, 255, 0, 0.15)',
  },
  icon: {
    fontSize: 26,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Brand.text,
  },
  labelSelected: {
    color: Brand.primary,
  },
  description: {
    fontSize: 13,
    fontWeight: '500',
    color: Brand.textSecondary,
    marginTop: 4,
  },
  descriptionSelected: {
    color: 'rgba(202, 255, 0, 0.7)',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: Brand.primary,
    backgroundColor: 'rgba(202, 255, 0, 0.1)',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Brand.primary,
  },
});
