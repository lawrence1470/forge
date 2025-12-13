import { View, Text, StyleSheet, SafeAreaView, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Brand, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

export default function HomeScreen() {
  const { session } = useAuth();
  const isSignedIn = !!session;
  const userName = session?.user?.user_metadata?.full_name?.split(' ')[0] || 'there';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {isSignedIn ? userName.charAt(0).toUpperCase() : '👤'}
              </Text>
            </View>
            <View>
              <Text style={styles.greeting}>
                Hello {isSignedIn ? userName : 'there'}!
              </Text>
              <Text style={styles.subGreeting}>Have a nice day!</Text>
            </View>
          </View>
        </View>

        {isSignedIn ? (
          <>
            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Workouts</Text>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statUnit}>this week</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Streak</Text>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statUnit}>days</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Minutes</Text>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statUnit}>total</Text>
              </View>
            </View>

            {/* Quick Start Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Start</Text>
              <View style={styles.workoutCard}>
                <View style={styles.workoutImagePlaceholder}>
                  <Text style={styles.workoutEmoji}>💪</Text>
                </View>
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutDays}>Start your journey</Text>
                  <Text style={styles.workoutTitle}>Full Body Workout</Text>
                  <View style={styles.workoutMeta}>
                    <Text style={styles.workoutMetaText}>📅 Today</Text>
                    <Text style={styles.workoutMetaText}>⏱ 30 mins</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Categories */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoriesScroll}
              >
                {['All', 'Full Body', 'Upper', 'Lower', 'Core', 'Cardio'].map((category, index) => (
                  <Pressable
                    key={category}
                    style={[styles.categoryChip, index === 0 && styles.categoryChipActive]}
                  >
                    <Text style={[styles.categoryText, index === 0 && styles.categoryTextActive]}>
                      {category}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </>
        ) : (
          /* Guest State */
          <View style={styles.guestContent}>
            <View style={styles.heroCard}>
              <View style={styles.heroImagePlaceholder}>
                <Text style={styles.heroEmoji}>🏋️</Text>
              </View>
              <View style={styles.heroOverlay}>
                <Text style={styles.heroLabel}>Fitness</Text>
                <Text style={styles.heroTitle}>Start Your Fitness Journey</Text>
                <Text style={styles.heroDescription}>
                  Track workouts, set goals, and achieve your fitness dreams
                </Text>
                <Pressable
                  style={({ pressed }) => [styles.heroButton, pressed && styles.pressed]}
                  onPress={() => router.push('/auth')}
                >
                  <Text style={styles.heroButtonText}>Get Started</Text>
                </Pressable>
              </View>
            </View>

            {/* Feature Cards */}
            <View style={styles.featureRow}>
              <View style={styles.featureCard}>
                <Text style={styles.featureEmoji}>📊</Text>
                <Text style={styles.featureTitle}>Track Progress</Text>
                <Text style={styles.featureDescription}>Monitor your gains over time</Text>
              </View>
              <View style={styles.featureCard}>
                <Text style={styles.featureEmoji}>🎯</Text>
                <Text style={styles.featureTitle}>Set Goals</Text>
                <Text style={styles.featureDescription}>Achieve your targets</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Brand.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Brand.cardBorder,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: Brand.text,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.text,
  },
  subGreeting: {
    fontSize: 14,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Brand.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    ...Shadows.card,
  },
  statLabel: {
    fontSize: 12,
    color: Brand.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Brand.text,
  },
  statUnit: {
    fontSize: 11,
    color: Brand.textTertiary,
    marginTop: 2,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.text,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  workoutCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Brand.card,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    ...Shadows.card,
  },
  workoutImagePlaceholder: {
    height: 140,
    backgroundColor: Brand.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutEmoji: {
    fontSize: 48,
  },
  workoutInfo: {
    padding: Spacing.md,
  },
  workoutDays: {
    fontSize: 12,
    color: Brand.accentGreen,
    fontWeight: '500',
    marginBottom: 4,
  },
  workoutTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  workoutMeta: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  workoutMetaText: {
    fontSize: 13,
    color: Brand.textSecondary,
  },
  categoriesScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
  },
  categoryChipActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  categoryText: {
    fontSize: 14,
    color: Brand.textSecondary,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  guestContent: {
    paddingHorizontal: Spacing.lg,
  },
  heroCard: {
    backgroundColor: Brand.backgroundSecondary,
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadows.cardLarge,
  },
  heroImagePlaceholder: {
    height: 200,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 64,
  },
  heroOverlay: {
    padding: Spacing.lg,
  },
  heroLabel: {
    fontSize: 12,
    color: Brand.textSecondary,
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  heroDescription: {
    fontSize: 15,
    color: Brand.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  heroButton: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  heroButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  featureRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  featureCard: {
    flex: 1,
    backgroundColor: Brand.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    ...Shadows.card,
  },
  featureEmoji: {
    fontSize: 28,
    marginBottom: Spacing.sm,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: Brand.textSecondary,
  },
});
