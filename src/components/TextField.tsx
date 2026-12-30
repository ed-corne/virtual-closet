import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { COLORS, FONTS, MIN_TOUCH_SIZE, RADII, SPACING } from '../theme/theme';

export function TextField({ style, ...props }: TextInputProps) {
  return <TextInput placeholderTextColor={COLORS.textSecondary} style={[styles.input, style]} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    minHeight: MIN_TOUCH_SIZE + SPACING.sm,
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.lg,
    fontFamily: FONTS.regular,
    fontSize: 16,
    color: COLORS.text,
  },
});
