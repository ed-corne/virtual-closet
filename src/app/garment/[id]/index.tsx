import { useLocalSearchParams } from 'expo-router';

import { GarmentDetailScreen } from '../../../screens/GarmentDetailScreen';

export default function GarmentDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GarmentDetailScreen garmentId={id} />;
}
