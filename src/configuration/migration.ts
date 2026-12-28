import * as vscode from 'vscode';
import { Logger } from '../logging';
import { ColorSettings, extensionShortName, ISettingsIndexer } from '../models';
import {
  getColorCustomizationConfigFromWorkspace,
  getExcludedSettings,
  getLiveShareColor,
  getPeacockColor,
  getPeacockRemoteColor,
  prepareColors,
} from './read-configuration';
import { getBackgroundColorHex, isValidColorInput } from '../color-library';
import { LiveShareSettings } from '../live-share/enums';
import {
  getColorCustomizationsBackupDoneMemento,
  saveColorCustomizationsBackupDoneMemento,
} from '../mementos';

const ColorCustomizationBackupSection = `${extensionShortName}.colorCustomizationsBackup`;

/**
 * Backs up any existing workbench.colorCustomizations settings before Peacock applies its colors.
 * This prevents data loss when users have pre-existing color customizations.
 *
 * Runs at startup and before every color change, because colors can be added at any time.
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
export async function markWorkspaceColoredByPeacock(): Promise<void> {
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

function getColorsPeacockWouldReplace(colors: ISettingsIndexer): string[] {
  const excludedSettings = getExcludedSettings();
  return Object.values(ColorSettings).filter(
    setting => setting in colors && !excludedSettings.includes(setting),
  );
}

function isColoredByPeacock(colors: ISettingsIndexer, colorsAtRisk: string[]) {
  const config = vscode.workspace.getConfiguration(extensionShortName);
  if (['color', 'remoteColor'].some(setting => config.inspect(setting)?.workspaceValue)) {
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
      return colorsAtRisk.every(
        key => String(colors[key]).toLowerCase() === peacockColors[key]?.toLowerCase(),
      );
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
