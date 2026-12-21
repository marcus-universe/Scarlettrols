/** Transient UI state shared by the shells (not persisted). */
import type { ViewId } from "./config";

class UiState {
  view = $state<ViewId>("routing");
  settingsOpen = $state(false);
  themePickerOpen = $state(false);
  /** classic view: output selected at start (--output) */
  startOutput = $state<string | null>(null);
  /** Control 2 view: stereo mix shown at start (--mix B) */
  startMix = $state<string | null>(null);
}

export const ui = new UiState();
