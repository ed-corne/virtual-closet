import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { OCCASION_LABELS, OCCASION_OPTIONS } from '../constants/occasions';
import { useServices } from '../context/ServicesContext';
import { COLORS, FONTS, SPACING } from '../theme/theme';
import type { Outfit } from '../types/Outfit';
import { ChipSelector } from './ChipSelector';
import { OutfitCard } from './OutfitCard';

const ALL_OCCASIONS = 'all';

const FILTER_OPTIONS = [{ value: ALL_OCCASIONS, label: 'Todos' }, ...OCCASION_OPTIONS];

interface OutfitGridProps {
  outfits: Outfit[];
  emptyMessage: string;
  onSelect: (outfit: Outfit) => void;
}

/* Two column list of outfits with the occasion filter on top */
export function OutfitGrid({ outfits, emptyMessage, onSelect }: OutfitGridProps) {
  const { garmentService } = useServices();
  const [occasion, setOccasion] = useState(ALL_OCCASIONS);

  const visibleOutfits = outfits.filter((outfit) => occasion === ALL_OCCASIONS || outfit.occasion === occasion);

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <ChipSelector options={FILTER_OPTIONS} selectedValue={occasion} onSelect={setOccasion} />
      </View>
      <FlatList
        data={visibleOutfits}
        keyExtractor={(outfit) => outfit.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={
          <Text style={styles.empty}>{outfits.length === 0 ? emptyMessage : 'No hay outfits para esa ocasión'}</Text>
        }
        renderItem={({ item }) => (
          <OutfitCard
            name={item.name}
            detail={OCCASION_LABELS[item.occasion]}
            imageUris={item.garments.map(garmentService.photoUri)}
            onPress={() => onSelect(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl },
  grid: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl, gap: SPACING.xl },
  row: { justifyContent: 'space-between' },
  empty: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },
});
