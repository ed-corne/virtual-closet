import { useLocalSearchParams } from 'expo-router';

import { GarmentFormScreen } from '../../../screens/GarmentFormScreen';

export default function EditGarmentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GarmentFormScreen garmentId={id} />;
}
