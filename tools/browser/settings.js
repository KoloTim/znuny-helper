"use strict";

/**
 * Einstellungen der Erweiterung fuer einen Testlauf setzen.
 *
 * Die Werte liegen in chrome.storage.local unter znunyHelperSettings. Der
 * einfachste Weg dorthin ist eine Seite der Erweiterung selbst: dort steht die
 * Storage-Schnittstelle zur Verfuegung.
 *
 * Warum das noetig ist: Seit 1.8.6 sind die Ticket-Kategorien standardmaessig
 * aus. Tests, die ihre Oberflaeche pruefen, muessen sie deshalb ausdruecklich
 * einschalten - und ein eigener Test prueft die Standardwerte selbst.
 */

const { CdpPage } = require("./cdp.js");

const SETTINGS_KEY = "znunyHelperSettings";

const schlafe = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function setzeEinstellungen(connection, extensionId, werte) {
  if (!extensionId) throw new Error("Erweiterungskennung fehlt");

  const page = await CdpPage.create(
    connection,
    `chrome-extension://${extensionId}/popup/popup.html`
  );

  try {
    await schlafe(400);
    const payload = JSON.stringify({ [SETTINGS_KEY]: werte });
    const ergebnis = await page.evaluate(`new Promise((fertig) => {
      try {
        chrome.storage.local.set(${payload}, () => fertig(chrome.runtime.lastError ? String(chrome.runtime.lastError) : "ok"));
      } catch (fehler) {
        fertig("Fehler: " + fehler);
      }
    })`);
    if (ergebnis !== "ok") throw new Error(`Einstellungen nicht gespeichert: ${ergebnis}`);
  } finally {
    await page.dispose();
  }

  return werte;
}

module.exports = { setzeEinstellungen, SETTINGS_KEY };
