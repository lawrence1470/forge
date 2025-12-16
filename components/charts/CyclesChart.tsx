import { View, Text, StyleSheet } from 'react-native';
import { CartesianChart } from 'victory-native';
import { LinearGradient, vec, RoundedRect } from '@shopify/react-native-skia';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

// Training cycle data - 4-week periodization
const CYCLE_DATA = [
  { week: 1, intensity: 70, type: 'build', color: Brand.accentBlue },
  { week: 2, intensity: 80, type: 'build', color: Brand.accentBlue },
  { week: 3, intensity: 95, type: 'peak', color: '#FF9500' },
  { week: 4, intensity: 50, type: 'deload', color: Brand.accentGreen },
];

const CYCLE_COLORS = {
  build: Brand.accentBlue,
  peak: '#FF9500',
  deload: Brand.accentGreen,
};

export function CyclesChart() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Training Cycles</Text>
      <Text style={styles.subtitle}>4-week periodization prevents burnout</Text>

      <View style={styles.chartWrapper}>
        <CartesianChart
          data={CYCLE_DATA}
          xKey="week"
          yKeys={['intensity']}
          domain={{ y: [0, 100] }}
          domainPadding={{ left: 30, right: 30, top: 20, bottom: 10 }}
          axisOptions={{
            font: null,
            tickCount: { x: 4, y: 0 },
            lineColor: 'rgba(255,255,255,0.1)',
            labelColor: 'rgba(255,255,255,0.5)',
            formatXLabel: (value) => `W${value}`,
          }}
        >
          {({ points, chartBounds }) => (
            <>
              {points.intensity.map((point, index) => {
                if (point.y == null) return null;
                const barWidth = 50;
                const barHeight = chartBounds.bottom - point.y;
                const x = point.x - barWidth / 2;
                const y = point.y;
                const cycleType = CYCLE_DATA[index].type as keyof typeof CYCLE_COLORS;
                const color = CYCLE_COLORS[cycleType];

                return (
                  <RoundedRect
                    key={index}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    r={10}
                  >
                    <LinearGradient
                      start={vec(x, y)}
                      end={vec(x, chartBounds.bottom)}
                      colors={[color, `${color}66`]}
                    />
                  </RoundedRect>
                );
              })}
            </>
          )}
        </CartesianChart>
      </View>

      {/* Week labels with type */}
      <View style={styles.weekLabels}>
        {CYCLE_DATA.map((item, index) => (
          <View key={index} style={styles.weekLabel}>
            <Text style={styles.weekNumber}>Week {item.week}</Text>
            <View
              style={[
                styles.typeBadge,
                { backgroundColor: `${CYCLE_COLORS[item.type as keyof typeof CYCLE_COLORS]}20` },
              ]}
            >
              <Text
                style={[
                  styles.typeText,
                  { color: CYCLE_COLORS[item.type as keyof typeof CYCLE_COLORS] },
                ]}
              >
                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Brand.accentBlue }]} />
          <Text style={styles.legendText}>Build</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FF9500' }]} />
          <Text style={styles.legendText}>Peak</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Brand.accentGreen }]} />
          <Text style={styles.legendText}>Deload</Text>
        </View>
      </View>

      {/* Info callout */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Built-in recovery weeks maximize long-term gains while preventing overtraining
        </Text>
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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
  chartWrapper: {
    height: 130,
    marginHorizontal: -Spacing.sm,
  },
  weekLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  weekLabel: {
    alignItems: 'center',
  },
  weekNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: Brand.text,
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginTop: 4,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Brand.cardBorder,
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
  infoBox: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginTop: Spacing.sm,
  },
  infoText: {
    fontSize: 12,
    color: Brand.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
