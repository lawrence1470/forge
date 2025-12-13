import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Brand, Spacing, BorderRadius } from '@/constants/theme';

interface GuestFooterProps {
  playingCount?: number;
  onStartPredicting: () => void;
  onHelp?: () => void;
}

const AVATAR_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

export function GuestFooter({ playingCount = 12487, onStartPredicting, onHelp }: GuestFooterProps) {
  const formattedCount = playingCount.toLocaleString();

  return (
    <View style={styles.container}>
      <Text style={styles.disclaimer}>No purchase necessary</Text>

      <View style={styles.playingRow}>
        <View style={styles.avatars}>
          {AVATAR_COLORS.map((color, index) => (
            <View
              key={index}
              style={[
                styles.avatar,
                { backgroundColor: color, marginLeft: index > 0 ? -8 : 0 },
              ]}
            />
          ))}
        </View>
        <Text style={styles.playingText}>
          <Text style={styles.playingCount}>{formattedCount}</Text> playing now
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={onStartPredicting}
        >
          <Text style={styles.primaryButtonText}>Start Predicting</Text>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        {onHelp && (
          <Pressable
            style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}
            onPress={onHelp}
          >
            <Text style={styles.helpIcon}>?</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.legalText}>
        Coins have no cash value. Sweepstakes rules apply.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F5F0',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    gap: Spacing.sm,
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  playingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  avatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F5F5F0',
  },
  playingText: {
    fontSize: 14,
    color: '#666',
  },
  playingCount: {
    fontWeight: '600',
    color: '#333',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Brand.dark,
  },
  arrow: {
    fontSize: 18,
    fontWeight: '600',
    color: Brand.dark,
  },
  helpButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8E8E3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpIcon: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  legalText: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
  },
});
