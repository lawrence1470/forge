import { View, Text, StyleSheet, SafeAreaView, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useMemo } from 'react';
import { makeMutable } from 'react-native-reanimated';
import Orb from '@/components/Orb';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  orbHue?: number;
  showSkip?: boolean;
  onSkip?: () => void;
}

export function OnboardingLayout({
  children,
  title,
  subtitle,
  currentStep,
  totalSteps,
  onNext,
  onBack,
  nextLabel = 'CONTINUE',
  nextDisabled = false,
  orbHue = 180,
  showSkip = false,
  onSkip,
}: OnboardingLayoutProps) {
  const intensity = useMemo(() => makeMutable(0.35), []);

  return (
    <View style={styles.container}>
      <View style={styles.orbContainer}>
        <Orb hue={orbHue} intensity={intensity} autoRotate={true} hueByIntensity={true} />
      </View>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {onBack && (
                <Pressable
                  style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]}
                  onPress={onBack}
                >
                  <Text style={styles.backText}>←</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.logo}>FORGE</Text>
            <View style={styles.headerRight}>
              {showSkip && onSkip && (
                <Pressable
                  style={({ pressed }) => [styles.skipButton, pressed && styles.buttonPressed]}
                  onPress={onSkip}
                >
                  <Text style={styles.skipText}>SKIP</Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Progress */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(currentStep / totalSteps) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {currentStep} OF {totalSteps}
            </Text>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>

            <View style={styles.content}>{children}</View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.nextButton,
                pressed && styles.buttonPressed,
                nextDisabled && styles.nextButtonDisabled,
              ]}
              onPress={onNext}
              disabled={nextDisabled}
            >
              <Text style={[styles.nextButtonText, nextDisabled && styles.nextButtonTextDisabled]}>
                {nextLabel}
              </Text>
              <Text style={[styles.nextArrow, nextDisabled && styles.nextButtonTextDisabled]}>→</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  orbContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.5,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerLeft: {
    width: 44,
  },
  headerRight: {
    width: 44,
    alignItems: 'flex-end',
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.text,
    letterSpacing: 4,
    opacity: 0.9,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 20,
    color: Brand.text,
  },
  skipButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textSecondary,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Brand.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textTertiary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
  },
  titleContainer: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 2,
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Brand.textSecondary,
    lineHeight: 24,
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  nextButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#000000',
  },
  nextButtonTextDisabled: {
    color: Brand.textTertiary,
  },
  nextArrow: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
});
