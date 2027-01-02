import { Directory, File, Paths } from 'expo-file-system';

const PHOTO_FOLDER = 'garments';

/* Paths are stored relative to the documents folder so backups can be restored elsewhere */
export const imageStorageService = {
  async save(sourceUri: string, photoId: string): Promise<string> {
    new Directory(Paths.document, PHOTO_FOLDER).create({ idempotent: true, intermediates: true });

    const source = new File(sourceUri);
    const relativePath = `${PHOTO_FOLDER}/${photoId}${source.extension || '.jpg'}`;
    await source.copy(new File(Paths.document, relativePath));
    return relativePath;
  },

  exists(relativePath: string): boolean {
    return new File(Paths.document, relativePath).exists;
  },

  read(relativePath: string): Promise<Uint8Array> {
    return new File(Paths.document, relativePath).bytes();
  },

  async write(relativePath: string, bytes: Uint8Array): Promise<void> {
    new Directory(Paths.document, PHOTO_FOLDER).create({ idempotent: true, intermediates: true });
    const file = new File(Paths.document, relativePath);
    file.create({ overwrite: true });
    await file.write(bytes);
  },

  resolve(relativePath: string): string {
    return new File(Paths.document, relativePath).uri;
  },

  remove(relativePath: string): void {
    const file = new File(Paths.document, relativePath);
    if (file.exists) {
      file.delete();
    }
  },
};

export type ImageStorageService = typeof imageStorageService;
