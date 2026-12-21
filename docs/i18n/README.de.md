<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Scarlettrols-Logo">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mixer, Routing, Loopback und Patchbay für das Focusrite Scarlett 18i20 (3rd Gen) unter Linux.</b><br>
  Eine App im Stil von Focusrite Control, die direkt mit dem ALSA-Treiber des Kernels spricht – ohne Root, ohne Hintergrunddienst.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/de/">Webseite</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/de/download">Download</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/de/docs">Doku</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <b>Deutsch</b> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Mixer von Scarlettrols in der Ansicht Control 2">
</p>

## Funktionen

| Bereich | Inhalt |
|---|---|
| **Output Routing** | Jeder Ausgang (Monitor 1-2, Line 3-4 … 9-10, S/PDIF, ADAT, Loopback) mit Pegel, Meter, MUTE, DIM, STEREO und Quellen-Menü: *Playback (DAW) · Hardware-Eingang · Custom Mix · Aus* |
| **Mixer** | Eigene Mixe mit bis zu 25 Kanälen: Panorama, Fader, dB-Eingabe, Mute/Solo, Pegelanzeige; Doppelklick setzt auf 0 dB |
| **Input Settings** | LINE/INST, AIR, PAD, 48V je Gruppe, Clock Source, Sync-Status, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Jeden Mix über freie Aufnahmekanäle wieder aufnehmen (Standard PCM 9/10, weitere Paare möglich); zeigt, wo die Kanäle in PipeWire erscheinen |
| **Patchbay** | Jede Quelle und jedes Ziel als Buchse, jede Verbindung als Kabel – ziehen zum Verbinden, Doppelklick zum Trennen, wahlweise mit eigenen Kanalnamen |
| **Zwei Ansichten** | *Classic* (wie Focusrite Control) und *Control 2* (Navigation links, Monitor-Spalte rechts) |
| **Presets und Namen** | Presets speichern/laden; Kanalnamen und Mute-Zustände aus einer Focusrite-Control-Setup-Datei (`.ff`) importieren |
| **Streaming** | PipeWire-Buffer-Size und Safe Mode direkt in der App |
| **Themes** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – Auswahl über Vorschaukarten |
| **Sprachen** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Tray** | Schließen versteckt das Fenster im Tray; beendet wird über das Tray-Menü (einstellbar) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="Patchbay mit Kabeln zwischen Quellen und Zielen">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Classic-Ansicht Output Routing mit kompakten Ausgängen">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="Sechs der enthaltenen Themes">
</p>

## Installation

Pakete für Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`) und ein AppImage hängen an jedem [Release](https://github.com/marcus-universe/Scarlettrols/releases). Die [Download-Seite](https://marcus-universe.github.io/Scarlettrols/de/download) zeigt den Befehl für deine Distribution.

**Voraussetzungen:** x86_64-Linux, WebKitGTK 4.1, Linux 6.7 oder neuer (der Scarlett2-Mixer-Treiber ist standardmäßig aktiv; ältere Kernel brauchen `options snd_usb_audio device_setup=1` in `/etc/modprobe.d/`). PipeWire wird empfohlen; für Loopback das Profil **Pro Audio** verwenden.

### Aus dem Quellcode bauen

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # Pakete in src-tauri/target/release/bundle/
```

Die Build-Abhängigkeiten von Tauri 2 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) stehen je Distribution auf der [Download-Seite](https://marcus-universe.github.io/Scarlettrols/de/download).

## Bedienung

| Start | Wirkung |
|---|---|
| `scarlettrols` | live: liest und schreibt das Interface |
| `scarlettrols --read-only` | liest live, verweigert jeden Schreibzugriff |
| `scarlettrols --demo-file <alsactl.state>` | arbeitet nur auf einer gespeicherten Zustandsdatei, ohne Hardware |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | Startoptionen |

Umgebungsvariable: `SCARLETTROLS_MODE=demo|read-only`. Tastatur: `Strg+1` Inputs · `Strg+2` Routing · `Strg+3` Patchbay · `Strg+4` Mixer · `Strg+,` Einstellungen.

Mute/Solo, Stereo/Mono-Ansicht, Loopback-Kanäle und Kanalnamen kann die Hardware nicht speichern; sie liegen in `~/.config/scarlettrols/state.json`. App-Einstellungen stehen daneben in `settings.json`. Alles andere speichert das Interface selbst, es bleibt auch ohne die App erhalten.

### Loopback und PipeWire

Ein Loopback ist ein Paar PCM-Aufnahmekanäle, das statt eines Eingangs einen Mix bekommt. Was PipeWire davon zeigt, hängt vom Kartenprofil ab:

- **Pro Audio** (empfohlen): alle 20 Kanäle als `AUX0…AUX19` (PCM n = `AUX(n-1)`, Loopback auf PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM): benannte Geräte, aber die Kanäle 9/10 fehlen – den Loopback dann auf 13/14 (ADAT), 11/12 (S/PDIF) oder 19/20 legen.

## Entwicklung

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # Oberfläche ohne Hardware
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # Modell-Tests (Pan-Law, Mixe, Loopback, Patchbay, i18n)
cd src-tauri && cargo test                 # Parser-Tests
bun tauri build --no-bundle                # Release-Binary
```

Vor Tests an echter Hardware den Gerätezustand sichern und danach zurückspielen:

```sh
alsactl --file ~/scarlett-backup.state store USB    # sichern
alsactl --file ~/scarlett-backup.state restore USB  # zurückspielen
```

Regeln für Mitwirkende und Coding-Agenten stehen in [AGENTS.md](../../AGENTS.md). Die Webseite liegt in [`site/`](../../site/).

## Danksagung und Lizenz

Das Wissen über die Treiber-Controls stammt aus [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) von Geoffrey D. Bennett. Lizenz: **GPL-3.0-or-later**.

---

> **Hinweis:** Scarlettrols ist ein Community-Projekt und keine offizielle App von Focusrite Audio Engineering Ltd. Es steht in keiner Verbindung zu Focusrite und wird von Focusrite weder unterstützt noch empfohlen. Focusrite und Scarlett sind Marken der Focusrite Audio Engineering Ltd.
