import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { ChipSelector } from '../components/ChipSelector';
import { Field } from '../components/Field';
import { TextField } from '../components/TextField';
import { TopBar } from '../components/TopBar';
import { OCCASION_OPTIONS } from '../constants/occasions';
import { useServices } from '../context/ServicesContext';
import { ValidationError } from '../services/garmentService';
import { COLORS, SPACING } from '../theme/theme';
import type { Occasion } from '../types/Outfit';

interface OutfitSaveScreenProps {
  garmentIds: string[];
  outfitId?: string;
}

export function OutfitSaveScreen({ garmentIds, outfitId }: OutfitSaveScreenProps) {
  const { outfitService } = useServices();
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!outfitId) return;
    outfitService
      .findById(outfitId)
      .then((outfit) => {
        if (!outfit) return;
        setName(outfit.name);
        setOccasion(outfit.occasion);
      })
      .catch(console.error);
  }, [outfitId, outfitService]);

  async function save() {
    setIsSaving(true);
    try {
      const draft = { name, occasion, garmentIds };
      if (outfitId) {
        await outfitService.update(outfitId, draft);
        router.dismissTo({ pathname: '/outfit/[id]', params: { id: outfitId } });
      } else {
        await outfitService.create(draft);
        router.dismissTo('/outfits');
      }
    } catch (error) {
      if (!(error instanceof ValidationError)) console.error(error);
      Alert.alert('No se pudo guardar', error instanceof ValidationError ? error.message : 'Inténtalo de nuevo.');
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar title="Guardar outfit" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field label="Nombre">
          <TextField placeholder="Ej. Lunes claro" value={name} onChangeText={setName} />
        </Field>
        <Field label="Ocasión">
          <ChipSelector
            options={OCCASION_OPTIONS}
            selectedValue={occasion}
            onSelect={(value) => setOccasion(value as Occasion)}
          />
        </Field>
      </ScrollView>
      <Button label="Guardar" disabled={isSaving} onPress={save} style={styles.saveButton} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: SPACING.xl, gap: SPACING.lg },
  saveButton: { marginHorizontal: SPACING.xl, marginVertical: SPACING.md },
});
