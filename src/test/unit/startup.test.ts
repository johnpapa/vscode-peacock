import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as vscode from 'vscode';

import { activate } from '../../extension';
import { addLiveShareIntegration } from '../../live-share';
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
});
