import * as vscode from 'vscode';
import * as assert from 'assert';
import * as sinon from 'sinon';
import {
  Commands,
  ColorSettings,
  IPeacockSettings,
  azureBlue,
  peacockGreen,
  StandardSettings,
} from '../../models';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';
import { executeCommand } from './lib/constants';
import { applyColor } from '../../apply-color';
import { changeColorToRandomHandler } from '../../commands';
import { isValidColorInput } from '../../color-library';
import {
  getColorCustomizationConfig,
  updatePeacockColor,
  updatePeacockRemoteColor,
  updateWorkspaceConfiguration,
  getColorCustomizationConfigFromWorkspace,
  getFavoriteColors,
  updateSurpriseMeFromFavoritesOnly,
  getEnvironmentAwareColor,
  getPeacockWorkspace,
} from '../../configuration';

suite('can set color to built-in color', () => {
  const originalValues = {} as IPeacockSettings;

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => await setupTest());

  test('can set color to Peacock Green', testChangingColorToPeacockGreen());

  test('can set to color and it is stored in workspace config', async () => {
    await executeCommand(Commands.changeColorToRandom);
    const config = getPeacockWorkspace();
    const color = config[StandardSettings.Color];
    assert.ok(color);
    assert.ok(isValidColorInput(color));
  });

  suite('can set color to Random color', () => {
    test('color is valid', async () => {
      await executeCommand(Commands.changeColorToRandom);
      const config = getColorCustomizationConfig();
      assert.ok(isValidColorInput(config[ColorSettings.titleBar_activeBackground]));
    });

    test('comes from the favorites when surpriseMeFromFavoritesOnly is true', async () => {
      await updateSurpriseMeFromFavoritesOnly(true);
      const randomStub = sinon.stub(Math, 'random');
      try {
        const { values: favorites } = getFavoriteColors();
        for (let index = 0; index < favorites.length; index++) {
          randomStub.returns(index / favorites.length);
          await changeColorToRandomHandler();
          assert.equal(getEnvironmentAwareColor(), favorites[index].value);
        }
      } finally {
        randomStub.restore();
        await updateSurpriseMeFromFavoritesOnly(false);
      }
    });
  });

  suite('when resetting colors', () => {
    const extraSettingName = 'activityBar.border';
    const extraSettingValue = '#ff0';
    const extraSetting = { 'activityBar.border': extraSettingValue };

    test('leaves pre-existing colorCustomizations', async () => {
      await removeExtraSetting(extraSettingName);
      // Add one non Peacock setting
      await updateWorkspaceConfiguration(extraSetting);

      await executeCommand(Commands.resetWorkspaceColors);
      const config = getColorCustomizationConfig();
      assert.equal(config[extraSettingName], extraSettingValue);
      assert.ok(!config[ColorSettings.titleBar_activeBackground]);
      assert.ok(!config[ColorSettings.statusBar_background]);
      assert.ok(!config[ColorSettings.activityBar_background]);
      assert.ok(!config[ColorSettings.activityBar_activeBackground]);

      await removeExtraSetting(extraSettingName);
    });

    test('removes the Peacock colors and the color customizations', async () => {
      await applyColor(peacockGreen);
      await updatePeacockColor(peacockGreen);
      await updatePeacockRemoteColor(azureBlue);

      await executeCommand(Commands.resetWorkspaceColors);

      const config = getPeacockWorkspace();
      assert.equal(config[StandardSettings.Color], '');
      assert.equal(config[StandardSettings.RemoteColor], '');
      assert.deepStrictEqual(getColorCustomizationConfigFromWorkspace(), {});
    });
  });
});

function testChangingColorToPeacockGreen():
  | ((this: Mocha.Context, done: Mocha.Done) => any)
  | undefined {
  return testBuiltInColor(Commands.changeColorToPeacockGreen, peacockGreen);
}

function testBuiltInColor(
  cmd: Commands,
  builtInColor: string,
): ((this: Mocha.Context, done: Mocha.Done) => any) | undefined {
  return async () => {
    await vscode.commands.executeCommand(cmd);
    const config = getColorCustomizationConfig();
    assert.equal(builtInColor, config[ColorSettings.titleBar_activeBackground]);
  };
}

async function removeExtraSetting(extraSettingName: string) {
  const newColorCustomizations: any = {
    ...getColorCustomizationConfigFromWorkspace(),
  };
  delete newColorCustomizations[extraSettingName];
  await updateWorkspaceConfiguration(newColorCustomizations);
}
