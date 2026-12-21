<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Scarlettrols 로고">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Linux에서 Focusrite Scarlett, Clarett, Vocaster 인터페이스를 위한 믹서, 라우팅, Loopback, Patchbay.</b><br>
  커널의 ALSA 드라이버와 직접 통신하는 Focusrite Control 스타일의 앱입니다. root 권한도, 백그라운드 서비스도 필요 없습니다.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/ko/">웹사이트</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/ko/download">다운로드</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/ko/docs">문서</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ja.md">日本語</a> ·
  <b>한국어</b> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Control 2 보기의 Scarlettrols 믹서">
</p>

## 기능

| 영역 | 내용 |
|---|---|
| **Output Routing** | 인터페이스의 모든 출력 (monitor, line, 헤드폰, S/PDIF, ADAT, loopback)에 레벨, 미터, MUTE, DIM, STEREO, 소스 메뉴 제공: *Playback (DAW) · 하드웨어 입력 · Custom Mix · 끔* |
| **Mixer** | 하드웨어 믹서가 가진 채널 수만큼의 사용자 믹스 (18i20 3rd Gen에서는 최대 25채널): 팬, 페이더, dB 입력, 뮤트/솔로, 레벨 표시. 더블 클릭하면 0 dB로 돌아갑니다 |
| **Input Settings** | LINE/INST, AIR (Presence + Drive 포함), PAD, 게인, Autogain, SAFE, 입력 뮤트, 48V, Clock Source, 동기화 상태, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | 원하는 믹스를 비어 있는 캡처 채널에 다시 녹음 (18i20 3rd Gen은 PCM 9/10, 그 밖의 모델은 마지막 쌍. 다른 쌍도 가능). PipeWire에서 채널이 어디에 나타나는지도 보여 줍니다 |
| **Patchbay** | 모든 소스와 대상을 잭으로, 모든 연결을 케이블로 표시. 드래그하여 연결하고 더블 클릭으로 해제하며, 원하면 사용자 지정 채널 이름도 쓸 수 있습니다 |
| **두 가지 보기** | *Classic* (Focusrite Control과 동일)과 *Control 2* (왼쪽 내비게이션, 오른쪽 Monitor 열) |
| **프리셋과 이름** | 프리셋 저장/불러오기. Focusrite Control 설정 파일 (`.ff`)에서 채널 이름과 뮤트 상태 가져오기 |
| **Streaming** | PipeWire 버퍼 크기와 Safe Mode를 앱에서 바로 설정 |
| **테마** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – 미리보기 카드로 선택 |
| **언어** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **트레이** | 창을 닫으면 트레이로 숨겨지며, 종료는 트레이 메뉴에서 합니다 (설정 가능) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="소스와 대상 사이를 케이블로 연결한 Patchbay">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="간결한 출력을 보여 주는 Classic 보기의 Output Routing">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="포함된 테마 중 여섯 가지">
</p>

## 지원 인터페이스

| 지원 | 모델 | 커널 |
|---|---|---|
| **전체 지원** – 라우팅, 믹서, loopback, patchbay, 입력 | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB 및 Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ 및 [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **기본 지원** – 입력, 다이렉트 모니터, 소형 믹서 | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, DSP 에디터 없음) | 왼쪽 참조 |
| **지원하지 않음** | Scarlett 1st Gen (드라이버가 다릅니다 – [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) 사용). 소프트웨어 믹서가 없는 모델은 앱 없이도 동작합니다 | – |

실제 하드웨어에서 테스트됨: **Scarlett 18i20 3rd Gen**. 나머지 모든 모델은 드라이버 컨트롤을 바탕으로 구현했고 각 모델의 데모 상태로 테스트했습니다 – [제보](https://github.com/marcus-universe/Scarlettrols/issues)를 환영합니다. 여러 Focusrite 인터페이스가 연결된 경우 첫 번째 장치를 사용합니다.

## 설치

모든 [릴리스](https://github.com/marcus-universe/Scarlettrols/releases)에 Debian/Ubuntu용 (`.deb`), Fedora/openSUSE용 (`.rpm`), **Arch Linux**용 (`.pkg.tar.zst`, 네이티브 – FUSE 불필요) 패키지와 AppImage가 첨부되어 있습니다. [다운로드 페이지](https://marcus-universe.github.io/Scarlettrols/ko/download)에서 사용 중인 배포판에 맞는 명령을 확인할 수 있습니다.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (AUR에는 없음):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# 또는 직접 빌드
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**요구 사항:** x86_64 Linux, WebKitGTK 4.1, 그리고 위 표에 적힌 커널 버전 (6.7 이전 커널에서는 `/etc/modprobe.d/`에 `options snd_usb_audio device_setup=1`이 필요합니다). PipeWire를 권장하며, Loopback에는 **Pro Audio** 프로필을 사용하세요.

### 소스에서 빌드

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # 패키지는 src-tauri/target/release/bundle/ 에 생성
```

Tauri 2의 빌드 의존성 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust)은 배포판별로 [다운로드 페이지](https://marcus-universe.github.io/Scarlettrols/ko/download)에 정리되어 있습니다.

## 사용법

| 실행 | 동작 |
|---|---|
| `scarlettrols` | 라이브: 인터페이스를 읽고 씁니다 |
| `scarlettrols --read-only` | 라이브로 읽기만 하며 모든 쓰기를 거부합니다 |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | 하드웨어 없는 데모 (포함된 모든 모델 사용 가능, `demo/` 참조) |
| `scarlettrols --demo-file <alsactl.state>` | 하드웨어 없이 저장된 상태 파일에서만 동작합니다 |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | 시작 옵션 |

환경 변수: `SCARLETTROLS_MODE=demo|read-only`. 키보드: `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` 설정.

뮤트/솔로, 스테레오/모노 보기, Loopback 채널, 채널 이름은 하드웨어에 저장할 수 없으므로 `~/.config/scarlettrols/state.json`에 보관됩니다. 앱 설정은 같은 위치의 `settings.json`에 있습니다. 그 밖의 항목은 인터페이스가 직접 저장하므로 앱이 없어도 유지됩니다.

### Loopback과 PipeWire

Loopback은 입력 대신 믹스를 받는 PCM 캡처 채널 한 쌍입니다. PipeWire에 어떻게 보이는지는 카드 프로필에 따라 다릅니다.

- **Pro Audio** (권장): 모든 캡처 채널이 `AUX0…`로 표시됩니다 (PCM n = `AUX(n-1)`. 18i20 3rd Gen에서는 PCM 9/10의 Loopback = `AUX8/AUX9`).
- **HiFi** (UCM): 이름이 붙은 장치로 보입니다. 18i20 3rd Gen에서는 채널 9/10이 없으므로 이 경우 Loopback을 13/14 (ADAT), 11/12 (S/PDIF) 또는 19/20에 지정하세요.

## 개발

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # 하드웨어 없이 UI 실행
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # 모든 모델에 대한 모델 테스트 (팬 법칙, 믹스, Loopback, Patchbay, i18n)
cd src-tauri && cargo test                 # 파서 테스트
bun tauri build --no-bundle                # 릴리스 바이너리
```

데모 상태를 추가한 후에는 `src-tauri`에서 `cargo test -- --ignored export_fixture`를 실행하세요. 테스트 픽스처가 만들어집니다.

실제 하드웨어에서 테스트하기 전에 장치 상태를 저장하고, 끝난 뒤 복원하세요.

```sh
alsactl --file ~/scarlett-backup.state store USB    # 저장
alsactl --file ~/scarlett-backup.state restore USB  # 복원
```

기여자와 코딩 에이전트를 위한 규칙은 [AGENTS.md](../../AGENTS.md)에 있습니다. 웹사이트는 [`site/`](../../site/)에 있습니다.

## 감사의 말과 라이선스

드라이버 컨트롤에 대한 지식과 `demo/`의 데모 상태는 Geoffrey D. Bennett의 [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) (GPL-3.0-or-later)에서 얻었으며, 그는 Scarlett2 및 FCP 커널 드라이버도 작성했습니다. Scarlettrols는 **GPL-3.0-or-later** 라이선스로 배포됩니다.

---

> **고지:** Scarlettrols는 커뮤니티 프로젝트이며 Focusrite Audio Engineering Ltd.의 공식 앱이 아닙니다. Focusrite와 아무런 관련이 없으며, Focusrite의 지원이나 보증을 받지 않았습니다. Focusrite와 Scarlett는 Focusrite Audio Engineering Ltd.의 상표입니다.
