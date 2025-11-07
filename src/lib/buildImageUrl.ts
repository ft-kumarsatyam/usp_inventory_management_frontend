const BASE_IMAGE_URL = process.env.NEXT_PUBLIC_BASE_IMAGE_URL;

export const buildImageUrl = (path?: string): string => {
  if (!path) return '/noImage.png';
  return path.startsWith('http') ? path : `${BASE_IMAGE_URL}${path}`;
};
