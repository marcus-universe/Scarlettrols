<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Logotipo de Scarlettrols">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mezclador, enrutamiento, loopback y patchbay para interfaces Focusrite Scarlett, Clarett y Vocaster en Linux.</b><br>
  Una aplicación al estilo de Focusrite Control que habla directamente con el controlador ALSA del kernel, sin root y sin servicio en segundo plano.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/es/">Sitio web</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/es/download">Descarga</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/es/docs">Documentación</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <b>Español</b> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Mezclador de Scarlettrols en la vista Control 2">
</p>

## Funciones

| Área | Contenido |
|---|---|
| **Output Routing** | Cada salida de tu interfaz (monitor, line, auriculares, S/PDIF, ADAT, loopback) con nivel, medidor, MUTE, DIM, STEREO y menú de fuente: *Playback (DAW) · Entrada de hardware · Custom Mix · Off* |
| **Mixer** | Mezclas propias con tantos canales como tenga el mezclador de hardware (hasta 25 en la 18i20 3rd Gen): panorama, fader, entrada en dB, mute/solo, indicador de nivel; el doble clic restablece a 0 dB |
| **Input Settings** | LINE/INST, AIR (incl. Presence + Drive), PAD, ganancia, Autogain, SAFE, mute de entrada, 48V, Clock Source, estado de sincronización, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Volver a grabar cualquier mezcla en canales de captura libres (18i20 3rd Gen: PCM 9/10, otros modelos: el último par; otros pares posibles); muestra dónde aparecen los canales en PipeWire |
| **Patchbay** | Cada fuente y cada destino como conector, cada conexión como cable: arrastra para conectar, doble clic para desconectar, con nombres de canal personalizados si se desea |
| **Dos vistas** | *Classic* (como Focusrite Control) y *Control 2* (navegación a la izquierda, columna Monitor a la derecha) |
| **Presets y nombres** | Guardar/cargar presets; importar nombres de canal y estados de mute desde un archivo de configuración de Focusrite Control (`.ff`) |
| **Streaming** | Tamaño de búfer de PipeWire y Safe Mode directamente en la aplicación |
| **Temas** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4): selección mediante tarjetas de vista previa |
| **Idiomas** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Bandeja del sistema** | Al cerrar, la ventana se oculta en la bandeja; se sale desde el menú de la bandeja (configurable) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="Patchbay con cables entre fuentes y destinos">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Vista Classic de Output Routing con salidas compactas">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="Seis de los temas incluidos">
</p>

## Interfaces compatibles

| Compatibilidad | Modelos | Kernel |
|---|---|---|
| **Completa** – enrutamiento, mezclador, loopback, patchbay, entradas | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB y Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ y [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **Básica** – entradas, monitorización directa, mezclador pequeño | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, sin editor DSP) | ver a la izquierda |
| **No compatibles** | Scarlett 1st Gen (otro controlador – usa [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)); los modelos sin mezclador por software funcionan sin ninguna aplicación | – |

Probado en hardware: **Scarlett 18i20 3rd Gen**. Todos los demás modelos están implementados a partir de los controles del controlador y probados con los estados de demostración de cada modelo; los [informes](https://github.com/marcus-universe/Scarlettrols/issues) son bienvenidos. Si hay varias interfaces Focusrite conectadas, se usa la primera.

## Instalación

Cada [release](https://github.com/marcus-universe/Scarlettrols/releases) incluye paquetes para Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`), **Arch Linux** (`.pkg.tar.zst`, nativo, sin FUSE) y un AppImage. La [página de descarga](https://marcus-universe.github.io/Scarlettrols/es/download) muestra el comando para tu distribución.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (no está en el AUR):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# o compílalo tú mismo
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**Requisitos:** Linux x86_64, WebKitGTK 4.1 y la versión del kernel indicada en la tabla anterior (los kernels anteriores a 6.7 necesitan `options snd_usb_audio device_setup=1` en `/etc/modprobe.d/`). Se recomienda PipeWire; para Loopback usa el perfil **Pro Audio**.

### Compilar desde el código fuente

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # paquetes en src-tauri/target/release/bundle/
```

Las dependencias de compilación de Tauri 2 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) figuran por distribución en la [página de descarga](https://marcus-universe.github.io/Scarlettrols/es/download).

## Uso

| Inicio | Efecto |
|---|---|
| `scarlettrols` | en vivo: lee y escribe en la interfaz |
| `scarlettrols --read-only` | lee en vivo, rechaza cualquier escritura |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | demo sin hardware (cualquier modelo incluido, véase `demo/`) |
| `scarlettrols --demo-file <alsactl.state>` | trabaja solo sobre un archivo de estado guardado, sin hardware |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | opciones de inicio |

Variable de entorno: `SCARLETTROLS_MODE=demo|read-only`. Teclado: `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` Ajustes.

El hardware no puede guardar mute/solo, la vista estéreo/mono, los canales de Loopback ni los nombres de canal; se almacenan en `~/.config/scarlettrols/state.json`. Los ajustes de la aplicación están junto a él, en `settings.json`. Todo lo demás lo guarda la propia interfaz y se conserva incluso sin la aplicación.

### Loopback y PipeWire

Un Loopback es un par de canales de captura PCM que recibe una mezcla en lugar de una entrada. Lo que PipeWire muestra depende del perfil de la tarjeta:

- **Pro Audio** (recomendado): cada canal de captura como `AUX0…` (PCM n = `AUX(n-1)`; en la 18i20 3rd Gen, el Loopback en PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM): dispositivos con nombre; en la 18i20 3rd Gen faltan los canales 9/10; en ese caso coloca el Loopback en 13/14 (ADAT), 11/12 (S/PDIF) o 19/20.

## Desarrollo

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # interfaz sin hardware
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # pruebas del modelo para cada modelo (pan law, mezclas, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # pruebas del parser
bun tauri build --no-bundle                # binario de release
```

Tras añadir un estado de demostración, ejecuta `cargo test -- --ignored export_fixture` en `src-tauri`; escribe los fixtures de prueba.

Antes de probar con hardware real, guarda el estado del dispositivo y restáuralo después:

```sh
alsactl --file ~/scarlett-backup.state store USB    # guardar
alsactl --file ~/scarlett-backup.state restore USB  # restaurar
```

Las reglas para colaboradores y agentes de programación están en [AGENTS.md](../../AGENTS.md). El sitio web está en [`site/`](../../site/).

## Agradecimientos y licencia

El conocimiento sobre los controles del controlador y los estados de demostración de `demo/` proceden de [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) de Geoffrey D. Bennett (GPL-3.0-or-later), que también escribió los controladores de kernel Scarlett2 y FCP. Scarlettrols se distribuye bajo **GPL-3.0-or-later**.

---

> **Aviso:** Scarlettrols es un proyecto de la comunidad y no una aplicación oficial de Focusrite Audio Engineering Ltd. No tiene ninguna relación con Focusrite y Focusrite ni lo respalda ni lo recomienda. Focusrite y Scarlett son marcas de Focusrite Audio Engineering Ltd.
