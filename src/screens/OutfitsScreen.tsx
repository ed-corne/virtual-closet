import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChipSelector } from '../components/ChipSelector';
import { OutfitCard } from '../components/OutfitCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { OCCASION_LABELS, OCCASION_OPTIONS } from '../constants/occasions';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, FONTS, SPACING } from '../theme/theme';

const ALL_OCCASIONS = 'all';

const FILTER_OPTIONS = [{ value: ALL_OCCASIONS, label: 'Todos' }, ...OCCASION_OPTIONS];

export function OutfitsScreen() {
  const { garmentService, outfitService } = useServices();
  const { data: outfits = [] } = useFocusData(outfitService.list);
  const [occasion, setOccasion] = useState(ALL_OCCASIONS);

  const visibleOutfits = outfits.filter((outfit) => occasion === ALL_OCCASIONS || outfit.occasion === occasion);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <ScreenHeader title="Outfits" subtitle={outfits.length === 1 ? '1 guardado' : `${outfits.length} guardados`} />
        <ChipSelector options={FILTER_OPTIONS} selectedValue={occasion} onSelect={setOccasion} />
      </View>
      <FlatList
        data={visibleOutfits}
        keyExtractor={(outfit) => outfit.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {outfits.length === 0 ? 'Arma tu primer outfit en Combinar' : 'No hay outfits para esa ocasión'}
          </Text>
        }
        renderItem={({ item }) => (
          <OutfitCard
            name={item.name}
            detail={OCCASION_LABELS[item.occasion]}
            imageUris={item.garments.map(garmentService.photoUri)}
            onPress={() => router.push({ pathname: '/outfit/[id]', params: { id: item.id } })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.xl, gap: SPACING.lg },
  grid: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl, gap: SPACING.xl },
  row: { justifyContent: 'space-between' },
  empty: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },
});
