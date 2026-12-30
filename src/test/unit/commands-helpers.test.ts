import { describe, it, expect } from 'vitest';
import { canSaveFavoriteColor, getSideBarDarknessOptions } from '../../commands-helpers';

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
});
