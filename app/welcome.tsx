import { useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { makeMutable } from 'react-native-reanimated';
import Orb from '@/components/Orb';
import { Spacing, BorderRadius } from '@/constants/theme';
import { setWelcomeSeen } from '@/lib/storage';

export default function WelcomeScreen() {
  const intensity = useMemo(() => makeMutable(0.4), []);

  const handleGetStarted = async () => {
    await setWelcomeSeen();
    router.replace('/how-it-works');
  };

  return (
    <View style={styles.container}>
      <View style={styles.orbContainer}>
        <Orb hue={180} intensity={intensity} autoRotate={true} hueByIntensity={true} />
      </View>

      <SafeAreaView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>FORGE</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.welcome}>Welcome to Forge</Text>
          <Text style={styles.title}>BUILD YOUR{'\n'}STRONGEST SELF</Text>
          <Text style={styles.subtitle}>
            Track workouts, crush PRs, and watch your progress unfold.
          </Text>
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleGetStarted}
          >
            <Text style={styles.buttonText}>GET STARTED</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  orbContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  logo: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 4,
    opacity: 0.9,
  },
  textContainer: {
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  welcome: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: Spacing.md,
    letterSpacing: 1,
  },
  title: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 4,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 52,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#000000',
  },
  buttonArrow: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
});
