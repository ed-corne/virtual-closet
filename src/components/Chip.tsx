import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, MIN_TOUCH_SIZE, RADII, SPACING } from '../theme/theme';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  swatchColor?: string;
}

export function Chip({ label, selected, onPress, swatchColor }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.container, selected && styles.selected]}
    >
      {swatchColor ? <View style={[styles.swatch, { backgroundColor: swatchColor }]} /> : null}
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    minHeight: MIN_TOUCH_SIZE,
    borderRadius: RADII.control,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  selected: { backgroundColor: COLORS.text },
  swatch: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: COLORS.segment },
  label: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.text },
  selectedLabel: { color: COLORS.card },
});
