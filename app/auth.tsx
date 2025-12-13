import { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  makeMutable,
  Easing,
} from 'react-native-reanimated';
import { supabase } from '@/lib/supabase';
import { Brand, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { BackButton } from '@/components/BackButton';
import Orb from '@/components/Orb';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const BOTTOM_SHEET_HEIGHT = 380;

WebBrowser.maybeCompleteAuthSession();

const redirectUri = AuthSession.makeRedirectUri({
  scheme: 'forge',
  path: 'auth/callback',
});

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const orbIntensity = useMemo(() => makeMutable(0.4), []);

  // Bottom sheet animation
  const bottomSheetY = useSharedValue(BOTTOM_SHEET_HEIGHT);

  useEffect(() => {
    // Animate bottom sheet up on mount with smooth easing
    bottomSheetY.value = withDelay(
      200,
      withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, []);

  const bottomSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bottomSheetY.value }],
  }));

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUri,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      if (data.url) {
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUri
        );

        if (result.type === 'success') {
          const url = new URL(result.url);
          const params = new URLSearchParams(url.hash.substring(1));
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');

          if (accessToken && refreshToken) {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            router.replace('/profile-setup');
          }
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to sign in with Google. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address.');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: redirectUri,
        },
      });

      if (error) throw error;

      setMagicLinkSent(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to send magic link. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (magicLinkSent) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <BackButton onPress={() => setMagicLinkSent(false)} />
            <Text style={styles.logo}>FORGE</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.magicLinkContent}>
            <View style={styles.iconContainer}>
              <View style={styles.iconRing}>
                <Text style={styles.checkIcon}>✉️</Text>
              </View>
              <View style={styles.checkBadge}>
                <Text style={styles.checkMark}>✓</Text>
              </View>
            </View>

            <Text style={styles.title}>Check Your Inbox</Text>

            <View style={styles.emailPill}>
              <Text style={styles.emailPillText}>{email}</Text>
            </View>

            <View style={styles.stepsContainer}>
              <View style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.stepText}>Open your email app</Text>
              </View>
              <View style={styles.stepDivider} />
              <View style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.stepText}>Tap the magic link we sent</Text>
              </View>
              <View style={styles.stepDivider} />
              <View style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.stepText}>{"You're in!"}</Text>
              </View>
            </View>

            <Text style={styles.hint}>
              {"Didn't receive it? Check your spam folder"}
            </Text>

            <View style={styles.magicLinkActions}>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
                onPress={handleMagicLink}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={Brand.text} size="small" />
                ) : (
                  <Text style={styles.secondaryButtonText}>Resend Link</Text>
                )}
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.textButton, pressed && styles.buttonPressed]}
                onPress={() => setMagicLinkSent(false)}
              >
                <Text style={styles.textButtonText}>Use Different Email</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <BackButton />
          <Text style={styles.logo}>FORGE</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Title section with orb behind it */}
        <View style={styles.titleSection}>
          <View style={styles.orbWrapper}>
            <Orb
              hue={120}
              intensity={orbIntensity}
              autoRotate={true}
              hueByIntensity={true}
              width={320}
              height={320}
            />
          </View>
          <Text style={styles.eyebrow}>YOUR PLAN IS READY</Text>
          <Text style={styles.title}>Unlock Your{'\n'}Workout Plan</Text>
          <Text style={styles.subtitle}>
            Sign in to see your personalized training program built just for you
          </Text>
        </View>

        {/* Animated bottom sheet */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <Animated.View style={[styles.bottomSheet, bottomSheetStyle]}>
            <View style={styles.bottomSheetHandle} />

            <Pressable
              style={({ pressed }) => [
                styles.googleButton,
                pressed && styles.buttonPressed,
                isLoading && styles.disabled,
              ]}
              onPress={handleGoogleSignIn}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#1A1A1A" />
              ) : (
                <>
                  <Text style={styles.googleIcon}>G</Text>
                  <Text style={styles.googleButtonText}>Continue with Google</Text>
                </>
              )}
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.emailSection}>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#999999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.buttonPressed,
                  isLoading && styles.disabled,
                ]}
                onPress={handleMagicLink}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000000" />
                ) : (
                  <Text style={styles.primaryButtonText}>Send Magic Link</Text>
                )}
              </Pressable>
            </View>

            <Text style={styles.terms}>
              By continuing, you agree to our Terms of Service and Privacy Policy
            </Text>
          </Animated.View>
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
  magicLinkContent: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  logo: {
    ...Typography.logo,
    color: Brand.text,
    opacity: 0.9,
  },
  headerSpacer: {
    width: 44,
  },
  keyboardAvoid: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  titleSection: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    position: 'relative',
  },
  orbWrapper: {
    position: 'absolute',
    top: 0,
    opacity: 0.5,
  },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.primary,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.displayMedium,
    color: Brand.text,
    textAlign: 'center',
    lineHeight: 44,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.15)',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    width: '100%',
    gap: Spacing.sm,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleButtonText: {
    ...Typography.labelLarge,
    color: '#1A1A1A',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.6,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  dividerText: {
    ...Typography.bodySmall,
    color: '#888888',
    paddingHorizontal: Spacing.md,
  },
  emailSection: {
    width: '100%',
    gap: Spacing.md,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    ...Typography.bodyMedium,
    color: '#1A1A1A',
  },
  primaryButton: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  primaryButtonText: {
    ...Typography.labelLarge,
    color: '#000000',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  secondaryButtonText: {
    ...Typography.labelLarge,
    color: Brand.text,
  },
  textButton: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  textButtonText: {
    ...Typography.bodyMedium,
    color: Brand.textSecondary,
  },
  terms: {
    ...Typography.labelSmall,
    color: '#888888',
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 18,
  },
  // Magic link sent screen styles
  iconContainer: {
    position: 'relative',
    marginBottom: Spacing.xl,
  },
  iconRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    fontSize: 44,
  },
  checkBadge: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Brand.accentGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Brand.background,
  },
  checkMark: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emailPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  emailPillText: {
    ...Typography.labelMedium,
    color: Brand.text,
  },
  stepsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    width: '100%',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    ...Typography.labelSmall,
    color: Brand.textSecondary,
  },
  stepText: {
    ...Typography.bodyMedium,
    color: Brand.text,
    flex: 1,
  },
  stepDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: 13,
  },
  hint: {
    ...Typography.bodySmall,
    color: Brand.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xl,
    lineHeight: 20,
  },
  magicLinkActions: {
    width: '100%',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});
