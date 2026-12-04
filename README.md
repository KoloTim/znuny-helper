# Znuny Helper

## Kurzbeschreibung

Der **Znuny Helper** ist eine Browser-Erweiterung für unser Znuny-/OTRS-Ticketsystem. Das Addon fasst mehrere bisher einzeln genutzte Tampermonkey-Hilfsfunktionen in einer zentral verwaltbaren Erweiterung zusammen.

Ziel ist es, die tägliche Arbeit im Ticketsystem schneller und übersichtlicher zu machen. Anhänge können direkt als Vorschau geöffnet werden, Suchfunktionen werden erweitert, Ticketlisten können lokal kategorisiert werden und ServiceDesk-Prozesse wie Empfangsbestätigungen werden unterstützt.

Die Erweiterung steht für Google Chrome, Microsoft Edge und Firefox (ab Version 140) zur Verfügung.

## Zielgruppe

Das Addon richtet sich an Mitarbeitende, die regelmäßig im Znuny-Ticketsystem arbeiten, insbesondere:

- ServiceDesk
- 1st- und 2nd-Level-Support
- Mitarbeitende mit vielen Ticketlisten und Ticketrecherchen
- Personen, die Empfangsbestätigungen für Hardwareübergaben vorbereiten

## Technische Grundlage

| Punkt | Beschreibung |
| --- | --- |
| Aktuelle Version | 1.13.3 (Stand: 04.12.2026) |
| Typ | Browser-Erweiterung / WebExtension (Manifest V3) |
| Unterstützte Browser | Google Chrome, Microsoft Edge, Firefox (ab Version 140) |
| Zielsystem | `https://otrs.staff.hsrw/otrs/index.pl*` und `https://otrs.staff.hsrw/otrs/customer.pl*` (Kundenportal) |
| Speicherung | Browserspeicher der Erweiterung |
| Externe Server | Nur für EB Helper: lokale EB-Seite `https://digi-eb.staff.hsrw/new` |
| Tampermonkey nötig | Nein |

## Installation

### Installation über den Browser-Store (empfohlen)

Über den offiziellen Store installierte Erweiterungen aktualisieren sich automatisch, sobald eine neue Version veröffentlicht wird.

- **Edge:** [Znuny Helper im Edge Add-ons Store](https://microsoftedge.microsoft.com/addons/detail/znuny-helper/hklflemenkhibeeljjdnimmcefdlddhl)
- **Chrome:** [Znuny Helper im Chrome Web Store](https://chromewebstore.google.com/detail/znuny-helper/minjlaeigjamojdmolnadadpmiempcnd)
- **Firefox:** [Znuny Helper auf addons.mozilla.org](https://addons.mozilla.org/de/firefox/addon/znuny-helper/)

Alle drei Einträge sind als **nicht gelistet** eingestellt: kein Auftauchen in der Store-Suche, Installation nur über den direkten Link.

### Manuelle Installation (Entwickler-/Testmodus)

**Chrome oder Edge:**

1. Addon-Ordner lokal bereitstellen (`znuny-helper-extension`).
2. Browser öffnen.
3. Erweiterungsseite öffnen:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
4. Entwicklermodus aktivieren.
5. **Entpackte Erweiterung laden** auswählen.
6. Den Ordner `znuny-helper-extension` auswählen.
7. Znuny-Seite neu laden.

Nach Änderungen am Addon muss die Erweiterung auf der Erweiterungsseite neu geladen werden. Danach sollte auch der Znuny-Tab aktualisiert werden.

**Firefox:**

1. Addon-Ordner lokal bereitstellen (`znuny-helper-extension-firefox`).
2. `about:debugging#/runtime/this-firefox` aufrufen.
3. **Temporäres Add-on laden…** anklicken.
4. Die Datei `manifest.json` aus dem Ordner `znuny-helper-extension-firefox` auswählen.
5. Znuny-Seite neu laden.

> Temporär geladene Firefox-Erweiterungen verschwinden beim Neustart des Browsers und müssen dann erneut geladen werden. Für eine dauerhafte Installation ist eine von Mozilla signierte Version aus dem addons.mozilla.org-Store nötig.

## Bedienung

Nach der Installation erscheint in der Browserleiste das Addon-Symbol **Znuny Helper**. Über das Popup können einzelne Funktionen aktiviert oder deaktiviert werden.

Die Einstellungen werden im Browser gespeichert. Änderungen im Popup gelten direkt nach dem Speichern bzw. nach erneutem Laden der betroffenen Znuny-Seite.

Bis auf **EB Helper**, **Suchergebnisse im neuen Tab**, **Ton bei neuem Ticket** und **Ticket-Kategorien** sind nach der Installation alle Funktionen standardmäßig aktiv. Diese Funktionen ändern das gewohnte Verhalten deutlich genug, dass sie erst bewusst im Popup eingeschaltet werden müssen. Die **Schnellantwort** ist seit 1.8.6 dagegen von Anfang an eingeschaltet; wer sie nicht möchte, schaltet sie im Popup unter **Antworten und Warten** ab.

## Funktionen im Überblick

| Bereich | Funktion | Zweck |
| --- | --- | --- |
| Navigation | Anhang-Vorschau | PDF, Bilder, Text/Log, E-Mails, DOCX und Tabellen direkt im Ticket anzeigen |
| Navigation | Popups als Tabs | Znuny-Aktionen übersichtlicher in Tabs öffnen |
| Navigation | Vorlagen-Klick sparen | Hat eine Aktion nur eine Vorlage (z. B. "leere Antwort"), genügt ein Klick auf "Antworten" oder "Weiterleiten" |
| Navigation | Schnellantwort | Antworten, Weiterleiten, Besitzer ändern, Priorisierung, Notiz, Schließen, Verknüpfen und Zusammenfassen direkt als kleines Fenster über dem Ticket statt in einem neuen Tab |
| Navigation | Suchergebnisse im neuen Tab | Suchergebnis-Seiten optional in neuem Tab öffnen |
| Suchen | Ticketnummer-Suche | Globale Suche um ein direktes Ticketnummer-Feld erweitern |
| Suchen | Ticketinhalt-Suche | Innerhalb eines geöffneten Tickets suchen |
| Suchen | Case-Nummer kopieren | Die Case-/Ticketnummer oben links im geöffneten Ticket per Klick kopieren |
| Ticketlisten | Ticket-Kategorien | Tickets lokal gruppieren, markieren und notieren – in den Agenten-Ansichten und im Kundenportal (`customer.pl`) |
| Ticketlisten | Infinite Scroll | Weitere Ticketlistenseiten beim Scrollen automatisch laden (die Seitenzahlen bleiben als Fallback sichtbar) |
| ServiceDesk | EB Helper | Empfangsbestätigungen aus Hardware-Tickets vorbereiten |
| ServiceDesk | Prioritäts-Vorlagen | Prioritäts-, Besitzer- und Neues-Telefon-Ticket-Seiten mit anpassbaren Schnellbuttons vorbefüllen (inkl. Priorität und Auswirkung) |
| Antwort | Warten-Schnellauswahl | Schnellknöpfe für das Wartedatum bei "Warten"-Status (Tage im Popup einstellbar) |
| Tastenkürzel | Strg+Enter zum Senden | Aktuelles Formular übermitteln, Tab schließt danach automatisch |
| Benachrichtigung | Ton bei neuem Ticket | Sound abspielen, sobald ein neues Ticket bei einem selbst gesperrt wird |
| Saison | Weihnachtsmodus | Schnee, Girlande, Adventskranz, Tannenbaum, Glitzer – nur vom 1. November bis 25. Dezember; alle 30 Minuten fliegt der Weihnachtsmann vorbei |
| Saison | Minispiele | Pinball (Baum), Pac-Man (Adventskranz), Logo Pong (Profilbild) – einzeln abschaltbar |
| Darstellung | Dunkelmodus | Schaltet die Znuny-Oberfläche dunkel: Aus, „wie das System" oder immer an. Eigene Palette statt Farbumkehrung, Statusfarben bleiben erhalten, Drucken bleibt hell |
| Einstellungen | Alle Funktionen | Ein Knopf schaltet alles aus und holt den vorherigen Stand zurück |
| Hilfe | Diagnose | Version, erkannte Seite, Einstellungen und letzte Meldungen für eine Fehlermeldung sammeln und kopieren |

## Anhang-Vorschau

Die Anhang-Vorschau ergänzt erkannte Anhänge im Ticket um einen Button **Vorschau**. Damit lassen sich viele gängige Dateitypen direkt als Overlay im Browser ansehen, ohne sie herunterzuladen oder die Ticketansicht zu verlassen.

Unterstützt werden:

- **PDF-Dateien** – Anzeige im eingebetteten PDF-Viewer des Browsers.
- **Bilder** (PNG, JPG/JPEG, GIF, WebP, BMP, SVG, AVIF).
- **Textdateien** (TXT, LOG) – als reiner Text, bei sehr großen Dateien wird nur der Anfang angezeigt.
- **E-Mails** (EML) – Absender, Empfänger, Betreff und Datum werden aufbereitet dargestellt, darunter der E-Mail-Text.
- **Word-Dokumente** (DOCX) – Inhalt wird in lesbares HTML umgewandelt; Hinweise der Konvertierung (z. B. nicht unterstützte Formatierungen) werden bei Bedarf eingeblendet.
- **Tabellen** (XLSX, XLSM, XLSB, XLS, ODS) – Anzeige als statische Tabelle (begrenzt auf die ersten 1000 Zeilen und 80 Spalten je Tabellenblatt).

> Alte DOC-Dateien (Word 97–2003) werden nicht direkt unterstützt; hier bleibt nur der normale Download-Link. Für alle anderen, nicht erkannten Dateitypen gilt dasselbe.

Alle Vorschauen laufen vollständig lokal im Browser (u. a. über die eingebundenen Bibliotheken Mammoth.js für DOCX und SheetJS für Tabellen) – die Anhänge werden dabei an keinen externen Server außer Znuny selbst übertragen.

Die Vorschau-Fenster für DOCX und Tabellen laufen in einem abgesicherten ("sandboxed") Rahmen ohne Skriptausführung. Die PDF-Vorschau nutzt bewusst keine solche Rahmen-Sandbox, da der eingebaute PDF-Betrachter von Chrome und Edge sich innerhalb eines sandboxed Rahmens grundsätzlich nicht aktiviert – die PDF-Darstellung übernimmt stattdessen direkt der eingebaute PDF-Betrachter des Browsers, der bereits eigenständig und getrennt vom übrigen Seiteninhalt läuft. Der übliche Vorschauweg erzwingt dabei zusätzlich den PDF-Dateityp, unabhängig davon, was der Server angibt. Nur im selteneren Fall, dass ein Anhang nicht sicher als PDF bestätigt werden kann, zeigt das Addon statt einer automatischen Vorschau lediglich einen Download-Link an.

Zusätzlich werden Bilder, die bereits direkt im Ticketartikel angezeigt werden (z. B. eingebettete Bilder aus HTML-Mails), anklickbar: beim Überfahren mit der Maus erscheint ein Rahmen, ein Klick öffnet das Bild vergrößert. Sehr kleine Bilder (unter 24×24 Pixel, meist Spacer oder Tracking-Pixel) bleiben davon ausgenommen.

## Popups als Tabs

Einige Znuny-Aktionen öffnen standardmäßig kleine Popup-Fenster. Die Funktion **Popups als Tabs** sorgt dafür, dass solche Aktionen stattdessen in normalen Browser-Tabs geöffnet werden.

Vorteile:

- bessere Übersicht
- einfacheres Wechseln zwischen Ticket und Aktion
- weniger Probleme mit blockierten oder verdeckten Popup-Fenstern

## Antworten und Weiterleiten ohne Vorlagenklick

Znuny stellt "Antworten" und "Weiterleiten" je Artikel als Auswahlfeld dar: In der Artikelübersicht erscheint ein leeres Suchfeld, in dem erst eine Vorlage gewählt werden muss. Gibt es nur eine einzige Vorlage (z. B. "leere Antwort" beim Antworten oder "Weiterleitung" beim Weiterleiten), sind das zwei Klicks ohne jede Auswahlmöglichkeit.

Ist die Funktion **Antworten/Weiterleiten ohne Vorlagenklick** aktiv (Standard), wird eine solche einzelne Vorlage automatisch vorausgewählt und das leere Suchfeld ausgeblendet. Ein Klick auf **Antworten** oder **Weiterleiten** startet die Aktion dann direkt – weiterhin mit den gewohnten Einstellungen: **Popups als Tabs**, **Schnellantwort** oder ein echtes Znuny-Popup.

Sobald mehr als eine Vorlage vorhanden ist, ändert das Addon nichts; die Auswahl bleibt wie gewohnt. Abschalten lässt sich die Funktion im Popup unter **Im geöffneten Ticket**.

Weil die sichtbare Beschriftung dieser beiden Aktionen technisch keine Verlinkung ist, fehlt ihr der orange Balken, den Znuny beim Überfahren der übrigen Artikel-Aktionen zeigt. Das Addon ergänzt ihn für **Antworten** und **Weiterleiten** im selben Orange – als Pseudoelement, das nichts im Layout verschiebt, und auch bei Tastaturfokus.

## Schnellantwort

Standardmäßig öffnen "Antworten" und "Allen antworten" (Artikel), "Besitzer" (Personen), "Notiz" (Kommunikation) sowie "Priorisierung", "Weiterleiten", "Schließen", "Verknüpfen" und "Zusammenfassen" die echte Znuny-Seite der jeweiligen Aktion (inklusive Editor, Signatur und aller Pflichtfelder) – je nach Einstellung **Popups als Tabs** entweder als Popup-Fenster oder als neuer Tab.

Ist **Schnellantwort** aktiviert, öffnet sich diese Seite stattdessen als kleines Fenster direkt über dem aktuellen Ticket, ganz ohne Tab- oder Fensterwechsel. Es handelt sich weiterhin um die echte Znuny-Seite, nur eingebettet statt in einem eigenen Tab oder Popup – alle Felder, der Editor und die Validierung funktionieren wie gewohnt, einschließlich Prioritäts-Vorlagen und Warten-Schnellauswahl, sofern die jeweilige Seite entsprechende Felder anzeigt. Das Fenster zeigt dabei je nach Aktion die passende Überschrift (z. B. "Schnellantwort", "Weiterleiten", "Besitzer ändern", "Priorisierung", "Notiz hinzufügen", "Ticket schließen").

Das Fenster lässt sich am Kopfbereich mit der Maus verschieben und an allen Rändern und Ecken in der Größe ändern; ein Doppelklick auf den Kopfbereich schaltet zwischen der gemerkten Größe und dem Vollbild um. Größe und Position werden gespeichert und beim nächsten Öffnen wiederhergestellt. **Ansicht zurücksetzen** stellt die Standardansicht wieder her, **Esc** schließt das Fenster (außer während man gerade in einem Textfeld tippt).

Über **–** lässt sich das Fenster minimieren, ohne den Formularinhalt zu verlieren. **Schließen** beendet es, aber der geschriebene Text geht nicht verloren: Er wird als Entwurf gespeichert und beim nächsten Öffnen derselben Aktion für dasselbe Ticket wieder eingesetzt – mit Hinweis und dem Knopf **Entwurf verwerfen**. Nach dem Übermitteln und bei **Abbrechen und Schließen** wird der Entwurf gelöscht. Der Entwurf wird als Editor-Inhalt gespeichert: Absätze, Fettungen, Listen und die Signatur bleiben erhalten. Entwürfe aus älteren Versionen (reiner Text) werden weiterhin eingesetzt. Entwürfe liegen im Erweiterungsspeicher (höchstens zehn, die ältesten fallen heraus).

Nach dem Absenden schließt sich das Fenster automatisch und das Ticket wird aktualisiert, damit die Änderung sofort sichtbar ist. Über den Knopf **Schließen** oben rechts im Fenster lässt sich das jederzeit verwerfen, ohne etwas zu übermitteln.

> **Wichtig:** Die Funktion ist seit 1.8.6 standardmäßig aktiv, weil sie das gewohnte Verhalten spürbar vereinfacht – abzuschalten im Popup unter **Antworten und Warten**. Sie betrifft "Antworten", "Allen antworten", "Weiterleiten", "Besitzer", "Priorisierung", "Notiz", "Schließen", "Verknüpfen" und "Zusammenfassen"; Umleiten und andere Aktionen öffnen weiterhin wie bisher. Die zugrunde liegenden Znuny-Aktionsnamen für Schließen/Verknüpfen/Zusammenfassen sind unsere beste Einschätzung der Standard-Bezeichnungen – trifft eine davon an dieser Installation nicht zu, öffnet der jeweilige Link einfach weiterhin wie gewohnt.

## Suchergebnisse im neuen Tab

Wenn diese Option aktiv ist, werden Suchergebnisse in einem neuen Tab geöffnet. Dadurch bleibt die aktuelle Znuny-Seite erhalten.

Wenn die Option deaktiviert ist, sollte die Suche wieder im aktuellen Tab laufen.

## Ticketnummer-Suche

Die globale Znuny-Suche wird um ein gut sichtbares Feld **Ticketnummer** ergänzt. Damit kann direkt nach Ticketnummern gesucht werden, ohne dass der passende Znuny-Zusatzfilter manuell gesetzt werden muss.

Bei einer Suche **ohne Ticketnummer** setzt das Addon automatisch einen Zeitraumfilter. Sobald eine Ticketnummer eingetragen ist, wird **kein** Zeitraum gesetzt: Eine Nummer ist eindeutig, und ein Zeitfenster würde ältere Tickets nur verstecken – genau die Nummern, die sich sonst „einfach nicht finden" lassen.

- Attribut: **Letzte Ticket-Änderungszeit (zwischen)**
- Zeitraum: **letztes Jahr bis heute**

Beispiel: Am `02.07.2026` wird automatisch von `02.07.2025` bis `02.07.2026` gesucht.

Das verhindert sehr große Suchläufe und sorgt trotzdem dafür, dass aktuelle und ältere Tickets innerhalb eines sinnvollen Zeitraums gefunden werden.

Außerdem merkt sich das Addon lokal die letzten Suchbegriffe und Ticketnummern als kleine Suchhistorie. Sie liegt im Speicher der Erweiterung – nicht im Seitenspeicher von Znuny.

Unter jedem Suchfeld stehen die zuletzt verwendeten Suchbegriffe als kleine Vorschläge – ein Klick übernimmt den Begriff. Der frühere große Verlaufsblock unter dem Formular ist entfernt.

- Ein Klick auf einen Eintrag übernimmt Suchbegriff, Ticketnummer **und** den damaligen Zeitraum zurück in die Felder. Gestartet wird die Suche wie gewohnt über **Suche starten**, weil die übrigen Filter (Vorlagen, zusätzliche Attribute) nicht Teil eines Eintrags sind.
- Über **×** lässt sich ein einzelner Eintrag entfernen, über **Verlauf leeren** die ganze Liste.
- Der Zeitraum wird nur mitgespeichert, wenn er wirklich gesetzt wurde (Schnellknopf oder Auswahl in den Datumsfeldern) – die Standardwerte der Dropdowns erscheinen nicht in jedem Eintrag.
- Unter den einzelnen Feldern stehen weiterhin die kleinen Vorschlags-Knöpfe (letzte fünf Begriffe bzw. Nummern), die nur das jeweilige Feld füllen; die Felder bieten diese Werte zusätzlich als Autovervollständigung an.
- Eine Historie aus einer älteren Version (zwei Listen aus reinen Texten) wird beim ersten Laden automatisch übernommen.

Zusätzlich gibt es Schnellknöpfe, um den Zeitraum mit einem Klick umzustellen. Sie stehen in einer Reihe:

- Letzte Woche
- Letzter Monat
- Letztes Quartal

Ein Klick setzt nur den Zeitraum neu; die Suche muss danach wie gewohnt gestartet werden. Ohne Klick bleibt der automatische Standard (letztes Jahr bis heute) bestehen.

## Ticketinhalt-Suche

In geöffneten Tickets ergänzt das Addon oben im Ticket ein Suchfeld. Damit kann innerhalb der Ticketansicht gesucht werden.

Durchsucht werden:

- Artikelübersicht
- Betreffzeilen
- sichtbare Artikeltexte
- bereits geladene Ticketartikel

Die Suche ist nicht auf Groß-/Kleinschreibung festgelegt. Treffer werden markiert, und bei mehreren Treffern kann durch die Treffer navigiert werden.

> Ticketinhalte, die Znuny noch nicht geladen hat, müssen ggf. erst geöffnet oder nachgeladen werden.

## Case-Nummer kopieren

Im geöffneten Ticket wird die Case-/Ticketnummer oben links in der Überschrift anklickbar. Ein Klick kopiert die Nummer in die Zwischenablage und bestätigt dies kurz (grüne Hervorhebung, Tooltip „Kopiert!"). Erkannt wird die erste Ziffernfolge der Überschrift, sodass sowohl die reine Ticketnummer als auch eine „Case …"-Schreibweise erfasst wird. Die Funktion lässt sich im Popup unter **Suche** abschalten.

## Ticket-Kategorien

Die Funktion **Ticket-Kategorien** erweitert bestimmte Ticketlisten um eine lokale Kategorisierung – in den Agenten-Ansichten **Besitzer** und **Gesperrte Tickets** sowie im **Kundenportal** (dort sind Kategorien, Notizen und die Kategorienverwaltung genauso bearbeitbar) (`customer.pl`, z. B. **Meine Tickets** und **Firmentickets**).

Standardkategorien sind sechs Themen-Kategorien plus "Ohne Kategorie":

- Ohne Kategorie
- Dringend / Störung (pastellrot)
- Externe Zuständigkeit (pastelllila)
- Software / Zugang (pastellblau)
- Hardware / Abholung (pastellorange)
- Studis (pastellgrün)
- Warten / Rückmeldung (pastellgelb)

Tickets können dadurch übersichtlicher gruppiert und schneller wiedergefunden werden. Die Zuordnung verändert keine offiziellen Znuny-Daten und bleibt ausschließlich lokal im Browser gespeichert.

### Automatische Erkennung

Ist eine Kategorie noch nicht manuell gesetzt, schlägt das Addon anhand von Stichwörtern in Case, Titel, Absender, Status und Kundennummer automatisch eine Kategorie vor.

**Wichtig – der Vorschlag ist keine Bestätigung:** automatisch erkannte Kategorien sind immer sichtbar als Vorschlag markiert (kursive Schrift, gestrichelter Rahmen, Zusatz "(Vorschlag)" im Badge und "Auto (Vorschlag)" in der Auswahlliste). Erst eine manuelle Auswahl im Kategorie-Feld gilt als bestätigt und bleibt dauerhaft gespeichert, auch wenn sich der Ticketinhalt später ändert.

Passt der Ticketinhalt auf mehrere Kategorien gleichzeitig, gewinnt die Kategorie, die in der Liste weiter oben steht. Die Standardreihenfolge (= Prüfreihenfolge) ist bewusst so gewählt:

1. **Dringend / Störung** – muss zuerst auffallen, auch wenn der Text sonst nach Software oder Hardware aussieht.
2. **Externe Zuständigkeit** – Tickets, die eigentlich an eine andere Stelle gehören, sollen nicht erst als IT-Thema einsortiert werden.
3. **Software / Zugang** – die häufigsten, meist schnell lösbaren Anfragen.
4. **Hardware / Abholung** – planbare Aufgaben (Abholung, Reparatur, Beschaffung).
5. **Studis** – Themen rund um Studierende, die nicht bereits als dringend/extern/Software/Hardware erkannt wurden.
6. **Warten / Rückmeldung** – niedrigste Priorität, da es eher ein Status als ein Thema ist.

Über **Auto (Vorschlag)** im Kategorie-Feld lässt sich eine manuelle Auswahl jederzeit wieder auf automatische Erkennung zurückstellen.

### Bearbeitung der Kategorien

Über **Kategorien bearbeiten** können Nutzerinnen und Nutzer das Kategoriesystem anpassen:

- Kategorien anlegen
- Kategorien umbenennen
- Kurzbezeichnungen ändern
- Farben anpassen
- Reihenfolge ändern (bestimmt zugleich die Priorität bei der automatischen Erkennung)
- Keywords für die automatische Erkennung pflegen
- Standard wiederherstellen
- Kategorien als Datei exportieren, um sie mit Kolleginnen und Kollegen zu teilen
- Kategorien aus einer Datei importieren

Manuelle Anpassungen bleiben lokal gespeichert.

### Grenzen der automatischen Erkennung

- Die Erkennung liest nur die in der Ticketliste sichtbaren Spalten (Case, Titel, Absender, Status, Kundennummer) – keine E-Mail-Header, keine Anhänge, keine Artikeltexte.
- Es handelt sich um reinen Stichwortabgleich, keine Absenderprüfung und keine echte Domänen-/Identitätsprüfung.
- Das Addon vergibt, versendet, schließt oder eskaliert nichts automatisch – jede Aktion bleibt bei der Person, die das Ticket bearbeitet.

### Lokale Notizen

Zu Tickets können lokale Notizen ergänzt werden. Diese Notizen werden im Browser gespeichert und sind nicht Teil des offiziellen Tickets.

> Wichtig: Lokale Notizen sind nicht für andere Personen sichtbar und ersetzen keine interne Notiz im Znuny-Ticket.

## Dunkelmodus

Im Popup unter **Darstellung** gibt es drei Stellungen: **Aus**, **Wie das System** und **Immer dunkel**. „Wie das System" folgt der Betriebssystem-Einstellung und wechselt zur Laufzeit mit, sobald Windows oder macOS umschaltet; „Immer dunkel" ignoriert die Systemeinstellung.

Technisch ist es **keine Farbumkehrung** (kein `filter: invert`) – die dreht Bilder, Logos und Statusfarben mit und sieht immer falsch aus. Stattdessen:

- **Eigene Palette** über CSS-Variablen: Seitenfläche `#14161c`, Karten `#1b1e26`, Kopfleisten `#0f1117`, Text `#e6e9f0`, Links `#8ab4ff`.
- **`color-scheme: dark`** – damit werden native Steuerelemente, Auswahlfelder, Bildlaufleisten und Standardflächen automatisch mitgefärbt, ohne jede einzeln nachzubauen.
- **Selektive Nachfärbung:** Ein Durchlauf sucht große, grau/weiß gebliebene Flächen und färbt sie dunkel. Kleine oder farbige Flächen (Priorität, Status, Warnhinweise) behalten ihre Farbe und bekommen stattdessen **dunklen Text**, damit die Bedeutung erhalten bleibt und nichts hell-auf-hell steht.
- **Fremde Dunkelmodi haben Vorrang:** Ist Dark Reader aktiv, hält sich der Znuny Helper zurück, statt doppelt abzudunkeln.
- **Kein Aufblitzen:** Der zuletzt gewählte Zustand liegt in `localStorage` und wird beim Seitenaufbau sofort gesetzt; die endgültige Entscheidung folgt, sobald die Einstellungen geladen sind.
- **Drucken bleibt hell:** Eine `@media print`-Regel setzt Papiervorlagen auf Schwarz auf Weiß zurück.
- **Eigene Rahmen** (Schnellantwort, Editor) werden mitgefärbt, sofern sie zur selben Herkunft gehören.

Der Zustand steht im Bericht unter **Hilfe und Diagnose** (`Dunkelmodus:` mit Einstellung, Systemmeldung, Dark-Reader-Erkennung und Anzahl nachgefärbter Kästen).

Nachgemessen im Klick-Test `dunkelmodus-an`: Text-zu-Grund-Kontrast **14,9:1**, schwächster Textkontrast **8:1**, **keine** hell gebliebenen Kästen, **kein** Text unter 3:1 – und die Statusfarbe einer Tabellenzelle bleibt unverändert.

### Farbschemata

Acht Schemata zur Auswahl (Popup, Feld **Farbschema**): **Dunkles Blau** (Standard), **Dunkles Grau**, **OLED-Schwarz** (echtes `#000000`, warme braun-orange Schrift), **Braun/Orange**, **Grün**, **Pink**, **Gelb/Gold** und **Rot**. Ein Wechsel wirkt sofort ohne Neuladen.

Zusätzlich:

- **Zwei Durchgänge:** erst werden helle Flächen abgedunkelt, dann wird die Schrift am **tatsächlichen Untergrund** ausgerichtet (Kontrast unter 4,5:1 wird korrigiert). Dadurch gibt es weder hellen Text auf weißer Fläche noch dunklen Text auf dunkler.
- **Vorlagen-Knöpfe und Chips** behalten ihre Farbe: Kleine Bedienelemente werden weniger stark abgedunkelt als große Flächen, damit sie unterscheidbar bleiben.
- **Verschachtelte Fenster** (Editor im Antwortfenster) werden rekursiv mitgefärbt – auch Rahmen im Rahmen.


Alle Schemata sind auf Kontrast geprüft – der Regressionstest rechnet für jedes Schema nach und verlangt:

| Prüfung | Vorgabe | Ergebnis (Blau … Grün) |
| --- | --- | --- |
| Text auf Karte | mind. 7:1 | 13,7 bis 14,4 |
| Text auf Seitenfläche | mind. 7:1 | 14,9 bis 15,8 |
| Links auf Karte | mind. 4,5:1 | 8,0 bis 9,8 |
| gedämpfter Text auf Karte | mind. 4,5:1 | 7,5 bis 8,4 |

### Was mit hellen Flächen passiert

Statt weiße Kästen zu ignorieren, rechnet der Reparaturdurchlauf **jede** hell gebliebene Fläche in eine dunkle Variante **mit demselben Farbton** um: Aus hellgrün wird dunkelgrün, aus hellgelb dunkelgelb. Dadurch bleibt die Farbkodierung (Priorität, Status, Warnhinweise) erkennbar, und es bleibt kein weißer Kasten stehen. Zusätzlich:

- **Helle Rahmen** werden abgedunkelt.
- **Dunkle Schrift** auf dunklem Grund wird hell gesetzt; farbige Schrift (Warnungen) wird aufgehellt, statt sie zu verlieren.
- **Diagramme** (Canvas) werden umgedreht – Fotos und Logos bleiben unberührt.
- Beim Abschalten werden alle geänderten Werte **exakt zurückgesetzt**.

### Kein weißes Aufblitzen

Ein eigenes Vorlauf-Skript (`src/dark-early.js`) läuft **vor** allem anderen, liest den zuletzt gewählten Zustand aus `localStorage` und setzt Hintergrund und `color-scheme` sofort – die Seite erscheint dadurch von Anfang an dunkel, statt kurz weiß zu blitzen.

### Fenster, Verläufe, Farbkodierung

- **Eingebettete Fenster** (Priorisierung, Schnellantwort, Editor) sind eigene Dokumente. Sie werden mit eigenem Stylesheet und eigener Nachfärbung versorgt – auch wenn sie erst später entstehen (Prüfung alle 1,5 Sekunden).
- **Verläufe** statt Farbflächen (Znuny und die Kategorie-Färbung nutzen `linear-gradient`) werden erkannt und mit abgedunkelt; Fotos und Logos bleiben unberührt.
- **Kategorie-Farben** werden themabewusst abgedunkelt, sodass Chip-Beschriftungen lesbar bleiben und der Farbton erkennbar ist.

## Kundenportal (customer.pl)

Im Kundenportal (`https://otrs.staff.hsrw/otrs/customer.pl`) ist bewusst nur **eine** Funktion aktiv: **Ticket-Kategorien**. Übersichten wie **Meine Tickets** oder **Firmentickets** bekommen damit dieselbe lokale Kategorisierung, farbige Markierung, automatische Erkennung und Notizfunktion wie die Agenten-Listen.

Kategorien und Notizen liegen im Erweiterungsspeicher und gelten pro Ticket – eine im Agenten-Interface gesetzte Kategorie ist also auch im Kundenportal sichtbar (und umgekehrt).

Alle übrigen Funktionen bleiben dem Agenten-Interface vorbehalten: Sie hängen an Agenten-Aktionsnamen (`AgentTicket…`), an Agenten-Ansichten oder an Znunys Popup-Schicht. Im Kundenportal fasst das Addon deshalb weder `window.open` noch Suchformulare oder Popups an.
## Infinite Scroll

Wenn **Infinite Scroll** aktiv ist, lädt das Addon in Ticketlisten automatisch weitere Ergebnisse nach, sobald man nach unten scrollt.

Das spart Klicks auf weitere Seiten und macht längere Listen flüssiger nutzbar. Die Seitenzahlen bleiben dabei sichtbar, sodass man bei Bedarf auch manuell weiterblättern kann.

Die Funktion greift ausschließlich in echten Ticketlisten: in den Übersichten (z. B. „Gesperrte Tickets"), in der Queue-Ansicht und in Suchergebnissen. In einem geöffneten Ticket bleibt sie bewusst inaktiv, damit Tabellen wie die Artikelübersicht oder „Verknüpft" unverändert bleiben.

Hinweis: Da automatisch weitere Znuny-Seiten abgerufen werden, kann die Funktion bei sehr großen Listen etwas mehr Browser- und Netzwerklast erzeugen.

## Prioritäts-Vorlagen

Die Funktion **Prioritäts-Vorlagen** ist standardmäßig aktiv und ergänzt Prioritäts- und Besitzer-Aktionsseiten sowie das Formular **Neues Telefon-Ticket** um anpassbare Schnellbuttons. Ein Klick füllt Felder wie Typ, Queue, Service, Besitzer, Priorität, Auswirkung, Kategorie, Betreff oder Text automatisch mit einer hinterlegten Vorlage.

Über den Knopf **Als Vorlage speichern** lässt sich der aktuell ausgefüllte Zustand der Seite (Typ, Queue, Service, Besitzer, Priorität, Auswirkung, Kategorie, Betreff, Text) direkt als neue Vorlage übernehmen, ohne die Felder von Hand in die Vorlagenverwaltung abtippen zu müssen.

Über die Vorlagenverwaltung können Nutzerinnen und Nutzer außerdem:

- Vorlagen anlegen, umbenennen und löschen
- Feldwerte je Vorlage anpassen
- Vorlagen einer **Gruppe** zuordnen; die Schnellbuttons werden dann nach diesen Gruppen sortiert angeordnet (Gruppen alphabetisch, Vorlagen ohne Gruppe zuletzt)
- die Reihenfolge der Schnellbuttons mit **Hoch/Runter** ändern
- Vorlagen als Datei exportieren, um sie mit Kolleginnen und Kollegen zu teilen
- Vorlagen aus einer Datei importieren

Zusätzlich zeigt das Addon auf Prioritätsseiten einen Warnhinweis an, wenn ein Ticket einer erkennbar externen Kundenadresse zugeordnet ist oder im Titel als extern markiert wurde. Das soll daran erinnern, die Ticketdaten vor dem Übermitteln zu prüfen.

## Warten-Schnellauswahl

Wo immer beim Setzen eines "Warten"-Status ein Datum verlangt wird, ergänzt das Addon Schnellknöpfe für das Wartedatum:

- +3 Tage
- +7 Tage (wird beim Erscheinen des Datumsfelds automatisch vorbelegt, solange die Standard-Wartezeit 7 Tage beträgt)
- +14 Tage

Die Tage lassen sich im Popup unter **Antworten und Warten → Tage der Schnellknöpfe** frei einstellen (kommagetrennt, z. B. `1, 3, 7, 14`). Welche Wartezeit automatisch vorbelegt wird, steht direkt darunter unter **Standard-Wartezeit (Tage)** – voreingestellt sind 7 Tage; der zugehörige Schnellknopf ist mit „(Standard)" gekennzeichnet.

Ein Klick auf einen anderen Knopf überschreibt die Vorbelegung jederzeit. Eine geänderte Standard-Wartezeit wirkt sofort – auch auf einer bereits geöffneten Warten-Seite, ohne Neuladen.

## Tastenkürzel

**Strg+Enter** übermittelt das aktuell offene Formular (Antwort, Notiz, Schließen, Priorität, ...), egal ob der Cursor gerade im normalen Formular oder im Text-Editor steht – auch im Fenster der Schnellantwort. Danach greift wie gewohnt die Funktion **Popups als Tabs**: Ist die Aktion in einem eigenen Tab geöffnet, schließt sich dieser automatisch und die Ursprungsseite wird aktualisiert.

> **Wichtig:** Das automatische Schließen betrifft ausschließlich Tabs, die das Addon für eine Aktion geöffnet hat (also per **Popups als Tabs**). Das Ticket selbst, von Hand geöffnete Tabs und die **Schnellantwort** – bei der die Aktion eingebettet im Ticket läuft – bleiben immer offen.

Das Kürzel funktioniert nur, wenn auf der aktuellen Seite ein passender "Übermitteln"-Knopf sichtbar ist; sonst passiert nichts.

## Minispiele

Sind die Minispiele erlaubt (Popup, Standard **an**), gibt es drei kleine Spiele. Der Schalter ist der einzige Ort, an dem sie hängen: aus heißt, an keiner der drei Stellen passiert etwas.

| Spiel | Start | Anmerkung |
| --- | --- | --- |
| HSRW-Pinball | auf den Weihnachtsbaum unten rechts klicken | Vier Levelkarten (Y-Kreuz, Stern, Zickzack, Tannenbaum), pro Durchlauf gemischt; Flipper per Tastatur **oder** per Klick/Touch (linke bzw. rechte Feldhälfte), Kugel mit **Leertaste** |
| Pac-Man | auf den Adventskranz oben rechts klicken | Labyrinth mit Punkten, vier Kraftpunkten und vier Geistern; Steuerung mit Pfeiltasten oder WASD. Drei Schwierigkeitsstufen (Leicht, Normal, Schwer) – **oben rechts im Spiel** oder im Popup unter **Minispiele**; sie bestimmen, wie schnell die Geister gegenüber Pac-Man ziehen |
| Logo Pong | auf das eigene Profilbild oben links klicken | Braucht das Profilbild (die Initialen oben links) |

Der Kranz hängt nur in der Saison (1. November bis 25. Dezember) – außerhalb der Saison ist Pac-Man nicht erreichbar.

Alle Spiele laufen nur im Vordergrund, lesen nichts aus dem Ticketsystem und schreiben nichts. **Esc** beendet sie.


## Ton bei neuem Ticket

Der voreingestellte Ton heißt **Neues Ticket**: die ersten **2,0 Sekunden** einer kurzen Aufnahme, mit weichem Ausblenden am Ende. Im Popup lässt er sich gegen neun weitere Töne oder eine eigene Datei tauschen.

Ist diese Funktion aktiv, spielt das Addon einen kurzen Sound ab, sobald ein neues Ticket bei einem selbst gesperrt wird, und aktualisiert dabei automatisch die gerade sichtbare Ticketliste – das neue Ticket erscheint sofort, ohne dass Znunys eigenes Aktualisierungsintervall der Übersichten abgewartet werden muss. Dazu gleicht das Addon im Hintergrund regelmäßig (etwa einmal pro Minute) die eigene Ansicht "Gesperrte Tickets" ab und merkt sich lokal, welche Ticketnummern schon bekannt sind.

> Die automatische Aktualisierung betrifft nur Ticketlisten-/Übersichtsseiten. Ist gerade ein Ticket, eine Antwort oder ein anderes Formular geöffnet, wird ausschließlich der Sound abgespielt – die Seite bleibt unangetastet.

Im Addon-Popup lässt sich unter **Benachrichtigung**:

- der gewünschte Sound aus einer Liste auswählen und per Knopf vorab anhören,
- ein eigener Sound per Datei-Upload hinzufügen,
- ein selbst hinzugefügter Sound wieder entfernen.

Elf Sounds sind bereits eingebaut. **Voreingestellt ist „Neues Ticket“** – die ersten zwei Sekunden einer kurzen Aufnahme. Dazu kommen drei dezente Standardtöne (Sanfter Ping, Zwei-Ton-Chime, Weicher Klick), zwei dezente Benachrichtigungstöne (Dezenter Ping, Neue Nachricht) sowie ICQ, iPhone, Minecraft Huhn 1, Minecraft Huhn 2 und WhatsApp.

> Direkt nach der Installation bzw. dem ersten Aktivieren merkt sich das Addon nur den aktuellen Stand der gesperrten Tickets. Für bereits vorher gesperrte Tickets wird noch kein Ton abgespielt, erst für neu hinzukommende.

## Weihnachtsmodus

Der Weihnachtsmodus ist ein saisonales Schmankerl: Schnee (sechszackige Flocken in drei Tiefen, mit Wind und Maus-Abwehr), eine Girlande mit Lichtern und Kugeln, ein Adventskranz mit vier Kerzen, ein Tannenbaum mit Schneehauben und Geschenken sowie ein vorbeifliegender Schlitten. Der Baum bleibt immer im Bild und schrumpft bei wenig Platz nur leicht. Baum, Girlande und Kranz liegen in einer eigenen Ebene **unter** Znunys Dialogen – Meldungsfenster werden also nicht überdeckt; Schnee und Schlitten bleiben darüber. Die **gesamte** Deko hängt an der Saison: vom 1. November bis zum 25. Dezember ist sie da, ab dem 26. Dezember wird alles abgeräumt – Schnee, Girlande, Kranz, Baum und Schlitten. Der Schalter im Popup bleibt, greift aber nur innerhalb der Saison. Der Adventskranz ist um 25 Grad gedreht (die Kerzen stehen gerade) und zeigt vom 1. November bis zum 25. Dezember; danach ist er weg. Seine Kerzen richten sich nach dem Datum: vor dem ersten Advent keine, dann jede Woche eine mehr. Von ihm nehmen nur die Zweige Klicks an – damit lässt sich die Oberfläche darunter weiter bedienen.

Ist ein Addon für den Dunkelmodus aktiv (etwa **Dark Reader**), schaltet die Deko auf eine kräftigere Palette um: Tannengrün, Kerzen und Kugeln bleiben dadurch erkennbar, statt zu einem stumpfen Graugrün zu verwaschen. Das Umschalten passiert auch, wenn der Dunkelmodus erst später eingeschaltet wird. Sind im Betriebssystem die Animationseffekte abgeschaltet („Bewegung reduzieren“, häufig in Remotedesktop-Sitzungen und auf verwalteten Rechnern), läuft der Schnee ruhiger statt gar nicht: weniger Flocken und langsamer. Den Zustand der Deko nennt der Bericht unter **Hilfe und Diagnose** im Popup.

**Ein Klick auf den Tannenbaum** öffnet das **HSRW-Pinball**-Minigame mit **vier Levelkarten**: Y-Kreuz, Stern, Zickzack und Tannenbaum. Jede Karte hat nur wenige, große Hindernisse und wird bei jedem Start leicht verschoben und gedreht – kein Durchlauf gleicht dem anderen. Die Pins sind Kapseln im Stil der beiden Y-Striche aus dem HSRW-Logo (Violett-Navy `#2a2250` und Blau `#3c7fd1`), gezeichnet und abgefragt mit derselben Form. Die Kugel rechnet mit fester Schrittweite (240 Hz), damit sie unabhängig von der Bildrate läuft und nicht durch Hindernisse springt.

- **Leertaste** bringt die Kugel oben ins Spiel; sie läuft dann durch die Pins nach unten.
- **Pfeiltasten** oder **A/D** bewegen die Flipper, **Esc** beendet das Spiel.
- Treffer zeigen Punkte-Popups und einen Ring; die Kugel zieht eine leichte Spur.
- Eine Elfe begrüßt dich vorher: „Oh, du hast eine kleine Auszeit verdient."

Der Schalter **Weihnachtsmodus** im Popup schaltet alles an und aus.

## EB Helper

Der **EB Helper** unterstützt beim Erstellen von Empfangsbestätigungen aus passenden Hardware-Tickets.

In geeigneten Tickets erscheint ein Button **Empfangsbestätigung erstellen**. Das Addon versucht, relevante Hardwareinformationen aus dem Ticket zu erkennen und an die lokale EB-Seite zu übergeben:

`https://digi-eb.staff.hsrw/new`

Erkannt werden z. B.:

- Gerätebezeichnungen
- Inventarnummern
- Seriennummern
- einfache Hardwarelisten

Falls der Text nicht automatisch erkannt wird, kann ein Hardwaretext manuell eingefügt werden.

Die endgültige Prüfung und Korrektur der Gerätezeilen erfolgt auf der EB-Seite.

## Diagnose

Unter **Hilfe und Diagnose** im Popup sitzt der Knopf **Diagnose kopieren**. Er sammelt in einem Bericht:

- Version der Erweiterung
- erkannte Seitenart (Ticketliste, Ticketansicht, Suche, Kundenportal) mit Adresse und Titel
- die erkannte Ticketliste: Anzahl der Zeilen, die Spaltennamen und die Spalte, in der die Ticketnummer steht
- alle Einstellungen mit ihrem aktuellen Wert
- die Belegung des lokalen Speichers je Schlüssel
- die letzten 20 Warnungen und Fehler der geöffneten Seite

Der Bericht wird im Popup angezeigt und gleichzeitig in die Zwischenablage kopiert; er lässt sich damit direkt in eine Fehlermeldung einfügen. Er entsteht **ausschließlich lokal**: kein Netzwerkzugriff, keine Änderung an Einstellungen. Enthalten sind keine Zugangsdaten, aber die Adresse der geöffneten Seite und – falls in einer Fehlermeldung sichtbar – Ticketnummern aus der Liste.

## Fehlermeldungen und Verbesserungsvorschläge

Das Addon hat bewusst **keinen öffentlichen Meldeweg** im Popup: Da es über die Store-Direktlinks von überall installiert werden kann, würde ein offen sichtbarer Bug-Link (z. B. eine interne Mailadresse) auch Meldungen von außerhalb der Hochschule anziehen. Rückmeldungen laufen daher über die üblichen internen Wege.

Für eine hilfreiche Fehlermeldung bitte notieren:

- verwendeter Browser
- betroffene Znuny-Seite
- Ticketnummer, falls sinnvoll
- was erwartet wurde
- was tatsächlich passiert ist
- am einfachsten zusätzlich den Bericht aus **Hilfe und Diagnose → Diagnose kopieren**

## Datenschutz und Speicherung

Das Addon speichert bestimmte Informationen lokal im Browser:

- aktivierte/deaktivierte Funktionen
- lokale Ticketkategorien
- lokale Ticketnotizen
- Suchhistorie
- Antwort-Entwürfe aus der Schnellantwort (als Editor-Inhalt, inklusive Formatierung)
- Liste der zuletzt bekannten gesperrten Ticketnummern (für "Ton bei neuem Ticket")
- ausgewählter bzw. selbst hochgeladener Benachrichtigungston

Diese Informationen werden nicht automatisch in Znuny geschrieben und nicht automatisch an andere Personen übertragen.

Ausnahme: Beim EB Helper werden erkannte Hardwaredaten an die lokale EB-Seite übergeben, wenn die Empfangsbestätigung erstellt wird.

## Grenzen und bekannte Hinweise

- Das Addon verändert die Znuny-Oberfläche im Browser, nicht das Znuny-System selbst.
- Lokale Kategorien und Notizen sind nur im jeweiligen Browserprofil verfügbar.
- Nach Addon-Updates sollte die Erweiterung neu geladen und die Znuny-Seite aktualisiert werden.
- Wenn Znuny seine HTML-Struktur ändert, können einzelne Funktionen Anpassungen benötigen.
- Manuell geladene Firefox-Erweiterungen sind nur temporär aktiv (siehe Installation); für Dauerbetrieb wird die Store-Version benötigt.
- "Ton bei neuem Ticket" funktioniert nur, solange ein Znuny-Tab in einem Browser mit installierter Erweiterung geöffnet ist; bei komplett geschlossenem Browser gibt es keine Benachrichtigung.

## Deaktivieren einzelner Funktionen

### Alle Funktionen auf einmal

Oben im Popup sitzt der Schalter **Alle Funktionen**:

- **Alle aus** schaltet jede Ein/Aus-Funktion ab und **merkt sich den Stand**.
- Der Knopf heißt danach **Stand zurückholen** und stellt genau den vorherigen Zustand wieder her – Funktionen, die vorher aus waren, bleiben aus.
- Der gemerkte Stand liegt im lokalen Speicher und übersteht das Schließen des Popups.

Zahlenwerte (etwa die Tage der Warten-Schnellauswahl oder die Auswahl des Tons) bleiben dabei unangetastet.

Alle Hauptfunktionen können im Addon-Popup einzeln ein- oder ausgeschaltet werden.

Empfehlung bei Problemen:

1. Betroffene Funktion im Popup deaktivieren.
2. Znuny-Seite neu laden.
3. Prüfen, ob das Problem weiterhin besteht.
4. Problem intern melden.

## Entwicklung

### Projektstruktur

```
znuny-helper-extension/          Chrome-/Edge-Version
znuny-helper-extension-firefox/  Firefox-Version (inhaltlich identisch)
  manifest.json                  Manifest (Version, Berechtigungen, Content-Scripts)
  src/content.js                 Hauptlogik (isoliert)
  src/page-bridge.js             Brücke in den MAIN-World-Kontext
  src/background.js              Hintergrundprozess (Tab-Handling)
  popup/                         Einstellungs-Popup
  welcome/                       Willkommens-/Changelog-Seite
  vendor/                        Mammoth.js (DOCX), SheetJS (Tabellen)
  sounds/                        Ausgelieferte Benachrichtigungstöne
  README.md                      Kurzinfo je Paket
CHANGELOG.md                     Versionshistorie
NETWIKI-Znuny-Helper.md          Ausführliche Dokumentation
NETWIKI-Znuny-Helper-dokuwiki.txt  Dieselbe Doku im DokuWiki-Format
NETWIKI-Znuny-Helper-dokuwiki-absatzform.txt  Dieselbe Doku in Absatzform (jede Zeile ein eigener Absatz)
audio/                           Rohe Sound-Quelldateien
tools/                           Hilfsskripte für Abgleich, Test und Release
  sync-firefox.py                Firefox-Ordner abgleichen und prüfen
  build-release-zips.py          Store-Archive bauen
  verify-release-zips.py         Archive gegen die Quelldateien prüfen
  make-netwiki-absatzform.py     Absatzfassung der NetWiki-Doku erzeugen
  browser/                       Browser-Harness (Chrome/Edge ueber CDP)
    cdp.js                       DevTools-Protokoll ohne Zusatzpakete
    launch.js                    Chrome starten, Erweiterung laden
    fixtures.js                  Znuny-Adressen aus tools/fixtures/ bedienen
    guard.js                     Waechter: nur Lesen, Formulare und Tabs sperren
    smoke.js                     Rauchtest je Seite samt Screenshot
    clicks.js                    Klick-Tests (Maus, Tastatur, Auswahlfelder)
    screencast.js                Aufzeichnung als Bilderfolge + Abspielseite
    capture.js                   echte Seiten aufnehmen (--login, --uebernehmen)
    testserver.js                lokaler Server fuer den Aufnahme-Weg
    browser.ps1                  Aufrufer, der Node selbst findet
  fixtures/                      Testseiten und Klick-Szenarien
  tests/                         Regressionstests (Node, ohne Zusatzpakete)
package.json                     npm-Scripts (test, build, verify, sync-firefox)
.github/workflows/ci.yml         Automatische Prüfung bei push und pull_request
```

Die beiden Erweiterungsordner sind bis auf `manifest.json` und `README-FIREFOX.md` byte-identisch. Änderungen werden im Chrome-/Edge-Ordner vorgenommen und anschließend mit `tools/sync-firefox.py` in den Firefox-Ordner übernommen.

### Firefox-Version synchron halten

Der Abgleich kopiert alle Dateien aus `znuny-helper-extension/` nach `znuny-helper-extension-firefox/`. `manifest.json` und `README-FIREFOX.md` bleiben dabei unangetastet, weil es sie nur in der Firefox-Variante gibt. Anschließend gibt das Skript einen Parity-Bericht aus (inhaltlich abweichende Dateien sowie Dateien, die nur in einem der beiden Bäume liegen):

```bash
python tools/sync-firefox.py            # abgleichen, danach Bericht
python tools/sync-firefox.py --check    # nur prüfen, nichts schreiben (Exit-Code 1 bei Abweichung)
python tools/sync-firefox.py --quiet    # knappe Ausgabe
```

Unter Windows genügt derselbe Aufruf mit `python` (alternativ `py -3`); unter Linux lautet das Kommando `python3`.

### Release-Zips bauen

`tools/build-release-zips.py` baut die drei Archive `znuny-helper-extension.zip`, `znuny-helper-extension-firefox.zip` und `znuny-helper-extension-firefox.xpi` nach dem dokumentierten Verfahren: `manifest.json` liegt direkt im Archiv-Root, als Pfadtrenner wird `/` verwendet und die Einträge werden sortiert. Ausgegeben werden Dateiname, Anzahl der Einträge und Größe. Das Skript findet das Repo-Root selbst und lässt sich daher aus jedem Arbeitsverzeichnis starten:

```bash
python tools/build-release-zips.py      # bauen
```

`tools/verify-release-zips.py` vergleicht jedes Archiv Eintrag für Eintrag per SHA256 mit den Quelldateien, meldet fehlende oder zusätzliche Dateien, prüft `manifest.json` im Archiv-Root sowie die Pfadtrenner und gibt die Version aus:

```bash
python tools/verify-release-zips.py     # prüfen (Exit-Code 1 bei Abweichung)
```

### Tests

Der Syntaxcheck aller eigenen JS-Dateien in beiden Varianten (`src`, `popup`, `welcome`; `vendor/` wird ausgelassen) und der Infinite-Scroll-Regressionstest laufen mit:

```bash
npm test
```

Zusätzlich prüft derselbe Lauf die Struktur der Oberfläche (Diagnose-Knopf und seine Gegenstelle im Content-Script) und dass die Version an **allen** Stellen gleich ist: beide `manifest.json`, `package.json` und der neueste Eintrag in `welcome/welcome.js`. Eine vergessene Versionsstelle fällt damit sofort auf, statt erst im Store.

Die npm-Scripts `build`, `verify` und `sync-firefox` rufen die Python-Skripte auf und funktionieren unter Windows (`python`/`py`) wie unter Linux (`python3`); es werden keine zusätzlichen Pakete benötigt.

### Browser-Werkzeuge (echtes Znuny und Fixtures)

Für alles, was sich am DOM entscheidet (Tabellenerkennung, Widgets, Artikel-Aktionen, Popups), reicht ein Mock nicht aus. Unter `tools/browser/` liegt deshalb ein kleines Harness, das **ohne Zusatzpakete** auskommt: Es spricht Chromes DevTools-Protokoll direkt über den in Node enthaltenen WebSocket-Client. Chrome/Edge wird also nur als Programm vorausgesetzt, nichts wird nachinstalliert.

Vier Betriebsarten:

```bash
node tools/browser/smoke.js                 # Fixtures: Erweiterung laden, Seiten prüfen, Screenshots
node tools/browser/clicks.js                # Klick-Tests: echte Bedienung, nur lesend
node tools/browser/smoke.js --sichtbar      # dasselbe im Fenster, langsam, mit Erzählung im Terminal
node tools/browser/capture.js --login       # einmalig: im Profil anmelden (Sitzung bleibt gespeichert)
node tools/browser/capture.js               # echte Seiten aufnehmen (ohne Erweiterung)
node tools/browser/testserver.js 8099       # lokaler Server, um den Aufnahme-Weg zu prüfen
```

**Zusehen und aufzeichnen.** Liegt Node nicht im PATH (auf dem Arbeitsrechner ist das so), alles über den Aufrufer im Repo-Wurzelverzeichnis – er sucht Node selbst, auch die Laufzeit des Harness:

```powershell
.\browser.cmd smoke      # Rauchtest gegen Fixtures, ohne Fenster
.\browser.cmd clicks     # Klick-Tests, nur lesend
.\browser.cmd show       # dasselbe im Fenster, langsam, mit Erzählung im Terminal
.\browser.cmd record     # sichtbarer Lauf mit Aufzeichnung
.\browser.cmd login      # einmalig im Znuny anmelden
.\browser.cmd capture    # echte Seiten aufnehmen
```

Mit Node im PATH gehen dieselben Aufrufe direkt (`node tools/browser/smoke.js --sichtbar`, `--aufzeichnen=<verzeichnis>`).

`--sichtbar` öffnet ein echtes Chrome-Fenster, geht die Seiten der Reihe nach durch und gönnt jeder Seite eine Pause; im Terminal steht vor jedem Schritt, was gerade passiert (`[1/4] … oeffne https://…`, danach die Befunde). Mit `--aufzeichnen=<verzeichnis>` schickt Chrome währenddessen Einzelbilder des Tabs, daraus entsteht eine Abspielseite `index.html` (Abspielen/Pause, Schritt zurück/vor, Tempo, Pfeiltasten) – kein Videoprogramm nötig. `--bleiben` lässt das Fenster am Ende offen.

**Rauchtest (`smoke.js`).** Lädt die Erweiterung in Chrome, beantwortet alle Anfragen an `https://otrs.staff.hsrw/...` aus `tools/fixtures/` und prüft je Seite: meldet sich der Content-Script („Znuny Helper *Version* aktiv"), wurde eine Exception geworfen, und sind die erwarteten Elemente vorhanden (z. B. Kategorie-Spalte in der Ticketliste, Artikelsuche im Ticket). Dazu entsteht je Seite ein Screenshot unter `tools/browser/output/`. Erwartungen stehen in `tools/fixtures/fixtures.json`: `fest` muss zutreffen, `beobachtet` wird nur berichtet. `folgeseiten` werden beim Nachladen bedient, sodass Infinite Scroll samt Endebedingung mitgetestet wird.

**Aufnahme echter Seiten (`capture.js`).** Fehlt eine Seite als Fixture, wird sie aus dem echten System aufgenommen. Voraussetzung ist ein angemeldetes Profil in `.browser-profile/`; die Anmeldung erfolgt einmalig von Hand über `--login`, die Cookies bleiben im Profil. Passwörter stehen nirgends im Skript, und die Erweiterung sieht während der Aufnahme keine Zugangsdaten. Aufgenommen wird **ohne** Erweiterung, damit das Fixture reines Znuny-Markup enthält und der Rauchtest sich nicht selbst mitbringt. Ergebnis: `tools/fixtures/aufnahme/<name>.html` samt Konsolenprotokoll und Screenshot (per `.gitignore` ausgeschlossen, weil darin Ticketdaten stehen). Mit `--uebernehmen` ersetzt eine Aufnahme den synthetischen Platzhalter.

**Klick-Tests (`clicks.js`).** Der Rauchtest prüft nur, dass etwas da ist – hier wird wirklich bedient: Mausklick an der Elementposition, Tippen, Tasten samt Modifikatoren, Auswahlfelder. Die Szenarien stehen in `tools/fixtures/clicks.js`. Ein **Wächter** (`guard.js`) macht die Zusage „nur lesend" technisch wahr: schreibende Anfragen (`POST`/`PUT`/`PATCH`/`DELETE`) werden mit `Aborted` abgewiesen, jede Formularübermittlung wird abgefangen und mitgezählt, `window.open` zählt nur mit und neue Tabs werden geschlossen. Deshalb dürfen Szenarien gefahrlos bis zum Absenden gehen: Ein Test klickt wirklich auf „Suche starten" und drückt wirklich Strg+Enter – und prüft dann, dass die Seite nicht verlassen wurde. Der Bericht nennt je Szenario, wie viele Formulare und Anfragen abgefangen wurden.

**Gegen echte Seiten (`--live`).** Fixtures sind synthetisch und können von der Wirklichkeit abweichen. Deshalb können Rauchtest und Klick-Tests dieselben Erwartungen auch gegen das echte Znuny prüfen:

```powershell
.\browser.cmd smoke --live    # echte Seiten, nur lesend
.\browser.cmd clicks --live   # echte Seiten, Wächter aktiv (nur Szenarien mit live: true)
```

Die Anmeldung läuft über das Windows-Kerberos-Ticket (Chrome bekommt dafür `--auth-server-allowlist=otrs.staff.hsrw`); es wird kein Passwort gespeichert oder eingegeben. Eine Sitzung ist nicht nötig, ein angemeldetes Profil schadet nicht. Beim Start schickt Znuny eine **PreLogin-Seite mit einem POST-Formular** – dieser eine Anmelde-POST läuft vor der Aktivierung des Wächters, alle Testschritte danach laufen darunter. Live sind nur Szenarien sinnvoll, deren Seite vollständig per GET rendert (`live: true` in `clicks.js`): Znuny lädt Widgets und den „gesehen"-Marker per POST, und genau den muss der Wächter abweisen. Beim Aufnehmen (`capture.js`) läuft dieser Marker durch – sonst wäre die Seite unvollständig; das ist der einzige Schreibvorgang und betrifft nur den eigenen „gesehen"-Stand.

**Sicherheit.** Das Harness arbeitet ausschließlich lesend: navigieren, klicken, tippen, DOM lesen, Screenshots. Schreibende Anfragen sind technisch gesperrt, nicht bloß unerwünscht – es gibt auch keinen Schalter, der das aufhebt. `.browser-profile/` enthält die Sitzung und ist von der Versionierung ausgenommen.

### Version aktualisieren

Bei einem Release anzupassen:

- `znuny-helper-extension/manifest.json` (Feld `version`)
- `znuny-helper-extension-firefox/manifest.json` (Feld `version`)
- `package.json` (Feld `version`, nur Repo-Infrastruktur)
- `CHANGELOG.md` (neuer Abschnitt)
- `znuny-helper-extension/welcome/welcome.js` (Changelog-Array)
- `NETWIKI-Znuny-Helper.md`, `NETWIKI-Znuny-Helper-dokuwiki.txt` und `NETWIKI-Znuny-Helper-dokuwiki-absatzform.txt` (Versionszeile und Funktionen)

Danach den Firefox-Baum abgleichen (`python tools/sync-firefox.py`), die Tests laufen
lassen (`npm test`) und die drei Archive neu bauen und prüfen
(`python tools/build-release-zips.py`, `python tools/verify-release-zips.py`).

Die Absatzfassung der NetWiki-Doku wird aus der DokuWiki-Fassung erzeugt und nach
jeder Textänderung neu gebaut: `python tools/make-netwiki-absatzform.py`.

## Dokumentation

- [CHANGELOG.md](CHANGELOG.md) – Versionshistorie
- [NETWIKI-Znuny-Helper.md](NETWIKI-Znuny-Helper.md) – vollständige Dokumentation
- [NETWIKI-Znuny-Helper-dokuwiki.txt](NETWIKI-Znuny-Helper-dokuwiki.txt) – dieselbe Doku im DokuWiki-Format
- [NETWIKI-Znuny-Helper-dokuwiki-absatzform.txt](NETWIKI-Znuny-Helper-dokuwiki-absatzform.txt) – dieselbe Doku in Absatzform (für Wikis, die beim Einfügen Zeilenumbrüche innerhalb eines Blocks verlieren)

## Zuständigkeit und Pflege

Das Addon ist als Arbeitserleichterung für das Znuny-Ticketsystem gedacht. Fehler, Verbesserungsvorschläge und neue Funktionsideen können intern gemeldet werden.

Vor größeren Änderungen sollte geprüft werden, ob die Änderung für mehrere Nutzerinnen und Nutzer sinnvoll ist und ob sie die normale Znuny-Bedienung nicht beeinträchtigt.

## Belohnung fürs Bis-hierhin-Lesen

Wer die Doku tatsächlich komplett durchgelesen hat, verdient eine kleine Belohnung: Im Znuny halte die Maus für 3 Sekunden über das eigene Profilsymbol oben links (die Kreis-Initialen), ohne zu klicken – dort versteckt sich **Logo Pong**, ein kleines Minispiel mit dem HSRW-Logo als Schläger. Viel Spaß!
