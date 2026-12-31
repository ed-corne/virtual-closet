import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { COLORS, RADII, SPACING } from '../theme/theme';

/* White board with the photos of the garments of an outfit */
export function OutfitPreview({ imageUris }: { imageUris: string[] }) {
  return (
    <View style={styles.container}>
      {imageUris.map((uri) => (
        <View key={uri} style={[styles.cell, imageUris.length > 4 && styles.smallCell]}>
          <Image source={{ uri }} contentFit="contain" style={styles.photo} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    aspectRatio: 0.72,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'center',
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
  },
  cell: { width: '50%', height: '50%', padding: SPACING.xs },
  smallCell: { height: '33%' },
  photo: { flex: 1 },
});
