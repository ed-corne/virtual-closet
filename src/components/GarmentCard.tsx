import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '../theme/theme';

interface GarmentCardProps {
  name: string;
  detail: string;
  imageUri: string;
  onPress: () => void;
}

export function GarmentCard({ name, detail, imageUri, onPress }: GarmentCardProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={styles.container}>
      <View style={styles.photoFrame}>
        <Image source={{ uri: imageUri }} contentFit="contain" style={styles.photo} />
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      <Text style={styles.detail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, maxWidth: '48.5%' },
  photoFrame: {
    aspectRatio: 0.92,
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  photo: { flex: 1 },
  name: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.text },
  detail: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textSecondary },
});
