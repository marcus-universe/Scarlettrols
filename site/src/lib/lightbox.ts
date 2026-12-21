import { getContext, setContext } from "svelte"
import { createDialogController } from "@ui-sdk/svelte/dialog"
import type { ScreenshotId } from "#lib/config.ts"

export type LightboxController = ReturnType<typeof createDialogController<ScreenshotId>>

const key = Symbol("lightbox")

export function createLightbox(): LightboxController {
  return setContext(key, createDialogController<ScreenshotId>())
}

export function getLightbox(): LightboxController {
  return getContext<LightboxController>(key)
}
