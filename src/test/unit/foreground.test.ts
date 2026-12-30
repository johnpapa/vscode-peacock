import { describe, it, expect } from 'vitest';
import { getForegroundColorHex } from '../../color-library';
import { ForegroundColors, peacockGreen } from '../../models';

describe('Foreground color', () => {
  it.each(['black', '#1857a4', 'hsl(0, 0%, 25%)'])('is light on %s', background => {
    expect(getForegroundColorHex(background)).toBe(ForegroundColors.LightForeground);
  });

  it.each(['white', peacockGreen, 'hsl(0, 0%, 75%)'])('is dark on %s', background => {
    expect(getForegroundColorHex(background)).toBe(ForegroundColors.DarkForeground);
  });
});
