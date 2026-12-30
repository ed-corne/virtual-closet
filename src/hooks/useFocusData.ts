import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/* Reloads the data every time the screen gets focus. The loader must be memoized */
export function useFocusData<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(undefined);

  const reload = useCallback(async () => {
    setData(await loader());
  }, [loader]);

  useFocusEffect(
    useCallback(() => {
      reload().catch(console.error);
    }, [reload]),
  );

  return { data, reload };
}
