import * as assert from 'assert';
import { IPeacockSettings, ElementNames, peacockGreen, azureBlue, Commands } from '../../models';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';
import {
  getOriginalColorsForAllElements,
  updatePeacockColorInUserSettings,
  updatePeacockColor,
  getPeacockColor,
  getLiveShareColor,
  updateLiveShareColor,
} from '../../configuration';
import { changeColorToPeacockGreenHandler, resetWorkspaceColorsHandler } from '../../commands';
import { getStatusBarItem } from '../../statusbar';
import { LiveShareSettings } from '../../live-share';
import { executeCommand } from './lib/constants';

suite('Reset Tests', () => {
  const originalValues = {} as IPeacockSettings;

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => await setupTest());

  suite('when resetting workspace colors', () => {
    test('when global color exists, workspace still has colors applied', async () => {
      await updatePeacockColorInUserSettings(peacockGreen);
      await updatePeacockColor(azureBlue);

      await executeCommand(Commands.resetWorkspaceColors);

      const color = getPeacockColor();
      const appliedColors = getOriginalColorsForAllElements();

      assert.equal(color, peacockGreen, 'Color should be equal to what is in the User Settings');
      assert.equal(
        appliedColors[ElementNames.statusBar],
        peacockGreen,
        'Applied color should be equal to what is in the User Settings',
      );
    });

    test('when global color does not exist, no colors should be in the workspace color customizations', async () => {
      await updatePeacockColorInUserSettings(undefined);
      await updatePeacockColor(azureBlue);

      await executeCommand(Commands.resetWorkspaceColors);

      const color = getPeacockColor();
      const appliedColors = getOriginalColorsForAllElements();

      assert.ok(
        !color,
        'Color should be undefined since there are no peacock.color in any settings',
      );
      assert.ok(!appliedColors[ElementNames.statusBar], 'No colors should be applied');
    });
  });

  test('when removing all colors, no colors nor color customizations remain', async () => {
    await updatePeacockColorInUserSettings(peacockGreen);
    await updatePeacockColor(azureBlue);

    await executeCommand(Commands.removeAllColors);

    const color = getPeacockColor();
    const appliedColors = getOriginalColorsForAllElements();

    assert.ok(!color, 'Color should be undefined since there are no peacock.color in any settings');
    assert.ok(!appliedColors[ElementNames.statusBar], 'No colors should be applied');
  });

  test('reset clears workspace colors even when peacock.color is already undefined', async () => {
    // Simulate the case where colors were applied externally or peacock.color
    // was already cleared but workbench.colorCustomizations still has entries
    await updatePeacockColorInUserSettings(undefined);
    await updatePeacockColor(undefined);

    // Apply colors directly without setting peacock.color
    const { applyColor } = await import('../../apply-color');
    await applyColor(azureBlue);

    // Verify colors are applied
    const appliedBefore = getOriginalColorsForAllElements();
    assert.ok(appliedBefore[ElementNames.statusBar], 'Colors should be applied before reset');

    // Reset should still clear them even though peacock.color is already undefined
    await executeCommand(Commands.resetWorkspaceColors);

    const appliedAfter = getOriginalColorsForAllElements();
    assert.ok(!appliedAfter[ElementNames.statusBar], 'Colors should be cleared after reset');
  });

  test('reset clears the color in the status bar', async () => {
    // Tests can't read the running extension's own item, so call the handlers directly.
    await changeColorToPeacockGreenHandler();
    const item = getStatusBarItem();
    assert.ok(item.text.endsWith(peacockGreen));

    await resetWorkspaceColorsHandler();
    assert.strictEqual(item.text, '');
  });

  suite('Live Share colors in the user settings', () => {
    const getLiveShareColors = () => [
      getLiveShareColor(LiveShareSettings.VSLSShareColor),
      getLiveShareColor(LiveShareSettings.VSLSJoinColor),
    ];

    setup(async () => {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, peacockGreen);
      await updateLiveShareColor(LiveShareSettings.VSLSJoinColor, azureBlue);
    });

    teardown(async () => {
      await updateLiveShareColor(LiveShareSettings.VSLSShareColor, undefined);
      await updateLiveShareColor(LiveShareSettings.VSLSJoinColor, undefined);
    });

    test('stay when resetting workspace colors', async () => {
      await executeCommand(Commands.resetWorkspaceColors);
      assert.deepStrictEqual(getLiveShareColors(), [peacockGreen, azureBlue]);
    });

    test('are removed when removing all colors', async () => {
      await executeCommand(Commands.removeAllColors);
      assert.deepStrictEqual(getLiveShareColors(), ['', '']);
    });
  });
});
