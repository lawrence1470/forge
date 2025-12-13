import { View, Text, StyleSheet, SafeAreaView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { makeMutable } from 'react-native-reanimated';

import Orb from '@/components/Orb';
import { setOnboardingComplete } from '@/lib/storage';
import { Spacing, BorderRadius } from '@/constants/theme';

export default function OnboardingScreen() {
  const intensity = useMemo(() => makeMutable(0.4), []);

  const handleGetStarted = async () => {
    await setOnboardingComplete();
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      {/* Orb background */}
      <View style={styles.orbContainer}>
        <Orb
          hue={180}
          intensity={intensity}
          autoRotate={true}
          hueByIntensity={true}
        />
      </View>

      {/* Content overlay */}
      <SafeAreaView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>FORGE</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Build Your{'\n'}Strongest Self</Text>
          <Text style={styles.subtitle}>
            Track workouts, crush PRs, and watch your progress unfold.
          </Text>
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleGetStarted}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </Pressable>

          <Text style={styles.terms}>
            By continuing, you agree to our Terms & Privacy Policy
          </Text>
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
  title: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 50,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  button: {
    backgroundColor: '#FFFFFF',
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  terms: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
  },
});
