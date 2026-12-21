<p align="center">
  <img src="../../assets/logo.svg" width="128" height="128" alt="Logo Scarlettrols">
</p>

<h1 align="center">Scarlettrols</h1>

<p align="center">
  <b>Mixeur, routage, loopback et patchbay pour la Focusrite Scarlett 18i20 (3rd Gen) sous Linux.</b><br>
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
| **Output Routing** | Chaque sortie (Monitor 1-2, Line 3-4 … 9-10, S/PDIF, ADAT, Loopback) avec niveau, vumètre, MUTE, DIM, STEREO et menu de source : *Playback (DAW) · Entrée matérielle · Custom Mix · Off* |
| **Mixer** | Mixages personnalisés jusqu'à 25 canaux : panoramique, fader, saisie en dB, mute/solo, indicateur de niveau ; un double-clic remet à 0 dB |
| **Input Settings** | LINE/INST, AIR, PAD, 48V par groupe, Clock Source, état de synchronisation, Digital I/O Mode, Speaker Switching, Monitor Controls, Talkback |
| **Loopback** | Réenregistrer n'importe quel mix sur des canaux de capture libres (par défaut PCM 9/10, d'autres paires possibles) ; indique où les canaux apparaissent dans PipeWire |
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

## Installation

Des paquets pour Debian/Ubuntu (`.deb`), Fedora/openSUSE (`.rpm`) et un AppImage sont joints à chaque [release](https://github.com/marcus-universe/Scarlettrols/releases). La [page de téléchargement](https://marcus-universe.github.io/Scarlettrols/fr/download) affiche la commande adaptée à votre distribution.

**Prérequis :** Linux x86_64, WebKitGTK 4.1, Linux 6.7 ou plus récent (le pilote de mixage Scarlett2 est actif par défaut ; les noyaux plus anciens nécessitent `options snd_usb_audio device_setup=1` dans `/etc/modprobe.d/`). PipeWire est recommandé ; pour le Loopback, utilisez le profil **Pro Audio**.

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
| `scarlettrols --demo-file <alsactl.state>` | travaille uniquement sur un fichier d'état enregistré, sans matériel |
| `--view inputs\|mixer\|routing\|patchbay` · `--view-mode classic\|control2` · `--theme <id>` · `--lang <code>` · `--settings` | options de démarrage |

Variable d'environnement : `SCARLETTROLS_MODE=demo|read-only`. Clavier : `Ctrl+1` Inputs · `Ctrl+2` Routing · `Ctrl+3` Patchbay · `Ctrl+4` Mixer · `Ctrl+,` Réglages.

Le matériel ne peut pas mémoriser le mute/solo, l'affichage stéréo/mono, les canaux Loopback ni les noms de canaux ; ils sont conservés dans `~/.config/scarlettrols/state.json`. Les réglages de l'application se trouvent à côté, dans `settings.json`. Tout le reste est mémorisé par l'interface elle-même et subsiste même sans l'application.

### Loopback et PipeWire

Un Loopback est une paire de canaux de capture PCM qui reçoit un mix au lieu d'une entrée. Ce que PipeWire en affiche dépend du profil de la carte :

- **Pro Audio** (recommandé) : les 20 canaux sous la forme `AUX0…AUX19` (PCM n = `AUX(n-1)`, Loopback sur PCM 9/10 = `AUX8/AUX9`).
- **HiFi** (UCM) : appareils nommés, mais les canaux 9/10 sont absents – placez alors le Loopback sur 13/14 (ADAT), 11/12 (S/PDIF) ou 19/20.

## Développement

```sh
bun install
SCARLETTROLS_MODE=demo bun run tauri dev   # interface sans matériel
bun run check                              # svelte-check + TypeScript
bun test ./tests                           # tests du modèle (pan-law, mixes, loopback, patchbay, i18n)
cd src-tauri && cargo test                 # tests du parseur
bun tauri build --no-bundle                # binaire release
```

Avant de tester sur du vrai matériel, sauvegardez l'état de l'appareil puis restaurez-le ensuite :

```sh
alsactl --file ~/scarlett-backup.state store USB    # sauvegarder
alsactl --file ~/scarlett-backup.state restore USB  # restaurer
```

Les règles pour les contributeurs et les agents de codage se trouvent dans [AGENTS.md](../../AGENTS.md). Le site web se trouve dans [`site/`](../../site/).

## Remerciements et licence

Les connaissances sur les contrôles du pilote proviennent d'[alsa-scarlett-gui](https://github.com/geoffreybennett/alsa-scarlett-gui) de Geoffrey D. Bennett. Licence : **GPL-3.0-or-later**.

---

> **Avertissement :** Scarlettrols est un projet communautaire et non une application officielle de Focusrite Audio Engineering Ltd. Il n'est affilié à Focusrite en aucune manière et n'est ni soutenu ni approuvé par Focusrite. Focusrite et Scarlett sont des marques de Focusrite Audio Engineering Ltd.
