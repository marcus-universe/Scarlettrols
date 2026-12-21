import type { de } from "./locales/de";

export type MessageKey = keyof typeof de;
export type Messages = Record<MessageKey, string>;

export const LOCALES = [
  { code: "de", tag: "de", name: "Deutsch" },
  { code: "en", tag: "en", name: "English" },
  { code: "fr", tag: "fr", name: "Français" },
  { code: "it", tag: "it", name: "Italiano" },
  { code: "es", tag: "es", name: "Español" },
  { code: "ru", tag: "ru", name: "Русский" },
  { code: "pl", tag: "pl", name: "Polski" },
  { code: "ja", tag: "ja", name: "日本語" },
  { code: "ko", tag: "ko", name: "한국어" },
  { code: "zh", tag: "zh-Hans", name: "简体中文" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
