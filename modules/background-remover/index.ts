import { requireOptionalNativeModule } from 'expo';

interface BackgroundRemoverModule {
  removeBackground(photoUri: string): Promise<string>;
}

/* Null where the native code is missing, such as Expo Go and tests */
export default requireOptionalNativeModule<BackgroundRemoverModule>('BackgroundRemover');
