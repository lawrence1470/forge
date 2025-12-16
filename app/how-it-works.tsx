import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Dimensions,
  FlatList,
  ViewToken,
} from 'react-native';
import { router } from 'expo-router';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';
import { setHowItWorksSeen } from '@/lib/storage';
import { RecoveryChart, ProgressChart, CyclesChart } from '@/components/charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  chartType: 'recovery' | 'progress' | 'cycles';
}

const SLIDES: Slide[] = [
  {
    id: '1',
    title: 'Train smarter with muscle science',
    subtitle: 'We track recovery so you hit each muscle at the perfect time for maximum growth.',
    chartType: 'recovery',
  },
  {
    id: '2',
    title: 'Every rep builds your legacy',
    subtitle: 'Track sets, log weights, and celebrate when you crush new personal records.',
    chartType: 'progress',
  },
  {
    id: '3',
    title: 'Prevent burnout, maximize gains',
    subtitle: '4-week periodization with built-in deload weeks for sustainable progress.',
    chartType: 'cycles',
  },
];

export default function HowItWorksScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = async () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      await setHowItWorksSeen();
      router.replace('/onboarding');
    }
  };

  const handleSkip = async () => {
    await setHowItWorksSeen();
    router.replace('/onboarding');
  };

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const isLastSlide = currentIndex === SLIDES.length - 1;

  const renderChart = (chartType: Slide['chartType']) => {
    switch (chartType) {
      case 'recovery':
        return <RecoveryChart />;
      case 'progress':
        return <ProgressChart />;
      case 'cycles':
        return <CyclesChart />;
    }
  };

  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={styles.slide}>
      {/* Chart card */}
      <View style={styles.chartContainer}>
        {renderChart(item.chartType)}
      </View>

      {/* Text content */}
      <View style={styles.textContent}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>FORGE</Text>
          <Pressable onPress={handleSkip} hitSlop={16}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        {/* Slides */}
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          style={styles.flatList}
        />

        {/* Footer */}
        <View style={styles.footer}>
          {/* Pagination dots */}
          <View style={styles.pagination}>
            {SLIDES.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentIndex && styles.dotActive,
                ]}
              />
            ))}
          </View>

          {/* CTA Button */}
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleNext}
          >
            <Text style={styles.buttonText}>
              {isLastSlide ? 'GET STARTED' : 'NEXT'}
            </Text>
          </Pressable>
        </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.sm,
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    color: Brand.text,
    letterSpacing: 4,
    opacity: 0.9,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
    color: Brand.textTertiary,
  },
  flatList: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  chartContainer: {
    marginBottom: Spacing.xl,
  },
  textContent: {
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Brand.text,
    lineHeight: 36,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: Brand.textSecondary,
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: Brand.text,
    width: 24,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.text,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.full,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
    color: Brand.background,
  },
});
