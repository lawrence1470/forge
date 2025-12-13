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
import { router } from 'expo-router';
import { makeMutable } from 'react-native-reanimated';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Brand, Spacing, BorderRadius, Typography } from '@/constants/theme';
import Orb from '@/components/Orb';

const AVATAR_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];

export default function ProfileSetupScreen() {
  useAuth(); // Ensures user is authenticated
  const [username, setUsername] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const orbIntensity = useMemo(() => makeMutable(0.25), []);

  const handleContinue = async () => {
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      Alert.alert('Username Required', 'Please choose a username.');
      return;
    }

    if (trimmedUsername.length < 3) {
      Alert.alert('Username Too Short', 'Username must be at least 3 characters.');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      Alert.alert('Invalid Username', 'Username can only contain letters, numbers, and underscores.');
      return;
    }

    setIsLoading(true);
    try {
      // Update user metadata in Supabase
      const { error } = await supabase.auth.updateUser({
        data: {
          username: trimmedUsername,
          avatar_color: selectedColor,
          profile_complete: true,
        },
      });

      if (error) throw error;

      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.orbContainer}>
        <Orb hue={260} intensity={orbIntensity} autoRotate={true} hueByIntensity={true} />
      </View>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.header}>
              <Text style={styles.logo}>FORGE</Text>
            </View>

            <View style={styles.content}>
              <Text style={styles.title}>Set Up Your{'\n'}Profile</Text>
              <Text style={styles.subtitle}>{"Choose how you'll appear to others"}</Text>

              <View style={styles.avatarSection}>
                <View style={[styles.avatar, { backgroundColor: selectedColor }]}>
                  <Text style={styles.avatarText}>
                    {username ? username.charAt(0).toUpperCase() : '?'}
                  </Text>
                </View>
                <View style={styles.colorPicker}>
                  {AVATAR_COLORS.map((color) => (
                    <Pressable
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        selectedColor === color && styles.colorSelected,
                      ]}
                      onPress={() => setSelectedColor(color)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.inputSection}>
                <Text style={styles.label}>Username</Text>
                <View style={styles.inputWrapper}>
                  <Text style={styles.atSymbol}>@</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="yourname"
                    placeholderTextColor={Brand.textTertiary}
                    value={username}
                    onChangeText={(text) => setUsername(text.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={20}
                    editable={!isLoading}
                  />
                </View>
                <Text style={styles.hint}>
                  3-20 characters, letters, numbers, and underscores only
                </Text>
              </View>

              <View style={styles.previewSection}>
                <Text style={styles.previewLabel}>Preview</Text>
                <View style={styles.previewCard}>
                  <View style={[styles.previewAvatar, { backgroundColor: selectedColor }]}>
                    <Text style={styles.previewAvatarText}>
                      {username ? username.charAt(0).toUpperCase() : '?'}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.previewUsername}>
                      @{username || 'yourname'}
                    </Text>
                    <Text style={styles.previewStatus}>New member</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.footer}>
              <Pressable
                style={({ pressed }) => [
                  styles.continueButton,
                  pressed && styles.buttonPressed,
                  isLoading && styles.disabled,
                ]}
                onPress={handleContinue}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000000" />
                ) : (
                  <>
                    <Text style={styles.continueButtonText}>{"Let's Go!"}</Text>
                    <Text style={styles.arrow}>→</Text>
                  </>
                )}
              </Pressable>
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
  orbContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  title: {
    ...Typography.displayLarge,
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Brand.textSecondary,
    marginBottom: Spacing.xl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  colorPicker: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSelected: {
    borderColor: Brand.text,
    transform: [{ scale: 1.15 }],
  },
  inputSection: {
    marginBottom: Spacing.xl,
  },
  label: {
    ...Typography.labelMedium,
    color: Brand.text,
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
  },
  atSymbol: {
    ...Typography.bodyLarge,
    color: Brand.textTertiary,
    marginRight: Spacing.xs,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.md,
    ...Typography.bodyLarge,
    color: Brand.text,
  },
  hint: {
    ...Typography.labelSmall,
    color: Brand.textTertiary,
    marginTop: Spacing.sm,
  },
  previewSection: {
    marginBottom: Spacing.xl,
  },
  previewLabel: {
    ...Typography.labelMedium,
    color: Brand.textSecondary,
    marginBottom: Spacing.sm,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  previewAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewAvatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  previewUsername: {
    ...Typography.labelLarge,
    color: Brand.text,
  },
  previewStatus: {
    ...Typography.bodySmall,
    color: Brand.textSecondary,
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  continueButtonText: {
    ...Typography.labelLarge,
    color: '#000000',
  },
  arrow: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.6,
  },
});
