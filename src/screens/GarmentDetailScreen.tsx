import { router } from 'expo-router';
import { useCallback } from 'react';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { PhotoFrame } from '../components/PhotoFrame';
import { SEASON_LABELS } from '../constants/seasons';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, FONTS, RADII, SPACING } from '../theme/theme';
import { confirmDelete } from '../utils/confirmDelete';
import { formatShortDate } from '../utils/dates';

export function GarmentDetailScreen({ garmentId }: { garmentId: string }) {
  const { garmentService, outfitService, calendarService, listCategories } = useServices();
  const loadGarment = useCallback(() => garmentService.findById(garmentId), [garmentId, garmentService]);
  const { data: garment, reload } = useFocusData(loadGarment);
  const { data: categories = [] } = useFocusData(listCategories);
  const loadRelated = useCallback(() => outfitService.relatedTo(garmentId), [garmentId, outfitService]);
  const { data: related } = useFocusData(loadRelated);
  const loadUsage = useCallback(() => calendarService.usageOf(garmentId), [garmentId, calendarService]);
  const { data: usage } = useFocusData(loadUsage);

  if (!garment) return null;

  const categoryName = categories.find((category) => category.id === garment.categoryId)?.name;
  const description = [categoryName, garment.color.name.toLowerCase(), SEASON_LABELS[garment.season].toLowerCase()]
    .filter(Boolean)
    .join(', ');

  async function toggleFavorite() {
    await garmentService.toggleFavorite(garmentId);
    await reload();
  }

  async function remove() {
    await garmentService.remove(garmentId);
    router.back();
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

        <View style={styles.stats}>
          {[
            { label: 'Veces usada', value: usage?.timesWorn ?? 0 },
            { label: 'Último uso', value: usage?.lastWorn ? formatShortDate(usage.lastWorn) : 'Nunca' },
            { label: 'En outfits', value: related?.outfits.length ?? 0 },
          ].map((stat) => (
            <View key={stat.label} style={styles.stat}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.description}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {related && related.companions.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Combina con</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.companions}>
              {related.companions.map((companion) => (
                <View key={companion.id} style={styles.companion}>
                  <Image
                    accessibilityLabel={companion.name}
                    source={{ uri: garmentService.photoUri(companion) }}
                    contentFit="contain"
                    style={styles.companionPhoto}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.actions}>
        <Button
          label="Crear outfit con esta prenda"
          onPress={() => router.push({ pathname: '/outfit/combine', params: { garmentId } })}
        />
        <View style={styles.secondaryActions}>
          <Button
            label="Editar"
            variant="secondary"
            style={styles.secondaryAction}
            onPress={() => router.push({ pathname: '/garment/[id]/edit', params: { id: garmentId } })}
          />
          <Button
            label="Borrar"
            variant="secondary"
            style={styles.secondaryAction}
            onPress={() => confirmDelete('Borrar prenda', '¿Quieres borrar esta prenda de tu clóset?', remove)}
          />
        </View>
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
  secondaryActions: { flexDirection: 'row', gap: SPACING.sm },
  secondaryAction: { flex: 1 },
  stats: { flexDirection: 'row', gap: SPACING.md },
  stat: { flex: 1 },
  statValue: { fontFamily: FONTS.semiBold, fontSize: 18, color: COLORS.text },
  section: { gap: SPACING.md },
  sectionTitle: { fontFamily: FONTS.semiBold, fontSize: 15, color: COLORS.text },
  companions: { gap: SPACING.md },
  companion: { width: 100, height: 100, borderRadius: RADII.card, backgroundColor: COLORS.card, padding: SPACING.sm },
  companionPhoto: { flex: 1 },
});
