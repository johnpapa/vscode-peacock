import { afterEach, describe, it, expect, vi } from 'vitest';
import * as vscode from 'vscode';
import { mergeStarterAndExistingFavorites } from '../../configuration/update-configuration';
import {
  areFavoriteColorsReadable,
  getExcludedSettings,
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
    expect(parseFavoriteColorValue('Day -> Night -> #103362')).toBe('#103362');
  });

  it('keeps entries without a name when merging', () => {
    const broken = [null, { value: '#111111' }, { value: '#222222' }] as any[];
    expect(mergeStarterAndExistingFavorites([], broken)).toEqual(broken);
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

describe('Reading favorites', () => {
  const stubSettings = (settings: Record<string, unknown>) =>
    vi.spyOn(vscode.workspace, 'getConfiguration').mockReturnValue({
      get: (setting: string) => settings[setting],
    } as unknown as vscode.WorkspaceConfiguration);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const green = { name: 'Green', value: '#42B883' };
  const blue = { name: 'Blue', value: '#007fff' };

  it('skips entries without a valid color', () => {
    stubSettings({
      favoriteColors: [null, 'red', { name: 'None' }, { name: 'Bad', value: 'nope' }, green],
    });
    expect(getFavoriteColors()).toEqual({ menu: ['Green -> #42B883'], values: [green] });
  });

  it('picks a random favorite other than the current color', () => {
    stubSettings({ favoriteColors: [green, blue], color: '#42b883' });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getRandomFavoriteColor()).toEqual(blue);
  });

  it('picks the current color when every favorite has it', () => {
    stubSettings({ favoriteColors: [green, { ...green, name: 'Same' }], color: '#42b883' });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getRandomFavoriteColor()).toEqual(green);
  });

  it.each([[null], ['statusBar.background'], [{}]])('reads excludedSettings %j as none', value => {
    stubSettings({ excludedSettings: value });
    expect(getExcludedSettings()).toEqual([]);
  });
});
