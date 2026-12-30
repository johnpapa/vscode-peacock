import * as vscode from 'vscode';
import * as assert from 'assert';
import * as sinon from 'sinon';
import { ColorSettings, Commands, IPeacockSettings } from '../../models';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';
import { executeCommand } from './lib/constants';
import { createFakeWebviewPanel } from './lib/fake-webview-panel';
import { getColorCustomizationConfig } from '../../configuration';

// "Enter a Color" and the standalone visual picker were merged into a single
// peacock.enterColor command (#708 follow-up: "merge... remove enter a
// color and instead call it choose a custom color"). Calling it with no
// argument now always opens the visual picker webview, whose hex/color
// field accepts every format (hex, named colors, rgb/rgba/hsl/hsla/hsv/hsva)
// that the retired InputBox used to -- these tests exercise that field via
// the same 'apply' message the webview's own script posts.
suite('Enter color (choose a custom color)', () => {
  const originalValues = {} as IPeacockSettings;

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => await setupTest());

  suite('Invalid values do nothing', () => {
    test('canceling the picker leaves no color applied', createColorInputCancelTest());

    test(
      'closing the picker without applying anything leaves no color applied',
      createColorInputCloseTest(),
    );
  });

  // Every other format is covered by src/test/unit/color-input-formats.test.ts.
  test('can set color using RGBA hex without a hash', createColorInputTest('369C', '#336699cc'));

  test('can set color using a named color', createColorInputTest('DarkBlue', '#00008b'));

  suite('With Parameters', () => {
    test(
      'can set valid color using command parameters programmatically',
      createColorInputTestWithParam('#c0c0c0', '#c0c0c0'),
    );

    test(
      'cannot set invalid color using command parameters programmatically',
      createColorInputTestWithParamThatThrowsError('invalid'),
    );
  });
});

function createColorInputTest(fakeResponse: string, expectedValue: string | undefined) {
  return async () => {
    // Stub the webview panel and simulate its script posting the same
    // 'apply' message it would for whatever the user typed into the
    // hex/color field.
    const { panel, postToExtension } = createFakeWebviewPanel();
    const stub = sinon.stub(vscode.window, 'createWebviewPanel').returns(panel);

    const enterColorPromise = executeCommand(Commands.enterColor);
    await postToExtension({ type: 'apply', color: fakeResponse });
    await enterColorPromise;

    const config = getColorCustomizationConfig();
    const value = config[ColorSettings.titleBar_activeBackground];
    stub.restore();

    assert.equal(expectedValue, value);
  };
}

function createColorInputCancelTest() {
  return async () => {
    // Stub the webview panel and simulate its script posting a 'cancel'
    // message (mirrors the picker's own Cancel button/Esc handling).
    const { panel, postToExtension } = createFakeWebviewPanel();
    const stub = sinon.stub(vscode.window, 'createWebviewPanel').returns(panel);

    const enterColorPromise = executeCommand(Commands.enterColor);
    await postToExtension({ type: 'cancel' });
    await enterColorPromise;

    const config = getColorCustomizationConfig();
    const value = config[ColorSettings.titleBar_activeBackground];
    stub.restore();

    assert.ok(!value, `${value} should not be applied`);
  };
}

function createColorInputCloseTest() {
  return async () => {
    // Stub the webview panel and simulate the user closing/dismissing the
    // panel entirely (e.g. clicking the editor tab's close button) without
    // ever applying or explicitly canceling.
    const { panel, ready, simulateUserClosingPanel } = createFakeWebviewPanel();
    const stub = sinon.stub(vscode.window, 'createWebviewPanel').returns(panel);

    const enterColorPromise = executeCommand(Commands.enterColor);
    await ready;
    simulateUserClosingPanel();
    await enterColorPromise;

    const config = getColorCustomizationConfig();
    const value = config[ColorSettings.titleBar_activeBackground];
    stub.restore();

    assert.ok(!value, `${value} should not be applied`);
  };
}

function createColorInputTestWithParam(fakeResponse: string, expectedValue: string | undefined) {
  return async () => {
    await executeCommand(Commands.enterColor, fakeResponse);

    const config = getColorCustomizationConfig();
    const value = config[ColorSettings.titleBar_activeBackground];

    assert.equal(expectedValue, value);
  };
}

function createColorInputTestWithParamThatThrowsError(fakeResponse: string) {
  return async () => {
    await assert.rejects(
      async () => await executeCommand(Commands.enterColor, fakeResponse),
      Error,
    );
    const config = getColorCustomizationConfig();
    const value = config[ColorSettings.titleBar_activeBackground];
    // The value should be undefined when invalid color is set
    assert.ok(!value);
  };
}
