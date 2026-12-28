import { afterEach, describe, it, expect, vi } from 'vitest';
import * as vscode from 'vscode';
import { mergeStarterAndExistingFavorites } from '../../configuration/update-configuration';
import {
  areFavoriteColorsReadable,
  getFavoriteColors,
  getRandomFavoriteColor,
} from '../../configuration';
import { starterSetOfFavorites } from '../../models';
import { parseFavoriteColorValue } from '../../favorite-color';

describe('Favorite configuration helpers', () => {
  it('re-adds removed starter favorites when merging', () => {
    const starterWithoutVue = starterSetOfFavorites.filter(item => item.name !== 'Vue Green');
    const existingWithVue = starterSetOfFavorites;
    const merged = mergeStarterAndExistingFavorites(starterWithoutVue, existingWithVue);
    expect(merged.some(item => item.name === 'Vue Green')).toBe(true);
  });

  it('keeps existing custom favorites when merging', () => {
    const nightBlue = { name: 'Night Blue', value: '#103362' };
    const merged = mergeStarterAndExistingFavorites(starterSetOfFavorites, [
      ...starterSetOfFavorites,
      nightBlue,
    ]);
    expect(
      merged.some(item => item.name === nightBlue.name && item.value === nightBlue.value),
    ).toBe(true);
  });

  it('parses quick pick favorite values', () => {
    expect(parseFavoriteColorValue('Azure Blue -> #007fff')).toBe('#007fff');
  });
});

describe('Favorites setting that is not a list (#808)', () => {
  const stubFavorites = (value: unknown) =>
    vi.spyOn(vscode.workspace, 'getConfiguration').mockReturnValue({
      get: () => value,
    } as unknown as vscode.WorkspaceConfiguration);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['invalid'],
    [{ name: 'Azure Blue', value: '#007fff' }],
    [42],
    [true],
    [false],
    [0],
    [''],
  ])('reads %j as no favorites and reports it as unreadable', value => {
    stubFavorites(value);
    expect(getFavoriteColors()).toEqual({ menu: [], values: [] });
    expect(areFavoriteColorsReadable()).toBe(false);
  });

  it.each([[null], [undefined], [[]]])('reads %j as an empty list', value => {
    stubFavorites(value);
    expect(getFavoriteColors()).toEqual({ menu: [], values: [] });
    expect(areFavoriteColorsReadable()).toBe(true);
  });

  it('has no random favorite to offer', () => {
    stubFavorites('invalid');
    expect(getRandomFavoriteColor()).toBeUndefined();
  });

  it('still reads a valid list', () => {
    stubFavorites([{ name: 'Azure Blue', value: '#007fff' }]);
    expect(getFavoriteColors().menu).toEqual(['Azure Blue -> #007fff']);
    expect(areFavoriteColorsReadable()).toBe(true);
  });
});
