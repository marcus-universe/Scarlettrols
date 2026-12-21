import { page } from "$app/state"
import { DEFAULT_LOCALE, isLocale, translator, type Locale, type Translator } from "./index"

export function currentLocale(): Locale {
  const lang = page.params.lang
  return isLocale(lang) ? lang : DEFAULT_LOCALE
}

export function useI18n(): Translator {
  const current = $derived(translator(currentLocale()))
  return {
    get locale() {
      return current.locale
    },
    get m() {
      return current.m
    },
    t: (key, values) => current.t(key, values),
  }
}
