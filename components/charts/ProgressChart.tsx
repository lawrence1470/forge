import { View, Text, StyleSheet } from 'react-native';
import { CartesianChart, useChartPressState } from 'victory-native';
import { LinearGradient, vec, RoundedRect } from '@shopify/react-native-skia';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

// Progress data - 7 weeks of strength gains
const PROGRESS_DATA = [
  { week: 1, weight: 135, label: 'W1' },
  { week: 2, weight: 145, label: 'W2' },
  { week: 3, weight: 150, label: 'W3' },
  { week: 4, weight: 155, label: 'W4' },
  { week: 5, weight: 160, label: 'W5' },
  { week: 6, weight: 170, label: 'W6' },
  { week: 7, weight: 185, label: 'W7', isPR: true },
];

export function ProgressChart() {
  const { state } = useChartPressState({ x: 0, y: { weight: 0 } });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Strength Progress</Text>

      <View style={styles.chartWrapper}>
        <CartesianChart
          data={PROGRESS_DATA}
          xKey="week"
          yKeys={['weight']}
          domainPadding={{ left: 20, right: 20, top: 30, bottom: 10 }}
          axisOptions={{
            font: null,
            tickCount: { x: 7, y: 4 },
            lineColor: 'rgba(255,255,255,0.1)',
            labelColor: 'rgba(255,255,255,0.5)',
            formatXLabel: (value) => `W${value}`,
          }}
          chartPressState={state}
        >
          {({ points, chartBounds }) => (
            <>
              {points.weight.map((point, index) => {
                if (point.y == null) return null;
                const barWidth = 28;
                const barHeight = chartBounds.bottom - point.y;
                const x = point.x - barWidth / 2;
                const y = point.y;
                const isLast = index === points.weight.length - 1;

                return (
                  <RoundedRect
                    key={index}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    r={6}
                  >
                    <LinearGradient
                      start={vec(x, y)}
                      end={vec(x, chartBounds.bottom)}
                      colors={
                        isLast
                          ? [Brand.accentGreen, 'rgba(52, 199, 89, 0.6)']
                          : ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']
                      }
                    />
                  </RoundedRect>
                );
              })}
            </>
          )}
        </CartesianChart>
      </View>

      {/* PR Badge */}
      <View style={styles.prContainer}>
        <View style={styles.prBadge}>
          <Text style={styles.prText}>PR!</Text>
        </View>
        <Text style={styles.prLabel}>New Personal Record</Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>+37%</Text>
          <Text style={styles.statLabel}>Strength Gain</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>7 weeks</Text>
          <Text style={styles.statLabel}>Consistent Training</Text>
        </View>
      </View>

      {/* Caption */}
      <Text style={styles.caption}>
        Average Forge user increases strength 23% in 7 weeks
      </Text>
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
    height: 190,
    marginHorizontal: -Spacing.sm,
  },
  prContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  prBadge: {
    backgroundColor: Brand.accentGreen,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  prText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#000',
  },
  prLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.accentGreen,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Brand.cardBorder,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Brand.text,
  },
  statLabel: {
    fontSize: 11,
    color: Brand.textTertiary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Brand.cardBorder,
  },
  caption: {
    fontSize: 11,
    color: Brand.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    fontStyle: 'italic',
  },
});
