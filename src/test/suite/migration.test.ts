import * as assert from 'assert';
import * as sinon from 'sinon';
import * as vscode from 'vscode';
import { backupExistingColorCustomizationsIfNeeded } from '../../configuration/migration';
import {
  getColorCustomizationsBackupDoneMemento,
  saveColorCustomizationsBackupDoneMemento,
} from '../../mementos';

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

    test('should save the backup to the workspace settings (#827)', async () => {
      const backupSection = 'peacock.colorCustomizationsBackup';
      const colorSection = 'workbench.colorCustomizations';
      const config = vscode.workspace.getConfiguration();
      const originalColors = config.inspect(colorSection)?.workspaceValue;
      const originalBackup = config.inspect(backupSection)?.workspaceValue;
      const userColors = { 'editor.background': '#123456' };
      sandbox.stub(vscode.window, 'showInformationMessage').resolves(undefined);

      try {
        await config.update(colorSection, userColors, vscode.ConfigurationTarget.Workspace);

        await backupExistingColorCustomizationsIfNeeded();

        assert.deepStrictEqual(
          vscode.workspace.getConfiguration().inspect(backupSection)?.workspaceValue,
          userColors,
        );
        assert.strictEqual(getColorCustomizationsBackupDoneMemento(), true);
      } finally {
        await config.update(colorSection, originalColors, vscode.ConfigurationTarget.Workspace);
        await config.update(backupSection, originalBackup, vscode.ConfigurationTarget.Workspace);
      }
    });

    test('should try again later when the backup could not be saved (#827)', async () => {
      const configModule = await import('../../configuration/read-configuration');
      sandbox
        .stub(configModule, 'getColorCustomizationConfigFromWorkspace')
        .returns({ 'editor.background': '#123456' });
      const updateStub = sandbox.stub().rejects(new Error('write failed'));
      sandbox.stub(vscode.workspace, 'getConfiguration').returns({ update: updateStub } as any);

      await backupExistingColorCustomizationsIfNeeded();

      assert.strictEqual(updateStub.calledOnce, true);
      assert.strictEqual(
        getColorCustomizationsBackupDoneMemento(),
        false,
        'the backup should not be marked as done when it was not saved',
      );
    });

    test('should handle empty color customizations', async () => {
      const getConfigStub = sandbox.stub(vscode.workspace, 'getConfiguration');
      const configMock = {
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
});
