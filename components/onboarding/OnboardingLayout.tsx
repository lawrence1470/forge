import { View, Text, StyleSheet, SafeAreaView, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import MiniOrb from '@/components/MiniOrb';
import { OnboardingNav } from './OnboardingNav';
import { Brand, Spacing } from '@/constants/theme';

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
  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>FORGE</Text>
            {showSkip && onSkip && (
              <Pressable
                style={({ pressed }) => [styles.skipButton, pressed && styles.buttonPressed]}
                onPress={onSkip}
              >
                <Text style={styles.skipText}>SKIP</Text>
              </Pressable>
            )}
          </View>

          {/* Step Navigation - moved to top */}
          <OnboardingNav
            currentStep={currentStep}
            totalSteps={totalSteps}
            onBack={onBack}
          />

          {/* Content */}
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

          {/* Footer with Continue Button */}
          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.continueButton,
                nextDisabled && styles.continueButtonDisabled,
                pressed && !nextDisabled && styles.buttonPressed,
              ]}
              onPress={onNext}
              disabled={nextDisabled}
            >
              <Text style={[
                styles.continueButtonText,
                nextDisabled && styles.continueButtonTextDisabled,
              ]}>
                {nextLabel}
              </Text>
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
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    position: 'relative',
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.text,
    letterSpacing: 4,
    opacity: 0.9,
  },
  skipButton: {
    position: 'absolute',
    right: Spacing.xl,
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
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  continueButton: {
    backgroundColor: Brand.primary,
    borderRadius: 12,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#333',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#000',
  },
  continueButtonTextDisabled: {
    color: '#666',
  },
});
