/** App-wide constants. Views read these instead of repeating literals. */

export const APP_NAME = "Scarlettrols";
/** "Scarlett" + "Controls": the first part is set in the brand colour */
export const APP_NAME_PARTS = ["Scarlett", "rols"] as const;
export const DEVICE_NAME = "Scarlett 18i20 (3rd Gen)";

/** mixer strip gain range in dB (driver: 0…184 = -80…+12 dB) */
export const MIX_GAIN = { min: -80, max: 12, marks: [6, 0, -12, -40] } as const;
/** line output volume range in dB (driver: 0…127 = -127…0 dB) */
export const OUT_GAIN = { min: -127, max: 0, marks: [0, -12, -40] } as const;

export const FADER_WHEEL_STEP = 10;
/** pan values closer to the centre than this snap to it (‑1…1) */
export const PAN_DETENT = 0.03;
export const NAME_MAX_LENGTH = 32;
export const PRESET_NAME_MAX_LENGTH = 64;
export const PRESET_NAME_PATTERN = "[\\p{L}\\p{N} ._\\-]+";

export const ANALOGUE_INPUTS = 8;
export const TALKBACK_ANALOGUE = 9;
export const SPDIF_CHANNELS = 2;
export const ADAT_CHANNELS = 8;

/** patchbay: drag threshold (px), hue step between sources (°), cable slack */
export const PATCH = { dragThreshold: 4, hueStep: 137.5, slack: 0.4, minSlack: 24, maxSlack: 140, clickGuardMs: 80 } as const;

/** "mixer" is its own page in the Control 2 view; the classic view shows it inside "routing" */
export type ViewId = "inputs" | "mixer" | "routing" | "patchbay";
export const VIEW_IDS: readonly ViewId[] = ["inputs", "mixer", "routing", "patchbay"];
export type ViewMode = "classic" | "control2";

/** Ctrl+key shortcuts */
export const SHORTCUTS: Record<string, ViewId | "settings"> = {
  "1": "inputs",
  "2": "routing",
  "3": "patchbay",
  "4": "mixer",
  ",": "settings",
};

export interface ThemeDef {
  id: string;
  /** family name shown as group label */
  family: string;
  name: string;
  scheme: "dark" | "light";
}

/** Order = order in the theme picker. CSS lives in src/styles/themes/<family>.css */
export const THEMES: ThemeDef[] = [
  { id: "focusrite", family: "Focusrite", name: "Focusrite", scheme: "dark" },
  { id: "catppuccin-latte", family: "Catppuccin", name: "Catppuccin Latte", scheme: "light" },
  { id: "catppuccin-frappe", family: "Catppuccin", name: "Catppuccin Frappé", scheme: "dark" },
  { id: "catppuccin-macchiato", family: "Catppuccin", name: "Catppuccin Macchiato", scheme: "dark" },
  { id: "catppuccin-mocha", family: "Catppuccin", name: "Catppuccin Mocha", scheme: "dark" },
  { id: "tokyo-night", family: "Tokyo Night", name: "Tokyo Night", scheme: "dark" },
  { id: "tokyo-night-storm", family: "Tokyo Night", name: "Tokyo Night Storm", scheme: "dark" },
  { id: "tokyo-night-light", family: "Tokyo Night", name: "Tokyo Night Light", scheme: "light" },
  { id: "dracula", family: "Dracula", name: "Dracula", scheme: "dark" },
  { id: "ayu-dark", family: "Ayu", name: "Ayu Dark", scheme: "dark" },
  { id: "ayu-mirage", family: "Ayu", name: "Ayu Mirage", scheme: "dark" },
  { id: "ayu-light", family: "Ayu", name: "Ayu Light", scheme: "light" },
  { id: "dainty-dark", family: "Dainty", name: "Dainty Dark", scheme: "dark" },
  { id: "dainty-light", family: "Dainty", name: "Dainty Light", scheme: "light" },
  { id: "houston", family: "Houston", name: "Houston", scheme: "dark" },
  { id: "night-owl", family: "Night Owl", name: "Night Owl", scheme: "dark" },
  { id: "light-owl", family: "Night Owl", name: "Light Owl", scheme: "light" },
  { id: "matcha-sea", family: "Matcha", name: "Matcha Sea", scheme: "dark" },
  { id: "matcha-aliz", family: "Matcha", name: "Matcha Aliz", scheme: "dark" },
  { id: "matcha-azul", family: "Matcha", name: "Matcha Azul", scheme: "dark" },
  { id: "matcha-pueril", family: "Matcha", name: "Matcha Pueril", scheme: "dark" },
];

export const DEFAULT_THEME = "focusrite";
