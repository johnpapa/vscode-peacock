import * as vscode from 'vscode';
import * as assert from 'assert';
import {
  IPeacockSettings,
  ICommand,
  Commands,
  IConfiguration,
  StandardSettings,
  extensionShortName,
  AffectedSettings,
  getExtension,
} from '../../models';
import { LiveShareSettings } from '../../live-share';
import { setupTestSuite, teardownTestSuite, setupTest } from './lib/setup-teardown-test-suite';

suite('Basic Extension Tests', () => {
  const originalValues = {} as IPeacockSettings;
  let extension: vscode.Extension<any>;

  suiteSetup(async () => await setupTestSuite(originalValues));
  suiteTeardown(async () => await teardownTestSuite(originalValues));
  setup(async () => await setupTest());

  suiteSetup(() => {
    extension = getExtension() as vscode.Extension<any>;
  });

  test('Activation test', async () => {
    await extension.activate();
    assert.equal(extension.isActive, true);
  });

  test('Commands exist in package.json', () => {
    const commandCollection: ICommand[] = extension.packageJSON.contributes.commands;
    const indexedCommands: { [idx: string]: Commands } = Commands as any;
    for (const command in Commands) {
      const result = commandCollection.some(c => c.command === indexedCommands[command]);
      assert.ok(result);
    }
  });

  test('Settings exist in package.json', () => {
    const config: IConfiguration = extension.packageJSON.contributes.configuration;
    const properties = Object.keys(config.properties);
    const indexedSettings: { [idx: string]: StandardSettings } = StandardSettings as any;
    for (const setting in StandardSettings) {
      const result = properties.some(
        property => property === `${extensionShortName}.${indexedSettings[setting]}`,
      );
      assert.ok(result);
    }
  });

  test('AffectedSettings exist in package.json', () => {
    const config: IConfiguration = extension.packageJSON.contributes.configuration;
    const properties = Object.keys(config.properties);
    const indexedSettings: { [idx: string]: AffectedSettings } = AffectedSettings as any;
    for (const setting in AffectedSettings) {
      const result = properties.some(
        property => property === `${extensionShortName}.${indexedSettings[setting]}`,
      );
      assert.ok(result);
    }
  });

  test('Live Share settings exist in package.json', () => {
    const config: IConfiguration = extension.packageJSON.contributes.configuration;
    Object.values(LiveShareSettings).forEach(setting => {
      assert.ok(config.properties[`${extensionShortName}.${setting}`], setting);
    });
  });

  test('every command in package.json is registered, and every registered one is in package.json', async () => {
    const inPackageJson: string[] = extension.packageJSON.contributes.commands.map(
      (c: ICommand) => c.command,
    );
    const registered = (await vscode.commands.getCommands(true)).filter(c =>
      c.startsWith(`${extensionShortName}.`),
    );
    assert.deepStrictEqual(registered.sort(), inPackageJson.sort());
  });
});
