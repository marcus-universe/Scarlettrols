<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Логотип Scarlettrols">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Микшер, маршрутизация, Loopback и Patchbay для Focusrite Scarlett 18i20 (3rd Gen) в Linux.</b><br>
  Приложение в духе Focusrite Control, которое напрямую работает с драйвером ALSA в ядре – без root и без фоновой службы.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/ru/">Сайт</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/ru/download">Скачать</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/ru/docs">Документация</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.es.md">Español</a> ·
  <b>Русский</b> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Микшер Scarlettrols в режиме Control 2">
</p>

## Возможности

| Раздел | Описание |
|---|---|
| **Output Routing** | Каждый выход (Monitor 1-2, Line 3-4 … 9-10, S/PDIF, ADAT, Loopback) с уровнем, индикатором, MUTE, DIM, STEREO и меню источника: *Playback (DAW) · Аппаратный вход · Custom Mix · Выкл.* |
| **Mixer** | Собственные миксы до 25 каналов: панорама, фейдер, ввод в дБ, mute/solo, индикатор уровня; двойной щелчок сбрасывает на 0 дБ |
| **Input Settings** | LINE/INST, AIR, PAD, 48V по группам, Clock Source, статус синхронизации, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Повторная запись любого микса на свободные каналы захвата (по умолчанию PCM 9/10, возможны другие пары); показывает, где каналы появляются в PipeWire |
| **Patchbay** | Каждый источник и каждый приёмник – гнездо, каждое соединение – кабель: перетащите, чтобы соединить, двойной щелчок – разъединить; по желанию с собственными именами каналов |
| **Два режима** | *Classic* (как в Focusrite Control) и *Control 2* (навигация слева, колонка Monitor справа) |
| **Пресеты и имена** | Сохранение и загрузка пресетов; импорт имён каналов и состояний mute из файла настроек Focusrite Control (`.ff`) |
| **Streaming** | Размер буфера PipeWire и Safe Mode прямо в приложении |
| **Темы** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – выбор через карточки предпросмотра |
| **Языки** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Трей** | Закрытие скрывает окно в трей; выход – через меню трея (настраивается) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="Patchbay с кабелями между источниками и приёмниками">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Режим Classic: Output Routing с компактными выходами">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="Шесть из встроенных тем">
</p>

## Установка

Пакеты для Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`) и AppImage прикреплены к каждому [релизу](https://github.com/marcus-universe/Scarlettrols/releases). На [странице загрузки](https://marcus-universe.github.io/Scarlettrols/ru/download) показана команда для вашего дистрибутива.

**Требования:** Linux x86_64, WebKitGTK 4.1, Linux 6.7 или новее (драйвер микшера Scarlett2 включён по умолчанию; для более старых ядер нужна строка `options snd_usb_audio device_setup=1` в `/etc/modprobe.d/`). Рекомендуется PipeWire; для Loopback используйте профиль **Pro Audio**.

### Сборка из исходников

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # пакеты в src-tauri/target/release/bundle/
```

Зависимости сборки Tauri 2 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) для каждого дистрибутива перечислены на [странице загрузки](https://marcus-universe.github.io/Scarlettrols/ru/download).

## Использование

| Запуск | Действие |
|---|---|
| `scarlettrols` | в реальном времени: читает и записывает настройки интерфейса |
| `scarlettrols --read-only` | читает в реальном времени, любая запись запрещена |
| `scarlettrols --demo-file <alsactl.state>` | работает только с сохранённым файлом состояния, без оборудования |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | параметры запуска |

Переменная окружения: `SCARLETTROLS_MODE=demo|read-only`. Клавиатура: `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` Настройки.

Mute/solo, стерео/моно-вид, каналы Loopback и имена каналов устройство хранить не умеет; они лежат в `~/.config/scarlettrols/state.json`. Настройки приложения находятся рядом, в `settings.json`. Всё остальное интерфейс хранит сам, и это сохраняется даже без приложения.

### Loopback и PipeWire

Loopback – это пара каналов захвата PCM, на которую вместо входа подаётся микс. Что именно покажет PipeWire, зависит от профиля карты:

- **Pro Audio** (рекомендуется): все 20 каналов как `AUX0…AUX19` (PCM n = `AUX(n-1)`, Loopback на PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM): устройства с именами, но каналов 9/10 нет – тогда назначьте Loopback на 13/14 (ADAT), 11/12 (S/PDIF) или 19/20.

## Разработка

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # интерфейс без оборудования
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # тесты модели (pan law, миксы, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # тесты парсера
bun tauri build --no-bundle                # релизный бинарный файл
```

Перед тестами на реальном оборудовании сохраните состояние устройства, а после восстановите его:

```sh
alsactl --file ~/scarlett-backup.state store USB    # сохранить
alsactl --file ~/scarlett-backup.state restore USB  # восстановить
```

Правила для участников и агентов-программистов описаны в [AGENTS.md](../../AGENTS.md). Сайт находится в [`site/`](../../site/).

## Благодарности и лицензия

Сведения об элементах управления драйвера взяты из [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) Джеффри Д. Беннетта (Geoffrey D. Bennett). Лицензия: **GPL-3.0-or-later**.

---

> **Примечание:** Scarlettrols – проект сообщества, а не официальное приложение Focusrite Audio Engineering Ltd. Он никак не связан с Focusrite и не поддерживается и не одобряется Focusrite. Focusrite и Scarlett являются товарными знаками Focusrite Audio Engineering Ltd.
