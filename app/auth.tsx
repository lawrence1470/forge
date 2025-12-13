import { useState } from 'react';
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
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Brand, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { BackButton } from '@/components/BackButton';

WebBrowser.maybeCompleteAuthSession();

const redirectUri = AuthSession.makeRedirectUri({
  scheme: 'forge',
  path: 'auth/callback',
});

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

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
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton onPress={() => setMagicLinkSent(false)} />
        </View>
        <View style={styles.content}>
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
              <Text style={styles.stepText}>You're in!</Text>
            </View>
          </View>

          <Text style={styles.hint}>
            Didn't receive it? Check your spam folder
          </Text>

          <View style={styles.magicLinkActions}>
            <Pressable
              style={({ pressed }) => [styles.resendButton, pressed && styles.pressed]}
              onPress={handleMagicLink}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={Brand.primary} size="small" />
              ) : (
                <Text style={styles.resendButtonText}>Resend Link</Text>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.changeEmailButton, pressed && styles.pressed]}
              onPress={() => setMagicLinkSent(false)}
            >
              <Text style={styles.changeEmailText}>Use Different Email</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BackButton />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <Text style={styles.logo}>🏋️</Text>
          <Text style={styles.title}>Join Forge</Text>
          <Text style={styles.subtitle}>
            Track workouts, crush PRs, build strength
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.pressed,
              isLoading && styles.disabled,
            ]}
            onPress={handleGoogleSignIn}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#000" />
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
                styles.magicLinkButton,
                pressed && styles.pressed,
                isLoading && styles.disabled,
              ]}
              onPress={handleMagicLink}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.magicLinkButtonText}>Send Magic Link</Text>
              )}
            </Pressable>
          </View>

          <Text style={styles.terms}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    width: '100%',
    gap: Spacing.sm,
    ...Shadows.card,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.text,
  },
  pressed: {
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
    marginVertical: Spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Brand.cardBorder,
  },
  dividerText: {
    color: Brand.textTertiary,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
  },
  emailSection: {
    width: '100%',
    gap: Spacing.md,
  },
  input: {
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    color: Brand.text,
  },
  magicLinkButton: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  magicLinkButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  terms: {
    fontSize: 12,
    color: Brand.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xl,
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
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 2,
    borderColor: Brand.cardBorder,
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
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 1,
    borderColor: Brand.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  emailPillText: {
    fontSize: 15,
    fontWeight: '600',
    color: Brand.primary,
  },
  stepsContainer: {
    backgroundColor: Brand.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: '100%',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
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
    backgroundColor: Brand.background,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.textSecondary,
  },
  stepText: {
    fontSize: 15,
    color: Brand.text,
    flex: 1,
  },
  stepDivider: {
    width: 1,
    height: 12,
    backgroundColor: Brand.cardBorder,
    marginLeft: 13,
  },
  hint: {
    fontSize: 14,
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
  resendButton: {
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 1,
    borderColor: Brand.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
  },
  resendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.primary,
  },
  changeEmailButton: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  changeEmailText: {
    fontSize: 14,
    color: Brand.textSecondary,
  },
});
