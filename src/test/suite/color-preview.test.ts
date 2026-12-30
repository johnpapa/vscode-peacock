import * as assert from 'assert';
import * as sinon from 'sinon';
import * as vscode from 'vscode';
import * as vsls from 'vsls';

import { applyColor, applyColorFromSettings, updateColorSetting } from '../../apply-color';
import { cancelColorPreview, previewColor } from '../../color-preview';
import {
  changeColorToFavoriteHandler,
  enterColorHandler,
  resetWorkspaceColorsHandler,
} from '../../commands';
import {
  getColorCustomizationConfigFromWorkspace,
  getLiveShareColor,
  updateLiveShareColor,
  updateWorkspaceConfiguration,
} from '../../configuration';
import {
  changeColorOfLiveShareHostHandler,
  LiveShareSettings,
  onLiveShareSessionChange,
} from '../../live-share';
import {
  azureBlue,
  ColorSettings,
  customColorPickerLabel,
  IPeacockSettings,
  peacockGreen,
} from '../../models';
import { createFakeWebviewPanel } from './lib/fake-webview-panel';
import { setupTest, setupTestSuite, teardownTestSuite } from './lib/setup-teardown-test-suite';
import { waitUntil } from './lib/wait-until';

suite('Color preview', () => {
  const originalValues = {} as IPeacockSettings;
  const ownColors = { 'editor.background': '#101010', 'statusBar.background': '#123456' };
  const sessionColor = '#68217a';
  const colors = () => getColorCustomizationConfigFromWorkspace();
  const titleBar = () => colors()[ColorSettings.titleBar_activeBackground];

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));

  setup(async () => {
    await setupTest();
    await updateWorkspaceConfiguration(undefined);
  });

  teardown(async () => {
    sinon.restore();
    await updateWorkspaceConfiguration(undefined);
  });

  test('canceling goes back to what was there before the first preview', async () => {
    await updateWorkspaceConfiguration(ownColors);
    await previewColor(azureBlue);
    await previewColor(peacockGreen);
    assert.strictEqual(titleBar(), peacockGreen);

    await cancelColorPreview();
    assert.deepStrictEqual(colors(), ownColors);
  });

  test('canceling does not undo a reset made during the preview', async () => {
    await applyColor(peacockGreen);
    await updateColorSetting(peacockGreen);
    await previewColor(azureBlue);

    await resetWorkspaceColorsHandler();
    await cancelColorPreview();

    assert.strictEqual(titleBar(), undefined);
  });

  test('canceling does not bring back the color of a session that has ended', async () => {
    try {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, sessionColor);
      await applyColor(peacockGreen);
      await updateColorSetting(peacockGreen);
      await onLiveShareSessionChange({ id: 'session', role: vsls.Role.Host });
      assert.strictEqual(titleBar(), sessionColor);

      await previewColor(azureBlue);
      await onLiveShareSessionChange({ id: null, role: vsls.Role.None });
      await cancelColorPreview();

      assert.strictEqual(titleBar(), peacockGreen);
    } finally {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
    }
  });

  test('Custom color… for Live Share outside a session leaves the workspace as it was', async () => {
    try {
      await updateWorkspaceConfiguration(ownColors);
      sinon.stub(vsls, 'getApi').resolves(null);
      sinon.stub(vscode.window, 'showQuickPick').resolves(customColorPickerLabel as any);
      const { panel, postToExtension } = createFakeWebviewPanel();
      const createPanel = sinon.stub(vscode.window, 'createWebviewPanel').returns(panel);

      const command = changeColorOfLiveShareHostHandler();
      await waitUntil(() => createPanel.called);
      await postToExtension({ type: 'apply', color: azureBlue });
      await command;

      assert.strictEqual(getLiveShareColor(LiveShareSettings.VSLSShareColor), azureBlue);
      assert.deepStrictEqual(colors(), ownColors);
    } finally {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
    }
  });

  test('a session without a Live Share color leaves edits made during it alone', async () => {
    await updateWorkspaceConfiguration(ownColors);
    await onLiveShareSessionChange({ id: 'session', role: vsls.Role.Host });
    const edited = { ...ownColors, 'statusBar.background': '#333333' };
    await updateWorkspaceConfiguration(edited);
    await onLiveShareSessionChange({ id: null, role: vsls.Role.None });

    assert.deepStrictEqual(colors(), edited);
  });

  test("a settings change during a preview keeps the user's own colors", async () => {
    await updateWorkspaceConfiguration(ownColors);
    await previewColor(azureBlue);
    await applyColorFromSettings('');

    assert.deepStrictEqual(colors(), ownColors);
  });

  test("opening a picker over the one from the favorites keeps the user's own colors", async () => {
    await updateWorkspaceConfiguration(ownColors);
    sinon.stub(vscode.window, 'showQuickPick').callsFake((async (
      _items: unknown,
      options: vscode.QuickPickOptions,
    ) => {
      await options.onDidSelectItem!(`Azure Blue -> ${azureBlue}`);
      return customColorPickerLabel;
    }) as any);
    const first = createFakeWebviewPanel();
    const second = createFakeWebviewPanel();
    const createPanel = sinon.stub(vscode.window, 'createWebviewPanel');
    createPanel.onFirstCall().returns(first.panel);
    createPanel.onSecondCall().returns(second.panel);

    const favorites = changeColorToFavoriteHandler();
    await waitUntil(() => createPanel.callCount === 1);
    const custom = enterColorHandler();
    await waitUntil(() => createPanel.callCount === 2);
    await favorites;

    await second.postToExtension({ type: 'preview', color: peacockGreen });
    await waitUntil(() => titleBar() === peacockGreen);
    await second.postToExtension({ type: 'cancel' });
    await custom;

    assert.deepStrictEqual(colors(), ownColors);
  });
});
