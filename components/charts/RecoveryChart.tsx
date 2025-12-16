import { View, Text, StyleSheet } from 'react-native';
import { CartesianChart, Line, Area, useChartPressState } from 'victory-native';
import { Circle, vec, LinearGradient } from '@shopify/react-native-skia';
import { SharedValue } from 'react-native-reanimated';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

// Recovery curve data - simulates muscle protein synthesis
const RECOVERY_DATA = [
  { hour: 0, recovery: 100, label: 'Workout' },
  { hour: 12, recovery: 40, label: '' },
  { hour: 24, recovery: 55, label: '24h' },
  { hour: 36, recovery: 75, label: '' },
  { hour: 48, recovery: 95, label: '48h' },
  { hour: 60, recovery: 110, label: '' },
  { hour: 72, recovery: 115, label: '72h' },
  { hour: 84, recovery: 108, label: '' },
  { hour: 96, recovery: 100, label: '96h' },
];

function ToolTip({ x, y }: { x: SharedValue<number>; y: SharedValue<number> }) {
  return <Circle cx={x} cy={y} r={8} color={Brand.accentCyan} />;
}

export function RecoveryChart() {
  const { state, isActive } = useChartPressState({ x: 0, y: { recovery: 0 } });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Muscle Recovery Science</Text>

      <View style={styles.chartWrapper}>
        <CartesianChart
          data={RECOVERY_DATA}
          xKey="hour"
          yKeys={['recovery']}
          domainPadding={{ left: 10, right: 10, top: 20, bottom: 10 }}
          axisOptions={{
            font: null,
            tickCount: { x: 4, y: 4 },
            lineColor: 'rgba(255,255,255,0.1)',
            labelColor: 'rgba(255,255,255,0.5)',
          }}
          chartPressState={state}
        >
          {({ points, chartBounds }) => (
            <>
              {/* Gradient fill under the curve */}
              <Area
                points={points.recovery}
                y0={chartBounds.bottom}
                animate={{ type: 'timing', duration: 1000 }}
                curveType="natural"
              >
                <LinearGradient
                  start={vec(0, chartBounds.top)}
                  end={vec(0, chartBounds.bottom)}
                  colors={['rgba(76, 201, 240, 0.4)', 'rgba(76, 201, 240, 0.0)']}
                />
              </Area>

              {/* Main line */}
              <Line
                points={points.recovery}
                color={Brand.accentCyan}
                strokeWidth={3}
                animate={{ type: 'timing', duration: 1000 }}
                curveType="natural"
              />

              {/* Interactive tooltip */}
              {isActive && (
                <ToolTip x={state.x.position} y={state.y.recovery.position} />
              )}
            </>
          )}
        </CartesianChart>
      </View>

      {/* Baseline indicator */}
      <View style={styles.baselineContainer}>
        <View style={styles.baselineLine} />
        <Text style={styles.baselineText}>100% Baseline</Text>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FF6B6B' }]} />
          <Text style={styles.legendText}>Recovery Phase</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Brand.accentCyan }]} />
          <Text style={styles.legendText}>Supercompensation</Text>
        </View>
      </View>

      {/* Optimal window callout */}
      <View style={styles.optimalBadge}>
        <Text style={styles.optimalText}>Train here for max gains</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Brand.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Brand.text,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  chartWrapper: {
    height: 200,
    marginHorizontal: -Spacing.sm,
  },
  baselineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  baselineLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginRight: Spacing.sm,
  },
  baselineText: {
    fontSize: 10,
    color: Brand.textTertiary,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: Brand.textSecondary,
  },
  optimalBadge: {
    backgroundColor: 'rgba(76, 201, 240, 0.15)',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    alignSelf: 'center',
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(76, 201, 240, 0.3)',
  },
  optimalText: {
    fontSize: 12,
    fontWeight: '600',
    color: Brand.accentCyan,
  },
});
