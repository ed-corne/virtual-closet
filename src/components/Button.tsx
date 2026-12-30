import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { COLORS, FONTS, MIN_TOUCH_SIZE, RADII, SPACING } from '../theme/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'primary', disabled = false, style }: ButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.container, isPrimary ? styles.primary : styles.secondary, disabled && styles.disabled, style]}
    >
      <Text style={[styles.label, isPrimary && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: MIN_TOUCH_SIZE + SPACING.sm,
    borderRadius: RADII.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  primary: { backgroundColor: COLORS.text },
  secondary: { backgroundColor: COLORS.card },
  disabled: { opacity: 0.5 },
  label: { fontFamily: FONTS.semiBold, fontSize: 16, color: COLORS.text },
  primaryLabel: { color: COLORS.card },
});
