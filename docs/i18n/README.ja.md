<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Scarlettrols のロゴ">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Linux で使える Focusrite Scarlett、Clarett、Vocaster インターフェース用のミキサー、ルーティング、Loopback、Patchbay。</b><br>
  Focusrite Control 風のアプリで、カーネルの ALSA ドライバーと直接やり取りします。root 権限もバックグラウンドサービスも不要です。
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/ja/">ウェブサイト</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/ja/download">ダウンロード</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/ja/docs">ドキュメント</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.pl.md">Polski</a> ·
  <b>日本語</b> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Control 2 ビューの Scarlettrols ミキサー">
</p>

## 機能

| 分野 | 内容 |
|---|---|
| **Output Routing** | お使いのインターフェースのすべての出力 (monitor、line、ヘッドホン、S/PDIF、ADAT、loopback) に、レベル、メーター、MUTE、DIM、STEREO、ソースメニューを用意: *Playback (DAW) · ハードウェア入力 · Custom Mix · オフ* |
| **Mixer** | ハードウェアミキサーのチャンネル数までの独自ミックス (18i20 3rd Gen では最大 25): パン、フェーダー、dB 入力、ミュート/ソロ、レベル表示。ダブルクリックで 0 dB に戻ります |
| **Input Settings** | LINE/INST、AIR (Presence + Drive を含む)、PAD、ゲイン、Autogain、SAFE、入力ミュート、48V、Clock Source、同期状態、Digital I/O Mode、Speaker Switching、Monitor Controls、Talkback |
| **Loopback** | 任意のミックスを空いているキャプチャチャンネルへ再録音 (18i20 3rd Gen は PCM 9/10、それ以外は最後のペア。他のペアも可)。PipeWire 上でチャンネルがどこに現れるかも表示します |
| **Patchbay** | すべてのソースと出力先をジャックとして、すべての接続をケーブルとして表示。ドラッグで接続、ダブルクリックで切断、独自のチャンネル名も使えます |
| **2 つのビュー** | *Classic* (Focusrite Control と同様) と *Control 2* (左にナビゲーション、右に Monitor 列) |
| **プリセットと名前** | プリセットの保存/読み込み。Focusrite Control のセットアップファイル (`.ff`) からチャンネル名とミュート状態をインポート |
| **Streaming** | PipeWire のバッファサイズと Safe Mode をアプリ内から設定 |
| **テーマ** | Focusrite、Catppuccin (4)、Tokyo Night (3)、Dracula、Ayu (3)、Dainty (2)、Houston、Night Owl / Light Owl、Matcha (4) – プレビューカードから選択 |
| **言語** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **トレイ** | ウィンドウを閉じるとトレイに隠れます。終了はトレイメニューから行います (設定で変更可) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="ソースと出力先の間をケーブルでつないだ Patchbay">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="コンパクトな出力を表示した Classic ビューの Output Routing">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="同梱テーマのうち 6 つ">
</p>

## 対応インターフェース

| 対応状況 | モデル | カーネル |
|---|---|---|
| **フル対応** – ルーティング、ミキサー、loopback、patchbay、入力 | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB および Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ および [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **基本対応** – 入力、ダイレクトモニター、小型ミキサー | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+、DSP エディターなし) | 左を参照 |
| **非対応** | Scarlett 1st Gen (ドライバーが異なります – [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) を使用してください)。ソフトウェアミキサーのないモデルは、アプリなしで動作します | – |

実機でテスト済み: **Scarlett 18i20 3rd Gen**。その他のモデルはすべてドライバーのコントロールに基づいて実装し、各モデルのデモ状態でテストしています – [ご報告](https://github.com/marcus-universe/Scarlettrols/issues) をお待ちしています。複数の Focusrite インターフェースを接続している場合は、最初の 1 台が使われます。

## インストール

各[リリース](https://github.com/marcus-universe/Scarlettrols/releases)には、Debian/Ubuntu 用 (`.deb`)、Fedora/openSUSE 用 (`.rpm`)、**Arch Linux** 用 (`.pkg.tar.zst`、ネイティブ – FUSE 不要) のパッケージと AppImage が添付されています。[ダウンロードページ](https://marcus-universe.github.io/Scarlettrols/ja/download)では、お使いのディストリビューション向けのコマンドを確認できます。

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (AUR にはありません):

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# または自分でビルド
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**動作要件:** x86_64 の Linux、WebKitGTK 4.1、上の表に記載したカーネルバージョン (6.7 より前のカーネルでは `/etc/modprobe.d/` に `options snd_usb_audio device_setup=1` が必要です)。PipeWire を推奨します。Loopback には **Pro Audio** プロファイルを使用してください。

### ソースからビルド

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # パッケージは src-tauri/target/release/bundle/ に出力
```

Tauri 2 のビルド依存関係 (WebKitGTK 4.1、libayatana-appindicator、librsvg、alsa-lib、Rust) は、ディストリビューション別に[ダウンロードページ](https://marcus-universe.github.io/Scarlettrols/ja/download)に掲載しています。

## 使い方

| 起動方法 | 動作 |
|---|---|
| `scarlettrols` | ライブ: インターフェースの読み書きを行う |
| `scarlettrols --read-only` | ライブで読み取りのみ。書き込みはすべて拒否 |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | ハードウェアなしのデモ (同梱のどのモデルも可、`demo/` を参照) |
| `scarlettrols --demo-file <alsactl.state>` | 保存済みの状態ファイルだけを対象に動作し、ハードウェアは使わない |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | 起動オプション |

環境変数: `SCARLETTROLS_MODE=demo|read-only`。キーボード: `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` 設定。

ミュート/ソロ、ステレオ/モノ表示、Loopback チャンネル、チャンネル名はハードウェアに保存できないため、`~/.config/scarlettrols/state.json` に保存されます。アプリの設定は同じ場所の `settings.json` にあります。それ以外はインターフェース自身が保持するので、アプリがなくても残ります。

### Loopback と PipeWire

Loopback は、入力の代わりにミックスを受け取る PCM キャプチャチャンネルのペアです。PipeWire での見え方はカードのプロファイルによって異なります。

- **Pro Audio** (推奨): すべてのキャプチャチャンネルが `AUX0…` として表示されます (PCM n = `AUX(n-1)`。18i20 3rd Gen では PCM 9/10 の Loopback = `AUX8/AUX9`)。
- **HiFi** (UCM): 名前付きのデバイスになります。18i20 3rd Gen ではチャンネル 9/10 は表示されないため、その場合は Loopback を 13/14 (ADAT)、11/12 (S/PDIF)、または 19/20 に割り当ててください。

## 開発

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # ハードウェアなしで UI を起動
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # すべてのモデルを対象としたモデルのテスト (パン則、ミックス、Loopback、Patchbay、i18n)
cd src-tauri && cargo test                 # パーサーのテスト
bun tauri build --no-bundle                # リリースバイナリ
```

デモ状態を追加したら、`src-tauri` で `cargo test -- --ignored export_fixture` を実行してください。テスト用フィクスチャが書き出されます。

実機でテストする前にデバイスの状態を保存し、終わったら復元してください。

```sh
alsactl --file ~/scarlett-backup.state store USB    # 保存
alsactl --file ~/scarlett-backup.state restore USB  # 復元
```

コントリビューターとコーディングエージェント向けのルールは [AGENTS.md](../../AGENTS.md) にあります。ウェブサイトは [`site/`](../../site/) にあります。

## 謝辞とライセンス

ドライバーのコントロールに関する知見と `demo/` のデモ状態は、Geoffrey D. Bennett 氏の [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) (GPL-3.0-or-later) によるものです。同氏は Scarlett2 および FCP カーネルドライバーも書いています。Scarlettrols は **GPL-3.0-or-later** でライセンスされています。

---

> **免責事項:** Scarlettrols はコミュニティプロジェクトであり、Focusrite Audio Engineering Ltd. の公式アプリではありません。Focusrite とは一切関係がなく、Focusrite による支援や推奨も受けていません。Focusrite および Scarlett は Focusrite Audio Engineering Ltd. の商標です。
