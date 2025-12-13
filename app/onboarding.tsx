import { useRef, useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import PagerView from 'react-native-pager-view';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { router } from 'expo-router';

import { OnboardingSlide } from '@/components/onboarding/OnboardingSlide';
import { OnboardingDots } from '@/components/onboarding/OnboardingDots';
import { OnboardingButton } from '@/components/onboarding/OnboardingButton';
import { setOnboardingComplete } from '@/lib/storage';
import { Brand, Spacing } from '@/constants/theme';

const AnimatedPagerView = Animated.createAnimatedComponent(PagerView);

const SLIDES = [
  {
    icon: '🔥',
    title: 'Dare Your Friends',
    description: 'Create bold, funny, and outrageous dares. Challenge your friends to do something epic and watch them prove it on video.',
    highlight: "You won't do it!",
  },
  {
    icon: '🪙',
    title: 'Predict & Vote',
    description: 'Use virtual coins to vote YES or NO on whether someone will actually complete a dare. The crowd decides!',
    highlight: 'Will they do it?',
  },
  {
    icon: '🎬',
    title: 'Watch It Happen',
    description: 'See the dare unfold in video. Completed dares and correct predictions earn you sweepstakes entries for real prizes.',
    highlight: 'They actually did it!',
  },
  {
    icon: '🏆',
    title: 'Climb the Ranks',
    description: 'Compete on leaderboards, build your reputation, and become the ultimate dare legend among your friends.',
  },
];

export default function OnboardingScreen() {
  const pagerRef = useRef<PagerView>(null);
  const activeIndex = useSharedValue(0);
  const [currentPage, setCurrentPage] = useState(0);

  const onPageSelected = (e: { nativeEvent: { position: number } }) => {
    const position = e.nativeEvent.position;
    activeIndex.value = position;
    setCurrentPage(position);
  };

  const handleGetStarted = async () => {
    await setOnboardingComplete();
    router.replace('/(tabs)');
  };

  const handleNext = () => {
    const nextIndex = currentPage + 1;
    if (nextIndex < SLIDES.length) {
      pagerRef.current?.setPage(nextIndex);
    } else {
      handleGetStarted();
    }
  };

  const isLastSlide = currentPage === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <AnimatedPagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={onPageSelected}
      >
        {SLIDES.map((slide, index) => (
          <View key={index} style={styles.page}>
            <OnboardingSlide {...slide} />
          </View>
        ))}
      </AnimatedPagerView>

      <View style={styles.footer}>
        <OnboardingDots count={SLIDES.length} activeIndex={activeIndex} />

        <View style={styles.buttons}>
          <OnboardingButton
            title={isLastSlide ? "Let's Go!" : 'Next'}
            onPress={handleNext}
          />

          {!isLastSlide && (
            <OnboardingButton
              title="Skip"
              variant="secondary"
              onPress={handleGetStarted}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.dark,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  buttons: {
    gap: Spacing.md,
    alignItems: 'center',
  },
});
