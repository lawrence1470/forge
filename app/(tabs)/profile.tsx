import { View, Text, StyleSheet, SafeAreaView, Pressable, ScrollView } from 'react-native';
import { useMemo } from 'react';
import { router } from 'expo-router';
import { makeMutable } from 'react-native-reanimated';
import { Brand, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import Orb from '@/components/Orb';

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const isSignedIn = !!session;
  const userName = session?.user?.user_metadata?.full_name || 'User';
  const userEmail = session?.user?.email || '';
  const avatarColor = session?.user?.user_metadata?.avatar_color || Brand.accentPurple;
  const orbIntensity = useMemo(() => makeMutable(0.2), []);

  const handleSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  if (!isSignedIn) {
    return (
      <View style={styles.container}>
        <View style={styles.orbContainer}>
          <Orb hue={280} intensity={orbIntensity} autoRotate={true} hueByIntensity={true} />
        </View>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Text style={styles.logo}>FORGE</Text>
          </View>
          <View style={styles.guestContent}>
            <View style={styles.guestAvatar}>
              <Text style={styles.guestAvatarText}>👤</Text>
            </View>
            <Text style={styles.guestTitle}>Your Profile</Text>
            <Text style={styles.guestSubtitle}>
              Sign in to track your workouts and see your progress
            </Text>
            <Pressable
              style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
              onPress={() => router.push('/auth')}
            >
              <Text style={styles.primaryButtonText}>Sign In</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.orbContainer}>
        <Orb hue={280} intensity={orbIntensity} autoRotate={true} hueByIntensity={true} />
      </View>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.logo}>FORGE</Text>
          </View>

          {/* Profile Header */}
          <View style={styles.profileSection}>
            <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
              <Text style={styles.avatarText}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userEmail}>{userEmail}</Text>
          </View>

          {/* Stats */}
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Hours</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>

          {/* Menu Sections */}
          <View style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>Settings</Text>
            <MenuItem icon="⚙️" label="Preferences" />
            <MenuItem icon="📏" label="Units & Measurements" />
            <MenuItem icon="🔔" label="Notifications" />
          </View>

          <View style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>Support</Text>
            <MenuItem icon="❓" label="Help & Support" />
            <MenuItem icon="📝" label="Send Feedback" />
          </View>

          {/* Sign Out */}
          <View style={styles.signOutSection}>
            <Pressable
              style={({ pressed }) => [styles.signOutButton, pressed && styles.buttonPressed]}
              onPress={handleSignOut}
            >
              <Text style={styles.signOutText}>Sign Out</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function MenuItem({ icon, label }: { icon: string; label: string }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
    >
      <View style={styles.menuItemLeft}>
        <Text style={styles.menuItemIcon}>{icon}</Text>
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      <Text style={styles.menuItemArrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  orbContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  logo: {
    ...Typography.logo,
    color: Brand.text,
    opacity: 0.9,
  },
  // Guest state
  guestContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  guestAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  guestAvatarText: {
    fontSize: 44,
  },
  guestTitle: {
    ...Typography.displayMedium,
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  guestSubtitle: {
    ...Typography.bodyLarge,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    maxWidth: 280,
  },
  // Profile section
  profileSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userName: {
    ...Typography.headlineLarge,
    color: Brand.text,
    marginBottom: Spacing.xs,
  },
  userEmail: {
    ...Typography.bodyMedium,
    color: Brand.textSecondary,
  },
  // Stats
  statsCard: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...Typography.headlineLarge,
    color: Brand.text,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    ...Typography.labelSmall,
    color: Brand.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: Spacing.xs,
  },
  // Menu
  menuSection: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  menuSectionTitle: {
    ...Typography.labelSmall,
    color: Brand.textTertiary,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  menuItemPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuItemIcon: {
    fontSize: 20,
  },
  menuItemLabel: {
    ...Typography.bodyMedium,
    color: Brand.text,
  },
  menuItemArrow: {
    fontSize: 22,
    color: Brand.textTertiary,
  },
  // Sign out
  signOutSection: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  signOutButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  signOutText: {
    ...Typography.labelLarge,
    color: Brand.accent,
  },
  // Buttons
  primaryButton: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.xxl,
    borderRadius: BorderRadius.full,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    ...Typography.labelLarge,
    color: '#000000',
  },
});
