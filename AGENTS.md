# Scarlettrols – Hinweise für Agenten

- Zielgeräte: alle Focusrite-Interfaces mit Scarlett2- oder FCP-Treiber (Scarlett 2nd–4th Gen, Clarett, Vocaster; USB-Hersteller `1235`). Die erste gefundene Karte wird genutzt, nie fest über `hw:N`. Auf Hardware getestet ist nur das Scarlett 18i20 3rd Gen (`1235:8215`); alle anderen Modelle über die Demo-Zustände in `demo/` (aus alsa-scarlett-gui) und `tests/models.test.ts`.
- Gerätenamen nie fest verdrahten: Zählungen und Fähigkeiten kommen aus `layout()` in `src/lib/model/routing.ts`. FCP-Namen ("Analogue 1 Playback Enum") werden über `canonicalName` auf Scarlett2-Namen abgebildet.
- Demo eines Modells: `scarlettrols --demo-model "Scarlett Gen 4 2i2"`; Video/Screenshots: `--window-size 1265x1022 --animate --mix B --output out7` (Animation nur im Demo-Modus).
- **Hardware-Schutz:** UI-Arbeit im Demo-Modus (`SCARLETTROLS_MODE=demo` oder `--demo-file`). Vor jedem Live-Schreibtest `alsactl --file … store USB` ausführen, danach `restore` und den Zustand vergleichen. 48V, Digital I/O Mode, Speaker Switching und Clock Source nie live testen.
- Modelllogik gehört in `src/lib/model/` (reine Funktionen) und bekommt Tests in `tests/`. Fixture neu erzeugen: `cd src-tauri && cargo test -- --ignored export_fixture`.
- **Browser Support:** Laufzeit ist nur WebKitGTK ≥ 2.54 (Tauri unter Linux, ≈ Safari 26). Neue Web-Features mit Fallback-Code von maximal 20 Zeilen und ohne externe Abhängigkeiten.
- Svelte 5.62: `class={...}` statt `class:`, Declaration-Tags `{const x = $derived(...)}` statt `{@const}`, gesteuerte Komponenten über Funktions-Bindings (`bind:value={() => v, set}`).

## UI-Regeln (shadcn-svelte)

- Der Skill `.claude/skills/shadcn-svelte/` gilt für jede UI-Arbeit. Der Svelte-MCP-Server steht in `.mcp.json`.
- Primitive kommen aus `$lib/components/ui` und werden nur per CLI ergänzt: `bunx shadcn-svelte@latest add -y -o <name>`. Angepasst ist nur `ui/toggle` (Varianten `solid`, `primary`, `mute`, `solo`).
- Eigene Bausteine: `components/audio/` (Fader, LevelMeter, PanControl, ChannelStrip, MixStrips, SourceSelect, OutputCard, GainSlider, PatchPort, PatchCable) und `components/app/` (TopBar, Segmented, Section, SettingRow, SelectField, SyncStatus, SpeakerSwitch, TalkButton …). Views in `src/lib/views/` setzen nur zusammen.
- **Keine festen Farben** in Komponenten: nur die Tokens des Theme-Vertrags (`src/styles/themes/focusrite.css`). Ein neues Theme = ein `[data-theme="<id>"]`-Block mit genau diesen Variablen + Eintrag in `THEMES` (`src/lib/config.ts`) + Import in `src/styles/app.css`.
- **Keine festen Texte**: alles über `t("schlüssel")`. Quelle ist `src/lib/i18n/locales/de.ts`; jeder Schlüssel muss in allen zehn Sprachen stehen (Test `i18n` in `tests/`). Signalnamen des Geräts (Analogue, S/PDIF, ADAT, Mix, Loopback, AIR, PAD, 48V …) bleiben unübersetzt. Modellfehler sind Schlüssel (`error.*`).
- Konstanten (Pegelbereiche, Kanalzahlen, Shortcuts, Patchbay-Werte) stehen in `src/lib/config.ts`, Layoutmaße als CSS-Variablen in `src/styles/app.css`.
- Release-Binary nur mit `bun tauri build --no-bundle` bauen; ein nacktes `cargo build --release` erwartet den Dev-Server.
- Ansichten ohne Eingaben prüfen: `scarlettrols --demo-file <state> --view inputs|mixer|routing|patchbay --view-mode classic|control2 --theme <id> --lang <code> --settings`.
