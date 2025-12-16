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
import { Spacing, BorderRadius } from '@/constants/theme';
import { setHowItWorksSeen } from '@/lib/storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  cardType: 'muscle-science' | 'progress' | 'cycles';
}

const SLIDES: Slide[] = [
  {
    id: '1',
    title: 'Forge uses muscle science to maximize your gains',
    subtitle: 'We track recovery so you train each muscle at the perfect time.',
    cardType: 'muscle-science',
  },
  {
    id: '2',
    title: 'Every rep counts towards your personal records',
    subtitle: 'Track sets, log weights, and celebrate when you hit new PRs.',
    cardType: 'progress',
  },
  {
    id: '3',
    title: 'Smart training cycles prevent burnout',
    subtitle: '4-week periodization with built-in deload weeks for optimal recovery.',
    cardType: 'cycles',
  },
];

// Muscle Recovery Chart Component
function MuscleRecoveryChart() {
  return (
    <View style={cardStyles.chartContainer}>
      <Text style={cardStyles.chartTitle}>Muscle Recovery</Text>

      <View style={cardStyles.chart}>
        {/* Y-axis labels */}
        <View style={cardStyles.yAxis}>
          <Text style={cardStyles.axisLabel}>100%</Text>
          <Text style={cardStyles.axisLabel}>50%</Text>
          <Text style={cardStyles.axisLabel}>0%</Text>
        </View>

        {/* Chart area */}
        <View style={cardStyles.chartArea}>
          {/* Recovery curve - simplified visual */}
          <View style={cardStyles.curveContainer}>
            <View style={[cardStyles.curveLine, cardStyles.curveDown]} />
            <View style={[cardStyles.curveLine, cardStyles.curveUp]} />
            <View style={cardStyles.supercompensation} />
          </View>

          {/* Optimal training zone */}
          <View style={cardStyles.optimalZone}>
            <Text style={cardStyles.optimalText}>Optimal{'\n'}Training</Text>
          </View>

          {/* X-axis */}
          <View style={cardStyles.xAxis}>
            <Text style={cardStyles.axisLabel}>Workout</Text>
            <Text style={cardStyles.axisLabel}>48-72h</Text>
          </View>
        </View>
      </View>

      <View style={cardStyles.legend}>
        <View style={cardStyles.legendItem}>
          <View style={[cardStyles.legendDot, { backgroundColor: '#FF6B6B' }]} />
          <Text style={cardStyles.legendText}>Recovery Phase</Text>
        </View>
        <View style={cardStyles.legendItem}>
          <View style={[cardStyles.legendDot, { backgroundColor: '#4ECDC4' }]} />
          <Text style={cardStyles.legendText}>Supercompensation</Text>
        </View>
      </View>
    </View>
  );
}

// Progress Tracking Chart Component
function ProgressChart() {
  const bars = [40, 55, 50, 70, 65, 85, 90];
  const labels = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'];

  return (
    <View style={cardStyles.chartContainer}>
      <Text style={cardStyles.chartTitle}>Your Strength Progress</Text>

      <View style={cardStyles.barChart}>
        {bars.map((height, index) => (
          <View key={index} style={cardStyles.barColumn}>
            <View style={cardStyles.barWrapper}>
              <View
                style={[
                  cardStyles.bar,
                  { height: `${height}%` },
                  index === bars.length - 1 && cardStyles.barHighlight
                ]}
              />
              {index === bars.length - 1 && (
                <View style={cardStyles.prBadge}>
                  <Text style={cardStyles.prText}>PR!</Text>
                </View>
              )}
            </View>
            <Text style={cardStyles.barLabel}>{labels[index]}</Text>
          </View>
        ))}
      </View>

      <Text style={cardStyles.chartCaption}>
        Average user increases strength 23% in 7 weeks
      </Text>
    </View>
  );
}

// Training Cycles Chart Component
function CyclesChart() {
  const weeks = [
    { label: 'W1', intensity: 70, type: 'build' },
    { label: 'W2', intensity: 80, type: 'build' },
    { label: 'W3', intensity: 90, type: 'peak' },
    { label: 'W4', intensity: 50, type: 'deload' },
  ];

  return (
    <View style={cardStyles.chartContainer}>
      <Text style={cardStyles.chartTitle}>4-Week Training Cycle</Text>

      <View style={cardStyles.cycleChart}>
        {weeks.map((week, index) => (
          <View key={index} style={cardStyles.cycleColumn}>
            <View style={cardStyles.cycleBarWrapper}>
              <View
                style={[
                  cardStyles.cycleBar,
                  { height: `${week.intensity}%` },
                  week.type === 'build' && cardStyles.buildBar,
                  week.type === 'peak' && cardStyles.peakBar,
                  week.type === 'deload' && cardStyles.deloadBar,
                ]}
              />
            </View>
            <Text style={cardStyles.cycleLabel}>{week.label}</Text>
            <Text style={cardStyles.cycleType}>
              {week.type === 'build' ? 'Build' : week.type === 'peak' ? 'Peak' : 'Deload'}
            </Text>
          </View>
        ))}
      </View>

      <View style={cardStyles.cycleLegend}>
        <View style={cardStyles.legendItem}>
          <View style={[cardStyles.legendDot, { backgroundColor: '#007AFF' }]} />
          <Text style={cardStyles.legendText}>Build</Text>
        </View>
        <View style={cardStyles.legendItem}>
          <View style={[cardStyles.legendDot, { backgroundColor: '#FF9500' }]} />
          <Text style={cardStyles.legendText}>Peak</Text>
        </View>
        <View style={cardStyles.legendItem}>
          <View style={[cardStyles.legendDot, { backgroundColor: '#34C759' }]} />
          <Text style={cardStyles.legendText}>Deload</Text>
        </View>
      </View>
    </View>
  );
}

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

  const renderCard = (cardType: Slide['cardType']) => {
    switch (cardType) {
      case 'muscle-science':
        return <MuscleRecoveryChart />;
      case 'progress':
        return <ProgressChart />;
      case 'cycles':
        return <CyclesChart />;
    }
  };

  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={styles.slide}>
      <Text style={styles.title}>{item.title}</Text>

      <View style={styles.card}>
        {renderCard(item.cardType)}
      </View>

      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.logo}>FORGE</Text>
          <Pressable onPress={handleSkip} hitSlop={16}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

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

        <View style={styles.footer}>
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

          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleNext}
          >
            <Text style={styles.buttonText}>
              {isLastSlide ? 'Get Started' : 'Next'}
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
    backgroundColor: '#F5F5F0',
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
    paddingBottom: Spacing.md,
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: 3,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
  },
  flatList: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    lineHeight: 36,
    marginBottom: Spacing.lg,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: Spacing.lg,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: '#666666',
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
    backgroundColor: '#D1D1D1',
  },
  dotActive: {
    backgroundColor: '#1A1A1A',
    width: 24,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E85A4F',
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.lg,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

const cardStyles = StyleSheet.create({
  chartContainer: {
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: Spacing.md,
  },
  chart: {
    flexDirection: 'row',
    height: 160,
    width: '100%',
  },
  yAxis: {
    justifyContent: 'space-between',
    paddingRight: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  axisLabel: {
    fontSize: 10,
    color: '#999999',
  },
  chartArea: {
    flex: 1,
    position: 'relative',
  },
  curveContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 24,
  },
  curveLine: {
    flex: 1,
    height: 80,
    borderRadius: 40,
  },
  curveDown: {
    backgroundColor: '#FFE5E5',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 40,
    marginRight: -20,
    transform: [{ skewY: '15deg' }],
  },
  curveUp: {
    backgroundColor: '#E5FFF5',
    borderTopRightRadius: 40,
    borderBottomRightRadius: 0,
    marginLeft: -20,
    transform: [{ skewY: '-10deg' }],
  },
  supercompensation: {
    position: 'absolute',
    right: 40,
    top: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    borderWidth: 2,
    borderColor: '#4ECDC4',
    borderStyle: 'dashed',
  },
  optimalZone: {
    position: 'absolute',
    right: 30,
    top: 30,
    alignItems: 'center',
  },
  optimalText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4ECDC4',
    textAlign: 'center',
  },
  xAxis: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legend: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: '#666666',
  },
  barChart: {
    flexDirection: 'row',
    height: 140,
    width: '100%',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 100,
    width: 24,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
  barHighlight: {
    backgroundColor: '#4ECDC4',
  },
  prBadge: {
    position: 'absolute',
    top: -20,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  prText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  barLabel: {
    fontSize: 10,
    color: '#999999',
    marginTop: 4,
  },
  chartCaption: {
    fontSize: 12,
    color: '#666666',
    marginTop: Spacing.md,
    fontStyle: 'italic',
  },
  cycleChart: {
    flexDirection: 'row',
    height: 160,
    width: '100%',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  cycleColumn: {
    alignItems: 'center',
    flex: 1,
  },
  cycleBarWrapper: {
    height: 100,
    width: 40,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cycleBar: {
    width: 32,
    borderRadius: 6,
  },
  buildBar: {
    backgroundColor: '#007AFF',
  },
  peakBar: {
    backgroundColor: '#FF9500',
  },
  deloadBar: {
    backgroundColor: '#34C759',
  },
  cycleLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 8,
  },
  cycleType: {
    fontSize: 10,
    color: '#666666',
    marginTop: 2,
  },
  cycleLegend: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
});
