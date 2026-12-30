import {
  isValidColorInput,
  getRandomColorHex,
  getDarkenedColorHex,
  getLightenedColorHex,
} from './color-library';
import { runColorChange } from './color-change-queue';
import {
  applyColor,
  getOwnColors,
  restoreWorkspaceColors,
  unapplyColors,
  updateColorSetting,
} from './apply-color';
import { State, peacockGreen, docsUri } from './models';
import {
  getDarkenLightenPercentage,
  getRandomFavoriteColor,
  getSurpriseMeFromFavoritesOnly,
  addNewFavoriteColor,
  writeRecommendedFavoriteColors,
  updatePeacockColor,
  getEnvironmentAwareColor,
  getPeacockColor,
  getPeacockRemoteColor,
  updatePeacockRemoteColor,
  updatePeacockRemoteColorInUserSettings,
  updatePeacockColorInUserSettings,
  updateWorkspaceConfiguration,
  getColorCustomizationConfigFromWorkspace,
  areFavoriteColorsReadable,
} from './configuration';
import { promptForFavoriteColor, promptForFavoriteColorName } from './inputs';
import { promptForCustomColorViaColorPicker } from './color-picker-webview';
import {
  canSaveFavoriteColor,
  getSideBarDarknessOptions,
  getSideBarDarkenedColor,
} from './commands-helpers';

import { getShownColor, resetLiveSharePreviousColors } from './live-share';
import { getSideBarColorMemento, saveSideBarColorMemento } from './mementos';
import { notify } from './notification';
import { updateStatusBar } from './statusbar';
import * as vscode from 'vscode';

export async function removeAllPeacockColorsHandler() {
  await resetLiveSharePreviousColors();
  // Do this while the color it may be a shade of is still in the settings.
  await removePeacockSideBarColor();
  await updatePeacockColorInUserSettings(undefined);
  await updatePeacockRemoteColorInUserSettings(undefined);
  await resetWorkspaceColorsHandler();
  return State.extensionContext;
}

export async function showDocumentationHandler() {
  await vscode.env.openExternal(docsUri);
  return State.extensionContext;
}

export async function resetWorkspaceColorsHandler() {
  await removePeacockSideBarColor();
  await unapplyColors();
  await updatePeacockColor(undefined);
  await updatePeacockRemoteColor(undefined);
  const userColor = getEnvironmentAwareColor();
  if (userColor) {
    // A color in the user settings applies again once the workspace has none.
    await applyColor(userColor);
  }
  updateStatusBar();
  return State.extensionContext;
}

const unreadableFavoritesMessage =
  'Peacock did not change your favorites because the peacock.favoriteColors setting is not a list. Fix or remove it in your settings, then try again.';

function canChangeFavorites() {
  if (areFavoriteColorsReadable()) {
    return true;
  }
  notify(unreadableFavoritesMessage, true);
  return false;
}

export async function saveColorToFavoritesHandler() {
  if (!canChangeFavorites()) {
    return State.extensionContext;
  }
  const color = getEnvironmentAwareColor();
  if (color) {
    const name = await promptForFavoriteColorName(color);
    if (!canSaveFavoriteColor(color, name)) {
      return;
    }
    if (!name) {
      return;
    }
    // The prompt stays open while settings.json is edited, so check again before writing.
    if (!canChangeFavorites()) {
      return State.extensionContext;
    }
    await addNewFavoriteColor(name, color);
  }
  return State.extensionContext;
}

function changeColor(color: string) {
  return runColorChange(async () => {
    await applyColor(color);
    await updateColorSetting(color);
  });
}

export async function enterColorHandler(color?: string) {
  // Programmatic/keybinding callers that already pass a color skip the UI
  // entirely, same as before (#708 follow-up merge -- see below).
  if (color) {
    if (!isValidColorInput(color)) {
      throw new Error(`Invalid HEX or named color "${color}"`);
    }
    await changeColor(color);
    return State.extensionContext;
  }

  // No color argument -- open the visual picker directly. Its own hex/name/
  // rgb/hsl/hsv text field already covers "type a color", so a single
  // command handles both typing and picking visually; there's no separate
  // "Enter a Color" text-input step anymore (#708 follow-up -- "it feels
  // odd that you can type a color hex in the textbox or use the picker
  // where you can also type a hex... merge... remove enter a color and
  // instead call it choose a custom color").
  const startingColor = getEnvironmentAwareColor();
  const selectedColor = await promptForCustomColorViaColorPicker(startingColor);
  if (!selectedColor) {
    // User canceled; the picker itself already reverted any live preview.
    return State.extensionContext;
  }
  await changeColor(selectedColor);
  return State.extensionContext;
}

export async function changeColorToRandomHandler() {
  const surpriseMeFromFavoritesOnly = getSurpriseMeFromFavoritesOnly();
  let color = '';

  if (surpriseMeFromFavoritesOnly) {
    const o = getRandomFavoriteColor();
    if (!o) {
      notify(
        'No favorites exist. Add some favorites if you want to use the surprise me from favorites feature',
      );
      return State.extensionContext;
    }
    color = o.value;
  } else {
    color = getRandomColorHex();
  }

  await applyColor(color);
  await updateColorSetting(color);
  return State.extensionContext;
}

export async function addRecommendedFavoritesHandler() {
  if (!canChangeFavorites()) {
    return State.extensionContext;
  }
  await writeRecommendedFavoriteColors();
  return State.extensionContext;
}

export async function changeColorToPeacockGreenHandler() {
  await applyColor(peacockGreen);
  await updateColorSetting(peacockGreen);
  return State.extensionContext;
}

export async function changeColorToFavoriteHandler() {
  // Highlighting a favorite previews it, so remember what the window shows now.
  const shownColor = getShownColor();
  const ownColors = getOwnColors();
  const favoriteColor = await promptForFavoriteColor();

  if (!isValidColorInput(favoriteColor)) {
    // Nothing was selected, so take the preview back and leave the settings alone.
    await runColorChange(() => restoreWorkspaceColors(ownColors, shownColor));
    return State.extensionContext;
  }

  await changeColor(favoriteColor);
  return State.extensionContext;
}

export async function darkenHandler() {
  const color = getEnvironmentAwareColor();
  if (color) {
    const darkenLightenPercentage = getDarkenLightenPercentage();
    const darkenedColor = getDarkenedColorHex(color, darkenLightenPercentage);
    await applyColor(darkenedColor);
    await updateColorSetting(darkenedColor);
  }
  return State.extensionContext;
}

export async function lightenHandler() {
  const color = getEnvironmentAwareColor();
  if (color) {
    const darkenLightenPercentage = getDarkenLightenPercentage();
    const lightenedColor = getLightenedColorHex(color, darkenLightenPercentage);
    await applyColor(lightenedColor);
    await updateColorSetting(lightenedColor);
  }
  return State.extensionContext;
}

export async function showAndCopyCurrentColorHandler() {
  const color = getEnvironmentAwareColor();
  if (!color) {
    return;
  }
  const msg = color
    ? `Peacock's color is ${color} and has been copied to your clipboard.`
    : 'There is no Peacock color set at this time.';
  vscode.env.clipboard.writeText(color);
  notify(msg, true);
  return State.extensionContext;
}

const sideBarBackgroundKey = 'sideBar.background';

/**
 * Removes the side bar color if Peacock wrote it. Otherwise it is the user's own.
 */
async function removePeacockSideBarColor() {
  const sideBarColor =
    getColorCustomizationConfigFromWorkspace()[sideBarBackgroundKey]?.toLowerCase();
  // Peacock 4.5 and older didn't remember the color, so also check the shades of the current ones.
  // A reset clears the remote color too, which another window can have used.
  const colors = [getPeacockColor(), getPeacockRemoteColor()].filter(isValidColorInput);
  const peacockSideBarColors = [
    getSideBarColorMemento(),
    ...colors
      .flatMap(color => [1, 2, 3].map(factor => getSideBarDarkenedColor(color, factor)))
      // Every dark color has this shade, so it says nothing about who wrote it.
      .filter(shade => shade !== '#000000'),
  ];
  if (!sideBarColor || !peacockSideBarColors.includes(sideBarColor)) {
    return;
  }
  await writeSideBarColor(undefined);
}

async function writeSideBarColor(color: string | undefined) {
  const colorCustomizations = { ...getColorCustomizationConfigFromWorkspace() };
  if (color) {
    colorCustomizations[sideBarBackgroundKey] = color;
  } else {
    delete colorCustomizations[sideBarBackgroundKey];
  }
  await updateWorkspaceConfiguration(colorCustomizations);
  await saveSideBarColorMemento(color ?? '');
}

export async function setSideBarDarknessLevelHandler() {
  try {
    const color = getEnvironmentAwareColor();
    const existingSideBarColor = getColorCustomizationConfigFromWorkspace()[sideBarBackgroundKey];

    if (!color && !existingSideBarColor) {
      return;
    }

    // Without a Peacock color there is nothing to darken, but the color can still be removed.
    const options = getSideBarDarknessOptions(existingSideBarColor).filter(
      option => color || option.factor === 0,
    );

    const selection = await vscode.window.showQuickPick(
      options.map(o => o.label),
      {
        placeHolder: 'Select SideBar darkness level',
      },
    );

    if (!selection) {
      return;
    }

    if (selection === 'Remove Side Bar Color') {
      await runColorChange(() => writeSideBarColor(undefined));
      notify('SideBar background color has been removed.', true);
      return;
    }

    const selected = options.find(o => o.label === selection);
    if (!selected) {
      return;
    }

    const newColor = getSideBarDarkenedColor(color, selected.factor);

    await runColorChange(() => writeSideBarColor(newColor));
    notify(`SideBar background set to ${selection} (${newColor})`, true);
  } catch (err) {
    notify(`Failed to set SideBar darkness: ${err}`, true);
  }
}
