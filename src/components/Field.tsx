import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, SPACING } from '../theme/theme';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textSecondary },
});
