import { describe, it, expect } from 'vitest';
import {
  getBadgeBackgroundColorHex,
  getForegroundColorHex,
  getHighestContrastForegroundColorHex,
  getReadabilityRatio,
} from '../../color-library';
import {
  ForegroundColors,
  peacockGreen,
  ReadabilityRatios,
  starterSetOfFavorites,
} from '../../models';

describe('Foreground color', () => {
  it.each(['black', '#1857a4', 'hsl(0, 0%, 25%)'])('is light on %s', background => {
    expect(getForegroundColorHex(background)).toBe(ForegroundColors.LightForeground);
  });

  it.each(['white', peacockGreen, 'hsl(0, 0%, 75%)'])('is dark on %s', background => {
    expect(getForegroundColorHex(background)).toBe(ForegroundColors.DarkForeground);
  });

  it.each(starterSetOfFavorites.map(({ name, value }) => [name, value]))(
    'is readable on the remote indicator with %s',
    (_name, color) => {
      const badge = getBadgeBackgroundColorHex(color);
      const foreground = getHighestContrastForegroundColorHex(badge);
      expect(getReadabilityRatio(badge, foreground)).toBeGreaterThanOrEqual(ReadabilityRatios.Text);
    },
  );
});
