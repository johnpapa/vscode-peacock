import * as vscode from 'vscode';
import { Logger } from '../logging';
import {
  ColorAdjustmentOptions,
  ColorSettings,
  ElementNames,
  extensionShortName,
  ISettingsIndexer,
} from '../models';
import {
  getColorCustomizationConfigFromWorkspace,
  getCurrentColorBeforeAdjustments,
  getDarkForegroundColorOrOverride,
  getElementStyle,
  getExcludedSettings,
  getLightForegroundColorOrOverride,
  getLiveShareColor,
  getPeacockColor,
  getPeacockRemoteColor,
  prepareColors,
} from './read-configuration';
import {
  getAdjustedColorHex,
  getBackgroundColorHex,
  getColorHex,
  isValidColorInput,
} from '../color-library';
import { LiveShareSettings } from '../live-share/enums';
import {
  getAppliedColorMemento,
  getColorCustomizationsBackupDoneMemento,
  saveAppliedColorMemento,
  saveColorCustomizationsBackupDoneMemento,
} from '../mementos';

const ColorCustomizationBackupSection = `${extensionShortName}.colorCustomizationsBackup`;

/**
 * Backs up any existing workbench.colorCustomizations settings before Peacock applies its colors.
 * This prevents data loss when users have pre-existing color customizations.
 *
 * Runs before every color change, because colors can be added at any time.
 *
 * Returns false when the backup could not be saved. Peacock must not change colors then.
 *
 * Related issues: #687 - Installing Peacock blows away existing colorCustomizations
 *                 #827 - Existing workspace colors are never backed up
 */
export async function backupExistingColorCustomizationsIfNeeded(): Promise<boolean> {
  // Only operate in a workspace
  if (!vscode.workspace.workspaceFolders) {
    return true;
  }

  // Only back up once per workspace
  if (getColorCustomizationsBackupDoneMemento()) {
    return true;
  }

  const existingColors = getColorCustomizationConfigFromWorkspace();
  const colorsAtRisk = getColorsPeacockWouldReplace(existingColors);

  // Peacock leaves colors it doesn't manage alone, so there is nothing to lose yet.
  // Don't mark the backup as done: the user may add some before choosing a Peacock color.
  if (colorsAtRisk.length === 0) {
    return true;
  }

  // Never replace an earlier backup, such as one that came with a cloned repo, and
  // never back up Peacock's own colors in a workspace it already colored.
  if (getBackedUpColorCustomizations() || isColoredByPeacock(existingColors, colorsAtRisk)) {
    await saveColorCustomizationsBackupDoneMemento();
    return true;
  }

  // Store the backup in VS Code's settings
  try {
    await vscode.workspace
      .getConfiguration()
      .update(
        ColorCustomizationBackupSection,
        existingColors,
        vscode.ConfigurationTarget.Workspace,
      );
  } catch (error) {
    // Don't mark the backup as done, so Peacock tries again before the next color change.
    Logger.info(
      `${extensionShortName}: Failed to back up colorCustomizations: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return false;
  }

  await saveColorCustomizationsBackupDoneMemento();
  Logger.info(
    `${extensionShortName}: Backed up existing workbench.colorCustomizations to ${ColorCustomizationBackupSection}`,
  );

  // Don't wait for the answer: the message can stay open, and Peacock is still starting.
  void notifyBackedUp();
  return true;
}

/**
 * Call after Peacock wrote its colors, so they are never mistaken for the user's own.
 */
export async function markWorkspaceColoredByPeacock(color: string): Promise<void> {
  await saveAppliedColorMemento(color);
  if (!getColorCustomizationsBackupDoneMemento()) {
    await saveColorCustomizationsBackupDoneMemento();
  }
}

async function notifyBackedUp() {
  const viewAction = 'View Backup';
  const response = await vscode.window.showInformationMessage(
    `${extensionShortName}: Existing workbench.colorCustomizations have been backed up to workspace settings. You can access them anytime.`,
    viewAction,
  );

  if (response === viewAction) {
    await vscode.commands.executeCommand('workbench.action.openWorkspaceSettingsFile');
  }
}

/**
 * The colors Peacock must not write or remove in this workspace.
 *
 * Older versions didn't color the Command Center's background, so workspaces they colored can
 * have the user's own there, without a backup. Peacock's is the color of its title bar.
 */
export function getSettingsToKeep(): string[] {
  const colors = getColorCustomizationConfigFromWorkspace();
  const key = ColorSettings.commandCenter_background;
  const excludedSettings = getExcludedSettings();
  const appliedColor = getAppliedColorMemento();
  const peacockColors = [
    appliedColor && getElementStyle(appliedColor, ElementNames.titleBar).backgroundHex,
    // Written in another window or by hand. The title bar's color is the user's if excluded.
    !excludedSettings.includes(ColorSettings.titleBar_activeBackground) &&
      colors[ColorSettings.titleBar_activeBackground],
  ];
  return key in colors && !peacockColors.includes(colors[key])
    ? [...excludedSettings, key]
    : excludedSettings;
}

function getColorsPeacockWouldReplace(colors: ISettingsIndexer): string[] {
  const settingsToKeep = getSettingsToKeep();
  return Object.values(ColorSettings).filter(
    setting => setting in colors && !settingsToKeep.includes(setting),
  );
}

/**
 * Whether the workspace still has colors that Peacock wrote, so they can be removed when
 * there is no Peacock color. Colors that match none of these are the user's own.
 */
export function hasColorsWrittenByPeacock(): boolean {
  const colors = getColorCustomizationConfigFromWorkspace();
  const colorsAtRisk = getColorsPeacockWouldReplace(colors);
  const appliedColor = getAppliedColorMemento();
  if (hasShadeOf(appliedColor, colors, colorsAtRisk)) {
    return true;
  }
  // Without a record, the colors have to be a whole set that Peacock writes.
  return [
    // The color in the workspace: an older version didn't save which color it used.
    appliedColor || getCurrentColorBeforeAdjustments(),
    // Written in another window, such as a remote one, which leaves no mark in this one.
    getPeacockColor(),
    getPeacockRemoteColor(),
    getLiveShareColor(LiveShareSettings.VSLSShareColor),
    getLiveShareColor(LiveShareSettings.VSLSJoinColor),
  ].some(color => isPeacockSet(color, colors, colorsAtRisk));
}

/**
 * Whether any of the colors is the given one, or the lighter or darker shade of it that
 * Peacock uses for some elements. This doesn't compare every color, because other versions
 * of Peacock and other settings write a different set for the same color.
 */
function hasShadeOf(color: string | undefined, colors: ISettingsIndexer, keys: string[]) {
  if (!color || !isValidColorInput(color)) {
    return false;
  }
  const hex = getBackgroundColorHex(color);
  const shades = Object.values(ColorAdjustmentOptions).map(adjustment =>
    getAdjustedColorHex(hex, adjustment).toLowerCase(),
  );
  return keys.some(key => shades.includes(String(colors[key]).toLowerCase()));
}

/**
 * Whether the colors are the set Peacock writes for the given color. Older versions wrote
 * fewer colors, so half of the set is enough. A few matching colors can be the user's own.
 */
function isPeacockSet(color: string, colors: ISettingsIndexer, keys: string[]) {
  if (!isValidColorInput(color)) {
    return false;
  }
  const peacockColors = prepareColors(getBackgroundColorHex(color));
  return (
    keys.length > 1 &&
    keys.length * 2 >= Object.keys(peacockColors).length &&
    keys.every(key => isPeacockValue(colors[key], peacockColors[key]))
  );
}

/**
 * Whether Peacock could have written the value. Older versions chose the dark or the light
 * text for the remote indicator in another way, so either one counts.
 */
function isPeacockValue(value: unknown, peacockValue: string | undefined) {
  const color = String(value).toLowerCase();
  const textColors = [getDarkForegroundColorOrOverride(), getLightForegroundColorOrOverride()].map(
    getColorHex,
  );
  return (
    color === peacockValue?.toLowerCase() ||
    (!!peacockValue && textColors.includes(peacockValue) && textColors.includes(color))
  );
}

const mainBackgrounds: string[] = [
  ColorSettings.titleBar_activeBackground,
  ColorSettings.activityBar_background,
  ColorSettings.statusBar_background,
];

function isColoredByPeacock(colors: ISettingsIndexer, colorsAtRisk: string[]) {
  const config = vscode.workspace.getConfiguration(extensionShortName);
  // A color in the workspace settings can also be set by hand, next to the user's own colors.
  // Older versions and other settings write a different set, so compare only the main ones.
  const mainColors = mainBackgrounds.filter(key => colorsAtRisk.includes(key));
  if (
    mainColors.length > 0 &&
    ['color', 'remoteColor'].some(setting => {
      const color = config.inspect<string>(setting)?.workspaceValue;
      return mainColors.every(key => hasShadeOf(color, colors, [key]));
    })
  ) {
    return true;
  }

  // The color can also come from user settings or Live Share, which leave no color in the
  // workspace settings. Then every color at risk has to be one Peacock would write for it.
  // A single different color could be the user's own, and an extra backup does no harm.
  return [
    getPeacockColor(),
    getPeacockRemoteColor(),
    getLiveShareColor(LiveShareSettings.VSLSShareColor),
    getLiveShareColor(LiveShareSettings.VSLSJoinColor),
  ]
    .filter(isValidColorInput)
    .some(color => {
      const peacockColors = prepareColors(getBackgroundColorHex(color));
      return colorsAtRisk.every(key => isPeacockValue(colors[key], peacockColors[key]));
    });
}

/**
 * Retrieves the backed-up color customizations if they exist
 */
export function getBackedUpColorCustomizations(): ISettingsIndexer | undefined {
  const backup = vscode.workspace
    .getConfiguration()
    .inspect<ISettingsIndexer>(ColorCustomizationBackupSection)?.workspaceValue;
  return backup && Object.keys(backup).length > 0 ? backup : undefined;
}
