/** Transient UI state shared by the shells (not persisted). */
import type { ViewId } from "./config";

class UiState {
  view = $state<ViewId>("routing");
  settingsOpen = $state(false);
  themePickerOpen = $state(false);
}

export const ui = new UiState();
