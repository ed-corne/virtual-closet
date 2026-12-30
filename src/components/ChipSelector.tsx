import { ScrollView, StyleSheet } from 'react-native';

import { SPACING } from '../theme/theme';
import { Chip } from './Chip';

export interface ChipOption {
  value: string;
  label: string;
  swatchColor?: string;
}

interface ChipSelectorProps {
  options: ChipOption[];
  selectedValue: string | null;
  onSelect: (value: string) => void;
}

export function ChipSelector({ options, selectedValue, onSelect }: ChipSelectorProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          swatchColor={option.swatchColor}
          selected={option.value === selectedValue}
          onPress={() => onSelect(option.value)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { gap: SPACING.sm },
});
