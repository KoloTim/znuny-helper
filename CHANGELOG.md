# Changelog

Alle nennenswerten Änderungen am Znuny Helper werden hier festgehalten. Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.0.0/).

## [1.17.2] – 2026-12-17

### Fixed
- **Suche: Cursor verschwand beim Tippen (Firefox, gemeldet mit abgeschalteter Alternative).** Gemeldet wurde: „in Firefox verschwindet beim Tippen in die Suchfelder der blinkende Cursor, man kann nicht tippen – nur mit ausgeschalteter Ticketnummer-Suche tritt das nicht auf."
  - **Ursache:** Der Suchaufbau prüfte bei jedem Durchlauf, ob `#zh-search-history-block` existiert – `getOrCreateSearchHistoryBlock()` **entfernt dieses Element aber immer**. Die Abkürzung „schon aufgebaut, nichts zu tun" war damit tot: Jede DOM-Änderung (Suchverlauf, Vorschläge, Tippen) baute das Formular komplett neu, und dabei wurden die Eingabefelder per `appendChild` im DOM **verschoben**. Firefox verliert beim Verschieben eines Eingabefelds Fokus und Cursor; Chrome nicht – deshalb fiel es nur dort auf.
  - **Korrektur:** Der Früh-Ausstieg prüft jetzt, ob der Block und **beide Zeilen** (`zh-fulltext-row`, `zh-ticketnumber-row`) stehen. Zeilen und Felder werden nur noch eingehängt, wenn sie nicht schon dort hängen (`parentElement !== …`).
  - **Zusätzlich:** Der Fokus wird nur noch gesetzt, wenn der Nutzer nicht gerade in einem Eingabefeld tippt – ein Fokusklau kann den Cursor nicht mehr wegnehmen.
- **Infinite Scroll auf `AgentTicketStatusView`:** Stand kein `StartHit` in der Adresse, war der erste Kandidat `StartHit=1` – dieselbe Seite. Die Grenze wird jetzt aus dem Pager-Bereich gelesen (`1-35 von 554` → weiter bei 36), sodass gleich die richtige Folgeseite probiert wird.

### Tests
- Neues Szenario **`suche-tippen-bleibt`**: tippen in `#Fulltext` bei ausgelösten DOM-Änderungen, Fokus und Wert müssen bleiben. Es zählt zusätzlich **Knotenbewegungen** in der Suchzeile – die Gegenprobe ohne Korrektur ergab **10**, mit Korrektur **0**. Der reine Fokus-Test war in Chromium auch ohne Korrektur grün (Firefox-spezifisch), deshalb misst er jetzt den Mechanismus.
- Neue Prüfungen: Früh-Ausstieg ohne `historyBlockPresent`, Einhängen nur bei Bedarf, Fokus-Schutz, StartHit-Grenze aus dem Pager.
- 451 Prüfungen, 22 Klick-Szenarien, 7 Rauchtest-Seiten grün.
## [1.17.1] – 2026-12-14

### Changed
- **Weitere Regler-Bereiche** – „alles" auf Anschlag möglich:

  | Regler | vorher | jetzt |
  | --- | --- | --- |
  | **Menge** | 40–160 % | **25–400 %** |
  | **Tempo** | 50–200 % | **25–600 %** |
  | **Größe** | 70–160 % | **50–400 %** |

  - Bei 400 % Menge und Tempo ist es ein echter Schneesturm (im Test 212 Flocken statt ~53).
  - **Sicherheitsdeckel 420 Flocken**: mehr bringt optisch nichts und würde die Bildrate auf schwachen Rechnern drücken.
  - Regler-Schrittweite jetzt 5 % statt 10 % für feinere Einstellung.

### Tests
- Grenzen und Popup-Felder auf 25–400 / 25–600 / 50–400 geprüft, Deckel geprüft.
- Neues Szenario **`schnee-sturm`** (400/600/400): Reglerstand `400%|600%|400%`, 212 Flocken, läuft.
- 447 Prüfungen, 21 Klick-Szenarien, 7 Rauchtest-Seiten grün.
## [1.17.0] – 2026-12-14

### Added
- **Drei Regler für den Schnee** (Popup → *Saison*):
  | Regler | Bereich | Wirkung |
  | --- | --- | --- |
  | **Menge** | 40–160 % | Anzahl der Flocken |
  | **Tempo** | 50–200 % | Fallgeschwindigkeit |
  | **Größe** | 70–160 % | „Volumen" der Flocken (feiner Staub bis große Flocken) |
  - 100 % ist der Standard – das Verhalten bleibt wie bisher.
  - Änderungen wirken **sofort** auf der geöffneten Seite (kein Neuladen): Die Simulation legt die Flocken im 0,7-s-Takt neu an, sobald sich ein Regler ändert.
  - Die Flocken-Sprites werden in der eingestellten Größe **neu vorgerendert**, damit große Flocken nicht unscharf hochskaliert werden.
  - Girlande, Kranz und Baum bleiben unberührt; „Bewegung reduzieren" wirkt weiterhin zusätzlich.
  - Der Reglerstand steht als `data-zh-xmas-regler` auf der Seite (Diagnose).

### Tests
- Neue Prüfungen: Einstellungen und Popup-Felder vorhanden, Werte werden begrenzt (`40,160,100,100`), Regler wirken in Aufbau und Bewegung, Neuanlegen ohne Neuladen, Reglerstand in der Diagnose.
- Neues Szenario **`schnee-regler`**: mit 160 % Menge sind es 85 statt ~53 Flocken, Reglerstand `160%|160%|140%`.
- 445 Prüfungen, 20 Klick-Szenarien, 7 Rauchtest-Seiten grün.
## [1.16.0] – 2026-12-11

### Changed
- **Weihnachtsdeko und Schnee haben jetzt getrennte Zeitfenster.** Bisher verschwand am 26. Dezember alles auf einmal.
  - **Deko** (Girlande, Adventskranz, Baum, Schlitten, Geschenke, Minispiele): 1. November bis einschließlich **25. Dezember**. Ab dem 26.12. wird sie abgeräumt.
  - **Schnee**: 1. November bis einschließlich **31. Januar**. Ab dem 26.12. bleibt also nur der Schnee – ohne Deko.
  - Der Schalter „Weihnachtsdeko" gilt für beides; ab Februar ist beides aus.
- Diagnose zeigt jetzt `dekoSaison` und `schneeSaison` getrennt.

### Fixed (Testwerkzeug)
- Der Klick-Test brach gelegentlich mit `EPERM` ab, weil Windows das temporäre Profilverzeichnis nach dem Beenden noch festhält. Das Aufräumen ist jetzt fehlertolerant – ein Testlauf wird davon nicht mehr abgebrochen.

### Tests
- Neue Prüfungen für beide Saisons: 25./26. Dezember, Silvester, 31. Januar, 1. Februar, Juli.
- 440 Prüfungen, 19 Klick-Szenarien, 7 Rauchtest-Seiten grün.
## [1.15.0] – 2026-12-10

### Fixed
- **Strg+Enter sendete nicht mehr aus dem Schnellantwortfenster** (und aus anderen Rahmen). Drei Ursachen, alle in der Bindung des Tastenkürzels:
  1. Rahmen wurden **einmal** beim Start gebunden. Der Editor mancher Fenster (CKEditor) ist ein **Rahmen im Rahmen** und entsteht erst Sekunden später – er bekam nie einen Zuhörer.
  2. Ein Dokument wurde als „gebunden" **gemerkt, bevor** das Binden geklappt hatte. War es beim ersten Versuch noch nicht fertig, wurde es nie wieder angefasst.
  3. Nach neuen Rahmen wurde nur in der obersten Ebene gesucht, nicht innerhalb bereits gebundener Dokumente.
  - Jetzt: alle erreichbaren Dokumente werden **rekursiv** (bis Tiefe 4) eingesammelt, jedes bekommt einen eigenen Beobachter **und** es läuft ein Takt von 1,5 s als Rückfallebene. Ein Dokument gilt erst als gebunden, wenn der Zuhörer wirklich sitzt.
- Das Kürzel greift damit auch im Antwortfenster, im Editor und in Dialogen, die erst später aufgehen.

### Tests
- Neues Szenario **`strg-enter-im-editor`**: ein Antwortfenster, dessen Editor-Rahmen erst nach 2 s entsteht – Strg+Enter muss dort erkennen und „Übermitteln" auslösen. Vor der Korrektur schlug genau dieses Szenario fehl (`gebunden: nein`), jetzt ist es grün.
- Neue Prüfungen für die rekursive Suche, die Beobachtung von innen und die Reihenfolge „erst binden, dann merken".
- 429 Prüfungen, 19 Klick-Szenarien, 7 Rauchtest-Seiten grün.
## [1.14.2] – 2026-12-07

### Fixed
- **Infinite Scroll auf der Suchergebnisseite – jetzt mit der echten Ursache.** Der Diagnosebericht zeigte: Die Liste blättert über **`StartHit`** (`36-70 von 2000`, nächster Link `StartHit=71`), nicht über `SearchPage`. Mein Code hat zuerst `StartHit=176` geraten (Schritt 140 statt 35), dann `SearchPage`/`Page` – der richtige Link kam zuletzt und wurde nie erreicht.
  - Neu: Die nächste Seite wird direkt aus den **Pager-Links** gelesen: der kleinste `StartHit`, der größer ist als der aktuelle. Keine Schätzung mehr.
  - Die Schrittweite kommt aus der Differenz zweier Links (36 → 71 = 35) statt aus dem Pager-Text.
  - Nach dem Laden wird die Folgeseite ebenfalls aus den Links des geladenen Dokuments bestimmt.
  - Reihenfolge der Kandidaten: Pager-Link → `SearchPage` → `Page` → `StartHit` (Schätzung).

### Tests
- Das Beispielblatt bildet die echte Seite nach: Pager über `StartHit`, Seite 1 mitten in der Liste (`36-70 von 2000`), Folgeseiten nur unter `StartHit=71` und `106` bedient – falsche Parameter laufen ins Leere und fallen auf.
- 426 Prüfungen, 18 Klick-Szenarien, 6 Rauchtest-Seiten grün.
## [1.14.1] – 2026-12-07

### Fixed
- **Infinite Scroll auf einer frischen Suche** (weiterhin nur ab Seite 2). Statt einen Seitenparameter zu raten, werden jetzt **mehrere Adressen der Reihe nach probiert**: der Pager-Link, `SearchPage=N+1`, `Page=N+1` und – falls bekannt – `StartHit`. Was keine neuen Zeilen bringt oder fehlschlägt, wird still verworfen und die nächste Variante versucht; erst wenn keine übrig ist, endet die Liste. Damit ist es egal, über welchen Parameter die Ansicht blättert.
- **Geraten wird nur bei Anlass:** ohne Pager-Hinweis und außerhalb von Suchseiten entstehen keine Kandidaten – sonst hätte eine ruhige Liste („Gesperrte Tickets", 3 Einträge) wieder eine blinkende Fehlermeldung gezeigt.
- **Diagnose sagt jetzt, warum es stoppt:** Aktion, erkannter Seitenparameter, aktuelle Adresse und die Liste der Kandidaten, die probiert würden (`Kandidaten: … | …`).

### Tests
- 426 Prüfungen (neu: beide Seitenparameter, „rät nur bei Anlass", stilles Weiterschalten, Kandidaten in der Diagnose), 18 Klick-Szenarien, 6 Rauchtest-Seiten grün.
## [1.14.0] – 2026-12-07

### Removed
- **Eigener Dunkelmodus samt Farbschemata wieder entfernt.** Der Ansatz – Znunys Oberfläche nachträglich Fläche für Fläche umzufärben – hat sich als nicht tragfähig erwiesen: Ohne die echten CSS-Dateien blieben immer wieder weiße Kästen, ausgewaschene Felder oder falsch gefärbte Bedienelemente. Jede Korrektur schloss eine Stelle und öffnete eine andere.
  - Entfernt: Popup-Abschnitt *Darstellung* (Dunkelmodus, Farbschema), das Vorlauf-Skript `src/dark-early.js`, die Nachfärbe-Logik, die Farbschemata und die zugehörigen Tests.
  - **Empfehlung im README:** für dunkle Oberflächen ein ausgereiftes Addon wie *Dark Reader* nutzen. Es arbeitet mit einem anderen Verfahren (ganze Seite invertieren, Bilder ausgenommen) und deckt auch Bereiche ab, die eine Erweiterung nicht kennt.
  - Die Weihnachtsdeko erkennt Dark Reader weiterhin und wählt dann ihre eigene, dunklere Palette – die Addons stören sich nicht.
- Unverändert erhalten bleiben alle anderen Funktionen, insbesondere der **Infinite-Scroll-Fix** aus 1.13.2 (Seitenname `SearchPage` statt `Page`), Pac-Man/Pinball, Kategorien und die Weihnachtsdeko.

### Tests
- 422 Prüfungen, 18 Klick-Szenarien, 6 Rauchtest-Seiten grün (die sieben Dunkelmodus-Szenarien entfallen mit dem Feature).

## [1.13.5] – 2026-12-04

### Fixed
- **Personen-Vorlagen verloren ihre Farben.** Zwei Ursachen:
  1. Meine globale Link-Regel (`a { color: Akzent }`) hat die Schrift **aller** Links überschrieben – auch der farbigen Vorlagen-Knöpfe. Jetzt sind Links und Knöpfe mit eigener Fläche ausgenommen (`:not([data-zh-dark-eigen])`); ihre Schriftfarbe wird aus der Originalfarbe bzw. aus dem Untergrund bestimmt.
  2. Kleine, kräftig gefärbte Chips („Tim", „Randy") wurden mitgedunkelt. Sie werden jetzt **gar nicht** umgefärbt – Farbe und Schrift bleiben wie sie sind.
- **Weiße Kästen in den Feldern** (heller Block hinter dem Wert): Elemente **innerhalb** eines Formularfeldes (`.Field`, `.Value`, `.FieldCell`), die nicht selbst ein Eingabeelement sind, bekommen einen durchsichtigen Hintergrund – der dunkle Feldergrund scheint durch.

### Tests
- Das Beispielblatt hat jetzt zwei farbige Personen-Chips (grün, violett) und einen weißen Kasten im Feld. Geprüft: Chip behält `rgb(46, 125, 50)` **und** weiße Schrift, Kasten wird `rgba(0, 0, 0, 0)`, keine unleserliche Stelle mehr (0/44).
- Die Diagnose meldet helle Flächen jetzt ab 400 px² und mit Umgebung (`span.Pill 110x22 in div#Field_1.Value`).

## [1.13.4] – 2026-12-04

### Fixed
- **Blasse Schrift in gesperrten Feldern** („ServiceRequest", „2nd Line", „ITSM"): Znuny schreibt die Werte als **Platzhalter** in die Felder. Den zeichnet der Browser mit eigener, blasser Farbe – meine Feld-Regeln griffen dort nicht. Jetzt gibt es eine `::placeholder`-Regel mit der gedämpften Themenfarbe und voller Deckkraft.
- **Artikelzeilen blieben hell** (gelb/pink/weiß, Schrift darauf kaum lesbar). Zwei Ursachen:
  1. Ein **durchsichtiger** Hintergrund (`rgba(0, 0, 0, 0)`) wurde als Schwarz gelesen. Solche Flächen galten damit als „schon dunkel" und wurden übersprungen – obwohl das Hintergrundbild sie hell malt.
  2. Elemente mit `background-image` wurden pauschal übersprungen. Znuny färbt Zeilen aber über 1-px-Bildchen ein.
  - Jetzt gilt: durchsichtig ist **keine** Farbe, und entscheidend ist die Farbe, nicht das Bild. Zeilen/Zellen, die nur über ein Bild hell sind, werden auf die Themenfläche gesetzt (Bild entfernt), Fotos und Symbole bleiben unberührt.

### Tests
- Das Beispielblatt enthält jetzt eine Zeile, die **nur** über ein Hintergrundbild hell ist (wie Znunys Artikelzeilen). Geprüft wird: Bild entfernt, Fläche dunkel (`rgb(19, 28, 43)`).

## [1.13.3] – 2026-12-04

### Fixed
- **Aufgeklappte Auswahlliste war weiß** (Screenshot: weiße Liste mit oranger Schrift). Die Liste zeichnet der Browser, nicht die Seite – sie wird nur dunkel, wenn das Feld `color-scheme: dark` trägt. Das wird jetzt inline am Feld gesetzt, zusätzlich sind `option`/`optgroup` explizit dunkel.
- **Gesperrte Felder waren ausgewaschen** („ServiceRequest", „2nd Line", „ITSM" kaum lesbar). Znuny blendet sie über `opacity` und `filter` ab; meine Farbkorrektur konnte das nicht ausgleichen. Jetzt werden `opacity: 1`, `filter: none`, `color` und `-webkit-text-fill-color` inline gesetzt – auch für `[readonly]` und `:disabled` per CSS.

### Tests
- Das Beispielblatt hat jetzt ein Auswahlfeld und ein gesperrtes Feld (mit `opacity: 0.45`/`filter: grayscale`), also genau die gemeldete Lage. Geprüft wird: Feld meldet dunkles Schema, Einträge dunkel (`rgb(10, 16, 24)`), gesperrtes Feld ohne Abblendung, Schrift hell auf dunkel.

## [1.13.2] – 2026-12-04

### Fixed
- **Infinite Scroll auf einer frischen Suche.** Endlich die echte Ursache: `setUrlPageNumber()` hängte ohne übergebenen Namen wörtlich `Page=` an. Auf einer frischen Suchergebnisseite steht kein `SearchPage` in der Adresse – gebaut wurde also `…;Page=2`. Das ignoriert Znuny, es kam wieder Seite 1 zurück, keine neuen Zeilen, Fehlermeldung. Auf Seite 2 stand `SearchPage` bereits in der URL, dort wurde nur die Zahl ersetzt – deshalb ging es „erst ab Seite 2".
  - Der Seitenname wird jetzt in `setUrlPageNumber()` selbst bestimmt (`seitenParameterName()`): Suchseiten → `SearchPage`, klassische Listen → `Page`.
  - `deriveNextPageUrl()` baut für Suchseiten nie mehr `StartHit=…`, und die Ausweichvariante entfällt dort.
  - Zusätzlich: Liefert der Pager keinen Link (nur Text), wird für Suchseiten einmal Seite 2 vorausberechnet; bringt sie nichts, endet die Liste ohne Fehlermeldung.
  - Die versuchte Adresse steht bei einem Fehler jetzt im Diagnosebericht (`fehler|…&Page=2`) – ohne diese Angabe war die Ursache nicht zu sehen.
- **Eingabefelder waren beim Öffnen und nach dem Einsetzen einer Vorlage kaum lesbar** (helle Fläche, helle Schrift). Znuny setzt für gefüllte und gesperrte Felder eigene helle Hintergründe mit hoher Spezifität. Jetzt werden `input`, `select`, `textarea` in einem eigenen Durchgang **inline und wichtig** auf die Theme-Farben gesetzt (inkl. `-webkit-text-fill-color`, `opacity: 1`), zusätzlich höhere CSS-Spezifität für `.Field`, `:disabled` und `[readonly]`.
- **OLED-Schwarz hat jetzt warme braun-orange Schrift** (`#f0cfa4`, Akzent `#ffb570`) statt reinem Weiß – so gewünscht.

### Added
- **Diagnose nennt verbliebene helle Flächen:** Der Bericht listet bis zu zwölf Kästen mit Tag, ID, Klasse und Größe (`div#Content.Main 900x400`). Damit lässt sich eine Stelle gezielt nachbessern, statt zu raten.

## [1.13.1] – 2026-12-04

### Removed
- **Eigene Schriftfarbe wieder entfernt.** Sie hat mehr kaputt gemacht als geholfen (weiße Felder, unlesbare Stellen). Die Schriftfarbe kommt jetzt wieder fest aus dem Farbschema; das Feld im Popup und der zugehörige Speicherwert sind weg.

### Fixed
- **Editor/Textfeld im Antwortfenster blieb weiß** (heller Text auf weißer Fläche). Ursache: Der Editor sitzt in einem **Rahmen im Rahmen**; die Suche kannte nur die oberste Ebene. Jetzt werden Dokumente **rekursiv** bis Tiefe 3 eingesammelt und jedes bekommt Stylesheet, Grundfläche und Nachfärbung.
- **Vorlagen-Knöpfe verloren ihre Farbe** („mit Schwarz überschrieben"). Kleine Bedienelemente (Knopf, Link, Chip) wurden wie große Flächen behandelt. Jetzt gilt: Kleine Elemente behalten deutlich mehr Farbe (Helligkeit 0,28–0,40), große Flächen werden richtig dunkel – nur so bleiben Vorlagen unterscheidbar.
- **Schrift wurde am falschen Untergrund ausgerichtet.** Bisher wurde nur „dunkle Schrift" aufgehellt – auf einer weißen Fläche ergab das hell auf hell (Kontrast 1:1 bei OLED). Jetzt gibt es **zwei Durchgänge**: erst Flächen abdunkeln, dann die Schrift am **tatsächlichen Untergrund** prüfen (Kontrast unter 4,5:1 wird korrigiert) – bei dunklem Grund hell, bei hellem Grund dunkel, Farbton bleibt bei farbiger Schrift erhalten.

### Tests
- 464 Prüfungen (neu: Schrift am echten Untergrund, rekursive Rahmen, Schema-Schriftfarbe statt eigener).
- Szenarien: `dunkelmodus-an` (Statuszelle jetzt Helligkeit 0,10 / Farbton 73°, 0 unleserliche Stellen), `dunkelmodus-kategorien`, `dunkelmodus-fenster`, `dunkelmodus-thema` (OLED) – alle grün.

## [1.13.0] – 2026-12-04

### Fixed (alles aus den Screenshots abgeleitet)
- **Weiße Flächen, die trotz Reparatur hell blieben.** Drei Ursachen:
  1. **Verläufe** statt Farbflächen: Znuny und die Kategorie-Färbung setzen `linear-gradient(...)`. Der Durchlauf übersprang alles mit `background-image` – also auch jede Kategorie-Zelle. Jetzt werden Verläufe erkannt, die erste Farbe gelesen und mit abgedunkelt (`background-image: none` + dunkle Farbe).
  2. **Eingebettete Fenster** (Priorisierung, Schnellantwort, Editor) sind eigene Dokumente. Sie wurden nur beim Einschalten bedient – spätere Fenster blieben weiß. Jetzt werden sie mit eigenem Stylesheet und eigener Nachfärbung versorgt, alle 1,5 Sekunden geprüft.
  3. **`iframe`-Elemente selbst** hatten weiße Inline-Hintergründe und wurden nie angefasst; sie stehen jetzt im Kandidaten-Set.
- **Kategorie-Chips waren unlesbar** (heller Text auf heller Fläche). Kategorie-Farben werden jetzt themabewusst abgedunkelt (`kategorieFarbe`), die Beschriftung bekommt die dazu passende Schriftfarbe; der Durchlauf lässt sie dafür in Ruhe (`data-zh-dark-eigen`) statt sie doppelt zu färben.
- **Weißes Aufblitzen beim Laden.** Neues Vorlauf-Skript `src/dark-early.js`, erstes Inhaltsskript: liest den letzten Zustand aus `localStorage` und setzt Hintergrund und `color-scheme` inline, bevor die Seite zeichnet.
- **Zustandsreste aus der Vorsitzung:** Beim Abschalten blieben die Inline-Werte des Vorlaufs und dessen `<style>` stehen (Seite blieb schwarz). Sie werden jetzt exakt zurückgenommen – auch in eingebetteten Fenstern.
- **Eigene Schriftfarbe wirkte nicht sofort**, wenn nur sie sich änderte: Ein Wechsel von Schema *oder* Schriftfarbe baut das Stylesheet jetzt neu.

### Added
- **Drei weitere Farbschemata:** **Pink**, **Gelb/Gold**, **Rot** – insgesamt acht.
- **Blau, Grau und OLED-Schwarz deutlich unterscheidbar** (Blau mit Blaustich, Grau neutral, OLED reines `#000000`).
- **Eigene Schriftfarbe** unabhängig vom Schema (Farbwähler + „Farbe des Schemas"); zu dunkle Werte werden ignoriert.
- **Tests:** `dunkelmodus-fenster` (iframe bekommt Stylesheet und dunklen Grund), `dunkelmodus-schrift` (eigene Schriftfarbe wird angewendet und bleibt lesbar), `dunkelmodus-kategorien` (Kategoriefläche dunkel, Badge-Schrift hell). Acht Schemata werden einzeln auf Kontrast geprüft.

## [1.12.0] – 2026-12-04

### Fixed
- **Weiße Flächen im Dunkelmodus.** Der Reparaturdurchlauf fasste nur große, graue Flächen an. Tabellenzeilen mit eigener heller Farbe, kleine Statuszellen, helle Rahmen und Diagramme blieben hell – genau das war auf echten Seiten zu sehen.
  - Jetzt wird **jede** hell gebliebene Fläche in eine dunkle Variante **mit demselben Farbton** umgerechnet (HSL: Farbton bleibt, Helligkeit sinkt). Aus hellgrün wird dunkelgrün, aus hellgelb dunkelgelb – die Farbkodierung von Priorität, Status und Warnungen bleibt damit ablesbar.
  - **Helle Rahmen** werden mit abgedunkelt.
  - **Dunkle Schrift auf dunklem Grund** wird hell gesetzt (graue Hinweise wie „1-3 von 3"), **farbige Schrift** wird aufgehellt statt gelöscht.
  - **Diagramme** (Canvas) werden umgedreht; Fotos und Logos bleiben unberührt.
  - Beim Abschalten werden alle geänderten Werte **exakt** zurückgesetzt (Map mit den Originalwerten statt Attribut-Raten).
  - Ein Themenwechsel rechnet die Flächen neu, statt alte Farben stehen zu lassen.

### Added
- **Fünf Farbschemata** (Popup → *Darstellung* → *Farbschema*): **Dunkles Blau** (Standard), **Dunkles Grau**, **OLED-Schwarz** (`#000000`), **Braun/Orange** und **Grün**. Wechsel wirkt sofort; das zuletzt gewählte Schema wird für den flackerfreien Start gemerkt.
- **Kontrastprüfung für alle Schemata:** Der Regressionstest rechnet für jedes Schema Text/Fläche, Text/Grund, Links und gedämpften Text nach (Vorgaben: 7:1 / 7:1 / 4,5:1 / 4,5:1). Ergebnis: 13,7–14,4 · 14,9–15,8 · 8,0–9,8 · 7,5–8,4.
- **Tests erweitert:** `dunkelmodus-an` prüft zusätzlich, dass die Statuszelle dunkel wird **und ihren Farbton behält** (Helligkeit 0,07, Farbton 73°). Neu: `dunkelmodus-feste-tickets` (Liste mit Werkzeugleiste, Beispielbild) und `dunkelmodus-thema` (OLED ist reines Schwarz, Kontrast 18,4:1). Die Messung zählt jetzt **jede** helle Fläche ab 1.200 px², nicht nur große.

## [1.11.0] – 2026-12-04

### Added
- **Eingebauter Dunkelmodus** mit drei Stellungen im Popup unter *Darstellung*: **Aus**, **Wie das System** (folgt der Betriebssystem-Einstellung, wechselt zur Laufzeit mit) und **Immer dunkel**. Standard ist *Aus* – niemand bekommt ohne Zutun eine dunkle Oberfläche.
- Bewusst **keine Farbumkehrung** (kein `filter: invert`): umgedrehte Bilder, Logos und Statusfarben sind der übliche Grund, warum Filter-Dunkelmodi schlecht aussehen. Stattdessen eine eigene Palette über CSS-Variablen (`#14161c` Fläche, `#1b1e26` Karten, `#0f1117` Kopfleisten, `#e6e9f0` Text, `#8ab4ff` Links).
- **`color-scheme: dark`** färbt native Steuerelemente, Auswahlfelder, Bildlaufleisten und Standardflächen automatisch mit – der größte Einzelhebel für ein stimmiges Ergebnis und ohne jede Einzelregel.
- **Selektive Nachfärbung** statt Pauschalregel: Ein Durchlauf färbt große, grau/weiß gebliebene Flächen dunkel. Kleine oder farbige Flächen (Priorität, Status, Warnhinweise) behalten ihre Farbe und bekommen **dunklen Text** – die Farbkodierung bleibt Information, und nichts steht hell auf hell.
- **Dark Reader hat Vorrang:** Ist ein anderer Dunkelmodus aktiv, hält sich der Znuny Helper zurück, statt doppelt abzudunkeln (das ergibt sonst graue, unlesbare Zwischenfarben).
- **Kein Aufblitzen:** Der zuletzt gewählte Zustand liegt in `localStorage` und wird beim Seitenaufbau sofort gesetzt; die endgültige Entscheidung folgt nach dem Laden der Einstellungen.
- **Drucken bleibt hell** (`@media print`), **eigene Rahmen** (Schnellantwort, Editor) werden mitgefärbt, **eigene Bausteine** (Schnellantwort-Fenster, Kategorie-Dialog) bekommen eine dunkle Fassung.
- **Diagnose** nennt jetzt Einstellung, tatsächlichen Zustand, Systemmeldung, Dark-Reader-Erkennung und Anzahl nachgefärbter Kästen.

### Fixed (beim Bau gefunden)
- **Namenskollision im eigenen Zustandsattribut:** `dataset.zhDark` erzeugt genau das Attribut `data-zh-dark`, das als Schalter für das Stylesheet dient. Der Schalter war damit immer gesetzt und der Zustand nicht ehrlich ablesbar. Die Anzeige heißt jetzt `data-zh-dunkel`, der Schalter bleibt `data-zh-dark`.
- **Heller Text auf heller Statuszelle:** Zellen mit eigener heller Hintergrundfarbe (Priorität/Status) hätten den hellen Fließtext geerbt (Kontrast 1:1). Solche Flächen bekommen jetzt gezielt dunklen Text.

### Tests
- Drei Klick-Szenarien: `dunkelmodus-an` (dunkler Grund, `color-scheme`, Kontrast **14,9:1**, schwächster Textkontrast **8:1**, keine hellen Kästen, kein Text unter 3:1, Statusfarbe unverändert), `dunkelmodus-aus` (bleibt hell) und `dunkelmodus-system` (folgt dem System, inklusive Umschalten zur Laufzeit über `Emulation.setEmulatedMedia`).
- 22 Einzelprüfungen: Entscheidungslogik, Farbanalyse, **Kontrastrechnung nach WCAG** (Palette muss 7:1 für Text und 4,5:1 für Links erreichen), keine Filter-Umkehrung, Druck-Regel, Nachfärbung, Dark-Reader-Vorrang.

## [1.10.3] – 2026-12-03

### Fixed
- **Falsche Meldung in Listen, in denen nichts nachzuladen ist.** Die Erweiterung hielt die **Werkzeugleiste** (`.OverviewActions`) für einen Pager. Dort stehen die Ansichtsknöpfe S/M/L mit `…;SortBy=Age;OrderBy=Up;View=;` – diese Links wurden als „nächste Seite" geladen. Ergebnis: dieselben Zeilen, Duplikat, Fehlermeldung, und weil es wiederholt wurde, blinkte die Meldung. Belegt an der echten Aufnahme vom 09.11.2026: `.OverviewActions` enthält nur „Sammelaktion", S/M/L und `span.Pagination` mit dem Text **„1-3 von 3"** – also keine weitere Seite.
  - Pager ist jetzt ausschließlich `.Pagination`.
  - Ein Kandidat muss die **Seitenposition** ändern (`Page=`, `SearchPage=` oder `StartHit=`); Links, die nur Ansicht, Sortierung oder Filter umstellen, sind keine nächste Seite.
- **„1-3 von 3" wurde als weitere Seite gedeutet.** Die alte Zahlenjagd fand in dem Text die Zahlen 1, 3, 3 und hielt „3 > 1" für eine weitere Seite – selbst wenn gar keine Links vorhanden waren. Jetzt wird der Bereich `a-b von c` gelesen: weitere Seiten gibt es nur, wenn `b < c`.
- **Blinkende Statuszeile.** Der Puls hat den Pager jede Sekunde neu gesucht und damit die Fehlermeldung im Sekundentakt neu erzeugt. Nach einem Fehlversuch wird nicht mehr gesucht; ist die Liste vollständig und keine weitere Seite in Sicht, gilt sie sofort als fertig.
- **Seitenparameter-Name wird erkannt:** Der Pager verrät, ob die Ansicht über `SearchPage`, `Page` oder `StartHit` blättert; ohne Links entscheidet die Aktion (`…TicketSearch` → `SearchPage`). Damit wird auf der ersten Ergebnisseite nicht mehr `Page=2` an eine Suche gehängt.

### Added
- **Diagnose für das Nachladen** (Popup → *Hilfe und Diagnose*): Liste erkannt, Tabellenklasse, Zeilenzahl, Pager gefunden, Pagertext, **alle Pager-Links**, Werkzeugleiste vorhanden, weitere Seiten laut Pager, Zustand. Diese Angaben haben bisher gefehlt – ohne sie war nicht zu sehen, warum nichts nachgeladen wird.
- **Zustand nach außen sichtbar:** `document.documentElement.dataset.zhInfiniteScroll` (`ruhig` oder `weiter|Seite`).
- **Fixture `agent-feste-tickets`** – nachgebaut aus der echten Aufnahme (Werkzeugleiste mit S/M/L und „1-3 von 3", keine Pager-Links) – und das Szenario `feste-tickets-ruhig`: prüft, dass nach 4 Sekunden **keine** Statusmeldung, **keine** zusätzliche Zeile und **kein** Nachladeversuch entstehen.
- **Acht weitere Einzelprüfungen** (Werkzeugleiste kein Pager, nur Links mit Seitenparameter, `a-b von c`, Parameter-Name, Diagnose).

## [1.10.2] – 2026-12-03

### Fixed
- **Infinite Scroll auf der ersten Ergebnisseite – echte Ursache gefunden.** 1.10.1 hat die nächste Seite zwar abgeleitet, aber für die Suche den falschen Parameter gebaut: Die Suchergebnisseite paginiert über **`SearchPage=`**, erkannt wurde nur `Page=`. Der abgeleitete Aufruf (`...;Page=2`) lieferte deshalb wieder Seite 1, die Zeilen waren Duplikate, und das Nachladen endete stillschweigend.
  - Seitenparameter werden jetzt generisch erkannt (`Page=`, `SearchPage=`, jeder Präfix), inklusive korrektem Ersetzen unter Beibehaltung des Präfix.
  - Auf der ersten Seite gibt der Aufbau **nicht mehr sofort auf**: Fehlt beim Skriptstart noch Pager oder Tabelle, wurde die Liste bisher als „fertig" markiert und blieb es. Jetzt wird bis zu 20-mal nachgesehen (Puls jede Sekunde), solange noch keine Seite nachgeladen wurde.
  - `hasMoreTicketListPages` bekommt die **logische** Seitenzahl vom Aufrufer. Vorher las sie die Adresse des Dokuments – die beim Nachladen auf Seite 1 stehen bleibt – und hielt die Liste deshalb nie für zu Ende.
  - Es wird keine Seite mehr erfunden, wenn der Pager keine weitere anbietet: Auf der letzten Seite entstand sonst `SearchPage=4`, der Aufruf lief ins Leere und die Anzeige meldete einen Ladefehler statt „Alle Tickets geladen.".
- **`MAX_VERSION` war in 1.10.1 nicht mitgezogen** (Dateien 1.10.1, Prüfung 1.9.1). Der Versionstest schlug dadurch fehl; beide Stellen werden jetzt gemeinsam gepflegt.

### Added
- **Fixture und Test für die Suchergebnisseite:** `agent-suchergebnis` (drei Seiten, Pager über `SearchPage=`, erste Seite ohne Seitenparameter) und das Klick-Szenario `suchergebnis-nachladen`. Es prüft, dass ab Seite 1 nachgeladen wird, alle Zeilen aus den Folgeseiten stammen, keine doppelt ist und am Ende „Alle Tickets geladen." steht. Diese Abdeckung fehlte – der Fehler war für die Tests unsichtbar.
- **Sieben Einzelprüfungen** für die Seitenparameter-Erkennung (`SearchPage` erkennen, Präfix beim Ersetzen behalten, erste Seite = 0, `Page=` unverändert).

## [1.10.1] – 2026-12-03

### Fixed
- **Infinite Scroll lief auf der Suchseite erst ab Seite 2.** Schritt 1 der Liste trägt weder `Page=`
  noch `StartHit=` in der URL; die Ableitung der nächsten Seite griff deshalb nur, wenn schon eine
  Seitennummer vorhanden war. Jetzt wird der erste Sprung selbst abgeleitet (bevorzugt `StartHit=`
  mit der Seitengröße, sonst `Page=2`). Kommt diese Seite leer zurück, wird einmal die jeweils
  andere Variante probiert, bevor „Alle Tickets geladen" erscheint.
- **„Keine Hardwarezeilen gefunden", obwohl sie im Artikel stehen.** Stand der Marker
  „Es wurden folgende Inventarmarken vergeben:" ohne Einträge am Artikelende, wurde nur dieser
  (leere) Rest ausgewertet. Jetzt wird auf den gesamten Artikeltext zurückgefallen und die
  Mengenzeilen (`17x …`, `2 x …`) werden übernommen. Die Markerzeile selbst wird nie mehr als
  Beschreibung übernommen.

## [1.10.0] – 2026-12-03

### Added
- **Empfänger wird an die Empfangsbestätigung übergeben.** Der Button „Empfangsbestätigung erstellen"
  schickt jetzt zusätzlich den Namen mit: bevorzugt den Kunden (Absender) aus den Ticketdaten,
  ersatzweise eine Person aus dem Ticket-Titel. Die EB-App füllt damit Vorname und Nachname vor und
  zeigt den Hinweis „Empfänger aus dem Ticket-Absender übernommen – stimmt diese Person?".
- Steht im Titel eine andere Person (z. B. „… | Zhuoyi Lou zum 01.10.2026"), bietet die EB-App
  diesen Namen mit einem Klick zum Übernehmen an. Titel ohne Personennamen („Toner für MF-Drucker
  im Green FabLab", „Sub Case CPU Fan Problems Desktop PC") werden bewusst nicht übernommen.

### Changed
- Die Übergabe nutzt jetzt `recipient_name`, `name_source` und `title_name`; die EB-App versteht
  „Nachname, Vorname" aus Znuny und dreht es beim Befüllen richtig.

## [1.9.1] – 2026-12-03

### Fixed
- **Die Schwierigkeit war nicht auffindbar.** Sie stand nur im Popup – gemessen bei `y = 2770`, also weit unter dem sichtbaren Bereich; das Popup ist eine lange Scrollseite. Das Auswahlfeld war also vorhanden und funktionsfähig, aber praktisch unerreichbar.
  - Jetzt steht sie **oben rechts im Spielfeld** als drei Knöpfe (Leicht / Normal / Schwer). Ein Klick wirkt sofort: Takt wird neu gesetzt, das laufende Level neu aufgebaut, die Markierung wandert mit.
  - Die Wahl wird gespeichert (`pacmanDifficulty`), Popup und nächstes Spiel zeigen dieselbe Stufe.
  - Der Popup-Schalter bleibt bestehen (mit dem Hinweis, dass es auch im Spiel geht).
- **Die Geister waren weiterhin zu schnell.** Der Normalfall lief mit Faktor 1,15 – also nur 15 % langsamer, was im Spiel kaum auffiel. Neue Werte: **Leicht 2,4×, Normal 1,7×, Schwer 1,25×** (Geistertakt pro Kachel relativ zum Spieler). Auch die Schonfrist wächst mit (4,0 / 2,5 / 1,5 s).

### Added
- **Klick-Test `pacman-stufe-wechsel`:** prüft, dass drei Knöpfe im Spiel liegen, „Normal" markiert ist (1,70×), ein Klick auf „Schwer" sofort 1,25× ergibt und die Markierung mitwandert.

## [1.9.0] – 2026-12-02

### Fixed – Pinball (Physik neu)
- **Der Flipper schoss in die falsche Richtung.** Die Zusatzkraft wurde aus dem Vektor *Drehpunkt → Kugel* berechnet, also seitlich vom Flipper weg – nicht entlang seiner Fläche. Ein Treffer an der Spitze verhielt sich fast wie einer am Drehpunkt.
- **Ein ruhender Flipper kickte die Kugel trotzdem** (`schlag = 300 + stellung * 620`). Die Kugel hopste auf einem nicht bewegten Flipper und ließ sich nicht sauber fangen.
- **Die Kraft hing an der Animationsglättung**, nicht an der tatsächlichen Bewegung – Steuerung war Glückssache.
- **Neu:** Die Kugel prallt an der Flipperfläche ab, und die Fläche selbst bewegt sich. Die Geschwindigkeit der Oberfläche an der Trefferstelle (`v = ω × r`) geht in die Reflexion ein. Ergebnis: Ein ruhender Flipper gibt kaum Energie ab, ein schwingender überträgt seine Geschwindigkeit – an der Spitze deutlich mehr als am Drehpunkt.
- **Tempo begrenzt** (`MAX_TEMPO = 1450`). Vorher katapultierte ein Flipper die Kugel auf über 2000 px/s; sie sprang durch Hindernisse und war nicht mehr zu halten.
- **Hänger-Schutz war ein Zufallsstoß** (`vy -= 260`, `vx ± 160`). Jetzt wird die Kugel sanft zur Mitte und leicht nach unten geschoben; nach drei erfolglosen Versuchen geht sie zurück in den Abschuss, mit Hinweis im Banner.
- **Ball-Safe:** In den ersten 3 Sekunden nach dem Abschuss kostet ein verlorener Ball keine Punkte mehr. Vorher wurde jeder schnelle Fehlschuss sofort mit −20 bestraft.
- **Toter Code entfernt:** `if (!kugel.imStart || true)` (Bedingung war immer wahr), doppelte Flipperlängen-Konstante, ungenutzter Parameter in `flipperZeichnen`, unbenutzte `len`-Variablen.

### Added – Pinball
- **Maus- und Touchsteuerung:** linke Feldhälfte = linker Flipper, rechte Hälfte = rechter. Vorher war das Spiel nur mit Tastatur bedienbar.
- **Zustandsanzeige für die Ferndiagnose:** `data-zh-pin` am Spielfeld mit `Level|Punkte|Kugeln|Tempo|x|y|Zustand|Abstand links|Abstand rechts|Breite`.
- **Klick-Test `pinball-spiel`:** startet das Spiel, schießt ab, prüft dass die Kugel im Feld bleibt, das Tempo begrenzt ist und ein Flipperschlag die Kugel beschleunigt (gemessen: 46 → 549 px/s).

## [1.8.9] – 2026-12-02

### Fixed
- **Die Geister waren schneller als Pac-Man.** Beide liefen im selben Takt – aber Geister ziehen in **jedem** Takt, während Pac-Man bei einer Wand einen Takt verliert (er bleibt stehen, sie nicht). Über ein paar Sekunden waren sie damit deutlich schneller. Jetzt haben die Geister einen **eigenen Takt** (`pacTakt × Faktor`), der getrennt hochgezählt wird; die Schonfrist staut dabei nichts auf.
- **Ruckelige Steuerung bei der Kehrtwende.** Drehte man mitten in der Bewegung um, wurden die Ankerpunkte erst beim nächsten Schritt getauscht – Pac-Man sprang sichtbar bis zur nächsten Kachel und lief dann zurück. Jetzt werden Ankerpunkte getauscht **und** die Phase gespiegelt (`akku = pacTakt - akku`), sodass die Bewegung ohne Sprung umkehrt.
- **Zittern an der Wand.** Blieb Pac-Man stehen, wanderten die Bezugspunkte für die Darstellung nicht mit; er rutschte bei jedem Takt ein Stück zurück. Ankerpunkte werden jetzt auf die aktuelle Kachel gesetzt (`fortschritt = 1`), ebenso bei Geistern ohne freie Richtung.

### Added
- **Drei Schwierigkeitsstufen für Pac-Man** im Popup unter **Minispiele**: Leicht (Geistertakt 1,7×, viele Zufallswege, 3,5 s Schonfrist), Normal (1,15×, 2 s) und Schwer (0,95×, 1,2 s, kaum Zufall). Die Stufe steht unten im Spielfeld, damit niemand rätselt.
- **Messbare Geschwindigkeit:** Das Spiel schreibt `data-zh-pac` (Stufe | Spielerzüge | Geisterzüge | Takt | Geistertakt) an das Spielfeld. Die Klick-Tests `pacman-normal` und `pacman-leicht` prüfen damit das Taktverhältnis (1,15 bzw. 1,70) statt es zu schätzen.

## [1.8.8] – 2026-12-02

### Fixed
- **Der Schnee stand auf anderen Rechnern still – Ursache gefunden.** Meldet das Betriebssystem „Bewegung reduzieren" (`prefers-reduced-motion: reduce`), zeichnete das Addon bisher ein **stehendes** Flockenbild. Das ist auf vielen Arbeitsplätzen dauerhaft der Fall: Windows mit abgeschalteten Animationseffekten, Remotedesktop-Sitzungen, verwaltete Rechner. Nachgemessen: mit gesetztem `--force-prefers-reduced-motion` war der Takt leer (`zhXmasFeld: … :pausiert`), ohne die Vorgabe lief er (`timer:120`). Genau das erklärte, warum zwei vorherige Takt-Korrekturen (1.8.5, 1.8.7) nichts geändert haben – der Takt wurde bewusst nie gestartet.
  - Jetzt heißt „reduzierte Bewegung" **ruhiger statt aus**: rund halb so viele Flocken und 40 % Tempo. Der Schnee bewegt sich also auch dort, ohne die Absicht der Systemeinstellung vollständig zu übergehen.
  - Die Funktion `stillZeichnen` (das eingefrorene Bild) ist entfallen.

### Added
- **Deko-Zustand im Diagnosebericht:** „Hilfe und Diagnose" im Popup nennt jetzt Modus, reduzierte Bewegung, Takt (`raf`/`timer`, Bilder, Fehler, Neustarts), Flockenzahl und Fläche, Leinwandgröße, Fenstergröße, Sichtbarkeit sowie ob der Zeiger erkannt wird. Damit lässt sich auf einem fremden Rechner in einem Schritt klären, warum nichts läuft – ohne DevTools.
- **Test für die Systemeinstellung:** Das Klick-Szenario `schnee-sanft` stellt `prefers-reduced-motion: reduce` über `Emulation.setEmulatedMedia` nach und prüft, dass der Takt läuft, der Zustand `laeuft` meldet und weniger Flocken gezeichnet werden. Das war vorher nicht abgedeckt – deshalb blieb der Fehler zwei Releases lang unentdeckt.

## [1.8.7] – 2026-11-30

### Fixed
- **Schnee wich dem Mauszeiger nur unregelmäßig aus.** Dafür gab es drei Ursachen:
  1. Die Abwehr wirkte nur **1,4 Sekunden nach der letzten Bewegung**. Stand der Zeiger still, hörte sie auf – das sah wie ein Aussetzer aus. Jetzt wirkt der Zeiger dauerhaft, solange er über der Seite steht.
  2. Der Radius war **150 px** und die Kraft fiel quadratisch ab; Flocken in mittlerer Entfernung bewegten sich praktisch nicht. Jetzt 190 px und eine kräftigere Kraft.
  3. Der Zeiger wurde nur am Fenster der Seite beobachtet. Über der **Schnellantwort** oder dem **Editor** (eigene Rahmen) kam dort kein `pointermove` an – genau dort setzte die Abwehr aus. Diese Rahmen werden jetzt mitgebunden, inklusive Koordinatenversatz.
- **Schnee konnte in einem versteckten Tab dauerhaft stehen bleiben.** Er wurde beim Aufbau nur gestartet, wenn der Tab sichtbar war; kam das Sichtbarkeits-Ereignis nicht an (z. B. beim Wiederherstellen einer Sitzung mit vielen Tabs), blieb er für immer still. Ein Puls prüft jetzt jede Sekunde und startet ihn, sobald der Tab sichtbar ist.
- **Hängende Animationen starten sich selbst neu.** Kommt 2,5 Sekunden kein Bild (etwa weil ein Browser rAF und Timer kurzzeitig aushängt), startet der Takt neu; bis zu drei Neustarts werden in der Konsole gemeldet. Die Entscheidung steckt in der reinen Funktion `taktStehtStill`, die im Regressionstest geprüft wird.

### Added
- **Ferndiagnose für die Deko:** `document.documentElement.dataset` führt jetzt `zhXmas` (Methode:Bilder:Fehler:Neustarts), `zhXmasMaus` (Zeiger bekannt), `zhXmasAbgelenkt` (wie oft Flocken ausgewichen sind) und `zhXmasFeld` (Flockenzahl@Fläche:Laufzustand). Damit lässt sich aus der Ferne beantworten, ob der Schnee läuft, ob er den Zeiger kennt und ob er überhaupt Fläche hat.

### Changed
- **Testumgebung bringt den Tab nach vorn.** Ein versteckter Tab bekommt keine `requestAnimationFrame`-Bilder und startet manche Funktionen gar nicht – im Test sah das wie ein Fehler der Erweiterung aus. `CdpPage.goto` ruft jetzt `Page.bringToFront` auf. Das war die Ursache dafür, dass der neue Maus-Test zuerst 0 Ablenkungen meldete.

## [1.8.6] – 2026-11-30

### Changed
- **Schnellantwort ist jetzt standardmäßig aktiv.** Antworten, Weiterleiten, Besitzer, Priorisierung, Notiz, Schließen, Verknüpfen und Zusammenfassen öffnen damit ab der Installation als Fenster über dem Ticket statt in einem neuen Tab. Abschalten im Popup unter **Antworten und Warten**.
- **Ticket-Kategorien sind jetzt standardmäßig aus.** Die Kategorie-Spalte, die automatische Erkennung und die lokalen Notizen erscheinen erst, wenn die Funktion im Popup unter **Ticketlisten** eingeschaltet wird. Bereits gesetzte Kategorien bleiben im Speicher erhalten und sind nach dem Einschalten sofort wieder da – es wird nichts gelöscht.

### Fixed
- **Dark-Reader-Palette war zu hell.** Die Farben der Weihnachtsdeko im Dunkelmodus sind deutlich abgedunkelt (Tannengrün `#256b44` statt `#2f9a5e`, Kerzenwachs `#ddcfae` statt `#fff8e8`, Beeren und Zapfen entsprechend). Zusätzlich liegt auf der Deko-Ebene ein Dimmer mit `brightness(.9) saturate(.9)`; über die CSS-Variable `--zh-xmas-darkreader-filter` lässt er sich ohne neue Version anpassen.
- **Kerzen und Flammen des Adventskranzes waren abgeschnitten.** Die oberste Kerze ragte mit der Flamme über den Rand des SVG hinaus und wurde deshalb abgeschnitten, nicht nur klein dargestellt. Der `viewBox` hat jetzt oben Platz (`0 -44 240 284`), die Kerzen sind rund 1,5-mal so groß, und alles bleibt vollständig im Bild – geprüft bis an den Fensterrand.

## [1.8.5] – 2026-11-30

### Fixed
- **Schnee stand in anderen Browsern weiterhin still.** 1.8.3 hatte die Animation von `requestAnimationFrame` auf einen Timer umgestellt – damit war eine Ursache behoben, aber nicht alle. Der Takt ist jetzt zweigleisig: Er läuft mit `requestAnimationFrame` und schaltet nach 600 ms **selbst** auf einen Timer um, wenn der Browser zu wenige Bilder liefert. Beide Wege sind abgedeckt, ohne dass eine Einstellung nötig ist.
- **Ein einzelner Fehler konnte die Animation dauerhaft anhalten.** Bisher beendete die erste Ausnahme im Zeichenschritt den Takt für immer. Jetzt wird der Fehler gezählt: Ein Ausrutscher wird übersprungen, erst nach 40 Fehlern wird abgebrochen – mit einer Meldung in der Konsole.
- **Der Schnee hing am Ende des Aufbaus.** Er wurde zuletzt gestartet; ein Fehler in Girlande, Spielen oder Platzprüfung verhinderte ihn dann komplett. Jetzt startet er **zuerst**, und jeder weitere Teil (Schlitten, Geschenke) läuft in einem eigenen `try`/`catch`. Fällt ein Teil aus, bleibt der Rest der Deko stehen.
- **`contain: strict` auf der Deko-Ebene entfernt.** Das schloss `contain: size` ein und konnte die volle Fläche in manchen Browsern von der Fenstergröße abkoppeln – die Schnee-Leinwand lag dann in einem 0 hohen Kasten. Jetzt `contain: layout style`.

### Added
- **Selbstdiagnose für Animationen:** `document.documentElement.dataset.zhXmas` enthält `methode:bilder:fehler` (z. B. `raf:120:0` oder `timer:95:0`). Steht der Wert still oder fehlt er, lässt sich in Sekunden sagen, ob der Takt läuft und über welchen Weg. Bei Umstellung auf den Timer erscheint zusätzlich ein Hinweis in der Konsole.

### Changed
- **Dark Reader: eigene Palette für die Weihnachtsdeko.** Dark Reader schreibt die Farben der Seite um; aus Tannengrün wurde dabei ein stumpfes Graugrün, Kerzen und Kugeln verschwammen. Das Addon erkennt Dark Reader (eigene Stil-Elemente, `data-darkreader-scheme`, `--darkreader-neutral-background`), beobachtet das Ein- und Ausschalten und schaltet auf eine kräftigere, kontrastreichere Palette um – samt passendem Lichtschein.
- **Adventskranz größer:** 146 px statt 104 px (über `--zh-xmas-wreath-size` anpassbar). Damit er dabei keine Klicks auf die Znuny-Oberfläche schluckt, nehmen nur noch die Zweige selbst Klicks an, nicht die leere Mitte.
- **Doppelte CSS-Regeln in der Weihnachtsdeko entfernt** (`zh-xmas-fly`, `zh-xmas-thread` und die Keyframes waren zweimal definiert).

## [1.8.4] – 2026-11-19

### Fixed
- **Schnellantwort-Entwurf zog Absätze zusammen – aber nur in Firefox.** Beim Speichern wurde der Text über `innerText` gelesen. Liefert der Editor gerade kein Layout (Fenster minimiert oder beim Schließen schon ausgeblendet), gibt Firefox die reine Textfassung **ohne Absatzgrenzen** zurück; Chrome tut das an dieser Stelle nicht. Der Entwurf wurde damit als ein einziger Block gespeichert und kam genauso zurück.
  - Jetzt wird zusätzlich der Text aus dem Editor-Markup abgeleitet (`<p>`, `<div>`, `<br>` werden zu Zeilen). Hat die Markup-Fassung mehr Zeilenumbrüche als die `innerText`-Fassung, gewinnt sie.

## [1.8.3] – 2026-11-19

### Fixed
- **Zeitraum-Filter kam nach dem Entfernen zurück.** Ein Klick auf Znunys Minus-Knopf nahm die Zeile „Letzte Ticket-Änderungszeit" weg – das Addon trug sie beim nächsten Durchlauf wieder ein, sodass man mehrfach klicken musste, um ohne Datumsfilter zu suchen. Jetzt merkt es sich das Entfernen (`zhSearchRangeRemoved`) und füllt nichts mehr nach. Die eigenen Zeitraum-Knöpfe (Letzte Woche/Monat/Quartal) heben den Merker wieder auf. Gemessen: Zeile nach einem Klick weg und nach 4 Sekunden immer noch weg.
- **Schnee stand in anderen Browsern still.** Alle Animationen liefen über `requestAnimationFrame` – im Inhaltsskript kommen diese Frames nicht in jedem Browser an, dann bewegte sich nichts. Jetzt gibt es einen gemeinsamen Taktgeber über Timer (16 ms), der im Hintergrund-Tab pausiert. Betroffen waren Schnee, Pinball und Pong. Gemessen im Testfenster, wo `requestAnimationFrame` nachweislich keine Frames liefert: Deckungssummen 36.442 → 59.599 → 80.485, der Schnee läuft also.

## [1.8.2] – 2026-11-16

### Changed
- **Minispiele stehen jetzt ganz unten im Popup** – nach „Hilfe und Diagnose", direkt über der Fußzeile. Die Rubrik war versehentlich ganz oben gelandet.
- **Saison-Text im Popup aktualisiert:** beschreibt jetzt Girlande, Adventskranz mit Kerzen nach Datum, Tannenbaum und Schlitten sowie den Zeitraum 1. November bis 25. Dezember. Statt „die Deko fängt keine Klicks ab" steht dort, dass nur Baum und Kranz auf Klicks reagieren (Minispiele).

## [1.8.1] – 2026-11-16

### Fixed
- **Pac-Man war nach einer Sekunde vorbei.** Die vier Geister starteten direkt **neben** dem Startfeld – der oberste zog im ersten Schritt auf Pac-Man, drei Leben waren in unter einer Sekunde weg. Jetzt starten sie in den **vier Ecken** (Mindestabstand 6 Felder) und bleiben die ersten **2 Sekunden** stehen (Schonfrist nach Start, Levelwechsel und Lebensverlust). Gemessen: nach 10 Sekunden 70 Punkte und noch 3 Leben.
- **Pac-Man ruckelte:** Die Zwischenbilder liefen **rückwärts** (`1 - anteil`) – Pac-Man und die Geister sprangen in jedem Takt zur vorherigen Kachel und wieder zurück. Jetzt läuft der Fortschritt von 0 nach 1; gemessen 0 Richtungswechsel bei 14 Messungen.

### Changed
- **Pinball startet mit einem Klick** auf den Weihnachtsbaum (vorher dreimal).
- **Logo Pong startet mit einem Klick** auf das eigene Profilbild (vorher drei Sekunden mit der Maus darauf warten).
- **Pac-Man hängt nur noch am Adventskranz** – ein Klick darauf. Das Profilbild ist damit allein für Pong reserviert, sonst hätten sich die Klicks überschnitten.

### Docs
- README und NetWiki auf Stand 1.8.1: neue Version, aktualisierte Funktionsübersicht, Abschnitt **Minispiele** (drei Spiele mit Startorten), Saison-Hinweis für die gesamte Deko und der Schalter **Alle Funktionen** samt Rückhol-Logik.
- DokuWiki-Fassung nachgezogen und Absatzform neu erzeugt (294 Absätze).

## [1.8.0] – 2026-11-16

Erste Fassung, die für die Stores vorbereitet ist.

### Added
- **Pac-Man steckt im Adventskranz.** Ein Klick auf den Kranz startet das Spiel (Cursor wird zum Zeiger, Vorlesehilfe „Pac-Man starten"). Damit liegt der Auslöser auf einem sichtbaren Element der Deko; das Profilbild bleibt als Weg außerhalb der Saison.
- **Store-Unterlagen** unter `store/`: `listing.md` (Name, Kurz- und Langbeschreibung, Berechtigungsbegründungen), `datenschutz.md`, `checkliste.md` und drei Screenshots in 1280 × 800 aus Testdaten.
- **Eigene Icons** (16/32/48/128 px) im Znuny-Look; Manifest hat jetzt `icons`, `short_name` und eine deutsche Beschreibung.

### Changed
- **Die ganze Weihnachtsdeko hängt in der Saison.** Sie erscheint vom **1. November bis 25. Dezember**; ab dem 26. Dezember wird alles abgeräumt – Schnee, Girlande, Kranz, Baum und Schlitten. Der Schalter im Popup bleibt, greift aber nur innerhalb der Saison.

## [1.7.5] – 2026-11-16

### Fixed
- **Obere Kerze war abgeschnitten.** Die Flamme lag oberhalb des Zeichenbereichs. Der Kranz wird jetzt um 86 % verkleinert gezeichnet, sodass alle vier Flammen Platz haben (gemessen: oberste Kerze beginnt bei 3 px).
- **Sichtbarkeit im November:** Eine erste Fassung blendete den Kranz außerhalb des Dezembers aus – im November war er damit weg. Jetzt gilt: **1. November bis 25. Dezember**.

### Changed
- **Kranz um 25 Grad gedreht.** Die Zweige, Zapfen und Beeren drehen mit; die vier Kerzen wandern mit, bleiben aber **senkrecht** – sonst würden sie schief stehen.
- **Nach Weihnachten ist der Kranz weg:** ab dem 26. Dezember (und im Januar) wird kein Kranz mehr gezeichnet, die übrige Deko bleibt.

## [1.7.4] – 2026-11-16

### Changed
- **Mistelzweig raus, Adventskranz rein.** Oben rechts hängt jetzt ein Kranz aus Tannenzweigen (44 Zweige, dreifarbig), mit fünf Zapfen, roten und weißen Beeren und **vier Kerzen**.
- **Kerzen richten sich nach dem Datum:** vor dem ersten Advent bleibt alles dunkel, am ersten Advent brennt eine, dann jede Woche eine mehr, ab dem vierten Advent alle vier. Berechnet wird der erste Advent als vier Wochen vor dem letzten Sonntag vor Heiligabend – geprüft für 2024 (01.12.), 2025 und 2026 (29.11.).
- Der Kranz ist mit 104 px flacher als der Mistelzweig und schrumpft bei knappen Seiten (`zh-xmas-knapp`) auf 78 %.

## [1.7.3] – 2026-11-16

### Fixed
- **Pac-Man war nicht erreichbar.** Ich hatte den Start an das Znuny-Logo gehängt – auf dieser Installation ist `#Logo` aber ein **leeres Feld** (270 × 85 px, kein Bild), also unsichtbar. Der Start liegt jetzt am **eigenen Profilbild oben links**: dreimal darauf klicken. Ist ein echtes Logo vorhanden, funktioniert es dort weiterhin.
- **Falsche Ortsangabe in der Doku:** „oben links" für das Logo war falsch – das Logo sitzt oben rechts, das Profilbild oben links.
- **Logo Pong** hängt jetzt ebenfalls am Schalter „Minispiele erlauben".

### Changed
- Der Popup-Text nennt alle drei Wege im Klartext: Pinball (Weihnachtsbaum, unten rechts), Pac-Man (Profilbild, oben links), Logo Pong (drei Sekunden mit der Maus auf dem Profilbild).

## [1.7.2] – 2026-11-16

### Added
- **Pac-Man.** Das Znuny-Zeichen ist selbst ein Kreis mit Keil – daraus wurde ein kleines Spiel: **dreimal auf das Logo** klicken. Labyrinth mit 19 × 15 Feldern, Punkten, vier Kraftpunkten und vier Geistern, die den kürzesten Weg nehmen (mit 22 % Zufall) und bei Angst fressbar sind. Drei Leben, Level steigen mit schnelleren Geistern, Steuerung mit Pfeiltasten oder WASD, **Esc** beendet. Farben im Znuny-Look (Orange auf Dunkelblau).
- **Schalter „Minispiele erlauben"** im Popup (Standard: an). Aus heißt: kein Pinball am Baum, kein Pac-Man am Logo – für den Fall, dass Spaß bei der Arbeit doch nicht erlaubt ist.

### Changed
- **„Alle aus" merkt sich den Stand.** Der Knopf schaltet jetzt nicht mehr stumpf alles an, sondern **stellt genau den Stand von vorher wieder her** – was aus war, bleibt aus. Der Knopf heißt dann „Stand zurückholen"; die Marken liegen im lokalen Speicher, der Stand übersteht also auch ein Neuladen des Popups. Gemessen: 12 von 17 an → alle aus → wieder 12 von 17 an.

## [1.7.1] – 2026-11-16

### Fixed
- **Suchverlauf stand über dem Feld statt darunter.** Die Vorschläge wurden angelegt, bevor das Eingabefeld in die Zeile eingehängt war – dadurch landeten sie im DOM **vor** dem Feld und rutschten im Raster nach oben. Jetzt wird der Verlauf immer als letztes Element der Zeile eingehängt, und das Raster ist fest verdrahtet: Beschriftung und Feld in Zeile 1, Verlauf in Zeile 2. Gemessen: Feld endet bei 94 px, Verlauf beginnt bei 104 px – pro Feld (Volltext, Ticketnummer).

## [1.7.0] – 2026-11-16

Erste Hauptversion seit 1.6.7 – hier stehen die großen Änderungen gesammelt.

### Neu
- **Standard-Ton für neue Tickets:** Der voreingestellte Benachrichtigungston ist jetzt **„Neues Ticket"** – die ersten **2,0 Sekunden** einer kurzen Aufnahme, mono, mit weichem Ausblenden am Ende. Zehn weitere Töne und eigene Dateien bleiben wählbar.
- **Santa-Ton beim ersten Vorbeiflug:** Der Weihnachtsmann bringt beim **allerersten** Flug ein kurzes Schlittenglöckchen mit. Der Ton läuft genau einmal – der Merker liegt dauerhaft im lokalen Speicher und wird auch dann gesetzt, wenn der Browser die Wiedergabe blockiert.
- **Schalter „Alle Funktionen"** im Popup: ein Klick schaltet alle Ein/Aus-Funktionen um (zum Testen); der Knopf zeigt an, was er bewirkt.

### Rückblick: die größten Änderungen seit 1.6.7
- **Weihnachtsmodus.** Schnee in drei Tiefen mit Maus-Abwehr und Wirbel hinter dem Schlitten, Girlande mit Lichtern, Kugeln und Nadelzweigen (pixelgenau, flach bis zur Navigationszeile, endet an der Kante), Tannenbaum unten rechts, Mistelzweig oben rechts, Schlitten mit zwei Rentieren. Deko liegt **unter** Znunys Dialogen, Schnee und Schlitten darüber. Kugeln pendeln an ihrer Schnur, Zweige drehen sich um ihren Anker, statt zu verschwinden.
- **HSRW-Pinball.** Dreimal auf den Baum klicken: vier Levelkarten (Y-Kreuz, Stern, Zickzack, Tannenbaum), pro Durchlauf gemischt, Pins mit eigenen Maßen, Kugel mit fester Schrittweite, Außenbahnen schließen die Ecken.
- **EASM-Bewertung** war zwischenzeitlich eingebaut (Criticality aus EASM-Artikeln lesen, Marke im Ticket, Versuch die Priorität zu setzen) und ist wieder **entfernt** – Znuny verlangt auf diesen Tickets Queue und Besitzer, die im Formular leer sind, sodass jeder Submit scheitert, auch von Hand.

## [1.6.36] – 2026-11-16

### Fixed
- **Blätter verschwanden beim Drüberfahren:** Die Zweige tragen ihre Lage als SVG-`transform`. Der Magnet setzte zusätzlich ein CSS-`transform`, das in SVG das Attribut **ersetzt** – die Zweige sprangen nach (0,0) und waren weg. Jetzt wird das Attribut fortgeschrieben (`… rotate(±w 0 0)`), die Zweige drehen sich um ihren eigenen Anker und bleiben sichtbar.
- **Kugeln schwebten losgelöst von der Girlande:** Sie wurden als Ganzes verschoben, Schnur inklusive. Jetzt **pendeln** sie um ihren Aufhängepunkt (`rotate(winkel cx cy)`) – gemessen bleibt der Abstand zwischen Kugel und Schnur konstant (22 px vor und nach dem Ausweichen).
- **Falscher Drehpunkt:** Eine alte Regel `transform-box: fill-box` galt auch für die Girlanden-Kugeln und verschob den Drehpunkt, wodurch sie weit wegflogen. Sie gilt jetzt nur noch für die Baum-Kugeln.
- **Magnet lief über `requestAnimationFrame`:** Im Test stellte sich heraus, dass die Bildschleife dort nicht ankommt – der Magnet hing komplett. Er läuft jetzt über einen Timer (16 ms), unabhängig von der Bildwiederholung.

### Changed
- **Pinball feiner gemischt:** Jeder Pin bekommt eigene Maße (Länge 0,72–1,34×, Radius 0,78–1,28×) und einen größeren Winkel-Spielraum. Die Reihenfolge der vier Levelkarten wird pro Durchlauf gemischt – Level 1 ist nicht mehr immer „Y-Kreuz".
- **Level-Banner schmaler:** Statt eines Balkens über die ganze Breite ein Streifen über 84 % – verdeckt das Spielfeld weniger.

## [1.6.35] – 2026-11-16

### Removed
- **EASM-Bewertung entfernt.** Der Knopf im Ticket, der die Criticality aus den EASM-Artikeln las, ist wieder raus – samt Schalter, Stilen, Tests und Doku. Er hat im Alltag keine Arbeit gespart, und der Versuch, daraus die Ticketpriorität zu setzen, scheiterte an fehlenden Pflichtfeldern (Queue, Besitzer), die Znuny selbst nicht liefert.

### Added
- **Schalter „Alle Funktionen"** oben im Popup: ein Klick schaltet jede Ein/Aus-Funktion auf einmal ein oder aus – zum Testen und für die Fehlersuche. Der Knopf zeigt an, was er bewirkt („Alle aus" wenn alles läuft, sonst „Alle ein") und nennt in der Kurzinfo, wie viele Funktionen gerade aktiv sind.

### Changed
- **Changelog ab 1.6.8 gestrafft:** Die vielen kleinen Zwischenschritte sind zu vier Themenblöcken zusammengefasst.

## [1.6.8 – 1.6.34] – 2026-11

### Weihnachtsmodus
- **Schnee** als echte sechszackige Flocken in drei Tiefen (fern klein und blass bis nah groß und drehend), mit Windböen und einem Wirbel, wenn der Schlitten vorbeifliegt. Flocken weichen dem Mauszeiger aus; im Hintergrund-Tab wird die Leinwand freigegeben, damit viele Tabs keinen Speicher kosten.
- **Girlande** mit Lichtern, Kugeln und Nadelzweigen: passend zur Fensterbreite gezeichnet (nichts verzerrt), flach bis zur Navigationszeile, endet sauber an der Kante. Kugeln und Zweige reagieren ebenfalls auf den Zeiger.
- **Tannenbaum** unten rechts: gezahnte Nadel-Silhouette statt Dreiecken, Schneehauben, Lichter, Kugeln und Geschenke. Er bleibt im Bild und schrumpft bei wenig Platz nur leicht.
- **Mistelzweig** oben rechts als klassisches Motiv: gelappte Stechblätter mit Adern und rote Beeren.
- **Ebenen getrennt:** Baum, Girlande und Zweig liegen unter Znunys Dialogen, Schnee und Schlitten darüber. Der Weihnachtsmann fliegt alle 30 Minuten.
- **Pinball:** Dreimal auf den Baum klicken startet ein Minigame mit vier Levelkarten (Y-Kreuz, Stern, Zickzack, Tannenbaum), zufällig gemischt, mit Punktziel und Fortschrittsbalken. Die Pins sind Kapseln im Stil der HSRW-Y-Striche, die Kugel rechnet mit fester Schrittweite, Außenbahnen schließen die Ecken. Eine Elfe begrüßt vor dem Start.

### EASM-Bewertung (zwischenzeitlich, wieder entfernt)
- In 1.6.18 kam ein Knopf, der die Criticality-Stufen aus den EASM-Artikeln las und die schwerste als Marke zeigte (später zusätzlich mit dem Versuch, daraus die Ticketpriorität zu setzen). Beides ist mit 1.6.35 entfernt.

## [1.6.7] – 2026-11-09

### Fixed
- **Verknüpfen: Das Fenster schloss sich direkt nach „Suchen":** Das Schnellantwort-Fenster hielt einen Vorgang für beendet, sobald die eingebettete Seite die Aktion verließ. Die Verknüpfen-Suche schickt ihr Formular aber an `/otrs/index.pl` und zeigt die Treffer unter **genau dieser Adresse ohne `Action`** an – für das Addon sah das wie „fertig" aus, es schloss das Fenster und lud das Ticket neu. Die Treffer waren damit weg; bei abgeschaltetem Addon (normales Znuny-Popup) traten sie wie gewohnt auf. Jetzt gilt ein Vorgang erst als beendet, wenn Znuny wieder das **Ticket oder eine Liste** zeigt; Zwischenseiten desselben Vorgangs – etwa die Trefferliste der Verknüpfen-Suche – bleiben im Fenster. Das betrifft auch das Zusammenfassen, das dieselbe Suche nutzt.
- **Ticketnummer-Suche fand manche Nummern nicht:** Bei jeder Suche setzte das Addon unsichtbar den Zeitraum **„letzte 12 Monate"** auf die letzte Ticket-Änderungszeit – auch bei einer reinen Nummernsuche. Ältere Tickets waren damit grundsätzlich nicht auffindbar, ohne dass die Einschränkung im Formular zu sehen war. Sobald eine Ticketnummer eingetragen ist, wird jetzt **kein** Zeitraum mehr gesetzt (eine Nummer ist eindeutig). Bei reinen Textsuche bleibt der Standardzeitraum als Schutz vor sehr großen Suchläufen erhalten.

## [1.6.6] – 2026-11-09

### Added
- **Diagnose im Popup:** Unter **Hilfe und Diagnose** sammelt ein Knopf alles, was zur Fehlersuche nötig ist – Version, erkannte Seitenart mit Adresse und Titel, die erkannte Ticketliste samt Spaltennamen und Ticketspalte, alle Einstellungen, die Belegung des lokalen Speichers je Schlüssel und die letzten 20 Warnungen/Fehler der Seite. Der Bericht erscheint im Popup und landet per Klick in der Zwischenablage, damit er direkt in eine Meldung passt. Er wird **nur lokal** erzeugt: kein Netzwerkzugriff, keine Änderung an Einstellungen.

### Fixed
- **Kategorien-Verwaltung ließ sich nicht mit Escape schließen:** Vorschau-Fenster und lokale Notiz konnten das schon, die Verwaltung nicht – man musste immer den Knopf **Schließen** oder den Rand treffen. Escape schließt sie jetzt genauso. Der Tastatur-Handler wird beim Schließen wieder entfernt, sonst hätte er nach dem ersten Öffnen dauerhaft mitgelauscht.

### Changed
- **Prüfung gegen echte Seiten statt nur gegen Fixtures:** Rauchtest und Klick-Tests können jetzt mit `--live` direkt gegen das echte Znuny laufen (`browser.cmd smoke --live`, `browser.cmd clicks --live`). Die Anmeldung erfolgt über das vorhandene Windows-Kerberos-Ticket (SSO), es wird weiterhin kein Passwort gespeichert. Der Wächter bleibt dabei unverändert aktiv: schreibende Anfragen werden abgewiesen. Beim Aufnehmen einer Ticketansicht setzt Znuny selbst einen „gesehen"-Marker per POST – der Wächter blockt ihn in den Live-Tests; beim reinen Aufnehmen (`capture`) läuft er durch, weil die Seite sonst unvollständig wäre.

## [1.6.5] – 2026-10-08

### Fixed
- **Entwürfe behalten jetzt die Formatierung:** Bisher wurde nur der reine Text gespeichert. Absätze, Fettungen, Listen und die Signatur kamen deshalb zusammengeschoben und ohne Auszeichnung zurück – in Firefox besonders auffällig, weil dort die Zeilenumbrüche über den Text-Weg zusätzlich verloren gingen. Ein Entwurf wird jetzt **als Editor-Inhalt** gespeichert (`html`) und unverändert wieder eingesetzt; die Textfassung bleibt zusätzlich erhalten, damit „leer“ von „geschrieben“ unterschieden werden kann und Entwürfe aus älteren Versionen weiter funktionieren. Beim Einsetzen werden Skripte, Inline-Handler und `javascript:`-Adressen entfernt; das Markup wird auf 20.000 Zeichen begrenzt.
- **Klarere Rückmeldung in der Konsole:** „Entwurf gespeichert“ und „Entwurf wiederhergestellt“ nennen jetzt zusätzlich, ob Formatierung dabei war (`formatierung: mit/ohne`).

## [1.6.4] – 2026-10-08

### Fixed
- **Strg+Enter im Schnellantwort-Fenster (Fortsetzung von 1.6.3):** 1.6.3 hat die Bindung repariert, sie aber am eingebetteten Rahmen selbst angebracht. Die Content-Scripts laufen jedoch **nur im obersten Frame** (`all_frames` ist nicht gesetzt) – in diesem Rahmen gibt es also gar kein Skript, das die Tastenkombination hätte aufgreifen können. Das Dokument des Rahmens wird jetzt wieder vom Hauptfenster aus gebunden (so wie Escape), und die Suche nach dem „Übermitteln“-Knopf richtet sich nach dem Dokument, aus dem die Taste kam. Steht der Cursor in einem Editor-Rahmen ohne eigenen Knopf, greift die Suche zuerst im Schnellantwort-Fenster und erst danach auf der Seite – damit nicht versehentlich ein Knopf der Ticketseite gedrückt wird. Das gilt für alle Aktionen im Fenster (Antworten, Weiterleiten, Priorität, Notiz, Schließen, …), und dank der gemeinsamen Markierung wird jedes Dokument nur einmal gebunden.
- **1.6.3 nachgeschärft:** Der dortige Eintrag beschreibt weiterhin die realm-sichere Markierung; die Bindung selbst erfolgt jetzt an der richtigen Stelle.

## [1.6.3] – 2026-10-08

### Fixed
- **Strg+Enter tat in der Schnellantwort nichts:** Die Bindung des Tastenkürzels markierte das eingebettete Dokument mit einer eigenen Eigenschaft (`doc.__zh…`). Ein Dokument aus einem anderen Frame gehört zu einer eigenen Welt – in Firefox geht eine solche Markierung verloren und die Bindung scheiterte ganz, im Schnellantwort-Fenster passierte deshalb nichts. Die Markierungen liegen jetzt in `WeakSet`s der eigenen Welt, und der eingebettete Rahmen bindet sein Dokument **selbst** (erkannt über `zh-quick-reply-drawer`), statt vom übergeordneten Dokument aus angesteuert zu werden. Doppeltes Auslösen ist ausgeschlossen: Strg+Enter wird nur noch an einer Stelle behandelt, die Escape-Behandlung bleibt wie sie war.
- **Kundenportal: keine Bearbeitung, wenn die Ticketspalte keinen Spaltenkopf hat:** Hieß die erste Spalte nicht „Ticket“/„Case“ (z. B. „Nr.“), fand die Kategorien-Logik keine Ticketspalte und ließ den Bereich komplett weg – es gab also nichts auszuwählen. Die Spalte wird jetzt ersatzweise über den Ticketlink bestimmt; Badge, Auswahl, lokale Notiz und **Kategorien bearbeiten** funktionieren damit auch dort.

## [1.6.2] – 2026-10-08

### Added
- **Ticket-Kategorien jetzt auch im Kundenportal:** `customer.pl` – **Meine Tickets**, **Firmentickets**, die Kundensuche und die Startseite des Kundenportals – bekommt dieselbe lokale Kategorisierung wie die Agenten-Listen: automatische Erkennung über Stichwörter, farbige Markierung, **Kategorien bearbeiten** und lokale Notizen. Kategorien und Notizen hängen am Ticket, sind also in beiden Oberflächen identisch sichtbar.

### Changed
- **Im Kundenportal läuft bewusst nur diese eine Funktion:** Alle übrigen hängen an Agenten-Aktionsnamen (`AgentTicket…`), an Agenten-Ansichten oder an Znunys Popup-Schicht. Die Seitenbrücke (MAIN-Welt) hält sich dort deshalb komplett heraus – kein Eingriff in `window.open`, Suchformulare, Popups oder Alarme. Freigeschaltet ist `customer.pl` über die Manifest-Übereinstimmungen in beiden Varianten.
- **Ticketlisten-Erkennung in zwei Stufen:** Die Prüfung „ist das eine Ticketliste?“ kennt jetzt eine zweite, etwas großzügigere Stufe (zusätzlich die Spalte **Erstellt**), die nur die Ticket-Kategorien nutzen – die Kundentabellen haben weniger Spalten als die Agenten-Listen. Nachladen (Infinite Scroll) und die Ticket-Ton-Prüfung bleiben bei der strengen Variante, damit dort weiterhin nichts Fremdes angefasst wird.

## [1.6.1] – 2026-10-08

### Added
- **Oranger Hover-Balken in der Artikelleiste:** Znuny zeigt beim Überfahren der Artikel-Aktionen („Teilen", „Weiterleiten", …) eine orange Leiste unter dem Text. Die sichtbare Beschriftung von „Antworten" und „Weiterleiten" ist technisch keine Verlinkung des Artikels, sondern das Etikett des früheren Vorlagen-Suchfelds, und bekam diesen Balken deshalb nicht. Er wird jetzt für genau diese beiden Beschriftungen ergänzt – im selben Orange (`#ff9900`), als Pseudoelement ohne Layoutverschiebung und auch bei Tastaturfokus. Beim Abschalten von „Antworten/Weiterleiten ohne Vorlagenklick" verschwindet die Markierung wieder.
- **Suchverlauf in der globalen Suche:** Unter den Suchfeldern steht jetzt ein Block **Suchverlauf** mit den zuletzt ausgeführten Suchen – neueste zuerst, bis zu acht sichtbar von maximal fünfzehn gemerkten. Jeder Eintrag zeigt Suchbegriff, Ticketnummer, den verwendeten Zeitraum (z. B. „Letzter Monat") und die Uhrzeit („gerade eben", „vor 5 Min.", „gestern 16:40", sonst Datum und Uhrzeit). Ein Klick übernimmt Suchbegriff, Ticketnummer **und** den damaligen Zeitraum zurück in die Felder; **×** entfernt einen Eintrag, **Verlauf leeren** die ganze Liste. Der Zeitraum wird nur mitgespeichert, wenn er wirklich gesetzt wurde, damit die Standardwerte der Datums-Dropdowns nicht in jedem Eintrag auftauchen. Bisher gab es nur kleine Vorschlags-Knöpfe unter den einzelnen Feldern (die weiterhin bestehen, ohne Zeitraum und ohne Zeitangabe); eine Historie aus einer älteren Version wird automatisch übernommen.
- **Standard-Wartezeit einstellbar:** Im Popup unter „Antworten und Warten" lässt sich jetzt getrennt festlegen, welche Wartezeit beim Erscheinen eines Wartedatums automatisch vorbelegt wird (bisher war das fest der erste Wert der Schnellknöpfe). Voreinstellung: **7 Tage**; der zugehörige Schnellknopf trägt den Zusatz „(Standard)".

### Changed
- **Suchverlauf kompakter:** In den Einträgen steht nur noch der Suchbegriff bzw. die Ticketnummer (kein „Volltext …"-Vorsatz mehr). Sichtbar sind die letzten **fünf** Suchen; über **Alle n anzeigen** klappt die Liste auf bis zu fünfzehn Einträge auf (**Weniger anzeigen** schließt sie wieder). Mehr als fünfzehn werden weiterhin nicht gespeichert.
- **Standard-Wartezeit ist jetzt 7 Tage** (vorher 3) – im Popup änderbar; der zugehörige Schnellknopf ist mit „(Standard)" gekennzeichnet.
- **„Suchverlauf" sitzt auf der Feldspalte:** Überschrift, Einträge und der Hinweis für den leeren Verlauf stehen jetzt in derselben Spalte wie die Suchfelder und die Überschrift „Suchen" – vorher war die Überschrift deutlich weiter links als die übrigen Abschnitte.
- **Zeitraum-Schnellknöpfe in einer Reihe:** Die Knöpfe für den Suchzeitraum („Letzte Woche", „Letzter Monat", „Letztes Quartal") passen jetzt in eine Zeile, statt untereinander umzubrechen. Der Knopf **Letztes Jahr** ist entfallen; der automatische Standardzeitraum (letztes Jahr bis heute) bleibt unverändert bestehen.

### Fixed
- **Firefox: „Antworten/Weiterleiten ohne Vorlagenklick" tat gar nichts:** Der Auftrag an die Seitenbrücke enthielt das Ziel als Objekt in `detail`. Firefox-Content-Scripts laufen in einer eigenen Welt, in der die Seite ein solches Objekt nicht lesen kann – die Adresse kam leer an, der Klick war aber schon abgefangen, also passierte schlicht nichts. Die Adresse wird jetzt zusätzlich als Zeichenkette und als DOM-Attribut übergeben, und schlägt Znunys Popup-Schicht fehl, öffnet das Addon die Aktion direkt (`window.open`), statt den Klick wirkungslos zu verpuffen. Dieselbe Absicherung gilt für die Einstellungs-Übergabe an die Seitenbrücke.
- **Firefox: Entwurfstext wurde zusammengepresst:** Firefox-Editoren liefern Zeilenumbrüche als `\r\n`. Das überflüssige `\r` ließ den Editor die Zeilen beim Wiedereinsetzen zusammenziehen. Zeilenenden werden jetzt für jeden Entwurf normalisiert, und ein Entwurf wird als echte Absätze (`<p>`, innerhalb eines Absatzes `<br>`) zurückgegeben statt als lose Textknoten mit `<br>` – so bleibt die Struktur erhalten und der Editor formatiert nichts um. Beim Speichern wird außerdem der erste **nicht leere** Editorinhalt gelesen: vorher konnte ein leerer Editorbereich den echten Text verdecken.
- **Der Suchverlauf blieb in anderen Fenstern leer:** Der Suchdialog öffnet auf dieser Znuny-Version ein **eigenes Fenster**. Ergänzt wurde der Verlauf nur in dem Dokument, in dem gesucht wurde – das Fenster mit der Anzeige blieb auf seinem alten Stand (und sah deshalb aus, als würde gar nichts gespeichert). Jedes Znuny-Fenster folgt jetzt den Speicheränderungen und aktualisiert seine Liste. Zusätzlich wird eine Suche auch **ohne Klick** erkannt: Eine Suchseite wird nur durch eine ausgeführte Suche erreicht, und die dort vorbelegten Werte werden übernommen; der automatische Standardzeitraum bleibt dabei außen vor. Die Erkennung hängt jetzt an `window` **und** `document`, an mehreren Mausereignissen und an Enter im Suchfeld, und sie wird verdrahtet, bevor das Formular kosmetisch umgebaut wird – ein Fehler dort kann die Aufzeichnung nicht mehr verhindern.
- **Der Suchverlauf speicherte nichts:** Gemerkt wurde nur am `submit`-Ereignis des Suchformulars – Znunys Suchdialog löst dieses Ereignis nicht aus, also blieb der Verlauf leer. Jetzt wird die Suche schon beim Klick auf **Suche starten** festgehalten, unabhängig davon, wie Znuny danach navigiert. Mehrfach ausgelöste Klick-Ereignisse (`pointerdown`, `mousedown`, `click`) zählen nur einmal, und wird direkt nach dem Seitenaufbau gesucht, liest das Addon den gespeicherten Verlauf zuerst, statt ihn zu überschreiben. Jede gemerkte Suche wird in der Browser-Konsole protokolliert.
- **Suchdialog wird nach einem Znuny-Neuladen wieder aufgebaut:** Znuny baut den Suchdialog per AJAX neu auf (z. B. beim Umschalten der Filterauswahl) und entfernt dabei die eingefügten Zeilen samt Suchverlauf. Die Markierung am Formular blieb aber bestehen, sodass das Addon nichts mehr nachbaute – Suchfelder und Verlauf waren dann dauerhaft weg. Das Addon prüft jetzt, ob seine Oberfläche noch da ist, und baut sie notfalls erneut auf.
- **Vorlagen-Texte werden ebenfalls als Absätze eingesetzt:** Derselbe Effekt wie beim Entwurf (zusammengezogene Zeilen) konnte Vorlagentexte treffen. Sie werden jetzt genauso wie ein wiederhergestellter Entwurf in echte Absätze gesetzt.
- **Transport über die Weltgrenze abgesichert:** Die Meldungen von der Seite an das Addon (Ticketnummer-Suche, Schnellantwort) tragen ihre Werte jetzt zusätzlich als DOM-Attribut – damit kommen sie auch dann an, wenn ein Browser die Objekte in `detail` nicht lesbar übergibt.
- **Suchfelder werden bei abgeschalteter Ticketnummer-Suche nicht mehr angefasst:** Die globalen Klick- und Enter-Handler prüfen jetzt zuerst, ob die Funktion überhaupt aktiv ist.

## [1.6.0] – 2026-10-02

### Added
- **Schnellantwort-Fenster frei anpassbar und gemerkt:** Das Fenster lässt sich am Kopfbereich mit der Maus verschieben und **an allen vier Rändern und Ecken** in der Größe ändern; ein Doppelklick auf den Kopfbereich schaltet zwischen gemerkter Größe und Vollbild um. Größe und Position werden gespeichert und beim nächsten Öffnen wiederhergestellt; **Ansicht zurücksetzen** stellt die Standardansicht wieder her. **Esc** schließt das Fenster (nicht, während gerade in einem Textfeld getippt wird).
- **Fenster minimieren statt schließen:** Über **–** im Kopfbereich bleibt das Fenster als schmale Leiste stehen; der eingebettete Formularinhalt bleibt dabei vollständig erhalten und lässt sich mit demselben Knopf wieder öffnen.
- **Antwort-Entwürfe überleben das Schließen:** Eine angefangene Antwort geht beim Schließen nicht mehr verloren. Der Text wird als Entwurf gespeichert und beim nächsten Öffnen derselben Aktion für dasselbe Ticket wieder eingesetzt – mit Hinweis „Entwurf wiederhergestellt (Uhrzeit)" und dem Knopf **Entwurf verwerfen**. Nach dem Übermitteln und bei Znunys **Abbrechen und Schließen** wird der Entwurf gelöscht. Gespeichert wird reiner Text (ohne Formatierung), maximal zehn Entwürfe, die ältesten fallen heraus.
- **Antworten/Weiterleiten ohne Vorlagenklick:** Znuny verlangt für „Antworten" und „Weiterleiten" je Artikel die Auswahl einer Vorlage, auch wenn es nur eine gibt („leere Antwort" bzw. „Weiterleitung") – man musste erst in das leere Suchfeld klicken und dann den einzigen Eintrag wählen. Gibt es genau **eine** Vorlage, wird sie jetzt vorausgewählt und das leere Suchfeld ausgeblendet; ein Klick auf die Aktion genügt. Die Aktion läuft dabei weiterhin über Znunys eigene Popup-Schicht, sodass **Popups als Tabs**, die **Schnellantwort** und echte Znuny-Popups unverändert funktionieren. Bei mehreren Vorlagen ändert das Addon nichts (abschaltbar im Popup unter „Im geöffneten Ticket").
- **Weiterleiten in der Schnellantwort:** „Weiterleiten" öffnet bei aktivierter Schnellantwort ebenfalls als eingebettetes Fenster direkt über dem Ticket (Überschrift „Weiterleiten") – mit Prioritäts-Vorlagen, Warten-Schnellauswahl und Strg+Enter wie auf der normalen Seite.

### Changed
- **Popup aufgeräumt:** Die Einstellungen liegen jetzt in abgerundeten Karten je Bereich statt in einer langen Liste einzelner Kästen. Zusammengehörige Optionen bilden eine Einheit: Die **Warten-Schnellauswahl** enthält direkt darunter ihre beiden Felder (Tage der Schnellknöpfe, Standard-Wartezeit) und wird bei ausgeschaltetem Schalter gedimmt und gesperrt. Neu sind außerdem die Versionsanzeige im Kopf des Popups und Beispielwerte als kleine Chips in den Hinweistexten.
- **Einstellungen wirken ohne Neuladen:** Änderungen im Popup werden auf bereits geöffneten Znuny-Seiten sofort angewendet – die Standard-Wartezeit eingeschlossen. Nur ein Tab, der schon vor der Installation der Erweiterung geöffnet war, muss einmal neu geladen werden; das Popup weist darauf hin.
- **Tab-Schließen nach dem Übermitteln nur noch für Aktions-Tabs:** Bisher genügte ein gesetztes `window.opener` – das ist aber auch bei gewöhnlichen `target="_blank"`-Links der Fall. Jetzt markiert das Addon die Tabs, die es selbst für eine Aktionsseite öffnet (eindeutiger Fenstername), und **nur diese** schließen sich nach erfolgreichem Übermitteln. Das Ticket selbst, von Hand geöffnete Tabs und die **Schnellantwort** – bei der die Aktion eingebettet im Ticket läuft – bleiben immer offen.
- **Vorlagen-Editor speichert sofort:** Änderungen an Vorlagen (Farbe, Titel, Felder, Gruppe, Reihenfolge, Löschen) und **Standard wiederherstellen** werden unmittelbar gespeichert. Das Schließen über das × oder den Hintergrund verwirft nichts mehr – vorher gingen alle Bearbeitungen verloren, wenn nicht ausdrücklich „Speichern" gedrückt wurde. Für die Kategorienverwaltung gilt dasselbe (Feldänderungen, Anlegen, Löschen, Sortieren, Zurücksetzen).
- **Warten-Schnellauswahl überschreibt kein gewähltes Datum mehr:** Der Standardwert wird nur gesetzt, solange die Datumsfelder unverändert sind.
- **Strg+Enter** bevorzugt das Formular, in dem gerade gearbeitet wird, statt des ersten sichtbaren „Übermitteln"-Knopfes der Seite.
- **Sternchen-Erkennung in Ticketlisten präzisiert:** Eine Spalte, die nur das Wort „priority" enthält, markiert keine Zeilen mehr als wichtig.
- **Suchhistorie liegt jetzt im Addon-Speicher** statt im `localStorage` der Znuny-Seite (dort war sie für Seitenskripte lesbar und ging beim Löschen der Websitedaten verloren). Eine vorhandene Historie wird beim ersten Laden einmalig übernommen.
- **Doppelte Logik entfernt:** Die „Suchergebnisse im neuen Tab"-Behandlung existiert nur noch einmal (in `page-bridge.js`); der wirkungslose `alert`-Patch im Content-Script ist entfallen. Eine über Znunys Validierung ausgelöste Ticketnummer-Suche landet jetzt ebenfalls in der Suchhistorie.
- Der Standardwert für **Suchergebnisse in neuem Tab** ist im Seiten-Bridge jetzt ebenfalls `false` (er war dort fälschlich `true`).

### Fixed
- **Antwort-Entwürfe wurden nicht gespeichert:** Gelesen wurde zuerst das versteckte Editor-Textfeld, das CKEditor erst beim Absenden aktualisiert – dadurch war der Entwurf fast immer leer. Jetzt ist der sichtbare Editor maßgeblich. Zusätzlich wird der Entwurf auch beim Schließen des Tabs gesichert, und die Browser-Konsole protokolliert, ob und warum ein Entwurf gespeichert oder wiederhergestellt wurde.
- **Entwürfe enthielten Editor-Quelltext:** Wurde ein Entwurf von einer früheren Version (oder aus der Quellcode-Ansicht des Editors) gespeichert, landeten `<br />`, `<p>` und `&nbsp;` als sichtbarer Text in der Antwort. Solche Inhalte werden jetzt beim Speichern **und** beim Wiederherstellen in lesbaren Text umgewandelt (Zeilenumbrüche bleiben erhalten); bereits gespeicherte Entwürfe werden dabei repariert.
- **Antwort-Tab schließt sich nach dem Übermitteln zuverlässig:** Die Markierung hing allein an `window.name`, das Znuny auf Popup-Seiten selbst benutzt. Der Tab wird jetzt zusätzlich über ein URL-Fragment markiert (das er sich merkt), an der Herkunft erkannt (die zuvor in diesem Tab geladene Aktionsseite) und meldet sich beim Übermitteln dem Hintergrundprozess. Der schließt ihn, sobald Znuny die Aktionsseite verlassen hat, und lädt danach den Ursprungstab neu. Doppelte Anfragen werden zusammengefasst, damit der Ursprungstab nur einmal neu lädt.
- **Geänderte Standard-Wartezeit wirkt sofort:** Eine im Popup geänderte Wartezeit wird auf bereits geöffneten Warten-Seiten direkt gesetzt, ohne dass die Seite neu geladen werden muss.
- **Anhang-Vorschau gibt ihren Speicher wieder frei:** Die Blob-URL der Vorschau wird beim Schließen freigegeben (vorher blieb die komplette Datei bis zum Seitenwechsel im Speicher), und der Ladehinweis bleibt nicht mehr neben einer Fehlermeldung stehen.
- **Artikel-Suche:** Findet sich ein Suchbegriff nur im geöffneten Artikel und in keiner Zeile der Artikelübersicht, wird er dort jetzt markiert und angesprungen, statt nur die Statuszeile zu aktualisieren.
- **EB Helper** öffnet die EB-Seite mit `noopener`, sodass sie nicht auf das Ticketfenster zugreifen kann; der Knopf heißt korrekt „Empfangsbestätigung erstellen".
- **Fehler beim Start** werden als Fehler protokolliert statt nur als Warnung.
- Kleinere Korrekturen: Die Beispiel-Ticketnummer im Suchfilter wird generisch erkannt (statt fest verdrahtet), und sichtbare Beschriftungen nutzen wieder Umlaute („Schließen", „Kategorie hinzufügen", „Hardwaretext einfügen").

## [1.5.2] – 2026-10-02

### Added
- **Versionsanzeige in der Browser-Konsole:** Beim Laden schreibt das Addon `Znuny Helper <Version> aktiv` samt Angabe, ob die aktuelle Seite als Ticketliste behandelt wird (`ticketliste: true/false`). Das macht bei einer Meldung sofort prüfbar, welcher Stand läuft und wie die Seite eingestuft wird – sichtbar nur bei geöffneten Entwicklerwerkzeugen.
- **Schnellantwort deckt jetzt auch die Priorisierung ab:** „Priorisierung" (Znuny-Aktion `AgentTicketPriority`) öffnet bei aktivierter Schnellantwort als eingebettetes Fenster direkt über dem Ticket und trägt die Überschrift „Priorisierung". Es ist dieselbe Aktionsseite, die auch die Prioritäts-Vorlagen verwenden, daher funktionieren Vorlagen und Warten-Schnellauswahl dort wie auf der normalen Seite. Damit sind „Antworten", „Allen antworten", „Besitzer", „Priorisierung", „Notiz", „Schließen", „Verknüpfen" und „Zusammenfassen" abgedeckt.

### Fixed
- **Infinite Scroll lief auf Ticketseiten und schrieb fremde Zeilen in Widget-Tabellen:** Die Prüfung „ist das eine Ticketliste?" war rein inhaltlich (`Boolean(findTicketTable())`) und hielt auf einer geöffneten Ticketseite auch die **Artikelübersicht** und das Widget **„Verknüpft"** für eine Ticketliste. Dadurch konnte das Nachladen Zeilen aus einem anderen Zusammenhang in diese Tabellen einfügen – sichtbar als einzelne fremde Nummer im Artikelbereich und als Eintrag im Widget „Verknüpft", der auf das Ticket selbst verweist. Die Prüfung ist jetzt **aktionsbasiert** (nur echte Listenansichten: Queue-, Sperr-, Besitzer-, Verantwortlicher-, Beobachter-, Status- und Suchansicht). Zusätzlich werden Widget-Tabellen strukturell ausgeschlossen (Artikelübersicht, „Verknüpft", Ticket-/Kundeninformation, Ähnliche Tickets, Historie, Anhang, Sidebar), und eine Tabelle muss mindestens zwei Zeilen haben, um als Liste zu gelten.
- **Beim Nachladen wird jetzt geprüft, dass es wirklich dieselbe Liste ist:** Der Abruf ist auf Ticketlisten-Aktionen beschränkt, Pager-Links außerhalb eines echten Seitenzahl-Bereichs müssen dieselbe Aktion und einen echten Seiten-/Offset-Parameter (`Page=`/`StartHit=`) tragen, und die geladene Seite muss dieselbe Spaltensignatur sowie dieselbe Zellenzahl wie die angezeigte Liste haben. Zeilen mit abweichender Spaltenzahl werden übersprungen. Fremde Inhalte können damit nicht mehr in eine bestehende Tabelle gelangen.
- **„Ton bei neuem Ticket" aktualisierte auch geöffnete Tickets:** Weil die Listen-Erkennung auch auf Ticketseiten zuschlug, ersetzte die automatische Aktualisierung dort den Inhalt der gefundenen Tabelle, obwohl laut Dokumentation nur Übersichtsseiten aktualisiert werden und ein geöffnetes Ticket unangetastet bleibt. Die Aktualisierung nutzt jetzt dieselbe aktionsbasierte Seitenkennung und vergleicht zusätzlich die Spaltensignatur von angezeigter und geladener Tabelle, bevor sie Zeilen ersetzt.
- **Infinite Scroll blieb nach Aus- und wieder Einschalten hängen:** Beim Abschalten blieben der Zustand „fertig" und die gemerkte URL erhalten, sodass ein erneutes Einschalten ohne Neuladen der Seite nichts mehr nachlud. Der komplette Ladezustand wird jetzt beim Abschalten zurückgesetzt.

## [1.5.1] – 2026-09-17

### Added
- **Prioritäts-Vorlagen mit Priorität und Auswirkung:** Zusätzlich zu Typ, Queue, Service, Besitzer, Kategorie, Betreff und Text lassen sich je Vorlage jetzt auch **Priorität** und **Auswirkung** vorgeben. Beim Anlegen einer Vorlage aus dem aktuellen Formular werden beide Felder mit übernommen. Die Priorität wird nach der Auswirkung gesetzt, damit sie bei Setups mit automatischer Prioritätsberechnung gewinnt.
- **Dropdowns im Vorlagen-Editor:** Typ, Service, Priorität und Auswirkung sind jetzt Auswahlfelder statt Freitext. Typ: Incident, Problem, ServiceRequest, Unclassified. Service: Gruppen, Person, Standort/Organisation. Priorität: high, critical, low, normal. Auswirkung: Arbeit eingeschränkt, Arbeit uneingeschränkt, Arbeit unmöglich. Bereits vorhandene, abweichende Werte bleiben erhalten und auswählbar.

### Changed
- **Prioritäts-Vorlagen sind jetzt standardmäßig aktiv.** Wer sie nicht möchte, schaltet sie im Popup unter „Vorlagen und ServiceDesk" ab.
- **Infinite Scroll lässt die Seitenzahlen wieder sichtbar** (kein Ausblenden mehr) und lädt beim Scrollen weiter zusätzliche Seiten nach. So bleibt die normale Paginierung als zuverlässiger Fallback nutzbar.

### Fixed
- **DOCX- und XLSX-Vorschau in Firefox:** Beide Vorschauen brachen ab – DOCX mit „Can't read the data of 'the loaded zip file'", XLSX mit „Permission denied to access property 'constructor'". Ursache: In Firefox-Content-Scripts stammt der `ArrayBuffer` aus `blob.arrayBuffer()` aus der Seiten-Realm; JSZip (in Mammoth) scheitert dann an seiner `instanceof`-Prüfung und SheetJS beim Zugriff auf `constructor`. Die Bytes werden jetzt realm-sicher über einen Content-Script-`FileReader` gelesen (Fallback: Kopie in einen frisch angelegten `ArrayBuffer`); bei DOCX wird notfalls das Blob selbst übergeben.
- **Infinite Scroll lud nach der zweiten Seite nicht weiter bzw. übersprang Seiten:** Die Folgeseite wurde aus dem Pager der geladenen Seite abgeleitet; schlug das fehl (oder wurde „Seite: 1 2 3 4 5" ab Seite 1 fehlinterpretiert), stoppte oder sprang der Ladevorgang. Jetzt wird ab der ersten Seite **fortlaufend über die `Page`-Nummer der zuletzt geladenen Seite** geblättert; ein Pager-Link wird nur genutzt, wenn er exakt auf diese nächste Seite zeigt. Gestoppt wird erst, wenn eine Seite keine neuen Tickets mehr enthält (Ende erreicht).
- **Infinite Scroll unterstützt jetzt auch `StartHit`-Paginierung (Queue-Ansicht):** Die Queue-Ansicht paginiert nicht über `Page`, sondern über einen Offset (`…;StartHit=36`, `…;StartHit=71`, Schrittweite = Seitengröße, z. B. 35). Beim Folgen der echten Pager-Links wird die Seite jetzt logisch mitgezählt statt aus der URL gelesen; fehlen die Links (JavaScript-Pager), wird `StartHit` anhand der erkannten Schrittweite selbst weitergezählt. Getestet bis 700 Tickets / 20 Seiten und suchübergreifend bis 2000 Treffer.
- **Infinite Scroll auf der Suchseite:** Die Ergebnis-Tabelle hat teils andere Spaltennamen (z. B. „Ticket"/„Betreff"/„Von"), wodurch keine Zeilen angehängt wurden. Die Tabellenerkennung läuft jetzt zusätzlich **strukturell über die Ticket-Links** (unabhängig von den Spaltennamen), die Ticketnummer wird notfalls aus dem `AgentTicketZoom`-Link gelesen, und die Folgeseite wird bevorzugt aus dem echten Pager-Link übernommen (auch bei JavaScript-Pagern über `onclick`). Ein Abruf bricht nach 20 s ab (kein dauerhaftes „wird geladen…").
- **Infinite Scroll hängte in manchen Ansichten endlos Tickets an:** Es wurden auch Zeilen ohne erkennbare Ticketnummer angehängt; da solche Zeilen nicht zuverlässig dedupliziert werden können (u. a. weil die Kategorie-Markierung den Zeilentext verändert), wiederholten sich die Einträge. Jetzt werden **nur Zeilen mit eindeutiger Ticket-ID** angehängt, bereits geladene IDs werden sitzungsweit gemerkt, identische Seiten werden anhand eines Fingerabdrucks und der Seitenzahl erkannt, und es gibt harte Limits (max. 800 Seiten / 20 000 Zeilen). Eine Endlosschleife ist damit ausgeschlossen.
- **Neuer Tab nach dem Absenden wird geschlossen:** Das automatische Schließen griff nur beim Klick auf „Übermitteln" und nur wenn „Popups als Tabs" aktiv war – bei Enter/Strg+Enter blieb der Tab offen. Jetzt wird zusätzlich auf das Formular-`submit` gelauscht, und es greift für alle Aktionsseiten (Antworten, Besitzer, Notiz, Schließen, Telefon-Ticket …), die in einem eigenen Tab geöffnet wurden (`window.opener`). Bei einem Validierungsfehler (weiterhin auf der Aktionsseite) wird **nicht** geschlossen; nach erfolgreichem Absenden kehrt der Fokus zum vorherigen Tab zurück.

## [1.5.0] – 2026-09-14

### Added
- **Warten-Schnellauswahl konfigurierbar:** Die Tage der Schnellknöpfe (bisher fest +3/+7/+14) lassen sich im Popup unter „Antworten und Warten → Tage der Schnellknöpfe" frei einstellen (kommagetrennt, z. B. `1, 3, 7, 14`, maximal acht Werte). Der erste Wert wird beim Erscheinen des Datumsfelds automatisch gesetzt; die Knöpfe werden bei geänderter Einstellung sofort neu aufgebaut.
- **Zwei zusätzliche Benachrichtigungstöne:** Für „Ton bei neuem Ticket" stehen jetzt zwei weitere Sounds zur Auswahl – **Dezenter Ping** und **Neue Nachricht**. Damit sind zehn Sounds eingebaut (drei dezente Standardtöne, die zwei neuen Benachrichtigungstöne sowie ICQ, iPhone, Minecraft Huhn 1, Minecraft Huhn 2 und WhatsApp).

### Changed
- **Popup übersichtlicher und verständlicher:** Die Funktionsbeschreibungen wurden überarbeitet und die Optionen in klarer benannte Gruppen sortiert (Im geöffneten Ticket, Antworten und Warten, Navigation und Listen, Suche, Ticketlisten, Vorlagen und ServiceDesk, Bedienung, Benachrichtigung).
- **Infinite Scroll blendet die Seitenzahlen aus:** Solange Infinite Scroll aktiv ist, werden die überflüssigen Seitenzahlen oben rechts in der Ticketliste ausgeblendet (rein per CSS, die Paginierung bleibt im DOM erhalten); beim Abschalten erscheinen sie wieder.

### Removed
- **Anhang-Erinnerung entfernt:** Der Hinweis „Anhang vergessen?" auf der Antwortseite wurde samt zugehöriger Einstellung und Code entfernt.

## [1.4.0] – 2026-09-14

### Added
- **Case-/Ticketnummer kopieren:** Im geöffneten Ticket (AgentTicketZoom) wird die Nummer oben links in der Überschrift jetzt anklickbar. Ein Klick kopiert die Nummer in die Zwischenablage und bestätigt kurz grün mit „Kopiert!". Die Funktion ist im Popup unter „Suchen" abschaltbar (Standard: an). Erkannt wird die erste Ziffernfolge der Überschrift, sodass sowohl die reine Ticketnummer als auch eine „Case …"-Schreibweise erfasst wird.

## [1.3.2] – 2026-09-14

### Fixed
- **Excel-/Tabellen-Vorschau in Firefox:** Die Vorschau brach mit „Vorschau konnte nicht geladen werden: e.replace is not a function" ab. Ursache: In Firefox-Content-Scripts kann das `ArrayBuffer` aus `blob.arrayBuffer()` aus einer anderen Herkunft (Realm) stammen, wodurch die interne Typprüfung von SheetJS fehlschlug und die Bytes fälschlich als Base64-String verarbeitet wurden. Die Bytes werden jetzt als `Uint8Array` mit explizitem `type: "array"` übergeben.
- **„Abbrechen und Schließen" in per „Popups als Tabs" geöffneten Aktionen war ohne Funktion:** Znuny bindet diesen Knopf nur, wenn das Fenster als echtes Znuny-Popup erkannt wird (Fenstername `OTRSPopup_…`); in einem normalen Tab blieb er daher wirkungslos. Das Addon bindet den Knopf in solchen Aktions-Tabs jetzt selbst und schließt den Tab. In der Schnellantwort schließt derselbe Knopf nun das eingebettete Fenster, statt nichts zu tun.
- **Schnellantwort: automatische Warten-Vorbelegung (+3 Tage) griff nicht zuverlässig:** Das eingebettete Formular wird jetzt – wie die normale Ticketseite – während der offenen Aktion periodisch geprüft, nicht mehr nur beim Laden und bei Änderungen. Dadurch werden spät nachgeladene Datumsfelder (z. B. in der Schließen-Aktion) erfasst und mit +3 Tagen vorbelegt.
- **Kein Scroll-Sprung beim Anwenden einer Vorlage:** Beim Setzen der Felder wird kein Feld mehr fokussiert (das zog die Seite nach unten zum Textfeld), und die Scroll-Position wird nach dem Znuny-Nachladen der abhängigen Felder wiederhergestellt – es sei denn, man scrollt selbst.
- **„Artikel hinzufügen" ist jetzt standardmäßig aufgeklappt:** Das Artikel-Widget wird auf allen Aktionsseiten (inkl. Schnellantwort) beim Laden automatisch aufgeklappt und das „Artikel anlegen"-Häkchen gesetzt.
- **Überlappung von Feldern mit der Vorlagen-Leiste behoben:** In der zweispaltigen Ansicht (Priorität/Besitzer/Schnellantwort) wird die Feldspalte jetzt begrenzt und horizontal beschnitten, sodass breite Felder wie „Neuer Besitzer" nicht mehr unter die Vorlagen-Leiste laufen.

### Changed
- **Prioritäts-/Personen-Vorlagen: Gruppen, Drag & Drop, stabile Oberfläche:** Jede Vorlage hat jetzt eine optionale „Gruppe". Die Schnellbuttons sind nach Gruppen sortiert (Reihenfolge frei anpassbar, „Ohne Gruppe" zuletzt) und als klar getrennte Abschnitte mit eigener Überschrift dargestellt; „Bearbeiten" und „Als Vorlage speichern" liegen in eigenen Bereichen. Die Leiste sitzt in allen Kontexten – normale Prioritäts-/Besitzer-Seite **und** Schnellantwort – rechts im „Ticket-Einstellungen"-Bereich als echte zweite Spalte (CSS-Grid), ohne die Felder zu überlagern oder nach unten zu drücken. Die Leiste wird nur noch bei echten Vorlagen-Änderungen neu aufgebaut statt bei jedem Seiten-Scan; beim Anwenden einer Vorlage wird die Scroll-Position gehalten. Außerdem werden die Felder nach dem Znuny-Nachladen der abhängigen Felder erneut gesetzt, sodass auch freie Felder (Betreff/Text) schon beim ersten Klick gefüllt werden. Der Bearbeiten-Dialog wurde überarbeitet: kleine Kacheln je Vorlage, nach Gruppen sortiert (mit Überschrift und Anzahl), Filterfeld, ausklappbare Feldbearbeitung, **Drag & Drop** zum Sortieren von Vorlagen (innerhalb/zwischen Gruppen) und Gruppen, ein echtes Gruppen-Auswahlfeld inkl. „Neue Gruppe…" sowie Entfernen direkt an der Kachel.
- **Kategorien-Bearbeitungsseite kompakter:** Jede Kategorie belegt nur noch eine Zeile mit den Kurzfeldern und einer automatisch mitwachsenden Keyword-Box; die separate Kopfzeile entfällt.
- **Kein öffentlicher Bug-Melde-Link mehr:** Der Link „Bug/Vorschlag melden" wurde aus dem Popup und der Willkommensseite entfernt, da das Addon über die Store-Direktlinks weltweit installierbar ist und eine interne Support-Adresse sonst öffentlich erreichbar wäre.

## [1.3.1] – 2026-09-07

### Fixed
- **Prioritäts-Vorlagen und Warten-Schnellauswahl fehlten in der Schnellantwort für "Besitzer" und "Notiz":** Beide Funktionen wurden bisher nur auf der äußeren Ticketseite gesucht statt im eingebetteten Formular. Die komplette Prioritäts-Vorlagen-Funktion (Werkzeugleiste, Felder befüllen, "Als Vorlage speichern") ist jetzt konsequent auf das jeweilige Dokument bezogen und funktioniert dadurch identisch in der Schnellantwort wie auf der normalen Seite. Die "Vorlagen bearbeiten"-Verwaltung bleibt bewusst ein normales Overlay über der Ticketseite. Warten-Schnellauswahl war technisch bereits vorbereitet; falls sie in einem konkreten Fall dennoch fehlt, liegt es daran, dass dort schlicht kein Warten-Status-Feld vorhanden ist.

### Added
- **Schnellantwort deckt jetzt zusätzlich "Schließen", "Verknüpfen" und "Zusammenfassen" ab.** Die zugrunde liegenden Znuny-Aktionsnamen für Schließen/Verknüpfen/Zusammenfassen sind unsere beste Einschätzung und an dieser Installation ungeprüft – trifft ein Name nicht zu, öffnet der jeweilige Link einfach weiterhin wie gewohnt in Tab oder Popup, ohne Fehler.

## [1.3.0] – 2026-09-07

### Added
- **Schnellantwort deckt jetzt auch "Besitzer" (Personen → Besitzer) und "Notiz" (Kommunikation → Notiz) ab**, nicht mehr nur Antworten/Allen-antworten. Beide öffnen bei aktivierter Schnellantwort ebenfalls als eingebettetes Fenster direkt im Ticket statt in einem neuen Tab, inklusive Ctrl+Enter, Warten-Schnellauswahl und automatischem Schließen/Aktualisieren nach dem Übermitteln. Das Fenster zeigt dabei die passende Überschrift ("Besitzer ändern" / "Notiz hinzufügen" / "Schnellantwort").

## [1.2.7] – 2026-09-03

### Security
- **Verbleibende Lücke im PDF-Vorschau-Fallback geschlossen:** Der übliche Vorschauweg (Fetch + erzwungener `application/pdf`-Blob) war bereits sicher, unabhängig vom `sandbox`-Attribut. Der seltenere Fallback – wenn der Fetch fehlschlägt oder der Server den Anhang selbst als HTML statt PDF meldet – hat den Anhang bisher trotzdem direkt und automatisch in einem ungesicherten, gleichen-Ursprungs-iframe geöffnet. Da eine Sandbox hier den PDF-Betrachter komplett lahmlegt (siehe 1.2.6), zeigt das Addon in diesem Fall jetzt stattdessen einen Hinweis mit einem normalen Download-Link – der Anhang wird nur noch nach einem bewussten Klick geöffnet, genau wie beim direkten Klick auf den ursprünglichen Znuny-Anhang-Link, statt automatisch als Vorschau.

## [1.2.6] – 2026-09-03

### Fixed
- **PDF-Vorschau in Chrome/Edge weiterhin kaputt:** Der 1.2.5-Fix (`allow-same-origin` ergänzt) hat nur das Laden der `blob:`-Quelle repariert, nicht aber ein zweites, unabhängiges Problem: Der eingebaute PDF-Betrachter von Chrome/Edge aktiviert sich grundsätzlich nicht innerhalb eines sandboxed iframes, unabhängig davon, welche Rechte diesem per `sandbox`-Attribut erteilt werden – ein bekanntes, dokumentiertes Chromium-Verhalten. Das `sandbox`-Attribut wurde daher für die PDF-Vorschau wieder vollständig entfernt (Zustand vor 1.2.2). Der PDF-Betrachter läuft ohnehin bereits isoliert auf Browser-Prozess-Ebene, wodurch die HTML-Sandbox dort keinen zusätzlichen Schutz bietet, aber die Darstellung verhindert hätte. DOCX- und Tabellen-Vorschau (die kein PDF-Plugin nutzen) bleiben weiterhin sandboxed.

## [1.2.5] – 2026-09-03

### Fixed
- **PDF-Vorschau war seit 1.2.2 kaputt:** Das in 1.2.2 ergänzte leere `sandbox`-Attribut hat verhindert, dass der Browser die per `blob:`-URL geladene PDF-Datei überhaupt öffnen konnte – `blob:`-URLs sind nur aus der Herkunft abrufbar, die sie erzeugt hat, und ein leeres `sandbox`-Attribut versetzt den Rahmen in eine fremde, anonyme Herkunft. Das `sandbox`-Attribut der PDF-Vorschau setzt jetzt zusätzlich `allow-same-origin`, wodurch das Laden wieder funktioniert; Skriptausführung bleibt weiterhin vollständig unterbunden (kein `allow-scripts`), die Absicherung aus 1.2.2 bleibt also erhalten.

## [1.2.4] – 2026-09-03

### Fixed
- **Sichtbarkeitsprüfung über Frame-Grenzen hinweg:** `isVisibleFormControl` (u. a. von der Warten-Schnellauswahl genutzt) rief `getComputedStyle` bisher immer über das äußere Fenster auf, auch für Felder innerhalb des Schnellantwort-iframes. Das ist der wahrscheinlichste Grund, warum die Warten-Schnellauswahl dort trotz des 1.2.3-Fixes weiterhin nicht erschien. Die Sichtbarkeitsprüfung verwendet jetzt immer das Fenster des jeweiligen Elements.

## [1.2.3] – 2026-09-03

### Fixed
- **Schnellantwort:** Die Warten-Schnellauswahl (Schnellknöpfe für das Wartedatum) erschien innerhalb des Schnellantwort-Fensters nicht, aus demselben Grund wie zuvor bei Strg+Enter – die Funktion suchte bisher nur auf der äußeren Ticketseite nach den Datumsfeldern statt im eingebetteten Antwortformular. Läuft jetzt zusätzlich direkt im Antwortformular und reagiert auch, wenn der Status erst nachträglich auf einen Warten-Status umgestellt wird.

## [1.2.2] – 2026-09-03

### Security
- **PDF-Vorschau in der Anhang-Vorschau abgesichert:** Das Vorschau-Fenster für PDFs bekommt jetzt wie die DOCX- und Tabellen-Vorschau ein leeres `sandbox`-Attribut (kein `allow-scripts`, kein `allow-same-origin`). Bisher fehlte das dort. Betroffen ist vor allem der Fallback-Pfad, der die Anhang-URL direkt lädt: Falls eine Datei entgegen ihrer Endung tatsächlich HTML/JS statt eines echten PDFs ist und Znuny sie mit einem entsprechenden Content-Type ausliefert, verhindert das Sandbox-Attribut jetzt, dass darin enthaltenes Skript in der Znuny-Herkunft (mit Zugriff auf die eigene Sitzung) ausgeführt wird. Die eigentliche PDF-Darstellung läuft ohnehin über den eingebauten PDF-Betrachter des Browsers und ist davon nicht betroffen.

## [1.2.1] – 2026-09-03

### Fixed
- **Schnellantwort:** Strg+Enter zum Senden funktionierte innerhalb des Schnellantwort-Fensters nicht, da die Tastenkombination bisher nur auf der äußeren Ticketseite gebunden wurde statt im eingebetteten Antwortformular selbst. Wird jetzt direkt im Antwortformular (inklusive Editor) gebunden.
- **Schnellantwort:** Nach dem Absenden blieb die Ticketseite unverändert stehen, was so aussah, als sei nichts abgeschickt worden. Die Erkennung des erfolgreichen Absendens reagierte bisher nur auf ein wiederholtes Abfragen der Fenster-Adresse, das durch einen kurzen Ladezustand ("about:blank") vor dem eigentlichen Laden des Formulars fehlgeleitet werden konnte. Sie reagiert jetzt zusätzlich direkt auf das Laden der Folgeseite und lädt die Ticketseite danach zuverlässig neu.

### Changed
- **Schnellantwort** trägt nicht mehr den Zusatz "(Beta)" – die Funktion hat sich bewährt und bleibt weiterhin standardmäßig deaktiviert, da sie das gewohnte Antwortverhalten grundlegend ändert.

## [1.2.0] – 2026-09-03

### Added
- **Schnellantwort:** "Antworten" und "Allen antworten" öffnen jetzt wahlweise nicht mehr in einem neuen Tab, sondern als kleines Fenster direkt über dem Ticket – ganz ohne Tabwechsel. Es ist weiterhin die echte Znuny-Antwortseite (inkl. Editor, Signatur, Pflichtfeldern), nur eingebettet statt in einem eigenen Tab. Nach dem Absenden schliesst sich das Fenster automatisch und das Ticket wird aktualisiert; über den "Schliessen"-Knopf lässt es sich jederzeit ohne Senden verwerfen. Standardmässig deaktiviert, da es das gewohnte Antwortverhalten grundlegend ändert – Einschalten im Popup unter "Schnellantwort".

## [1.1.1] – 2026-09-03

### Fixed
- **Prioritäts-Vorlagen funktionierten nicht beim "Neues Telefon-Ticket"-Formular:** Die Vorlagen-Werkzeugleiste erschien dort bisher gar nicht, und selbst mit Erweiterung hätten Queue- und Besitzer-Feld nicht gefunden werden können, weil dieses Formular andere Feld-IDs verwendet als die Besitzer-/Prioritäts-Aktionsseiten (z. B. `Dest` statt `NewQueueID`). Die Felderkennung sucht jetzt mehrere bekannte ID-Varianten und fällt zusätzlich auf eine Suche über die sichtbare Feldbeschriftung zurück, sodass Vorlagen jetzt auch beim Telefon-Ticket zuverlässig greifen.

## [1.1.0] – 2026-09-02

### Added
- **Bilder in Ticketartikeln sind jetzt anklickbar und vergrößerbar:** Bereits im Ticket angezeigte Bilder (z. B. eingebettete Bilder aus HTML-Mails) bekommen beim Hover einen Rahmen und öffnen per Klick eine Großansicht (schließbar per Klick daneben, Escape oder Schließen-Button). Läuft über den bestehenden "Anhang-Vorschau"-Schalter, kein neuer Schalter nötig. Sehr kleine Bilder (unter 24×24 px, typischerweise Spacer/Tracking-Pixel) bleiben bewusst ausgenommen.
- **Drei neue, dezente Benachrichtigungstöne** für "Ton bei neuem Ticket": Sanfter Ping, Zwei-Ton-Chime, Weicher Klick – synthetisch erzeugte, kurze Glockentöne statt der bisherigen Sounds. Sanfter Ping ist jetzt der Standard-Sound.

### Changed
- **Prioritäts-Vorlagen** und **Ton bei neuem Ticket** sind jetzt standardmäßig deaktiviert (vorher aktiv). Wer sie nutzen möchte, schaltet sie im Popup ein; bereits gespeicherte eigene Einstellungen bleiben unangetastet.

### Fixed
- **Tab-Schließen nach dem Übermitteln war unzuverlässig** (blieb manchmal offen, schloss manchmal gar nicht automatisch). Ursache: Der Schließen-Befehl wurde bisher im `submit`-Event der Seite gesendet – genau in dem Moment, in dem die Seite durch die eigentliche Formularübermittlung bereits zu entladen beginnt, wodurch die Nachricht an den Hintergrundprozess gelegentlich verloren ging, bevor sie überhaupt verschickt werden konnte. Jetzt wird die Absicht schon beim Klick auf "Übermitteln" (bevor die Seite zu entladen beginnt) über `sessionStorage` vermerkt und erst auf der danach geladenen Folgeseite zuverlässig ausgeführt. Die beiden getrennten, leicht unterschiedlichen Mechanismen für normale Aktionen und E-Mail-Antworten wurden dabei zu einem gemeinsamen, einfacheren Mechanismus zusammengeführt.
- **"Ton bei neuem Ticket" fand die eigene "Gesperrte Tickets"-Liste nicht zuverlässig:** Die Erkennung hat bisher nach einem entsprechenden Link in der aktuellen Seite gesucht – auf Seiten ohne volle Werkzeugleiste (z. B. per "Popups als Tabs" geöffnete Aktions-Tabs) wurde dieser Link nie gefunden, wodurch die minütliche Prüfung dort stillschweigend nichts tat. Die Ziel-URL wird jetzt direkt aus der aktuellen Znuny-Adresse gebildet, unabhängig von der sichtbaren Werkzeugleiste.
- **Mehrfache Benachrichtigungen bei mehreren offenen Znuny-Tabs:** Sind gleichzeitig mehrere Znuny-Tabs offen, prüfen alle unabhängig voneinander im Minutentakt. Ohne Abstimmung konnten mehrere Tabs denselben neuen Ticket-Eingang gleichzeitig entdecken und den Sound mehrfach abspielen. Die Prüfung läuft jetzt (wo vom Browser unterstützt) über die Web-Locks-API serialisiert, sodass ein neues Ticket nur einmal gemeldet wird.

## [1.0.0] – 2026-08-31

Erstes Release, das gleichzeitig für Chrome, Edge und Firefox veröffentlicht wird. Fasst die 0.1.45–0.1.54-Arbeit (Firefox-Freigabe, Ton bei neuem Ticket, Infinite-Scroll- und Prioritäts-Vorlagen-Fixes, Projektaufräumung) als stabilen Meilenstein zusammen; siehe die Einträge darunter für die Einzelheiten.

## [0.1.54] – 2026-08-31

### Added
- **Ton bei neuem Ticket** aktualisiert jetzt zusätzlich die gerade sichtbare Ticketliste, sobald ein neues Ticket erkannt wird, statt nur den Sound abzuspielen. Dadurch taucht das neue Ticket sofort in der Übersicht auf, unabhängig von Znunys eigenem Aktualisierungsintervall der Übersichten.

## [0.1.53] – 2026-08-31

### Added
- Zweiter Minecraft-Huhn-Sound für "Ton bei neuem Ticket" ergänzt. Zur Auswahl stehen jetzt fünf eingebaute Sounds: ICQ, iPhone, Minecraft Huhn 1, Minecraft Huhn 2, WhatsApp.

### Changed
- Die interne ID des ursprünglichen Minecraft-Huhn-Sounds wurde von `minecraft-chicken` auf `minecraft-chicken-1` umbenannt, um Platz für die Nummerierung zu schaffen. Wer diesen Sound bereits ausgewählt hatte, bekommt beim nächsten Laden automatisch wieder den Standard-Sound (ICQ) vorausgewählt und muss ihn einmalig neu setzen.
- Projektaufräumung: Die ursprünglichen, mittlerweile vollständig durch das Addon ersetzten Tampermonkey-Einzelskripte (`Znuny EB Helper`, `Znuny Modal-Suche Ticketnummer`, `Znuny-OTRS Attachment Preview Overlay`, `Znuny-OTRS Popups als Tabs öffnen`, `Znuny-OTRS Ticket Kategorien Ultra Fixed`) sowie alte Planungs-/Prompt-Notizen wurden aus dem Projekt entfernt.
- Die rohen Sound-Quelldateien liegen jetzt gesammelt in einem eigenen `audio/`-Ordner im Projektwurzelverzeichnis statt lose im Hauptordner; die tatsächlich ausgelieferten Kopien liegen weiterhin in `sounds/` innerhalb der beiden Erweiterungsordner.

## [0.1.48] – 2026-08-31

### Added
- **Ton bei neuem Ticket:** Spielt einen Sound ab, sobald ein neues Ticket bei dir gesperrt wird. Erkennung läuft rein lokal per periodischem Abgleich der eigenen "Gesperrte Tickets"-Ansicht (kein Server-Push nötig, keine Fremddaten beteiligt). Der Sound ist im Addon-Popup unter "Benachrichtigung" wählbar; vier Sounds sind bereits eingebaut (ICQ, iPhone, Minecraft Huhn, WhatsApp), eigene Sounds lassen sich per Datei-Upload hinzufügen und wieder entfernen. Beim allerersten Start wird nur der aktuelle Stand gemerkt, es wird nicht rückwirkend für bereits gesperrte Tickets abgespielt.

## [0.1.47] – 2026-08-26

Ergänzende Fixes nach einer gezielten Code-Review von 0.1.46 (mehrere unabhängige Review-Durchgänge über `content.js`).

### Fixed
- **"Als Vorlage speichern" nachgeschärft:** Der 0.1.46-Fix hat die Sichtbarkeitsprüfung beim Auslesen von Typ/Queue/Service/Besitzer/Kategorie komplett entfernt, um Znunys versteckte `<select>`-Felder hinter dem Tag-Widget zu erfassen. Das war zu grob: Ist ein Feld tatsächlich inaktiv (z. B. Service für den aktuell gewählten Typ nicht zutreffend), hätte ein dort stehen gebliebener Altwert jetzt mit in die Vorlage übernommen werden können. Die Prüfung erkennt jetzt gezielt, *warum* ein Feld versteckt ist: Ist es durch Znunys InputField-Widget kosmetisch verdeckt (sichtbares Tag-Widget vorhanden), wird der Wert gelesen; ist die ganze Zeile tatsächlich inaktiv, bleibt das Feld leer wie zuvor.
- **Infinite Scroll: Wiederanschalten mitten in der Sitzung konnte dauerhaft hängen bleiben.** Wurde die Funktion im Popup deaktiviert, nachdem bereits mindestens eine Zusatzseite geladen wurde, und danach wieder aktiviert (ohne Seitenneuladung), blieb sie endgültig auf "fertig" stehen – ohne Fehlermeldung. Grund: der interne Fortschrittszähler wurde beim Deaktivieren nicht zurückgesetzt, wodurch die Wiederherstellungslogik dachte, es sei bereits alles geladen. Jetzt wird der komplette Ladezustand beim Deaktivieren zurückgesetzt.
- **Infinite Scroll: Retry nach Fehlern lief ins Leere.** Der in 0.1.46 eingeführte Backoff (4 Sekunden Wartezeit nach einem fehlgeschlagenen Ladeversuch) setzte zwar einen Zeitpunkt für den nächsten Versuch, aber nichts hat nach Ablauf dieser Zeit tatsächlich erneut geprüft – nur Scrollen/Resize hätte einen neuen Versuch ausgelöst. Stand der Nutzer bereits ganz unten in einer bereits fertig gescrollten Liste, blieb die Meldung "wird erneut versucht …" dauerhaft stehen, ohne dass je erneut versucht wurde. Jetzt wird der nächste Prüfzeitpunkt aktiv eingeplant.

### Changed (intern, ohne Funktionsänderung)
- `setPriorityRichText`: doppelt vorhandene Einfüge-Logik für das contenteditable-Feld und das iframe-basierte Textfeld auf eine gemeinsame Hilfsfunktion zusammengeführt.
- Status-Anzeige unter der Ticketliste nutzt jetzt die beim Nachladen ohnehin schon vorliegende Tabellen-Referenz, statt bei jeder Statusänderung erneut die komplette Seite nach der Ticket-Tabelle zu durchsuchen.
- Redundante, doppelt geprüfte Wartezeit-Bedingung entfernt (wurde unmittelbar vorher schon an der einzigen Aufrufstelle geprüft).
- Interner Lade-Seitenzähler von einer Zahl auf ein einfaches Ja/Nein-Flag vereinfacht, da er ohnehin nie als Zahl verwendet wurde.

## [0.1.46] – 2026-08-26

### Fixed
- **Infinite Scroll (Ticketlisten) grundlegend zuverlässiger gemacht:**
  - Die Erkennung der aktuellen Seitenzahl beim Nachladen weiterer Seiten nutzte `innerText` auf einem nicht angehängten, nicht gerenderten Dokument (Ergebnis der nachgeladenen Seite) – das liefert dort browserübergreifend zuverlässig einen leeren String. Dadurch sprang das Nachladen ab der zweiten Zusatzseite regelmäßig auf die falsche Folgeseite zurück (typischerweise wieder auf Seite 1) statt korrekt fortzuschreiten. Behoben durch konsequente Nutzung von `textContent` als Fallback.
  - Eigene DOM-Änderungen (neu eingefügte Ticketzeilen) lösten den vorhandenen Mutation-Observer aus, der die Infinite-Scroll-Logik erneut initialisierte und dabei den Lade-/Fertig-Status anhand des unveränderten, veralteten Original-Paginierung im Live-DOM zurücksetzte – das führte zu wiederholtem Nachladen bereits geladener Seiten. Die Neuableitung aus dem Live-DOM greift jetzt nur noch, bevor überhaupt eine Seite erfolgreich nachgeladen wurde.
  - Fehlgeschlagene Nachlade-Versuche (z. B. Netzwerkfehler, abgelaufene Session) wurden ohne Backoff sofort erneut versucht. Jetzt: Wartezeit zwischen Fehlversuchen, nach drei Fehlversuchen in Folge bricht die Funktion sauber ab statt endlos weiterzuversuchen.
  - Die Status-Anzeige unterhalb der Ticketliste ("Weitere Tickets werden geladen …" / "Alle Tickets geladen." / Fehlermeldung) war totes Coding und zeigte nie einen Text an. Sie funktioniert jetzt und macht sichtbar, was gerade passiert.
- **Prioritäts-Vorlagen – "Als Vorlage speichern" erfasste keine Werte:** Felder wie Typ, Queue, Service, Besitzer und Kategorie werden von Znuny über das "InputField"-Widget als Tag-Auswahl dargestellt; das zugrunde liegende `<select>` ist dabei absichtlich per `display:none` versteckt. Die Erfassungsfunktion hat genau das als "nicht sichtbares Feld" gewertet und immer einen leeren Wert zurückgegeben. Die Anwendung einer Vorlage war davon nicht betroffen. Jetzt werden die Werte unabhängig von der CSS-Sichtbarkeit des `<select>` ausgelesen.

### Security
- `innerHTML`-Zuweisungen mit dynamischen Werten in `content.js` durch sichere DOM-Konstruktion (`createElement`/`createTextNode`/`replaceChildren`) bzw. `DOMParser` ersetzt (Vorbereitung für die addons.mozilla.org-Prüfung; funktional unverändert).

## [0.1.45] – 2026-08-26 (nicht separat veröffentlicht, in 0.1.46 enthalten)
Zwischenversion während der Firefox-Freigabevorbereitung; direkt in 0.1.46 überführt.

## Firefox-Release (August 2026)
- Erste Veröffentlichung als eigenständiges Paket für Firefox (`znuny-helper-extension-firefox/`), inhaltsgleich zur Chrome/Edge-Version bis auf das `manifest.json` (Hintergrund-Skript-Deklaration, `browser_specific_settings.gecko`).
- Add-on-Namen von "Znuny Helper Firefox" auf "Znuny Helper" korrigiert (Markenzeichen-Verstoß bei der AMO-Prüfung: Add-on-Namen dürfen "Firefox"/"Mozilla" nicht enthalten).
- `strict_min_version` auf 140.0 angehoben, damit `browser_specific_settings.gecko.data_collection_permissions` von der deklarierten Mindestversion unterstützt wird.
- Chrome-spezifischen `background.service_worker`-Eintrag aus dem Firefox-Manifest entfernt (wird von Firefox ohnehin ignoriert).
- Release-Pakete (`.zip`) werden seither mit `manifest.json` direkt im Archiv-Root und mit `/`-Pfadtrennern gebaut, statt mit einem umschließenden Ordner und `\`-Pfaden – beides hätte den Import in Chrome Web Store/AMO verhindern können.

## Vor 0.1.44 (Auszug aus der Versionsgeschichte)
- Empfangsbestätigungen aus Hardware-Tickets vorbereiten (EB Helper).
- Anhang-Vorschau für PDF, Bilder u. a. direkt im Ticket.
- Ticketnummer-Suche mit automatischem Zeitraumfilter und Schnellauswahl-Buttons.
- Ticket-Kategorien inkl. Bearbeitung, Im-/Export und optionaler Keyword-basierter Vorschlagserkennung.
- Prioritäts-Vorlagen mit anpassbaren Schnellbuttons, Im-/Export und "Als Vorlage speichern".
- Anhang-Erinnerung und Warten-Schnellauswahl auf der Antwortseite.
- Strg+Enter zum Absenden des aktuellen Formulars.
- Speicherung auf `storage.local` umgestellt (Firefox-Kompatibilität).
- Diverse Fixes: doppelte Prioritäts-Hinweis-Funktionen, PDF-Vorschau bei fehlendem `Content-Type`, Kategorie-Farben gegen Dark-Reader-Neueinfärbung geschützt.
