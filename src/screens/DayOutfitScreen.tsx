import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { OutfitGrid } from '../components/OutfitGrid';
import { TopBar } from '../components/TopBar';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, SPACING } from '../theme/theme';
import { formatDayTitle, toDateKey } from '../utils/dates';

export function DayOutfitScreen({ date }: { date: string }) {
  const { calendarService, outfitService } = useServices();
  const { data: outfits = [] } = useFocusData(outfitService.list);
  const loadHasOutfit = useCallback(
    async () => (await calendarService.list()).some((day) => day.date === date),
    [calendarService, date],
  );
  const { data: hasOutfit } = useFocusData(loadHasOutfit);

  async function assign(outfitId: string) {
    await calendarService.assign(date, outfitId);
    router.back();
  }

  async function clear() {
    await calendarService.clear(date);
    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar title={formatDayTitle(date, toDateKey(new Date()))} />
      <OutfitGrid
        outfits={outfits}
        emptyMessage="Arma tu primer outfit en Combinar"
        onSelect={(outfit) => assign(outfit.id)}
      />
      {hasOutfit ? (
        <View style={styles.actions}>
          <Button label="Quitar outfit de este día" variant="secondary" onPress={clear} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  actions: { padding: SPACING.xl },
});
