import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { SlotRow } from '../components/SlotRow';
import { TopBar } from '../components/TopBar';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, RADII, SPACING } from '../theme/theme';
import type { Garment } from '../types/Garment';
import {
  choicesFromGarments,
  randomSelection,
  resolveSelection,
  SLOTS,
  slotOfGarment,
  slotOptions,
  stepOption,
  type Slot,
  type SlotChoices,
} from '../utils/outfitSlots';

const SLOT_LABELS: Record<Slot, string> = {
  head: 'Cabeza',
  top: 'Arriba',
  layer: 'Capa',
  bottom: 'Abajo',
  shoes: 'Calzado',
};

const SLOT_SIZES: Record<Slot, number> = { head: 2, top: 4, layer: 4, bottom: 4, shoes: 2 };

interface CombineScreenProps {
  outfitId?: string;
  garmentId?: string;
}

/* Used as a tab for new outfits and as a modal to edit or start from a garment */
export function CombineScreen({ outfitId, garmentId }: CombineScreenProps) {
  const { garmentService, outfitService } = useServices();
  const isModal = Boolean(outfitId || garmentId);
  const [choices, setChoices] = useState<SlotChoices>({});
  const [hasLayer, setHasLayer] = useState(false);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [outfitGarments, setOutfitGarments] = useState<Garment[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  const load = useCallback(async () => {
    const garments = await garmentService.list();
    if (isInitialized) return garments;

    const outfit = outfitId ? await outfitService.findById(outfitId) : null;
    if (outfit) {
      const saved = choicesFromGarments(outfit.garments);
      setChoices(saved.choices);
      setExtraIds(saved.extraIds);
      setHasLayer(Boolean(saved.choices.layer));
      setOutfitGarments(outfit.garments);
    }

    const start = garments.find((garment) => garment.id === garmentId);
    if (start) {
      const slot = slotOfGarment(start);
      if (slot) setChoices({ [slot]: start.id });
      else setExtraIds([start.id]);
      setHasLayer(slot === 'layer');
    }

    setIsInitialized(true);
    return garments;
  }, [garmentId, garmentService, isInitialized, outfitId, outfitService]);

  const { data: activeGarments } = useFocusData(load);

  /* Garments already in the outfit stay available even if they were deleted */
  const garments = [
    ...(activeGarments ?? []),
    ...outfitGarments.filter((saved) => !activeGarments?.some((garment) => garment.id === saved.id)),
  ];
  const selection = resolveSelection(garments, choices);
  const visibleSlots = SLOTS.filter((slot) => slot !== 'layer' || hasLayer);
  const garmentIds = [...visibleSlots.flatMap((slot) => selection[slot] ?? []), ...extraIds];

  function step(slot: Slot, direction: 1 | -1) {
    const next = stepOption(slotOptions(garments, slot), selection[slot], direction);
    setChoices((current) => ({ ...current, [slot]: next }));
  }

  function photoUri(id: string | null): string | null {
    const garment = garments.find((candidate) => candidate.id === id);
    return garment ? garmentService.photoUri(garment) : null;
  }

  const layerButton = (
    <Button
      label={hasLayer ? 'Quitar capa' : 'Agregar capa'}
      variant="secondary"
      onPress={() => setHasLayer((current) => !current)}
    />
  );

  return (
    <SafeAreaView edges={isModal ? ['top', 'bottom'] : ['top']} style={styles.container}>
      {isModal ? <TopBar title={outfitId ? 'Editar outfit' : 'Nuevo outfit'} /> : null}
      <View style={styles.content}>
        {isModal ? layerButton : <ScreenHeader title="Combinar" action={layerButton} />}
        <View style={styles.board}>
          {visibleSlots.map((slot) => (
            <SlotRow
              key={slot}
              label={SLOT_LABELS[slot]}
              size={SLOT_SIZES[slot]}
              imageUri={photoUri(selection[slot])}
              onPrevious={() => step(slot, -1)}
              onNext={() => step(slot, 1)}
            />
          ))}
        </View>
        <View style={styles.actions}>
          <IconButton
            icon="shuffle"
            accessibilityLabel="Combinar al azar"
            onPress={() => setChoices(randomSelection(activeGarments ?? []))}
          />
          <Button
            label="Guardar outfit"
            disabled={!isInitialized || garmentIds.length === 0}
            style={styles.save}
            onPress={() =>
              router.push({ pathname: '/outfit/save', params: { garmentIds: garmentIds.join(','), outfitId } })
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, padding: SPACING.xl, gap: SPACING.lg },
  board: { flex: 1, borderRadius: RADII.large, backgroundColor: COLORS.card, padding: SPACING.md, gap: SPACING.sm },
  actions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  save: { flex: 1 },
});
