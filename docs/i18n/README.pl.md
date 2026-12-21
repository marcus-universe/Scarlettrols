<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Logo Scarlettrols">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mikser, routing, loopback i patchbay dla interfejsów Focusrite Scarlett, Clarett i Vocaster w systemie Linux.</b><br>
  Aplikacja w stylu Focusrite Control, która komunikuje się bezpośrednio ze sterownikiem ALSA w jądrze – bez roota i bez usługi w tle.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/pl/">Strona</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/pl/download">Pobieranie</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/pl/docs">Dokumentacja</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.ru.md">Русский</a> ·
  <b>Polski</b> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Mikser Scarlettrols w widoku Control 2">
</p>

## Funkcje

| Obszar | Zawartość |
|---|---|
| **Output Routing** | Każde wyjście Twojego interfejsu (monitor, line, słuchawki, S/PDIF, ADAT, loopback) z poziomem, wskaźnikiem, MUTE, DIM, STEREO i menu źródła: *Playback (DAW) · Wejście sprzętowe · Custom Mix · Wył.* |
| **Mixer** | Własne miksy z taką liczbą kanałów, jaką ma sprzętowy mikser (do 25 w 18i20 3rd Gen): panorama, suwak, wpisywanie w dB, mute/solo, wskaźnik poziomu; dwukrotne kliknięcie ustawia 0 dB |
| **Input Settings** | LINE/INST, AIR (w tym Presence + Drive), PAD, wzmocnienie, Autogain, SAFE, mute wejścia, 48V, Clock Source, stan synchronizacji, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Ponowne nagrywanie dowolnego miksu na wolnych kanałach przechwytywania (18i20 3rd Gen: PCM 9/10, pozostałe modele: ostatnia para; możliwe inne pary); pokazuje, gdzie kanały pojawiają się w PipeWire |
| **Patchbay** | Każde źródło i każdy cel jako gniazdo, każde połączenie jako kabel – przeciągnij, aby połączyć, kliknij dwukrotnie, aby rozłączyć; opcjonalnie z własnymi nazwami kanałów |
| **Dwa widoki** | *Classic* (jak Focusrite Control) i *Control 2* (nawigacja po lewej, kolumna Monitor po prawej) |
| **Presety i nazwy** | Zapisywanie/wczytywanie presetów; import nazw kanałów i stanów mute z pliku ustawień Focusrite Control (`.ff`) |
| **Streaming** | Rozmiar bufora PipeWire i Safe Mode bezpośrednio w aplikacji |
| **Motywy** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – wybór za pomocą kart podglądu |
| **Języki** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Zasobnik systemowy** | Zamknięcie chowa okno w zasobniku; zakończenie przez menu zasobnika (konfigurowalne) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="Patchbay z kablami między źródłami i celami">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Widok Classic Output Routing z kompaktowymi wyjściami">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="Sześć z dołączonych motywów">
</p>

## Obsługiwane interfejsy

| Wsparcie | Modele | Jądro |
|---|---|---|
| **Pełne** – routing, mikser, loopback, patchbay, wejścia | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB i Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ i [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **Podstawowe** – wejścia, direct monitor, mały mikser | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, bez edytora DSP) | patrz po lewej |
| **Nieobsługiwane** | Scarlett 1st Gen (inny sterownik – użyj [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)); modele bez programowego miksera działają bez żadnej aplikacji | – |

Przetestowano na sprzęcie: **Scarlett 18i20 3rd Gen**. Wszystkie pozostałe modele są zaimplementowane na podstawie kontrolek sterownika i przetestowane na stanach demo każdego modelu – [zgłoszenia](https://github.com/marcus-universe/Scarlettrols/issues) są mile widziane. Jeśli podłączonych jest kilka interfejsów Focusrite, używany jest pierwszy.

## Instalacja

Każde [wydanie](https://github.com/marcus-universe/Scarlettrols/releases) zawiera pakiety dla Debiana/Ubuntu (`.deb`), Fedory/openSUSE (`.rpm`), **Arch Linuksa** (`.pkg.tar.zst`, natywny – FUSE nie jest potrzebny) oraz AppImage. [Strona pobierania](https://marcus-universe.github.io/Scarlettrols/pl/download) pokazuje polecenie dla Twojej dystrybucji.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (nie ma w AUR):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# albo zbuduj go samodzielnie
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**Wymagania:** Linux x86_64, WebKitGTK 4.1 oraz wersja jądra z powyższej tabeli (jądra starsze niż 6.7 wymagają `options snd_usb_audio device_setup=1` w `/etc/modprobe.d/`). Zalecany jest PipeWire; dla Loopback użyj profilu **Pro Audio**.

### Budowanie ze źródeł

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # pakiety w src-tauri/target/release/bundle/
```

Zależności budowania Tauri 2 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) są wymienione dla każdej dystrybucji na [stronie pobierania](https://marcus-universe.github.io/Scarlettrols/pl/download).

## Obsługa

| Uruchomienie | Działanie |
|---|---|
| `scarlettrols` | na żywo: odczytuje i zapisuje ustawienia interfejsu |
| `scarlettrols --read-only` | odczytuje na żywo, odmawia każdego zapisu |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | demo bez sprzętu (dowolny dołączony model, zob. `demo/`) |
| `scarlettrols --demo-file <alsactl.state>` | pracuje tylko na zapisanym pliku stanu, bez sprzętu |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | opcje uruchamiania |

Zmienna środowiskowa: `SCARLETTROLS_MODE=demo|read-only`. Klawiatura: `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` Ustawienia.

Sprzęt nie potrafi zapamiętać mute/solo, widoku stereo/mono, kanałów Loopback ani nazw kanałów; są one zapisywane w `~/.config/scarlettrols/state.json`. Ustawienia aplikacji znajdują się obok, w `settings.json`. Wszystko inne zapamiętuje sam interfejs i pozostaje to zachowane także bez aplikacji.

### Loopback i PipeWire

Loopback to para kanałów przechwytywania PCM, która zamiast wejścia otrzymuje miks. To, co PipeWire z tego pokaże, zależy od profilu karty:

- **Pro Audio** (zalecany): każdy kanał przechwytywania jako `AUX0…` (PCM n = `AUX(n-1)`; w 18i20 3rd Gen Loopback na PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM): urządzenia z nazwami; w 18i20 3rd Gen brakuje kanałów 9/10 – wtedy ustaw Loopback na 13/14 (ADAT), 11/12 (S/PDIF) lub 19/20.

## Rozwój

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # interfejs bez sprzętu
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # testy modelu dla każdego modelu (pan law, miksy, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # testy parsera
bun tauri build --no-bundle                # binarka release
```

Po dodaniu stanu demo uruchom `cargo test -- --ignored export_fixture` w `src-tauri`; zapisuje ono fixtures testowe.

Przed testami na prawdziwym sprzęcie zapisz stan urządzenia, a potem go przywróć:

```sh
alsactl --file ~/scarlett-backup.state store USB    # zapisz
alsactl --file ~/scarlett-backup.state restore USB  # przywróć
```

Zasady dla współtwórców i agentów programistycznych znajdują się w [AGENTS.md](../../AGENTS.md). Strona internetowa jest w [`site/`](../../site/).

## Podziękowania i licencja

Wiedza o kontrolkach sterownika oraz stany demo w `demo/` pochodzą z [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) autorstwa Geoffreya D. Bennetta (GPL-3.0-or-later), który napisał także sterowniki jądra Scarlett2 i FCP. Scarlettrols jest udostępniany na licencji **GPL-3.0-or-later**.

---

> **Uwaga:** Scarlettrols to projekt społeczności, a nie oficjalna aplikacja Focusrite Audio Engineering Ltd. Nie jest powiązany z Focusrite i nie jest przez Focusrite wspierany ani rekomendowany. Focusrite i Scarlett są znakami towarowymi Focusrite Audio Engineering Ltd.
