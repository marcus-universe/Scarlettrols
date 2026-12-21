<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Scarlettrols 标志">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>适用于 Linux 的 Focusrite Scarlett 18i20 (3rd Gen) 调音台、路由、Loopback 与 Patchbay。</b><br>
  一款 Focusrite Control 风格的应用，直接与内核的 ALSA 驱动通信——无需 root，无需后台服务。
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/zh/">网站</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/zh/download">下载</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/zh/docs">文档</a>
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
  <a href="README.ko.md">한국어</a> ·
  <b>简体中文</b>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Control 2 视图中的 Scarlettrols 调音台">
</p>

## 功能

| 模块 | 内容 |
|---|---|
| **Output Routing** | 每个输出 (Monitor 1-2、Line 3-4 … 9-10、S/PDIF、ADAT、Loopback) 均提供电平、表头、MUTE、DIM、STEREO 和信号源菜单：*Playback (DAW) · 硬件输入 · Custom Mix · 关闭* |
| **Mixer** | 最多 25 个通道的自定义混音：声像、推子、dB 输入、静音/独奏、电平显示；双击恢复为 0 dB |
| **Input Settings** | LINE/INST、AIR、PAD、按组设置的 48V、Clock Source、同步状态、Digital I/O Mode、Speaker Switching、Monitor Controls、Talkback |
| **Loopback** | 将任意混音重新录制到空闲的采集通道 (默认 PCM 9/10，也可使用其他通道对)；并显示这些通道在 PipeWire 中的位置 |
| **Patchbay** | 每个信号源和目标显示为插孔，每条连接显示为线缆——拖动即可连接，双击断开，也可使用自定义通道名称 |
| **两种视图** | *Classic* (与 Focusrite Control 相同) 和 *Control 2* (左侧导航，右侧 Monitor 栏) |
| **预设与名称** | 保存/加载预设；从 Focusrite Control 的设置文件 (`.ff`) 导入通道名称和静音状态 |
| **Streaming** | 在应用内直接设置 PipeWire 缓冲区大小和 Safe Mode |
| **主题** | Focusrite、Catppuccin (4)、Tokyo Night (3)、Dracula、Ayu (3)、Dainty (2)、Houston、Night Owl / Light Owl、Matcha (4)——通过预览卡片选择 |
| **语言** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **托盘** | 关闭窗口会将其隐藏到托盘；通过托盘菜单退出 (可配置) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="信号源与目标之间以线缆连接的 Patchbay">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Classic 视图中带紧凑输出的 Output Routing">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="内置主题中的六个">
</p>

## 安装

每个[发行版本](https://github.com/marcus-universe/Scarlettrols/releases)都附带 Debian/Ubuntu (`.deb`)、Fedora/openSUSE (`.rpm`) 软件包以及 AppImage。[下载页面](https://marcus-universe.github.io/Scarlettrols/zh/download)会显示适用于你所用发行版的命令。

**要求：** x86_64 Linux、WebKitGTK 4.1、Linux 6.7 或更高版本 (Scarlett2 调音台驱动默认启用；更旧的内核需要在 `/etc/modprobe.d/` 中添加 `options snd_usb_audio device_setup=1`)。推荐使用 PipeWire；使用 Loopback 时请选择 **Pro Audio** 配置文件。

### 从源码构建

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # 软件包位于 src-tauri/target/release/bundle/
```

Tauri 2 的构建依赖 (WebKitGTK 4.1、libayatana-appindicator、librsvg、alsa-lib、Rust) 已按发行版列在[下载页面](https://marcus-universe.github.io/Scarlettrols/zh/download)。

## 使用

| 启动方式 | 作用 |
|---|---|
| `scarlettrols` | 实时：读取并写入音频接口 |
| `scarlettrols --read-only` | 实时读取，拒绝任何写入 |
| `scarlettrols --demo-file <alsactl.state>` | 仅对已保存的状态文件进行操作，无需硬件 |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | 启动选项 |

环境变量：`SCARLETTROLS_MODE=demo|read-only`。键盘：`Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` 设置。

硬件无法保存静音/独奏、立体声/单声道视图、Loopback 通道和通道名称；这些内容保存在 `~/.config/scarlettrols/state.json` 中。应用设置位于同一目录的 `settings.json`。其余内容由音频接口自身保存，即使不运行本应用也会保留。

### Loopback 与 PipeWire

Loopback 是一对 PCM 采集通道，它接收的是混音，而不是输入信号。PipeWire 中显示的内容取决于声卡配置文件：

- **Pro Audio** (推荐)：全部 20 个通道显示为 `AUX0…AUX19` (PCM n = `AUX(n-1)`，PCM 9/10 上的 Loopback = `AUX8/AUX9`)。
- **HiFi** (UCM)：设备带有名称，但缺少 9/10 通道——此时请将 Loopback 设在 13/14 (ADAT)、11/12 (S/PDIF) 或 19/20。

## 开发

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # 无硬件运行界面
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # 模型测试 (声像定律、混音、Loopback、Patchbay、i18n)
cd src-tauri && cargo test                 # 解析器测试
bun tauri build --no-bundle                # 发布版二进制文件
```

在真实硬件上测试之前，请先备份设备状态，测试后再恢复：

```sh
alsactl --file ~/scarlett-backup.state store USB    # 备份
alsactl --file ~/scarlett-backup.state restore USB  # 恢复
```

面向贡献者和编程智能体的规则见 [AGENTS.md](../../AGENTS.md)。网站位于 [`site/`](../../site/)。

## 致谢与许可证

关于驱动控件的知识来自 Geoffrey D. Bennett 的 [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)。许可证：**GPL-3.0-or-later**。

---

> **声明：** Scarlettrols 是一个社区项目，并非 Focusrite Audio Engineering Ltd. 的官方应用。它与 Focusrite 没有任何关联，也未获得 Focusrite 的支持或认可。Focusrite 和 Scarlett 是 Focusrite Audio Engineering Ltd. 的商标。
