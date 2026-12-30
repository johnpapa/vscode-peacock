/* istanbul ignore file */
import * as vsls from 'vsls';
import * as vscode from 'vscode';

import { applyColor, getOwnColors, restoreWorkspaceColors } from '../apply-color';
import { registerLiveShareIntegrationCommands } from './liveshare-commands';
import { ISettingsIndexer, State } from '../models';
import { getAppliedColorMemento } from '../mementos';
import { notify } from '../notification';
import { LiveShareSettings } from './enums';
import { getLiveShareColor, getEnvironmentAwareColor } from '../configuration';

// The colors to go back to when the session ends. Undefined when no session is active.
let colorsBeforeSession: ISettingsIndexer | undefined;

/**
 * Returns the color the window shows now. During a session that can be the Live Share
 * color, which isn't in `peacock.color`.
 */
export function getShownColor(): string {
  return (colorsBeforeSession && getAppliedColorMemento()) || getEnvironmentAwareColor();
}

async function setLiveShareSessionWorkspaceColors(isHost: boolean): Promise<boolean> {
  const colorSettingName = isHost
    ? LiveShareSettings.VSLSShareColor
    : LiveShareSettings.VSLSJoinColor;

  const liveShareColorSetting = getLiveShareColor(colorSettingName);
  if (!liveShareColorSetting) {
    return false;
  }

  await applyColor(liveShareColorSetting);
  return true;
}

export async function onLiveShareSessionChange(session: Pick<vsls.Session, 'id' | 'role'>) {
  // If there isn't a session ID, then that
  // means the session has been ended.
  if (!session.id) {
    const ownColors = colorsBeforeSession;
    colorsBeforeSession = undefined;
    if (ownColors) {
      await restoreWorkspaceColors(ownColors);
    }
    return;
  }

  // This can run more than once in a session. By then the colors are the session's.
  colorsBeforeSession = colorsBeforeSession ?? getOwnColors();
  await setLiveShareSessionWorkspaceColors(session.role === vsls.Role.Host);
}

/**
 * Returns whether a Live Share color was applied to the current session.
 */
export async function refreshLiveShareSessionColor(isHostRole: boolean): Promise<boolean> {
  const vslsApi = await vsls.getApi();

  // not in Live Share session, no need to update
  if (!vslsApi || !vslsApi.session.id) {
    const verb = isHostRole ? 'host and share' : 'join';

    notify(`The selected color will be applied every time you ${verb} a Live Share session.`, true);

    return false;
  }

  const isHost = vslsApi.session.role === vsls.Role.Host;
  return await setLiveShareSessionWorkspaceColors(isHost);
}

export async function addLiveShareIntegration(context: vscode.ExtensionContext) {
  State.extensionContext = context;

  registerLiveShareIntegrationCommands();

  const vslsApi = await vsls.getApi();
  await vscode.commands.executeCommand('setContext', 'peacock:liveshare', !!vslsApi);

  if (!vslsApi) {
    return;
  }

  vslsApi!.onDidChangeSession(e => onLiveShareSessionChange(e.session));

  // The window can already be in a session, for example after a reload.
  if (vslsApi.session.id) {
    await onLiveShareSessionChange(vslsApi.session);
  }
}
