import { router } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { OutfitPreview } from '../components/OutfitPreview';
import { OCCASION_LABELS } from '../constants/occasions';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, FONTS, SPACING } from '../theme/theme';
import { confirmDelete } from '../utils/confirmDelete';

export function OutfitDetailScreen({ outfitId }: { outfitId: string }) {
  const { garmentService, outfitService } = useServices();
  const loadOutfit = useCallback(() => outfitService.findById(outfitId), [outfitId, outfitService]);
  const { data: outfit } = useFocusData(loadOutfit);

  if (!outfit) return null;

  async function remove() {
    await outfitService.remove(outfitId);
    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="back" accessibilityLabel="Volver" onPress={() => router.back()} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <OutfitPreview imageUris={outfit.garments.map(garmentService.photoUri)} />
        <View>
          <Text accessibilityRole="header" style={styles.name}>
            {outfit.name}
          </Text>
          <Text style={styles.description}>{OCCASION_LABELS[outfit.occasion]}</Text>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <Button label="Editar" onPress={() => router.push({ pathname: '/outfit/combine', params: { outfitId } })} />
        <Button
          label="Borrar"
          variant="secondary"
          onPress={() => confirmDelete('Borrar outfit', '¿Quieres borrar este outfit?', remove)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', padding: SPACING.xl },
  content: { paddingHorizontal: SPACING.xl, gap: SPACING.xl },
  name: { fontFamily: FONTS.semiBold, fontSize: 26, color: COLORS.text },
  description: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary },
  actions: { padding: SPACING.xl, gap: SPACING.sm },
});
