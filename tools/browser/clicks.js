"use strict";

/**
 * Klick-Tests: echte Bedienung der Erweiterung gegen die Fixtures.
 *
 * Geklickt wird mit echten Mausereignissen (Input.dispatchMouseEvent), getippt
 * mit Input.insertText - die Erweiterung muss also genau so reagieren wie im
 * Alltag. Gleichzeitig sichert der Waechter (guard.js) zu, dass dabei nichts
 * ins Ticketsystem geschrieben wird: schreibende Anfragen werden abgewiesen,
 * Formulare abgefangen, neue Tabs sofort geschlossen.
 *
 * Aufruf:
 *   node tools/browser/clicks.js
 *   node tools/browser/clicks.js --sichtbar
 *   node tools/browser/clicks.js --nur=kategorie-setzen
 *   node tools/browser/clicks.js --aufzeichnen=tools/browser/output/klicks
 *   node tools/browser/clicks.js --live      (echte Seiten, Waechter bleibt aktiv)
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { startChrome, loadExtension, REPO_ROOT } = require("./launch.js");
const { CdpConnection, CdpPage } = require("./cdp.js");
const { ladeIndex } = require("./fixtures.js");
const { bewache, findeFremdeTabs } = require("./guard.js");
const { setzeEinstellungen } = require("./settings.js");
const { starteAufzeichnung, schreibePlayer } = require("./screencast.js");

const AUSGABE = path.join(__dirname, "output");

function argumente() {
  const optionen = { headful: false, sichtbar: false, nur: null, langsam: 0, aufzeichnen: null, max: 180000, live: false };
  for (const arg of process.argv.slice(2)) {
    if (arg === "--headful") optionen.headful = true;
    else if (arg === "--live") optionen.live = true;
    else if (arg === "--sichtbar") {
      optionen.sichtbar = true;
      optionen.headful = true;
    } else if (arg.startsWith("--nur=")) optionen.nur = arg.slice("--nur=".length);
    else if (arg.startsWith("--langsam=")) optionen.langsam = Number(arg.slice("--langsam=".length));
    else if (arg.startsWith("--max=")) optionen.max = Number(arg.slice("--max=".length));
    else if (arg.startsWith("--aufzeichnen="))
      optionen.aufzeichnen = path.resolve(REPO_ROOT, arg.slice("--aufzeichnen=".length));
  }
  if (optionen.sichtbar && !optionen.langsam) optionen.langsam = 1200;
  return optionen;
}

const schlafe = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Bedien- und Pruefhilfen, die ein Szenario benutzt. */
function macheWerkzeuge(connection, page, optionen) {
  const pruefungen = [];
  const protokoll = [];

  const notiere = (beschreibung, ok, detail) => {
    pruefungen.push({ beschreibung, ok: Boolean(ok), detail });
    console.log(`        ${ok ? "ok " : "!! "} ${beschreibung}${detail ? ` - ${detail}` : ""}`);
  };

  const findePunkt = async (selektor, text) => {
    const ausdruck = `(() => {
      const kandidaten = [...document.querySelectorAll(${JSON.stringify(selektor)})];
      const ziel = ${
        text === undefined
          ? "kandidaten[0]"
          : `kandidaten.find((el) => (el.textContent || "").trim() === ${JSON.stringify(text)})`
      };
      if (!ziel) return null;
      ziel.scrollIntoView({ block: "center", inline: "center" });
      const r = ziel.getBoundingClientRect();
      if (!r.width && !r.height) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`;
    return page.evaluate(ausdruck);
  };

  const werkzeuge = {
    page,
    verbindung: connection,

    async evalJs(ausdruck) {
      return page.evaluate(ausdruck);
    },

    async text(selektor) {
      return page.evaluate(
        `(document.querySelector(${JSON.stringify(selektor)}) || {}).textContent || ""`
      );
    },

    async anzahl(selektor) {
      return page.evaluate(`document.querySelectorAll(${JSON.stringify(selektor)}).length`);
    },

    warte: schlafe,

    /**
     * Auf einen Zustand warten statt auf eine feste Zeit. Die Erweiterung
     * speichert asynchron und zeichnet danach neu - feste Pausen sind je nach
     * Rechner manchmal zu kurz.
     */
    async warteAuf(ausdruck, zeitlimitMs = 2500) {
      const ende = Date.now() + zeitlimitMs;
      while (Date.now() < ende) {
        try {
          if (await page.evaluate(`Boolean(${ausdruck})`)) return true;
        } catch {
          /* Seite im Umbau */
        }
        await schlafe(100);
      }
      return false;
    },

    /** Echter Mausklick auf das erste passende Element. */
    async klick(selektor, text) {
      const punkt = await findePunkt(selektor, text);
      if (!punkt) throw new Error(`nicht klickbar: ${selektor}${text ? ` ("${text}")` : ""}`);
      protokoll.push(`Klick auf ${selektor}${text ? ` [${text}]` : ""}`);
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mouseMoved", x: punkt.x, y: punkt.y, button: "none" },
        page.sessionId
      );
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mousePressed", x: punkt.x, y: punkt.y, button: "left", clickCount: 1 },
        page.sessionId
      );
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mouseReleased", x: punkt.x, y: punkt.y, button: "left", clickCount: 1 },
        page.sessionId
      );
      await schlafe(120);
    },

    /**
     * Pac-Man bedienen.
     *   inPacman("starten")  oeffnet das Spiel ueber den Adventskranz und klickt "Los"
     *   inPacman("spielen", { richtung, dauerMs })  steuert und liest die Zaehler
     */
    async inPacman(aktion, optionen = {}) {
      const vorhanden = () => page.evaluate(`Boolean(document.getElementById('zh-pacman'))`);

      if (aktion === "starten") {
        if (!(await vorhanden())) {
          // Der Kranz nimmt nur an bemalten Stellen Klicks an.
          const punkt = await page.evaluate(`(() => {
            const teile = [...document.querySelectorAll(
              '.zh-xmas-wreath ellipse, .zh-xmas-wreath path, .zh-xmas-wreath polygon, .zh-xmas-wreath circle'
            )];
            for (const teil of teile) {
              const r = teil.getBoundingClientRect();
              const x = r.left + r.width / 2;
              const y = r.top + r.height / 2;
              if (x < 4 || y < 4 || x > innerWidth - 4 || y > innerHeight - 4) continue;
              const treffer = document.elementFromPoint(x, y);
              if (treffer && treffer.closest && treffer.closest('.zh-xmas-wreath')) return { x, y };
            }
            return null;
          })()`);
          if (!punkt) throw new Error("Adventskranz nicht klickbar (Saison aktiv?)");
          await werkzeuge.klickPunkt(punkt.x, punkt.y);
        }

        const offen = await werkzeuge.warteAuf(
          "Boolean(document.getElementById('zh-pacman'))",
          3000
        );
        if (!offen) throw new Error("Pac-Man oeffnete sich nicht");

        const hatStart = await page.evaluate(
          `Boolean(document.getElementById('zh-pac-start'))`
        );
        if (hatStart) {
          await werkzeuge.klick("#zh-pac-start");
          await werkzeuge.warteAuf(
            `document.getElementById('zh-pac-intro')?.hidden === true`,
            3000
          );
        }
        return true;
      }

      if (aktion === "spielen") {
        const { richtung = "ArrowRight", dauerMs = 2000 } = optionen;
        await werkzeuge.taste(richtung);
        await schlafe(dauerMs);
        const roh = await page.evaluate(
          `document.getElementById('zh-pacman')?.dataset.zhPac || ''`
        );
        const [stufe, pac, geist, pacTakt, geistTakt] = String(roh).split("|");
        return {
          stufe: stufe || "",
          pac: Number(pac) || 0,
          geist: Number(geist) || 0,
          pacTakt: Number(pacTakt) || 0,
          geistTakt: Number(geistTakt) || 0
        };
      }

      if (aktion === "stufe") {
        const name = optionen.stufe;
        await werkzeuge.klick(`#zh-pac-stufen button[data-stufe="${name}"]`);
        await schlafe(400);
        const roh = await page.evaluate(
          `document.getElementById('zh-pacman')?.dataset.zhPac || ''`
        );
        const [stufe, pac, geist, pacTakt, geistTakt] = String(roh).split("|");
        const aktiv = await page.evaluate(
          `document.querySelector('#zh-pac-stufen button.ist-aktiv')?.dataset.stufe || ''`
        );
        return {
          stufe: stufe || "",
          pac: Number(pac) || 0,
          geist: Number(geist) || 0,
          pacTakt: Number(pacTakt) || 0,
          geistTakt: Number(geistTakt) || 0,
          aktiv
        };
      }

      throw new Error(`Unbekannte Pac-Man-Aktion: ${aktion}`);
    },

    /**
     * Pinball bedienen.
     *   inPinball("starten")                 Baum anklicken, Intro wegklicken
     *   inPinball("abschiessen")             Leertaste
     *   inPinball("zustand")                 Zaehler und Position lesen
     */
    async inPinball(aktion) {
      const vorhanden = () => page.evaluate(`Boolean(document.getElementById('zh-pinball'))`);

      if (aktion === "starten") {
        if (!(await vorhanden())) {
          const punkt = await page.evaluate(`(() => {
            const teile = [...document.querySelectorAll('.zh-xmas-tree path, .zh-xmas-tree rect, .zh-xmas-tree circle, .zh-xmas-tree ellipse')];
            for (const teil of teile) {
              const r = teil.getBoundingClientRect();
              const x = r.left + r.width / 2;
              const y = r.top + r.height / 2;
              if (x < 4 || y < 4 || x > innerWidth - 4 || y > innerHeight - 4) continue;
              const treffer = document.elementFromPoint(x, y);
              if (treffer && treffer.closest && treffer.closest('.zh-xmas-tree')) return { x, y };
            }
            return null;
          })()`);
          if (!punkt) throw new Error("Weihnachtsbaum nicht klickbar (Saison aktiv?)");
          await werkzeuge.klickPunkt(punkt.x, punkt.y);
        }

        const offen = await werkzeuge.warteAuf(
          "Boolean(document.getElementById('zh-pinball'))",
          3000
        );
        if (!offen) {
          const fehler = await page.evaluate(`window.__zhPinErr || ''`);
          throw new Error(`Pinball oeffnete sich nicht ${fehler ? "- " + fehler : ""}`);
        }

        if (await page.evaluate(`Boolean(document.getElementById('zh-pin-start'))`)) {
          await werkzeuge.klick("#zh-pin-start");
          await werkzeuge.warteAuf(
            `document.getElementById('zh-pin-intro')?.classList.contains('zh-weg') === true`,
            3000
          );
        }
        return true;
      }

      if (aktion === "abschiessen") {
        await werkzeuge.taste("Space");
        return true;
      }

      if (aktion === "zustand") {
        const roh = await page.evaluate(
          `document.getElementById('zh-pinball')?.dataset.zhPin || ''`
        );
        if (!roh) return null;
        const [level, punkte, kugeln, tempo, x, y, zustand, nahL, nahR, breite] =
          String(roh).split("|");
        return {
          level: Number(level) || 0,
          punkte: Number(punkte) || 0,
          kugeln: Number(kugeln) || 0,
          tempo: Number(tempo) || 0,
          x: Number(x) || 0,
          y: Number(y) || 0,
          zustand: zustand || "",
          nahL: Number(nahL) || 0,
          nahR: Number(nahR) || 0,
          breite: Number(breite) || 0
        };
      }

      throw new Error(`Unbekannte Pinball-Aktion: ${aktion}`);
    },

    /** Systemeinstellungen zur Laufzeit nachstellen (z. B. prefers-color-scheme). */
    async emuMedien(werte) {
      const features = Object.entries(werte).map(([name, value]) => ({ name, value }));
      await connection.send("Emulation.setEmulatedMedia", { features }, page.sessionId);
      await schlafe(150);
    },

    /** Maus nur bewegen (ohne Klick) - fuer Effekte, die am Zeiger haengen. */    async bewegeMaus(x, y) {
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mouseMoved", x, y, button: "none" },
        page.sessionId
      );
      await schlafe(60);
    },

    /** Echter Mausklick auf eine Bildschirmposition (Pixel). */
    async klickPunkt(x, y) {
      protokoll.push(`Klick auf Punkt ${Math.round(x)},${Math.round(y)}`);
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mouseMoved", x, y, button: "none" },
        page.sessionId
      );
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mousePressed", x, y, button: "left", clickCount: 1 },
        page.sessionId
      );
      await connection.send(
        "Input.dispatchMouseEvent",
        { type: "mouseReleased", x, y, button: "left", clickCount: 1 },
        page.sessionId
      );
      await schlafe(120);
    },

    async klickText(selektor, text) {
      return werkzeuge.klick(selektor, text);
    },

    /** Auswahlfeld setzen (Wert + change-Ereignis). */
    async waehle(selektor, wert) {
      protokoll.push(`Auswahl ${selektor} = ${wert}`);
      const ok = await page.evaluate(`(() => {
        const el = document.querySelector(${JSON.stringify(selektor)});
        if (!el) return false;
        el.value = ${JSON.stringify(wert)};
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      })()`);
      if (!ok) throw new Error(`Auswahlfeld fehlt: ${selektor}`);
      await schlafe(150);
    },

    /** In ein Feld tippen: erst hineinklicken, dann Text einfuegen. */
    async tippe(selektor, text) {
      await werkzeuge.klick(selektor);
      protokoll.push(`Tippen in ${selektor}: "${text}"`);
      await connection.send("Input.insertText", { text }, page.sessionId);
      await schlafe(200);
    },

    /** Taste druecken, optional mit Modifikatoren. */
    async taste(taste, modifikatoren = {}) {
      const codes = { Enter: 13, Escape: 27, Tab: 9, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, Space: 32 };
      const mods = (modifikatoren.alt ? 1 : 0) + (modifikatoren.ctrl ? 2 : 0) +
        (modifikatoren.meta ? 4 : 0) + (modifikatoren.shift ? 8 : 0);
      protokoll.push(`Taste ${taste}${mods ? ` (Modifikatoren ${mods})` : ""}`);
      const basis = {
        key: taste,
        code: taste,
        windowsVirtualKeyCode: codes[taste] || 0,
        modifiers: mods,
      };
      await connection.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...basis }, page.sessionId);
      await connection.send("Input.dispatchKeyEvent", { type: "keyUp", ...basis }, page.sessionId);
      await schlafe(250);
    },

    /**
     * Taste halten: keydown, warten, keyup. Flipper brauchen die Haltezeit -
     * ein Tastendruck und -loslassen im selben Moment bewegt sie nicht.
     */
    async halteTaste(taste, ms = 220) {
      const codes = { Enter: 13, Escape: 27, Tab: 9, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, Space: 32 };
      const basis = {
        key: taste,
        code: taste,
        windowsVirtualKeyCode: codes[taste] || 0,
        modifiers: 0,
      };
      protokoll.push(`Taste ${taste} halten (${ms} ms)`);
      await connection.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...basis }, page.sessionId);
      await schlafe(ms);
      await connection.send("Input.dispatchKeyEvent", { type: "keyUp", ...basis }, page.sessionId);
    },

    // ---- Pruefungen ----
    pruefe: notiere,

    async erwarte(selektor, beschreibung) {
      const anzahl = await werkzeuge.anzahl(selektor);
      notiere(beschreibung || `${selektor} vorhanden`, anzahl > 0, `${anzahl} gefunden`);
      return anzahl;
    },

    async erwarteNicht(selektor, beschreibung) {
      const anzahl = await werkzeuge.anzahl(selektor);
      notiere(beschreibung || `${selektor} nicht mehr vorhanden`, anzahl === 0, `${anzahl} gefunden`);
      return anzahl;
    },

    async erwarteText(selektor, teil, beschreibung) {
      const inhalt = (await werkzeuge.text(selektor)).trim();
      const ok = inhalt.includes(teil);
      notiere(beschreibung || `${selektor} enthaelt "${teil}"`, ok, `war: "${inhalt.slice(0, 80)}"`);
      return ok;
    },

    async erwarteWert(selektor, teil, beschreibung) {
      const wert = await page.evaluate(
        `(document.querySelector(${JSON.stringify(selektor)}) || {}).value || ""`
      );
      const ok = String(wert).includes(teil);
      notiere(beschreibung || `${selektor} hat Wert "${teil}"`, ok, `war: "${wert}"`);
      return ok;
    },
  };

  return { werkzeuge, pruefungen, protokoll, notiere };
}

async function fahreSzenario(connection, index, szenario, optionen) {
  const seite = index.seiten.find((eintrag) => eintrag.name === szenario.seite);
  if (!seite) throw new Error(`Unbekannte Fixture-Seite: ${szenario.seite}`);

  const page = await CdpPage.create(connection, "about:blank");
  const waechter = await bewache(connection, page.sessionId, index, { live: optionen.live === true });
  const { werkzeuge, pruefungen, protokoll } = macheWerkzeuge(connection, page, optionen);

  const ergebnis = { szenario, pruefungen, protokoll, fehler: [], aufnahme: null };
  let aufzeichnung = null;

  try {
    if (optionen.aufzeichnen) {
      aufzeichnung = await starteAufzeichnung(
        connection,
        page.sessionId,
        path.join(optionen.aufzeichnen, szenario.name)
      );
    }

    // Jedes Szenario startet mit definierten Einstellungen: ohne Angabe werden
    // die Standardwerte gesetzt (leeres Objekt). Sonst erbt ein Szenario das,
    // was ein vorheriges in den Speicher geschrieben hat.
    await setzeEinstellungen(connection, optionen.extensionId, szenario.einstellungen || {});

    // Szenarien mit "medien" stellen Systemeinstellungen nach - etwa
    // "Bewegung reduzieren", das auf vielen Rechnern dauerhaft aktiv ist.
    if (szenario.medien) {
      const features = Object.entries(szenario.medien).map(([name, value]) => ({ name, value }));
      await connection
        .send("Emulation.setEmulatedMedia", { features }, page.sessionId)
        .catch(() => {});
    }

    // Szenarien mit "datum" bekommen eine feste Uhr - sonst haengen sie an der
    // Jahreszeit (der Weihnachtsmodus laeuft nur von November bis 25. Dezember).
    if (szenario.datum) {
      const quelle = `(() => {
        const fest = new Date(${JSON.stringify(szenario.datum)}).getTime();
        const Echt = Date;
        function Gestellt(...werte) {
          return werte.length ? new Echt(...werte) : new Echt(fest);
        }
        Gestellt.prototype = Echt.prototype;
        Gestellt.now = () => fest;
        Gestellt.parse = Echt.parse;
        Gestellt.UTC = Echt.UTC;
        window.Date = Gestellt;
      })();`;
      const ziele = [{ source: quelle }];
      if (optionen.extensionId) ziele.push({ source: quelle, worldName: optionen.extensionId });
      for (const angaben of ziele) {
        await connection
          .send("Page.addScriptToEvaluateOnNewDocument", angaben, page.sessionId)
          .catch(() => {});
      }
    }

    await page.goto(seite.url, { settleMs: 1800, timeoutMs: 30000 });
    console.log(`        Seite: ${seite.name}`);

    await szenario.schritte(werkzeuge);

    // Zaehler aus der Seite nachziehen (Formulare)
    await waechter.aktualisiere();
    if (page.exceptions.length) {
      for (const exception of page.exceptions) {
        ergebnis.fehler.push(`Exception: ${exception.text} ${(exception.description || "").slice(0, 200)}`);
      }
    }

    fs.mkdirSync(AUSGABE, { recursive: true });
    const bild = path.join(AUSGABE, `klick-${szenario.name}.png`);
    await page.screenshot(bild);
    ergebnis.screenshot = bild;
    if (aufzeichnung) aufzeichnung.ergaenzeBild(bild, "png");

    if (optionen.headful) {
      await connection.send("Page.bringToFront", {}, page.sessionId).catch(() => {});
    }
    if (optionen.langsam) await schlafe(optionen.langsam);
  } catch (error) {
    ergebnis.fehler.push(error.message);
  } finally {
    await waechter.aktualisiere();
    ergebnis.waechter = waechter.bericht;
    ergebnis.angefordert = waechter.statistik.dokumente;
    if (aufzeichnung) {
      const bilder = await aufzeichnung.stoppe();
      ergebnis.aufnahme = {
        name: szenario.name,
        beschreibung: szenario.beschreibung,
        ordner: szenario.name,
        bilder,
      };
    }
    await page.dispose();
  }

  return ergebnis;
}

function bewerte(ergebnis) {
  const fehler = [...ergebnis.fehler];
  for (const pruefung of ergebnis.pruefungen) {
    if (!pruefung.ok) fehler.push(`Pruefung fehlgeschlagen: ${pruefung.beschreibung}`);
  }
  return fehler;
}

function berichte(ergebnis) {
  const fehler = bewerte(ergebnis);
  const w = ergebnis.waechter || {};
  console.log("");
  console.log(`${fehler.length ? "FEHLER" : "ok    "}  ${ergebnis.szenario.name}  (${ergebnis.szenario.beschreibung})`);
  console.log(
    `        Waechter: ${w.formulare || 0} Formular(e) abgefangen, ${w.submitAufrufe || 0} submit()-Aufruf(e), ` +
      `${(w.anfragen || []).length} schreibende Anfrage(n) abgewiesen, ${(w.tabs || []).length} neuer Tab`
  );
  for (const anfrage of (w.anfragen || []).slice(0, 5)) {
    console.log(`        ! ${anfrage.methode} ${anfrage.url.slice(0, 110)}`);
  }
  if ((w.tabs || []).length) {
    // Ehrlich benannt: Der Waechter hat den Tab geschlossen, aber entstanden
    // ist er. Ein GET auf eine Aktionsseite ist kein Schreibzugriff - trotzdem
    // gehoert das in den Bericht.
    console.log(`        ! Achtung: ${w.tabs.length} Tab(s) entstanden und sofort geschlossen:`);
    for (const tab of w.tabs.slice(0, 5)) {
      console.log(`          ${(tab.url || "(noch ohne Adresse)").slice(0, 110)}`);
    }
  }
  for (const meldung of fehler) console.log(`        ! ${meldung}`);
  if (ergebnis.screenshot) {
    console.log(`        Screenshot: ${path.relative(REPO_ROOT, ergebnis.screenshot)}`);
  }
  return fehler;
}

async function main() {
  const optionen = argumente();
  const index = ladeIndex();
  const szenarienModul = require(path.join(REPO_ROOT, "tools", "fixtures", "clicks.js"));
  const alle = szenarienModul.szenarien || [];
  // Live nur Szenarien, deren Seite ohne POST auskommt. Znuny laedt Widgets und
  // den "gesehen"-Marker per POST; der Waechter blockt das (richtig), dann
  // fehlen auf Ticket-/Suchseiten Inhalte und die Pruefung waere wertlos.
  const szenarien = alle.filter((eintrag) => {
    if (optionen.nur && eintrag.name !== optionen.nur) return false;
    return !optionen.live || eintrag.live === true;
  });

  if (!szenarien.length) {
    console.error(`Kein Szenario passt zu --nur=${optionen.nur}`);
    process.exit(2);
  }

  const profil = optionen.live
    ? path.join(REPO_ROOT, ".browser-profile")
    : fs.mkdtempSync(path.join(os.tmpdir(), "zh-klick-"));
  // Notbremse: ein haengender Lauf darf nicht ewig laufen.
  const notbremse = setTimeout(() => {
    console.error(`Zeitlimit erreicht (${optionen.max} ms) - Abbruch.`);
    process.exit(1);
  }, optionen.max);

  const chrome = await startChrome({
    headless: !optionen.headful,
    extension: false,
    userDataDir: profil,
    args: ["--no-sandbox"],
  });
  const connection = await CdpConnection.open(chrome.webSocketDebuggerUrl);

  let gescheitert = 0;
  const aufnahmen = [];

  try {
    const id = await loadExtension(connection, path.join(REPO_ROOT, "znuny-helper-extension"));
    optionen.extensionId = id;
    console.log(`Chrome ${chrome.version["Browser"]} - Erweiterung ${id}`);
    console.log("Waechter aktiv: schreibende Anfragen gesperrt, Formulare abgefangen, neue Tabs geschlossen.");
    if (optionen.live) console.log("LIVE: echte Znuny-Seiten (SSO) - nur lesend, Waechter unveraendert aktiv.");
    await schlafe(600);

    // Willkommensseite schliessen; neue Tabs werden vom Waechter-Skript
    // verhindert und nach jedem Szenario zusaetzlich aufgespuert.
    const { targetInfos } = await connection.send("Target.getTargets");
    const eigene = [];
    for (const target of targetInfos) {
      if (target.type === "page" && target.url.startsWith("chrome-extension://")) {
        await connection.send("Target.closeTarget", { targetId: target.targetId }).catch(() => {});
      } else if (target.type === "page") {
        eigene.push(target.targetId);
      }
    }

    // Live-Betrieb: Znuny meldet sich ueber eine PreLogin-Seite an, die ein
    // POST-Formular abschickt (SSO-Aushandlung). Dieser eine Anmelde-POST
    // passiert VOR dem Waechter - genau wie beim manuellen `login`. Alle
    // danach folgenden Testschritte laufen unter dem Waechter; ein abgelaufene
    // Sitzung faellt sofort auf, weil die Seite dann auf PreLogin stehen bleibt.
    if (optionen.live) {
      const anmeldung = await CdpPage.create(connection, "about:blank");
      await anmeldung
        .goto("https://otrs.staff.hsrw/otrs/index.pl", { settleMs: 3500, timeoutMs: 30000 })
        .catch(() => {});
      const titel = await anmeldung.evaluate("document.title").catch(() => "");
      const adresse = await anmeldung.evaluate("location.href").catch(() => "");
      await anmeldung.dispose();
      const angemeldet = !/Anmeldung|Login|PreLogin/i.test(titel) && !/PreLogin/i.test(adresse);
      console.log(`Anmeldung: ${angemeldet ? "ok" : "FEHLGESCHLAGEN"} - "${titel}"`);
      if (!angemeldet) {
        console.error("Ohne Sitzung laufen die Klick-Tests nicht. Bitte .\\browser.cmd login ausfuehren.");
        process.exit(2);
      }
    }

    for (const szenario of szenarien) {
      console.log("");
      console.log(`--- ${szenario.name}: ${szenario.beschreibung}`);
      const ergebnis = await fahreSzenario(connection, index, szenario, optionen);
      // Sicherheitsnetz: falls doch ein Tab entstanden ist, jetzt schliessen
      const fremde = await findeFremdeTabs(connection, eigene);
      ergebnis.waechter.tabs = fremde;
      if (ergebnis.aufnahme) aufnahmen.push(ergebnis.aufnahme);
      const fehler = berichte(ergebnis);
      if (fehler.length) gescheitert += 1;
    }

    if (optionen.aufzeichnen && aufnahmen.length) {
      const ziel = path.join(optionen.aufzeichnen, "index.html");
      schreibePlayer(ziel, aufnahmen);
      console.log("");
      console.log(`Aufzeichnung: ${path.relative(REPO_ROOT, ziel)}`);
    }
  } finally {
    clearTimeout(notbremse);
    connection.close();
    await chrome.stop();
    await schlafe(400);
    if (!optionen.live) {
    // Windows haelt das Profil kurz nach dem Beenden noch fest (EPERM). Das darf
    // einen Testlauf nicht abbrechen - liegen lassen ist harmlos.
    try {
      fs.rmSync(profil, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 });
    } catch (fehler) {
      if (fehler.code !== "EPERM" && fehler.code !== "EBUSY") throw fehler;
    }
  }
  }

  console.log("");
  if (gescheitert) {
    console.log(`ERGEBNIS: ${gescheitert} von ${szenarien.length} Szenarien fehlgeschlagen.`);
    process.exit(1);
  }
  console.log(`ERGEBNIS: alle ${szenarien.length} Szenarien in Ordnung.`);
}

main().catch((error) => {
  console.error("Klick-Tests abgebrochen:", error.message);
  process.exit(1);
});
