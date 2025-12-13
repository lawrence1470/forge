import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';
import { GuestFooter } from '@/components/GuestFooter';
import { useAuth } from '@/contexts/AuthContext';

export default function ExploreScreen() {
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
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>Discover trending dares</Text>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.contentContainer,
            !isSignedIn && styles.contentWithFooter
          ]}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar} />
                <View style={styles.cardMeta}>
                  <Text style={styles.cardAuthor}>@username</Text>
                  <Text style={styles.cardTime}>2h ago</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>🔥 Trending</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>Sample dare challenge #{i}</Text>
              <View style={styles.cardStats}>
                <Text style={styles.stat}>👀 1.2k views</Text>
                <Text style={styles.stat}>🪙 500 coins</Text>
              </View>
            </View>
          ))}
        </ScrollView>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#9BA1A6',
    marginTop: Spacing.xs,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  contentWithFooter: {
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Brand.darkCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Brand.darkCardBorder,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Brand.darkCardBorder,
  },
  cardMeta: {
    flex: 1,
  },
  cardAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardTime: {
    fontSize: 12,
    color: '#9BA1A6',
  },
  badge: {
    backgroundColor: Brand.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Brand.dark,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  cardStats: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  stat: {
    fontSize: 13,
    color: '#9BA1A6',
  },
});
