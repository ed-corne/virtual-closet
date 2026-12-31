import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS, FONTS, SPACING } from '../theme/theme';
import { OutfitPreview } from './OutfitPreview';

interface OutfitCardProps {
  name: string;
  detail: string;
  imageUris: string[];
  onPress: () => void;
}

export function OutfitCard({ name, detail, imageUris, onPress }: OutfitCardProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={styles.container}>
      <OutfitPreview imageUris={imageUris} />
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      <Text style={styles.detail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, maxWidth: '48.5%' },
  name: { marginTop: SPACING.sm, fontFamily: FONTS.medium, fontSize: 15, color: COLORS.text },
  detail: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textSecondary },
});
