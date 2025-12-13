import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, interpolate } from 'react-native-reanimated';
import { Brand, Spacing } from '@/constants/theme';

interface OnboardingDotsProps {
  count: number;
  activeIndex: Animated.SharedValue<number>;
}

export function OnboardingDots({ count, activeIndex }: OnboardingDotsProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <Dot key={index} index={index} activeIndex={activeIndex} />
      ))}
    </View>
  );
}

function Dot({ index, activeIndex }: { index: number; activeIndex: Animated.SharedValue<number> }) {
  const animatedStyle = useAnimatedStyle(() => {
    const isActive = Math.round(activeIndex.value) === index;
    return {
      width: interpolate(
        activeIndex.value,
        [index - 1, index, index + 1],
        [8, 24, 8],
        'clamp'
      ),
      backgroundColor: isActive ? Brand.primary : Brand.darkCardBorder,
    };
  });

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
