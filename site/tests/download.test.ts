import { render, screen, within } from "@testing-library/svelte"
import { createAgent } from "@ui-sdk/svelte/agent"
import { settle } from "@ui-sdk/core/testing"
import { expect, test, vi } from "vitest"
import DistroPicker from "../src/lib/components/DistroPicker.svelte"
import { ASSETS, releaseAssetUrl } from "../src/lib/config"

const agent = createAgent()

test("an agent can pick a distribution and copy its install command", async () => {
  const writeText = vi.fn(async () => {})
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
  render(DistroPicker)

  const components = agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== "more" && entry.component !== "closed")
  for (const entry of components) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  }
  const labels = components.map((entry) => entry.label)
  expect(labels).toContain("Choose your distribution")
  expect(labels).toContain("Copy: install command for Debian and Ubuntu")

  const result = await agent.act({
    steps: [{ ref: "Choose your distribution", action: "setValue", args: ["Fedora / openSUSE"] }],
  })
  expect(result.ok, result.error?.message).toBe(true)
  await settle()

  const panel = screen.getByRole("tabpanel", { name: "Fedora / openSUSE" })
  expect(within(panel).getByLabelText("install command for Fedora and RHEL").textContent).toContain(
    `sudo dnf install ${releaseAssetUrl(ASSETS.rpm)}`,
  )

  const copy = await agent.act({
    steps: [{ ref: "Copy: install command for openSUSE", action: "press", args: [] }],
  })
  expect(copy.ok, copy.error?.message).toBe(true)
  await settle()
  expect(writeText).toHaveBeenCalledWith(`sudo zypper install ${releaseAssetUrl(ASSETS.rpm)}`)
  expect(await within(panel).findByText("Copied")).toBeTruthy()
})

test("the selected tab is marked and the others are not", () => {
  render(DistroPicker, { value: "arch" })
  const tabs = screen.getAllByRole("tab")
  expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual(["false", "false", "true", "false"])
  expect(screen.getByRole("tab", { name: "Arch / CachyOS" }).hasAttribute("aria-disabled")).toBe(false)
})

test("the Arch tab offers the native pacman package", () => {
  render(DistroPicker, { value: "arch" })
  const panel = screen.getByRole("tabpanel", { name: "Arch / CachyOS" })
  expect(within(panel).getByLabelText("install command for Arch and CachyOS").textContent).toContain(
    `sudo pacman -U ${releaseAssetUrl(ASSETS.arch)}`,
  )
  expect(within(panel).getByLabelText("uninstall command for Arch and CachyOS").textContent).toContain(
    "sudo pacman -R scarlettrols",
  )
  expect(within(panel).getByText(ASSETS.arch)).toBeTruthy()
  expect(panel.textContent).not.toContain("fuse2")
})
