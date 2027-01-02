import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OutfitGrid } from '../components/OutfitGrid';
import { ScreenHeader } from '../components/ScreenHeader';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, SPACING } from '../theme/theme';

export function OutfitsScreen() {
  const { outfitService } = useServices();
  const { data: outfits = [] } = useFocusData(outfitService.list);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <ScreenHeader title="Outfits" subtitle={outfits.length === 1 ? '1 guardado' : `${outfits.length} guardados`} />
      </View>
      <OutfitGrid
        outfits={outfits}
        emptyMessage="Arma tu primer outfit en Combinar"
        onSelect={(outfit) => router.push({ pathname: '/outfit/[id]', params: { id: outfit.id } })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.xl, paddingBottom: SPACING.lg },
});
