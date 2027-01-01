import { getEnvironmentAwareColor } from './configuration';
import { getAppliedColorMemento } from './mementos';
import { ISettingsIndexer } from './models';

/** What the window showed before a preview. */
interface ColorsBeforePreview {
  shownColor: string;
  ownColors: ISettingsIndexer;
}

let colorsBeforePreview: ColorsBeforePreview | undefined;
// The user's own colors, to go back to when the session ends. Undefined when the window
// doesn't show a Live Share color.
let colorsBeforeSession: ISettingsIndexer | undefined;

export const getColorsBeforePreview = () => colorsBeforePreview;
export const setColorsBeforePreview = (colors: ColorsBeforePreview | undefined) => {
  colorsBeforePreview = colors;
};

export const getColorsBeforeSession = () => colorsBeforeSession;
export const setColorsBeforeSession = (colors: ISettingsIndexer | undefined) => {
  colorsBeforeSession = colors;
};

/**
 * Returns the color the window shows now, leaving out a preview. During a Live Share session
 * that can be the Live Share color, which isn't in `peacock.color`.
 */
export function getShownColor(): string {
  return (
    colorsBeforePreview?.shownColor ??
    ((colorsBeforeSession && getAppliedColorMemento()) || getEnvironmentAwareColor())
  );
}
