import { applyColor, getOwnColors, restoreWorkspaceColors } from './apply-color';
import { getColorsBeforePreview, getShownColor, setColorsBeforePreview } from './shown-color';

/**
 * Shows a color until the user chooses one or cancels. Call this inside runColorChange().
 */
export async function previewColor(color: string) {
  const colorsBeforePreview = getColorsBeforePreview() ?? {
    shownColor: getShownColor(),
    ownColors: getOwnColors(),
  };
  await applyColor(color);
  setColorsBeforePreview(colorsBeforePreview);
}

/**
 * Puts back what the window showed before the preview. Does nothing when there is no preview,
 * or when another color change has replaced it. Call this inside runColorChange().
 */
export async function cancelColorPreview() {
  const colorsBeforePreview = getColorsBeforePreview();
  if (colorsBeforePreview) {
    await restoreWorkspaceColors(colorsBeforePreview.ownColors, colorsBeforePreview.shownColor);
  }
}
