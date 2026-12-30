import * as vscode from 'vscode';
import * as assert from 'assert';
import * as sinon from 'sinon';
import { Commands, IPeacockSettings, peacockGreen, StandardSettings } from '../../models';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';
import { executeCommand, lightenActivityBarElementAdjustments } from './lib/constants';
import {
  getFavoriteColors,
  updateElementAdjustments,
  updateGlobalConfiguration,
  updateFavoriteColors,
  getEnvironmentAwareColor,
} from '../../configuration';

const faveName = 'TEST FAVE NAME';

suite('Save favorite color', () => {
  const originalValues = {} as IPeacockSettings;
  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => await setupTest());

  suiteSetup(async () => {
    await updateElementAdjustments(lightenActivityBarElementAdjustments);
  });

  setup(async () => {
    await executeCommand(Commands.changeColorToPeacockGreen);
  });

  test('with valid name successfully', async () => {
    // Stub the async input box to return a response
    const stub = await sinon.stub(vscode.window, 'showInputBox').returns(Promise.resolve(faveName));

    await executeCommand(Commands.saveColorToFavorites);
    const { values: favoriteColors } = getFavoriteColors();
    stub.restore();

    assert.ok(favoriteColors.some(f => f.name === faveName && f.value === peacockGreen));
  });

  test('with no name should not add the favorite', async () => {
    const emptyName = '';
    // Stub the async input box to return a response
    const stub = await sinon
      .stub(vscode.window, 'showInputBox')
      .returns(Promise.resolve(emptyName));

    const { values: favoriteColorsBefore } = getFavoriteColors();
    await executeCommand(Commands.saveColorToFavorites);
    const { values: favoriteColorsAfter } = getFavoriteColors();
    stub.restore();

    assert.equal(favoriteColorsBefore.length, favoriteColorsAfter.length);
    assert.ok(!favoriteColorsAfter.some(f => f.name === emptyName));
  });

  test('current color does not change', async () => {
    // activity bar is lighter than the titlebar and statusbar
    // BUT the color should not change, as we should grab the color
    // before any adjustments are made

    const currentColor = getEnvironmentAwareColor();

    // Stub the async input box to return a response
    const stub = await sinon.stub(vscode.window, 'showInputBox').returns(Promise.resolve(faveName));

    await executeCommand(Commands.saveColorToFavorites);
    stub.restore();

    const newCurrentColor = getEnvironmentAwareColor();

    assert.equal(currentColor, newCurrentColor);
  });

  test('does not ask for a name when no color is set', async () => {
    await executeCommand(Commands.resetWorkspaceColors);
    const inputStub = sinon.stub(vscode.window, 'showInputBox').resolves(faveName);
    try {
      await executeCommand(Commands.saveColorToFavorites);
      assert.ok(inputStub.notCalled);
    } finally {
      inputStub.restore();
    }
  });

  test('leaves a favorites setting that is not a list alone and says why (#808)', async () => {
    const { values: favoriteColorsBefore } = getFavoriteColors();
    const inputStub = sinon.stub(vscode.window, 'showInputBox').resolves(faveName);
    const messageStub = sinon.stub(vscode.window, 'showInformationMessage');

    try {
      await updateGlobalConfiguration(StandardSettings.FavoriteColors, 'invalid');
      await executeCommand(Commands.saveColorToFavorites);
      await executeCommand(Commands.addRecommendedFavorites);

      const setting = vscode.workspace.getConfiguration('peacock').get('favoriteColors');
      assert.equal(setting, 'invalid');
      assert.ok(inputStub.notCalled);
      assert.equal(messageStub.callCount, 2);
    } finally {
      inputStub.restore();
      messageStub.restore();
      await updateFavoriteColors(favoriteColorsBefore);
    }
  });

  test('does not overwrite a favorites setting that breaks while naming the color (#808)', async () => {
    const { values: favoriteColorsBefore } = getFavoriteColors();
    const inputStub = sinon.stub(vscode.window, 'showInputBox').callsFake(async () => {
      await updateGlobalConfiguration(StandardSettings.FavoriteColors, 'invalid');
      return faveName;
    });
    const messageStub = sinon.stub(vscode.window, 'showInformationMessage');

    try {
      await executeCommand(Commands.saveColorToFavorites);

      const setting = vscode.workspace.getConfiguration('peacock').get('favoriteColors');
      assert.equal(setting, 'invalid');
      assert.equal(messageStub.callCount, 1);
    } finally {
      inputStub.restore();
      messageStub.restore();
      await updateFavoriteColors(favoriteColorsBefore);
    }
  });
});
