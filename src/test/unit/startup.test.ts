import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as vscode from 'vscode';

import { activate, initializeTheStarterSetOfFavorites } from '../../extension';
import { addLiveShareIntegration } from '../../live-share';
import { State } from '../../models';
import { addRemoteIntegration } from '../../remote';

vi.mock('../../live-share', () => ({ addLiveShareIntegration: vi.fn() }));
vi.mock('../../remote', () => ({ addRemoteIntegration: vi.fn() }));

describe('Startup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(vscode.workspace, { workspaceFolders: [{}] });
  });

  const start = () =>
    activate({
      subscriptions: [],
      globalState: { get: vi.fn(), update: vi.fn() },
      workspaceState: { get: vi.fn(), update: vi.fn() },
      extension: { packageJSON: { version: '0.0.0' } },
    } as unknown as vscode.ExtensionContext);

  it.each([
    ['applying the colors', addRemoteIntegration],
    ['connecting to Live Share', addLiveShareIntegration],
  ])('still listens for settings changes when %s fails', async (_name, step) => {
    vi.mocked(step).mockRejectedValueOnce(new Error('Unable to write settings'));

    await start();

    expect(addRemoteIntegration).toHaveBeenCalledOnce();
    expect(addLiveShareIntegration).toHaveBeenCalledOnce();
    expect(vscode.workspace.onDidChangeConfiguration).toHaveBeenCalledOnce();
  });

  describe('starter favorites', () => {
    const update = vi.fn();

    const startWith = async (favoriteColors: unknown, version: string | undefined) => {
      vi.spyOn(vscode.workspace, 'getConfiguration').mockReturnValue({
        get: (setting: string) => (setting === 'favoriteColors' ? favoriteColors : undefined),
        update,
      } as unknown as vscode.WorkspaceConfiguration);
      const saveVersion = vi.fn();
      State.extensionContext = {
        globalState: { get: () => version, update: saveVersion },
      } as unknown as vscode.ExtensionContext;
      vi.mocked(vscode.extensions.getExtension).mockReturnValue({
        packageJSON: { version: '5.0.0' },
      } as vscode.Extension<unknown>);

      await initializeTheStarterSetOfFavorites();
      return saveVersion;
    };

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('are added when the list is empty the first time', async () => {
      const saveVersion = await startWith([], undefined);
      expect(update).toHaveBeenCalledOnce();
      expect(saveVersion).toHaveBeenCalledWith('peacock.favoritesVersion', '5.0.0');
    });

    it('are not added back after the user emptied the list', async () => {
      await startWith([], '4.5.2');
      expect(update).not.toHaveBeenCalled();
    });

    it('count as added when the user already has favorites', async () => {
      const saveVersion = await startWith([{ name: 'Blue', value: '#007fff' }], undefined);
      expect(update).not.toHaveBeenCalled();
      expect(saveVersion).toHaveBeenCalledWith('peacock.favoritesVersion', '5.0.0');
    });
  });
});
