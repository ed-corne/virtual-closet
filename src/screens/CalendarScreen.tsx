import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { MonthCalendar } from '../components/MonthCalendar';
import { ScreenHeader } from '../components/ScreenHeader';
import { CATEGORY_IDS } from '../constants/categories';
import { useServices } from '../context/ServicesContext';
import { useFocusData } from '../hooks/useFocusData';
import { COLORS, FONTS, RADII, SPACING } from '../theme/theme';
import type { Outfit } from '../types/Outfit';
import { formatDayTitle, fromDateKey, MONTH_NAMES, toDateKey } from '../utils/dates';

/* The small day cell only has room for the top and the bottom */
function thumbnailGarments({ garments }: Outfit) {
  const main = [CATEGORY_IDS.top, CATEGORY_IDS.bottom].flatMap(
    (categoryId) => garments.find((garment) => garment.categoryId === categoryId) ?? [],
  );
  return main.length > 0 ? main : garments.slice(0, 2);
}

export function CalendarScreen() {
  const { calendarService, garmentService } = useServices();
  const { data: days = [] } = useFocusData(calendarService.list);
  const today = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(today);

  const selected = fromDateKey(selectedDate);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const outfit = days.find((day) => day.date === selectedDate)?.outfit;
  const thumbnails = Object.fromEntries(
    days.map((day) => [day.date, thumbnailGarments(day.outfit).map(garmentService.photoUri)]),
  );

  /* The visible month is always the one of the selected day */
  function showMonth(offset: number) {
    const first = toDateKey(new Date(year, month + offset, 1));
    setSelectedDate(first.slice(0, 7) === today.slice(0, 7) ? today : first);
  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title={MONTH_NAMES[month]}
          subtitle={String(year)}
          action={
            <View style={styles.arrows}>
              <IconButton icon="previous" accessibilityLabel="Mes anterior" onPress={() => showMonth(-1)} />
              <IconButton icon="forward" accessibilityLabel="Mes siguiente" onPress={() => showMonth(1)} />
            </View>
          }
        />
        <MonthCalendar
          year={year}
          month={month}
          selectedDate={selectedDate}
          thumbnails={thumbnails}
          onSelect={setSelectedDate}
        />
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitles}>
              <Text style={styles.cardTitle}>{formatDayTitle(selectedDate, today)}</Text>
              <Text style={styles.cardDetail}>{outfit?.name ?? 'Sin outfit'}</Text>
            </View>
            <Button
              label={outfit ? 'Cambiar' : 'Agregar'}
              variant="secondary"
              style={styles.cardButton}
              onPress={() => router.push({ pathname: '/day/[date]', params: { date: selectedDate } })}
            />
          </View>
          {outfit ? (
            <View style={styles.garments}>
              {outfit.garments.map((garment) => (
                <Image
                  key={garment.id}
                  accessibilityLabel={garment.name}
                  source={{ uri: garmentService.photoUri(garment) }}
                  contentFit="contain"
                  style={styles.garment}
                />
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.xl, gap: SPACING.lg },
  arrows: { flexDirection: 'row', gap: SPACING.sm },
  card: { backgroundColor: COLORS.card, borderRadius: RADII.large, padding: SPACING.xl, gap: SPACING.lg },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: SPACING.md },
  cardTitles: { flex: 1 },
  cardTitle: { fontFamily: FONTS.semiBold, fontSize: 18, color: COLORS.text },
  cardDetail: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textSecondary },
  cardButton: { backgroundColor: COLORS.background },
  garments: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm },
  garment: { flex: 1, height: 120 },
});
