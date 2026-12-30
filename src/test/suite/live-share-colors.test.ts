import * as assert from 'assert';
import * as sinon from 'sinon';
import * as vscode from 'vscode';
import * as vsls from 'vsls';

import { applyColor, updateColorSetting } from '../../apply-color';
import {
  getColorCustomizationConfigFromWorkspace,
  getPeacockColor,
  updateLiveShareColor,
  updatePeacockColor,
  updateWorkspaceConfiguration,
} from '../../configuration';
import {
  addLiveShareIntegration,
  changeColorOfLiveShareHostHandler,
  LiveShareCommands,
  LiveShareSettings,
  onLiveShareSessionChange,
} from '../../live-share';
import {
  azureBlue,
  ColorSettings,
  IPeacockSettings,
  peacockGreen,
  State,
  timeout,
} from '../../models';
import { getColorForSettingsChange } from '../../extension';
import { runColorChange } from '../../color-change-queue';
import { executeCommand } from './lib/constants';
import { waitUntil } from './lib/wait-until';
import { setupTest, setupTestSuite, teardownTestSuite } from './lib/setup-teardown-test-suite';

// These run without the Live Share extension: the session events are simulated.
suite('Live Share keeps workspace colors', () => {
  const originalValues = {} as IPeacockSettings;
  const sessionColor = '#68217a';
  const ownColors = { 'editor.background': '#101010', 'statusBar.background': '#123456' };
  const titleBar = ColorSettings.titleBar_activeBackground;
  let sandbox: sinon.SinonSandbox;

  const start = (role = vsls.Role.Host) => onLiveShareSessionChange({ id: 'session', role });
  const end = () => onLiveShareSessionChange({ id: null, role: vsls.Role.None });
  const colors = () => getColorCustomizationConfigFromWorkspace();

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));

  setup(async () => {
    await setupTest();
    sandbox = sinon.createSandbox();
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
    await updateLiveShareColor(LiveShareSettings.VSLSJoinColor, undefined);
    await updateWorkspaceConfiguration(undefined);
  });

  teardown(async () => {
    await end();
    sandbox.restore();
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
    await updateLiveShareColor(LiveShareSettings.VSLSJoinColor, undefined);
    await updateWorkspaceConfiguration(undefined);
  });

  // Answers the favorites prompt after highlighting a favorite, which previews its color.
  function answerPrompt(answer: string | undefined) {
    let previewed: string | undefined;
    sandbox.stub(vscode.window, 'showQuickPick').callsFake((async (
      _items: unknown,
      options: vscode.QuickPickOptions,
    ) => {
      await options.onDidSelectItem!(`Azure Blue -> ${azureBlue}`);
      previewed = colors()[titleBar];
      return answer;
    }) as any);
    return () => assert.strictEqual(previewed, azureBlue, 'the prompt should preview the color');
  }

  [
    LiveShareCommands.changeColorOfLiveShareHost,
    LiveShareCommands.changeColorOfLiveShareGuest,
  ].forEach(command => {
    [undefined, `Azure Blue -> ${azureBlue}`].forEach(answer => {
      test(`${command} keeps the user's colors when ${
        answer ? 'a color is chosen' : 'canceled'
      } outside a session`, async () => {
        await updateWorkspaceConfiguration(ownColors);
        const assertPreviewed = answerPrompt(answer);

        await executeCommand(command);

        assertPreviewed();
        assert.deepStrictEqual(colors(), ownColors);
      });
    });
  });

  test('the command goes back to the Peacock color outside a session', async () => {
    await applyColor(peacockGreen);
    await updateColorSetting(peacockGreen);
    const assertPreviewed = answerPrompt(undefined);

    await executeCommand(LiveShareCommands.changeColorOfLiveShareHost);

    assertPreviewed();
    assert.strictEqual(colors()[titleBar], peacockGreen);
  });

  test('the command still works after a session has ended', async () => {
    await start();
    await end();
    await updateWorkspaceConfiguration(ownColors);
    answerPrompt(undefined);

    await changeColorOfLiveShareHostHandler();

    assert.deepStrictEqual(colors(), ownColors);
  });

  test('a session applies the color for the role', async () => {
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await updateLiveShareColor(LiveShareSettings.VSLSJoinColor, azureBlue);

    await start(vsls.Role.Host);
    assert.strictEqual(colors()[titleBar], sessionColor);
    await end();

    await start(vsls.Role.Guest);
    assert.strictEqual(colors()[titleBar], azureBlue);
  });

  test("ending a session brings back the user's colors when there is no Peacock color", async () => {
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await updateWorkspaceConfiguration(ownColors);

    await start();
    assert.strictEqual(colors()[titleBar], sessionColor);
    await end();

    assert.deepStrictEqual(colors(), ownColors);
  });

  test("ending a session brings back the user's colors when peacock.color isn't a color", async () => {
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await updatePeacockColor('not a color');
    await updateWorkspaceConfiguration(ownColors);

    await start();
    assert.strictEqual(colors()[titleBar], sessionColor);
    await end();

    assert.deepStrictEqual(colors(), ownColors);
  });

  test('ending a session keeps color changes made during it', async () => {
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await applyColor(azureBlue);
    await updateColorSetting(azureBlue);

    await start();
    await applyColor(peacockGreen);
    await updateColorSetting(peacockGreen);
    await updateWorkspaceConfiguration({ ...colors(), 'editor.background': '#101010' });
    await end();

    assert.strictEqual(getPeacockColor(), peacockGreen);
    assert.strictEqual(colors()[titleBar], peacockGreen);
    assert.strictEqual(colors()['editor.background'], '#101010');
  });

  test('ending a session does not bring back a Peacock color removed during it', async () => {
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await applyColor(peacockGreen);
    await updateColorSetting(peacockGreen);

    await start();
    await setupTest(); // Reset Workspace Colors
    await end();

    assert.deepStrictEqual(colors(), {});
  });

  test('a repeated session event does not replace the colors to go back to', async () => {
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await updateWorkspaceConfiguration(ownColors);

    await start();
    await start();
    await end();

    assert.deepStrictEqual(colors(), ownColors);
  });

  test('ending a session that was never seen starting changes nothing', async () => {
    await updateWorkspaceConfiguration(ownColors);
    await end();
    assert.deepStrictEqual(colors(), ownColors);
  });

  test('only a new Peacock color replaces the session color when settings change', async () => {
    const change = (setting: string) =>
      getColorForSettingsChange({ affectsConfiguration: s => s === `peacock.${setting}` });
    await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
    await applyColor(peacockGreen);
    await updateColorSetting(peacockGreen);

    await start();
    assert.strictEqual(change('affectStatusBar'), sessionColor);
    assert.strictEqual(change('color'), peacockGreen);

    await end();
    assert.strictEqual(change('affectStatusBar'), peacockGreen);
  });

  test('other color changes still work while Live Share does not answer', async () => {
    let answer!: () => void;
    const getApi = sandbox
      .stub(vsls, 'getApi')
      .returns(new Promise(resolve => (answer = () => resolve(null))));
    answerPrompt(undefined);
    const command = changeColorOfLiveShareHostHandler();
    await waitUntil(() => getApi.called);

    const change = runColorChange(() => applyColor(peacockGreen));
    const result = await Promise.race([change.then(() => 'changed'), timeout(2000)]);

    answer();
    await command;
    assert.strictEqual(result, 'changed');
  });

  suite('with the Live Share extension', () => {
    const session = { id: 'session', role: vsls.Role.Host };

    setup(() => {
      sandbox
        .stub(vsls, 'getApi')
        .resolves({ session, onDidChangeSession: () => undefined } as any);
    });

    test('a window that opens during a session gets the session color, then its own', async () => {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
      await updateWorkspaceConfiguration(ownColors);
      sandbox.stub(vscode.commands, 'registerCommand');

      await addLiveShareIntegration(State.extensionContext);
      assert.strictEqual(colors()[titleBar], sessionColor);
      await end();

      assert.deepStrictEqual(colors(), ownColors);
    });

    test('canceling the command goes back to the session color', async () => {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
      await start();
      const assertPreviewed = answerPrompt(undefined);

      await changeColorOfLiveShareHostHandler();

      assertPreviewed();
      assert.strictEqual(colors()[titleBar], sessionColor);
    });

    test('canceling the command without a session color goes back to own colors', async () => {
      await updateWorkspaceConfiguration(ownColors);
      await start();
      const assertPreviewed = answerPrompt(undefined);

      await changeColorOfLiveShareHostHandler();

      assertPreviewed();
      assert.deepStrictEqual(colors(), ownColors);
    });
  });
});
