import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { ChipSelector } from '../components/ChipSelector';
import { IconButton } from '../components/IconButton';
import { PhotoFrame } from '../components/PhotoFrame';
import { TextField } from '../components/TextField';
import { SEASON_LABELS } from '../constants/seasons';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { useGarmentForm } from '../hooks/useGarmentForm';
import { COLOR_PALETTE } from '../services/colorService';
import { COLORS, FONTS, MIN_TOUCH_SIZE, RADII, SPACING } from '../theme/theme';
import type { Season } from '../types/Garment';

const SEASON_OPTIONS = Object.entries(SEASON_LABELS).map(([value, label]) => ({ value, label }));

const COLOR_OPTIONS = COLOR_PALETTE.map((color) => ({ value: color.name, label: color.name, swatchColor: color.hex }));

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export function GarmentFormScreen({ garmentId }: { garmentId?: string }) {
  const { listCategories } = useServices();
  const { data: categories = [] } = useFocusData(listCategories);
  const { draft, change, pickPhoto, save, isSaving } = useGarmentForm(garmentId);
  const [isChoosingColor, setIsChoosingColor] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="x" accessibilityLabel="Cerrar" onPress={() => router.back()} />
        <Text accessibilityRole="header" style={styles.title}>
          {garmentId ? 'Editar prenda' : 'Nueva prenda'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <PhotoFrame uri={draft.photoUri} />
        <View style={styles.photoActions}>
          <Button label="Tomar foto" variant="secondary" style={styles.photoAction} onPress={() => pickPhoto('camera')} />
          <Button label="Galería" variant="secondary" style={styles.photoAction} onPress={() => pickPhoto('gallery')} />
        </View>

        <Field label="Nombre">
          <TextField placeholder="Ej. Camisa Oxford" value={draft.name} onChangeText={(name) => change({ name })} />
        </Field>

        <Field label="Categoría">
          <ChipSelector
            options={categories.map((category) => ({ value: category.id, label: category.name }))}
            selectedValue={draft.categoryId}
            onSelect={(categoryId) => change({ categoryId })}
          />
        </Field>

        <Field label="Color detectado">
          <Pressable
            accessibilityRole="button"
            onPress={() => setIsChoosingColor((current) => !current)}
            style={styles.colorRow}
          >
            <View style={[styles.swatch, { backgroundColor: draft.color?.hex ?? COLORS.segment }]} />
            <Text style={styles.colorName}>{draft.color?.name ?? 'Sin color'}</Text>
            <Text style={styles.colorAction}>Cambiar</Text>
          </Pressable>
          {isChoosingColor ? (
            <ChipSelector
              options={COLOR_OPTIONS}
              selectedValue={draft.color?.name ?? null}
              onSelect={(name) => {
                change({ color: COLOR_PALETTE.find((color) => color.name === name) });
                setIsChoosingColor(false);
              }}
            />
          ) : null}
        </Field>

        <Field label="Temporada">
          <ChipSelector
            options={SEASON_OPTIONS}
            selectedValue={draft.season}
            onSelect={(season) => change({ season: season as Season })}
          />
        </Field>
      </ScrollView>

      <Button
        label={garmentId ? 'Guardar cambios' : 'Guardar en mi clóset'}
        disabled={isSaving}
        onPress={save}
        style={styles.saveButton}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.xl },
  headerSpacer: { width: MIN_TOUCH_SIZE + 4 },
  title: { fontFamily: FONTS.semiBold, fontSize: 18, color: COLORS.text },
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl, gap: SPACING.lg },
  photoActions: { flexDirection: 'row', gap: SPACING.sm },
  photoAction: { flex: 1 },
  field: { gap: SPACING.sm },
  label: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textSecondary },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    minHeight: MIN_TOUCH_SIZE + SPACING.sm,
    borderRadius: RADII.card,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.lg,
  },
  swatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: COLORS.segment },
  colorName: { flex: 1, fontFamily: FONTS.regular, fontSize: 16, color: COLORS.text },
  colorAction: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.accent },
  saveButton: { marginHorizontal: SPACING.xl, marginVertical: SPACING.md },
});
