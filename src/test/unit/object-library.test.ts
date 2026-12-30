import { describe, it, expect } from 'vitest';
import { sortSettingsIndexer } from '../../object-library';

describe('Object Library', () => {
  describe('sortSettingsIndexer', () => {
    it('returns keys in alphabetical order', () => {
      const unordered = { zebra: '#000', apple: '#111', mango: '#222' };
      const ordered = sortSettingsIndexer(unordered);
      const keys = Object.keys(ordered);
      expect(keys).toEqual(['apple', 'mango', 'zebra']);
    });

    it('preserves values after sorting', () => {
      const unordered = { b: '#222', a: '#111' };
      const ordered = sortSettingsIndexer(unordered);
      expect(ordered['a']).toBe('#111');
      expect(ordered['b']).toBe('#222');
    });

    it('handles empty object', () => {
      const ordered = sortSettingsIndexer({});
      expect(ordered).toEqual({});
    });

    it('handles single key', () => {
      const ordered = sortSettingsIndexer({ only: '#fff' });
      expect(Object.keys(ordered)).toEqual(['only']);
    });
  });
});
