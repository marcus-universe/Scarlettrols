import { expect, test } from "vitest"
import { ASSETS, DISTROS, REPO_URL, VERSION, releaseAssetUrl } from "../src/lib/config"

test("release assets follow the GitHub release pattern", () => {
  expect(releaseAssetUrl(ASSETS.deb)).toBe(
    `https://github.com/marcus-universe/Scarlettrols/releases/download/v${VERSION}/Scarlettrols_${VERSION}_amd64.deb`,
  )
  expect(ASSETS.rpm).toBe(`Scarlettrols-${VERSION}-1.x86_64.rpm`)
  expect(ASSETS.appImage).toBe(`Scarlettrols_${VERSION}_amd64.AppImage`)
})

test("every package install command points at a release asset", () => {
  for (const distro of DISTROS) {
    const all = distro.install.map((c) => c.code).join("\n")
    if (distro.kind !== "appimage") expect(all).toContain(`${REPO_URL}/releases/download/v${VERSION}/`)
    expect(distro.uninstall.length).toBeGreaterThan(0)
  }
})
