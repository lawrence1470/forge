import { useState, useMemo, useRef } from 'react';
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

const OTP_LENGTH = 6;

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const inputRefs = useRef<(TextInput | null)[]>([]);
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

  const handleSendOtp = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address.');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
      });

      if (error) throw error;

      setOtpSent(true);
      // Focus first OTP input after transition
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (error) {
      Alert.alert('Error', 'Failed to send verification code. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== OTP_LENGTH) {
      Alert.alert('Invalid Code', 'Please enter the complete 6-digit code.');
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otpCode,
        type: 'email',
      });

      if (error) throw error;

      if (data.session) {
        router.replace('/profile-setup');
      }
    } catch (error) {
      Alert.alert('Invalid Code', 'The code you entered is incorrect or expired. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (text: string, index: number) => {
    // Only allow digits
    const digit = text.replace(/[^0-9]/g, '').slice(-1);

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Auto-advance to next input
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits entered
    if (digit && index === OTP_LENGTH - 1) {
      const fullCode = newOtp.join('');
      if (fullCode.length === OTP_LENGTH) {
        handleVerifyOtp();
      }
    }
  };

  const handleOtpKeyPress = (e: { nativeEvent: { key: string } }, index: number) => {
    // Handle backspace - move to previous input
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = async () => {
    setOtp(Array(OTP_LENGTH).fill(''));
    await handleSendOtp();
  };

  if (otpSent) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoid}
          >
            <View style={styles.header}>
              <BackButton onPress={() => {
                setOtpSent(false);
                setOtp(Array(OTP_LENGTH).fill(''));
              }} />
              <Text style={styles.logo}>FORGE</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.otpContent}>
              {/* Orb background */}
              <View style={styles.otpOrbWrapper}>
                <Orb
                  hue={140}
                  intensity={orbIntensity}
                  autoRotate={true}
                  hueByIntensity={true}
                  width={280}
                  height={280}
                />
              </View>

              <View style={styles.otpInner}>
                <Text style={styles.successEyebrow}>VERIFICATION CODE</Text>
                <Text style={styles.successTitle}>Enter Code</Text>
                <Text style={styles.successSubtitle}>
                  We sent a 6-digit code to
                </Text>
                <Text style={styles.emailHighlight}>{email}</Text>

                {/* OTP Input */}
                <View style={styles.otpInputContainer}>
                  {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                    <TextInput
                      key={index}
                      ref={(ref) => { inputRefs.current[index] = ref; }}
                      style={[
                        styles.otpInput,
                        otp[index] && styles.otpInputFilled,
                      ]}
                      value={otp[index]}
                      onChangeText={(text) => handleOtpChange(text, index)}
                      onKeyPress={(e) => handleOtpKeyPress(e, index)}
                      keyboardType="number-pad"
                      maxLength={1}
                      selectTextOnFocus
                      editable={!isLoading}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.otpActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                    isLoading && styles.disabled,
                  ]}
                  onPress={handleVerifyOtp}
                  disabled={isLoading || otp.join('').length !== OTP_LENGTH}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#000000" size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Verify</Text>
                  )}
                </Pressable>

                <Pressable
                  style={({ pressed }) => [styles.textButton, pressed && styles.buttonPressed]}
                  onPress={handleResendOtp}
                  disabled={isLoading}
                >
                  <Text style={styles.textButtonText}>Resend Code</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [styles.textButton, pressed && styles.buttonPressed]}
                  onPress={() => {
                    setOtpSent(false);
                    setOtp(Array(OTP_LENGTH).fill(''));
                  }}
                >
                  <Text style={styles.textButtonText}>Use Different Email</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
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
                  onPress={handleSendOtp}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#000000" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Send Code</Text>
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
  // OTP verification screen styles
  otpContent: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  otpOrbWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    opacity: 0.5,
  },
  otpInner: {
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
  otpInputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: '#1A1A1A',
    borderWidth: 2,
    borderColor: '#333333',
    fontSize: 24,
    fontWeight: '700',
    color: Brand.text,
    textAlign: 'center',
  },
  otpInputFilled: {
    borderColor: Brand.primary,
    backgroundColor: 'rgba(202, 255, 0, 0.05)',
  },
  otpActions: {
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
