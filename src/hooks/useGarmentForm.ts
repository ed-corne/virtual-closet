import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { useServices } from '../context/ServicesContext';
import { detectColor } from '../services/colorService';
import { ValidationError } from '../services/garmentService';
import { samplePixels } from '../services/pixelSamplingService';
import type { GarmentDraft } from '../types/Garment';

const EMPTY_DRAFT: GarmentDraft = { name: '', categoryId: null, color: null, season: 'all', photoUri: null };

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.9 };

/* State and actions of the form used to add and edit a garment */
export function useGarmentForm(garmentId?: string) {
  const { garmentService } = useServices();
  const [draft, setDraft] = useState<GarmentDraft>(EMPTY_DRAFT);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!garmentId) return;
    garmentService
      .findById(garmentId)
      .then((garment) => {
        if (!garment) return;
        const { name, categoryId, color, season } = garment;
        setDraft({ name, categoryId, color, season, photoUri: garmentService.photoUri(garment) });
      })
      .catch(console.error);
  }, [garmentId, garmentService]);

  const change = (changes: Partial<GarmentDraft>) => setDraft((current) => ({ ...current, ...changes }));

  async function pickPhoto(source: 'camera' | 'gallery') {
    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Sin permiso', 'Activa el permiso de la cámara en los ajustes del teléfono.');
        return;
      }
    }

    const launch = source === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    const result = await launch(PICKER_OPTIONS);
    if (result.canceled) return;

    const photoUri = result.assets[0].uri;
    change({ photoUri });

    /* The color can still be chosen by hand if detection fails */
    try {
      const color = detectColor(await samplePixels(photoUri));
      if (color) change({ color });
    } catch (error) {
      console.warn(error);
    }
  }

  async function save() {
    setIsSaving(true);
    try {
      if (garmentId) await garmentService.update(garmentId, draft);
      else await garmentService.create(draft);
      router.back();
    } catch (error) {
      if (!(error instanceof ValidationError)) console.error(error);
      Alert.alert('No se pudo guardar', error instanceof ValidationError ? error.message : 'Inténtalo de nuevo.');
      setIsSaving(false);
    }
  }

  return { draft, change, pickPhoto, save, isSaving };
}
