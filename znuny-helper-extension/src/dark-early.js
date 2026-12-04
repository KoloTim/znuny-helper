/**
 * Dunkelmodus-Vorlauf.
 *
 * Dieses winzige Skript laeuft als erstes Inhaltsskript und setzt den
 * Seitenhintergrund, BEVOR die Seite zeichnet. Ohne diesen Schritt blitzt beim
 * Laden kurz die weisse Standardflaeche auf, weil content.js erst nach dem
 * Parsen der grossen Dateien und nach dem Laden der Einstellungen anspringt.
 *
 * Bewusst ohne Abhaengigkeiten: kein Zugriff auf andere Dateien, keine
 * asynchronen Aufrufe - nur localStorage, damit es sofort wirkt.
 */
(function () {
  "use strict";

  var MODI = ["aus", "system", "an"];

  // Nur Hintergrund und Schriftfarbe je Schema - der Rest kommt aus content.js.
  var FARBEN = {
    blau: ["#0d1420", "#dce6f5"],
    grau: ["#17171a", "#e8e9ec"],
    oled: ["#000000", "#f2f2f2"],
    braun: ["#171009", "#f2e6d6"],
    gruen: ["#0b1510", "#dff0e6"],
    pink: ["#1a0f16", "#f7e3ec"],
    gelb: ["#16130a", "#f6efd8"],
    rot: ["#170d0d", "#f7e2e2"]
  };

  var modus = "";
  var thema = "blau";
  var schrift = "";
  try {
    modus = window.localStorage.getItem("zhDarkModus") || "";
    thema = window.localStorage.getItem("zhDarkThema") || "blau";
    schrift = window.localStorage.getItem("zhDarkSchrift") || "";
  } catch (fehler) {
    return;
  }

  if (MODI.indexOf(modus) < 0) return;

  var systemDunkel = false;
  try {
    systemDunkel = window.matchMedia("(prefers-color-scheme: dark)").matches === true;
  } catch (fehler) {
    systemDunkel = false;
  }

  var aktiv = modus === "an" || (modus === "system" && systemDunkel);
  if (!aktiv) return;

  var farben = FARBEN[thema] || FARBEN.blau;
  var textfarbe = /^#[0-9a-f]{6}$/i.test(schrift) ? schrift : farben[1];

  var wurzel = document.documentElement;
  if (!wurzel) return;

  // Inline setzen: greift auch, wenn das Seiten-CSS spaeter kommt.
  wurzel.style.setProperty("background-color", farben[0], "important");
  wurzel.style.setProperty("color-scheme", "dark", "important");

  var stil = document.createElement("style");
  stil.id = "zh-dark-frueh";
  stil.textContent =
    "html,body{background-color:" +
    farben[0] +
    " !important;color:" +
    textfarbe +
    " !important;}" +
    "body{min-height:100vh;}";
  (document.head || wurzel).appendChild(stil);
})();
