/* istanbul ignore file */
import { commands } from 'vscode';

import { promptForFavoriteColor } from '../inputs';
import { isValidColorInput } from '../color-library';
import { getOwnColors, restoreWorkspaceColors } from '../apply-color';
import { LiveShareCommands, LiveShareSettings } from './enums';
import { refreshLiveShareSessionColor } from './integration';
import { updateLiveShareColor } from '../configuration';
import { State } from '../models';

const changeColorOfLiveShareSessionFactory = (isHost: boolean) => {
  return async function changeColorOfLiveShareSession() {
    // Highlighting a favorite previews it, so remember the colors before the prompt opens.
    const ownColors = getOwnColors();
    const input = await promptForFavoriteColor();

    if (isValidColorInput(input)) {
      const settingName = isHost
        ? LiveShareSettings.VSLSShareColor
        : LiveShareSettings.VSLSJoinColor;

      await updateLiveShareColor(settingName, input);
    }

    const isRefreshed = await refreshLiveShareSessionColor(isHost);
    // we are in the session and have updated the color, so return
    if (isRefreshed) {
      return State.extensionContext;
    }
    // The prompt only previews the color, so put the workspace's colors back.
    await restoreWorkspaceColors(ownColors);
    return State.extensionContext;
  };
};

export const changeColorOfLiveShareHostHandler = changeColorOfLiveShareSessionFactory(true);
export const changeColorOfLiveShareGuestHandler = changeColorOfLiveShareSessionFactory(false);

export function registerLiveShareIntegrationCommands() {
  commands.registerCommand(
    LiveShareCommands.changeColorOfLiveShareHost,
    changeColorOfLiveShareHostHandler,
  );
  commands.registerCommand(
    LiveShareCommands.changeColorOfLiveShareGuest,
    changeColorOfLiveShareGuestHandler,
  );
}

export async function resetLiveSharePreviousColors() {
  await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
  await updateLiveShareColor(LiveShareSettings.VSLSJoinColor, undefined);
}
