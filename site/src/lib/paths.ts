import { resolve } from "$app/paths"
import type { Locale } from "#lib/i18n/index.ts"
import { SITE_URL } from "#lib/config.ts"

export type PageId = "home" | "docs" | "download"

const SEGMENT: Record<PageId, string> = { home: "", docs: "docs/", download: "download/" }

export function localeHref(lang: Locale, pageId: PageId, hash = ""): string {
  const root = resolve("/[lang=lang]", { lang })
  return `${root}/${SEGMENT[pageId]}${hash}`
}

export function absoluteUrl(lang: Locale | null, pageId: PageId = "home"): string {
  return lang ? `${SITE_URL}/${lang}/${SEGMENT[pageId]}` : `${SITE_URL}/`
}
