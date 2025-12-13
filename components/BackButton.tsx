import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { Brand, BorderRadius } from '@/constants/theme';

interface BackButtonProps {
  onPress?: () => void;
  style?: ViewStyle;
}

export function BackButton({ onPress, style }: BackButtonProps) {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.back();
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        style,
      ]}
      onPress={handlePress}
    >
      <Text style={styles.icon}>←</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Brand.backgroundSecondary,
    borderWidth: 1,
    borderColor: Brand.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  icon: {
    fontSize: 20,
    color: Brand.text,
  },
});
