import * as vscode from 'vscode';

import { ColorSettings, extensionShortName, ISettingsIndexer } from './models';
import {
  getColorCustomizationConfigFromWorkspace,
  getEnvironmentAwareColor,
  prepareColors,
  updateWorkspaceConfiguration,
  updatePeacockColor,
  updatePeacockRemoteColor,
  getExcludedSettings,
  backupExistingColorCustomizationsIfNeeded,
  hasColorsWrittenByPeacock,
  markWorkspaceColoredByPeacock,
} from './configuration';
import { Logger } from './logging';
import { saveAppliedColorMemento } from './mementos';
import { getColorsBeforePreview, setColorsBeforePreview } from './shown-color';
import { updateStatusBar } from './statusbar';
import {
  isValidColorInput,
  getBackgroundColorHex,
  deletePeacocksColorCustomizations,
} from './color-library';
// import { ConfigurationTarget } from 'vscode';

async function backupBeforeChangingColors() {
  if (!(await backupExistingColorCustomizationsIfNeeded())) {
    throw new Error(
      "Peacock did not change the colors, because it could not save a copy of this workspace's own colors first. Check that the workspace settings can be edited, then try again.",
    );
  }
}

export async function unapplyColors() {
  if (!vscode.workspace.workspaceFolders) {
    // If we are not in a workspace, don't allow Peacock to apply colors or write to settings.
    return;
  }

  await backupBeforeChangingColors();

  // Overwite color customizations, without the peacock ones.
  // This preserves any extra ones someone might have.
  const excludedSettings = getExcludedSettings();
  const colorCustomizationsWithPeacock = deletePeacocksColorCustomizations(excludedSettings);
  await updateWorkspaceConfiguration(colorCustomizationsWithPeacock);
  setColorsBeforePreview(undefined);
  await saveAppliedColorMemento('');
  updateStatusBar();
}

/**
 * Returns the user's own values for the colors Peacock manages. There are none while the
 * workspace shows a Peacock color, because Peacock wrote those values itself.
 */
export function getOwnColors(): ISettingsIndexer {
  const colorsBeforePreview = getColorsBeforePreview();
  if (colorsBeforePreview) {
    return colorsBeforePreview.ownColors;
  }
  if (isValidColorInput(getEnvironmentAwareColor()) || hasColorsWrittenByPeacock()) {
    return {};
  }
  const colors = getColorCustomizationConfigFromWorkspace();
  return Object.fromEntries(
    Object.values(ColorSettings)
      .filter(setting => setting in colors)
      .map(setting => [setting, colors[setting]]),
  );
}

/**
 * Replaces a temporary color, such as a preview, with the given Peacock color, or with the
 * user's own colors if there is none. Colors that Peacock doesn't manage stay as they are.
 */
export async function restoreWorkspaceColors(
  ownColors: ISettingsIndexer,
  color = getEnvironmentAwareColor(),
) {
  if (isValidColorInput(color)) {
    await applyColor(color);
    return;
  }
  await updateWorkspaceConfiguration({
    ...ownColors,
    ...deletePeacocksColorCustomizations(getExcludedSettings()),
  });
  setColorsBeforePreview(undefined);
  await saveAppliedColorMemento('');
  updateStatusBar();
}

function mergeColorCustomizations(
  existingColors: ISettingsIndexer,
  updatedColors: ISettingsIndexer,
) {
  /**
   * Alays start with the existing colors.
   * So we clone existing into a new object that will contain
   * the merged (existing and updated) set of colors.
   */
  const existingColorsClone: ISettingsIndexer = { ...existingColors };

  const excludedSettings = getExcludedSettings();

  /**
   * If any existing color settings are not in the set
   * that Peacock manages, remove them.
   * Excluded settings are never stripped.
   */
  Object.values(ColorSettings)
    .filter(c => !(c in updatedColors))
    .filter(c => !excludedSettings.includes(c))
    .forEach(c => delete existingColorsClone[c]);

  /**
   * Filter out any settings that the user has specifically excluded so
   * Peacock does not overwrite them with new values.
   */
  const filteredUpdatedColors: ISettingsIndexer = {};
  Object.keys(updatedColors).forEach(key => {
    if (!excludedSettings.includes(key)) {
      filteredUpdatedColors[key] = updatedColors[key];
    }
  });

  /**
   * Merge the updated colors on top of the existing colors.
   */
  const mergedCustomizations: ISettingsIndexer = {
    ...existingColorsClone,
    ...filteredUpdatedColors,
  };

  return mergedCustomizations;
}

export async function applyColor(input: string) {
  /**************************************************************
   * This is the heart of Peacock logic to apply the colors.
   *
   */

  if (!vscode.workspace.workspaceFolders) {
    // If we are not in a workspace, don't allow Peacock to apply colors or write to settings.
    return;
  }

  if (!isValidColorInput(input)) {
    await unapplyColors();
    return;
  }

  await backupBeforeChangingColors();

  const color = getBackgroundColorHex(input);

  // Get existing color customizations.
  const existingColors = getColorCustomizationConfigFromWorkspace();

  // Get updated Peacock colors.
  const updatedColors = prepareColors(color);

  const colorCustomizations = mergeColorCustomizations(existingColors, updatedColors);

  await updateWorkspaceConfiguration(colorCustomizations);
  setColorsBeforePreview(undefined);
  await markWorkspaceColoredByPeacock(color);
  updateStatusBar();

  Logger.info(`${extensionShortName}: Peacock is now using ${color}`);

  return color;
}

/**
 * Applies the color from the settings. If there is none, this removes the colors Peacock
 * wrote before, and leaves a workspace that only has the user's own colors as it is.
 */
export async function applyColorFromSettings(color: string) {
  const colorsBeforePreview = getColorsBeforePreview();
  if (colorsBeforePreview) {
    await restoreWorkspaceColors(colorsBeforePreview.ownColors, color);
    return;
  }
  if (isValidColorInput(color) || hasColorsWrittenByPeacock()) {
    await applyColor(color);
    return;
  }
  updateStatusBar();
}

export async function updateColorSetting(color: string) {
  if (!vscode.workspace.workspaceFolders) {
    // If we are not in a workspace, don't allow Peacock to apply colors or write to settings.
    return;
  }

  if (!color) {
    return;
  }

  if (vscode.env.remoteName) {
    await updatePeacockRemoteColor(color);
  } else {
    await updatePeacockColor(color);
  }
}
