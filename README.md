<p align="center">
  <img src="assets/logo.svg" width="128" height="128" alt="Scarlettrols logo">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mixer, routing, loopback and patchbay for Focusrite Scarlett, Clarett and Vocaster interfaces on Linux.</b><br>
  A Focusrite-Control-style app that talks straight to the kernel's ALSA driver – no root, no daemon.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/">Website</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/en/download">Download</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/en/docs">Docs</a>
</p>

<p align="center">
  <b>English</b> ·
  <a href="docs/i18n/README.de.md">Deutsch</a> ·
  <a href="docs/i18n/README.fr.md">Français</a> ·
  <a href="docs/i18n/README.it.md">Italiano</a> ·
  <a href="docs/i18n/README.es.md">Español</a> ·
  <a href="docs/i18n/README.ru.md">Русский</a> ·
  <a href="docs/i18n/README.pl.md">Polski</a> ·
  <a href="docs/i18n/README.ja.md">日本語</a> ·
  <a href="docs/i18n/README.ko.md">한국어</a> ·
  <a href="docs/i18n/README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/screenshots/control2-mixer.webp" width="820" alt="Scarlettrols mixer in the Control 2 view">
</p>

## Features

| Area | What you get |
|---|---|
| **Output Routing** | Every output of your interface (monitor, line, headphones, S/PDIF, ADAT, loopback) with level, meter, MUTE, DIM, STEREO and a source menu: *Playback (DAW) · Hardware input · Custom Mix · Off* |
| **Mixer** | Custom mixes with as many channels as the hardware mixer has (up to 25 on the 18i20 3rd Gen): pan, fader, dB entry, mute/solo, meters; double-click resets to 0 dB |
| **Input Settings** | LINE/INST, AIR (incl. Presence + Drive), PAD, gain, Autogain, SAFE, input mute, 48V, clock source, sync status, Digital I/O mode, speaker switching, monitor controls, talkback |
| **Loopback** | Record any mix again through free capture channels (18i20 3rd Gen: PCM 9/10, others: the last pair; more pairs possible); shows where the channels appear in PipeWire |
| **Patchbay** | Every source and sink as a jack, every connection as a cable – drag to connect, double-click to disconnect, optional custom channel names |
| **Two view modes** | *Classic* (like Focusrite Control) and *Control 2* (navigation on the left, monitor column on the right) |
| **Presets & names** | Save/load presets; import channel names and mute states from a Focusrite Control setup file (`.ff`) |
| **Streaming** | PipeWire buffer size and Safe Mode right in the app |
| **Themes** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – picked from preview cards |
| **Languages** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Tray** | Closing hides the window to the tray; quit from the tray menu (configurable) |

<p align="center">
  <img src="docs/screenshots/patchbay.webp" width="49%" alt="Patchbay view with cables between sources and destinations">
  <img src="docs/screenshots/classic-routing.webp" width="49%" alt="Classic Output Routing view with compact outputs">
</p>
<p align="center">
  <img src="docs/screenshots/themes-grid.webp" width="820" alt="Six of the included themes">
</p>

## Supported interfaces

| Support | Models | Kernel |
|---|---|---|
| **Full** – routing, mixer, loopback, patchbay, inputs | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB and Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ and [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **Basic** – inputs, direct monitor, small mixer | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, no DSP editor) | see left |
| **Not supported** | Scarlett 1st Gen (different driver – use [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)); models without a software mixer work without any app | – |

Tested on hardware: **Scarlett 18i20 3rd Gen**. All other models are implemented from the driver's controls and tested with the demo states of every model – [reports](https://github.com/marcus-universe/Scarlettrols/issues) are welcome. If several Focusrite interfaces are connected, the first one is used.

## Installation

Each [release](https://github.com/marcus-universe/Scarlettrols/releases) has packages for Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`), **Arch Linux** (`.pkg.tar.zst`, native – no FUSE needed) and an AppImage. The [download page](https://marcus-universe.github.io/Scarlettrols/en/download) has the command for your distribution.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (not on the AUR):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# or build it yourself
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**Requirements:** x86_64 Linux, WebKitGTK 4.1 and the kernel version from the table above (older kernels before 6.7 need `options snd_usb_audio device_setup=1` in `/etc/modprobe.d/`). PipeWire is recommended; use the **Pro Audio** profile for loopback.

### Build from source

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # packages in src-tauri/target/release/bundle/
```

Tauri 2 build dependencies (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) are listed per distribution on the [download page](https://marcus-universe.github.io/Scarlettrols/en/download).

## Usage

| Start | Effect |
|---|---|
| `scarlettrols` | live: reads and writes the interface |
| `scarlettrols --read-only` | reads live, refuses every write |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | demo without hardware (any bundled model, see `demo/`) |
| `scarlettrols --demo-file <alsactl.state>` | works on a saved state file only, no hardware needed |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | start options |

Environment: `SCARLETTROLS_MODE=demo|read-only`. Keyboard: `Ctrl+1` inputs · `Ctrl+2` routing · `Ctrl+3` patchbay · `Ctrl+4` mixer · `Ctrl+,` settings.

Mute/solo, stereo/mono view, loopback channels and channel names cannot be stored by the hardware; they live in `~/.config/scarlettrols/state.json`. App preferences are in `settings.json` next to it. Everything else is stored in the interface itself and survives without the app.

### Loopback and PipeWire

A loopback is a pair of PCM capture channels that receives a mix instead of an input. What PipeWire shows depends on the card profile:

- **Pro Audio** (recommended): every capture channel as `AUX0…` (PCM n = `AUX(n-1)`; on the 18i20 3rd Gen the loopback on PCM 9/10 is `AUX8/AUX9`).
- **HiFi** (UCM): named devices; on the 18i20 3rd Gen channels 9/10 are not offered – put the loopback on 13/14 (ADAT), 11/12 (S/PDIF) or 19/20 instead.

## Development

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # UI without hardware
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # model tests for every model (pan law, mixes, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # parser tests
bun tauri build --no-bundle                # release binary
```

Run `cargo test -- --ignored export_fixture` in `src-tauri` after adding a demo state; it writes the test fixtures.

Before testing on real hardware, save the device state and restore it afterwards:

```sh
alsactl --file ~/scarlett-backup.state store USB    # save
alsactl --file ~/scarlett-backup.state restore USB  # restore
```

Project rules for contributors and coding agents are in [AGENTS.md](AGENTS.md). The website lives in [`site/`](site/).

## Credits and license

The knowledge about the driver controls, and the demo states in `demo/`, come from [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) by Geoffrey D. Bennett (GPL-3.0-or-later), who also wrote the Scarlett2 and FCP kernel drivers. Scarlettrols is licensed under **GPL-3.0-or-later**.

---

> **Disclaimer:** Scarlettrols is a community project and not an official app of Focusrite Audio Engineering Ltd. It is not affiliated with, endorsed by or supported by Focusrite. Focusrite and Scarlett are trademarks of Focusrite Audio Engineering Ltd.
