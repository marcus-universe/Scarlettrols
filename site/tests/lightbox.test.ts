import { fireEvent, render, screen, within } from "@testing-library/svelte"
import { settle } from "@ui-sdk/core/testing"
import { expect, test } from "vitest"
import { SCREENSHOTS } from "../src/lib/config"
import LightboxHarness from "./fixtures/LightboxHarness.svelte"

test("a screenshot opens large in the lightbox and closes again", async () => {
  render(LightboxHarness)
  const trigger = screen.getByRole("button", { name: "Enlarge screenshot: Custom Mix in the Classic view" })
  await fireEvent.click(trigger)
  await settle()

  const dialog = screen.getByRole("dialog", { name: "Custom Mix in the Classic view" })
  const image = within(dialog).getByRole("img") as HTMLImageElement
  expect(image.getAttribute("src")).toBe(`/${SCREENSHOTS.classicMixer.src}`)
  expect(image.getAttribute("alt")).toContain("Custom Mix")
  expect(image.hasAttribute("loading")).toBe(false)

  await fireEvent.click(within(dialog).getByRole("button", { name: "Close" }))
  await settle()
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test("the lightbox shows the screenshot that was clicked", async () => {
  render(LightboxHarness)
  await fireEvent.click(screen.getByRole("button", { name: "Enlarge screenshot: Mixer in the Control 2 view" }))
  await settle()
  const dialog = screen.getByRole("dialog", { name: "Mixer in the Control 2 view" })
  expect(within(dialog).getByRole("img").getAttribute("src")).toBe(`/${SCREENSHOTS.control2Mixer.src}`)
})

test("Escape closes the lightbox", async () => {
  render(LightboxHarness)
  await fireEvent.click(screen.getByRole("button", { name: "Enlarge screenshot: Mixer in the Control 2 view" }))
  await settle()
  const dialog = screen.getByRole("dialog", { name: "Mixer in the Control 2 view" })
  await fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape" })
  await settle()
  expect(screen.queryByRole("dialog")).toBeNull()
})
