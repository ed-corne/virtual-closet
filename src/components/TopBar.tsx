import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, MIN_TOUCH_SIZE, SPACING } from '../theme/theme';
import { IconButton } from './IconButton';

export function TopBar({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <IconButton icon="x" accessibilityLabel="Cerrar" onPress={() => router.back()} />
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.xl },
  spacer: { width: MIN_TOUCH_SIZE + 4 },
  title: { fontFamily: FONTS.semiBold, fontSize: 18, color: COLORS.text },
});
