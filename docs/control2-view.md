# Control-2-Ansicht: UI- und Navigationsspezifikation

Grundlage für den zweiten View Mode. Beschrieben wird Layout und Navigation der
Desktop-App „Focusrite Control 2", so wie sie im offiziellen Handbuch
*Scarlett 18i20 4th Gen User Guide, Version 3.0* (63 Seiten, PDF vom 27.01.2025)
dokumentiert ist.

Konventionen in diesem Dokument:

- **(S. n)** verweist auf die Seitenzahl des PDF.
- UI-Beschriftungen stehen im englischen Original in `Code-Schrift`.
- **nicht belegt** heißt: Im Handbuch weder im Text noch in einem Screenshot
  zu finden. Das ist keine Aussage darüber, ob die echte App es kann.
- Prozentangaben sind aus den Screenshots ausgemessen (Originalgröße
  2052 × 1157 px bzw. 1924 × 1094 px) und gerundet.
- Es wurden keine Bilder oder Logos aus dem Handbuch ins Projekt übernommen.

---

## 1. Fensteraufbau

Das Hauptfenster ist ein dunkles, dreispaltiges Layout im Querformat
(Seitenverhältnis der Screenshots etwa 16:9). Belegt durch die
Gesamtansichten auf S. 8 (Inputs), S. 48 (Mixer) und S. 51 (Routing).

```
+------+---------------------------------------------------+-----------+
| Nav  | Kopfzeile: Seitentitel | (Mix-Tabs) |         ... |           |
|      +---------------------------------------------------+  Outputs  |
| In-  | (nur Mixer: Zeile "Routed to")                    |  Main o. v|
| puts +---------------------------------------------------+   (Dial)  |
| Mixer|                                                   | Main | Alt |
| Rou- |   Inhaltsbereich der gewählten Seite              |   Meter   |
| ting |   (horizontal bzw. vertikal scrollbar)            |           |
|      |                                                   |   Talk    |
| Pre- |                                                   | Mute | Dim |
| sets |                                                   |           |
+------+---------------------------------------------------+-----------+
  ~9 %                    ~78 %                                ~13 %
```

### 1.1 Linke Navigationsleiste (ca. 9 % der Fensterbreite)

- Schmale, vertikale Leiste über die volle Fensterhöhe, etwas dunkler als der
  Inhaltsbereich, rechts durch eine feine Linie abgetrennt (S. 8, 48, 51).
- Ganz oben die Fenster-Schaltflächen des Betriebssystems (im Handbuch macOS:
  rot/gelb/grün). Das Fenster hat keine eigene Titelleiste; die Leiste reicht
  bis an den oberen Rand.
- Darunter drei gleich große, quadratische Navigationseinträge untereinander,
  jeweils **Icon oben, Beschriftung darunter**, zentriert:
  1. `Inputs` – Icon: zwei konzentrische Kreise (Buchse)
  2. `Mixer` – Icon: drei senkrechte Fader
  3. `Routing` – Icon: geschwungene Verbindungslinie mit Pfeil
- Der aktive Eintrag hat eine heller gefüllte, abgerundete Kachel mit feinem
  Rand und weiße Schrift; inaktive Einträge haben keine Kachel und graue
  Schrift.
- Ganz unten, vom Rest abgesetzt: `Presets`. Darüber steht der Name des
  geladenen Presets; ist keines geladen, steht dort ein Strich `–`
  (S. 8, 48, 51, 52). Nach Änderungen bekommt der Name einen Stern `*` (S. 52).
- Es gibt **keinen eigenen Outputs-Tab**. Die Ausgangssteuerung sitzt dauerhaft
  rechts (siehe 1.3).

### 1.2 Kopfzeile des Inhaltsbereichs (ca. 7,5 % der Fensterhöhe)

- Links der Seitentitel in fetter Schrift: `Inputs`, `Mixer` oder `Routing`.
- Nur auf der Mixer-Seite: mittig eine Segmentleiste mit den Mixen
  `Mix A` … `Mix F` (S. 48, 49).
- Rechts außen, noch innerhalb des Inhaltsbereichs (also links neben der
  Outputs-Spalte): das Ellipsis-Menü `…`. Belegte Einträge: `Preferences`
  (S. 54, 29) und `Check for updates` (S. 57). Weitere Einträge: nicht belegt.
- Unter der Kopfzeile eine feine horizontale Trennlinie.

Im Hauptfenster **nicht** sichtbar: Gerätename, Sample Rate, Clock-/Sync-Status.
Diese stehen ausschließlich auf der Preferences-Seite (S. 54). Ein Gerätename
oder eine Geräteauswahl im Hauptfenster ist nicht belegt.

### 1.3 Rechte Spalte `Outputs` (ca. 13 % der Fensterbreite)

Dauerhaft sichtbar auf allen drei Seiten, eigene Hintergrundfläche, volle
Fensterhöhe (S. 8, 23, 24, 48, 51). Von oben nach unten:

1. Überschrift `Outputs` (fett).
2. Auswahl des gesteuerten Ausgangs: Text `Main outputs` mit kleinem runden
   Pfeil-Button. Das Dropdown enthält `Main outputs`, `Headphones 1`,
   `Headphones 2`; der aktive Eintrag trägt ein Häkchen (S. 23).
3. Großer Drehregler (Dial) mit Positionsbogen. Er spiegelt den
   Hardware-Regler in beide Richtungen (S. 23).
4. Zweiteiliger Umschalter `Main` | `Alt`. Ausgegraut, solange
   `Speaker switching` im Routing aus ist (S. 21, 24, 51).
5. Senkrechter Stereo-Pegelmesser mit Skala 0 / 6 / 12 / 18 / 24 / 30 / 36 /
   48 / 60 (dBFS, ohne Minuszeichen). Pre-Fader, also unabhängig vom Dial
   (S. 23, 24).
6. Unten: Button `Talk` mittig, darunter nebeneinander `Mute` und `Dim`
   (S. 24).

Auf dem Detailbild S. 23 ist oben links in der Spalte ein kleines
Panel-Symbol zu sehen. Ob die Spalte damit einklappbar ist: nicht belegt.

### 1.4 Farben und Flächen

- Hintergrund fast schwarz, Karten/Kanalzüge dunkelgrau mit feinem hellerem
  Rand, Text weiß bzw. grau für inaktive Elemente.
- Aktiv-Farbe für Schalter ist **Grün** (`+48V`, `Inst`, `Safe`, `Air`, Link,
  `Mute`, `Dim`, `Alt`, `Talk`) (S. 14, 15, 16, 19, 20, 22).
- Ausnahmen: `Air` im Modus „Presence & Drive" ist **Gelb/Ocker** (S. 20);
  im Mixer ist Mute **Blau** und Solo **Gelb** (S. 50).
- Pegelmesser: Grün unten, Verlauf nach Gelb/Orange oben (S. 8, 48, 50).
- Primärbuttons in Dialogen sind hell (weiß/hellgrau mit dunkler Schrift),
  Sekundärbuttons dunkel mit Rand (S. 18, 52, 53).

---

## 2. Inputs-Tab

Belegt durch S. 8 (Gesamtansicht), S. 12–20 (einzelne Bedienelemente).

### 2.1 Anordnung

- Die acht analogen Eingänge stehen als **senkrechte Kanalkarten
  nebeneinander** in einer Reihe. Jede Karte nimmt etwa 17 % der Fensterbreite
  ein; sichtbar sind gut vier Karten, der Rest wird über einen horizontalen
  Scrollbalken am unteren Rand erreicht (S. 8).
- Die Karten füllen fast die gesamte Höhe des Inhaltsbereichs.
- Im Screenshot S. 8 umrahmt eine rote Linie den gesamten Kartenbereich. Ob
  das Teil der App oder eine Hervorhebung des Handbuchs ist: nicht belegt.
- Digitale Eingänge (S/PDIF, ADAT) erscheinen im Inputs-Tab nicht; im
  Handbuch sind nur `Analogue 1` … zu sehen. Ob weiter rechts digitale
  Kanäle folgen: nicht belegt.

### 2.2 Aufbau einer Kanalkarte von oben nach unten

1. **Kanalname** zentriert, z. B. `Analogue 1` (S. 8). Umbenennen: nicht belegt.
   Auf S. 18 ist neben dem Namen von Kanal 1 ein kleines `…` zu sehen; dessen
   Funktion ist nicht belegt.
2. **Gain-Dial**: runder Knopf mit umlaufendem Bogen („Halo"). Bedienung:
   anklicken und Maus hoch/runter ziehen oder per Tab-Taste fokussieren und
   mit Pfeiltasten in 1-dB-Schritten ändern (S. 12).
3. **`Auto Gain`**: geteilter Button. Der Hauptteil startet Auto Gain für den
   Kanal, der Pfeil rechts öffnet ein Menü mit `Auto Gain all` und
   `Auto Gain multiple…` (S. 17, 18).
4. **Pegelmesser**: breiter senkrechter Balken, links daneben die Skala
   0–60, oben im Balken ein Zahlenfeld mit dem Spitzenwert (z. B. `-2.2`).
   Das Feld wird bei Übersteuerung rot (`0.0` rot hinterlegt, S. 18).
5. **Schalterreihe 1**: `+48V` und – nur bei Kanal 1 und 2 – `Inst`. Bei
   Kanälen ohne Inst steht `+48V` allein und zentriert (S. 8).
6. **Schalterreihe 2**: `Safe` und `Air`. `Air` ist ein geteilter Button mit
   Pfeil; das Menü bietet `Presence` (grüner Punkt) und `Presence & Drive`
   (gelber Punkt), der gewählte Modus trägt ein Häkchen. Ein Klick auf den
   Hauptteil schaltet den zuletzt gewählten Modus ein/aus (S. 20).
7. **Kanalnummer** groß und fett ganz unten (`1`, `2`, …).

### 2.3 Zustände

| Element | Aus | An |
|---|---|---|
| `+48V`, `Inst`, `Safe` | dunkler Button, heller Rand, weiße Schrift | grün gefüllt (S. 15, 16, 19) |
| `Air` | dunkel | grün bei Presence, gelb/ocker bei Presence & Drive (S. 20) |
| Link | dunkles Quadrat mit grauem Kettensymbol | grünes Quadrat (S. 14) |

### 2.4 Stereo-Link

- Zwischen zwei benachbarten Karten sitzt oben, auf Höhe der Namen, ein
  kleines quadratisches Ketten-Icon (S. 14).
- Verlinkt werden können nur Paare ungerade/gerade (1–2, 3–4 …) (S. 14).
- Im verlinkten Zustand verschmelzen beide Karten zu einer: ein Dial, ein
  `Auto Gain`, ein Schaltersatz, ein Stereo-Pegelmesser (zwei schmale Balken),
  unten die Nummer als Bereich (Darstellung `# - #`) (S. 14).
- Hinweis: Die Überschrift auf S. 14 trägt den Zusatz „coming soon".

### 2.5 Auto-Gain-Abläufe (nur zur Vollständigkeit, 4th Gen)

- Einzelkanal: Die Karte wird durch eine Statusanzeige ersetzt – blauer Ring
  als Countdown, Text `Auto Gain in progress`, Button `Cancel`; bei Fehler
  roter Ring mit Ausrufezeichen, `Auto Gain failed`, Button `Dismiss` (S. 17).
- Mehrkanal: modale Dialoge `Select channels` (2 × 4 Checkboxen),
  `Auto Gain in progress` (blaue Kreise + Fortschrittsbalken),
  `Auto Gain successful` / `complete` / `failed` (grüne Häkchen bzw. rote
  Ausrufezeichen je Kanal, Buttons `Done` bzw. `Close` / `Retry`) (S. 18, 19).

---

## 3. Outputs (kein eigener Tab)

Einen Outputs-Tab gibt es nicht. Die Funktionen verteilen sich so:

| Funktion | Ort | Beleg |
|---|---|---|
| Monitor-Lautstärke | Dial in der rechten Spalte | S. 23 |
| Welcher Ausgang geregelt wird | Dropdown `Main outputs` / `Headphones 1` / `Headphones 2` oben in der Spalte | S. 23 |
| `Mute` | Button unten rechts in der Spalte, grün wenn aktiv | S. 22, 24 |
| `Dim` (−18 dB) | Button daneben, grün wenn aktiv | S. 22, 24 |
| `Main` / `Alt` | Umschalter unter dem Dial; nur bedienbar, wenn `Speaker switching` an ist | S. 21, 24 |
| `Speaker switching` ein/aus | Toggle im Routing-Tab, Abschnitt `Main outputs` | S. 21, 51 |
| `Talk` | Button über `Mute`/`Dim`; gedrückt halten = momentan, Klick = einrastend | S. 24, 29 |
| Talkback-Ziele | Preferences → `Device` → `Talkback destinations` (Checkbox je Mix) | S. 29, 55 |
| Ausgang mono/stereo | Icon links in der Routing-Zeile | S. 51 |
| Quelle je Ausgang | Routing-Tab | S. 51 |

Weitere Details:

- Bei aktivem Speaker switching hat der Dial zwei unabhängige Pegel, einen
  für Main, einen für Alt; beim Umschalten springt er auf den jeweils
  gespeicherten Wert. Der Alt-Pegel wird beim Wiedereinschalten auf −48 dBFS
  zurückgesetzt (S. 21).
- Mute und Dim wirken standardmäßig auf die Main-Ausgänge 1–2 und lassen sich
  laut Text auf die Alt-Ausgänge umstellen (S. 22). Wo genau: nicht belegt.
- Bei aktivem Talk werden die übrigen Signale im Mix um 25 dB abgesenkt (S. 29).
- Einen eigenen Mono-Summen-Schalter für die Monitore gibt es nicht; „mono"
  bedeutet im Handbuch nur das Aufteilen eines Stereo-Ausgangs in zwei
  Einzelausgänge (S. 51).
- Pegelregler je Line-Ausgang 3–10: nicht belegt.

---

## 4. Mixer-Tab

Belegt durch S. 48 (Gesamtansicht), S. 49 (Mixe und Ziele), S. 50 (Kanalzug).

### 4.1 Mixe auswählen

- In der Kopfzeile, mittig, sitzt eine **Segmentleiste mit sechs Einträgen**
  `Mix A`, `Mix B`, `Mix C`, `Mix D`, `Mix E`, `Mix F` in einem gemeinsamen
  abgerundeten Rahmen. Der gewählte Mix ist als hellere Kachel hervorgehoben
  (S. 48, 49).
- Ein Klick wählt den Mix; der gesamte Inhaltsbereich zeigt dann die Fader
  dieses Mixes. Alle Mixe sind gleichzeitig aktiv und unabhängig (S. 49).
- Die Mixe sind Stereo-Mixe (Routing-Quellen `Mix A (Left)` / `Mix A (Right)`,
  S. 51).
- Mix umbenennen, kopieren/duplizieren, zurücksetzen: nicht belegt.

### 4.2 Ziel des Mixes (`Routed to`)

- Direkt unter der Kopfzeile liegt eine eigene schmale Zeile (ca. 5,5 % der
  Fensterhöhe): links der Text `Routed to` mit Pfeil-/Routing-Symbol, daneben
  je Ziel ein kleiner umrandeter Chip (z. B. `Output 1 - 2`, `Outputs 3 - 4`,
  `Headphones`, `Loopback`), ganz rechts ein Stift-Icon (S. 48, 49).
- Ohne Ziel steht dort `No outputs assigned` (S. 49).
- Klick auf einen Chip oder den Stift öffnet ein Popover direkt unterhalb,
  Titel `Mix A destinations` mit `X` zum Schließen. Inhalt: scrollbare
  Checkbox-Liste aller Ausgangspaare (`Output 1 - 2` … `Output 9 - 10`,
  `Headphones 1`, `Headphones 2`, …) sowie `Loopback` (S. 49).
- Ist ein Ausgang schon von einem anderen Mix belegt, steht dessen Name
  rechtsbündig in der Zeile (im Beispiel `Mix B` neben `Headphones`). Wird er
  trotzdem angehakt, überschreibt das die bisherige Zuordnung (S. 49).
- Ein Ausgang kann immer nur von **einem** Mix gespeist werden; ein Mix kann
  aber an beliebig viele Ausgänge gehen (S. 49).
- Dieselbe Zuordnung ist auch im Routing-Tab änderbar (S. 49, 51).

### 4.3 Kanalzüge

- Die Eingangskanäle stehen als schmale senkrechte Züge nebeneinander, jeder
  etwa 9 % der Fensterbreite; sichtbar sind gut sieben, der Rest per
  horizontalem Scrollbalken unten (S. 48).
- Rechts, durch eine senkrechte Linie abgetrennt und **nicht mitscrollend**,
  steht der Summenzug des gewählten Mixes (siehe 4.5).

Aufbau eines Zuges von oben nach unten (S. 50):

1. **Name** zweizeilig (`Analogue` / `1`), darunter eine farbige Linie – bei
   den analogen Kanälen rot (S. 48). Ob andere Quellgruppen andere Farben
   haben: nicht belegt.
2. **Pan**: kurzer horizontaler Schieber, Standard Mitte. Bei Stereo-Kanälen
   wirkt er als Balance.
3. **Fader** links: langer senkrechter Schieber mit breitem Griff und
   Mittellinie.
4. **Meter** rechts neben dem Fader, mit Skala 0 / 6 / 12 / 18 / 24 / 30 /
   36 / 48 / 60 rechts daneben. Post-Fader. Stereo-Kanäle zeigen zwei Balken.
5. **`M`** und **`S`** nebeneinander am Fuß. Mute leuchtet blau, Solo gelb.
   Mehrere Solos sind gleichzeitig möglich; bei Mute + Solo auf demselben
   Kanal gewinnt der zuletzt geklickte.

Der Fader beeinflusst nur den Mix, nicht das aufgenommene Signal (S. 50).

### 4.4 Kanalgruppen

- Laut Text speisen den Mixer: analoge Eingänge, digitale Eingänge
  (ADAT, S/PDIF) und Playback-Kanäle aus DAW/Software (S. 48).
- Im Screenshot sind die Kanäle in fester Reihenfolge von links nach rechts
  aufgereiht, beginnend mit `Analogue 1…8`. In einem Ausschnitt auf S. 49 ist
  zusätzlich ein Stereo-Zug `Playback 1-2` zu sehen – Playback-Kanäle
  erscheinen also als Stereo-Paare.
- Trennüberschriften zwischen Gruppen, einklappbare Sektionen, Kanäle
  hinzufügen/entfernen/ausblenden, Reihenfolge ändern: nicht belegt.
- Stereo-Link direkt im Mixer: nicht belegt. Belegt ist nur, dass verlinkte
  bzw. Stereo-Kanäle zwei Meter und Balance statt Pan haben (S. 50).
- Bei 176,4/192 kHz stehen die Mix-Quellen nicht zur Verfügung (S. 54).

### 4.5 Summenzug

- Ein einzelner, etwas schmalerer Zug (ca. 7 % Breite) rechts neben den
  Kanälen, Kopf mit dem Mixnamen (`Mix A`), darunter nur ein
  Stereo-Pegelmesser mit Skala (S. 48).
- Master-Fader, Mute oder Pan für den Mix sind im Screenshot **nicht**
  vorhanden. Die Gesamtlautstärke wird über den Dial der Outputs-Spalte bzw.
  den Kopfhörerregler geregelt (S. 30).

---

## 5. Routing-Tab

Belegt durch S. 51 (Gesamtansicht und Details), S. 21 (Speaker switching),
S. 30 (Kopfhörer).

### 5.1 Modell

**Eine Tabelle, eine Zeile je Ausgang, ein Dropdown je Zeile.** Es gibt keine
Matrix und keine Kabeldarstellung. Die Seite scrollt vertikal (Scrollbalken
am rechten Rand des Inhaltsbereichs).

Die Tabellen sind linksbündig und belegen nur etwa die linke Hälfte des
Inhaltsbereichs (ca. 40 % der Fensterbreite); rechts bleibt Leerraum.

### 5.2 Abschnitte von oben nach unten

1. **`Main outputs`**
   - Darunter die Zeile `Speaker switching` mit Toggle (aus: grau; an: grün
     mit Häkchen im Knopf) (S. 21, 51).
   - Tabelle mit Kopf `Output` | `Source` und zwei Zeilen: `Main` –
     `Output 1 - 2` und `Alt` – `Output 3 - 4`. Die Kürzel `Main`/`Alt` stehen
     fett in der linken schmalen Spalte.
   - Beide Zeilen teilen sich **ein** Source-Dropdown, das vertikal mittig
     zwischen ihnen sitzt.
   - Solange Speaker switching aus ist, ist die Alt-Zeile ausgegraut und
     `Output 3 - 4` erscheint zusätzlich als normale Zeile unter
     `Analogue outputs` (S. 51).
2. **`Analogue outputs`**: `Output 3 - 4`, `Output 5 - 6`, `Output 7 - 8`,
   `Output 9 - 10`, `Headphones 1`, `Headphones 2`.
3. **`Digital outputs`**: laut Text S/PDIF, ADAT und Loopback (S. 51). Die
   einzelnen Zeilen sind im Screenshot abgeschnitten – genaue Beschriftungen
   nicht belegt.

### 5.3 Aufbau einer Zeile

Von links nach rechts (S. 51):

1. **Stereo-/Mono-Icon** in einem kleinen Kästchen: zwei überlappende Kreise
   = Stereo-Paar, ein einzelner Kreis = in zwei Mono-Ausgänge geteilt.
2. **Ausgangsname** (`Output 5 - 6`).
3. **Source-Dropdown** mit Rahmen und Pfeil rechts, etwa so breit wie die
   Namensspalte.
4. **Mini-Pegelmesser**: zwei sehr schmale senkrechte Balken direkt rechts
   neben dem Dropdown; zeigen, was am Ausgang anliegt.

Die Zeile unter dem Mauszeiger bzw. die fokussierte Zeile ist heller
hinterlegt, die übrigen wirken abgedunkelt (S. 51).

### 5.4 Quellen

- Mögliche Quellen: Hardware-Eingänge, Playback-Kanäle (`Playback 1 - 2`, …)
  und die Mixe (`Mix A`, …) (S. 51). Werkseinstellung laut Screenshot:
  Mains und Kopfhörer auf `Mix A`, Line 3–10 auf das gleichnamige
  Playback-Paar.
- Aufbau des aufgeklappten Menüs (Gruppierung, Reihenfolge, Suchfeld):
  nicht belegt.

### 5.5 Mono-Split

- Klick auf das Stereo-Icon teilt die Zeile in zwei Zeilen `Output 3` und
  `Output 4` mit je eigenem Dropdown. Die Quellen heißen dann z. B.
  `Mix A (Left)` und `Mix A (Right)`. Das Icon wird zum Einzelkreis und steht
  vertikal mittig über beide Zeilen (S. 51).
- Klick auf den Einzelkreis macht daraus wieder ein Paar (S. 51).

### 5.6 Loopback

- Loopback ist ein **Ziel**, kein eigener Schalter: Man wählt `Loopback` im
  Popover `Mix X destinations` oder weist in der Routing-Tabelle dem
  Loopback-Ausgang eine Quelle zu (S. 49, 51).
- Im DAW erscheint Loopback beim 4th Gen als Eingangskanäle 9–10 (S. 47).

### 5.7 Routing-Presets

Eigene Routing-Presets (Vorlagen wie „Direct Routing") sind nicht belegt.
Routing wird über die allgemeinen Presets mitgesichert (Abschnitt 7).

---

## 6. Einstellungen (`Preferences`)

Aufruf: `…` oben rechts → `Preferences` (S. 54). Auf S. 29 wird dieselbe Seite
„settings page" genannt.

### 6.1 Aufbau

- Zweispaltig (S. 54): links eine Navigationsliste (ca. 30 % Breite) mit Icon
  und Text je Zeile, rechts der Inhalt mit Titel in der Kopfzeile.
- Einträge in dieser Reihenfolge:
  1. `Sample rate & clocking` (Uhr-Icon)
  2. `Device` (Buchsen-Icon)
  3. `Application` (Fenster-Icon)
  4. `Remote devices` (Telefon-Icon)
- Der aktive Eintrag hat eine umrandete, heller gefüllte Kachel.
- Ob Preferences ein eigenes Fenster, ein Overlay oder ein Seitenwechsel im
  Hauptfenster ist und wie man zurückkommt: nicht belegt.

### 6.2 `Sample rate & clocking` (S. 54, 55)

- Rechts in der Kopfzeile eine Status-Pille `Synced` mit grünem Punkt. Das
  ist die einzige belegte Sync-Anzeige der App. Darstellung im nicht
  synchronen Zustand: nicht belegt.
- `Sample rate (kHz)`: Radioliste untereinander `44.1`, `48`, `88.2`, `96`,
  `176.4`, `192`. Neben den oberen Raten (88,2–192) steht, mit Klammerlinie
  verbunden, ein Hinweis mit Ausrufezeichen-Icon und Link `Learn more`.
- `Clock source` mit Link `Learn more` und kurzem Erklärtext; Radioliste
  `Internal`, `ADAT`, `S/PDIF`.
- Digital-IO-Modi (im Handbuch als „coming soon" markiert, kein Screenshot):
  S/PDIF-Modus (`RCA (Coaxial)` oder `Optical`) und ADAT-Modus (`Single` /
  `Dual`). Genaue Platzierung: nicht belegt.

### 6.3 `Device` (S. 55, 29)

- `Talkback destinations`: Erklärzeile, darunter Checkboxen `Mix A` … `Mix F`
  untereinander.
- `Device reset`: Button `Reset to default settings` mit Sicherheitsabfrage
  („Are you sure?", Button `Reset`). Presets bleiben erhalten.
- Umschaltung Talk momentan/einrastend wird auf S. 29 erwähnt; eine eigene
  Option dafür ist nicht belegt (beschrieben ist nur Halten vs. Klicken).

### 6.4 `Application` (S. 55)

- Einzige belegte Option: Checkbox `Share usage data with Focusrite`.
- Sprache, Theme, Verhalten beim Schließen: nicht belegt.

### 6.5 `Remote devices` (S. 56)

Verwaltung gekoppelter Mobilgeräte der Begleit-App. Für das eigene Projekt
ohne Bedeutung.

---

## 7. Presets

Belegt durch S. 52 und S. 53.

- **Ort**: `Presets` unten in der linken Leiste. Ein Klick öffnet einen
  **modalen Dialog** mittig über dem abgedunkelten Hauptfenster (ca. 40 % der
  Fensterbreite).
- **Leerzustand**: grünes Lesezeichen-Icon in einer Kachel, Überschrift
  `Get started with Presets`, kurzer Text, Buttons `Cancel` und `+ New Preset`.
- **Liste**: Titel `Presets`, Zeile `Your saved Presets` mit Button
  `+ New Preset` rechts, darunter ein Kasten mit Radio-Einträgen. Unten
  `Cancel` und `Load`. Laden = Eintrag wählen, dann `Load`.
- **Zeilenmenü**: Beim Überfahren erscheint rechts in der Zeile `…`; das
  Menü enthält `Overwrite`, `Rename`, `Delete`, jeweils mit Icon. Overwrite
  und Delete verlangen eine Bestätigung und sind nicht rückgängig zu machen.
- **Neu**: Dialog `Save a new Preset` mit Feld `Preset name` (grüner
  Fokusrahmen), Hinweis, dass Input-, Mixer- und Device-Einstellungen
  gespeichert werden, Buttons `Back` und `Save Preset`.
- **Umbenennen**: Dialog `Rename your Preset`, Feld `Preset name`, Buttons
  `Cancel` und `Rename`.
- **Inhalt eines Presets** (S. 52): je Eingang Gain, +48V, Inst, Safe, Air,
  Link; im Mixer Ziel (`Routed to`), Pan/Balance, Fader, Mute/Solo.
- **Anzeige**: Der Name des aktiven Presets steht unten links über
  `Presets`; ein `*` markiert ungespeicherte Änderungen.
- Presets liegen auf dem Rechner, nicht im Gerät (S. 52). Export/Import:
  nicht belegt.

---

## 8. Interaktionen

| Interaktion | Verhalten | Beleg |
|---|---|---|
| Doppelklick auf Fader oder Pan | Zurücksetzen auf Standard | S. 50 |
| Alt/Option + Klick auf Fader oder Pan | ebenfalls Zurücksetzen | S. 50 |
| Dial ziehen | Maus hoch/runter ändert den Wert | S. 12 |
| Tab-Taste | bewegt den Fokus zum nächsten Bedienelement | S. 12 |
| Pfeiltasten auf fokussiertem Gain | ±1 dB | S. 12 |
| `Talk` halten / klicken | momentan / einrastend | S. 29 |
| Geteilte Buttons (`Auto Gain`, `Air`) | Hauptteil = Aktion, Pfeil = Menü | S. 18, 20 |
| Hover über Preset-Zeile | blendet `…` ein | S. 52, 53 |
| Klick auf Chip oder Stift bei `Routed to` | öffnet Ziel-Popover | S. 49 |
| Klick auf Stereo-Icon im Routing | teilt/verbindet Ausgangspaar | S. 51 |

Die App ist laut Handbuch mit Screenreadern und vollständig per Tastatur
bedienbar (S. 8).

Nicht belegt: Rechtsklick-Menüs, weitere Tastenkürzel, Feineinstellung mit
Shift/Ctrl, Mausrad, Tooltips, Umbenennen von Kanälen oder Mixen, direkte
Zahleneingabe an Fadern, dB-Anzeige am Fader, Undo/Redo.

Farben der Zustände: siehe Abschnitt 1.4 und Tabelle 2.3.

---

## 9. Abbildungen

Alle Maße beziehen sich auf die in das PDF eingebetteten Screenshots.

**S. 8 – Gesamtansicht Inputs.** Linke Leiste mit `Inputs` als aktiver
Kachel. Inhaltsbereich: vier vollständige Kanalkarten `Analogue 1–4` und eine
angeschnittene fünfte, alle innerhalb eines rot umrandeten Bereichs mit
Scrollbalken unten, der etwa die Hälfte der Breite überdeckt. Jede Karte:
Name, Dial, `Auto Gain` mit Pfeil, Meter mit Spitzenwert-Feld (−2.2, −0.5,
−3.9, −0.2), grün-gelber Pegel bis etwa −6, darunter `+48V` (+ `Inst` bei 1
und 2), `Safe`, `Air ▾`, große Nummer. Rechts die Outputs-Spalte; `Main`/`Alt`
und `Talk` ausgegraut, Meter leer.

**S. 14 – Link.** Ketten-Icon dunkel (aus) und grün (an). Daneben zwei
schematische Karten: unverlinkt zwei Karten mit Icon dazwischen; verlinkt eine
Karte mit grünem Icon, einem Dial, einem Stereo-Meter und `# - #` als Nummer.

**S. 15, 16, 19 – Schalter.** `+48V`, `Inst`, `Safe` jeweils als dunkler
Button mit Rand (aus) und grün gefüllt (an).

**S. 17 – Auto Gain Einzelkanal.** Karte `Analogue 1` mit blauem Ring,
`Auto Gain in progress`, `Cancel`; Fehlerfall mit rotem Ring, Ausrufezeichen
und `Dismiss`.

**S. 18, 19 – Auto Gain Mehrkanal.** Menü unter dem Pfeil mit `Auto Gain all`
und `Auto Gain multiple…`; Dialoge mit 2 × 4 Raster für Auswahl, Fortschritt
(blaue nummerierte Kreise, blauer Balken) und Ergebnis (grüne Häkchen, rote
Ausrufezeichen, nicht beteiligte Kanäle als leere Kreise).

**S. 20 – Air.** Button dunkel (aus), grün (Presence), gelb (Presence &
Drive). Aufgeklapptes Menü mit zwei Einträgen, farbigem Punkt hinter dem
Namen und Häkchen vor dem aktiven Eintrag.

**S. 21 – Speaker switching.** Abschnitt `Main outputs` einmal mit Toggle aus
(Alt-Zeile grau) und einmal an (Toggle grün, beide Zeilen weiß). Ein
gemeinsames Dropdown `Playback 1 - 2`.

**S. 22 – Dim/Mute.** Beide Buttons je dunkel (aus) und grün (an).

**S. 23, 24 – Outputs-Spalte im Detail.** Ganze Spalte hochkant; Dropdown
mit drei Einträgen; Dial mit hellem Bogen links; Umschalter `Main` | `Alt`
mit `Main` als heller Kachel; Meter mit Skala; Block `Talk` über `Mute` |
`Dim`.

**S. 48 – Gesamtansicht Mixer.** Kopfzeile: `Mixer` links, mittig die
Segmentleiste `Mix A`–`Mix F` (A aktiv), `…` rechts. Darunter `Routed to` mit
Chip `Output 1 - 2` und Stift. Sieben vollständige Züge `Analogue 1–7` plus
ein angeschnittener achter, jeder mit roter Linie unter dem Namen, Pan mittig,
Fader bei etwa −9, Meter grün bis orange, `M` `S` unten. Rechts der senkrechten
Trennlinie der Zug `Mix A` nur mit Stereo-Meter. Scrollbalken unten über etwa
ein Drittel der Breite. Outputs-Spalte wie auf S. 8.

**S. 49 – Mixe und Ziele.** (a) Segmentleiste allein. (b) Popover
`Mix A destinations` mit Checkboxen, `Output 1 - 2`, `Headphones 1` und
`Headphones 2` angehakt, Scrollbalken rechts. (c) Konfliktfall: Zeile
`Headphones` hervorgehoben, rechts `Mix B`. (d) `Routed to`-Zeile mit vier
Chips `Outputs 1 - 2`, `Outputs 3 - 4`, `Headphones`, `Loopback` und Stift.
In (c) ist rechts ein Stereo-Zug `Playback 1-2` angeschnitten.

**S. 50 – Kanalzug.** Einzelner Zug `Analogue 1` mit Ziffern 1–5 an Name,
Pan, Fader, Meter und `M`/`S`. Im Text kleine Bilder: `M` dunkel/blau, `S`
dunkel/gelb.

**S. 51 – Routing.** Gesamtansicht: `Routing` aktiv in der Leiste; Abschnitte
`Main outputs` (Toggle aus, `Main Output 1 - 2`, graue Zeile
`Alt Output 3 - 4`, ein Dropdown `Mix A`), `Analogue outputs` (sechs Zeilen
mit Stereo-Icon, Dropdown, Mini-Meter), angeschnitten `Digital outputs`.
Tabellen nur in der linken Hälfte, vertikaler Scrollbalken rechts. Details:
hervorgehobene Zeile `Output 3 - 4`; dieselbe Zeile geteilt in `Output 3` /
`Output 4` mit `Mix A (Left)` / `Mix A (Right)` und Einzelkreis-Icon.

**S. 52, 53 – Presets.** Leerzustand-Dialog über abgedunkelter
Inputs-Ansicht; Liste mit einem bzw. drei Radio-Einträgen; Zeilenmenü mit
jeweils hervorgehobenem `Overwrite`, `Rename` oder `Delete`; Dialoge
`Save a new Preset` und `Rename your Preset`.

**S. 54 – Preferences.** Linke Liste mit vier Einträgen, erster aktiv. Rechts
Titel `Sample rate & clocking`, Pille `Synced` mit grünem Punkt, Radiolisten
für Sample Rate (44.1 gewählt) und Clock Source (`Internal` gewählt).

**S. 55 – Talkback destinations.** Überschrift, Erklärzeile, sechs Checkboxen
`Mix A`–`Mix F`, A und B angehakt.

---

## 10. Übertragung auf Scarlett 18i20 3rd Gen

Die Hardware-Angaben zum 3rd Gen stammen aus der Aufgabenstellung, nicht aus
dem Handbuch. Die Hinweise zur Umsetzung sind Vorschläge und gegen den
tatsächlichen ALSA-Treiber zu prüfen.

### 10.1 Übernehmen wie gezeigt

| Element der Control-2-Ansicht | 3rd Gen |
|---|---|
| Dreispaltiges Fenster, Nav links, Outputs rechts | unverändert |
| Tabs `Inputs`, `Mixer`, `Routing`, unten `Presets` | unverändert |
| `…`-Menü mit Einstellungen | unverändert |
| Outputs-Spalte: Dial, `Mute`, `Dim` | vorhanden (Hardware-Monitorlautstärke mit Mute/Dim) |
| `Main` / `Alt` und `Speaker switching`-Toggle | vorhanden |
| `Talk` und Talkback-Ziele je Mix | vorhanden |
| Routing-Tabelle mit Dropdown je Ausgang | passt direkt |
| Mono-Split je Ausgangspaar | möglich, da intern einzeln geroutet wird |
| Loopback als Ziel | vorhanden: PCM-Capture-Paar, das aus einem Mix gespeist wird |
| Clock source, Sync-Status, Sample Rate | in die Einstellungen |

### 10.2 Anpassen

**Inputs-Karte.** Der 3rd Gen hat keine softwaregesteuerte Vorverstärkung.

- Gain-Dial weglassen (oder nicht bedienbar darstellen – ein Dial ohne
  Funktion wäre irreführend). Der Meter rückt nach oben.
- `Auto Gain` und `Safe` entfallen.
- `Air` ist ein einfacher Ein/Aus-Schalter auf den Kanälen 1–8, ohne
  Dropdown und ohne den gelben Drive-Zustand.
- Neu: `Pad` auf den Kanälen 1–8. Sinnvoller Platz ist die Position von
  `Safe`, sodass das Raster aus zwei Reihen erhalten bleibt.
- `Inst` nur auf den Kanälen 1–2, wie im Original.
- `+48V` schaltet in zwei Gruppen (1–4 und 5–8), nicht je Kanal. Entweder ein
  gemeinsamer Schalter, der die vier Karten überspannt, oder vier Buttons,
  die sichtbar gemeinsam schalten. Die Gruppierung muss erkennbar sein.
- Stereo-Link der Vorverstärker entfällt als Hardwarefunktion; möglich wäre
  ein rein visuelles Zusammenfassen zweier Karten.

Vorschlag für die Karte von oben nach unten: Name – Meter – `+48V` (Gruppe) /
`Inst` (nur 1–2) – `Pad` / `Air` – Nummer.

**Mixer.**

- 12 Mono-Busse ergeben **sechs Stereo-Mixe**. Die Segmentleiste `Mix A`–
  `Mix F` passt damit genau. Soll auch der Mono-Betrieb einzelner Busse
  erreichbar sein, braucht es dafür eine Erweiterung, die das Original
  nicht kennt.
- 25 Mixer-Eingänge statt fester Kanäle: Welche Quelle auf welchem
  Mixer-Eingang liegt, wird beim 3rd Gen über das Routing bestimmt. Die
  Züge sollten daher den Namen der tatsächlich zugewiesenen Quelle zeigen
  (und optional den eigenen Kanalnamen). Es können nicht alle Eingänge und
  alle 20 Playback-Kanäle gleichzeitig im Mixer liegen.
- Pan, Mute und Solo sind beim 3rd Gen keine Gerätefunktionen. Ein
  Stereo-Mix besteht aus zwei Bussen mit je einem Pegel pro Eingang; Pan
  muss als Pegelpaar berechnet, Mute/Solo als gemerkter Zustand in der App
  umgesetzt werden.
- Meter je Kanalzug und Summenmeter nur, soweit der Treiber Pegel an diesen
  Punkten liefert – prüfen.
- Summenzug ohne Fader wie im Original.
- Bei hohen Sample Rates verringert sich die Zahl der nutzbaren Kanäle;
  betroffene Züge ausgrauen statt entfernen.

**Routing.**

- Ausgangsliste des 3rd Gen: zehn Line-Ausgänge, S/PDIF, ADAT, dazu die
  Mixer-Eingänge und die PCM-Capture-Kanäle als weitere Senken. Das Original
  zeigt nur physische Ausgänge und Loopback. Für den 3rd Gen sind zwei
  zusätzliche Abschnitte nötig, die es im Original nicht gibt, z. B.
  `Mixer inputs` und `PCM capture`.
- `Headphones 1` / `Headphones 2` sind beim 3rd Gen keine eigenen Ausgänge,
  sondern hängen an Line-Ausgangspaaren. Entweder als Beschriftung an den
  betreffenden Zeilen führen oder weglassen.
- `Main` = Line 1–2, `Alt` = Line 3–4, gemeinsames Dropdown wie im Original.
- Loopback: als Zeile unter `Digital outputs` bzw. `PCM capture` und als
  Checkbox im Ziel-Popover des Mixers.

**Outputs-Spalte.**

- Dropdown `Main outputs` / `Headphones 1` / `Headphones 2` entfällt oder
  wird durch die Auswahl ersetzt, welche Line-Ausgänge dem Hardware-Regler
  folgen. Die Kopfhörerpegel des 3rd Gen sind analoge Regler ohne
  Softwarezugriff.
- Pegelmesser der Monitorausgänge nur, wenn der Treiber sie liefert.

**Einstellungen.**

- `Sample rate & clocking`: Clock Source und Sync-Status übernehmen. Die
  Sample Rate wird unter Linux üblicherweise vom Audioserver vorgegeben;
  entweder nur anzeigen oder die Auswahl an PipeWire weiterreichen.
- `Device`: Talkback-Ziele als Checkbox je Mix, Reset auf
  Werkseinstellungen.
- `Application`: hier gehören die eigenen Optionen hin (View Mode, Theme,
  Sprache, Verhalten beim Schließen/Tray).
- `Remote devices` entfällt.

### 10.3 Weglassen (nur 4th Gen)

- Gain-Dial mit Halo und Tastatursteuerung des Gains
- `Auto Gain` einschließlich aller Dialoge
- `Safe` (Clip Safe)
- Air-Modus „Presence & Drive" und das Air-Dropdown
- Preamp-Link als Gerätefunktion
- getrennte Software-Pegel für `Headphones 1` / `2`
- Begleit-App / `Remote devices`
- Firmware- und App-Update-Dialoge

---

## 11. Offene Punkte

Im Handbuch nicht zu finden und vor der Umsetzung selbst festzulegen:

- Kanal- und Mixnamen ändern
- Mixe kopieren, zurücksetzen
- Kanäle im Mixer ein-/ausblenden, gruppieren, sortieren
- Inhalt und Gruppierung des aufgeklappten Source-Menüs
- genaue Zeilen unter `Digital outputs`
- Routing-Vorlagen
- Rechtsklick-Menüs, Tooltips, weitere Tastenkürzel
- Anzeige des Gerätenamens und des Zustands „kein Gerät verbunden"
- wie Preferences geöffnet und geschlossen wird (Fenster, Overlay, Seite)
- Darstellung des nicht synchronen Zustands
