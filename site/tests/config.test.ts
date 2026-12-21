import { expect, test } from "vitest"
import {
  ASSETS,
  DISTROS,
  INTERFACE_FAMILIES,
  REPO_URL,
  SUPPORTED_MODEL_COUNT,
  VERSION,
  releaseAssetUrl,
} from "../src/lib/config"

test("release assets follow the GitHub release pattern", () => {
  expect(releaseAssetUrl(ASSETS.deb)).toBe(
    `https://github.com/marcus-universe/Scarlettrols/releases/download/v${VERSION}/Scarlettrols_${VERSION}_amd64.deb`,
  )
  expect(ASSETS.rpm).toBe(`Scarlettrols-${VERSION}-1.x86_64.rpm`)
  expect(ASSETS.appImage).toBe(`Scarlettrols_${VERSION}_amd64.AppImage`)
  expect(releaseAssetUrl(ASSETS.arch)).toBe(
    `https://github.com/marcus-universe/Scarlettrols/releases/download/v${VERSION}/scarlettrols-${VERSION}-1-x86_64.pkg.tar.zst`,
  )
})

test("Arch installs the native package instead of the AppImage", () => {
  const arch = DISTROS.find((distro) => distro.id === "arch")!
  expect(arch.kind).toBe("pkg")
  const install = arch.install.map((c) => c.code).join("\n")
  expect(install).toContain(`sudo pacman -U ${releaseAssetUrl(ASSETS.arch)}`)
  expect(install).toContain("cd Scarlettrols/packaging/arch && makepkg -si")
  expect(install).not.toMatch(/fuse|AppImage/i)
  expect(arch.uninstall.map((c) => c.code)).toEqual(["sudo pacman -R scarlettrols"])
})

test("the supported interface count covers every listed model", () => {
  expect(SUPPORTED_MODEL_COUNT).toBe(23)
  expect(INTERFACE_FAMILIES.filter((f) => f.tier === "full").flatMap((f) => f.models)).toHaveLength(17)
  expect(INTERFACE_FAMILIES.find((f) => f.fcp)?.kernel).toBe("6.14")
})

test("every package install command points at a release asset", () => {
  for (const distro of DISTROS) {
    const all = distro.install.map((c) => c.code).join("\n")
    if (distro.kind !== "appimage") expect(all).toContain(`${REPO_URL}/releases/download/v${VERSION}/`)
    expect(distro.uninstall.length).toBeGreaterThan(0)
  }
})
