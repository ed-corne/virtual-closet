import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS } from '../theme/theme';
import { IconButton } from './IconButton';

interface SlotRowProps {
  label: string;
  imageUri: string | null;
  size: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function SlotRow({ label, imageUri, size, onPrevious, onNext }: SlotRowProps) {
  return (
    <View style={[styles.container, { flex: size }]}>
      <IconButton icon="back" accessibilityLabel={`${label} anterior`} onPress={onPrevious} />
      <View style={styles.content}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} contentFit="contain" style={styles.photo} />
        ) : (
          <Text style={styles.empty}>Sin {label.toLowerCase()}</Text>
        )}
      </View>
      <IconButton icon="forward" accessibilityLabel={`${label} siguiente`} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center' },
  content: { flex: 1, alignSelf: 'stretch', justifyContent: 'center' },
  photo: { flex: 1 },
  empty: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
});
