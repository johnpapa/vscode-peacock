import { peacockMementos, extensionShortName, State } from './models';
import { Logger } from './logging';

type SurpriseStartupSelections = Record<string, string>;

export interface IMementoLog {
  name: string;
  type: 'workspaceState' | 'globalState';
  value: any;
}

const fallbackGlobalMementos = new Map<string, any>();
const fallbackWorkspaceMementos = new Map<string, any>();

function getGlobalState() {
  return State.extensionContext?.globalState;
}

async function saveGlobalMemento(mementoName: string, value: any) {
  if (mementoName) {
    Logger.info(
      `${extensionShortName}: Saving the globalState ${mementoName} memento with value ${value}`,
    );
    const globalState = getGlobalState();
    if (globalState) {
      await globalState.update(mementoName, value);
      return;
    }
    fallbackGlobalMementos.set(mementoName, value);
  }
}

export async function saveFavoritesVersionGlobalMemento(version: string) {
  await saveGlobalMemento(peacockMementos.favoritesVersion, version);
}

export async function saveSurpriseMeFavoritesOrderGlobalMemento(index: number, key: string) {
  await saveGlobalMemento(peacockMementos.surpriseMeFavoritesOrderIndex, index);
  await saveGlobalMemento(peacockMementos.surpriseMeFavoritesOrderKey, key);
}

export async function saveSurpriseMeStartupSelectionGlobalMemento(
  workspaceKey: string,
  color: string,
) {
  if (!workspaceKey || !color) {
    return;
  }

  const selections = getSurpriseMeStartupSelectionsGlobalMemento();
  await saveGlobalMemento(peacockMementos.surpriseMeStartupSelections, {
    ...selections,
    [workspaceKey]: color.toLowerCase(),
  });
}

export function getFavoritesVersionGlobalMemento() {
  const globalState = getGlobalState();
  if (globalState) {
    return globalState.get<string>(peacockMementos.favoritesVersion, '');
  }
  return fallbackGlobalMementos.get(peacockMementos.favoritesVersion) ?? '';
}

export function getSurpriseMeFavoritesOrderIndexGlobalMemento() {
  const globalState = getGlobalState();
  if (globalState) {
    return globalState.get<number>(peacockMementos.surpriseMeFavoritesOrderIndex, -1);
  }
  return fallbackGlobalMementos.get(peacockMementos.surpriseMeFavoritesOrderIndex) ?? -1;
}

export function getSurpriseMeFavoritesOrderKeyGlobalMemento() {
  const globalState = getGlobalState();
  if (globalState) {
    return globalState.get<string>(peacockMementos.surpriseMeFavoritesOrderKey, '');
  }
  return fallbackGlobalMementos.get(peacockMementos.surpriseMeFavoritesOrderKey) ?? '';
}

export function getSurpriseMeStartupSelectionsGlobalMemento(): SurpriseStartupSelections {
  const globalState = getGlobalState();
  if (globalState) {
    return globalState.get<SurpriseStartupSelections>(
      peacockMementos.surpriseMeStartupSelections,
      {},
    );
  }
  return fallbackGlobalMementos.get(peacockMementos.surpriseMeStartupSelections) ?? {};
}

export async function resetFavoritesVersionMemento() {
  const ec = State.extensionContext;
  if (!ec?.globalState) {
    fallbackGlobalMementos.delete(peacockMementos.favoritesVersion);
    fallbackGlobalMementos.delete(peacockMementos.surpriseMeFavoritesOrderIndex);
    fallbackGlobalMementos.delete(peacockMementos.surpriseMeFavoritesOrderKey);
    fallbackGlobalMementos.delete(peacockMementos.surpriseMeStartupSelections);
    Logger.info(
      `${extensionShortName}: Skipping memento reset because extension context is not initialized yet`,
    );
    return;
  }

  Logger.info(
    `${extensionShortName}: Setting all workspaceState and globalState mementos to undefined`,
  );

  // Global
  await ec.globalState.update(peacockMementos.favoritesVersion, undefined);
  await ec.globalState.update(peacockMementos.surpriseMeFavoritesOrderIndex, undefined);
  await ec.globalState.update(peacockMementos.surpriseMeFavoritesOrderKey, undefined);
  await ec.globalState.update(peacockMementos.surpriseMeStartupSelections, undefined);
}

// Kept per workspace, because each workspace has its own colors to back up.
export function getColorCustomizationsBackupDoneMemento(): boolean {
  const name = peacockMementos.colorCustomizationsBackupDone;
  const workspaceState = State.extensionContext?.workspaceState;
  if (workspaceState) {
    return workspaceState.get<boolean>(name, false);
  }
  return fallbackWorkspaceMementos.get(name) ?? false;
}

export async function saveColorCustomizationsBackupDoneMemento(done = true): Promise<void> {
  const name = peacockMementos.colorCustomizationsBackupDone;
  Logger.info(
    `${extensionShortName}: Saving the workspaceState ${name} memento with value ${done}`,
  );
  const workspaceState = State.extensionContext?.workspaceState;
  if (workspaceState) {
    await workspaceState.update(name, done);
    return;
  }
  fallbackWorkspaceMementos.set(name, done);
}

function getWorkspaceColorMemento(name: string): string {
  const workspaceState = State.extensionContext?.workspaceState;
  if (workspaceState) {
    return workspaceState.get<string>(name, '');
  }
  return fallbackWorkspaceMementos.get(name) ?? '';
}

async function saveWorkspaceColorMemento(name: string, color: string): Promise<void> {
  const workspaceState = State.extensionContext?.workspaceState;
  if (workspaceState) {
    await workspaceState.update(name, color);
    return;
  }
  fallbackWorkspaceMementos.set(name, color);
}

// The color Peacock last wrote to this workspace. It tells Peacock's colors from the user's own.
export const getAppliedColorMemento = () => getWorkspaceColorMemento(peacockMementos.appliedColor);
export const saveAppliedColorMemento = (color: string) =>
  saveWorkspaceColorMemento(peacockMementos.appliedColor, color);

// The side bar color Peacock last wrote to this workspace.
export const getSideBarColorMemento = () => getWorkspaceColorMemento(peacockMementos.sideBarColor);
export const saveSideBarColorMemento = (color: string) =>
  saveWorkspaceColorMemento(peacockMementos.sideBarColor, color);

export function getMementos() {
  const mementos: IMementoLog[] = [];

  // Globals
  mementos.push({
    name: peacockMementos.favoritesVersion,
    type: 'globalState',
    value: getFavoritesVersionGlobalMemento(),
  });
  mementos.push({
    name: peacockMementos.surpriseMeFavoritesOrderIndex,
    type: 'globalState',
    value: getSurpriseMeFavoritesOrderIndexGlobalMemento(),
  });
  mementos.push({
    name: peacockMementos.surpriseMeFavoritesOrderKey,
    type: 'globalState',
    value: getSurpriseMeFavoritesOrderKeyGlobalMemento(),
  });
  mementos.push({
    name: peacockMementos.surpriseMeStartupSelections,
    type: 'globalState',
    value: getSurpriseMeStartupSelectionsGlobalMemento(),
  });

  return mementos;
}
