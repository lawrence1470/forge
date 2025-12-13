import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Brand, Spacing } from '@/constants/theme';
import { GuestFooter } from '@/components/GuestFooter';
import { useAuth } from '@/contexts/AuthContext';

export default function HomeScreen() {
  const { session } = useAuth();
  const isSignedIn = !!session;

  const handleStartPredicting = () => {
    router.push('/auth');
  };

  const handleHelp = () => {
    Alert.alert(
      'How It Works',
      '1. Browse dares from the community\n2. Vote YES or NO with coins\n3. Watch videos of completed dares\n4. Win prizes for correct predictions!'
    );
  };

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>🔥 I Dare You</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyTitle}>No Dares Yet</Text>
            <Text style={styles.emptyDescription}>
              Start by creating a dare or browsing trending challenges
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {!isSignedIn && (
        <GuestFooter
          playingCount={12487}
          onStartPredicting={handleStartPredicting}
          onHelp={handleHelp}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: Brand.dark,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyDescription: {
    fontSize: 16,
    color: '#9BA1A6',
    textAlign: 'center',
    maxWidth: 280,
  },
});
