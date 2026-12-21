import { de } from "./de"
import { en } from "./en"
import { es } from "./es"
import { fr } from "./fr"
import { it } from "./it"
import { ja } from "./ja"
import { ko } from "./ko"
import { pl } from "./pl"
import { ru } from "./ru"
import { zh } from "./zh"

export type MessageKey = keyof typeof en
export type Messages = Record<MessageKey, string>

export const LOCALES = ["en", "de", "fr", "it", "es", "ru", "pl", "ja", "ko", "zh"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "en"

export const MESSAGES: Record<Locale, Messages> = { en, de, fr, it, es, ru, pl, ja, ko, zh }

// Endonyms: every language is named in itself, whatever the page language is.
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  es: "Español",
  ru: "Русский",
  pl: "Polski",
  ja: "日本語",
  ko: "한국어",
  zh: "简体中文",
}

const HTML_LANG: Partial<Record<Locale, string>> = { zh: "zh-Hans" }

export function htmlLang(locale: Locale): string {
  return HTML_LANG[locale] ?? locale
}

export function isLocale(value: string | undefined): value is Locale {
  return (LOCALES as readonly string[]).includes(value ?? "")
}

export function format(message: string, values: Record<string, string | number> = {}): string {
  return message.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  )
}

export function placeholders(message: string): string[] {
  return [...message.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
}

export interface Translator {
  locale: Locale
  m: Messages
  t: (key: MessageKey, values?: Record<string, string | number>) => string
}

export function translator(locale: Locale): Translator {
  const m = MESSAGES[locale]
  return { locale, m, t: (key, values) => format(m[key], values) }
}

export function bestLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const lower = tag.toLowerCase()
    if (isLocale(lower)) return lower
    const primary = lower.split("-")[0]
    if (isLocale(primary)) return primary
  }
  return DEFAULT_LOCALE
}
