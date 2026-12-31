import { useLocalSearchParams } from 'expo-router';

import { CombineScreen } from '../../screens/CombineScreen';

export default function OutfitCombineRoute() {
  const { outfitId, garmentId } = useLocalSearchParams<{ outfitId?: string; garmentId?: string }>();
  return <CombineScreen outfitId={outfitId} garmentId={garmentId} />;
}
