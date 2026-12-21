<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Logo Scarlettrols">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mixeur, routage, loopback et patchbay pour les interfaces Focusrite Scarlett, Clarett et Vocaster sous Linux.</b><br>
  Une application dans l'esprit de Focusrite Control, qui dialogue directement avec le pilote ALSA du noyau – sans root, sans service en arrière-plan.
</p>

<p align="center">
  <a href="https://marcus-universe.github.io/Scarlettrols/fr/">Site web</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/fr/download">Téléchargement</a> ·
  <a href="https://marcus-universe.github.io/Scarlettrols/fr/docs">Documentation</a>
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <b>Français</b> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh.md">简体中文</a>
</p>

<p align="center">
  <img src="../screenshots/control2-mixer.webp" width="820" alt="Mixeur de Scarlettrols en vue Control 2">
</p>

## Fonctionnalités

| Domaine | Contenu |
|---|---|
| **Output Routing** | Chaque sortie de votre interface (monitor, line, casque, S/PDIF, ADAT, loopback) avec niveau, vumètre, MUTE, DIM, STEREO et menu de source : *Playback (DAW) · Entrée matérielle · Custom Mix · Off* |
| **Mixer** | Mixages personnalisés avec autant de canaux que le mixeur matériel (jusqu'à 25 sur la 18i20 3rd Gen) : panoramique, fader, saisie en dB, mute/solo, indicateur de niveau ; un double-clic remet à 0 dB |
| **Input Settings** | LINE/INST, AIR (dont Presence + Drive), PAD, gain, Autogain, SAFE, mute d'entrée, 48V, Clock Source, état de synchronisation, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Réenregistrer n'importe quel mix sur des canaux de capture libres (18i20 3rd Gen : PCM 9/10, autres : la dernière paire ; d'autres paires possibles) ; indique où les canaux apparaissent dans PipeWire |
| **Patchbay** | Chaque source et chaque destination sous forme de prise, chaque connexion sous forme de câble – glisser pour connecter, double-clic pour déconnecter, avec noms de canaux personnalisés au choix |
| **Deux vues** | *Classic* (comme Focusrite Control) et *Control 2* (navigation à gauche, colonne Monitor à droite) |
| **Presets et noms** | Enregistrer/charger des presets ; importer les noms de canaux et les états de mute depuis un fichier de configuration Focusrite Control (`.ff`) |
| **Streaming** | Taille de buffer PipeWire et Safe Mode directement dans l'application |
| **Thèmes** | Focusrite, Catppuccin (4), Tokyo Night (3), Dracula, Ayu (3), Dainty (2), Houston, Night Owl / Light Owl, Matcha (4) – sélection via des cartes d'aperçu |
| **Langues** | English, Deutsch, Français, Italiano, Español, Русский, Polski, 日本語, 한국어, 简体中文 |
| **Zone de notification** | Fermer la fenêtre la masque dans la zone de notification ; on quitte via le menu de l'icône (configurable) |

<p align="center">
  <img src="../screenshots/patchbay.webp" width="49%" alt="Patchbay avec des câbles entre sources et destinations">
  <img src="../screenshots/classic-routing.webp" width="49%" alt="Vue Classic Output Routing avec sorties compactes">
</p>
<p align="center">
  <img src="../screenshots/themes-grid.webp" width="820" alt="Six des thèmes inclus">
</p>

## Interfaces prises en charge

| Prise en charge | Modèles | Noyau |
|---|---|---|
| **Complète** – routage, mixeur, loopback, patchbay, entrées | Scarlett 2nd Gen 6i6, 18i8, 18i20 · Scarlett 3rd Gen 4i4, 8i6, 18i8, 18i20 · Clarett USB et Clarett+ 2Pre, 4Pre, 8Pre | 6.7+ |
| | Scarlett 4th Gen 4i4 | 6.8+ |
| | Scarlett 4th Gen 16i16, 18i16, 18i20 | 6.14+ et [fcp-support](https://github.com/geoffreybennett/fcp-support) |
| **De base** – entrées, monitoring direct, petit mixeur | Scarlett 3rd Gen Solo, 2i2 · Scarlett 4th Gen Solo, 2i2 (6.8+) · Vocaster One, Two (6.10+, pas d'éditeur DSP) | voir à gauche |
| **Non prises en charge** | Scarlett 1st Gen (autre pilote – utilisez [alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui)) ; les modèles sans mixeur logiciel fonctionnent sans aucune application | – |

Testé sur matériel : **Scarlett 18i20 3rd Gen**. Tous les autres modèles sont implémentés à partir des contrôles du pilote et testés avec les états de démo de chaque modèle – les [retours](https://github.com/marcus-universe/Scarlettrols/issues) sont les bienvenus. Si plusieurs interfaces Focusrite sont connectées, la première est utilisée.

## Installation

Chaque [release](https://github.com/marcus-universe/Scarlettrols/releases) propose des paquets pour Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`), **Arch Linux** (`.pkg.tar.zst`, natif – sans FUSE) et un AppImage. La [page de téléchargement](https://marcus-universe.github.io/Scarlettrols/fr/download) affiche la commande adaptée à votre distribution.

**Arch Linux / CachyOS / EndeavourOS / Manjaro** (pas dans l'AUR) :

```sh
sudo pacman -U https://github.com/marcus-universe/Scarlettrols/releases/download/v0.2.0/scarlettrols-0.2.0-1-x86_64.pkg.tar.zst
# ou compilez-le vous-même
git clone https://github.com/marcus-universe/Scarlettrols.git && cd Scarlettrols/packaging/arch && makepkg -si
```

**Prérequis :** Linux x86_64, WebKitGTK 4.1 et la version du noyau indiquée dans le tableau ci-dessus (les noyaux antérieurs à 6.7 nécessitent `options snd_usb_audio device_setup=1` dans `/etc/modprobe.d/`). PipeWire est recommandé ; pour le Loopback, utilisez le profil **Pro Audio**.

### Compiler depuis les sources

```sh
git clone https://github.com/marcus-universe/Scarlettrols.git
cd Scarlettrols
bun install
bun tauri build          # paquets dans src-tauri/target/release/bundle/
```

Les dépendances de compilation de Tauri 2 (WebKitGTK 4.1, libayatana-appindicator, librsvg, alsa-lib, Rust) sont listées par distribution sur la [page de téléchargement](https://marcus-universe.github.io/Scarlettrols/fr/download).

## Utilisation

| Lancement | Effet |
|---|---|
| `scarlettrols` | en direct : lit et écrit sur l'interface |
| `scarlettrols --read-only` | lit en direct, refuse toute écriture |
| `scarlettrols --demo` · `--demo-model "Scarlett Gen 4 2i2"` | démo sans matériel (n'importe quel modèle fourni, voir `demo/`) |
| `scarlettrols --demo-file <alsactl.state>` | travaille uniquement sur un fichier d'état enregistré, sans matériel |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | options de démarrage |

Variable d'environnement : `SCARLETTROLS_MODE=demo|read-only`. Clavier : `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` Réglages.

Le matériel ne peut pas mémoriser le mute/solo, l'affichage stéréo/mono, les canaux Loopback ni les noms de canaux ; ils sont conservés dans `~/.config/scarlettrols/state.json`. Les réglages de l'application se trouvent à côté, dans `settings.json`. Tout le reste est mémorisé par l'interface elle-même et subsiste même sans l'application.

### Loopback et PipeWire

Un Loopback est une paire de canaux de capture PCM qui reçoit un mix au lieu d'une entrée. Ce que PipeWire en affiche dépend du profil de la carte :

- **Pro Audio** (recommandé) : chaque canal de capture sous la forme `AUX0…` (PCM n = `AUX(n-1)` ; sur la 18i20 3rd Gen, le Loopback sur PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM) : appareils nommés ; sur la 18i20 3rd Gen, les canaux 9/10 sont absents – placez alors le Loopback sur 13/14 (ADAT), 11/12 (S/PDIF) ou 19/20.

## Développement

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # interface sans matériel
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # tests du modèle pour chaque modèle (pan-law, mixes, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # tests du parseur
bun tauri build --no-bundle                # binaire release
```

Après avoir ajouté un état de démo, exécutez `cargo test -- --ignored export_fixture` dans `src-tauri` ; cela écrit les fixtures de test.

Avant de tester sur du vrai matériel, sauvegardez l'état de l'appareil puis restaurez-le ensuite :

```sh
alsactl --file ~/scarlett-backup.state store USB    # sauvegarder
alsactl --file ~/scarlett-backup.state restore USB  # restaurer
```

Les règles pour les contributeurs et les agents de codage se trouvent dans [AGENTS.md](../../AGENTS.md). Le site web se trouve dans [`site/`](../../site/).

## Remerciements et licence

Les connaissances sur les contrôles du pilote, ainsi que les états de démo dans `demo/`, proviennent d'[alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) de Geoffrey D. Bennett (GPL-3.0-or-later), qui a aussi écrit les pilotes noyau Scarlett2 et FCP. Scarlettrols est sous licence **GPL-3.0-or-later**.

---

> **Avertissement :** Scarlettrols est un projet communautaire et non une application officielle de Focusrite Audio Engineering Ltd. Il n'est affilié à Focusrite en aucune manière et n'est ni soutenu ni approuvé par Focusrite. Focusrite et Scarlett sont des marques de Focusrite Audio Engineering Ltd.
