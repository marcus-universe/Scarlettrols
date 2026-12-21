export const VERSION = "0.1.0"
export const REPO_OWNER = "marcus-universe"
export const REPO_NAME = "Scarlettrols"
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`
export const RELEASES_URL = `${REPO_URL}/releases`
export const ISSUES_URL = `${REPO_URL}/issues`
export const SITE_URL = `https://${REPO_OWNER}.github.io/${REPO_NAME}`
export const ALSA_SCARLETT_GUI_URL = "https://github.com/geoffreybennett/alsa-scarlett-gui"
export const LICENSE_NAME = "GPL-3.0-or-later"
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`

export const ASSETS = {
  deb: `Scarlettrols_${VERSION}_amd64.deb`,
  rpm: `Scarlettrols-${VERSION}-1.x86_64.rpm`,
  appImage: `Scarlettrols_${VERSION}_amd64.AppImage`,
} as const

export const PACKAGE_NAME = "scarlettrols"
export const BINARY_NAME = "scarlettrols"

export function releaseAssetUrl(file: string): string {
  return `${REPO_URL}/releases/download/v${VERSION}/${file}`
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
export type PackageKind = "deb" | "rpm" | "appimage"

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
    kind: "appimage",
    install: [
      { id: "fuse", code: "sudo pacman -S --needed fuse2" },
      { id: "appimage", code: appImageInstall },
    ],
    uninstall: [{ id: "appimage", code: appImageRemove }],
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
export const USB_ID = "1235:8215"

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

export const SCREENSHOTS = {
  classicRouting: { src: "screenshots/classic-routing.webp", width: 1265, height: 1022 },
  classicInputs: { src: "screenshots/classic-inputs.webp", width: 1265, height: 1022 },
  control2Mixer: { src: "screenshots/control2-mixer.webp", width: 1265, height: 1022 },
  control2Routing: { src: "screenshots/control2-routing.webp", width: 1265, height: 1022 },
  patchbay: { src: "screenshots/patchbay.webp", width: 1265, height: 1022 },
  themePicker: { src: "screenshots/theme-picker.webp", width: 1265, height: 1022 },
  themesGrid: { src: "screenshots/themes-grid.webp", width: 1932, height: 1046 },
} as const

export type ScreenshotId = keyof typeof SCREENSHOTS
