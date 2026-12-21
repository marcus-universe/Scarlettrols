export const VERSION = "0.2.0"
export const REPO_OWNER = "marcus-universe"
export const REPO_NAME = "Scarlettrols"
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`
export const RELEASES_URL = `${REPO_URL}/releases`
export const ISSUES_URL = `${REPO_URL}/issues`
export const SITE_URL = "https://scarlettrols.marcus-universe.com"
/** Release files are mirrored onto the website by the Pages workflow. */
export const DOWNLOAD_URL = `${SITE_URL}/dl`
export const ALSA_SCARLETT_GUI_URL = "https://github.com/geoffreybennett/alsa-scarlett-gui"
export const FCP_SUPPORT_URL = "https://github.com/geoffreybennett/fcp-support"
export const LICENSE_NAME = "GPL-3.0-or-later"
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`

export const ASSETS = {
  deb: `Scarlettrols_${VERSION}_amd64.deb`,
  rpm: `Scarlettrols-${VERSION}-1.x86_64.rpm`,
  appImage: `Scarlettrols_${VERSION}_amd64.AppImage`,
  arch: `scarlettrols-${VERSION}-1-x86_64.pkg.tar.zst`,
} as const

export const PACKAGE_NAME = "scarlettrols"
export const BINARY_NAME = "scarlettrols"

export function releaseAssetUrl(file: string): string {
  return `${DOWNLOAD_URL}/${file}`
}

const appImageUrl = releaseAssetUrl(ASSETS.appImage)
const appImageInstall = [
  "mkdir -p ~/Applications && cd ~/Applications",
  `wget ${appImageUrl}`,
  `chmod +x ${ASSETS.appImage}`,
  `./${ASSETS.appImage}`,
].join("\n")
const appImageRemove = `rm ~/Applications/${ASSETS.appImage}`

export type DistroId = "debian" | "fedora" | "arch" | "other"
export type PackageKind = "deb" | "rpm" | "pkg" | "appimage"

export interface Command {
  id: string
  code: string
}

export interface Distro {
  id: DistroId
  name: string
  family: string
  kind: PackageKind
  install: Command[]
  uninstall: Command[]
}

export const DISTROS: readonly Distro[] = [
  {
    id: "debian",
    name: "Debian / Ubuntu",
    family: "Debian, Ubuntu, Linux Mint, Pop!_OS",
    kind: "deb",
    install: [
      {
        id: "apt",
        code: `wget ${releaseAssetUrl(ASSETS.deb)} && sudo apt install ./${ASSETS.deb}`,
      },
    ],
    uninstall: [{ id: "apt", code: `sudo apt remove ${PACKAGE_NAME}` }],
  },
  {
    id: "fedora",
    name: "Fedora / openSUSE",
    family: "Fedora, RHEL, openSUSE",
    kind: "rpm",
    install: [
      { id: "dnf", code: `sudo dnf install ${releaseAssetUrl(ASSETS.rpm)}` },
      { id: "zypper", code: `sudo zypper install ${releaseAssetUrl(ASSETS.rpm)}` },
    ],
    uninstall: [
      { id: "dnf", code: `sudo dnf remove ${PACKAGE_NAME}` },
      { id: "zypper", code: `sudo zypper remove ${PACKAGE_NAME}` },
    ],
  },
  {
    id: "arch",
    name: "Arch / CachyOS",
    family: "Arch Linux, CachyOS, Manjaro, EndeavourOS",
    kind: "pkg",
    install: [
      { id: "pacman", code: `sudo pacman -U ${releaseAssetUrl(ASSETS.arch)}` },
      { id: "makepkg", code: `git clone ${REPO_URL}.git && cd ${REPO_NAME}/packaging/arch && makepkg -si` },
    ],
    uninstall: [{ id: "pacman", code: `sudo pacman -R ${PACKAGE_NAME}` }],
  },
  {
    id: "other",
    name: "Other",
    family: "AppImage, x86_64",
    kind: "appimage",
    install: [{ id: "appimage", code: appImageInstall }],
    uninstall: [{ id: "appimage", code: appImageRemove }],
  },
]

export type SourceDistroId = "arch" | "debian" | "fedora"

export interface SourceDeps {
  id: SourceDistroId
  name: string
  commands: Command[]
}

const rustup = "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
const bunInstall = "curl -fsSL https://bun.sh/install | bash"

export const SOURCE_DEPS: readonly SourceDeps[] = [
  {
    id: "arch",
    name: "Arch / CachyOS",
    commands: [
      {
        id: "deps",
        code: "sudo pacman -S --needed base-devel webkit2gtk-4.1 libayatana-appindicator librsvg alsa-lib openssl curl wget file rust bun",
      },
    ],
  },
  {
    id: "debian",
    name: "Debian / Ubuntu",
    commands: [
      {
        id: "deps",
        code: "sudo apt install build-essential curl wget file libwebkit2gtk-4.1-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev libasound2-dev",
      },
      { id: "rust", code: rustup },
      { id: "bun", code: bunInstall },
    ],
  },
  {
    id: "fedora",
    name: "Fedora",
    commands: [
      {
        id: "deps",
        code: "sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel alsa-lib-devel && sudo dnf group install development-tools",
      },
      { id: "rust", code: rustup },
      { id: "bun", code: bunInstall },
    ],
  },
]

export const BUILD_COMMAND = `git clone ${REPO_URL}.git && cd ${REPO_NAME} && bun install && bun tauri build`
export const BUILD_OUTPUT_DIR = "src-tauri/target/release/bundle/"

export const CLI_OPTIONS = [
  { flag: "--read-only", key: "docs.cli.readOnly" },
  { flag: "--demo-file <alsactl.state>", key: "docs.cli.demoFile" },
  { flag: "--view inputs|mixer|routing|patchbay", key: "docs.cli.view" },
  { flag: "--view-mode classic|control2", key: "docs.cli.viewMode" },
  { flag: "--theme <id>", key: "docs.cli.theme" },
  { flag: "--lang <code>", key: "docs.cli.lang" },
  { flag: "--settings", key: "docs.cli.settings" },
] as const

export const ENV_VAR = "SCARLETTROLS_MODE=demo|read-only"
export const CONFIG_DIR = "~/.config/scarlettrols/"
export const MODPROBE_OPTION = "options snd_usb_audio device_setup=1"
export const MODPROBE_FILE = "/etc/modprobe.d/scarlett.conf"
export const USB_VENDOR_ID = "1235"

export const THEMES = [
  { family: "Focusrite", count: 1 },
  { family: "Catppuccin", count: 4 },
  { family: "Tokyo Night", count: 3 },
  { family: "Dracula", count: 1 },
  { family: "Ayu", count: 3 },
  { family: "Dainty", count: 2 },
  { family: "Houston", count: 1 },
  { family: "Night Owl / Light Owl", count: 2 },
  { family: "Matcha", count: 4 },
] as const

export type SupportTier = "full" | "basic"

export interface InterfaceFamily {
  id: string
  series: string
  tier: SupportTier
  models: readonly string[]
  kernel: string
  fcp?: boolean
  noDsp?: boolean
}

export const INTERFACE_FAMILIES: readonly InterfaceFamily[] = [
  { id: "scarlett-gen2", series: "Scarlett 2nd Gen", tier: "full", models: ["6i6", "18i8", "18i20"], kernel: "6.7" },
  { id: "scarlett-gen3", series: "Scarlett 3rd Gen", tier: "full", models: ["4i4", "8i6", "18i8", "18i20"], kernel: "6.7" },
  { id: "scarlett-gen4", series: "Scarlett 4th Gen", tier: "full", models: ["4i4"], kernel: "6.8" },
  {
    id: "scarlett-gen4-fcp",
    series: "Scarlett 4th Gen",
    tier: "full",
    models: ["16i16", "18i16", "18i20"],
    kernel: "6.14",
    fcp: true,
  },
  { id: "clarett-usb", series: "Clarett USB", tier: "full", models: ["2Pre", "4Pre", "8Pre"], kernel: "6.7" },
  { id: "clarett-plus", series: "Clarett+", tier: "full", models: ["2Pre", "4Pre", "8Pre"], kernel: "6.7" },
  { id: "scarlett-gen3-small", series: "Scarlett 3rd Gen", tier: "basic", models: ["Solo", "2i2"], kernel: "6.7" },
  { id: "scarlett-gen4-small", series: "Scarlett 4th Gen", tier: "basic", models: ["Solo", "2i2"], kernel: "6.8" },
  { id: "vocaster", series: "Vocaster", tier: "basic", models: ["One", "Two"], kernel: "6.10", noDsp: true },
]

export const SUPPORTED_MODEL_COUNT = INTERFACE_FAMILIES.reduce((sum, family) => sum + family.models.length, 0)

export const TESTED_DEVICE = "Scarlett 18i20 3rd Gen"

export const HERO_VIDEO = {
  poster: "media/hero-poster.webp",
  webm: "media/hero-loop.webm",
  mp4: "media/hero-loop.mp4",
  width: 1265,
  height: 1022,
} as const

export const SCREENSHOTS = {
  classicMixer: { src: "screenshots/classic-mixer.webp", width: 1265, height: 1022 },
  classicRouting: { src: "screenshots/classic-routing.webp", width: 1265, height: 1022 },
  classicInputs: { src: "screenshots/classic-inputs.webp", width: 1265, height: 1022 },
  control2Mixer: { src: "screenshots/control2-mixer.webp", width: 1265, height: 1022 },
  control2Routing: { src: "screenshots/control2-routing.webp", width: 1265, height: 1022 },
  patchbay: { src: "screenshots/patchbay.webp", width: 1265, height: 1022 },
  themePicker: { src: "screenshots/theme-picker.webp", width: 1265, height: 1022 },
  themesGrid: { src: "screenshots/themes-grid.webp", width: 1932, height: 1046 },
} as const

export type ScreenshotId = keyof typeof SCREENSHOTS
