/* istanbul ignore file */
import { commands } from 'vscode';

import { closeColorPicker } from '../color-picker-webview';
import { promptForFavoriteColor } from '../inputs';
import { isValidColorInput } from '../color-library';
import { runColorChange } from '../color-change-queue';
import { cancelColorPreview } from '../color-preview';
import { LiveShareCommands, LiveShareSettings } from './enums';
import { refreshLiveShareSessionColor } from './integration';
import { updateLiveShareColor } from '../configuration';
import { State } from '../models';

const changeColorOfLiveShareSessionFactory = (isHost: boolean) => {
  return async function changeColorOfLiveShareSession() {
    await closeColorPicker();
    const input = await promptForFavoriteColor();
    // The prompt only previews the color. A session gets the chosen one below.
    await runColorChange(cancelColorPreview);

    if (isValidColorInput(input)) {
      const settingName = isHost
        ? LiveShareSettings.VSLSShareColor
        : LiveShareSettings.VSLSJoinColor;

      await updateLiveShareColor(settingName, input);
    }

    await refreshLiveShareSessionColor(isHost);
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
