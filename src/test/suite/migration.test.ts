import * as assert from 'assert';
import * as sinon from 'sinon';
import * as vscode from 'vscode';
import { backupExistingColorCustomizationsIfNeeded } from '../../configuration/migration';
import { applyColor } from '../../apply-color';
import { changeColorToPeacockGreenHandler } from '../../commands';
import {
  getAffectedElements,
  getColorCustomizationConfigFromWorkspace,
  prepareColors,
  updateAffectedElements,
  updateExcludedSettings,
  updateKeepForegroundColor,
  updateLiveShareColor,
  updatePeacockColor,
  updatePeacockColorInUserSettings,
  updatePeacockRemoteColor,
} from '../../configuration';
import {
  getColorCustomizationsBackupDoneMemento,
  saveAppliedColorMemento,
  saveColorCustomizationsBackupDoneMemento,
} from '../../mementos';
import { getLightenedColorHex } from '../../color-library';
import { Commands, IPeacockSettings, peacockGreen, State, timeout } from '../../models';
import { LiveShareSettings } from '../../live-share';
import { addRemoteIntegration } from '../../remote';
import { waitUntil } from './lib/wait-until';
import { executeCommand } from './lib/constants';
import { setupTest, setupTestSuite, teardownTestSuite } from './lib/setup-teardown-test-suite';

const backupSection = 'peacock.colorCustomizationsBackup';
const colorSection = 'workbench.colorCustomizations';

suite('Migration Tests', () => {
  suite('Backup Existing Color Customizations', () => {
    let sandbox: sinon.SinonSandbox;

    setup(async () => {
      sandbox = sinon.createSandbox();
      await saveColorCustomizationsBackupDoneMemento(false);
    });

    teardown(() => {
      sandbox.restore();
    });

    test('should not run backup if already done', async () => {
      // Mark backup as already done
      await saveColorCustomizationsBackupDoneMemento();

      const updateStub = sandbox.stub();
      sandbox.stub(vscode.workspace, 'getConfiguration').returns({ update: updateStub } as any);

      await backupExistingColorCustomizationsIfNeeded();

      assert.strictEqual(
        updateStub.called,
        false,
        'update should not be called if backup was already done',
      );
    });

    test('should skip backup if not in a workspace', async () => {
      sandbox.stub(vscode.workspace, 'workspaceFolders').value(undefined);
      const updateStub = sandbox.stub();
      sandbox.stub(vscode.workspace, 'getConfiguration').returns({ update: updateStub } as any);

      await backupExistingColorCustomizationsIfNeeded();

      assert.strictEqual(
        updateStub.called,
        false,
        'update should not be called if not in a workspace',
      );
    });

    test('should handle empty color customizations', async () => {
      const getConfigStub = sandbox.stub(vscode.workspace, 'getConfiguration');
      const configMock = {
        get: (_section: string, defaultValue: unknown) => defaultValue,
        update: sandbox.stub(),
      };
      getConfigStub.returns(configMock as any);

      // Mock getColorCustomizationConfigFromWorkspace to return empty
      const configModule = await import('../../configuration/read-configuration');
      sandbox.stub(configModule, 'getColorCustomizationConfigFromWorkspace').returns({});

      await backupExistingColorCustomizationsIfNeeded();

      assert.strictEqual(
        configMock.update.called,
        false,
        'update should not be called if there are no existing color customizations',
      );
    });
  });

  suite('Backup against real VS Code settings (#827)', () => {
    const ownColors = { 'titleBar.activeBackground': '#123456', 'editor.background': '#101010' };
    const originalValues = {} as IPeacockSettings;
    let sandbox: sinon.SinonSandbox;
    let messageStub: sinon.SinonStub;

    const readWorkspace = (section: string) =>
      vscode.workspace.getConfiguration().inspect(section)?.workspaceValue;
    const writeWorkspace = (section: string, value: unknown) =>
      vscode.workspace
        .getConfiguration()
        .update(section, value, vscode.ConfigurationTarget.Workspace);

    suiteSetup(async () => {
      await setupTestSuite(originalValues);
    });
    suiteTeardown(async () => {
      await teardownTestSuite(originalValues);
    });

    setup(async () => {
      await setupTest();
      await writeWorkspace(colorSection, undefined);
      await writeWorkspace(backupSection, undefined);
      await saveColorCustomizationsBackupDoneMemento(false);
      sandbox = sinon.createSandbox();
      // Never answered, like a message the user leaves open.
      messageStub = sandbox
        .stub(vscode.window, 'showInformationMessage')
        .returns(new Promise(() => undefined));
    });

    teardown(async () => {
      sandbox.restore();
      await writeWorkspace(colorSection, undefined);
      await writeWorkspace(backupSection, undefined);
    });

    test('saves the colors once, without waiting for the message', async () => {
      await writeWorkspace(colorSection, ownColors);

      await backupExistingColorCustomizationsIfNeeded();
      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
      assert.strictEqual(getColorCustomizationsBackupDoneMemento(), true);

      await executeCommand(Commands.changeColorToPeacockGreen);
      await backupExistingColorCustomizationsIfNeeded();
      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
      assert.strictEqual(messageStub.callCount, 1);
    });

    test('tries again next time when the backup could not be saved', async () => {
      await writeWorkspace(colorSection, ownColors);
      const getConfiguration = vscode.workspace.getConfiguration;
      const configStub = sandbox.stub(vscode.workspace, 'getConfiguration').callsFake(((
        section?: string,
      ) => {
        const config = getConfiguration(section);
        return {
          get: config.get.bind(config),
          inspect: config.inspect.bind(config),
          update: () => Promise.reject(new Error('write failed')),
        };
      }) as any);

      await backupExistingColorCustomizationsIfNeeded();
      configStub.restore();
      assert.strictEqual(getColorCustomizationsBackupDoneMemento(), false);
      assert.strictEqual(messageStub.callCount, 0);

      await backupExistingColorCustomizationsIfNeeded();
      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
    });

    test('does not change any color while the backup cannot be saved', async () => {
      await writeWorkspace(colorSection, ownColors);
      const getConfiguration = vscode.workspace.getConfiguration;
      sandbox.stub(vscode.workspace, 'getConfiguration').callsFake(((section?: string) => {
        const config = getConfiguration(section);
        return {
          get: config.get.bind(config),
          inspect: config.inspect.bind(config),
          update: (key: string, value: unknown, target: vscode.ConfigurationTarget) =>
            key === backupSection
              ? Promise.reject(new Error('write failed'))
              : config.update(key, value, target),
        };
      }) as any);

      await assert.rejects(async () => applyColor(peacockGreen), /could not save a copy/);
      await assert.rejects(async () => applyColor(''), /could not save a copy/);
      assert.deepStrictEqual(readWorkspace(colorSection), ownColors);
    });

    test('saves colors added after startup, before a command replaces them', async () => {
      await backupExistingColorCustomizationsIfNeeded();
      await writeWorkspace(colorSection, ownColors);
      // Called directly: the installed extension keeps its own mark, which tests can't clear.
      await changeColorToPeacockGreenHandler();

      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
      assert.notDeepStrictEqual(readWorkspace(colorSection), ownColors);
    });

    test('saves colors before removing them when no Peacock color is set', async () => {
      await writeWorkspace(colorSection, ownColors);
      await applyColor('');

      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
      assert.deepStrictEqual(readWorkspace(colorSection), { 'editor.background': '#101010' });
    });

    test('does not back up a color preview', async () => {
      await applyColor(peacockGreen);
      await applyColor('#123456');

      assert.strictEqual(readWorkspace(backupSection), undefined);
      assert.strictEqual(messageStub.callCount, 0);
    });

    test('saves own colors even when one of them matches the color in user settings', async () => {
      try {
        await updatePeacockColorInUserSettings(peacockGreen);
        await updatePeacockColor(undefined);
        const mixedColors = {
          ...prepareColors(peacockGreen),
          'statusBar.background': '#123456',
        };
        await writeWorkspace(backupSection, undefined);
        await saveColorCustomizationsBackupDoneMemento(false);
        await writeWorkspace(colorSection, mixedColors);
        await backupExistingColorCustomizationsIfNeeded();

        assert.deepStrictEqual(readWorkspace(backupSection), mixedColors);
      } finally {
        await updatePeacockColorInUserSettings(undefined);
      }
    });

    test('waits until there is a color Peacock would replace', async () => {
      await writeWorkspace(colorSection, { 'editor.background': '#101010' });
      await backupExistingColorCustomizationsIfNeeded();
      assert.strictEqual(readWorkspace(backupSection), undefined);

      await writeWorkspace(colorSection, ownColors);
      await backupExistingColorCustomizationsIfNeeded();
      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
    });

    test('skips colors the user excluded from Peacock', async () => {
      await updateExcludedSettings(['titleBar.activeBackground']);
      await writeWorkspace(colorSection, ownColors);
      await backupExistingColorCustomizationsIfNeeded();
      await updateExcludedSettings([]);

      assert.strictEqual(readWorkspace(backupSection), undefined);
    });

    test('does not back up colors Peacock wrote for the workspace color', async () => {
      await executeCommand(Commands.changeColorToPeacockGreen);
      // As after an update: an older version colored it and left no mark in this workspace.
      await saveColorCustomizationsBackupDoneMemento(false);
      await backupExistingColorCustomizationsIfNeeded();

      assert.strictEqual(readWorkspace(backupSection), undefined);
      assert.strictEqual(messageStub.callCount, 0);
    });

    test('does not back up colors Peacock wrote for the color in user settings', async () => {
      try {
        await executeCommand(Commands.changeColorToPeacockGreen);
        await updatePeacockColorInUserSettings(peacockGreen);
        await updatePeacockColor(undefined);
        await saveColorCustomizationsBackupDoneMemento(false);
        await backupExistingColorCustomizationsIfNeeded();

        assert.strictEqual(readWorkspace(backupSection), undefined);
        assert.strictEqual(messageStub.callCount, 0);
      } finally {
        await updatePeacockColorInUserSettings(undefined);
      }
    });

    test('keeps an earlier backup', async () => {
      const earlierBackup = { 'titleBar.activeBackground': '#abcdef' };
      await writeWorkspace(backupSection, earlierBackup);
      await writeWorkspace(colorSection, ownColors);
      await backupExistingColorCustomizationsIfNeeded();

      assert.deepStrictEqual(readWorkspace(backupSection), earlierBackup);
    });

    test('saves own colors when peacock.color was added by hand', async () => {
      await updatePeacockColor(peacockGreen);
      await waitUntil(() => !!readWorkspace(colorSection));
      await writeWorkspace(colorSection, ownColors);
      await saveColorCustomizationsBackupDoneMemento(false);
      await backupExistingColorCustomizationsIfNeeded();

      assert.deepStrictEqual(readWorkspace(backupSection), ownColors);
    });

    test('saves own colors when peacock.color was added by hand and matches one of them', async () => {
      await updatePeacockColor('#ff0000');
      await waitUntil(() => !!readWorkspace(colorSection));
      const colors = { 'titleBar.activeBackground': '#ff0000', 'statusBar.background': '#123456' };
      await writeWorkspace(colorSection, colors);
      await saveColorCustomizationsBackupDoneMemento(false);
      await backupExistingColorCustomizationsIfNeeded();

      assert.deepStrictEqual(readWorkspace(backupSection), colors);
    });

    test('does not back up colors an older version wrote with other settings', async () => {
      await updatePeacockColor(peacockGreen);
      await waitUntil(() => !!readWorkspace(colorSection));
      await writeWorkspace(colorSection, {
        'activityBar.background': getLightenedColorHex(peacockGreen),
        'activityBar.foreground': '#000000',
      });
      await saveColorCustomizationsBackupDoneMemento(false);
      await backupExistingColorCustomizationsIfNeeded();

      assert.strictEqual(readWorkspace(backupSection), undefined);
      assert.strictEqual(getColorCustomizationsBackupDoneMemento(), true);
    });

    test("keeps the user's own Command Center background in a workspace already colored", async () => {
      const key = 'commandCenter.background';
      const own = () => getColorCustomizationConfigFromWorkspace()[key];
      await applyColor(peacockGreen);
      assert.strictEqual(own(), peacockGreen);

      await writeWorkspace(colorSection, { ...prepareColors(peacockGreen), [key]: '#222222' });
      await applyColor('#007fff');
      assert.strictEqual(own(), '#222222');

      await executeCommand(Commands.resetWorkspaceColors);
      assert.strictEqual(own(), '#222222');
    });

    test("keeps the user's own Command Center background when the title bar is excluded", async () => {
      const own = { 'titleBar.activeBackground': '#222222', 'commandCenter.background': '#222222' };
      try {
        await updateExcludedSettings(['titleBar.activeBackground']);
        await writeWorkspace(colorSection, own);
        await applyColor(peacockGreen);

        const colors = getColorCustomizationConfigFromWorkspace();
        assert.strictEqual(colors['statusBar.background'], peacockGreen);
        assert.strictEqual(colors['commandCenter.background'], '#222222');
      } finally {
        await updateExcludedSettings([]);
      }
    });

    suite('when no Peacock color is set', () => {
      setup(async () => {
        // As after an earlier reset: Peacock has colored this workspace before.
        await applyColor(peacockGreen);
        await executeCommand(Commands.resetWorkspaceColors);
      });

      test('opening the workspace keeps own colors', async () => {
        await writeWorkspace(colorSection, ownColors);
        await addRemoteIntegration(State.extensionContext);

        assert.deepStrictEqual(readWorkspace(colorSection), ownColors);
        assert.strictEqual(readWorkspace(backupSection), undefined);
      });

      test('changing a Peacock setting keeps own colors', async () => {
        await writeWorkspace(colorSection, ownColors);
        const affectedElements = getAffectedElements();
        try {
          await updateAffectedElements({ ...affectedElements, statusBar: false });
          await timeout(500);
          assert.deepStrictEqual(readWorkspace(colorSection), ownColors);
        } finally {
          await updateAffectedElements(affectedElements);
        }
      });

      test('opening the workspace keeps an own color that matches a Live Share color', async () => {
        try {
          await updateLiveShareColor(LiveShareSettings.VSLSShareColor, '#ff0000');
          const colors = { 'titleBar.activeBackground': '#ff0000' };
          await writeWorkspace(colorSection, colors);
          await addRemoteIntegration(State.extensionContext);

          assert.deepStrictEqual(readWorkspace(colorSection), colors);
        } finally {
          await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
        }
      });

      suite('and Peacock colors only the title bar', () => {
        const affectedElements = getAffectedElements();

        setup(async () => {
          await updateAffectedElements({
            ...Object.fromEntries(Object.keys(affectedElements).map(key => [key, false])),
            titleBar: true,
          } as any);
        });

        teardown(async () => {
          await updateExcludedSettings([]);
          await updateKeepForegroundColor(false);
          await updateAffectedElements(affectedElements);
        });

        test('opening the workspace keeps an own title bar color', async () => {
          await updateKeepForegroundColor(true);
          const colors = { 'titleBar.activeBackground': '#ff0000' };
          await writeWorkspace(colorSection, colors);
          await addRemoteIntegration(State.extensionContext);

          assert.deepStrictEqual(readWorkspace(colorSection), colors);
        });

        test('opening the workspace removes the text colors when the backgrounds are excluded', async () => {
          await updateExcludedSettings([
            'titleBar.activeBackground',
            'titleBar.inactiveBackground',
          ]);
          await applyColor(peacockGreen);
          assert.ok(readWorkspace(colorSection));
          await addRemoteIntegration(State.extensionContext);

          assert.strictEqual(readWorkspace(colorSection), undefined);
        });
      });

      test('opening the workspace removes the color Peacock last wrote', async () => {
        await applyColor(peacockGreen);
        await addRemoteIntegration(State.extensionContext);

        assert.strictEqual(readWorkspace(colorSection), undefined);
      });

      test('opening the workspace removes colors an older version wrote', async () => {
        await saveAppliedColorMemento('');
        const colors = prepareColors('#abcdef');
        delete colors['modernActivityBarItem.activeForeground'];
        await writeWorkspace(colorSection, colors);
        await addRemoteIntegration(State.extensionContext);

        assert.strictEqual(readWorkspace(colorSection), undefined);
      });

      test('opening the workspace removes colors an older version wrote with other text', async () => {
        await saveAppliedColorMemento('');
        const colors = prepareColors('#007fff');
        delete colors['commandCenter.background'];
        assert.strictEqual(colors['statusBarItem.remoteForeground'], '#15202b');
        colors['statusBarItem.remoteForeground'] = '#e7e7e7';
        await writeWorkspace(colorSection, colors);
        await addRemoteIntegration(State.extensionContext);

        assert.strictEqual(readWorkspace(colorSection), undefined);
      });

      test('opening the workspace removes a color written in a remote window', async () => {
        await writeWorkspace(colorSection, prepareColors('#abcdef'));
        await updatePeacockRemoteColor('#abcdef');
        await addRemoteIntegration(State.extensionContext);

        assert.strictEqual(readWorkspace(colorSection), undefined);
      });
    });
  });
});
