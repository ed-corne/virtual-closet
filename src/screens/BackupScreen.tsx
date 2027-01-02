import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { useServices } from '../context/ServicesContext';
import { backupFileService } from '../services/backupFileService';
import { ValidationError } from '../services/garmentService';
import { COLORS, FONTS, SPACING } from '../theme/theme';
import { toDateKey } from '../utils/dates';

export function BackupScreen() {
  const { backupService } = useServices();
  const [isBusy, setIsBusy] = useState(false);

  async function run(task: () => Promise<void>) {
    setIsBusy(true);
    try {
      await task();
    } catch (error) {
      console.error(error);
      Alert.alert('Respaldo', error instanceof ValidationError ? error.message : 'No se pudo completar. Intenta de nuevo.');
    } finally {
      setIsBusy(false);
    }
  }

  const exportBackup = () =>
    run(async () => {
      await backupFileService.share(await backupService.createArchive(), `closet-${toDateKey(new Date())}.zip`);
    });

  const importBackup = () =>
    run(async () => {
      const archive = await backupFileService.pick();
      if (!archive) return;
      await backupService.restore(archive);
      Alert.alert('Respaldo', 'Tu clóset se restauró.');
    });

  function confirmImport() {
    Alert.alert('Importar respaldo', 'Se reemplazará todo lo que hay ahora en la app.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Elegir archivo', style: 'destructive', onPress: importBackup },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar title="Respaldo" />
      <View style={styles.content}>
        <Text style={styles.message}>
          Guarda tus prendas, fotos, outfits y calendario en un archivo ZIP. Consérvalo fuera del teléfono.
        </Text>
        <Button label="Exportar" onPress={exportBackup} disabled={isBusy} />
        <Button label="Importar" variant="secondary" onPress={confirmImport} disabled={isBusy} />
        <Button label="Prueba de recorte" variant="secondary" onPress={() => router.push('/cutout-test')} />
        {isBusy ? <Text style={styles.message}>Procesando...</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: SPACING.xl, gap: SPACING.lg },
  message: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.textSecondary },
});
