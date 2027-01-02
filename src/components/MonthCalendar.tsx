import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '../theme/theme';
import { fromDateKey } from '../utils/dates';
import { buildMonthGrid } from '../utils/monthGrid';

const WEEKDAY_INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface MonthCalendarProps {
  year: number;
  month: number;
  selectedDate: string;
  thumbnails: Record<string, string[]>;
  onSelect: (date: string) => void;
}

export function MonthCalendar({ year, month, selectedDate, thumbnails, onSelect }: MonthCalendarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.week}>
        {WEEKDAY_INITIALS.map((initial, index) => (
          <Text key={index} style={styles.weekday}>
            {initial}
          </Text>
        ))}
      </View>
      {buildMonthGrid(year, month).map((week, weekIndex) => (
        <View key={weekIndex} style={styles.week}>
          {week.map((date, dayIndex) => {
            if (!date) return <View key={dayIndex} style={styles.day} />;

            const photos = thumbnails[date];
            const selected = date === selectedDate;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`Día ${fromDateKey(date).getDate()}${photos ? ', con outfit' : ''}`}
                accessibilityState={{ selected }}
                onPress={() => onSelect(date)}
                style={[styles.day, photos && styles.filledDay, selected && styles.selectedDay]}
              >
                <Text style={[styles.number, selected && styles.selectedNumber]}>{fromDateKey(date).getDate()}</Text>
                {photos?.map((uri) => (
                  <Image key={uri} source={{ uri }} contentFit="contain" style={styles.photo} />
                ))}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.xs },
  week: { flexDirection: 'row', gap: SPACING.xs },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  day: {
    flex: 1,
    minHeight: 72,
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    borderRadius: RADII.control,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filledDay: { backgroundColor: COLORS.card },
  selectedDay: { borderColor: COLORS.accent },
  number: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.text },
  selectedNumber: { color: COLORS.accent },
  photo: { width: '80%', height: 22 },
});
