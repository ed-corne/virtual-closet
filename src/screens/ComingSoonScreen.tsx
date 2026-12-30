import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, FONTS, SPACING } from '../theme/theme';

export function ComingSoonScreen({ title }: { title: string }) {
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <ScreenHeader title={title} />
      <Text style={styles.message}>Próximamente</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.xl, gap: SPACING.lg },
  message: { fontFamily: FONTS.regular, fontSize: 16, color: COLORS.textSecondary },
});
