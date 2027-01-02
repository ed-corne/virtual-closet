import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet } from 'react-native';

import { COLORS, MIN_TOUCH_SIZE, RADII } from '../theme/theme';

export type IconName = 'search' | 'x' | 'back' | 'previous' | 'forward' | 'archive' | 'shuffle' | 'heart' | 'heart-filled';

const FEATHER_NAMES = {
  search: 'search',
  x: 'x',
  back: 'chevron-left',
  previous: 'chevron-left',
  forward: 'chevron-right',
  archive: 'archive',
  shuffle: 'shuffle',
} as const;

interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
}

export function IconButton({ icon, accessibilityLabel, onPress }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={styles.container}
    >
      {icon === 'heart' || icon === 'heart-filled' ? (
        <MaterialCommunityIcons
          name={icon === 'heart' ? 'heart-outline' : 'heart'}
          size={22}
          color={icon === 'heart' ? COLORS.text : COLORS.accent}
        />
      ) : (
        <Feather name={FEATHER_NAMES[icon]} size={22} color={COLORS.text} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: MIN_TOUCH_SIZE + 4,
    height: MIN_TOUCH_SIZE + 4,
    borderRadius: RADII.control,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
