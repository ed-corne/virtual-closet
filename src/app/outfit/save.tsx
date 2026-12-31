import { useLocalSearchParams } from 'expo-router';

import { OutfitSaveScreen } from '../../screens/OutfitSaveScreen';

export default function OutfitSaveRoute() {
  const { garmentIds, outfitId } = useLocalSearchParams<{ garmentIds: string; outfitId?: string }>();
  return <OutfitSaveScreen garmentIds={garmentIds.split(',')} outfitId={outfitId} />;
}
