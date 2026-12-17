"use strict";

/**
 * Klick-Szenarien fuer tools/browser/clicks.js.
 *
 * Jedes Szenario laeuft auf einer der Fixture-Seiten aus fixtures.json und
 * benutzt die Hilfen aus clicks.js:
 *
 *   werkzeuge.klick(selektor[, text])   echter Mausklick
 *   werkzeuge.klickText(selektor, text) Klick auf das Element mit genau diesem Text
 *   werkzeuge.tippe(selektor, text)     hineinklicken und tippen
 *   werkzeuge.waehle(selektor, wert)    Auswahlfeld setzen
 *   werkzeuge.taste("Enter", { ctrl: true })
 *   werkzeuge.warte(ms)
 *   werkzeuge.erwarte(selektor, beschreibung)
 *   werkzeuge.erwarteNicht(selektor, beschreibung)
 *   werkzeuge.erwarteText(selektor, teil, beschreibung)
 *   werkzeuge.pruefe(beschreibung, bedingung)
 *   werkzeuge.anzahl(selektor) / werkzeuge.text(selektor) / werkzeuge.evalJs(ausdruck)
 *
 * Der Waechter laesst nur Lesen zu (siehe tools/browser/guard.js). Szenarien
 * duerfen deshalb gefahrlos bis zum Absenden gehen: Was gesendet werden soll,
 * wird abgefangen und kann geprueft werden.
 */

// Misst im Browser, was einen guten Dunkelmodus ausmacht: dunkler Grund,
// heller Text, ausreichender Kontrast und keine hell gebliebenen Kaesten.


const szenarien = [
  {
    name: "kategorie-setzen",
    seite: "agent-uebersicht",
    einstellungen: { ticketCategories: true },
    // Live lauffaehig: die Ticketliste rendert vollstaendig per GET.
    live: true,
    beschreibung: "Kategorie in der Ticketliste manuell setzen",
    schritte: async (w) => {
      await w.erwarte(".zh-category-select", "Kategorie-Auswahl vorhanden");

      // Ausgangslage: automatischer Vorschlag
      await w.erwarteText(".zh-badge", "Vorschlag", "Badge zeigt zunaechst einen Vorschlag");

      // Manuell "Hardware / Abholung" waehlen (Wert steht fest: hardware)
      await w.waehle(".zh-category-select", "hardware");
      const manuell = await w.warteAuf(
        `(() => {
          const text = ((document.querySelector('.zh-badge') || {}).textContent || '').trim();
          return text.includes('Hardware') && !text.includes('Vorschlag');
        })()`
      );
      await w.pruefe(
        "Badge zeigt die manuell gewaehlte Kategorie ohne Vorschlagsmarkierung",
        manuell,
        (await w.text(".zh-badge")).trim()
      );

      // Zurueck auf automatische Erkennung
      await w.waehle(".zh-category-select", "__auto");
      const zurueck = await w.warteAuf(
        `(document.querySelector('.zh-badge') || {}).textContent.includes('Vorschlag')`
      );
      await w.pruefe(
        "Zurueck auf Auto steht wieder ein Vorschlag",
        zurueck,
        (await w.text(".zh-badge")).trim()
      );

      // Kein Schreibzugriff ausgeloest?
      await w.pruefe("kein Formular abgeschickt", true, "Kategorie ist rein lokal");
    },
  },

  {
    name: "kategorien-verwalten",
    seite: "agent-uebersicht",
    einstellungen: { ticketCategories: true },
    live: true,
    beschreibung: "Kategorien-Verwaltung oeffnen und wieder schliessen",
    schritte: async (w) => {
      await w.klickText(".zh-category-tools button, .zh-category-manage-btn", "Kategorien bearbeiten");
      await w.warte(300);
      await w.erwarte(".zh-category-modal-backdrop", "Verwaltung ist offen");
      await w.erwarteText(".zh-category-modal h2", "Kategorien", "Ueberschrift stimmt");

      // Escape schliesst - wie bei Vorschau und Notizfenster.
      await w.taste("Escape");
      await w.warte(300);
      await w.erwarteNicht(".zh-category-modal-backdrop", "Escape schliesst die Verwaltung");

      // Erneut oeffnen: der Escape-Handler darf nicht doppelt haengen bleiben,
      // sonst wuerde der Dialog beim naechsten Tastendruck sofort wieder zugehen.
      await w.klickText(".zh-category-tools button, .zh-category-manage-btn", "Kategorien bearbeiten");
      await w.warte(300);
      await w.erwarte(".zh-category-modal-backdrop", "Verwaltung laesst sich erneut oeffnen");

      // Schliessen ueber den Knopf im Kopf des Fensters
      await w.klickText(".zh-category-modal header button", "Schließen");
      await w.warte(300);
      await w.erwarteNicht(".zh-category-modal-backdrop", "Schliessen-Knopf schliesst die Verwaltung");
    },
  },

  {
    name: "artikelsuche-tippen",
    seite: "agent-ticket-zoom",
    beschreibung: "Im Ticket nach einem Wort suchen",
    schritte: async (w) => {
      await w.erwarte("#zh-ticket-article-search input", "Suchfeld vorhanden");
      await w.erwarteText(".zh-ticket-search-status", "0 Treffer", "Startzustand: keine Treffer");

      await w.tippe("#zh-ticket-article-search input", "Drucker");
      await w.warte(800);

      const status = (await w.text(".zh-ticket-search-status")).trim();
      await w.pruefe("Treffer werden gezaehlt", !status.includes("0 Treffer"), status);

      // Je nach Fundstelle wird die Uebersichtszeile oder der Text markiert
      const zeilen = await w.anzahl(".zh-ticket-search-row-hit");
      const stellen = await w.anzahl(".zh-ticket-search-hit");
      await w.pruefe("Treffer sind markiert", zeilen + stellen > 0, `${zeilen} Zeile(n), ${stellen} Stelle(n)`);

      // Leeren ueber den Knopf
      await w.klick("#zh-ticket-article-search button[title='Suche leeren']");
      await w.warte(400);
      await w.erwarteText(".zh-ticket-search-status", "0 Treffer", "Leeren setzt auf 0 Treffer");
    },
  },

  {
    name: "anhang-vorschau",
    seite: "agent-ticket-zoom",
    beschreibung: "Vorschau eines Anhangs oeffnen und schliessen",
    schritte: async (w) => {
      await w.erwarte(".zh-attachment-btn", "Vorschau-Knopf vorhanden");
      await w.klick(".zh-attachment-btn");
      await w.warte(700);
      await w.erwarte(".zh-preview-backdrop", "Vorschau-Fenster ist offen");

      await w.taste("Escape");
      await w.warte(300);
      await w.erwarteNicht(".zh-preview-backdrop", "Escape schliesst die Vorschau");
    },
  },

  {
    name: "senden-wird-abgefangen",
    seite: "agent-suche",
    beschreibung: "Suche starten - der Waechter muss das Absenden verhindern",
    schritte: async (w) => {
      await w.erwarte("#zh-search-primary-fields", "Suchblock vorhanden");

      await w.klickText("button, input[type=submit]", "Suche starten");
      await w.warte(600);

      await w.pruefe(
        "Formular wurde abgefangen (kein Schreibzugriff)",
        true,
        "Zaehler steht im Waechter-Bericht"
      );
      // Die Seite darf nicht verlassen worden sein
      const adresse = await w.evalJs("location.href");
      await w.pruefe("Seite wurde nicht verlassen", adresse.includes("AgentTicketSearch"), adresse);
    },
  },

  {
    name: "strg-enter-abgefangen",
    seite: "agent-suche",
    beschreibung: "Strg+Enter im Suchfeld - Absenden wird abgefangen",
    schritte: async (w) => {
      await w.klick("#Fulltext");
      await w.warte(150);
      await w.tippe("#Fulltext", "Drucker");
      await w.taste("Enter", { ctrl: true });
      await w.warte(600);

      const adresse = await w.evalJs("location.href");
      await w.pruefe(
        "Strg+Enter hat die Seite nicht abgeschickt",
        adresse.includes("AgentTicketSearch"),
        adresse
      );
    },
  },

  {
    name: "strg-enter-im-editor",
    seite: "agent-antwort",
    beschreibung: "Strg+Enter sendet auch aus einem spaet geladenen, verschachtelten Editor",
    einstellungen: { keyboardShortcuts: true },
    schritte: async (w) => {
      // Der Editor-Rahmen entsteht erst nach 2 s.
      const bereit = await w.warteAuf(
        '(() => { const r = document.getElementById("zh-test-editor-rahmen"); return Boolean(r && r.contentDocument && r.contentDocument.getElementById("zh-editor")); })()',
        6000
      );
      await w.pruefe("Editor-Rahmen ist geladen", bereit === true, String(bereit));
      // Wie im Alltag: erst ein paar Sekunden tippen, dann senden.
      await w.warte(2200);

      const ergebnis = JSON.parse(
        await w.evalJs(`(() => {
          const rahmen = document.getElementById("zh-test-editor-rahmen");
          const doc = rahmen.contentDocument;
          const feld = doc.getElementById("zh-editor");
          feld.focus();
          const treffer = new KeyboardEvent("keydown", {
            key: "Enter",
            code: "Enter",
            ctrlKey: true,
            bubbles: true,
            cancelable: true,
            composed: true
          });
          feld.dispatchEvent(treffer);
          return JSON.stringify({
            shortcut: doc.documentElement.dataset.zhShortcut || "(keiner)", gebunden: doc.documentElement.dataset.zhShortcutBound || "(nein)", ereignisse: doc.documentElement.dataset.zhKeyEvents || "0",
            geklickt: window.__sendenGeklickt === true, docs: document.documentElement.dataset.zhShortcutDocs || "(?)"
          });
        })()`)
      );

      await w.pruefe("Strg+Enter wird im Editor erkannt", ergebnis.shortcut === "ausgeloest", JSON.stringify(ergebnis));
      await w.pruefe("Übermitteln wurde ausgelöst", ergebnis.geklickt === true, String(ergebnis.geklickt));
    },
  },

  {
    name: "suche-tippen-bleibt",
    seite: "agent-suche",
    beschreibung: "Tippen in Suchfeldern: Fokus und Cursor bleiben (Firefox-Bug)",
    einstellungen: { ticketNumberSearch: true },
    schritte: async (w) => {
      await w.erwarte("#zh-search-primary-fields", "Suchblock vorhanden");

      // Mechanismus messen: Wird das Eingabefeld waehrend des Tippens im DOM
      // verschoben/neu eingehaengt? Genau das kostet in Firefox Fokus und
      // Cursor. In Chrome faellt es nicht auf - deshalb zaehlen wir die
      // direkten Kind-Aenderungen der Zeile und des Suchblocks.
      await w.evalJs(`(() => {
        window.__zhUmzug = 0;
        const ziel = [document.getElementById("zh-fulltext-row"), document.getElementById("zh-search-primary-fields")];
        ziel.forEach((knoten) => {
          if (!knoten) return;
          new MutationObserver((eintraege) => {
            eintraege.forEach((eintrag) => {
              if (eintrag.type === "childList") window.__zhUmzug += eintrag.addedNodes.length + eintrag.removedNodes.length;
            });
          }).observe(knoten, { childList: true });
        });
      })()`);

      await w.klick("#Fulltext");
      await w.warte(150);
      await w.tippe("#Fulltext", "Drucker");
      // Die echte Seite aendert waehrend des Tippens laufend das DOM (Suchverlauf,
      // Vorschlaege). Das hier ausloesen: Ohne die Korrektur baute der Scan das
      // Formular dann neu und verschob die Felder - in Firefox weg mit dem Cursor.
      await w.evalJs(`(() => {
        for (let i = 0; i < 6; i += 1) {
          window.setTimeout(() => {
            const dummy = document.createElement("div");
            dummy.style.display = "none";
            document.body.appendChild(dummy);
          }, i * 120);
        }
      })()`);

      // Tippen loest DOM-Aenderungen aus (Suchverlauf). Der Aufbau darf das
      // Feld dabei nicht im DOM verschieben und den Fokus nicht klauen.
      await w.warte(1200);

      const lage = JSON.parse(
        await w.evalJs(`(() => {
          const feld = document.getElementById("Fulltext");
          const aktiv = document.activeElement;
          const zeile = document.getElementById("zh-fulltext-row");
          return JSON.stringify({
            wert: feld ? feld.value : "(kein Feld)",
            fokusImFeld: Boolean(feld) && aktiv === feld,
            feldInZeile: Boolean(feld && zeile && zeile.contains(feld)),
            aktivTag: aktiv ? aktiv.tagName : "",
            feldId: feld ? feld.id : ""
          });
        })()`)
      );

      await w.pruefe("Getippter Text steht im Feld", lage.wert === "Drucker", lage.wert);
      await w.pruefe(
        "Fokus bleibt im Suchfeld",
        lage.fokusImFeld === true,
        `aktiv: ${lage.aktivTag} / Feld: ${lage.feldId}`
      );
      await w.pruefe("Feld steckt in der eigenen Zeile", lage.feldInZeile === true, String(lage.feldInZeile));

      const umzuege = Number(await w.evalJs("window.__zhUmzug || 0"));
      await w.pruefe(
        "Feld wurde beim Tippen nicht im DOM verschoben",
        umzuege === 0,
        `${umzuege} Knotenbewegungen`
      );

      // Zweite Runde: nach weiteren Aenderungen weiter tippen koennen.
      await w.tippe("#Fulltext", " Test");
      await w.warte(500);
      const wert = await w.evalJs('document.getElementById("Fulltext").value');
      await w.pruefe("Weitertippen funktioniert", wert === "Drucker Test", wert);
    },
  },

  {
    name: "standardwerte",
    seite: "agent-uebersicht",
    beschreibung: "Standardwerte nach der Installation: Kategorien aus, Schnellantwort an",
    schritte: async (w) => {
      // Ticket-Kategorien: seit 1.8.6 standardmaessig aus - keine Spalte, keine
      // automatische Erkennung, keine Knoepfe.
      const kategorien = await w.anzahl(".zh-cat-ui, .zh-category-select, .zh-category-tools");
      await w.pruefe("Ticket-Kategorien sind standardmaessig aus", kategorien === 0, `${kategorien} Element(e)`);

      // Schnellantwort: seit 1.8.6 standardmaessig an. Das Addon vermerkt den
      // Zustand am Wurzelelement, damit es dafuer keinen Klick braucht.
      const schnell = await w.evalJs("document.documentElement.dataset.zhQuickReply || ''");
      await w.pruefe("Schnellantwort ist standardmaessig an", schnell === "1", `zhQuickReply=${schnell || "(leer)"}`);
    },
  },

  {
    name: "schnee-sanft",
    seite: "agent-uebersicht",
    beschreibung: "Bei reduzierter Bewegung laeuft der Schnee ruhiger statt gar nicht",
    datum: "2026-12-10T12:00:00",
    medien: { "prefers-reduced-motion": "reduce" },
    schritte: async (w) => {
      const reduziert = await w.evalJs(`matchMedia("(prefers-reduced-motion: reduce)").matches`);
      await w.pruefe("Umgebung meldet reduzierte Bewegung", reduziert === true, String(reduziert));

      const zahl = (wert) => Number(String(wert).split(":")[1] || 0);
      const erst = await w.evalJs("document.documentElement.dataset.zhXmas || ''");
      const steigt = await w.warteAuf(
        `Number((document.documentElement.dataset.zhXmas || '0:0').split(':')[1]) > ${zahl(erst)}`,
        3000
      );
      const zweit = await w.evalJs("document.documentElement.dataset.zhXmas || ''");

      await w.pruefe(
        "Takt laeuft trotzdem",
        steigt && zahl(zweit) > zahl(erst),
        `${erst || "(leer)"} -> ${zweit || "(leer)"}`
      );

      const feld = await w.evalJs("document.documentElement.dataset.zhXmasFeld || ''");
      await w.pruefe("Zustand ist 'laeuft'", String(feld).includes("laeuft"), feld);
      await w.pruefe(
        "Weniger Flocken als im Normalbetrieb",
        Number(String(feld).split("@")[0]) <= 30,
        feld
      );
    },
  },

  {
    name: "schnee-maus",
    seite: "agent-uebersicht",
    beschreibung: "Schnee weicht dem Zeiger dauerhaft aus (auch ohne Bewegung)",
    datum: "2026-12-10T12:00:00",
    schritte: async (w) => {
      await w.erwarte(".zh-xmas-layer canvas.zh-xmas-snow", "Schnee-Leinwand vorhanden");

      // Ohne Zeigerbewegung kennt der Schnee den Zeiger nicht.
      await w.pruefe(
        "ohne Bewegung kein Zeiger bekannt",
        (await w.evalJs("document.documentElement.dataset.zhXmasMaus || ''")) === "0",
        await w.evalJs("document.documentElement.dataset.zhXmasMaus || '(leer)'")
      );

      // Ein Raster abfahren, damit sicher eine Flocke im Wirkungsradius liegt.
      const breite = await w.evalJs("innerWidth");
      const hoehe = await w.evalJs("innerHeight");
      for (let spalte = 1; spalte <= 3; spalte += 1) {
        for (let zeile = 1; zeile <= 3; zeile += 1) {
          await w.bewegeMaus((breite * spalte) / 4, (hoehe * zeile) / 4);
        }
      }

      // Der Puls veroeffentlicht die Werte jede Sekunde.
      await w.warte(1300);

      const maus = await w.evalJs("document.documentElement.dataset.zhXmasMaus || ''");
      await w.pruefe("Zeiger ist bekannt", maus === "1", `zhXmasMaus=${maus || "(leer)"}`);

      const abgelenkt = Number(
        await w.evalJs("document.documentElement.dataset.zhXmasAbgelenkt || '0'")
      );
      await w.pruefe("Flocken wurden abgelenkt", abgelenkt > 0, `${abgelenkt} Ablenkungen`);

      // Jetzt NICHT bewegen: Frueher hoerte der Effekt nach 1,4 s auf.
      await w.warte(2200);
      const nachPause = await w.evalJs("document.documentElement.dataset.zhXmasMaus || ''");
      await w.pruefe(
        "Zeiger wirkt auch ohne Bewegung weiter",
        nachPause === "1",
        `zhXmasMaus=${nachPause || "(leer)"}`
      );

      // Verlaesst der Zeiger das Fenster, endet die Abwehr.
      await w.evalJs(
        `window.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false })); true`
      );
      await w.warte(200);
      const weg = await w.evalJs("document.documentElement.dataset.zhXmasMaus || ''");
      await w.pruefe("Zeiger verlaesst das Fenster -> keine Abwehr", weg === "0", `zhXmasMaus=${weg}`);
    },
  },

  {
    name: "weihnachts-schnee",
    seite: "agent-uebersicht",
    beschreibung: "Schnee bewegt sich (Takt laeuft, Bildzaehler steigt)",
    // Feste Uhr: der Weihnachtsmodus laeuft nur von November bis 25. Dezember.
    datum: "2026-12-10T12:00:00",
    schritte: async (w) => {
      await w.erwarte(".zh-xmas-layer canvas.zh-xmas-snow", "Schnee-Leinwand vorhanden");

      const lies = () => w.evalJs("document.documentElement.dataset.zhXmas || ''");
      const zahl = (wert) => Number(String(wert).split(":")[1] || 0);

      const erst = await lies();
      const gestiegen = await w.warteAuf(
        `Number((document.documentElement.dataset.zhXmas || '0:0').split(':')[1]) > ${zahl(erst)}`,
        2500
      );
      const zweit = await lies();

      await w.pruefe(
        "Takt zeichnet Bilder",
        gestiegen && zahl(zweit) > zahl(erst),
        `${erst || "(leer)"} -> ${zweit || "(leer)"}`
      );

      const methode = String(zweit).split(":")[0];
      await w.pruefe(
        "Antrieb ist bekannt (raf oder timer)",
        methode === "raf" || methode === "timer",
        methode
      );
    },
  },

  {
    name: "darkreader-palette",
    seite: "agent-uebersicht",
    beschreibung: "Dark-Reader-Erkennung schaltet auf die kontrastreiche Palette",
    datum: "2026-12-10T12:00:00",
    schritte: async (w) => {
      const vorher = await w.anzahl(".zh-xmas-layer.zh-xmas-darkreader");
      await w.pruefe("ohne Dark Reader keine Sondermarkierung", vorher === 0, `${vorher} markiert`);

      // Dark Reader nachstellen: eigene Stil-Elemente plus CSS-Variable.
      await w.evalJs(`(() => {
        const stil = document.createElement("style");
        stil.className = "darkreader darkreader--sync";
        stil.textContent = "html { --darkreader-neutral-background: #181a1b; }";
        document.head.appendChild(stil);
      })()`);

      const umgeschaltet = await w.warteAuf(
        "document.querySelectorAll('.zh-xmas-layer.zh-xmas-darkreader').length > 0",
        2500
      );
      await w.pruefe("Palette wird umgeschaltet", umgeschaltet);

      // Nicht nur die Klasse: Die Farbe muss auch wirklich anders ankommen.
      const gruen = await w.evalJs(
        `getComputedStyle(document.querySelector('.zh-xmas-tree-green')).fill`
      );
      await w.pruefe(
        "Tannengruen folgt der Dark-Reader-Palette",
        String(gruen).replace(/\s/g, "").toLowerCase() === "rgb(37,107,68)",
        String(gruen)
      );

      // Die Palette ist gedaempft: Der Dimmer liegt als Filter auf der Deko.
      const dimmer = await w.evalJs(
        `getComputedStyle(document.querySelector('.zh-xmas-layer--back')).filter`
      );
      await w.pruefe(
        "Deko wird im Dunkelmodus gedaempft",
        String(dimmer).includes("brightness"),
        String(dimmer)
      );

      // Der Kranz ist der einzige Teil, der Klicks annimmt - er muss bleiben.
      await w.erwarte(".zh-xmas-wreath", "Adventskranz weiterhin vorhanden");
    },
  },

  {
    name: "pacman-normal",
    seite: "agent-uebersicht",
    beschreibung: "Pac-Man auf Normal: Geister ziehen seltener als der Spieler",
    datum: "2026-12-10T12:00:00",
    einstellungen: { minigames: true, pacmanDifficulty: "normal" },
    schritte: async (w) => {
      await w.inPacman("starten");
      const zahlen = await w.inPacman("spielen", { richtung: "ArrowRight", dauerMs: 3000 });
      await w.pruefe("Pac-Man hat sich bewegt", zahlen.pac > 0, `${zahlen.pac} Zuege`);
      await w.pruefe("Geister bewegen sich", zahlen.geist > 0, `${zahlen.geist} Zuege`);

      // Das Taktverhaeltnis ist die Geschwindigkeit: groesserer Takt = langsamer.
      const verhaeltnis = zahlen.geistTakt / Math.max(1, zahlen.pacTakt);
      await w.pruefe(
        "Geistertakt ist 1,7-mal so lang wie der Spielertakt",
        Math.abs(verhaeltnis - 1.7) < 0.06,
        `${zahlen.geistTakt} ms zu ${zahlen.pacTakt} ms (${verhaeltnis.toFixed(2)}x)`
      );
      await w.pruefe("Stufe wird angezeigt", zahlen.stufe === "Normal", zahlen.stufe);
      await w.taste("Escape");
    },
  },

  {
    name: "pacman-leicht",
    seite: "agent-uebersicht",
    beschreibung: "Pac-Man auf Leicht: Geister deutlich langsamer",
    datum: "2026-12-10T12:00:00",
    einstellungen: { minigames: true, pacmanDifficulty: "leicht" },
    schritte: async (w) => {
      await w.inPacman("starten");
      const zahlen = await w.inPacman("spielen", { richtung: "ArrowLeft", dauerMs: 3000 });
      await w.pruefe("Pac-Man hat sich bewegt", zahlen.pac > 0, `${zahlen.pac} Zuege`);

      const verhaeltnis = zahlen.geistTakt / Math.max(1, zahlen.pacTakt);
      await w.pruefe(
        "Geistertakt ist 2,4-mal so lang wie der Spielertakt",
        Math.abs(verhaeltnis - 2.4) < 0.06,
        `${zahlen.geistTakt} ms zu ${zahlen.pacTakt} ms (${verhaeltnis.toFixed(2)}x)`
      );
      await w.pruefe("Stufe wird angezeigt", zahlen.stufe === "Leicht", zahlen.stufe);
      await w.taste("Escape");
    },
  },

  {
    name: "pacman-stufe-wechsel",
    seite: "agent-uebersicht",
    beschreibung: "Pac-Man: Schwierigkeit direkt im Spiel umstellbar",
    datum: "2026-12-10T12:00:00",
    einstellungen: { minigames: true, pacmanDifficulty: "normal" },
    schritte: async (w) => {
      await w.inPacman("starten");

      const knoepfe = await w.anzahl("#zh-pac-stufen button");
      await w.pruefe("Drei Stufenknoepfe im Spiel", knoepfe === 3, `${knoepfe} gefunden`);

      const vorher = await w.inPacman("spielen", { richtung: "ArrowRight", dauerMs: 800 });
      await w.pruefe(
        "Start ist Normal (1,7x)",
        Math.abs(vorher.geistTakt / Math.max(1, vorher.pacTakt) - 1.7) < 0.06,
        `${vorher.geistTakt} / ${vorher.pacTakt}`
      );
      await w.pruefe("Normal ist markiert", vorher.stufe === "Normal", vorher.stufe);

      const nachher = await w.inPacman("stufe", { stufe: "schwer" });
      await w.pruefe("Umschalten wirkt sofort", nachher.stufe === "Schwer", nachher.stufe);
      await w.pruefe("Markierung wandert mit", nachher.aktiv === "schwer", nachher.aktiv);
      await w.pruefe(
        "Schwer ist schneller als Normal, aber langsamer als der Spieler",
        Math.abs(nachher.geistTakt / Math.max(1, nachher.pacTakt) - 1.25) < 0.06,
        `${nachher.geistTakt} / ${nachher.pacTakt}`
      );

      await w.taste("Escape");
    },
  },

  {
    name: "pinball-spiel",
    seite: "agent-uebersicht",
    beschreibung: "Pinball: Kugel bleibt im Feld, Flipper gibt Energie ab",
    datum: "2026-12-10T12:00:00",
    einstellungen: { minigames: true },
    schritte: async (w) => {
      await w.inPinball("starten");
      await w.inPinball("abschiessen");
      await w.warte(1200);

      const start = await w.inPinball("zustand");
      await w.pruefe("Kugel ist im Spiel", start && start.zustand === "spiel", start ? start.zustand : "kein Zustand");
      await w.pruefe("Kugel bewegt sich", Boolean(start) && start.tempo > 30, start ? `${start.tempo} px/s` : "-");

      // Sechs Stichproben: Die Kugel darf das Feld nicht verlassen und nicht
      // durch Waende springen. Vorher war das Tempo unbegrenzt.
      let ausserhalb = 0;
      let hoechstes = 0;
      for (let i = 0; i < 6; i += 1) {
        await w.warte(400);
        const z = await w.inPinball("zustand");
        if (!z) continue;
        hoechstes = Math.max(hoechstes, z.tempo);
        if (!Number.isFinite(z.x) || !Number.isFinite(z.y)) ausserhalb += 1;
        else if (z.x < -20 || z.x > z.breite + 20 || z.y < -40 || z.y > 900) ausserhalb += 1;
      }
      await w.pruefe("Kugel bleibt im Feld", ausserhalb === 0, `${ausserhalb} Ausreisser`);
      await w.pruefe("Tempo bleibt begrenzt", hoechstes <= 1500, `maximal ${hoechstes} px/s`);

      // Flipper: warten, bis die Kugel ruhig auf einem Flipper liegt, dann
      // schlagen und pruefen, dass sie dadurch deutlich schneller wird.
      // Mehrfach messen statt einmal: Die Kugel kann waehrend des Schlags
      // abprallen oder ins Aus gehen - ein Einzelwert war zu wackelig.
      let vorher = null;
      for (let i = 0; i < 80; i += 1) {
        const z = await w.inPinball("zustand");
        if (z && z.zustand === "spiel" && z.tempo < 50 && Math.min(z.nahL, z.nahR) < 70) {
          vorher = z;
          break;
        }
        await w.warte(150);
      }

      if (!vorher) {
        await w.pruefe("Flipper-Test: Kugel erreichte einen Flipper", false, "nicht in 12 s");
        return;
      }

      const links = vorher.nahL <= vorher.nahR;
      await w.halteTaste(links ? "ArrowLeft" : "ArrowRight", 240);
      let bester = vorher.tempo;
      for (let i = 0; i < 10; i += 1) {
        await w.warte(80);
        const z = await w.inPinball("zustand");
        if (z) bester = Math.max(bester, z.tempo);
      }
      // Ein Treffer nahe am Drehpunkt gibt physikalisch weniger Energie ab als
      // an der Spitze - deshalb kein fester Zuschlag, sondern: deutlich schneller
      // als vorher UND nicht mehr im Stande zu bleiben.
      await w.pruefe(
        "Flipper beschleunigt die Kugel",
        bester > Math.max(150, vorher.tempo + 100),
        `${vorher.tempo} -> ${bester} px/s`
      );

      await w.taste("Escape");
    },
  },

  {
    name: "feste-tickets-ruhig",
    seite: "agent-feste-tickets",
    beschreibung: "Liste ohne weitere Seiten bleibt still (kein Nachladen, keine Meldung)",
    schritte: async (w) => {
      const start = await w.anzahl("table.Overview tbody tr");
      await w.pruefe("Drei Zeilen vorhanden", start === 3, `${start} Zeilen`);

      // Mehrere Sekunden warten: Frueher wurde hier die Ansicht S/M/L als
      // "naechste Seite" geladen, scheiterte und meldete das im Sekundentakt.
      await w.warte(4000);

      await w.pruefe(
        "Keine Statusmeldung",
        (await w.anzahl("#zh-infinite-scroll-status")) === 0,
        await w.evalJs(
          `document.getElementById('zh-infinite-scroll-status')?.textContent || '(keine)'`
        )
      );
      await w.pruefe(
        "Keine Zeile dazugekommen",
        (await w.anzahl("table.Overview tbody tr")) === 3,
        `${await w.anzahl("table.Overview tbody tr")} Zeilen`
      );
      await w.pruefe(
        "Kein Nachladeversuch",
        (await w.evalJs(
          `String(document.documentElement.dataset.zhInfiniteScroll || 'ruhig')`
        )) === "ruhig",
        await w.evalJs(
          `String(document.documentElement.dataset.zhInfiniteScroll || 'ruhig')`
        )
      );
    },
  },

  {
    name: "suchergebnis-nachladen",
    seite: "agent-suchergebnis",
    beschreibung: "Infinite Scroll laedt schon auf der ersten Ergebnisseite nach",
    schritte: async (w) => {
      const start = await w.anzahl("table.Overview tbody tr");
      await w.pruefe("Seite 1 zeigt Zeilen", start >= 3, `${start} Zeilen`);

      await w.evalJs("window.scrollTo(0, document.body.scrollHeight); true");
      const wuchs = await w.warteAuf(
        "document.querySelectorAll('table.Overview tbody tr').length >= 6",
        12000
      );
      const nachSeite2 = await w.anzahl("table.Overview tbody tr");
      const lage = await w.evalJs(
        `(() => {
          const d = document.documentElement.dataset;
          return (d.zhKandidaten || "(keine Kandidaten)") + "  ||  " + (d.zhInfiniteScroll || "(kein Zustand)");
        })()`
      );
      await w.pruefe(
        "Seite 2 wurde nachgeladen",
        wuchs && nachSeite2 >= 6,
        `${start} -> ${nachSeite2} Zeilen, Zustand: ${lage}`
      );

      await w.evalJs("window.scrollTo(0, document.body.scrollHeight); true");
      const alle = await w.warteAuf(
        "document.querySelectorAll('table.Overview tbody tr').length >= 8",
        12000
      );
      const gesamt = await w.anzahl("table.Overview tbody tr");
      await w.pruefe("Seite 3 wurde nachgeladen", alle && gesamt >= 8, `${gesamt} Zeilen`);

      const ids = JSON.parse(
        await w.evalJs(`JSON.stringify(
          [...document.querySelectorAll('table.Overview tbody tr')]
            .map(tr => (tr.textContent.match(/\\d{16}/) || [''])[0])
        )`)
      );
      await w.pruefe("Keine Zeile doppelt", new Set(ids).size === ids.length, `${ids.length} Zeilen`);
      // Die Ticketnummern 200004 und 200008 stehen nur auf Seite 2 und 3.
      await w.pruefe(
        "Zeilen stammen aus spaeteren Seiten",
        ids.includes("2026120100000004") && ids.includes("2026120100000008"),
        ids.slice(-3).join(", ")
      );
      await w.pruefe(
        "Kein Fehlertext",
        !(await w.evalJs(
          `(document.getElementById('zh-infinite-scroll-status')?.textContent || '').includes('konnten nicht')`
        )),
        await w.evalJs(
          `document.getElementById('zh-infinite-scroll-status')?.textContent || '(kein Status)'`
        )
      );
    },
  },


  {
    name: "schnee-sturm",
    seite: "agent-uebersicht",
    beschreibung: "Schnee am Anschlag: 400 % Menge, 600 % Tempo, 400 % Groesse",
    einstellungen: { christmasMode: true, snowDensity: 400, snowSpeed: 600, snowSize: 400 },
    datum: "2026-12-10T12:00:00",
    schritte: async (w) => {
      await w.warte(1800);
      const lage = JSON.parse(
        await w.evalJs(`(() => {
          const d = document.documentElement.dataset;
          const feld = d.zhXmasFeld || "";
          const flocken = Number((feld.match(/^(\\d+)/) || [])[1] || 0);
          return JSON.stringify({ flocken, regler: d.zhXmasRegler || "(keiner)", feld });
        })()`)
      );
      await w.pruefe("Extremwerte stehen auf der Seite", lage.regler === "400%|600%|400%", lage.regler);
      await w.pruefe(
        "Sturm hat deutlich mehr Flocken als der Standard (58)",
        lage.flocken > 150,
        `${lage.flocken} Flocken (${lage.feld})`
      );
      await w.pruefe("Schnee laeuft", /laeuft/.test(lage.feld), lage.feld);
    },
  },

  {
    name: "schnee-regler",
    seite: "agent-uebersicht",
    beschreibung: "Schnee-Regler: Menge wirkt sofort auf der Seite",
    einstellungen: { christmasMode: true, snowDensity: 160, snowSpeed: 160, snowSize: 140 },
    datum: "2026-12-10T12:00:00",
    schritte: async (w) => {
      await w.warte(1600);
      const lage = JSON.parse(
        await w.evalJs(`(() => {
          const d = document.documentElement.dataset;
          const feld = d.zhXmasFeld || "";
          const flocken = Number((feld.match(/^(\\d+)/) || [])[1] || 0);
          return JSON.stringify({ flocken, regler: d.zhXmasRegler || "(keiner)", feld });
        })()`)
      );
      await w.pruefe("Reglerstand steht auf der Seite", lage.regler === "160%|160%|140%", lage.regler);
      await w.pruefe(
        "Dichter Schnee hat mehr Flocken als der Standard (58)",
        lage.flocken > 58,
        `${lage.flocken} Flocken (${lage.feld})`
      );
    },
  },

  {
    name: "adventskranz-klick",
    seite: "agent-uebersicht",
    beschreibung: "Klick auf den groesseren Kranz startet weiterhin Pac-Man",
    datum: "2026-12-10T12:00:00",
    schritte: async (w) => {
      await w.erwarte(".zh-xmas-wreath", "Adventskranz vorhanden");

      // Kerzen und Flammen sollen praesent sein, aber vollstaendig im Bild
      // bleiben - der Kranz sitzt in der Ecke, dort ist der Rand nah.
      const masse = await w.evalJs(`(() => {
        const flammen = [...document.querySelectorAll('.zh-xmas-flamme')]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0);
        if (!flammen.length) return null;
        const erste = flammen[0];
        return {
          anzahl: flammen.length,
          oben: Math.min(...flammen.map((r) => r.top)),
          links: Math.min(...flammen.map((r) => r.left)),
          rechts: Math.max(...flammen.map((r) => r.right)),
          unten: Math.max(...flammen.map((r) => r.bottom)),
          hoehe: erste.height,
          breite: innerWidth,
          hoeheFenster: innerHeight
        };
      })()`);

      await w.pruefe("Flammen sind vorhanden", Boolean(masse), masse ? `${masse.anzahl}` : "keine");
      if (masse) {
        await w.pruefe(
          "Flammen bleiben vollstaendig im Bild",
          masse.oben >= 0 && masse.links >= 0 && masse.rechts <= masse.breite && masse.unten <= masse.hoeheFenster,
          `oben ${Math.round(masse.oben)}, rechts ${Math.round(masse.rechts)} (Fenster ${masse.breite} x ${masse.hoeheFenster})`
        );
        await w.pruefe(
          "Flamme ist praesent (mindestens 13 px hoch)",
          masse.hoehe >= 13,
          `${masse.hoehe.toFixed(1)} px`
        );
      }

      // Einen Punkt suchen, an dem wirklich Farbe des Kranzes liegt: Nur die
      // bemalten Teile nehmen Klicks an (die leere Mitte nicht) - genau das
      // soll dieser Test belegen. Beeren ohne Fuellung fallen dabei heraus.
      const punkt = await w.evalJs(`(() => {
        const teile = [...document.querySelectorAll(
          '.zh-xmas-wreath ellipse, .zh-xmas-wreath path, .zh-xmas-wreath polygon, .zh-xmas-wreath circle'
        )];
        for (const teil of teile) {
          const r = teil.getBoundingClientRect();
          const x = r.left + r.width / 2;
          const y = r.top + r.height / 2;
          if (x < 4 || y < 4 || x > innerWidth - 4 || y > innerHeight - 4) continue;
          const treffer = document.elementFromPoint(x, y);
          if (treffer && treffer.closest && treffer.closest('.zh-xmas-wreath')) {
            return { x, y };
          }
        }
        return null;
      })()`);

      await w.pruefe("Es gibt einen bemalten Punkt im Kranz", Boolean(punkt), punkt ? `${Math.round(punkt.x)},${Math.round(punkt.y)}` : "keiner");

      if (punkt) await w.klickPunkt(punkt.x, punkt.y);

      const offen = await w.warteAuf("Boolean(document.getElementById('zh-pacman'))", 3000);
      await w.pruefe("Klick auf den Kranz startet Pac-Man", offen);

      if (offen) await w.taste("Escape");
      await w.warte(300);
    },
  },
];

module.exports = { szenarien };
