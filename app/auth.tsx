import { useState, useMemo } from 'react';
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
  ScrollView,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { router } from 'expo-router';
import { makeMutable } from 'react-native-reanimated';
import { supabase } from '@/lib/supabase';
import { Brand, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { BackButton } from '@/components/BackButton';
import Orb from '@/components/Orb';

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
            {/* Orb background */}
            <View style={styles.magicLinkOrbWrapper}>
              <Orb
                hue={140}
                intensity={orbIntensity}
                autoRotate={true}
                hueByIntensity={true}
                width={280}
                height={280}
              />
            </View>

            <View style={styles.magicLinkInner}>
              <Text style={styles.successEyebrow}>MAGIC LINK SENT</Text>
              <Text style={styles.successTitle}>Check Your Inbox</Text>
              <Text style={styles.successSubtitle}>
                We sent a sign-in link to
              </Text>
              <Text style={styles.emailHighlight}>{email}</Text>

              <View style={styles.stepsContainer}>
                <View style={styles.stepRow}>
                  <View style={styles.stepIndicator}>
                    <View style={styles.stepDot} />
                    <View style={styles.stepLine} />
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepLabel}>STEP 1</Text>
                    <Text style={styles.stepText}>Open your email app</Text>
                  </View>
                </View>

                <View style={styles.stepRow}>
                  <View style={styles.stepIndicator}>
                    <View style={styles.stepDot} />
                    <View style={styles.stepLine} />
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepLabel}>STEP 2</Text>
                    <Text style={styles.stepText}>Tap the magic link we sent</Text>
                  </View>
                </View>

                <View style={styles.stepRow}>
                  <View style={styles.stepIndicator}>
                    <View style={[styles.stepDot, styles.stepDotSuccess]} />
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={[styles.stepLabel, styles.stepLabelSuccess]}>DONE</Text>
                    <Text style={styles.stepText}>You're in!</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.magicLinkActions}>
              <Pressable
                style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
                onPress={handleMagicLink}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000000" size="small" />
                ) : (
                  <Text style={styles.primaryButtonText}>Resend Link</Text>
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <BackButton />
              <Text style={styles.logo}>FORGE</Text>
              <View style={styles.headerSpacer} />
            </View>

            {/* Hero section with orb */}
            <View style={styles.heroSection}>
              <View style={styles.orbWrapper}>
                <Orb
                  hue={120}
                  intensity={orbIntensity}
                  autoRotate={true}
                  hueByIntensity={true}
                  width={300}
                  height={300}
                />
              </View>
              <View style={styles.textContent}>
                <Text style={styles.eyebrow}>YOUR PLAN IS READY</Text>
                <Text style={styles.title}>Unlock Your{'\n'}Workout Plan</Text>
                <Text style={styles.subtitle}>
                  Sign in to see your personalized training program
                </Text>
              </View>
            </View>

            {/* Auth form */}
            <View style={styles.authSection}>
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
                  <ActivityIndicator color={Brand.text} />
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
                  placeholderTextColor={Brand.textTertiary}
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
            </View>
          </ScrollView>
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
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  logo: {
    ...Typography.logo,
    color: Brand.text,
    opacity: 0.9,
  },
  headerSpacer: {
    width: 44,
  },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    position: 'relative',
  },
  orbWrapper: {
    position: 'absolute',
    top: 0,
    opacity: 0.5,
  },
  textContent: {
    alignItems: 'center',
    zIndex: 1,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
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
  authSection: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    justifyContent: 'flex-end',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333333',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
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
    color: Brand.text,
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
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    ...Typography.bodySmall,
    color: Brand.textTertiary,
    paddingHorizontal: Spacing.md,
  },
  emailSection: {
    width: '100%',
    gap: Spacing.md,
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    ...Typography.bodyMedium,
    color: Brand.text,
  },
  primaryButton: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  primaryButtonText: {
    ...Typography.labelLarge,
    color: '#000000',
  },
  terms: {
    ...Typography.labelSmall,
    color: Brand.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 18,
  },
  // Magic link sent screen styles
  magicLinkContent: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  magicLinkOrbWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    opacity: 0.5,
  },
  magicLinkInner: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing.xxl + Spacing.xl,
    zIndex: 1,
  },
  successEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.primary,
    marginBottom: Spacing.sm,
  },
  successTitle: {
    ...Typography.displayMedium,
    color: Brand.text,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  successSubtitle: {
    ...Typography.bodyLarge,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  emailHighlight: {
    ...Typography.bodyLarge,
    color: Brand.text,
    fontWeight: '600',
    marginBottom: Spacing.xl,
  },
  stepsContainer: {
    width: '100%',
    paddingLeft: Spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
  },
  stepIndicator: {
    alignItems: 'center',
    width: 24,
    marginRight: Spacing.md,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#333333',
    borderWidth: 2,
    borderColor: '#444444',
  },
  stepDotSuccess: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#333333',
    marginVertical: 4,
  },
  stepContent: {
    flex: 1,
    paddingBottom: Spacing.lg,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Brand.textTertiary,
    marginBottom: 2,
  },
  stepLabelSuccess: {
    color: Brand.primary,
  },
  stepText: {
    ...Typography.bodyMedium,
    color: Brand.text,
  },
  magicLinkActions: {
    width: '100%',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  textButton: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  textButtonText: {
    ...Typography.bodyMedium,
    color: Brand.textSecondary,
  },
});
