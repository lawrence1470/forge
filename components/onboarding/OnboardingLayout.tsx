import { View, Text, StyleSheet, ScrollView } from 'react-native';
import MiniOrb from '@/components/MiniOrb';
import { Brand, Spacing } from '@/constants/theme';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  orbHue?: number;
}

export function OnboardingLayout({
  children,
  title,
  subtitle,
  orbHue = 180,
}: OnboardingLayoutProps) {
  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.titleContainer}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          <MiniOrb hue={orbHue} size={40} />
        </View>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>

      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  titleContainer: {
    marginBottom: Spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 2,
    color: Brand.text,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Brand.textSecondary,
    lineHeight: 24,
    opacity: 0.8,
  },
  content: {
    flex: 1,
  },
});
