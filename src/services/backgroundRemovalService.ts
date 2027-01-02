import backgroundRemover from '../../modules/background-remover';

/* Any other engine only has to follow this interface */
export interface BackgroundRemovalService {
  /* Returns the uri of a transparent PNG with only the garment */
  removeBackground(photoUri: string): Promise<string>;
}

export const backgroundRemovalService: BackgroundRemovalService = {
  async removeBackground(photoUri) {
    if (!backgroundRemover) throw new Error('Background removal needs the development build');
    return backgroundRemover.removeBackground(photoUri);
  },
};
