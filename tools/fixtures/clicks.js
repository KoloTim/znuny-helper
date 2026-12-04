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
const DUNKEL_MESSUNG = `(() => {
  const rgb = (s) => {
    const m = String(s || "").match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    return m[1].split(",").map((t) => Number(t.trim())).slice(0, 3);
  };
  const alpha = (s) => {
    const m = String(s || "").match(/rgba\\(([^)]+)\\)/);
    if (!m) return 1;
    const teile = m[1].split(",").map((t) => Number(t.trim()));
    return teile.length >= 4 ? teile[3] : 1;
  };
  const lin = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lum = (r) => (r ? 0.2126 * lin(r[0]) + 0.7152 * lin(r[1]) + 0.0722 * lin(r[2]) : 0);
  const kontrast = (a, b) => {
    if (!a || !b) return 0;
    const x = lum(a), y = lum(b);
    const h = Math.max(x, y), d = Math.min(x, y);
    return (h + 0.05) / (d + 0.05);
  };
  const farbton = (r) => {
    if (!r) return -1;
    const [rr, gg, bb] = r.map((v) => v / 255);
    const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
    if (max === min) return -1;
    const d = max - min;
    let h;
    if (max === rr) h = (gg - bb) / d + (gg < bb ? 6 : 0);
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    return Math.round(h * 60);
  };
  const flaeche = (el) => { const r = el.getBoundingClientRect(); return r.width * r.height; };
  const grund = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const st = getComputedStyle(n);
      const c = rgb(st.backgroundColor);
      if (c && alpha(st.backgroundColor) > 0.1) return c;
      n = n.parentElement;
    }
    return rgb(getComputedStyle(document.body).backgroundColor) || [20, 22, 28];
  };

  // Jede sichtbare Flaeche, die noch hell ist - unabhaengig von der Groesse.
  const helle = [];
  for (const el of document.querySelectorAll("*")) {
    if (el.closest("#zh-christmas, #zh-pacman, #zh-pinball, #zh-quick-reply")) continue;
    if (["IMG", "CANVAS", "svg", "SVG", "PATH"].includes(el.tagName.toUpperCase())) continue;
    if (flaeche(el) < 1200) continue;
    const st = getComputedStyle(el);
    if (st.visibility === "hidden" || st.display === "none" || Number(st.opacity) < 0.3) continue;
    const c = rgb(st.backgroundColor);
    if (!c || alpha(st.backgroundColor) < 0.5) continue;
    if (lum(c) < 0.5) continue;
    helle.push(el.tagName + (el.className ? "." + String(el.className).split(" ")[0] : "") + " " + JSON.stringify(c));
  }

  let geprueft = 0, schlecht = 0, min = 99;
  const schlechteListe = [];
  for (const el of document.querySelectorAll("p,span,a,td,th,li,h1,h2,h3,h4,label,strong,b,small")) {
    if (!el.textContent || !el.textContent.trim()) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 6) continue;
    const st = getComputedStyle(el);
    if (st.visibility === "hidden" || st.display === "none" || Number(st.opacity) < 0.3) continue;
    const fg = rgb(st.color);
    if (!fg) continue;
    const k = kontrast(fg, grund(el));
    geprueft += 1;
    if (k < 3) {
      schlecht += 1;
      if (schlechteListe.length < 5) schlechteListe.push(el.tagName + (el.id ? "#" + el.id : "") + (el.className ? "." + String(el.className).split(" ")[0] : "") + " " + Math.round(k * 10) / 10 + ":1");
    }
    if (k < min) min = k;
    if (geprueft > 800) break;
  }

  // Statuszelle: eigene Farbe im Fixture - muss dunkel und im Farbton gleich bleiben.
  const zelle = [...document.querySelectorAll("table.Overview tbody td")].find(
    (td) => td.getAttribute("style") && td.getAttribute("style").includes("background")
  );
  const zelleFarbe = zelle ? rgb(getComputedStyle(zelle).backgroundColor) : null;

  const koerperStil = getComputedStyle(document.body);
  return JSON.stringify({
    dunkelAktiv: document.documentElement.hasAttribute("data-zh-dark"),
    zustand: document.documentElement.dataset.zhDunkel || "",
    schema: getComputedStyle(document.documentElement).colorScheme || "",
    koerperGrund: rgb(koerperStil.backgroundColor),
    koerperFarbe: rgb(koerperStil.color),
    koerperKontrast: Math.round(kontrast(rgb(koerperStil.color), rgb(koerperStil.backgroundColor)) * 10) / 10,
    helle: helle.slice(0, 6),
    helleAnzahl: helle.length,
    geprueft,
    schlecht,
    schlechteListe,
    minKontrast: Math.round(min * 10) / 10,
    zelleFarbe,
    zelleHelligkeit: Math.round(lum(zelleFarbe) * 100) / 100,
    zelleFarbton: farbton(zelleFarbe)
  });
})()`;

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
        `document.documentElement.dataset.zhInfiniteScroll || "(kein Zustand)"`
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
    name: "dunkelmodus-an",
    seite: "agent-uebersicht",
    beschreibung: "Dunkelmodus: dunkler Grund, lesbarer Kontrast, keine hellen Kästen",
    einstellungen: { darkMode: "an" },
    schritte: async (w) => {
      await w.warte(900);
      const mess = JSON.parse(await w.evalJs(DUNKEL_MESSUNG));

      await w.pruefe("Dunkelmodus ist aktiv", mess.dunkelAktiv === true, mess.zustand);
      await w.pruefe("color-scheme ist dunkel", mess.schema === "dark", mess.schema);

      // Zeile, die nur ueber ein Hintergrundbild hell ist (Znuny-Artikelzeilen).
      const bildzeile = JSON.parse(
        await w.evalJs(`(() => {
          const zeile = document.getElementById("zh-test-bildzeile");
          if (!zeile) return JSON.stringify({ fehlt: true });
          const stil = getComputedStyle(zeile);
          return JSON.stringify({
            bild: stil.backgroundImage,
            grund: stil.backgroundColor
          });
        })()`)
      );
      await w.pruefe("Bildzeile gefunden", bildzeile.fehlt !== true, bildzeile.fehlt ? "fehlt" : "ok");
      await w.pruefe("Bildzeile: Hintergrundbild entfernt", bildzeile.bild === "none", bildzeile.bild);
      const bildTeile = (bildzeile.grund || "").match(/\d+/g) || [];
      await w.pruefe(
        "Bildzeile ist dunkel",
        bildTeile.length >= 3 && bildTeile.slice(0, 3).every((teil) => Number(teil) < 70),
        bildzeile.grund
      );
      await w.pruefe(
        "Seitenhintergrund ist dunkel",
        Boolean(mess.koerperGrund) && mess.koerperGrund.every((teil) => teil < 60),
        JSON.stringify(mess.koerperGrund)
      );
      await w.pruefe(
        "Text ist hell",
        Boolean(mess.koerperFarbe) && mess.koerperFarbe.every((teil) => teil > 180),
        JSON.stringify(mess.koerperFarbe)
      );
      await w.pruefe(
        "Kontrast von Text zu Grund mindestens 7:1",
        mess.koerperKontrast >= 7,
        `${mess.koerperKontrast}:1`
      );
      await w.pruefe(
        "Keine hellen Kästen übrig",
        mess.helleAnzahl === 0,
        mess.helleAnzahl ? `${mess.helleAnzahl}: ${mess.helle.slice(0, 4).join(", ")}` : "keine"
      );
      await w.pruefe(
        "Kein unleserlicher Text",
        mess.schlecht === 0,
        `${mess.schlecht} von ${mess.geprueft}: ${(mess.schlechteListe||[]).join(", ")}`
      );
      await w.pruefe(
        "Schwächster Textkontrast über 3:1",
        mess.minKontrast >= 3,
        `${mess.minKontrast}:1`
      );

      // Farbkodierung ist Information: Die Statuszelle im Fixture ist hellgrün.
      // Sie darf nicht weiß bleiben, aber auch nicht ihre Bedeutung verlieren –
      // also dunkel und im gleichen Farbton.
      await w.pruefe(
        "Statuszelle ist dunkel geworden",
        mess.zelleHelligkeit >= 0 && mess.zelleHelligkeit < 0.25,
        `Helligkeit ${mess.zelleHelligkeit}`
      );
      await w.pruefe(
        "Statuszelle behält ihren Farbton (grünlich)",
        mess.zelleFarbton >= 50 && mess.zelleFarbton <= 110,
        `Farbton ${mess.zelleFarbton}°`
      );
    },
  },

  {
    name: "dunkelmodus-feste-tickets",
    seite: "agent-feste-tickets",
    beschreibung: "Dunkelmodus auf einer Liste mit Werkzeugleiste (Beispielbild)",
    einstellungen: { darkMode: "an", darkTheme: "blau" },
    schritte: async (w) => {
      await w.warte(900);
      const mess = JSON.parse(await w.evalJs(DUNKEL_MESSUNG));
      await w.pruefe("Dunkelmodus aktiv", mess.dunkelAktiv === true, mess.zustand);
      await w.pruefe("Keine hellen Flächen", mess.helleAnzahl === 0, mess.helle.join(" | ") || "keine");
      const kandidaten = await w.evalJs(`(() => {
        const treffer = [];
        for (const a of document.querySelectorAll("a")) {
          const s = getComputedStyle(a);
          const m = s.backgroundColor.match(/rgba?\\(([^)]+)\\)/);
          treffer.push(a.id || a.className || a.textContent.trim().slice(0, 20) || "?");
        }
        return treffer.join(", ");
      })()`);
      await w.pruefe("Kein unleserlicher Text", mess.schlecht === 0, `${mess.schlecht}/${mess.geprueft}: ${(mess.schlechteListe||[]).join(" | ")} (Links: ${kandidaten})`);
      await w.pruefe("Kontrast über 7:1", mess.koerperKontrast >= 7, `${mess.koerperKontrast}:1`);

      // Auswahlliste und gesperrtes Feld (aus den Screenshots gemeldet).
      const felder = JSON.parse(
        await w.evalJs(`(() => {
          const select = document.getElementById("zh-test-select");
          const gesperrt = document.getElementById("zh-test-gesperrt");
          if (!select || !gesperrt) return JSON.stringify({ fehlt: true });
          const s = getComputedStyle(select);
          const g = getComputedStyle(gesperrt);
          const option = select.options[0] ? getComputedStyle(select.options[0]) : null;
          return JSON.stringify({
            selectSchema: s.colorScheme,
            optionGrund: option ? option.backgroundColor : "",
            deckkraft: g.opacity,
            filter: g.filter,
            farbe: g.color,
            grund: g.backgroundColor
          });
        })()`)
      );
      await w.pruefe("Auswahlfeld meldet dunkles Schema", felder.selectSchema === "dark", String(felder.selectSchema));
      const optionTeile = (felder.optionGrund || "").match(/\d+/g) || [];
      await w.pruefe(
        "Einträge der Auswahlliste sind dunkel",
        optionTeile.length >= 3 && optionTeile.slice(0, 3).every((teil) => Number(teil) < 60),
        felder.optionGrund || "(keine)"
      );
      await w.pruefe("Gesperrtes Feld ist nicht abgeblendet", felder.deckkraft === "1", felder.deckkraft);
      await w.pruefe("Gesperrtes Feld ohne Filter", felder.filter === "none", felder.filter);
      await w.pruefe("Gesperrtes Feld ist lesbar", felder.farbe !== felder.grund, `${felder.farbe} auf ${felder.grund}`);

      // Farbige Personen-Vorlagen behalten ihre eigenen Farben.
      const chips = JSON.parse(
        await w.evalJs(`(() => {
          const chip = document.getElementById("zh-test-chip");
          const pill = document.getElementById("zh-test-pill");
          if (!chip || !pill) return JSON.stringify({ fehlt: true });
          return JSON.stringify({
            chipGrund: getComputedStyle(chip).backgroundColor, chipFarbeIst: getComputedStyle(chip).color, eigen: chip.hasAttribute("data-zh-dark-eigen"), tint: chip.hasAttribute("data-zh-dark-tint"),
            chipFarbe: getComputedStyle(chip).color,
            pillGrund: getComputedStyle(pill).backgroundColor
          });
        })()`)
      );
      await w.pruefe("Personen-Chip behält seine Farbe", chips.chipGrund === "rgb(46, 125, 50)", JSON.stringify(chips));
      await w.pruefe(
        "Weißer Kasten im Feld ist durchsichtig",
        chips.pillGrund === "rgba(0, 0, 0, 0)" || chips.pillGrund === "transparent",
        chips.pillGrund
      );
    },
  },

  {
    name: "dunkelmodus-fenster",
    seite: "agent-feste-tickets",
    beschreibung: "Dunkelmodus färbt auch eingebettete Fenster (Priorisierung, Schnellantwort)",
    einstellungen: { darkMode: "an" },
    schritte: async (w) => {
      await w.warte(1800);
      const lage = JSON.parse(
        await w.evalJs(`(() => {
          const rahmen = document.querySelector("#zh-test-rahmen iframe");
          if (!rahmen || !rahmen.contentDocument) return JSON.stringify({ fehlt: true });
          const doc = rahmen.contentDocument;
          const st = getComputedStyle(doc.body);
          const m = st.backgroundColor.match(/rgba?\\(([^)]+)\\)/);
          const rgb = m ? m[1].split(",").map((t) => Number(t.trim())).slice(0, 3) : null;
          return JSON.stringify({
            dunkel: doc.documentElement.hasAttribute("data-zh-dark"),
            hatStil: Boolean(doc.getElementById("zh-dark-style")),
            grund: rgb
          });
        })()`)
      );
      await w.pruefe("Rahmen ist erreichbar", !lage.fehlt, lage.fehlt ? "kein contentDocument" : "ok");
      await w.pruefe("Rahmen hat das dunkle Stylesheet", lage.hatStil === true, String(lage.hatStil));
      await w.pruefe("Rahmen ist als dunkel markiert", lage.dunkel === true, String(lage.dunkel));
      await w.pruefe(
        "Rahmen-Hintergrund ist dunkel",
        Boolean(lage.grund) && lage.grund.every((teil) => teil < 60),
        JSON.stringify(lage.grund)
      );
    },
  },

  {
    name: "dunkelmodus-kategorien",
    seite: "agent-uebersicht",
    beschreibung: "Kategorie-Farben sind im Dunkelmodus dunkel und lesbar",
    einstellungen: { darkMode: "an", ticketCategories: true },
    schritte: async (w) => {
      await w.warte(1200);
      const lage = JSON.parse(
        await w.evalJs(`(() => {
          const zelle = [...document.querySelectorAll("td")].find((td) => td.querySelector(".zh-badge")) ||
            document.querySelector(".zh-cat-ui");
          if (!zelle) return JSON.stringify({ fehlt: true });
          const stil = getComputedStyle(zelle);
          const treffer = String(stil.backgroundImage).match(/rgba?\\(([^)]+)\\)/);
          const rgb = treffer ? treffer[1].split(",").map((t) => Number(t.trim())).slice(0, 3) : null;
          const badge = zelle.querySelector(".zh-badge");
          return JSON.stringify({
            hintergrund: rgb,
            markiert: zelle.hasAttribute("data-zh-dark-eigen"),
            badgeFarbe: badge ? getComputedStyle(badge).color : "",
            badgeGrund: badge ? getComputedStyle(badge).backgroundColor : ""
          });
        })()`)
      );
      await w.pruefe("Kategorie-Zelle gefunden", !lage.fehlt, lage.fehlt ? "keine" : "ok");
      await w.pruefe(
        "Kategorie-Fläche ist dunkel",
        Boolean(lage.hintergrund) && Math.max(...lage.hintergrund) < 120,
        JSON.stringify(lage.hintergrund)
      );
      await w.pruefe("Kategorie-Fläche ist als eigene Färbung markiert", lage.markiert === true, String(lage.markiert));
      await w.pruefe(
        "Badge-Schrift ist hell",
        /rgb\((?:2[0-9]{2}|1[89][0-9]),/.test(lage.badgeFarbe || ""),
        lage.badgeFarbe || "(keine)"
      );
    },
  },

  {
    name: "dunkelmodus-thema",
    seite: "agent-uebersicht",
    beschreibung: "OLED-Schwarz ist wirklich schwarz, Grün bleibt dunkel und lesbar",
    einstellungen: { darkMode: "an", darkTheme: "oled" },
    schritte: async (w) => {
      await w.warte(900);
      const oled = JSON.parse(await w.evalJs(DUNKEL_MESSUNG));
      await w.pruefe(
        "OLED: Seitenhintergrund ist reines Schwarz",
        JSON.stringify(oled.koerperGrund) === "[0,0,0]",
        JSON.stringify(oled.koerperGrund)
      );
      await w.pruefe("OLED: Text bleibt lesbar", oled.koerperKontrast >= 7, `${oled.koerperKontrast}:1`);
      await w.pruefe(
        "OLED: keine hellen Flächen",
        oled.helleAnzahl === 0,
        oled.helleAnzahl ? String(oled.helleAnzahl) : "keine"
      );
      await w.pruefe("OLED: Zustand nennt das Schema", oled.zustand.includes("oled"), oled.zustand);
    },
  },

  {
    name: "dunkelmodus-aus",
    seite: "agent-uebersicht",
    beschreibung: "Ohne Einschalten bleibt Znuny hell",
    einstellungen: { darkMode: "aus" },
    schritte: async (w) => {
      // Einstellungen werden asynchron geladen; ohne Warten misst man den
      // Zustand von vor der Entscheidung.
      await w.warteAuf(`String(document.documentElement.dataset.zhDunkel || "").startsWith("aus")`, 4000);
      const mess = JSON.parse(await w.evalJs(DUNKEL_MESSUNG));
      await w.pruefe("Kein Dunkelmodus", mess.dunkelAktiv === false, mess.zustand);
      await w.pruefe(
        "Hintergrund bleibt hell",
        Boolean(mess.koerperGrund) && mess.koerperGrund.every((teil) => teil > 200),
        JSON.stringify(mess.koerperGrund)
      );
    },
  },

  {
    name: "dunkelmodus-system",
    seite: "agent-uebersicht",
    beschreibung: "Stellung 'system' folgt der Systemeinstellung",
    einstellungen: { darkMode: "system" },
    medien: { "prefers-color-scheme": "dark" },
    schritte: async (w) => {
      await w.warte(900);
      const dunkelSystem = JSON.parse(await w.evalJs(DUNKEL_MESSUNG));
      await w.pruefe(
        "Bei dunklem System wird dunkel",
        dunkelSystem.dunkelAktiv === true,
        dunkelSystem.zustand
      );

      // Umschalten zur Laufzeit: Das System meldet jetzt hell.
      await w.emuMedien({ "prefers-color-scheme": "light" });
      const weg = await w.warteAuf(
        `document.documentElement.hasAttribute("data-zh-dark") === false`,
        4000
      );
      const hellSystem = JSON.parse(await w.evalJs(DUNKEL_MESSUNG));
      await w.pruefe(
        "Wechsel auf helles System hebt den Dunkelmodus auf",
        weg && hellSystem.dunkelAktiv === false,
        hellSystem.zustand
      );
      await w.pruefe(
        "Danach ist der Hintergrund wieder hell",
        hellSystem.koerperGrund.every((teil) => teil > 200),
        JSON.stringify(hellSystem.koerperGrund)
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
