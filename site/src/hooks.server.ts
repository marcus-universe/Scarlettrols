import type { Handle } from "@sveltejs/kit/hooks"
import { DEFAULT_LOCALE, htmlLang, isLocale } from "#lib/i18n/index.ts"

export const handle: Handle = async ({ event, resolve }) => {
  const segment = event.params.lang
  const lang = htmlLang(isLocale(segment) ? segment : DEFAULT_LOCALE)
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace("%lang%", lang),
  })
}
