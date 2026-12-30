import { favoriteColorSeparator } from './models';

export function parseFavoriteColorValue(text: string) {
  const sep = favoriteColorSeparator;
  // The name can contain the separator too, so split at the last one.
  return text.substring(text.lastIndexOf(sep) + sep.length + 1);
}
