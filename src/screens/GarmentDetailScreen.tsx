import { router } from 'expo-router';
import { useCallback } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { PhotoFrame } from '../components/PhotoFrame';
import { SEASON_LABELS } from '../constants/seasons';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, FONTS, SPACING } from '../theme/theme';

export function GarmentDetailScreen({ garmentId }: { garmentId: string }) {
  const { garmentService, listCategories } = useServices();
  const loadGarment = useCallback(() => garmentService.findById(garmentId), [garmentId, garmentService]);
  const { data: garment, reload } = useFocusData(loadGarment);
  const { data: categories = [] } = useFocusData(listCategories);

  if (!garment) return null;

  const categoryName = categories.find((category) => category.id === garment.categoryId)?.name;
  const description = [categoryName, garment.color.name.toLowerCase(), SEASON_LABELS[garment.season].toLowerCase()]
    .filter(Boolean)
    .join(', ');

  async function toggleFavorite() {
    await garmentService.toggleFavorite(garmentId);
    await reload();
  }

  function confirmDelete() {
    Alert.alert('Borrar prenda', '¿Quieres borrar esta prenda de tu clóset?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          await garmentService.remove(garmentId);
          router.back();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="back" accessibilityLabel="Volver" onPress={() => router.back()} />
        <IconButton
          icon={garment.isFavorite ? 'heart-filled' : 'heart'}
          accessibilityLabel={garment.isFavorite ? 'Quitar de favoritas' : 'Marcar como favorita'}
          onPress={toggleFavorite}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <PhotoFrame uri={garmentService.photoUri(garment)} />
        <View>
          <Text accessibilityRole="header" style={styles.name}>
            {garment.name}
          </Text>
          <Text style={styles.description}>{description}</Text>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <Button
          label="Editar"
          onPress={() => router.push({ pathname: '/garment/[id]/edit', params: { id: garmentId } })}
        />
        <Button label="Borrar" variant="secondary" onPress={confirmDelete} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: SPACING.xl },
  content: { paddingHorizontal: SPACING.xl, gap: SPACING.xl },
  name: { fontFamily: FONTS.semiBold, fontSize: 26, color: COLORS.text },
  description: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary },
  actions: { padding: SPACING.xl, gap: SPACING.sm },
});
