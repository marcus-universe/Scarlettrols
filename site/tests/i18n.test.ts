import { describe, expect, test } from "vitest"
import { en } from "../src/lib/i18n/en"
import { DEFAULT_LOCALE, LOCALES, MESSAGES, bestLocale, format, placeholders } from "../src/lib/i18n/index"

const enKeys = Object.keys(en).sort()

describe.each(LOCALES)("locale %s", (locale) => {
  const messages = MESSAGES[locale] as Record<string, string>

  test("has exactly the keys of en", () => {
    expect(Object.keys(messages).sort()).toEqual(enKeys)
  })

  test("uses the same placeholders as en", () => {
    for (const key of enKeys) {
      expect(placeholders(messages[key]), `${locale}: ${key}`).toEqual(
        placeholders(en[key as keyof typeof en]),
      )
    }
  })

  test("has no empty messages", () => {
    for (const key of enKeys) expect(messages[key].trim(), `${locale}: ${key}`).not.toBe("")
  })
})

test("the disclaimer names Focusrite in every locale", () => {
  for (const locale of LOCALES) expect(MESSAGES[locale]["footer.disclaimer"]).toContain("Focusrite")
})

test("format fills placeholders and keeps unknown ones", () => {
  expect(format("v{version} {x}", { version: "0.1.0" })).toBe("v0.1.0 {x}")
})

test("bestLocale picks the first supported language", () => {
  expect(bestLocale(["pt-BR", "de-AT", "en"])).toBe("de")
  expect(bestLocale(["zh-CN"])).toBe("zh")
  expect(bestLocale(["pt"])).toBe(DEFAULT_LOCALE)
})
