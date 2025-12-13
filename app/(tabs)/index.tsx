import { View, Text, StyleSheet, SafeAreaView, Pressable, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Brand, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { resetOnboarding } from '@/lib/storage';

export default function HomeScreen() {
  const { session } = useAuth();
  const isSignedIn = !!session;
  const userName = session?.user?.user_metadata?.full_name?.split(' ')[0] || 'there';

  // DEV: Long press logo to reset onboarding
  const handleLogoLongPress = async () => {
    Alert.alert(
      'Reset Onboarding',
      'This will reset your onboarding progress. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetOnboarding();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable onLongPress={handleLogoLongPress} delayLongPress={1000}>
              <Text style={styles.logo}>FORGE</Text>
            </Pressable>
            <View style={styles.avatarButton}>
              <Text style={styles.avatarText}>
                {isSignedIn ? userName.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Text style={styles.greeting}>
              {isSignedIn ? `WELCOME BACK` : 'WELCOME TO'}
            </Text>
            <Text style={styles.heroTitle}>
              {isSignedIn ? userName.toUpperCase() : 'FORGE'}
            </Text>
            <Text style={styles.heroSubtitle}>
              {isSignedIn
                ? 'Ready to crush your workout?'
                : 'Build your strongest self'}
            </Text>
          </View>

          {isSignedIn ? (
            <>
              {/* Stats Cards */}
              <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>0</Text>
                  <Text style={styles.statLabel}>WORKOUTS</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>0</Text>
                  <Text style={styles.statLabel}>STREAK</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>0</Text>
                  <Text style={styles.statLabel}>PRS</Text>
                </View>
              </View>

              {/* Quick Actions */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>QUICK START</Text>
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>START WORKOUT</Text>
                </Pressable>
              </View>

              {/* Recent Activity */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
                <View style={styles.emptyState}>
                  <Text style={styles.emptyEmoji}>💪</Text>
                  <Text style={styles.emptyTitle}>NO WORKOUTS YET</Text>
                  <Text style={styles.emptySubtitle}>
                    Start your first workout to see your activity here
                  </Text>
                </View>
              </View>
            </>
          ) : (
            /* Guest State */
            <View style={styles.guestContent}>
              {/* Feature highlights */}
              <View style={styles.featuresContainer}>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>📊</Text>
                  <View style={styles.featureText}>
                    <Text style={styles.featureTitle}>TRACK PROGRESS</Text>
                    <Text style={styles.featureDescription}>
                      Monitor your gains over time
                    </Text>
                  </View>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>🎯</Text>
                  <View style={styles.featureText}>
                    <Text style={styles.featureTitle}>SET GOALS</Text>
                    <Text style={styles.featureDescription}>
                      Achieve your fitness targets
                    </Text>
                  </View>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>🏆</Text>
                  <View style={styles.featureText}>
                    <Text style={styles.featureTitle}>CRUSH PRS</Text>
                    <Text style={styles.featureDescription}>
                      Celebrate every personal record
                    </Text>
                  </View>
                </View>
              </View>

              {/* CTA */}
              <View style={styles.ctaContainer}>
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => router.push('/auth')}
                >
                  <Text style={styles.primaryButtonText}>GET STARTED</Text>
                </Pressable>
                <Text style={styles.ctaHint}>
                  Sign up to start tracking your workouts
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  logo: {
    ...Typography.logo,
    color: Brand.text,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.text,
    letterSpacing: 1,
  },
  heroSection: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 3,
    color: Brand.textSecondary,
    marginBottom: Spacing.sm,
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: 4,
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    ...Typography.bodyLarge,
    color: Brand.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 2,
    color: Brand.text,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.textSecondary,
  },
  section: {
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3,
    color: Brand.textTertiary,
    marginBottom: Spacing.md,
  },
  primaryButton: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#000000',
  },
  emptyState: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.text,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    ...Typography.bodyMedium,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  guestContent: {
    paddingHorizontal: Spacing.xl,
    flex: 1,
  },
  featuresContainer: {
    gap: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  featureIcon: {
    fontSize: 32,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.text,
    marginBottom: 4,
  },
  featureDescription: {
    ...Typography.bodySmall,
    color: Brand.textSecondary,
  },
  ctaContainer: {
    gap: Spacing.md,
  },
  ctaHint: {
    ...Typography.bodySmall,
    color: Brand.textTertiary,
    textAlign: 'center',
  },
});
