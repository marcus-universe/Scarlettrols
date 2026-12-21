/** App preferences (not device state): theme, language, view mode, tray behaviour. */
import { api } from "./api";
import { DEFAULT_THEME, THEMES, type ViewMode } from "./config";
import { i18n, LOCALES, systemLocale, type Locale } from "./i18n/index.svelte";

export interface Settings {
  theme: string;
  /** "system" follows the desktop language */
  language: Locale | "system";
  viewMode: ViewMode;
  closeToTray: boolean;
  patchbayNames: boolean;
  /** outputs list: icon beside the name, shorter cards */
  compactOutputs: boolean;
}

export const defaultSettings = (): Settings => ({
  theme: DEFAULT_THEME,
  language: "system",
  viewMode: "classic",
  closeToTray: true,
  patchbayNames: true,
  compactOutputs: false,
});

class SettingsStore {
  value = $state<Settings>(defaultSettings());

  async init(overrides: Partial<Settings> = {}) {
    const saved = await api.loadSettings().catch(() => null);
    this.value = { ...defaultSettings(), ...(saved ?? {}), ...overrides };
    this.#apply();
  }

  set<K extends keyof Settings>(key: K, v: Settings[K]) {
    this.value = { ...this.value, [key]: v };
    this.#apply();
    api.saveSettings($state.snapshot(this.value) as Settings).catch(() => {});
  }

  get locale(): Locale {
    const l = this.value.language;
    return l !== "system" && LOCALES.some((x) => x.code === l) ? l : systemLocale();
  }

  #apply() {
    const theme = THEMES.find((x) => x.id === this.value.theme) ?? THEMES[0];
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.classList.toggle("dark", theme.scheme === "dark");
    // native UI (scrollbars, form controls) follows the theme, not the desktop setting
    root.style.colorScheme = theme.scheme;
    i18n.set(this.locale);
  }
}

export const settings = new SettingsStore();
