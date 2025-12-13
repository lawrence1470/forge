import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

const { width } = Dimensions.get('window');

interface OnboardingSlideProps {
  icon: string;
  title: string;
  description: string;
  highlight?: string;
}

export function OnboardingSlide({ icon, title, description, highlight }: OnboardingSlideProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>

      {highlight && (
        <View style={styles.highlightBadge}>
          <Text style={styles.highlightText}>{highlight}</Text>
        </View>
      )}

      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.xl,
    backgroundColor: Brand.darkCard,
    borderWidth: 1,
    borderColor: Brand.darkCardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  icon: {
    fontSize: 56,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  highlightBadge: {
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  highlightText: {
    color: Brand.dark,
    fontWeight: '600',
    fontSize: 14,
  },
  description: {
    fontSize: 17,
    color: '#9BA1A6',
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 320,
  },
});
