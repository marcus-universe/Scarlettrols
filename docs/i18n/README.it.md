<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Logo di Scarlettrols">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mixer, routing, loopback e patchbay per le interfacce Focusrite Scarlett, Clarett e Vocaster su Linux.</b><br>
  Un'app nello stile di Focusrite Control che comunica direttamente con il driver ALSA del kernel – senza root, senza servizio in background.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/it/">Sito web</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/it/download">Download</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/it/docs">Documentazione</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <b>Italiano</b> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Mixer di Scarlettrols nella vista Control 2">
</p>

## Funzionalità

| Area | Contenuto |
|---|---|
| **Output Routing** | Ogni uscita della tua interfaccia (monitor, line, cuffie, S/PDIF, ADAT, loopback) con livello, meter, MUTE, DIM, STEREO e menu della sorgente: *Playback (DAW) · Ingresso hardware · Custom Mix · Off* |
| **Mixer** | Mix personalizzati con tutti i canali del mixer hardware (fino a 25 sulla 18i20 3rd Gen): panoramica, fader, inserimento in dB, mute/solo, indicatore di livello; il doppio clic riporta a 0 dB |
| **Input Settings** | LINE/INST, AIR (incl. Presence + Drive), PAD, gain, Autogain, SAFE, mute dell'ingresso, 48V, Clock Source, stato di sincronizzazione, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Registrare di nuovo qualsiasi mix su canali di cattura liberi (18i20 3rd Gen: PCM 9/10, altri modelli: l'ultima coppia; altre coppie possibili); mostra dove compaiono i canali in PipeWire |
| **Patchbay** | Ogni sorgente e ogni destinazione come presa, ogni connessione come cavo – trascina per collegare, doppio clic per scollegare, con nomi di canale personalizzati a scelta |
| **Due viste** | *Classic* (come Focusrite Control) e *Control 2* (navigazione a sinistra, colonna Monitor a destra) |
| **Preset e nomi** | Salvare/caricare preset; importare nomi dei canali e stati di mute da un file di configurazione di Focusrite Control (`.ff`) |
| **Streaming** | Dimensione del buffer di PipeWire e Safe Mode direttamente nell'app |
| **Temi** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – selezione tramite schede di anteprima |
| **Lingue** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Area di notifica** | Chiudere la finestra la nasconde nell'area di notifica; si esce dal menu dell'icona (configurabile) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="Patchbay con cavi tra sorgenti e destinazioni">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Vista Classic Output Routing con uscite compatte">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="Sei dei temi inclusi">
</p>

## Interfacce supportate

| Supporto | Modelli | Kernel |
|---|---|---|
| **Completo** – routing, mixer, loopback, patchbay, ingressi | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB e Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ e [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **Base** – ingressi, direct monitor, piccolo mixer | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, nessun editor DSP) | vedi a sinistra |
| **Non supportate** | Scarlett 1st Gen (driver diverso – usa [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)); i modelli senza mixer software funzionano senza alcuna app | – |

Testato su hardware: **Scarlett 18i20 3rd Gen**. Tutti gli altri modelli sono implementati a partire dai controlli del driver e testati con gli stati demo di ogni modello – i [report](https://github.com/marcus-universe/Scarlettrols/issues) sono benvenuti. Se sono collegate più interfacce Focusrite, viene usata la prima.

## Installazione

Ogni [release](https://github.com/marcus-universe/Scarlettrols/releases) include pacchetti per Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`), **Arch Linux** (`.pkg.tar.zst`, nativo – senza FUSE) e un AppImage. La [pagina di download](https://marcus-universe.github.io/Scarlettrols/it/download) mostra il comando per la tua distribuzione.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (non nell'AUR):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# oppure compilalo tu stesso
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**Requisiti:** Linux x86_64, WebKitGTK 4.1 e la versione del kernel indicata nella tabella sopra (i kernel precedenti alla 6.7 richiedono `options snd_usb_audio device_setup=1` in `/etc/modprobe.d/`). Si consiglia PipeWire; per il Loopback usa il profilo **Pro Audio**.

### Compilare dal sorgente

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # pacchetti in src-tauri/target/release/bundle/
```

Le dipendenze di compilazione di Tauri 2 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) sono elencate per distribuzione nella [pagina di download](https://marcus-universe.github.io/Scarlettrols/it/download).

## Utilizzo

| Avvio | Effetto |
|---|---|
| `scarlettrols` | live: legge e scrive sull'interfaccia |
| `scarlettrols --read-only` | legge live, rifiuta qualsiasi scrittura |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | demo senza hardware (qualsiasi modello incluso, vedi `demo/`) |
| `scarlettrols --demo-file <alsactl.state>` | lavora solo su un file di stato salvato, senza hardware |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | opzioni di avvio |

Variabile d'ambiente: `SCARLETTROLS_MODE=demo|read-only`. Tastiera: `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` Impostazioni.

L'hardware non può memorizzare mute/solo, la vista stereo/mono, i canali Loopback e i nomi dei canali; vengono salvati in `~/.config/scarlettrols/state.json`. Le impostazioni dell'app si trovano accanto, in `settings.json`. Tutto il resto viene memorizzato dall'interfaccia stessa e rimane anche senza l'app.

### Loopback e PipeWire

Un Loopback è una coppia di canali di cattura PCM che riceve un mix al posto di un ingresso. Ciò che PipeWire ne mostra dipende dal profilo della scheda:

- **Pro Audio** (consigliato): ogni canale di cattura come `AUX0…` (PCM n = `AUX(n-1)`; sulla 18i20 3rd Gen il Loopback su PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM): dispositivi con nome; sulla 18i20 3rd Gen i canali 9/10 mancano – in tal caso imposta il Loopback su 13/14 (ADAT), 11/12 (S/PDIF) o 19/20.

## Sviluppo

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # interfaccia senza hardware
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # test del modello per ogni modello (pan law, mix, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # test del parser
bun tauri build --no-bundle                # binario di release
```

Dopo aver aggiunto uno stato demo, esegui `cargo test -- --ignored export_fixture` in `src-tauri`; scrive le fixture di test.

Prima di testare su hardware reale, salva lo stato del dispositivo e ripristinalo in seguito:

```sh
alsactl --file ~/scarlett-backup.state store USB    # salvare
alsactl --file ~/scarlett-backup.state restore USB  # ripristinare
```

Le regole per i contributori e gli agenti di coding si trovano in [AGENTS.md](../../AGENTS.md). Il sito web si trova in [`site/`](../../site/).

## Ringraziamenti e licenza

La conoscenza dei controlli del driver e gli stati demo in `demo/` provengono da [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) di Geoffrey D. Bennett (GPL-3.0-or-later), che ha scritto anche i driver del kernel Scarlett2 e FCP. Scarlettrols è distribuito con licenza **GPL-3.0-or-later**.

---

> **Avvertenza:** Scarlettrols è un progetto della community e non un'app ufficiale di Focusrite Audio Engineering Ltd. Non è affiliato a Focusrite e non è supportato né approvato da Focusrite. Focusrite e Scarlett sono marchi di Focusrite Audio Engineering Ltd.
