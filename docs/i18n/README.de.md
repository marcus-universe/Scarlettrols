<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Scarlettrols-Logo">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mixer, Routing, Loopback und Patchbay für Focusrite Scarlett, Clarett und Vocaster Interfaces unter Linux.</b><br>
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
| **Output Routing** | Jeder Ausgang deines Interfaces (Monitor, Line, Kopfhörer, S/PDIF, ADAT, Loopback) mit Pegel, Meter, MUTE, DIM, STEREO und Quellen-Menü: *Playback (DAW) · Hardware-Eingang · Custom Mix · Aus* |
| **Mixer** | Eigene Mixe mit so vielen Kanälen, wie der Hardware-Mixer hat (bis zu 25 beim 18i20 3rd Gen): Panorama, Fader, dB-Eingabe, Mute/Solo, Pegelanzeige; Doppelklick setzt auf 0 dB |
| **Input Settings** | LINE/INST, AIR (inkl. Presence + Drive), PAD, Gain, Autogain, SAFE, Eingangs-Mute, 48V, Clock Source, Sync-Status, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Jeden Mix über freie Aufnahmekanäle wieder aufnehmen (18i20 3rd Gen: PCM 9/10, andere: das letzte Paar; weitere Paare möglich); zeigt, wo die Kanäle in PipeWire erscheinen |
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

## Unterstützte Interfaces

| Unterstützung | Modelle | Kernel |
|---|---|---|
| **Voll** – Routing, Mixer, Loopback, Patchbay, Eingänge | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB und Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ und [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **Basis** – Eingänge, Direct Monitor, kleiner Mixer | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, kein DSP-Editor) | siehe links |
| **Nicht unterstützt** | Scarlett 1st Gen (anderer Treiber – nutze [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)); Modelle ohne Software-Mixer funktionieren ohne jede App | – |

Auf Hardware getestet: **Scarlett 18i20 3rd Gen**. Alle anderen Modelle sind anhand der Treiber-Controls implementiert und mit den Demo-Zuständen jedes Modells getestet – [Rückmeldungen](https://github.com/marcus-universe/Scarlettrols/issues) sind willkommen. Sind mehrere Focusrite-Interfaces angeschlossen, wird das erste verwendet.

## Installation

Jedes [Release](https://github.com/marcus-universe/Scarlettrols/releases) enthält Pakete für Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`), **Arch Linux** (`.pkg.tar.zst`, nativ – kein FUSE nötig) und ein AppImage. Die [Download-Seite](https://marcus-universe.github.io/Scarlettrols/de/download) zeigt den Befehl für deine Distribution.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (nicht im AUR):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# oder selbst bauen
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**Voraussetzungen:** x86_64-Linux, WebKitGTK 4.1 und die Kernel-Version aus der Tabelle oben (Kernel vor 6.7 brauchen `options snd_usb_audio device_setup=1` in `/etc/modprobe.d/`). PipeWire wird empfohlen; für Loopback das Profil **Pro Audio** verwenden.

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
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | Demo ohne Hardware (jedes mitgelieferte Modell, siehe `demo/`) |
| `scarlettrols --demo-file <alsactl.state>` | arbeitet nur auf einer gespeicherten Zustandsdatei, ohne Hardware |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | Startoptionen |

Umgebungsvariable: `SCARLETTROLS_MODE=demo|read-only`. Tastatur: `Strg+1` Inputs · `Strg+2` Routing · `Strg+3` Patchbay · `Strg+4` Mixer · `Strg+,` Einstellungen.

Mute/Solo, Stereo/Mono-Ansicht, Loopback-Kanäle und Kanalnamen kann die Hardware nicht speichern; sie liegen in `~/.config/scarlettrols/state.json`. App-Einstellungen stehen daneben in `settings.json`. Alles andere speichert das Interface selbst, es bleibt auch ohne die App erhalten.

### Loopback und PipeWire

Ein Loopback ist ein Paar PCM-Aufnahmekanäle, das statt eines Eingangs einen Mix bekommt. Was PipeWire davon zeigt, hängt vom Kartenprofil ab:

- **Pro Audio** (empfohlen): jeder Aufnahmekanal als `AUX0…` (PCM n = `AUX(n-1)`; beim 18i20 3rd Gen ist der Loopback auf PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM): benannte Geräte; beim 18i20 3rd Gen fehlen die Kanäle 9/10 – den Loopback dann auf 13/14 (ADAT), 11/12 (S/PDIF) oder 19/20 legen.

## Entwicklung

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # Oberfläche ohne Hardware
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # Modell-Tests für jedes Modell (Pan-Law, Mixe, Loopback, Patchbay, i18n)
cd src-tauri && cargo test                 # Parser-Tests
bun tauri build --no-bundle                # Release-Binary
```

Führe nach dem Hinzufügen eines Demo-Zustands `cargo test -- --ignored export_fixture` in `src-tauri` aus; das schreibt die Test-Fixtures.

Vor Tests an echter Hardware den Gerätezustand sichern und danach zurückspielen:

```sh
alsactl --file ~/scarlett-backup.state store USB    # sichern
alsactl --file ~/scarlett-backup.state restore USB  # zurückspielen
```

Regeln für Mitwirkende und Coding-Agenten stehen in [AGENTS.md](../../AGENTS.md). Die Webseite liegt in [`site/`](../../site/).

## Danksagung und Lizenz

Das Wissen über die Treiber-Controls und die Demo-Zustände in `demo/` stammen aus [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) von Geoffrey D. Bennett (GPL-3.0-or-later), der auch die Scarlett2- und FCP-Kernel-Treiber geschrieben hat. Scarlettrols steht unter **GPL-3.0-or-later**.

---

> **Hinweis:** Scarlettrols ist ein Community-Projekt und keine offizielle App von Focusrite Audio Engineering Ltd. Es steht in keiner Verbindung zu Focusrite und wird von Focusrite weder unterstützt noch empfohlen. Focusrite und Scarlett sind Marken der Focusrite Audio Engineering Ltd.
