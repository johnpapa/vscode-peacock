import * as assert from 'assert';
import { getSideBarDarkenedColor } from '../../commands-helpers';
import { Commands, IPeacockSettings, peacockGreen } from '../../models';
import { executeCommand, stubQuickPick } from './lib/constants';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';
import {
  getColorCustomizationConfig,
  getColorCustomizationConfigFromWorkspace,
  updatePeacockColor,
  updatePeacockColorInUserSettings,
  updatePeacockRemoteColor,
  updateWorkspaceConfiguration,
} from '../../configuration';

const SIDEBAR_BACKGROUND_KEY = 'sideBar.background';

suite('Set SideBar Darkness Level Command', () => {
  const originalValues = {} as IPeacockSettings;

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => {
    await setupTest();
    await executeCommand(Commands.changeColorToPeacockGreen);
  });

  test('sets sidebar background to Dark', async () => {
    const stub = await stubQuickPick('Dark');
    await executeCommand(Commands.affectSideBarBackground);
    stub.restore();

    const config = getColorCustomizationConfig();
    assert.ok(config[SIDEBAR_BACKGROUND_KEY], 'sideBar.background should be set');
  });

  test('sets sidebar background to Dark, Darker, and Darkest with increasing darkness', async () => {
    let stub = await stubQuickPick('Dark');
    await executeCommand(Commands.affectSideBarBackground);
    stub.restore();
    const dark = getColorCustomizationConfig()[SIDEBAR_BACKGROUND_KEY];

    stub = await stubQuickPick('Darker');
    await executeCommand(Commands.affectSideBarBackground);
    stub.restore();
    const darker = getColorCustomizationConfig()[SIDEBAR_BACKGROUND_KEY];

    stub = await stubQuickPick('Darkest');
    await executeCommand(Commands.affectSideBarBackground);
    stub.restore();
    const darkest = getColorCustomizationConfig()[SIDEBAR_BACKGROUND_KEY];

    assert.ok(dark, 'Dark should set a color');
    assert.ok(darker, 'Darker should set a color');
    assert.ok(darkest, 'Darkest should set a color');
    assert.notStrictEqual(dark, darker, 'Dark and Darker should be different');
    assert.notStrictEqual(darker, darkest, 'Darker and Darkest should be different');
    assert.notStrictEqual(dark, darkest, 'Dark and Darkest should be different');
  });

  test('removes sidebar background color', async () => {
    let stub = await stubQuickPick('Dark');
    await executeCommand(Commands.affectSideBarBackground);
    stub.restore();

    stub = await stubQuickPick('Remove Side Bar Color');
    await executeCommand(Commands.affectSideBarBackground);
    stub.restore();

    const config = getColorCustomizationConfig();
    assert.ok(!config[SIDEBAR_BACKGROUND_KEY], 'sideBar.background should be removed');
  });

  suite('when resetting workspace colors', () => {
    const sideBarColor = () => getColorCustomizationConfigFromWorkspace()[SIDEBAR_BACKGROUND_KEY];
    const darken = async () => {
      const stub = await stubQuickPick('Darker');
      await executeCommand(Commands.affectSideBarBackground);
      stub.restore();
      assert.ok(sideBarColor());
    };

    test('removes the side bar color, also after the Peacock color changed', async () => {
      await darken();
      await executeCommand(Commands.changeColorToRandom);
      await executeCommand(Commands.resetWorkspaceColors);

      assert.strictEqual(sideBarColor(), undefined);
    });

    test("keeps the user's own side bar color", async () => {
      await updateWorkspaceConfiguration({
        ...getColorCustomizationConfigFromWorkspace(),
        [SIDEBAR_BACKGROUND_KEY]: '#101010',
      });
      await executeCommand(Commands.resetWorkspaceColors);

      assert.strictEqual(sideBarColor(), '#101010');
      await updateWorkspaceConfiguration(undefined);
    });

    test("keeps the user's own black side bar with a dark Peacock color", async () => {
      await executeCommand(Commands.enterColor, '#0b2545');
      await updateWorkspaceConfiguration({
        ...getColorCustomizationConfigFromWorkspace(),
        [SIDEBAR_BACKGROUND_KEY]: '#000000',
      });
      await executeCommand(Commands.resetWorkspaceColors);

      assert.strictEqual(sideBarColor(), '#000000');
      await updateWorkspaceConfiguration(undefined);
    });

    test('Remove All removes one that Peacock 4.5 wrote for the color in user settings', async () => {
      await updatePeacockColorInUserSettings(peacockGreen);
      await updatePeacockColor(undefined);
      await updateWorkspaceConfiguration({
        ...getColorCustomizationConfigFromWorkspace(),
        [SIDEBAR_BACKGROUND_KEY]: getSideBarDarkenedColor(peacockGreen, 2),
      });
      await executeCommand(Commands.removeAllColors);

      assert.strictEqual(sideBarColor(), undefined);
    });

    test('removes one that is a shade of the color for remote windows', async () => {
      await updatePeacockRemoteColor('#007fff');
      await updateWorkspaceConfiguration({
        ...getColorCustomizationConfigFromWorkspace(),
        [SIDEBAR_BACKGROUND_KEY]: getSideBarDarkenedColor('#007fff', 1),
      });
      await executeCommand(Commands.resetWorkspaceColors);

      assert.strictEqual(sideBarColor(), undefined);
    });

    test('the side bar color can be removed when there is no Peacock color', async () => {
      await executeCommand(Commands.resetWorkspaceColors);
      await updateWorkspaceConfiguration({ [SIDEBAR_BACKGROUND_KEY]: '#101010' });
      const stub = await stubQuickPick('Remove Side Bar Color');
      await executeCommand(Commands.affectSideBarBackground);
      stub.restore();

      assert.deepStrictEqual(stub.firstCall.args[0], ['Remove Side Bar Color']);
      assert.strictEqual(sideBarColor(), undefined);
    });
  });
});
