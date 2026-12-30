import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '../theme/theme';

export function PhotoFrame({ uri }: { uri: string | null }) {
  return (
    <View style={styles.container}>
      {uri ? (
        <Image source={{ uri }} contentFit="contain" style={styles.photo} />
      ) : (
        <Text style={styles.placeholder}>Sube una foto con la prenda recortada sobre fondo blanco</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    aspectRatio: 1.1,
    borderRadius: RADII.large,
    backgroundColor: COLORS.card,
    padding: SPACING.xl,
    justifyContent: 'center',
  },
  photo: { flex: 1 },
  placeholder: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },
});
