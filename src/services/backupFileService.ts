import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const ZIP_MIME_TYPES = ['application/zip', 'application/x-zip-compressed'];

/* Moves backup archives in and out of the app through the Android system dialogs */
export const backupFileService = {
  async share(bytes: Uint8Array, fileName: string): Promise<void> {
    const file = new File(Paths.cache, fileName);
    file.create({ overwrite: true });
    await file.write(bytes);
    await Sharing.shareAsync(file.uri, { mimeType: ZIP_MIME_TYPES[0], dialogTitle: 'Guardar respaldo' });
  },

  /* Returns null when the person closes the picker */
  async pick(): Promise<Uint8Array | null> {
    const result = await DocumentPicker.getDocumentAsync({ type: ZIP_MIME_TYPES });
    return result.canceled ? null : new File(result.assets[0].uri).bytes();
  },
};
