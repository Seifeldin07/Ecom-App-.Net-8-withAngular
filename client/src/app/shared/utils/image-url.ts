import { environment } from '../../../environments/environment';

export const PLACEHOLDER_IMAGE = 'assets/images/placeholder.svg';

// AI: one function to build image addresses (it was copied in 3 places before).
export function toImageUrl(imageName?: string | null): string {
  if (!imageName) return PLACEHOLDER_IMAGE;
  if (imageName.startsWith('http')) return imageName;
  const cleanPath = imageName.startsWith('/') ? imageName.substring(1) : imageName;
  return environment.imageUrl + cleanPath;
}
