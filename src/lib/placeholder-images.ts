import data from './placeholder-images.json';

export type MemeTemplate = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: MemeTemplate[] = data.placeholderImages;
