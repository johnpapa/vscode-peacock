import { describe, it, expect } from 'vitest';
import {
  canSaveFavoriteColor,
  getSideBarDarkenedColor,
  getSideBarDarknessOptions,
} from '../../commands-helpers';
import { getDarkenedColorHex } from '../../color-library';

describe('Commands helpers', () => {
  describe('canSaveFavoriteColor', () => {
    it('returns true when color and name exist', () => {
      expect(canSaveFavoriteColor('#007fff', 'Azure Blue')).toBe(true);
    });

    it('returns false when name is empty', () => {
      expect(canSaveFavoriteColor('#007fff', '')).toBe(false);
    });
  });

  describe('getSideBarDarknessOptions', () => {
    it('includes remove option when sidebar color already exists', () => {
      const options = getSideBarDarknessOptions('#123456');
      expect(options[0]?.label).toBe('Remove Side Bar Color');
      expect(options).toHaveLength(4);
    });

    it('returns only darkness options when sidebar color is not set', () => {
      const options = getSideBarDarknessOptions(undefined);
      expect(options.map(o => o.label)).toEqual(['Dark', 'Darker', 'Darkest']);
    });
  });

  describe('getSideBarDarkenedColor', () => {
    it('darkens by 10% for each level', () => {
      expect(getSideBarDarkenedColor('#42b883', 0)).toBe('#42b883');
      const dark = getDarkenedColorHex('#42b883', 10);
      expect(getSideBarDarkenedColor('#42b883', 1)).toBe(dark);
      expect(getSideBarDarkenedColor('#42b883', 2)).toBe(getDarkenedColorHex(dark, 10));
    });
  });
});
