import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Linking from 'expo-linking';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { isOnboardingComplete, resetOnboarding, isHowItWorksSeen, resetHowItWorks, isWelcomeSeen, resetWelcome } from '@/lib/storage';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Brand } from '@/constants/theme';

// Keep splash screen visible while we check app status
SplashScreen.preventAutoHideAsync();

// Custom dark theme with our brand colors
const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Brand.dark,
    card: Brand.darkCard,
    primary: Brand.primary,
  },
};

export const unstable_settings = {
  initialRouteName: 'onboarding',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { session, user, isLoading: authLoading } = useAuth();
  const [isReady, setIsReady] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);

  // Handle deep link for magic link callback
  useEffect(() => {
    const handleDeepLink = async (url: string) => {
      if (url.includes('auth/callback')) {
        const parsedUrl = Linking.parse(url);
        const accessToken = parsedUrl.queryParams?.access_token as string;
        const refreshToken = parsedUrl.queryParams?.refresh_token as string;

        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
    };

    // Handle initial URL
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink(url);
    });

    // Listen for URL changes
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    return () => subscription.remove();
  }, []);

  // Check welcome, how-it-works, and onboarding status
  useEffect(() => {
    async function prepare() {
      try {
        // DEV: Uncomment next lines to force-reset for testing
        await resetWelcome();
        await resetHowItWorks();
        await resetOnboarding();

        const welcomeSeen = await isWelcomeSeen();
        const howItWorksSeen = await isHowItWorksSeen();
        const onboardingCompleted = await isOnboardingComplete();

        console.log('Welcome seen:', welcomeSeen);
        console.log('How it works seen:', howItWorksSeen);
        console.log('Onboarding completed:', onboardingCompleted);

        setShowWelcome(!welcomeSeen);
        setShowHowItWorks(!howItWorksSeen);
        setShowOnboarding(!onboardingCompleted);
      } catch (e) {
        console.error('Error checking app status:', e);
      } finally {
        setIsReady(true);
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  // Handle navigation based on app state
  useEffect(() => {
    if (!isReady || authLoading) return;

    if (showWelcome) {
      router.replace('/welcome');
    } else if (showHowItWorks) {
      router.replace('/how-it-works');
    } else if (showOnboarding) {
      router.replace('/onboarding');
    } else if (!session) {
      // Not signed in - go to tabs (guest mode with footer)
      router.replace('/(tabs)');
    } else {
      // Signed in - check if profile is complete
      const profileComplete = user?.user_metadata?.profile_complete;
      if (!profileComplete) {
        router.replace('/profile-setup');
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [isReady, authLoading, showWelcome, showHowItWorks, showOnboarding, session, user]);

  if (!isReady || authLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? CustomDarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="how-it-works" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="auth" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="profile-setup" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Brand.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
