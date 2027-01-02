import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChipSelector } from '../components/ChipSelector';
import { GarmentCard } from '../components/GarmentCard';
import { IconButton } from '../components/IconButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { TextField } from '../components/TextField';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, FONTS, SPACING } from '../theme/theme';
import { filterGarments } from '../utils/filterGarments';

const ALL_CATEGORIES = 'all';

export function ClosetScreen() {
  const { garmentService, listCategories } = useServices();
  const { data: garments = [] } = useFocusData(garmentService.list);
  const { data: categories = [] } = useFocusData(listCategories);
  const [categoryId, setCategoryId] = useState(ALL_CATEGORIES);
  const [search, setSearch] = useState<string | null>(null);

  const visibleGarments = filterGarments(garments, {
    categoryId: categoryId === ALL_CATEGORIES ? null : categoryId,
    search: search ?? '',
  });

  const toggleSearch = useCallback(() => setSearch((current) => (current === null ? '' : null)), []);

  const options = [
    { value: ALL_CATEGORIES, label: 'Todo' },
    ...categories.map((category) => ({ value: category.id, label: category.name })),
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <ScreenHeader
          title="Clóset"
          subtitle={garments.length === 1 ? '1 prenda' : `${garments.length} prendas`}
          action={
            <View style={styles.actions}>
              <IconButton icon="archive" accessibilityLabel="Respaldo" onPress={() => router.push('/backup')} />
              <IconButton
                icon={search === null ? 'search' : 'x'}
                accessibilityLabel={search === null ? 'Buscar' : 'Cerrar búsqueda'}
                onPress={toggleSearch}
              />
            </View>
          }
        />
        {search !== null ? (
          <TextField autoFocus placeholder="Buscar por nombre o color" value={search} onChangeText={setSearch} />
        ) : null}
        <ChipSelector options={options} selectedValue={categoryId} onSelect={setCategoryId} />
      </View>
      <FlatList
        data={visibleGarments}
        keyExtractor={(garment) => garment.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {garments.length === 0 ? 'Agrega tu primera prenda con el botón +' : 'No hay prendas con ese filtro'}
          </Text>
        }
        renderItem={({ item }) => (
          <GarmentCard
            name={item.name}
            detail={item.color.name}
            imageUri={garmentService.photoUri(item)}
            onPress={() => router.push({ pathname: '/garment/[id]', params: { id: item.id } })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: SPACING.xl, gap: SPACING.lg },
  actions: { flexDirection: 'row', gap: SPACING.sm },
  grid: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl, gap: SPACING.xl },
  row: { justifyContent: 'space-between' },
  empty: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },
});
