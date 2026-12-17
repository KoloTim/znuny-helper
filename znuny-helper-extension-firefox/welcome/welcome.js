(function () {
  "use strict";

  const api = typeof browser !== "undefined" ? browser : chrome;
  const params = new URLSearchParams(window.location.search);
  const reason = params.get("reason") || "install";
  const previousVersion = params.get("previousVersion") || "";
  const manifest = api.runtime.getManifest();

  const releases = [
    {
      version: "1.17.2",
      items: [
        "Suche: In Firefox verschwand beim Tippen der Cursor in den Suchfeldern – behoben (der Suchaufbau verschob die Felder im DOM).",
        "Infinite Scroll auf „Ansicht nach Status“: nächste Seite wird jetzt direkt über den Pager-Bereich bestimmt (StartHit=36 statt StartHit=1)."
      ]
    },
    {
      version: "1.17.1",
      items: [
        "Die Schnee-Regler gehen jetzt deutlich weiter: Menge 25–400 %, Tempo 25–600 %, Größe 50–400 %.",
        "Auf Anschlag ist es ein echter Schneesturm – gedeckelt bei 420 Flocken, damit nichts ruckelt.",
        "Feinere Stufen: 5 % statt 10 %."
      ]
    },
    {
      version: "1.17.0",
      items: [
        "Drei Regler für den Schnee im Popup unter „Saison“: Menge, Tempo und Größe der Flocken.",
        "Änderungen wirken sofort auf der geöffneten Seite – ohne Neuladen.",
        "Die Weihnachtsdeko endet am 25. Dezember, der Schnee bleibt bis Ende Januar."
      ]
    },
    {
      version: "1.16.0",
      items: [
        "Die Weihnachtsdeko endet jetzt automatisch am 25. Dezember – ab dem 26.12. ist sie weg.",
        "Der Schnee bleibt bis Ende Januar liegen, auch ohne Deko."
      ]
    },
    {
      version: "1.15.0",
      items: [
        "Strg+Enter sendet wieder – auch aus dem Schnellantwortfenster und aus dem Editor.",
        "Rahmen (Editor, Dialoge) werden jetzt rekursiv und laufend erkannt, auch wenn sie erst später aufgehen."
      ]
    },
    {
      version: "1.14.2",
      items: [
        "Infinite Scroll liest die nächste Seite jetzt direkt aus den Pager-Links (StartHit) – damit lädt es auch auf der ersten Suchergebnisseite nach.",
        "Die Schrittweite kommt aus den Links statt aus dem Pager-Text."
      ]
    },
    {
      version: "1.14.1",
      items: [
        "Infinite Scroll probiert jetzt mehrere Seitenparameter durch (SearchPage, Page, StartHit) – so lädt es auch nach einer frischen Suche ab Seite 1 nach.",
        "Geraten wird nur, wenn es einen Hinweis auf weitere Seiten gibt; ruhige Listen bleiben ruhig.",
        "Die Diagnose nennt Aktion, Seitenparameter und die probierten Kandidaten."
      ]
    },
    {
      version: "1.14.0",
      items: [
        "Der eigene Dunkelmodus wurde wieder entfernt – er konnte die Znuny-Oberfläche nicht zuverlässig umfärben.",
        "Für dunkle Oberflächen bitte ein ausgereiftes Addon wie Dark Reader nutzen; die Weihnachtsdeko erkennt es weiterhin.",
        "Alle anderen Funktionen bleiben unverändert, inklusive des Infinite-Scroll-Fixes für Suchergebnisse."
      ]
    },
    {
      version: "1.13.5",
      items: [
        "Personen-Vorlagen behalten ihre eigenen Farben und ihre Schriftfarbe.",
        "Weiße Kästen in Formularfeldern sind weg – der dunkle Feldergrund scheint durch.",
        "Die Diagnose nennt helle Flächen jetzt ab 400 px² und mit ihrer Umgebung."
      ]
    },
    {
      version: "1.13.4",
      items: [
        "Werte in gesperrten Feldern sind lesbar – sie stehen als Platzhalter im Feld und wurden vom Browser blass gezeichnet.",
        "Artikelzeilen bleiben nicht mehr hell: Durchsichtige Hintergründe gelten nicht mehr als „schon dunkel“, und Zeilen, die nur über ein Hintergrundbild hell sind, werden mitgefärbt."
      ]
    },
    {
      version: "1.13.3",
      items: [
        "Die aufgeklappte Auswahlliste ist jetzt dunkel statt weiß.",
        "Gesperrte Felder sind nicht mehr ausgewaschen – Znunys Abblendung (opacity/filter) wird zurückgenommen."
      ]
    },
    {
      version: "1.13.2",
      items: [
        "Infinite Scroll lädt jetzt auch nach einer frischen Suche ab Seite 1 nach – die Adresse wurde mit dem falschen Parameter gebaut (Page statt SearchPage).",
        "Eingabefelder sind sofort und nach dem Einsetzen einer Vorlage lesbar (Znuny setzte dort helle Hintergründe).",
        "OLED-Schwarz hat warme braun-orange Schrift.",
        "Die Diagnose listet verbliebene helle Flächen mit Selektor und Größe auf."
      ]
    },
    {
      version: "1.13.1",
      items: [
        "Die eigene Schriftfarben-Einstellung ist wieder entfernt – sie hat weiße und unlesbare Stellen erzeugt.",
        "Editor und Textfeld im Antwortfenster werden jetzt mitgefärbt (sie stecken in einem Rahmen im Rahmen).",
        "Vorlagen-Knöpfe behalten ihre Farbe und bleiben unterscheidbar; große Flächen werden weiterhin dunkel.",
        "Schrift wird am tatsächlichen Untergrund ausgerichtet – kein heller Text auf weißer Fläche mehr, auch bei OLED-Schwarz."
      ]
    },
    {
      version: "1.13.0",
      items: [
        "Acht Farbschemata: Blau, Grau, OLED-Schwarz, Braun/Orange, Grün, Pink, Gelb/Gold und Rot – Blau, Grau und Schwarz sind jetzt klar unterscheidbar.",
        "Schriftfarbe im Dunkelmodus unabhängig einstellbar (Farbwähler, „Farbe des Schemas“ setzt zurück).",
        "Keine weißen Flächen mehr: Auch Zeilen mit eigener Farbe, Kategorie-Chips und Verläufe werden dunkel gerechnet – die Farbkodierung bleibt erkennbar.",
        "Fenster wie Priorisierung und Schnellantwort werden mitgefärbt, auch wenn sie erst später aufgehen.",
        "Kein weißes Aufblitzen beim Laden mehr: Ein Vorlauf-Skript setzt den Hintergrund, bevor die Seite zeichnet."
      ]
    },
    {
      version: "1.12.0",
      items: [
        "Fünf Farbschemata für den Dunkelmodus: Dunkles Blau, Dunkles Grau, OLED-Schwarz, Braun/Orange und Grün.",
        "Weiße Flächen sind weg: Jede helle Fläche wird in eine dunkle Variante mit gleichem Farbton umgerechnet – eine gelbe Statuszelle bleibt gelblich, wird aber dunkel.",
        "Auch helle Rahmen, dunkle Schrift auf dunklem Grund und Diagramme werden mitbehandelt.",
        "Beim Ausschalten wird alles exakt zurückgesetzt."
      ]
    },
    {
      version: "1.11.0",
      items: [
        "Neuer Dunkelmodus im Popup unter „Darstellung“: Aus, „Wie das System“ oder immer an – umschaltbar ohne Neuladen.",
        "Keine Farbumkehrung: eigene Farbpalette, native Steuerelemente und Bildlaufleisten werden mitgefärbt; Prioritäts- und Statusfarben bleiben erhalten, weil helle Zellen einfach dunklen Text bekommen.",
        "Ist Dark Reader aktiv, hält sich der Znuny Helper zurück, statt doppelt abzudunkeln.",
        "Beim Drucken wird weiterhin hell gedruckt; Schnellantwort-Fenster und Editor färben mit."
      ]
    },
    {
      version: "1.10.3",
      items: [
        "Die blinkende Meldung in den festen Tickets ist weg: Die Erweiterung hielt die Werkzeugleiste (Ansicht S/M/L, Sammelaktion) für einen Pager und lud sie als „nächste Seite“ – obwohl „1-3 von 3“ dranstand.",
        "„1-3 von 3“ wird jetzt als Bereich gelesen. Nur wenn die letzte Position kleiner ist als die Gesamtzahl, gibt es weitere Seiten.",
        "Nach einem Fehlversuch wird nicht mehr jede Sekunde neu gesucht – daher kein Blinken mehr.",
        "Neu unter „Hilfe und Diagnose“: ein Abschnitt „Nachladen“, der zeigt, ob Liste und Pager erkannt wurden, was im Pager steht und welche Links er hat."
      ]
    },
    {
      version: "1.10.2",
      items: [
        "Infinite Scroll lädt jetzt schon auf der ersten Suchergebnisseite nach. Die Suche blättert über „SearchPage“ – erkannt wurde bisher nur „Page“, deshalb kam immer wieder Seite 1 zurück und das Nachladen endete still.",
        "Wird die Liste erst nach dem Skriptaufbau gefüllt, gilt sie nicht mehr sofort als „fertig“; die Erweiterung sieht bis zu 20-mal nach.",
        "Auf der letzten Seite wird keine weitere Seite mehr erfunden – dort steht jetzt „Alle Tickets geladen.“ statt einer Fehlermeldung."
      ]
    },
    {
      version: "1.9.1",
      items: [
        "Pac-Man: Die Schwierigkeit steht jetzt oben rechts im Spiel selbst (Leicht / Normal / Schwer) und wirkt sofort – vorher lag sie nur im Popup, weit unten und praktisch unauffindbar.",
        "Die Geister sind deutlich langsamer: Normal 1,7-fach, Leicht 2,4-fach, Schwer 1,25-fach statt 1,15 / 1,7 / 0,95.",
        "Die gewählte Stufe wird gespeichert und gilt auch beim nächsten Start."
      ]
    },
    {
      version: "1.9.0",
      items: [
        "Pinball überarbeitet: Der Flipper schießt nicht mehr in die falsche Richtung und auch nicht mehr im Ruhezustand – er überträgt jetzt seine eigene Bewegung auf die Kugel, an der Spitze kräftiger als am Drehpunkt.",
        "Die Kugel wird nicht mehr unbegrenzt schnell; vorher sprang sie durch Hindernisse und war nicht mehr zu halten.",
        "Wenn die Kugel festlag, wurde sie bisher mit einem Zufallsstoß nach oben geschleudert. Jetzt wird sie sanft zur Mitte geschoben und nach drei Versuchen neu abgeschossen.",
        "Ball-Safe: In den ersten drei Sekunden nach dem Abschuss kostet ein verlorener Ball keine Punkte.",
        "Pinball lässt sich jetzt auch mit der Maus oder per Touch spielen – linke Feldhälfte linker Flipper, rechte Hälfte rechter."
      ]
    },
    {
      version: "1.8.9",
      items: [
        "Pac-Man: Die Geister laufen jetzt langsamer als du – vorher zogen beide im selben Takt, und weil die Geister in jedem Takt ziehen, du aber an einer Wand einen Takt verlierst, wirkten sie schneller.",
        "Drei Schwierigkeitsstufen (Leicht, Normal, Schwer) im Popup unter „Minispiele“; die Stufe steht unten im Spiel.",
        "Kehrtwende ohne Sprung: Drehst du mitten in der Bewegung um, läuft Pac-Man flüssig zurück statt erst zur nächsten Kachel zu springen.",
        "Kein Zittern mehr, wenn Pac-Man an einer Wand steht."
      ]
    },
    {
      version: "1.8.8",
      items: [
        "Der Schnee blieb auf manchen Rechnern stehen, weil das System „Bewegung reduzieren“ meldet (Windows: Animationseffekte aus, oft auch in Remotedesktop-Sitzungen). Bisher wurde dann ein stehendes Bild gezeichnet – jetzt läuft er ruhiger: weniger Flocken, langsamer.",
        "Unter „Hilfe und Diagnose“ im Popup steht jetzt der Zustand der Deko: ob sie läuft, wie viele Flocken, ob reduzierte Bewegung aktiv ist und ob der Zeiger erkannt wird."
      ]
    },
    {
      version: "1.8.7",
      items: [
        "Schnee weicht dem Mauszeiger jetzt dauerhaft aus – vorher nur 1,4 Sekunden nach der letzten Bewegung und nur im engeren Umkreis.",
        "Der Zeiger wirkt auch über der Schnellantwort und dem Editor, nicht nur auf der Ticketseite.",
        "Schnee, der in einem versteckten Tab geladen wurde, startet jetzt von selbst, sobald der Tab sichtbar wird.",
        "Hängt die Animation doch einmal, startet sie sich nach 2,5 Sekunden ohne Bild selbst neu; in der Konsole steht dann ein Hinweis."
      ]
    },
    {
      version: "1.8.6",
      items: [
        "Schnellantwort ist jetzt von Anfang an eingeschaltet.",
        "Ticket-Kategorien sind jetzt standardmäßig ausgeschaltet – einschalten im Popup unter „Ticketlisten“.",
        "Beides lässt sich jederzeit im Popup umstellen."
      ]
    },
    {
      version: "1.8.5",
      items: [
        "Schnee bleibt nicht mehr stehen: Der Takt nimmt jetzt requestAnimationFrame und wechselt selbst auf einen Timer, wenn der Browser keine Bilder liefert. Zusätzlich startet der Schnee zuerst – ein Fehler in einem anderen Teil der Deko kann ihn nicht mehr verhindern.",
        "Nachvollziehbar: document.documentElement.dataset.zhXmas zeigt Methode und Bildzahl der Animation.",
        "Dark Reader: Die Deko schaltet auf eine kontrastreiche Palette um, damit Baum und Adventskranz im Dunkelmodus nicht verwaschen.",
        "Adventskranz größer (146 px statt 104 px); nur die Zweige nehmen Klicks an, damit die Oberfläche darunter bedienbar bleibt."
      ]
    },
    {
      version: "1.8.4",
      items: [
        "Schnellantwort-Entwurf behält in Firefox die Absätze (vorher wurde alles zu einem Block zusammengezogen)."
      ]
    },
    {
      version: "1.8.3",
      items: [
        "Zeitraum-Filter: einmal auf das Minus klicken reicht – das Addon trägt die Daten nicht mehr nach.",
        "Schnee, Pinball und Pong laufen jetzt über einen Timer statt über requestAnimationFrame; vorher standen sie in manchen Browsern still."
      ]
    },
    {
      version: "1.8.2",
      items: [
        "Minispiele stehen jetzt ganz unten im Popup.",
        "Der Saison-Text beschreibt die aktuelle Deko (Adventskranz mit Kerzen nach Datum, Zeitraum 1. November bis 25. Dezember)."
      ]
    },
    {
      version: "1.8.1",
      items: [
        "Pac-Man spielbar: Geister starten in den Ecken und haben 2 Sekunden Schonfrist – vorher war das Spiel sofort vorbei.",
        "Kein Ruckeln mehr: die Bewegung lief rückwärts und sprang zwischen zwei Kacheln.",
        "Pinball und Logo Pong starten jetzt mit einem Klick (Baum bzw. Profilbild), Pac-Man mit einem Klick auf den Adventskranz.",
        "Dokumentation (GitHub und NetWiki) auf den aktuellen Stand gebracht."
      ]
    },
    {
      version: "1.8.0",
      items: [
        "Pac-Man steckt jetzt im Adventskranz – einmal darauf klicken.",
        "Die ganze Weihnachtsdeko hängt in der Saison: 1. November bis 25. Dezember, danach wird abgeräumt.",
        "Eigene Icons und Store-Unterlagen – bereit für Chrome Web Store und Firefox Add-ons."
      ]
    },
    {
      version: "1.7.5",
      items: [
        "Adventskranz: um 25 Grad gedreht, Kerzen bleiben gerade, obere Flamme nicht mehr abgeschnitten.",
        "Der Kranz hängt vom 1. November bis zum 25. Dezember – danach ist er weg."
      ]
    },
    {
      version: "1.7.4",
      items: [
        "Adventskranz statt Mistelzweig: Tannenzweige, Zapfen, Beeren – und vier Kerzen, die sich nach dem Datum entzünden (erster Advent, dann jede Woche eine mehr)."
      ]
    },
    {
      version: "1.7.3",
      items: [
        "Pac-Man startet jetzt über einen sichtbaren Punkt: dreimal auf das eigene Profilbild oben links klicken (das Znuny-Logo ist auf manchen Installationen leer).",
        "Logo Pong hängt ebenfalls am Schalter „Minispiele erlauben“."
      ]
    },
    {
      version: "1.7.2",
      items: [
        "Neu: Pac-Man – dreimal auf das Znuny-Zeichen klicken.",
        "Neu: Schalter „Minispiele erlauben“ (Standard an) – schaltet Pinball und Pac-Man gemeinsam ab.",
        "„Alle aus“ merkt sich den Stand: „Stand zurückholen“ stellt genau die vorherigen Schalter wieder her."
      ]
    },
    {
      version: "1.7.1",
      items: [
        "Suchverlauf steht jetzt unter dem jeweiligen Feld (Volltext, Ticketnummer) statt darüber."
      ]
    },
    {
      version: "1.7.0",
      items: [
        "Neu: „Neues Ticket“ ist der Standard-Ton – die ersten 2 Sekunden einer kurzen Aufnahme.",
        "Neu: Beim allerersten Vorbeiflug des Weihnachtsmanns erklingt einmalig ein Schlittenglöckchen.",
        "Rückblick seit 1.6.7: Weihnachtsmodus, HSRW-Pinball, Schalter „Alle Funktionen“ – und die EASM-Bewertung, die wieder entfernt wurde."
      ]
    },
    {
      version: "1.6.36",
      items: [
        "Girlande: Blätter verschwinden nicht mehr beim Drüberfahren, Kugeln pendeln an ihrer Schnur statt wegzufliegen.",
        "Pinball: Pins in unterschiedlichen Größen, Levelreihenfolge pro Durchlauf gemischt, schmalerer Level-Banner."
      ]
    },
    {
      version: "1.6.35",
      items: [
        "Neu: Schalter „Alle Funktionen“ oben im Popup – ein Klick schaltet alles ein oder aus.",
        "Die EASM-Bewertung ist wieder entfernt: Sie hat keine Arbeit gespart und scheiterte an Pflichtfeldern im Ticket."
      ]
    },
    {
      version: "1.6.8 – 1.6.34",
      items: [
        "Weihnachtsmodus: Schnee, Girlande, Baum, Mistelzweig und Schlitten – mit Maus-Abwehr, getrennten Ebenen und sparsamem Speicherverbrauch.",
        "HSRW-Pinball: dreimal auf den Baum klicken, vier Levelkarten mit Punktziel, Pins im Stil der Logo-Striche.",
        "EASM-Bewertung war zwischenzeitlich eingebaut und ist mit 1.6.35 wieder entfernt."
      ]
    },
    {
      version: "1.6.7",
      items: [
        "Behoben: Beim Verknüpfen schloss sich das Fenster sofort nach „Suchen“ – die Treffer waren weg. Es bleibt jetzt offen, bis Znuny wieder das Ticket zeigt.",
        "Behoben: Die Ticketnummer-Suche setzte unsichtbar „letzte 12 Monate“ und fand deshalb ältere Tickets nicht. Mit Ticketnummer wird kein Zeitraum mehr gesetzt."
      ]
    },
    {
      version: "1.6.6",
      items: [
        "Neu: Diagnose im Popup (Hilfe und Diagnose) – Version, erkannte Seite und Tabelle, Einstellungen, Speicherbelegung und die letzten Meldungen per Klick in die Zwischenablage. Rein lokal.",
        "Behoben: Die Kategorien-Verwaltung schließt jetzt mit Escape – wie Vorschau und Notizfenster."
      ]
    },
    {
      version: "1.6.5",
      items: [
        "Behoben: Entwürfe in der Schnellantwort behalten jetzt die Formatierung – Absätze, Fettungen, Listen und Signatur werden als Editor-Inhalt gespeichert und unverändert wiederhergestellt."
      ]
    },
    {
      version: "1.6.4",
      items: [
        "Behoben: Strg+Enter im Schnellantwort-Fenster – die Content-Scripts laufen nur im obersten Frame, deshalb wird das Fenster jetzt von der Hauptseite aus gebunden. Gilt für alle Aktionen (Antworten, Weiterleiten, Priorität, Notiz, Schließen …)."
      ]
    },
    {
      version: "1.6.3",
      items: [
        "Behoben: Strg+Enter zum Senden funktionierte in der Schnellantwort nicht – das eingebettete Fenster bindet das Tastenkürzel jetzt selbst.",
        "Kundenportal: Die Kategoriespalte wird auch ohne Spaltenkopf „Ticket“ gefunden – Auswahl, Notiz und „Kategorien bearbeiten“ sind dort nutzbar."
      ]
    },
    {
      version: "1.6.2",
      items: [
        "Neu: Ticket-Kategorien jetzt auch im Kundenportal (customer.pl) – Meine Tickets, Firmentickets und die Kundensuche mit automatischer Erkennung, Farben und Notizen; Kategorien und Notizen gelten pro Ticket in beiden Oberflächen.",
        "Im Kundenportal läuft bewusst nur diese Funktion – die Seitenbrücke hält sich dort komplett heraus (kein Eingriff in window.open, Suchformulare oder Popups)."
      ]
    },
    {
      version: "1.6.1",
      items: [
        "Neu: Die Standard-Wartezeit ist im Popup unter \"Antworten und Warten\" einstellbar und steht jetzt auf 7 Tagen (vorher fest 3 Tage).",
        "Neu: Suchverlauf in der globalen Suche – die letzten Suchen mit Suchbegriff, Ticketnummer, Zeitraum und Uhrzeit. Angezeigt werden die letzten fünf, \"Alle anzeigen\" klappt auf bis zu 15 auf; ein Klick übernimmt alles zurück in die Felder, \"Verlauf leeren\" räumt auf.",
        "Behoben (Firefox): \"Antworten\"/\"Weiterleiten\" ohne Vorlagenklick tat gar nichts – die Adresse kam über die Weltgrenze nicht an. Jetzt öffnet sich die Aktion zuverlässig; scheitert Znunys Popup-Schicht, wird sie direkt geöffnet.",
        "Behoben (Firefox): Der gespeicherte Entwurfstext wurde zusammengepresst – Zeilenenden werden jetzt normalisiert und der Entwurf als echte Absätze zurückgegeben.",
        "Behoben: Der Suchverlauf speicherte nichts – die Suche wird jetzt schon beim Klick auf \"Suche starten\" gemerkt, auch wenn Znuny kein Formular-Absenden auslöst.",
        "Behoben: Der Suchverlauf blieb in anderen Znuny-Fenstern leer (der Suchdialog ist ein eigenes Fenster) – jedes Fenster folgt jetzt dem gespeicherten Verlauf, und eine Suche wird auch ganz ohne Klick erkannt.",
        "Die Überschrift \"Suchverlauf\" sitzt jetzt auf derselben Spalte wie die Suchfelder.",
        "Der Zeitraum-Knopf \"Letztes Jahr\" ist entfallen; die drei übrigen Knöpfe stehen jetzt in einer Reihe. Der automatische Standardzeitraum bleibt letztes Jahr bis heute.",
        "Neu: Der orange Hover-Balken der Artikelleiste erscheint jetzt auch unter \"Antworten\" und \"Weiterleiten\" (gleiches Orange, ohne Layoutverschiebung, auch bei Tastaturfokus).",
        "Behoben: Der Suchdialog wurde nach einem Neuaufbau durch Znuny nicht wieder ergänzt – Suchfelder und Verlauf fehlten danach dauerhaft. Die Oberfläche wird jetzt neu aufgebaut, wenn sie verschwunden ist.",
        "Vorlagen-Texte werden wie wiederhergestellte Entwürfe als echte Absätze eingesetzt (kein Zusammenschieben der Zeilen mehr).",
        "Transport von der Seite zum Addon zusätzlich per DOM-Attribut abgesichert (Ticketnummer-Suche, Schnellantwort)."
      ]
    },
    {
      version: "1.6.0",
      items: [
        "Neu: \"Weiterleiten\" läuft jetzt ebenfalls über die Schnellantwort – als Fenster direkt über dem Ticket.",
        "Aufgeräumtes Popup: Einstellungen in abgerundeten Karten je Bereich, zusammengehörige Optionen wie die Warten-Schnellauswahl als eine Einheit (bei ausgeschaltetem Schalter gedimmt), Versionsanzeige im Kopf.",
        "Behoben: Antwort-Entwürfe wurden nicht gespeichert (es wurde das versteckte Editor-Feld statt des sichtbaren Editors gelesen). Jetzt wird auch beim Schließen des Tabs gesichert.",
        "Behoben: In Entwürfen steckte Editor-Quelltext (<br />, &nbsp;) – daraus wird jetzt lesbarer Text, auch bei bereits gespeicherten Entwürfen.",
        "Einstellungen wie die Standard-Wartezeit wirken jetzt sofort auf geöffnete Znuny-Seiten, ohne die Seite neu zu laden.",
        "Behoben: Der Antwort-Tab schließt sich nach dem Übermitteln jetzt zuverlässig, und das Ticket wird anschließend neu geladen.",
        "Tab-Schließen nach dem Übermitteln betrifft nur noch Tabs, die das Addon für eine Aktion geöffnet hat – das Ticket selbst, von Hand geöffnete Tabs und die Schnellantwort bleiben offen.",
        "Neu: Das Schnellantwort-Fenster lässt sich verschieben und an allen Rändern und Ecken in der Größe ändern – per Doppelklick auf den Kopfbereich auf Vollbild. Größe und Position werden gemerkt, \"Ansicht zurücksetzen\" stellt die Standardansicht wieder her, Esc schließt das Fenster.",
        "Neu: Über \"–\" lässt sich das Fenster minimieren, ohne den Formularinhalt zu verlieren.",
        "Neu: Angefangene Antworten gehen beim Schließen nicht mehr verloren – der Text wird als Entwurf gespeichert und beim nächsten Öffnen derselben Aktion wiederhergestellt (mit \"Entwurf verwerfen\"). Nach dem Übermitteln wird der Entwurf gelöscht.",
        "Neu: \"Antworten\" und \"Weiterleiten\" brauchen keinen Vorlagenklick mehr, wenn nur eine Vorlage vorhanden ist – der leere Suchkasten verschwindet und ein Klick auf die Aktion genügt.",
        "Vorlagen und Kategorien werden jetzt sofort gespeichert: Das Schließen des Bearbeiten-Fensters verwirft keine Änderungen mehr.",
        "Die Warten-Schnellauswahl überschreibt kein bereits gewähltes Wartedatum mehr.",
        "Strg+Enter übermittelt bevorzugt das Formular, in dem gerade gearbeitet wird.",
        "Suchhistorie liegt jetzt im Addon-Speicher (bisher im Speicher der Znuny-Seite); vorhandene Einträge werden übernommen.",
        "Behoben: Die Anhang-Vorschau gibt ihren Speicher beim Schließen wieder frei.",
        "Behoben: Ein Suchbegriff, der nur im geöffneten Artikel vorkommt, wird dort jetzt markiert und angesprungen.",
        "Behoben: EB Helper öffnet die EB-Seite ohne Zugriff auf das Ticketfenster; der Knopf heißt korrekt \"Empfangsbestätigung erstellen\".",
        "Behoben: Die Sternchen-Markierung in Ticketlisten reagiert nicht mehr auf Spalten, die nur das Wort \"priority\" enthalten."
      ]
    },
    {
      version: "1.5.2",
      items: [
        "Neu: \"Priorisierung\" lässt sich jetzt über die Schnellantwort öffnen – als Fenster direkt über dem Ticket, inklusive Prioritäts-Vorlagen und Warten-Schnellauswahl.",
        "Behoben: Infinite Scroll lief auch auf geöffneten Ticketseiten und konnte dort Zeilen in fremde Tabellen einfügen (Artikelübersicht, Widget \"Verknüpft\") – sichtbar als einzelne fremde Nummer im Artikelbereich und als Eintrag, der auf das Ticket selbst verweist.",
        "Die Erkennung \"Ticketliste\" ist jetzt aktionsbasiert: Infinite Scroll greift nur noch in echten Listenansichten (Queue-, Sperr-, Besitzer- und Suchansicht).",
        "Widget-Tabellen (Artikelübersicht, \"Verknüpft\", Ticketinformationen, Ähnliche Tickets, Historie, Anhang, Sidebar) werden nicht mehr als Ticketliste behandelt. Beim Nachladen müssen Aktion, Spaltenaufbau und Zellenzahl übereinstimmen.",
        "Behoben: \"Ton bei neuem Ticket\" aktualisierte auch in geöffneten Tickets die Tabelle, obwohl ein offenes Ticket unangetastet bleiben soll.",
        "Behoben: Infinite Scroll blieb nach dem Aus- und wieder Einschalten ohne Seitenneuladen hängen."
      ]
    },
    {
      version: "1.5.1",
      items: [
        "Neu: Vorlagen können jetzt auch Priorität und Auswirkung vorgeben (und aus dem aktuellen Formular übernehmen).",
        "Neu: Typ, Service, Priorität und Auswirkung sind im Vorlagen-Editor jetzt Dropdowns.",
        "Die Prioritäts-Vorlagen sind jetzt standardmäßig aktiv.",
        "Behoben: DOCX- und XLSX-Vorschau in Firefox (Realm-Problem beim Einlesen der Datei).",
        "Behoben: Infinite Scroll lud nach der zweiten Seite nicht weiter bzw. übersprang Seiten. Es blättert jetzt zuverlässig Seite für Seite, bis keine neuen Tickets mehr kommen.",
        "Behoben: Infinite Scroll auf der Suchseite (Ergebnis-Tabelle mit anderen Spaltennamen); auch große Trefferlisten (2000+) werden vollständig geladen.",
        "Behoben: Infinite Scroll in der Queue-Ansicht, die über StartHit paginiert (Seite 2, 3, 4 …).",
        "Behoben: Infinite Scroll konnte in manchen Ansichten endlos Tickets anhängen. Es werden jetzt nur Zeilen mit eindeutiger Ticket-ID geladen und identische Seiten erkannt – eine Endlosschleife ist ausgeschlossen.",
        "Behoben: Nach dem Absenden wird ein eigens geöffneter Aktions-Tab automatisch geschlossen und der Fokus kehrt zum vorherigen Tab zurück (funktioniert auch bei Enter/Strg+Enter und unabhängig von „Popups als Tabs“).",
        "Infinite Scroll lässt die Seitenzahlen wieder sichtbar (als Fallback nutzbar)."
      ]
    },
    {
      version: "1.5.0",
      items: [
        "Neu: Die Tage der Warten-Schnellauswahl sind jetzt im Popup frei einstellbar (z. B. 1, 3, 7, 14). Der erste Wert wird automatisch vorbelegt.",
        "Das Popup ist übersichtlicher: klarere Beschreibungen und sinnvoll gruppierte Optionen.",
        "Infinite Scroll blendet die überflüssigen Seitenzahlen oben rechts in der Ticketliste aus.",
        "Neu: Zwei zusätzliche Benachrichtigungstöne zur Auswahl (Dezenter Ping, Neue Nachricht) – damit sind zehn Sounds eingebaut.",
        "Die Anhang-Erinnerung wurde entfernt."
      ]
    },
    {
      version: "1.4.0",
      items: [
        "Neu: Die Case-/Ticketnummer oben links im geöffneten Ticket lässt sich per Klick kopieren (mit kurzer Bestätigung). Abschaltbar im Popup unter \"Suchen\"."
      ]
    },
    {
      version: "1.3.2",
      items: [
        "Fix: Excel-/Tabellen-Vorschau in Firefox (\"e.replace is not a function\") – die Datei-Bytes werden jetzt realm-sicher als Uint8Array übergeben.",
        "Fix: \"Abbrechen und Schließen\" in per \"Popups als Tabs\" geöffneten Aktionen funktioniert wieder (schließt den Tab); in der Schnellantwort schließt er das eingebettete Fenster.",
        "Fix: Schnellantwort belegt spät nachgeladene Wartedatum-Felder jetzt zuverlässig mit +3 Tagen vor.",
        "Neu: Prioritäts-/Personen-Vorlagen lassen sich gruppieren. Toolbar und Bearbeiten-Dialog sind neu aufgebaut: Kacheln je Vorlage, nach Gruppen sortiert, mit Filter, ausklappbaren Feldern und Hoch/Runter.",
        "Die Kategorien-Bearbeitungsseite ist kompakter (eine Zeile je Kategorie, mitwachsende Keyword-Box).",
        "Der öffentliche Bug-Melde-Link wurde aus Popup und Willkommensseite entfernt."
      ]
    },
    {
      version: "1.3.1",
      items: [
        "Fix: Prioritäts-Vorlagen fehlten in der Schnellantwort für \"Besitzer\" und \"Notiz\" – funktioniert jetzt dort genauso wie auf der normalen Seite (Werkzeugleiste, Felder befüllen, Als Vorlage speichern).",
        "Neu: Schnellantwort deckt zusätzlich \"Schließen\", \"Verknüpfen\" und \"Zusammenfassen\" ab."
      ]
    },
    {
      version: "1.3.0",
      items: [
        "Neu: Schnellantwort deckt jetzt auch \"Besitzer\" (Personen → Besitzer) und \"Notiz\" (Kommunikation → Notiz) ab, nicht mehr nur Antworten/Allen-antworten. Öffnen bei aktivierter Schnellantwort ebenfalls als eingebettetes Fenster im Ticket, inklusive Ctrl+Enter und Warten-Schnellauswahl."
      ]
    },
    {
      version: "1.2.7",
      items: [
        "Sicherheit: Wenn die PDF-Vorschau nicht sicher als PDF bestätigt werden kann (seltener Fallback-Fall), wird der Anhang nicht mehr automatisch in einem Rahmen geöffnet, sondern nur noch über einen Download-Link nach bewusstem Klick."
      ]
    },
    {
      version: "1.2.6",
      items: [
        "Fix: PDF-Vorschau in Chrome/Edge war weiterhin kaputt. Ursache: Der eingebaute PDF-Betrachter aktiviert sich grundsätzlich nicht innerhalb eines sandboxed iframes (bekanntes Chromium-Verhalten). Sandbox für die PDF-Vorschau entfernt; der Betrachter läuft ohnehin bereits browser-seitig isoliert."
      ]
    },
    {
      version: "1.2.5",
      items: [
        "Fix: Die PDF-Vorschau war seit der letzten Version kaputt (leere/blockierte Vorschau). Die dort ergänzte Absicherung liess PDFs nicht mehr laden; jetzt behoben, ohne die Absicherung selbst zurückzunehmen."
      ]
    },
    {
      version: "1.2.4",
      items: [
        "Fix: Die Sichtbarkeitsprüfung für Formularfelder berücksichtigte innerhalb der Schnellantwort das falsche Fenster, wodurch die Warten-Schnellauswahl dort trotz des vorherigen Fixes weiterhin nicht erschien."
      ]
    },
    {
      version: "1.2.3",
      items: [
        "Fix: Die Warten-Schnellauswahl erschien nicht innerhalb der Schnellantwort. Funktioniert jetzt auch dort, inklusive bei nachträglicher Umstellung auf einen Warten-Status."
      ]
    },
    {
      version: "1.2.2",
      items: [
        "Sicherheit: Die PDF-Vorschau in der Anhang-Vorschau läuft jetzt wie die DOCX-/Tabellen-Vorschau in einem abgesicherten (\"sandboxed\") Vorschaufenster ohne Skriptausführung."
      ]
    },
    {
      version: "1.2.1",
      items: [
        "Fix: Strg+Enter zum Senden funktionierte innerhalb der Schnellantwort nicht.",
        "Fix: Nach dem Absenden einer Schnellantwort blieb die Ticketseite unverändert stehen, statt die neue Antwort zu zeigen.",
        "Schnellantwort trägt nicht mehr den Zusatz \"(Beta)\"."
      ]
    },
    {
      version: "1.2.0",
      items: [
        "Neu: Schnellantwort – \"Antworten\" und \"Allen antworten\" öffnen wahlweise als kleines Fenster direkt über dem Ticket statt in einem neuen Tab. Nach dem Absenden schliesst es sich automatisch und das Ticket wird aktualisiert. Standardmässig aus, einschaltbar im Popup."
      ]
    },
    {
      version: "1.1.1",
      items: [
        "Prioritäts-Vorlagen funktionieren jetzt auch beim \"Neues Telefon-Ticket\"-Formular, nicht mehr nur bei Besitzer-/Prioritäts-Aktionen."
      ]
    },
    {
      version: "1.1.0",
      items: [
        "Neu: Bilder, die bereits im Ticketartikel angezeigt werden (z. B. eingebettete Bilder aus HTML-Mails), sind jetzt anklickbar und öffnen sich vergrößert.",
        "Neu: Drei zusätzliche, dezente Benachrichtigungstöne für \"Ton bei neuem Ticket\" (Sanfter Ping, Zwei-Ton-Chime, Weicher Klick) – Sanfter Ping ist jetzt der Standard.",
        "Geändert: Prioritäts-Vorlagen und Ton bei neuem Ticket sind jetzt standardmäßig deaktiviert.",
        "Fix: Tab-Schließen nach dem Übermitteln blieb manchmal offen oder schloss gar nicht automatisch.",
        "Fix: Ton bei neuem Ticket erkannte neue Tickets in manchen Tabs nicht zuverlässig und konnte bei mehreren offenen Znuny-Tabs mehrfach auslösen."
      ]
    },
    {
      version: "1.0.0",
      items: [
        "Neu: Der Znuny Helper ist jetzt für Chrome, Edge und Firefox verfügbar.",
        "Neu: Ton bei neuem Ticket – spielt einen wählbaren Sound ab, sobald ein neues Ticket bei dir gesperrt wird, und aktualisiert dabei automatisch die gerade sichtbare Ticketliste. Fünf Sounds sind eingebaut, eigene Sounds lassen sich hinzufügen und wieder entfernen.",
        "Infinite Scroll: mehrere Zuverlässigkeitsprobleme behoben (falsche Folgeseite, Aussetzer nach erneutem Ein-/Ausschalten, hängender Retry nach Netzwerkfehlern).",
        "Prioritäts-Vorlagen: \"Als Vorlage speichern\" erfasst jetzt zuverlässig alle Felder (Typ, Queue, Service, Besitzer, Kategorie), auch wenn sie als Tag-Auswahl dargestellt werden."
      ]
    },
    {
      version: "0.1.44",
      items: [
        "Ticket-Kategorien: Farben werden jetzt so gesetzt, dass Dark-Reader-artige Addons sie seltener plattbügeln (betroffene Farben blieben zuvor alle gleich dunkel).",
        "Ticket-Kategorien: Keyword \"laptop\"/\"notebook\" zu Hardware/Abholung ergänzt, damit z. B. \"Neuer Arbeitslaptop benötigt\" korrekt erkannt wird."
      ]
    },
    {
      version: "0.1.43",
      items: [
        "Ticket-Kategorien: automatische Erkennung ist zurück, neu aufgebaut mit sechs Themen-Kategorien (Dringend/Störung, Externe Zuständigkeit, Software/Zugang, Hardware/Abholung, Studis, Warten/Rückmeldung).",
        "Automatisch erkannte Kategorien sind jetzt klar als Vorschlag markiert (kursiv, gestrichelter Rahmen, \"(Vorschlag)\") und nie mit einer manuellen Auswahl zu verwechseln.",
        "Kategorien bearbeiten: Keywords sind wieder pflegbar; die Reihenfolge der Kategorien bestimmt jetzt sichtbar auch die Priorität bei mehrdeutigen Treffern."
      ]
    },
    {
      version: "0.1.42",
      items: [
        "Neu: Tastenkürzel Strg+Enter übermittelt das aktuelle Formular (Antwort, Notiz, Schließen, ...); der Tab schließt danach wie gewohnt automatisch."
      ]
    },
    {
      version: "0.1.41",
      items: [
        "Neu: Knopf \"Als Vorlage speichern\" auf Prioritätsseiten übernimmt die aktuell ausgefüllten Felder direkt als neue Prioritäts-Vorlage.",
        "Prioritäts-Vorlagen bearbeiten: Design überarbeitet (klarere Karten, bessere Abstände) und ein Problem behoben, durch das der erzwungene Dunkelmodus des Browsers das Fenster unleserlich machen konnte."
      ]
    },
    {
      version: "0.1.40",
      items: [
        "Anhang-Vorschau: PDFs, deren Server-Antwort keinen application/pdf-Typ meldet, werden jetzt korrekt im Browser angezeigt statt als unbenannte Datei heruntergeladen."
      ]
    },
    {
      version: "0.1.39",
      items: [
        "Prioritäts-Vorlagen: Anzeige auf der Antwortseite wieder entfernt (Platzierung passte dort nicht).",
        "Ticket-Kategorien: Farben auf dezente Pastelltöne umgestellt (Fertig ist jetzt grau statt schwarz).",
        "Ticket-Kategorien: automatische Erkennung per Keywords entfernt, Kategorien werden nur noch manuell gesetzt.",
        "Zeitraum-Schnellauswahl in der Suche: Ausrichtung korrigiert, damit sie sauber mit den anderen Suchfeldern fluchtet."
      ]
    },
    {
      version: "0.1.38",
      items: [
        "Neu: Anhang-Erinnerung auf der Antwortseite, wenn der Text einen Anhang erwähnt, aber keiner angehängt ist.",
        "Neu: Schnellknöpfe für Wartedatum (+3/+7/+14 Tage, Standard 3) überall dort, wo ein Warten-Status ein Datum verlangt.",
        "Neu: Schnellauswahl Zeitraum (letzte Woche/Monat/Quartal/Jahr) in der Ticket-Suche.",
        "Ticket-Kategorien: Standardkategorien auf Ampelschema umgestellt (Neu/Wartend/Wichtig/Fertig) und Import/Export zum Teilen ergänzt.",
        "Prioritäts-Vorlagen: auf der Antwortseite nutzbar und ebenfalls per Import/Export teilbar."
      ]
    },
    {
      version: "0.1.37",
      items: [
        "Funktionseinstellungen nutzen jetzt lokalen statt synchronisierten Speicher, damit sie unter Firefox zuverlässig laden und speichern.",
        "Doppelt definierte interne Funktionen für den Extern-Hinweis auf Prioritätsseiten entfernt."
      ]
    },
    {
      version: "0.1.36",
      items: [
        "Tabs von Mail-Antworten werden nach \"E-Mail übermitteln\" automatisch geschlossen."
      ]
    },
    {
      version: "0.1.35",
      items: [
        "Vorlagen werden jetzt auch auf der Seite \"Besitzer wechseln\" angezeigt.",
        "Tabs von Mail-Antworten werden nach \"Übermitteln\" zuverlässiger geschlossen."
      ]
    },
    {
      version: "0.1.34",
      items: [
        "Sichtbare Texte wurden auf echte deutsche Umlaute umgestellt."
      ]
    },
    {
      version: "0.1.33",
      items: [
        "Der Extern-Hinweis auf Prioritätsseiten wird nun direkt neben \"Ist sichtbar für Kunde\" angezeigt.",
        "Der zusätzliche Hinweis im Vorlagenkasten wurde entfernt."
      ]
    },
    {
      version: "0.1.32",
      items: [
        "Externe Kunden werden auf Prioritätsseiten auch über EXTERN-Markierungen im Titel erkannt.",
        "Der Warnhinweis unter \"Ist sichtbar für Kunde\" wurde robuster platziert."
      ]
    },
    {
      version: "0.1.31",
      items: [
        "Externe Kunden werden auf Prioritätsseiten zusätzlich unten beim Bereich \"Ist sichtbar für Kunde\" markiert."
      ]
    },
    {
      version: "0.1.30",
      items: [
        "Willkommens- und Changelog-Seite bei Installation und Updates ergänzt.",
        "EB Helper ist standardmäßig deaktiviert.",
        "Suchergebnisse im neuen Tab sind standardmäßig deaktiviert."
      ]
    },
    {
      version: "0.1.29",
      items: [
        "Hinweis auf Prioritätsseiten ergänzt, wenn eine externe Kundenadresse erkannt wird."
      ]
    },
    {
      version: "0.1.28",
      items: [
        "XLSX-Vorschau robuster gemacht.",
        "Infinite Scroll lädt toleranter weiter.",
        "Suchdialog räumt leere Filterzeilen besser auf."
      ]
    },
    {
      version: "0.1.27",
      items: [
        "XLSX-Vorschau als statische Tabelle ergänzt.",
        "DOCX-, EML-, LOG- und TXT-Vorschau verbessert."
      ]
    }
  ];

  function renderChangelog() {
    const root = document.getElementById("changelog");
    root.textContent = "";

    releases.forEach((release) => {
      const section = document.createElement("section");
      section.className = "release";

      const title = document.createElement("h3");
      title.textContent = `Version ${release.version}`;
      section.appendChild(title);

      const list = document.createElement("ul");
      release.items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
      });
      section.appendChild(list);
      root.appendChild(section);
    });
  }

  function renderHeader() {
    const eyebrow = document.getElementById("eyebrow");
    if (reason === "update") {
      eyebrow.textContent = previousVersion
        ? `Znuny Helper wurde von ${previousVersion} auf ${manifest.version} aktualisiert`
        : `Znuny Helper wurde auf ${manifest.version} aktualisiert`;
    } else {
      eyebrow.textContent = `Znuny Helper ${manifest.version} installiert`;
    }

    document.getElementById("version").textContent = `Version ${manifest.version}`;
  }

  renderHeader();
  renderChangelog();
})();
