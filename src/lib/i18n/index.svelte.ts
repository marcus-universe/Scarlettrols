/**
 * Translations. `de` is the typed source of truth; every other locale must
 * provide the same keys (enforced by the `Messages` type and a unit test).
 * Signal names printed on the device (Analogue, S/PDIF, ADAT, Playback, Mix A,
 * Loopback, AIR, PAD, 48V …) are technical terms and are not translated.
 */
import { de } from "./locales/de";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { it } from "./locales/it";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { pl } from "./locales/pl";
import { ru } from "./locales/ru";
import { zh } from "./locales/zh";
import { LOCALES, type Locale, type MessageKey, type Messages } from "./types";

const dictionaries: Record<Locale, Messages> = { de, en, fr, it, es, ru, pl, ja, ko, zh };

/** best supported locale for the system language */
export function systemLocale(): Locale {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag.toLowerCase().split("-")[0];
    const hit = LOCALES.find((l) => l.code === code);
    if (hit) return hit.code;
  }
  return "en";
}

class I18n {
  locale = $state<Locale>("en");

  set(locale: Locale) {
    this.locale = locale;
    document.documentElement.lang = LOCALES.find((l) => l.code === locale)?.tag ?? locale;
  }
}

export const i18n = new I18n();

/** Translate; `{name}` placeholders are replaced from `params`. Reactive on the locale. */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const text = dictionaries[i18n.locale][key] ?? de[key] ?? key;
  return params ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : text;
}

export { LOCALES, type Locale, type MessageKey };
