import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type { Settings } from "./settings.svelte";
import type { AppState, AudioSettings, Control, DeviceInfo, StartOptions, Write } from "./types";

export const api = {
  info: () => invoke<DeviceInfo>("get_info"),
  controls: () => invoke<Control[]>("get_controls"),
  set: (writes: Write[]) => invoke<Write[]>("set_controls", { writes }),
  loadAppState: () => invoke<Partial<AppState> | null>("load_app_state"),
  saveAppState: (state: AppState) => invoke<void>("save_app_state", { state }),
  listPresets: () => invoke<string[]>("list_presets"),
  savePreset: (name: string, data: unknown) => invoke<void>("save_preset", { name, data }),
  loadPreset: (name: string) => invoke<unknown>("load_preset", { name }),
  deletePreset: (name: string) => invoke<void>("delete_preset", { name }),
  pipewireProfile: () => invoke<string | null>("pipewire_profile"),
  audioSettings: () => invoke<AudioSettings>("audio_settings"),
  setBufferSize: (size: number) => invoke<void>("set_buffer_size", { size }),
  setSafeMode: (on: boolean) => invoke<void>("set_safe_mode", { on }),
  readFcSetup: (path: string) => invoke<string>("read_fc_setup", { path }),
  loadSettings: () => invoke<Partial<Settings> | null>("load_settings"),
  saveSettings: (settings: Settings) => invoke<void>("save_settings", { settings }),
  startOptions: () => invoke<StartOptions>("start_options"),
  /** localised tray menu entries */
  setTrayLabels: (show: string, quit: string) => invoke<void>("set_tray_labels", { show, quit }),
  quit: () => invoke<void>("quit_app"),
};

export const events = {
  ctlChanged: (cb: (w: Write) => void): Promise<UnlistenFn> => listen<Write>("ctl-changed", (e) => cb(e.payload)),
  meters: (cb: (m: number[]) => void): Promise<UnlistenFn> => listen<number[]>("meters", (e) => cb(e.payload)),
  deviceChanged: (cb: (i: DeviceInfo) => void): Promise<UnlistenFn> =>
    listen<DeviceInfo>("device-changed", (e) => cb(e.payload)),
  sampleRate: (cb: (r: number | null) => void): Promise<UnlistenFn> =>
    listen<number | null>("sample-rate", (e) => cb(e.payload)),
};
