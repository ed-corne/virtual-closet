import { useLocalSearchParams } from 'expo-router';

import { DayOutfitScreen } from '../../screens/DayOutfitScreen';

export default function DayOutfitRoute() {
  const { date } = useLocalSearchParams<{ date: string }>();
  return <DayOutfitScreen date={date} />;
}
