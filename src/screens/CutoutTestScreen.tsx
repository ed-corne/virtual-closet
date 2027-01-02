/* Temporary screen for the technical test */
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { backgroundRemovalService } from '../services/backgroundRemovalService';
import { COLORS, FONTS, RADII, SPACING } from '../theme/theme';

interface Result {
  photoUri: string;
  cutoutUri?: string;
  message: string;
}

export function CutoutTestScreen() {
  const [results, setResults] = useState<Result[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [darkBackground, setDarkBackground] = useState(true);

  async function pickPhotos() {
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
    });
    if (picked.canceled) return;

    setIsBusy(true);
    setResults([]);
    for (const { uri: photoUri } of picked.assets) {
      const start = Date.now();
      try {
        const cutoutUri = await backgroundRemovalService.removeBackground(photoUri);
        const message = `${((Date.now() - start) / 1000).toFixed(1)} s`;
        setResults((current) => [...current, { photoUri, cutoutUri, message }]);
      } catch (error) {
        setResults((current) => [...current, { photoUri, message: String(error) }]);
      }
    }
    setIsBusy(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar title="Prueba de recorte" />
      <View style={styles.actions}>
        <Button label={isBusy ? 'Procesando...' : 'Elegir fotos'} onPress={pickPhotos} disabled={isBusy} />
        <Button label="Cambiar fondo" variant="secondary" onPress={() => setDarkBackground((current) => !current)} />
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {results.map((result, index) => (
          <View key={result.photoUri}>
            <Text style={styles.label}>{`${index + 1}. ${result.message}`}</Text>
            <View style={styles.row}>
              <Image source={{ uri: result.photoUri }} contentFit="contain" style={styles.photo} />
              <Image
                source={{ uri: result.cutoutUri }}
                contentFit="contain"
                style={[styles.photo, { backgroundColor: darkBackground ? COLORS.accent : COLORS.card }]}
              />
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  actions: { paddingHorizontal: SPACING.xl, gap: SPACING.sm },
  list: { padding: SPACING.xl, gap: SPACING.lg },
  label: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textSecondary },
  row: { flexDirection: 'row', gap: SPACING.sm },
  photo: { flex: 1, aspectRatio: 0.8, borderRadius: RADII.card },
});
