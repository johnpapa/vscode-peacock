import * as vscode from 'vscode';
import * as sinon from 'sinon';
import * as assert from 'assert';
import { IPeacockSettings, Commands, peacockGreen } from '../../models';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';
import { executeCommand } from './lib/constants';

suite('Current Color Tests', () => {
  const originalValues = {} as IPeacockSettings;

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => await setupTest());

  suite('when running the "show color" command', () => {
    let messageStub: sinon.SinonStub;

    setup(async () => {
      messageStub = sinon.stub(vscode.window, 'showInformationMessage');
      await vscode.env.clipboard.writeText('before');
    });
    teardown(() => messageStub.restore());

    test('shows the current color and copies it to the clipboard', async () => {
      await executeCommand(Commands.changeColorToPeacockGreen);
      await executeCommand(Commands.showAndCopyCurrentColor);

      assert.ok(messageStub.calledOnce);
      assert.ok(messageStub.firstCall.args[0].includes(peacockGreen));
      assert.equal(await vscode.env.clipboard.readText(), peacockGreen);
    });

    test('does nothing when no color is set', async () => {
      await executeCommand(Commands.showAndCopyCurrentColor);

      assert.ok(messageStub.notCalled);
      assert.equal(await vscode.env.clipboard.readText(), 'before');
    });
  });
});
