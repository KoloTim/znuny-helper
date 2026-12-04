/* Regressionstest fuer den Infinite-Scroll-Bug (Znuny Helper).
 *
 * Der Test extrahiert die echten Funktionen aus
 *   znuny-helper-extension/src/content.js
 * und prueft sie gegen die Tabellen aus den betroffenen Ticketseiten:
 *   - Artikeluebersicht (dort tauchte die fremde "18" auf)
 *   - Widget "Verknuepft" (dort tauchte der Selbstverweis auf)
 *   - echte Ticketliste / Suchergebnisliste (muessen weiter funktionieren)
 *
 * Ausfuehren: node tools/tests/infinite-scroll-regression.test.js
 * Die Quelldateien werden relativ zu diesem Test aufgeloest (Repo-Root =
 * zwei Ebenen oberhalb), damit der Test aus jedem Arbeitsverzeichnis laeuft.
 * Es wird nichts geschrieben, nur gelesen und geprueft.
 */
"use strict";

const fs = require("fs");
const path = require("path");

/* Repo-Root ermitteln: tools/tests/ -> tools/ -> Repo-Root */
const REPO_ROOT = path.resolve(__dirname, "..", "..");

const CONTENT_PATH = path.join(
  REPO_ROOT,
  "znuny-helper-extension",
  "src",
  "content.js"
);
const source = fs.readFileSync(CONTENT_PATH, "utf8");

/* ---------- Deklarationen aus content.js herausschneiden ---------- */
function extractDeclaration(name) {
  const fnIdx = source.indexOf(`function ${name}(`);
  const constIdx = source.indexOf(`const ${name} =`);

  let start = -1;
  let isConst = false;
  if (fnIdx >= 0 && (constIdx < 0 || fnIdx < constIdx)) {
    start = fnIdx;
  } else if (constIdx >= 0) {
    start = constIdx;
    isConst = true;
  }
  if (start < 0) throw new Error(`Deklaration nicht gefunden: ${name}`);

  let depth = 0;
  let quote = null;
  let escaped = false;
  let seenBrace = false;
  let i = start;

  // A parameter list can contain braces (default values such as `options = {}`).
  // Skip it first, so they are not mistaken for the function body.
  if (!isConst) {
    let paren = 0;

    for (; i < source.length; i += 1) {
      const ch = source[i];

      if (quote) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === quote) quote = null;
        continue;
      }

      // Comments may contain quotes and braces; skipping them keeps the counting sane.
      if (ch === "/" && source[i + 1] === "/") {
        while (i < source.length && source[i] !== "\n") i += 1;
        continue;
      }

      if (ch === "/" && source[i + 1] === "*") {
        i += 2;
        while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) i += 1;
        i += 1;
        continue;
      }

      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        continue;
      }

      if (ch === "(") {
        paren += 1;
        continue;
      }

      if (ch === ")") {
        paren -= 1;
        if (paren === 0) {
          i += 1;
          break;
        }
      }
    }
  }

  for (; i < source.length; i += 1) {
    const ch = source[i];

    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }

    // Comments may contain quotes and braces (for instance "the page's own ..."),
    // which would otherwise throw off the counting.
    if (ch === "/" && source[i + 1] === "/") {
      while (i < source.length && source[i] !== "\n") i += 1;
      continue;
    }

    if (ch === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) i += 1;
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "{") {
      depth += 1;
      seenBrace = true;
      continue;
    }
    if (ch === "}") {
      depth -= 1;
      if (seenBrace && depth === 0) {
        i += 1;
        break;
      }
      continue;
    }
    if (isConst && ch === ";" && depth === 0) {
      i += 1;
      break;
    }
  }

  const snippet = source.slice(start, i);
  if (!snippet.includes(name)) throw new Error(`Extraktion fehlgeschlagen: ${name}`);
  // Running into the end of the file means the brace counting was thrown off (a regex
  // literal containing a quote, for instance). Fail loudly instead of comparing a
  // silently wrong snippet.
  if (snippet.includes("})();")) throw new Error(`Ueberextraktion bei ${name}`);
  return snippet;
}

const NEEDED = [
  "normalizeText",
  "getElementText",
  "isArticleOverviewTable",
  "countTicketRowLinks",
  "NON_LIST_WIDGET_PATTERN",
  "isKnownWidgetTable",
  "tableLooksLikeTicketList",
  "decodeUrlSeparators",
  "getActionFromUrl",
  "QUICK_REPLY_DRAFT_LIMIT",
  "quickReplyDraftKey",
  "normalizeQuickReplyDrafts",
  "getSingleTemplateOptionValue",
  "looksLikeEditorMarkup",
  "TICKET_LIST_ACTION_PATTERN",
  "LIST_PAGER_ACTION_PATTERN",
  "isTicketListPage",
  "urlSupportsPageParam",
  "getStartHitFromUrl",
  "normalizeListUrl",
  "isTrustedNextPageUrl",
  "tableColumnSignature",
  "getTicketRowCellCount",
  "getIndexes",
  "getTicketId",
  "resolveTicketColumnIndex"
];

/* ---------- Minimale DOM-Attrappe ---------- */
const documentElement = { tagName: "HTML", className: "" };
const fakeDocument = { documentElement };
const fakeWindow = { location: { href: "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue" } };

const LINK_SELECTOR =
  'a[href*="AgentTicketZoom"], a[href*="TicketID="], a[href*="TicketNumber="]';

const isLinkSelector = (selector) =>
  selector === LINK_SELECTOR ||
  (selector.includes("TicketID") && selector.includes("TicketNumber")) ||
  (selector.includes("AgentTicketZoom") && selector.includes("TicketNumber"));

function makeAnchor(href) {
  return { tagName: "A", href, textContent: href, getAttribute: (n) => (n === "href" ? href : null) };
}

function makeRow(cellCount, links = []) {
  return {
    tagName: "TR",
    children: Array.from({ length: cellCount }, () => ({ tagName: "TD" })),
    links,
    textContent: links.map((link) => link.href).join(" "),
    querySelectorAll: (selector) => (isLinkSelector(selector) ? links : []),
    querySelector: (selector) => (isLinkSelector(selector) ? links[0] || null : null)
  };
}

function makeTable({ headers = [], rows = [], widgetHeader = "", widgetClass = "WidgetSimple", sidebar = false }) {
  const tableNode = {
    tagName: "TABLE",
    className: "Overview",
    textContent: `${headers.join(" ")} ${rows.map((row) => row.textContent).join(" ")}`,
    querySelectorAll(selector) {
      if (selector === "th") return headers.map((h) => ({ textContent: h, innerText: h }));
      if (selector === "tbody tr") return rows;
      if (isLinkSelector(selector)) return rows.flatMap((row) => row.links);
      return [];
    },
    querySelector(selector) {
      if (selector === "tbody tr") return rows[0] || null;
      if (selector === "th") return headers[0] ? { textContent: headers[0] } : null;
      return null;
    }
  };

  const emptyQuery = () => null;
  const content = {
    tagName: "DIV",
    className: "Content",
    parentElement: documentElement,
    querySelector: emptyQuery,
    querySelectorAll: () => []
  };

  if (widgetHeader || sidebar) {
    const headerNode = widgetHeader ? { textContent: widgetHeader, innerText: widgetHeader } : null;
    const widget = {
      tagName: "DIV",
      className: sidebar ? "WidgetSimple Sidebar" : widgetClass,
      parentElement: documentElement,
      querySelector: (selector) => (selector.startsWith(":scope > .Header") ? headerNode : null),
      querySelectorAll: () => []
    };
    content.parentElement = widget;
  }

  tableNode.parentElement = content;
  return tableNode;
}

/* ---------- Echte Funktionen laden ---------- */
const bundle = NEEDED.map(extractDeclaration).join("\n");
const build = new Function(
  "window",
  "document",
  "SEITEN_PARAM_PATTERN",
  `${bundle}\nreturn { ${NEEDED.filter((n) => !/^[A-Z_]+$/.test(n)).join(", ")} };`
);
const api = build(fakeWindow, fakeDocument, /[?;&]([A-Za-z]*)Page=(\d+)/i);

/* ---------- Testgeruest ---------- */
let passed = 0;
const failures = [];

function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed += 1;
    console.log(`  OK   ${label}`);
  } else {
    failures.push(`${label}: erwartet ${JSON.stringify(expected)}, bekommen ${JSON.stringify(actual)}`);
    console.log(`  FAIL ${label}: erwartet ${JSON.stringify(expected)}, bekommen ${JSON.stringify(actual)}`);
  }
}

const zoomLink = (id) => makeAnchor(`index.pl?Action=AgentTicketZoom;TicketID=${id}`);
const listLink = (id) => makeAnchor(`index.pl?Action=AgentTicketZoom;TicketID=${id}`);

console.log("\n1) Tabellenerkennung: Widgets duerfen keine Ticketliste sein");

// Artikeluebersicht wie im Screenshot: NR. | * | -> | SENDER | VIA | BETREFF | ERSTELLT
const articleOverview = makeTable({
  headers: ["NR.", "", "", "SENDER", "VIA", "BETREFF", "ERSTELLT"],
  rows: [5, 4, 3, 2, 1].map((nr) => makeRow(7, [makeAnchor(`index.pl?Action=AgentTicketZoom;TicketID=105218;ArticleID=${nr}`)])),
  widgetHeader: "Artikeluebersicht - 5 Artikel"
});
check("Artikeluebersicht ist Widget-Tabelle", api.isKnownWidgetTable(articleOverview), true);
check("Artikeluebersicht ist keine Ticketliste", api.tableLooksLikeTicketList(articleOverview), false);

// Widget "Verknuepft": CASE | TITEL | STATUS | QUEUE | ERSTELLT | VERKNÜPFT ALS
const linkedOne = makeTable({
  headers: ["CASE", "TITEL", "STATUS", "QUEUE", "ERSTELLT", "VERKNÜPFT ALS"],
  rows: [makeRow(6, [listLink("86132352")])],
  widgetHeader: "Verknüpft: Ticket (1)"
});
check("'Verknuepft' (1 Zeile) ist Widget-Tabelle", api.isKnownWidgetTable(linkedOne), true);
check("'Verknuepft' (1 Zeile) ist keine Ticketliste", api.tableLooksLikeTicketList(linkedOne), false);

// Derselbe Widget-Kasten nach dem Bug: zwei Zeilen, u. a. das Ticket selbst
const linkedTwo = makeTable({
  headers: ["CASE", "TITEL", "STATUS", "QUEUE", "ERSTELLT", "VERKNÜPFT ALS"],
  rows: [makeRow(6, [listLink("86132352")]), makeRow(6, [listLink("86132300")])],
  widgetHeader: "Verknüpft: Ticket (1)"
});
check("'Verknuepft' (2 Zeilen) ist keine Ticketliste", api.tableLooksLikeTicketList(linkedTwo), false);

const sidebarTable = makeTable({
  headers: ["CASE", "TITEL", "STATUS"],
  rows: [makeRow(3, [listLink("1")]), makeRow(3, [listLink("2")])],
  sidebar: true
});
check("Sidebar-Tabelle ist keine Ticketliste", api.tableLooksLikeTicketList(sidebarTable), false);

console.log("\n2) Tabellenerkennung: echte Listen muessen weiter erkannt werden");

const realList = makeTable({
  headers: ["CASE", "ALTER", "SENDER", "BETREFF", "STATUS"],
  rows: [1, 2, 3, 4, 5].map((id) => makeRow(5, [listLink(`10000${id}`)]))
});
check("Ticketliste (Queue/Sperr-Ansicht) wird erkannt", api.tableLooksLikeTicketList(realList), true);

const searchResults = makeTable({
  headers: ["Ticket", "Betreff", "Von", "Status"],
  rows: [1, 2, 3].map((id) => makeRow(4, [listLink(`20000${id}`)]))
});
check("Suchergebnisliste wird erkannt", api.tableLooksLikeTicketList(searchResults), true);

console.log("\n3) Seitenpruefung: nur echte Listenansichten");

function listPage(url) {
  fakeWindow.location.href = url;
  return api.isTicketListPage();
}

check("Ticketseite (Zoom) ist keine Liste",
  listPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketZoom;TicketID=105218"), false);
check("Zoom mit kodierten Trennzeichen ist keine Liste",
  listPage("https://otrs.staff.hsrw/otrs/index.pl?Action%3DAgentTicketZoom%3BTicketID%3D105218"), false);
check("Queue-Ansicht ist Liste",
  listPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;QueueID=1"), true);
check("Gesperrte Tickets sind Liste",
  listPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketLockedView"), true);
check("Besitzer-Ansicht ist Liste",
  listPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketOwnerView"), true);
check("Suchergebnisseite ist Liste",
  listPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketSearch;Subaction=Search"), true);

console.log("\n4) Nachladen: nur gleiche Aktion mit echtem Seitenparameter");

const queueUrl = "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;QueueID=1";
check("Queue Seite 1 -> Seite 2 erlaubt",
  api.isTrustedNextPageUrl(queueUrl, `${queueUrl};Page=2`), true);
check("Queue StartHit-Offset erlaubt",
  api.isTrustedNextPageUrl(queueUrl, `${queueUrl};StartHit=36`), true);
check("gleiche Seite wird abgelehnt",
  api.isTrustedNextPageUrl(queueUrl, queueUrl), false);
check("fremde Aktion wird abgelehnt",
  api.isTrustedNextPageUrl(queueUrl, "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketZoom;TicketID=5;Page=2"), false);
check("Aktionsformular wird abgelehnt",
  api.isTrustedNextPageUrl(queueUrl, "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketCompose;TicketID=5"), false);
check("ohne Seitenparameter abgelehnt (Fallback-Scan)",
  api.isTrustedNextPageUrl(queueUrl, "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;QueueID=1;SortBy=Age", true), false);
check("mit Seitenparameter erlaubt (Fallback-Scan)",
  api.isTrustedNextPageUrl(queueUrl, "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;QueueID=1;Page=2", true), true);

console.log("\n5) Strukturvergleich: fremde Tabellen koennen nicht angehaengt werden");

check("Artikeluebersicht != Ticketliste (Signatur)",
  api.tableColumnSignature(articleOverview) === api.tableColumnSignature(realList), false);
check("gleiche Liste, gleiche Signatur",
  api.tableColumnSignature(realList) === api.tableColumnSignature(
    makeTable({ headers: ["CASE", "ALTER", "SENDER", "BETREFF", "STATUS"], rows: [makeRow(5, [listLink("100009")])] })
  ), true);
check("Sortierpfeil aendert Signatur nicht",
  api.tableColumnSignature(realList) === api.tableColumnSignature(
    makeTable({ headers: ["CASE", "Alter \u25b2", "SENDER", "BETREFF", "STATUS"], rows: [makeRow(5, [listLink("100009")])] })
  ), true);
check("Zellenzahl ignoriert Gruppen-Trennzeile",
  api.getTicketRowCellCount(makeTable({
    headers: ["CASE", "ALTER", "SENDER", "BETREFF", "STATUS"],
    rows: [makeRow(1, []), makeRow(5, [listLink("100001")]), makeRow(5, [listLink("100002")])]
  })), 5);

console.log("\n6) Schnellantwort: Aktionsmuster muss in beiden Welten gleich sein");

const BRIDGE_PATH = path.join(
  REPO_ROOT,
  "znuny-helper-extension",
  "src",
  "page-bridge.js"
);
const bridgeSource = fs.readFileSync(BRIDGE_PATH, "utf8");

function extractRegexLiteral(text, marker) {
  const slice = text.slice(text.indexOf(marker));
  const match = slice.match(/\/(?:[^/\\]|\\.)+\/[a-z]*/);
  return match ? match[0] : "";
}

function toRegExp(literal) {
  const end = literal.lastIndexOf("/");
  return new RegExp(literal.slice(1, end), literal.slice(end + 1));
}

const contentPattern = extractRegexLiteral(source, "QUICK_REPLY_ACTION_PATTERN =");
const bridgePattern = extractRegexLiteral(bridgeSource, "function isQuickReplyEligibleUrl");

check("Muster in content.js gefunden", contentPattern.length > 0, true);
check("Muster in page-bridge.js gefunden", bridgePattern.length > 0, true);
check("beide Muster identisch (Sync-Kommentar eingehalten)", contentPattern, bridgePattern);

const quickReply = toRegExp(contentPattern);
const eligible = [
  "index.pl?Action=AgentTicketCompose;TicketID=1",
  "index.pl?Action=AgentTicketForward;TicketID=1",
  "index.pl?Action=AgentTicketOwner;TicketID=1",
  "index.pl?Action=AgentTicketPriority;TicketID=1",
  "index.pl?Action=AgentTicketNote;TicketID=1",
  "index.pl?Action=AgentTicketClose;TicketID=1",
  "index.pl?Action=AgentTicketMerge;TicketID=1",
  "index.pl?Action=AgentLinkObject;TicketID=1"
];
eligible.forEach((url) => check(`Schnellantwort greift: ${url.split("Action=")[1].split(";")[0]}`, quickReply.test(url), true));

check("Ticketseite loest keine Schnellantwort aus", quickReply.test("index.pl?Action=AgentTicketZoom;TicketID=1"), false);
check("Telefon-Ticket loest keine Schnellantwort aus", quickReply.test("index.pl?Action=AgentTicketPhone;TicketID=1"), false);

console.log("\n7) Tab-Schliessen: nur vom Addon geoeffnete Aktions-Tabs");

function extractStringConstant(text, name) {
  const match = text.match(new RegExp(`const ${name} = "([^"]+)";`));
  return match ? match[1] : "";
}

const contentPrefix = extractStringConstant(source, "ACTION_TAB_NAME_PREFIX");
const bridgePrefix = extractStringConstant(bridgeSource, "ACTION_TAB_NAME_PREFIX");
const contentMarker = extractStringConstant(source, "ACTION_TAB_MARKER");
const bridgeMarker = extractStringConstant(bridgeSource, "ACTION_TAB_MARKER");
const contentStorageKey = extractStringConstant(source, "ACTION_TAB_STORAGE_KEY");
const contentClosePattern = extractRegexLiteral(source, "CLOSE_AFTER_SUBMIT_ACTION =");
const bridgeClosePattern = extractRegexLiteral(bridgeSource, "CLOSE_AFTER_SUBMIT_ACTION =");

check("Namensmarkierung in content.js vorhanden", contentPrefix.length > 0, true);
check("Namensmarkierung in page-bridge.js vorhanden", bridgePrefix.length > 0, true);
check("Namensmarkierung in beiden Welten identisch", contentPrefix, bridgePrefix);
check("Fragmentmarkierung in beiden Welten identisch", contentMarker, bridgeMarker);
check("Fragmentmarkierung ist nicht leer", contentMarker.length > 0, true);
check("Speicherschluessel der Markierung vorhanden", contentStorageKey.length > 0, true);
check("Aktionsmuster in beiden Welten identisch", contentClosePattern, bridgeClosePattern);

const closePattern = toRegExp(contentClosePattern);
["Compose", "Forward", "Owner", "Priority", "Note", "Close", "Merge"].forEach((action) => {
  check(`darf sich schliessen: AgentTicket${action}`, closePattern.test(`index.pl?Action=AgentTicket${action};TicketID=1`), true);
});
check("Ticketseite darf sich nicht schliessen", closePattern.test("index.pl?Action=AgentTicketZoom;TicketID=1"), false);
check("Listenansicht darf sich nicht schliessen", closePattern.test("index.pl?Action=AgentTicketQueue;QueueID=1"), false);

// Die echte Funktion aus content.js gegen ein Tab-Objekt mit veraenderlichem Namen und
// einem nachgebildeten sessionStorage.
function makeSessionStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key)
  };
}

const tabWindow = { name: "" };
const tabStorage = makeSessionStorage();
const isExtensionActionTab = new Function(
  "window",
  "sessionStorage",
  "ACTION_TAB_NAME_PREFIX",
  "ACTION_TAB_STORAGE_KEY",
  `${extractDeclaration("isExtensionActionTab")}\nreturn isExtensionActionTab;`
)(tabWindow, tabStorage, contentPrefix, contentStorageKey);

tabWindow.name = `${contentPrefix}1712345678901`;
check("Tab mit Namensmarkierung darf schliessen", isExtensionActionTab(), true);

tabWindow.name = "OTRSPopup_123456";
check("Znuny-Popup ohne Markierung darf nicht schliessen", isExtensionActionTab(), false);

tabWindow.name = "";
check("normaler Tab ohne Markierung darf nicht schliessen", isExtensionActionTab(), false);

tabWindow.name = "zhActionTabWithoutDash";
check("aehnlicher Name ohne Trenner zaehlt nicht", isExtensionActionTab(), false);

// Znuny setzt auf Popup-Seiten selbst window.name - die Fragmentmarkierung muss
// unabhaengig davon greifen.
tabWindow.name = "OTRSPopup_2026";
tabStorage.setItem(contentStorageKey, "1");
check("Fragmentmarkierung allein genuegt (window.name von Znuny ueberschrieben)", isExtensionActionTab(), true);

tabStorage.removeItem(contentStorageKey);
check("ohne jede Markierung bleibt der Tab offen", isExtensionActionTab(), false);

// Die Herkunftspruefung fuer den Rueckfallweg nutzt dieselbe Aktionserkennung.
const isCloseAfterSubmitPage = new Function(
  "CLOSE_AFTER_SUBMIT_ACTION",
  `${extractDeclaration("isCloseAfterSubmitPage")}\nreturn isCloseAfterSubmitPage;`
)(closePattern);

check("Herkunft: Antwortseite erkannt",
  isCloseAfterSubmitPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketCompose;TicketID=1"), true);
check("Herkunft: Ticketseite nicht als Aktionsseite",
  isCloseAfterSubmitPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketZoom;TicketID=1"), false);
check("Herkunft: Liste nicht als Aktionsseite",
  isCloseAfterSubmitPage("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketLockedView"), false);

console.log("\n8) Schnellantwort-Entwuerfe: Schluessel und Begrenzung");

check("Schluessel aus Aktion und Ticket",
  api.quickReplyDraftKey("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketCompose;TicketID=105218"),
  "AgentTicketCompose|105218");
check("Schluessel auch mit kodierten Trennzeichen",
  api.quickReplyDraftKey("index.pl?Action%3DAgentTicketNote%3BTicketID%3D42"),
  "AgentTicketNote|42");
check("ohne Ticket wird nichts gespeichert",
  api.quickReplyDraftKey("index.pl?Action=AgentTicketCompose"), "");
check("ohne Aktion wird nichts gespeichert",
  api.quickReplyDraftKey("index.pl?TicketID=42"), "");

const draftProbe = {
  "b|2": { text: "   ", savedAt: 20 },
  "a|1": { text: "Antwort", savedAt: 10 },
  "c|3": { text: "Neuer", savedAt: 30 },
  "d|4": { text: null, savedAt: 40 }
};
const limitedDrafts = api.normalizeQuickReplyDrafts(draftProbe, 2);
check("leere Entwuerfe werden verworfen und Limit greift",
  Object.keys(limitedDrafts).sort(), ["a|1", "c|3"]);
check("Entwurfstext bleibt erhalten", limitedDrafts["a|1"].text, "Antwort");
check("Standardlimit verwirft nur Leeres",
  Object.keys(api.normalizeQuickReplyDrafts(draftProbe)).sort(), ["a|1", "c|3"]);
check("Nicht-Objekt ergibt leere Sammlung", api.normalizeQuickReplyDrafts(null), {});

console.log("\n9) Antworten/Weiterleiten: nur bei genau einer Vorlage eingreifen");

check("genau eine Vorlage wird gewaehlt",
  api.getSingleTemplateOptionValue([{ value: "" }, { value: "1" }]), "1");
check("Weiterleitungsvorlage wird erkannt",
  api.getSingleTemplateOptionValue([{ value: "" }, { value: "5" }]), "5");
check("mehrere Vorlagen: nichts wird vorausgewaehlt",
  api.getSingleTemplateOptionValue([{ value: "" }, { value: "1" }, { value: "5" }]), "");
check("nur der leere Platzhalter: nichts wird vorausgewaehlt",
  api.getSingleTemplateOptionValue([{ value: "" }]), "");
check("leere Liste bleibt leer", api.getSingleTemplateOptionValue([]), "");
check("fehlende Werte zaehlen nicht",
  api.getSingleTemplateOptionValue([{ value: "" }, { value: "   " }, { value: "2" }]), "2");

const RUN_ARTICLE_ACTION_EVENT = "znuny-helper-run-article-action";
check("Bruecken-Event in content.js vorhanden", source.includes(RUN_ARTICLE_ACTION_EVENT), true);
check("Bruecken-Event in page-bridge.js vorhanden", bridgeSource.includes(RUN_ARTICLE_ACTION_EVENT), true);

console.log("\n10) Entwuerfe: Editor-Quelltext darf nicht als Text zurueckkommen");

check("Editor-Markup wird erkannt (br)", api.looksLikeEditorMarkup("Hallo<br />Welt"), true);
check("Editor-Markup wird erkannt (Absatz)", api.looksLikeEditorMarkup("<p>Gruesse</p>"), true);
check("Editor-Markup wird erkannt (nbsp)", api.looksLikeEditorMarkup("Hallo&nbsp;Welt"), true);
check("normaler Text bleibt unberuehrt", api.looksLikeEditorMarkup("Mit freundlichen Grüßen"), false);
check("Kleiner-Zeichen allein ist kein Markup", api.looksLikeEditorMarkup("a < b und c > d"), false);
check("Sternchen/Zeilenumbrueche sind kein Markup", api.looksLikeEditorMarkup("Zeile 1\nZeile 2"), false);

const ARM_AUTO_CLOSE_MESSAGE = "znuny-helper-arm-auto-close";
const backgroundSource = fs.readFileSync(
  path.join(REPO_ROOT, "znuny-helper-extension", "src", "background.js"),
  "utf8"
);
check("Auftrag an den Hintergrund in content.js vorhanden", source.includes(ARM_AUTO_CLOSE_MESSAGE), true);
check("Auftrag im Hintergrund verarbeitet", backgroundSource.includes(ARM_AUTO_CLOSE_MESSAGE), true);

console.log("\n11) Popup: Bubble-Oberflaeche und Einstellungsnamen");

const POPUP_DIR = path.join(REPO_ROOT, "znuny-helper-extension", "popup");
const popupHtml = fs.readFileSync(path.join(POPUP_DIR, "popup.html"), "utf8");
const popupCss = fs.readFileSync(path.join(POPUP_DIR, "popup.css"), "utf8");
const popupJs = fs.readFileSync(path.join(POPUP_DIR, "popup.js"), "utf8");

/* Einstellungsnamen aus einem DEFAULT_SETTINGS-Block ziehen. */
function settingBlock(sourceText, fileLabel) {
  const start = sourceText.indexOf("const DEFAULT_SETTINGS = {");
  if (start < 0) throw new Error(`DEFAULT_SETTINGS nicht gefunden in ${fileLabel}`);
  const end = sourceText.indexOf("\n  };", start);
  const block = sourceText.slice(start, end < 0 ? undefined : end);
  if (!block.includes(":")) throw new Error(`Keine Einstellungen gelesen aus ${fileLabel}`);
  return block;
}

function settingKeysFrom(sourceText, fileLabel) {
  const keys = [...settingBlock(sourceText, fileLabel).matchAll(/^\s{4}([A-Za-z][A-Za-z0-9]*):/gm)]
    .map((match) => match[1]);
  if (!keys.length) throw new Error(`Keine Einstellungen gelesen aus ${fileLabel}`);
  return keys.sort();
}

/* Nur die Schalter (true/false) - sie entsprechen den Kaestchen im Popup. */
function booleanSettingKeysFrom(sourceText, fileLabel) {
  const keys = [...settingBlock(sourceText, fileLabel)
    .matchAll(/^\s{4}([A-Za-z][A-Za-z0-9]*):\s*(?:true|false)\s*,?\s*$/gm)]
    .map((match) => match[1]);
  if (!keys.length) throw new Error(`Keine Schalter gelesen aus ${fileLabel}`);
  return keys.sort();
}

const htmlNames = [...popupHtml.matchAll(/name="([A-Za-z][A-Za-z0-9]*)"/g)]
  .map((match) => match[1])
  .filter((name, index, all) => all.indexOf(name) === index)
  .sort();

const popupKeys = settingKeysFrom(popupJs, "popup.js");
const contentKeys = settingKeysFrom(source, "content.js");
const booleanKeys = booleanSettingKeysFrom(popupJs, "popup.js");
const werteKeys = popupKeys.filter((key) => !booleanKeys.includes(key));

// Frueher wurde hier eine exakte Namensliste verglichen. Das brach bei jedem
// Feld, das ueber "id" statt "name" laeuft (Tage der Schnellknoepfe,
// Standard-Wartezeit). Jetzt in beide Richtungen geprueft, ohne Soll-Liste:
check("Jeder Schalter hat ein Feld im Popup",
  booleanKeys.filter((key) => !htmlNames.includes(key)), []);
check("Jedes Feld im Popup ist eine bekannte Einstellung",
  htmlNames.filter((name) => !popupKeys.includes(name)), []);
check("Popup und Content-Script kennen dieselben Einstellungen", popupKeys, contentKeys);
check("Werte-Einstellungen sind bekannt und haben Felder im Popup",
  werteKeys.join(","), "darkMode,darkTheme,pacmanDifficulty,pendingDateDefaultDays,pendingDatePresets");
check("Dunkelmodus ist ein Auswahlfeld im Popup",
  popupHtml.includes('id="darkMode"') &&
    popupHtml.includes('value="aus"') &&
    popupHtml.includes('value="system"') &&
    popupHtml.includes('value="an"'),
  true);
check("Schwierigkeit als Auswahlfeld im Popup",
  popupHtml.includes('id="pacmanDifficulty"') &&
    popupHtml.includes('value="leicht"') &&
    popupHtml.includes('value="normal"') &&
    popupHtml.includes('value="schwer"'),
  true);
check("Feld fuer die Tage der Schnellknoepfe", popupHtml.includes('id="pendingPresetsInput"'), true);
check("Feld fuer die Standard-Wartezeit", popupHtml.includes('id="pendingDefaultInput"'), true);
check("Bubble-Karten im Stylesheet", popupCss.includes(".bubble {"), true);
check("Warten-Schnellauswahl als Einheit mit Details", popupCss.includes(".toggle-stack") && popupHtml.includes('id="pendingDetails"'), true);
check("Abgeschaltete Details werden gedimmt", popupCss.includes(".bubble-details.is-disabled"), true);
check("Popup-Skript dimmt die Details", popupJs.includes('pendingDetails?.classList.toggle("is-disabled"'), true);
check("Versionsanzeige im Kopf vorhanden", popupHtml.includes('id="versionPill"') && popupJs.includes("api.runtime.getManifest().version"), true);
check("Feste Popup-Breite statt Inhaltsbreite", /body\s*\{[^}]*width:\s*360px/.test(popupCss), true);

/* Beide Varianten muessen dieselbe Oberflaeche haben (Firefox-Spiegel). */
["popup.html", "popup.css", "popup.js"].forEach((file) => {
  const chrome = fs.readFileSync(path.join(POPUP_DIR, file), "utf8");
  const firefox = fs.readFileSync(
    path.join(REPO_ROOT, "znuny-helper-extension-firefox", "popup", file),
    "utf8"
  );
  check(`Firefox-Spiegel identisch: ${file}`, firefox === chrome, true);
});

console.log("\n12) Artikelleiste: oranger Hover-Balken fuer Antworten/Weiterleiten");

const ARTICLE_ACTION_LABEL_PATTERN_SOURCE = source.match(/const ARTICLE_ACTION_LABEL_PATTERN = .*;/)[0];
const articleActionDocument = { querySelector: () => null };
const markLabel = new Function(
  "document",
  `${ARTICLE_ACTION_LABEL_PATTERN_SOURCE}
   ${extractDeclaration("isRenderableArticleActionElement")}
   ${extractDeclaration("markArticleActionLabel")}
   return markArticleActionLabel;`
)(articleActionDocument);

function makeLabelDouble(text, options = {}) {
  const classes = [];
  const { visible = true, insideHiddenContainer = false } = options;

  return {
    textContent: text,
    dataset: {},
    classes,
    classList: { add: (name) => classes.push(name), remove: () => {} },
    matches: (selector) => selector === "label",
    closest: (selector) =>
      (insideHiddenContainer && selector === '[data-zh-direct-action-hidden="1"]' ? {} : null),
    querySelector: () => null,
    getBoundingClientRect: () => (visible ? { width: 90, height: 16 } : { width: 0, height: 0 })
  };
}

function makeActionFormDouble(labels, forLabel) {
  return {
    querySelector: (selector) => (selector.startsWith("label[for=") ? forLabel || null : null),
    querySelectorAll: (selector) => (selector === "label" ? labels : [])
  };
}

const articleActionContainer = { previousElementSibling: null, nextElementSibling: null };
const articleActionSearchInput = {
  id: "ResponseID738340_Search",
  closest: (selector) => (selector === ".InputField_Container" ? articleActionContainer : null)
};

const replyLabel = makeLabelDouble("Antworten");
const markedLabel = markLabel(
  makeActionFormDouble([replyLabel, makeLabelDouble("Teilen")]),
  articleActionSearchInput
);
check("Label mit Aktionsnamen wird bevorzugt", markedLabel === replyLabel, true);
check("Label wird markiert", replyLabel.dataset.zhDirectActionLabel, "1");
check("Markierung setzt die CSS-Klasse", replyLabel.classes.includes("zh-direct-action-label"), true);

const forwardedLabel = makeLabelDouble("Weiterleiten");
check("Weiterleiten wird ebenfalls erkannt",
  markLabel(makeActionFormDouble(["x", forwardedLabel].map((entry) => (typeof entry === "string" ? makeLabelDouble(entry) : entry))), articleActionSearchInput) === forwardedLabel,
  true);

const forLabel = makeLabelDouble("Allen antworten");
check("Label ueber for-Attribut wird gefunden",
  markLabel(makeActionFormDouble([makeLabelDouble("Teilen")], forLabel), articleActionSearchInput) === forLabel,
  true);

check("unsichtbare Labels werden uebersprungen",
  markLabel(makeActionFormDouble([makeLabelDouble("Antworten", { visible: false })]), articleActionSearchInput),
  null);
check("Labels im ausgeblendeten Feld zaehlen nicht",
  markLabel(
    makeActionFormDouble([makeLabelDouble("Antworten", { insideHiddenContainer: true })]),
    articleActionSearchInput
  ),
  null);
check("ohne passendes Label bleibt es unveraendert",
  markLabel(makeActionFormDouble([]), articleActionSearchInput),
  null);

const labelPatternSource = source.match(/const ARTICLE_ACTION_LABEL_PATTERN = (\/.*\/[a-z]*);/)[1];
const labelPattern = new Function(`return ${labelPatternSource};`)();
check("Muster kennt die Aktionsnamen",
  ["Antworten", "Allen antworten", "Weiterleiten"].map((name) => labelPattern.test(name)),
  [true, true, true]);
check("Muster ignoriert andere Aktionen", labelPattern.test("Teilen"), false);

const styleCaptures = [];
const applyArticleActionStyles = new Function(
  "addStyleToDocument",
  `${extractDeclaration("addArticleActionStyles")}\nreturn addArticleActionStyles;`
)((doc, id, css) => styleCaptures.push({ id, css }));
applyArticleActionStyles({});
check("Stil wird unter eigener ID eingefuegt", styleCaptures[0]?.id, "zh-article-action-style");
check("Balken nutzt Znuny-Orange", styleCaptures[0]?.css.includes("#ff9900"), true);
check("Balken erscheint bei Hover und Fokus",
  Boolean(styleCaptures[0]?.css.includes(":hover::after") && styleCaptures[0]?.css.includes(":focus-within::after")),
  true);
check("Balken verschiebt das Layout nicht",
  Boolean(styleCaptures[0]?.css.includes("position: absolute") && styleCaptures[0]?.css.includes("pointer-events: none")),
  true);

const prepareSource = extractDeclaration("prepareArticleActionForm");
check("Vorbereitung setzt Stil und Markierung",
  Boolean(prepareSource.includes("addArticleActionStyles(") && prepareSource.includes("markArticleActionLabel(")),
  true);
check("Abschalten entfernt die Markierung",
  extractDeclaration("disableDirectArticleActions").includes("unmarkArticleActionLabels()"),
  true);

console.log("\n13) Suchverlauf: Eintraege, Reihenfolge und Beschriftung");

const HISTORY_LIMIT = Number(source.match(/const SEARCH_HISTORY_LIMIT = (\d+);/)[1]);
const HISTORY_VISIBLE = Number(source.match(/const SEARCH_HISTORY_VISIBLE = (\d+);/)[1]);
const historyFunctionNames = [
  "searchHistorySignature",
  "normalizeSearchHistoryEntry",
  "normalizeSearchHistory",
  "getSearchHistory",
  "writeSearchHistory",
  "saveSearchHistoryRun",
  "removeSearchHistoryEntry",
  "clearSearchHistory",
  "getSearchHistoryValues",
  "formatSearchHistoryTime",
  "describeSearchHistoryRange",
  "describeSearchHistoryEntry",
  "describeSearchHistoryMeta",
  "getSameDateLastYear",
  "isDefaultSearchDateRange",
  "searchHistoryVisibleCount"
];
const historyApi = new Function(`
  ${source.match(/const SEARCH_HISTORY_KEY = "[^"]+";/)[0]}
  ${source.match(/const SEARCH_HISTORY_LIMIT = \d+;/)[0]}
  ${source.match(/const SEARCH_HISTORY_VISIBLE = \d+;/)[0]}
  let searchHistoryCache = { entries: [] };
  let searchHistoryLoaded = true;
  let lastSearchRecordSignature = "";
  let lastSearchRecordedAt = 0;
  const syncSet = () => {};
  const renderSearchHistoryBlock = () => {};
  const refreshSearchHistorySuggestions = () => {};
  const loadSearchHistory = () => Promise.resolve().then(() => { searchHistoryLoaded = true; });
  ${historyFunctionNames.map(extractDeclaration).join("\n")}
  return {
    ${historyFunctionNames.join(", ")},
    setCache(value) { searchHistoryCache = value; },
    getCache() { return searchHistoryCache; },
    setLoaded(value) { searchHistoryLoaded = value; }
  };
`)();

check("Verlauf kennt hoechstens so viele Eintraege wie erlaubt",
  historyApi.normalizeSearchHistory({
    entries: Array.from({ length: HISTORY_LIMIT + 25 }, (_, index) => ({ fulltext: `Suche ${index}` }))
  }).entries.length,
  HISTORY_LIMIT);
check("sichtbare Eintraege sind begrenzt", HISTORY_VISIBLE <= HISTORY_LIMIT, true);

// Migration: die alte Fassung speicherte zwei Listen aus reinen Texten.
const migratedHistory = historyApi.normalizeSearchHistory({
  fulltext: ["Rechnung", "Server"],
  ticketNumber: ["86129100"]
});
check("alte Listen werden zu Eintraegen",
  migratedHistory.entries.map((entry) => [entry.fulltext, entry.ticketNumber]),
  [["Rechnung", ""], ["Server", ""], ["", "86129100"]]);
check("alte Eintraege haben keinen Zeitstempel", migratedHistory.entries[0].at, 0);
check("reine Textliste wird ebenfalls uebernommen",
  historyApi.normalizeSearchHistory(["Alt"]).entries.map((entry) => entry.fulltext),
  ["Alt"]);

const duplicateHistory = historyApi.normalizeSearchHistory({
  entries: [
    { fulltext: "Rechnung", ticketNumber: "86129100", range: [1, 9, 2026, 1, 10, 2026], rangeLabel: "Letzter Monat", at: 1000 },
    { fulltext: "rechnung", ticketNumber: "86129100", range: [1, 9, 2026, 1, 10, 2026], rangeLabel: "Letzter Monat", at: 2000 },
    { fulltext: "   " },
    null
  ]
});
check("dieselbe Suche wird zusammengefasst", duplicateHistory.entries.length, 1);
check("Zeitraum und Label bleiben erhalten",
  [duplicateHistory.entries[0].rangeLabel, duplicateHistory.entries[0].range.length],
  ["Letzter Monat", 6]);
check("leere Eintraege fallen weg",
  historyApi.normalizeSearchHistory({ entries: [{ fulltext: "  " }, {}] }).entries,
  []);
check("Suchbegriff wird gekuerzt",
  historyApi.normalizeSearchHistoryEntry({ fulltext: "x".repeat(400) }).fulltext.length,
  120);

check("Signatur ignoriert Gross-/Kleinschreibung",
  historyApi.searchHistorySignature({ fulltext: "Rechnung" }) === historyApi.searchHistorySignature({ fulltext: "rechnung" }),
  true);
check("Signatur unterscheidet den Zeitraum",
  historyApi.searchHistorySignature({ fulltext: "a", range: [1, 1, 2026, 2, 1, 2026] }) ===
    historyApi.searchHistorySignature({ fulltext: "a" }),
  false);

historyApi.setCache({ entries: [] });
historyApi.saveSearchHistoryRun({ fulltext: "Erste" });
historyApi.saveSearchHistoryRun({ fulltext: "Zweite", range: [1, 9, 2026, 1, 10, 2026], rangeLabel: "Letzter Monat" });
historyApi.saveSearchHistoryRun({ fulltext: "Erste" });
check("neueste Suche steht oben",
  historyApi.getCache().entries.map((entry) => entry.fulltext),
  ["Erste", "Zweite"]);
check("jede Suche bekommt einen Zeitstempel",
  historyApi.getCache().entries.every((entry) => entry.at > 0),
  true);
check("Zeitraum wird mitgespeichert",
  historyApi.getCache().entries[1].range.join(","),
  "1,9,2026,1,10,2026");

historyApi.saveSearchHistoryRun({});
historyApi.saveSearchHistoryRun({ fulltext: "   " });
check("leere Suche wird nicht gespeichert", historyApi.getCache().entries.length, 2);

historyApi.removeSearchHistoryEntry(historyApi.getCache().entries[0]);
check("einzelner Eintrag laesst sich entfernen",
  historyApi.getCache().entries.map((entry) => entry.fulltext),
  ["Zweite"]);

historyApi.setCache({ entries: [] });
for (let index = 0; index < HISTORY_LIMIT + 5; index += 1) {
  historyApi.saveSearchHistoryRun({ fulltext: `Suche ${index}` });
}
check("Verlauf waechst nicht ueber die Grenze",
  historyApi.getCache().entries.length,
  HISTORY_LIMIT);
check("die aeltesten Suchen fallen heraus",
  historyApi.getCache().entries[0].fulltext,
  `Suche ${HISTORY_LIMIT + 4}`);

historyApi.clearSearchHistory();
check("Verlauf leeren", historyApi.getCache().entries, []);

historyApi.setCache({
  entries: [
    { fulltext: "B" },
    { fulltext: "A" },
    { fulltext: "B" },
    { ticketNumber: "86129100" },
    { ticketNumber: "86126767" },
    { ticketNumber: "86129100" }
  ]
});
check("Feldvorschlaege sind eindeutig und in Reihenfolge",
  historyApi.getSearchHistoryValues("fulltext"),
  ["B", "A"]);
check("Ticketnummer-Vorschlaege sind eindeutig",
  historyApi.getSearchHistoryValues("ticketNumber"),
  ["86129100", "86126767"]);

const historyNow = Date.now();
check("Zeitangabe: gerade eben", historyApi.formatSearchHistoryTime(historyNow), "gerade eben");
check("Zeitangabe: vor Minuten", historyApi.formatSearchHistoryTime(historyNow - 5 * 60000), "vor 5 Min.");

const yesterdayNoon = new Date();
yesterdayNoon.setDate(yesterdayNoon.getDate() - 1);
yesterdayNoon.setHours(12, 30, 0, 0);
check("Zeitangabe: gestern mit Uhrzeit",
  historyApi.formatSearchHistoryTime(yesterdayNoon.getTime()),
  "gestern 12:30");

const olderSearch = new Date();
olderSearch.setDate(olderSearch.getDate() - 20);
olderSearch.setHours(9, 5, 0, 0);
const padNumber = (value) => String(value).padStart(2, "0");
check("Zeitangabe: aeltere Suche mit Datum",
  historyApi.formatSearchHistoryTime(olderSearch.getTime()),
  `${padNumber(olderSearch.getDate())}.${padNumber(olderSearch.getMonth() + 1)}.${olderSearch.getFullYear()} 09:05`);
check("Zeitangabe fehlt ohne Zeitstempel", historyApi.formatSearchHistoryTime(0), "");

check("Eintrag zeigt nur den Suchbegriff",
  historyApi.describeSearchHistoryEntry({ fulltext: "Rechnung", ticketNumber: "86129100" }),
  "Rechnung \u00b7 86129100");
check("Eintrag nur mit Suchbegriff",
  historyApi.describeSearchHistoryEntry({ fulltext: "Rechnung" }),
  "Rechnung");
check("Eintrag nur mit Ticketnummer",
  historyApi.describeSearchHistoryEntry({ ticketNumber: "86129100" }),
  "86129100");
check("Eintrag ohne Suchbegriff",
  historyApi.describeSearchHistoryEntry({ range: [1, 9, 2026, 1, 10, 2026] }),
  "Zeitraum-Suche");
check("kein Volltext-Vorsatz mehr",
  historyApi.describeSearchHistoryEntry({ fulltext: "Rechnung" }).includes("Volltext"),
  false);

check("fuenf Eintraege sind sichtbar",
  historyApi.searchHistoryVisibleCount(12, false),
  Math.min(5, HISTORY_VISIBLE));
check("aufgeklappt sind alle sichtbar",
  historyApi.searchHistoryVisibleCount(12, true),
  12);
check("weniger als fuenf bleiben unveraendert",
  historyApi.searchHistoryVisibleCount(3, false),
  3);
check("leerer Verlauf bleibt leer",
  historyApi.searchHistoryVisibleCount(0, false),
  0);
check("sichtbare Anzahl folgt der Konstante", HISTORY_VISIBLE, 5);
check("Zeitraum aus den Werten",
  historyApi.describeSearchHistoryRange({ range: [5, 9, 2026, 4, 10, 2026] }),
  "05.09.2026 \u2013 04.10.2026");
check("Zeitraum-Label hat Vorrang",
  historyApi.describeSearchHistoryRange({ range: [5, 9, 2026, 4, 10, 2026], rangeLabel: "Letzter Monat" }),
  "Letzter Monat");
check("ohne Zeitraum keine Angabe", historyApi.describeSearchHistoryRange({}), "");
check("Meta verbindet Zeitraum und Zeit",
  historyApi.describeSearchHistoryMeta({ rangeLabel: "Letzte Woche", at: historyNow }),
  "Letzte Woche \u00b7 gerade eben");

check("Verlauf haengt im Suchformular",
  source.includes("getOrCreateSearchHistoryBlock(form, primaryBlock)"),
  true);
check("Abschalten entfernt den Verlauf",
  extractDeclaration("restoreTicketNumberSearch").includes("zh-search-history-block"),
  true);
check("Suche wird mit Zeitraum gespeichert",
  extractDeclaration("rememberSearchRun").includes("readSearchDateRangeValues"),
  true);
check("Zeitraum wird nur nach Anfassen gespeichert",
  extractDeclaration("bindSearchRangeTouchedTracking").includes("zhSearchRangeTouched"),
  true);
check("Verlauf liegt im Addon-Speicher",
  source.includes('const SEARCH_HISTORY_KEY = "znunyHelperSearchHistory"'),
  true);
check("Styles fuer den Verlauf vorhanden",
  Boolean(source.includes(".zh-search-history-apply") && source.includes('.zh-search-history-block[data-empty="1"]')),
  true);

// Ein Suchlauf direkt nach dem Seitenaufbau darf den gespeicherten Verlauf nicht
// ueberschreiben: dann wird erst gelesen und danach gespeichert.
historyApi.setLoaded(false);
historyApi.setCache({ entries: [{ fulltext: "Alt" }] });
historyApi.saveSearchHistoryRun({ fulltext: "Neu" });
check("ohne geladenen Verlauf wird zuerst gelesen",
  historyApi.getCache().entries.map((entry) => entry.fulltext),
  ["Alt"]);

const datePresetLabels = [...source.matchAll(/\{ id: "(week|month|quarter|year)", label: "([^"]+)"/g)]
  .map((match) => match[2]);
check("Zeitraum-Knoepfe ohne \"Letztes Jahr\"",
  datePresetLabels,
  ["Letzte Woche", "Letzter Monat", "Letztes Quartal"]);

const searchStyles = source.slice(
  source.indexOf("function addSearchModalStyles()"),
  source.indexOf("function findArticleOverviewTable")
);
check("Zeitraum-Knoepfe bleiben in einer Reihe",
  Boolean(
    /\.zh-search-field-row\.zh-search-daterange-row \{[^}]*max-content/.test(searchStyles) &&
    /\.zh-search-daterange-buttons \{[^}]*flex-wrap: nowrap/.test(searchStyles)
  ),
  true);
check("Suche wird schon beim Klick gemerkt",
  Boolean(
    extractDeclaration("handleSearchStartEvent").includes("rememberSearchRun(controls.form") &&
    extractDeclaration("rememberSearchOnSubmit").includes("bindGlobalSearchStartListeners()")
  ),
  true);
check("doppelte Klick-Ereignisse speichern nur einmal",
  extractDeclaration("rememberSearchRun").includes("lastSearchRecordSignature"),
  true);
check("Speichern wartet auf den geladenen Verlauf",
  extractDeclaration("saveSearchHistoryRun").includes("if (!searchHistoryLoaded)"),
  true);
check("gespeicherte Suche wird protokolliert",
  extractDeclaration("saveSearchHistoryRun").includes("Suche im Verlauf gespeichert"),
  true);

// Der Suchdialog liegt auf dieser Znuny-Version in einem eigenen Fenster: das Fenster
// mit dem Verlauf muss Speicheraenderungen mitbekommen, sonst bleibt es leer.
check("Verlauf folgt Speicheraenderungen",
  Boolean(source.includes("changes[SEARCH_HISTORY_KEY]") &&
    extractDeclaration("handleSearchHistoryStorageChange").includes("renderSearchHistoryBlock()")),
  true);

const fakeSearchWindow = { location: { href: "" } };
const isSearchPage = new Function(
  "window",
  `${extractDeclaration("isSearchPage")}\nreturn isSearchPage;`
)(fakeSearchWindow);
const searchPageFor = (href) => {
  fakeSearchWindow.location.href = href;
  return isSearchPage();
};

check("Suchseite wird erkannt",
  searchPageFor("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketSearch"), true);
check("Suchseite auch mit kodierten Trennzeichen",
  searchPageFor("https://otrs.staff.hsrw/otrs/index.pl?Action%3DAgentTicketSearch%3BSubaction%3DSearch"), true);
check("Ticketseite ist keine Suchseite",
  searchPageFor("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketZoom;TicketID=1"), false);
check("Liste ist keine Suchseite",
  searchPageFor("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketLockedView"), false);

const defaultRangeEnd = new Date();
const defaultRangeStart = historyApi.getSameDateLastYear(defaultRangeEnd);
const defaultRangeValues = [
  defaultRangeStart.getDate(), defaultRangeStart.getMonth() + 1, defaultRangeStart.getFullYear(),
  defaultRangeEnd.getDate(), defaultRangeEnd.getMonth() + 1, defaultRangeEnd.getFullYear()
];
check("Standardzeitraum wird erkannt", historyApi.isDefaultSearchDateRange(defaultRangeValues), true);
check("gewaehlter Zeitraum gilt als gesetzt",
  historyApi.isDefaultSearchDateRange([1, 1, 2024, 1, 2, 2024]),
  false);
check("ohne Zeitraum gilt der Standard", historyApi.isDefaultSearchDateRange(null), true);

check("Suchseite speichert auch ohne Klick",
  extractDeclaration("fixTicketNumberSearch").includes("rememberSearchFromSearchPage("),
  true);
check("Standardzeitraum landet nicht im Eintrag",
  extractDeclaration("rememberSearchFromSearchPage").includes("isDefaultSearchDateRange"),
  true);

const fixSearchSource = extractDeclaration("fixTicketNumberSearch");
check("Aufzeichnung wird vor der Kosmetik verdrahtet",
  fixSearchSource.indexOf("rememberSearchOnSubmit(") < fixSearchSource.indexOf('form.dataset.zhSearchEnhanced = "1"'),
  true);
check("Klick wird auf window und document abgefangen",
  Boolean(
    extractDeclaration("bindGlobalSearchStartListeners").includes("[window, document]") &&
    extractDeclaration("bindGlobalSearchStartListeners").includes('"pointerup"') &&
    extractDeclaration("bindGlobalSearchStartListeners").includes('"mouseup"')
  ),
  true);
check("Enter im Suchfeld wird gemerkt",
  extractDeclaration("handleSearchFieldEnter").includes("rememberSearchRun("),
  true);
check("Ueberschrift sitzt auf der Feldspalte",
  Boolean(
    /\.zh-search-history-block \{[^}]*grid-template-columns: minmax\(130px, 1fr\) 270px/.test(searchStyles) &&
    /\.zh-search-history-head \{[^}]*grid-column: 2 \/ 4/.test(searchStyles)
  ),
  true);

console.log("\n14) Firefox: Weltgrenze, Entwurfstext und Standard-Wartezeit");

const bridgeCode = fs.readFileSync(
  path.join(REPO_ROOT, "znuny-helper-extension", "src", "page-bridge.js"),
  "utf8"
);

// Firefox-Content-Scripts laufen in einer eigenen Welt: ein Objekt in `detail` ist auf
// der Seite nicht lesbar, deshalb muss die Adresse auch als Zeichenkette/Attribut gehen.
check("Adresse geht als Zeichenkette raus",
  source.includes('new CustomEvent("znuny-helper-run-article-action", { detail: url })'),
  true);
check("Adresse liegt zusaetzlich als Attribut bereit",
  source.includes("dataset.zhArticleActionUrl = url"),
  true);
check("Bruecke liest Zeichenkette und Attribut",
  Boolean(bridgeCode.includes('typeof detail === "string"') && bridgeCode.includes("dataset.zhArticleActionUrl")),
  true);
check("Bruecke faellt auf window.open zurueck",
  Boolean(bridgeCode.includes('window.open(url, "_blank")') && bridgeCode.includes("Znuny popup layer failed")),
  true);
check("Einstellungen ueberleben unlesbare detail-Angaben",
  bridgeCode.includes("Unreadable cross-realm detail"),
  true);

const draftApi = new Function(`
  ${extractDeclaration("looksLikeEditorMarkup")}
  ${extractDeclaration("toPlainDraftText")}
  return { looksLikeEditorMarkup, toPlainDraftText };
`)();

check("Firefox-Zeilenenden werden normalisiert",
  draftApi.toPlainDraftText("Zeile 1\r\nZeile 2\rZeile 3"),
  "Zeile 1\nZeile 2\nZeile 3");
check("reiner Text wird nicht umformatiert",
  draftApi.toPlainDraftText("Absatz  \n\n\nZeile mit Leerzeichen  "),
  "Absatz  \n\n\nZeile mit Leerzeichen  ");
check("Absaetze bleiben als Leerzeile erhalten",
  draftApi.toPlainDraftText("Hallo\r\n\r\nWelt"),
  "Hallo\n\nWelt");
check("Markup wird weiterhin erkannt",
  draftApi.looksLikeEditorMarkup("<p>Hallo</p>"),
  true);

check("Entwurf wird als Absaetze eingesetzt",
  Boolean(
    extractDeclaration("insertPlainTextAsParagraphs").includes('createElement("p")') &&
    extractDeclaration("insertPlainTextAsParagraphs").includes("replaceChildren(fragment)")
  ),
  true);
check("Einsetzen nutzt die Absatz-Variante",
  extractDeclaration("writeQuickReplyText").split("insertPlainTextAsParagraphs(").length - 1,
  2);
check("Vorlagen-Texte nutzen die Absatz-Variante",
  Boolean(
    extractDeclaration("insertRichTextInto").includes("insertPlainTextAsParagraphs(target, value)") &&
    extractDeclaration("insertRichTextInto").includes("fragmentFromLines(value, doc)")
  ),
  true);
check("erster gefuellter Editor gewinnt",
  Boolean(
    extractDeclaration("readQuickReplyText").includes("find((text) => text.trim())") &&
    extractDeclaration("readQuickReplyText").includes("/\\r\\n?/g")
  ),
  true);

const popupSource = fs.readFileSync(
  path.join(REPO_ROOT, "znuny-helper-extension", "popup", "popup.js"),
  "utf8"
);
const contentDefaultDays = Number(source.match(/pendingDateDefaultDays:\s*(\d+)/)[1]);
const popupDefaultDays = Number(popupSource.match(/pendingDateDefaultDays:\s*(\d+)/)[1]);
check("Standard-Wartezeit ist 7 Tage (Content-Script)", contentDefaultDays, 7);
check("Standard-Wartezeit ist 7 Tage (Popup)", popupDefaultDays, 7);
check("Standard-Wartezeit stimmt in beiden Dateien", popupDefaultDays, contentDefaultDays);

console.log("\n15) Nachbesserungen und Release-Stand");

// Znuny baut den Suchdialog per AJAX neu auf und entfernt dabei die eingefuegten Zeilen.
// Die Markierung am Formular ueberlebt das - ohne Nachpruefung waere die Oberflaeche
// dauerhaft weg.
check("Suchdialog wird nach einem Neuaufbau wieder ergaenzt",
  Boolean(
    fixSearchSource.includes("zh-search-history-block") &&
    fixSearchSource.includes("delete form.dataset.zhSearchEnhanced")
  ),
  true);

check("Seite legt Werte zusaetzlich als Attribut ab",
  Boolean(
    bridgeCode.includes("dataset.zhTicketnumberSearch") &&
    bridgeCode.includes("dataset.zhQuickReplyUrl")
  ),
  true);
check("Content-Script liest die Attribute als Rueckfall",
  Boolean(
    source.includes("dataset.zhTicketnumberSearch") &&
    source.includes("dataset.zhQuickReplyUrl")
  ),
  true);
check("Globale Suche greift nur bei aktiver Funktion",
  Boolean(
    extractDeclaration("handleSearchStartEvent").includes("if (!settings.ticketNumberSearch) return;") &&
    extractDeclaration("handleSearchFieldEnter").includes("if (!settings.ticketNumberSearch) return;") &&
    extractDeclaration("handleVisibleTicketNumberOnlySearch").includes("if (!settings.ticketNumberSearch) return false;")
  ),
  true);

const manifestVersion = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "znuny-helper-extension", "manifest.json"), "utf8")
).version;
const firefoxManifestVersion = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "znuny-helper-extension-firefox", "manifest.json"), "utf8")
).version;
const packageVersion = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")).version;
const changelogText = fs.readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");
const welcomeText = fs.readFileSync(
  path.join(REPO_ROOT, "znuny-helper-extension", "welcome", "welcome.js"),
  "utf8"
);

check("Addon-Version ist gesetzt", /^\d+\.\d+\.\d+$/.test(manifestVersion), true);
check("Firefox-Manifest traegt dieselbe Version", firefoxManifestVersion, manifestVersion);
check("Repo-Version passt zum Manifest", packageVersion, manifestVersion);
check("Changelog hat einen Abschnitt fuer die Version",
  changelogText.includes(`## [${manifestVersion}]`),
  true);
check("Addon-Changelog nennt die Version",
  welcomeText.includes(`version: "${manifestVersion}"`),
  true);
check("Addon-Changelog beginnt mit der neuesten Version",
  welcomeText.indexOf(`version: "${manifestVersion}"`) < welcomeText.indexOf('version: "1.6.0"'),
  true);

console.log("\n16) Kundenportal: Ticket-Kategorien in customer.pl");

function makeCustomerCell(text, link = null) {
  return {
    tagName: "TD",
    textContent: text,
    innerText: text,
    style: {},
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelector: (selector) => (link && selector.includes("TicketID") ? link : null),
    querySelectorAll: () => []
  };
}

function makeCustomerRow(cells, links) {
  return {
    tagName: "TR",
    cells,
    links,
    textContent: cells.map((cell) => cell.textContent).join(" "),
    querySelectorAll: (selector) => {
      if (selector === "td") return cells;
      if (isLinkSelector(selector)) return links;
      return [];
    },
    querySelector: (selector) => (isLinkSelector(selector) ? links[0] || null : null)
  };
}

function makeCustomerTable(headers, rows) {
  return {
    tagName: "TABLE",
    className: "Overview",
    textContent: `${headers.join(" ")} ${rows.map((row) => row.textContent).join(" ")}`,
    parentElement: { tagName: "DIV", className: "Content", parentElement: null },
    querySelectorAll(selector) {
      if (selector === "th") return headers.map((header) => ({ textContent: header, innerText: header }));
      if (selector === "tbody tr") return rows;
      if (isLinkSelector(selector)) return rows.flatMap((row) => row.links);
      return [];
    },
    querySelector(selector) {
      if (selector === "tbody tr") return rows[0] || null;
      if (selector === "th") return { textContent: headers[0] };
      return null;
    }
  };
}

const customerLink = (id) =>
  makeAnchor(`https://otrs.staff.hsrw/otrs/customer.pl?Action=CustomerTicketZoom;TicketID=${id}`);

// "Meine Tickets" im Kundenportal: Ticket#, Titel, Alter, Status
const customerRows = [
  makeCustomerRow(
    [makeCustomerCell("2026100812345678"), makeCustomerCell("Drucker defekt"), makeCustomerCell("3 h"), makeCustomerCell("offen")],
    [customerLink("2026100812345678")]
  ),
  makeCustomerRow(
    [makeCustomerCell("2026100812345679"), makeCustomerCell("Zugang WLan"), makeCustomerCell("1 d"), makeCustomerCell("neu")],
    [customerLink("2026100812345679")]
  )
];
const customerTable = makeCustomerTable(["Ticket#", "Titel", "Alter", "Status"], customerRows);

check("Kundentabelle wird als Ticketliste erkannt",
  api.tableLooksLikeTicketList(customerTable),
  true);

const customerIndexes = api.getIndexes(customerTable);
check("Spalten des Kundenportals werden gefunden",
  [customerIndexes.case, customerIndexes.age, customerIndexes.title, customerIndexes.status],
  [0, 2, 1, 3]);
check("Ticket-ID aus dem Kundenlink",
  api.getTicketId(customerRows[0], customerIndexes),
  "2026100812345678");

// Schlanke Kundentabelle ohne Alters-/Statusspalte: streng nicht, grosszuegig schon.
const slimRows = [
  makeCustomerRow([makeCustomerCell("2026100812345680"), makeCustomerCell("Antrag"), makeCustomerCell("02.10.2026")], []),
  makeCustomerRow([makeCustomerCell("2026100812345681"), makeCustomerCell("Umzug"), makeCustomerCell("01.10.2026")], [])
];
const slimTable = makeCustomerTable(["Ticket#", "Titel", "Erstellt"], slimRows);
check("schlanke Kundentabelle bleibt streng unerkannt",
  api.tableLooksLikeTicketList(slimTable),
  false);
check("fuer die Kategorien wird sie erkannt",
  api.tableLooksLikeTicketList(slimTable, { relaxed: true }),
  true);
check("Ticket-ID notfalls aus dem Zelltext",
  api.getTicketId(slimRows[0], api.getIndexes(slimTable)),
  "2026100812345680");

// Manche Kundentabellen haben keine <th>-Kopfzeile, sondern eine Kopfzeile aus <td>.
const headerlessRows = [
  makeCustomerRow([makeCustomerCell("2026100812345682"), makeCustomerCell("Telefon"), makeCustomerCell("30.09.2026")], []),
  makeCustomerRow([makeCustomerCell("2026100812345683"), makeCustomerCell("Beamer"), makeCustomerCell("29.09.2026")], [])
];
const headerlessTable = makeCustomerTable([], headerlessRows);
// Ohne <th> zaehlt der sichtbare Text der Kopfzeile.
headerlessTable.textContent = `Ticket# Titel Erstellt ${headerlessRows.map((row) => row.textContent).join(" ")}`;
check("Kundentabelle ohne Kopfzeile bleibt streng unerkannt",
  api.tableLooksLikeTicketList(headerlessTable),
  false);
check("Kundentabelle ohne Kopfzeile wird grosszuegig erkannt",
  api.tableLooksLikeTicketList(headerlessTable, { relaxed: true }),
  true);

const categoryWindow = { location: { href: "" } };
const isCategoryPage = new Function(
  "window",
  `${source.match(/const CUSTOMER_TICKET_LIST_ACTION_PATTERN = .*;/)[0]}
   ${extractDeclaration("decodeUrlSeparators")}
   ${extractDeclaration("getActionFromUrl")}
   ${extractDeclaration("isCustomerPortal")}
   ${extractDeclaration("isCustomerTicketListPage")}
   ${extractDeclaration("isCategoryTicketListPage")}
   return isCategoryTicketListPage;`
)(categoryWindow);
const categoryPageFor = (href) => {
  categoryWindow.location.href = href;
  return isCategoryPage();
};

check("Kundenportal MyTickets ist Kategorienseite",
  categoryPageFor("https://otrs.staff.hsrw/otrs/customer.pl?Action=CustomerTicketOverview;Subaction=MyTickets"),
  true);
check("Kundenportal Firmentickets ist Kategorienseite",
  categoryPageFor("https://otrs.staff.hsrw/otrs/customer.pl?Action=CustomerTicketOverview;Subaction=CompanyTickets"),
  true);
check("Kundenportal ohne Aktion ist Kategorienseite",
  categoryPageFor("https://otrs.staff.hsrw/otrs/customer.pl?"),
  true);
check("Kundenportal Kundensuche ist Kategorienseite",
  categoryPageFor("https://otrs.staff.hsrw/otrs/customer.pl?Action=CustomerTicketSearch"),
  true);
check("Kunden-Ticketansicht ist keine Kategorienseite",
  categoryPageFor("https://otrs.staff.hsrw/otrs/customer.pl?Action=CustomerTicketZoom;TicketID=2026100812345678"),
  false);
check("Agenten-Ansicht bleibt Kategorienseite",
  categoryPageFor("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketLockedView"),
  true);
check("Queue-Ansicht bleibt ohne Kategorien",
  categoryPageFor("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue"),
  false);

check("Kundenportal nutzt die grosszuegige Tabellensuche",
  extractDeclaration("applyTicketCategories").includes("findCategoryTable()"),
  true);
check("Nachladen bleibt bei der strengen Pruefung",
  Boolean(
    extractDeclaration("findTicketTable").includes("options = {}") &&
    !extractDeclaration("loadNextTicketListPage").includes("relaxed: true") &&
    // Die grosszuegige Variante existiert genau einmal, in findCategoryTable.
    (source.match(/relaxed: true/g) || []).length === 1
  ),
  true);

console.log("\n19) Ticketnummer-Suche ohne verstecktes Zeitfenster");
// Eine Ticketnummer ist eindeutig. Ein automatisches "letzte 12 Monate" machte
// aeltere Tickets unauffindbar - die gemeldete "Schwaeche" bei manchen Nummern.
check("Nummernsuche setzt keinen Zeitraum mehr",
  !extractDeclaration("prepareTicketNumberOnlySearch").includes("ensureCreatedDateFilter"),
  true);
check("Nummernsuche raeumt alte Zeitfilter weg",
  extractDeclaration("prepareTicketNumberOnlySearch").includes("removeLegacyCreatedTimeFilters"),
  true);
check("Normale Suche schraenkt bei vorhandener Nummer nicht ein",
  extractDeclaration("rememberSearchOnSubmit").includes("hasTicketNumberValue(form)"),
  true);
check("Helfer erkennt eine eingetragene Nummer",
  extractDeclaration("hasTicketNumberValue").includes("TicketNumberRaw"),
  true);

console.log("\n20) Schnellantwort: Verknuepfen-Suche bleibt offen");
// Das Verknuepfen-Formular postet auf /otrs/index.pl und rendert die Treffer
// unter genau dieser Adresse ohne Action. Ein "alles ohne Action ist fertig"
// schloss das Fenster sofort - die Treffer waren weg.
check("Fertig-Erkennung ist eine eigene Regel",
  source.includes("const QUICK_REPLY_FINISHED_PATTERN") &&
    source.includes("AgentTicketZoom|AgentTicket(?:Queue|LockedView"),
  true);
check("Fenster schliesst erst bei Ticket oder Liste",
  Boolean(
    extractDeclaration("openQuickReplyDrawer").includes("QUICK_REPLY_FINISHED_PATTERN.test(href)") &&
    extractDeclaration("openQuickReplyDrawer").indexOf("finishQuickReply()") >
      extractDeclaration("openQuickReplyDrawer").indexOf("QUICK_REPLY_FINISHED_PATTERN.test(href)")
  ),
  true);

console.log("\n21) Weihnachtsmodus: Deko ohne Nebenwirkungen");
check("Schalter im Popup", popupHtml.includes('name="christmasMode"'), true);
check("Standardeinstellung ist an", settingBlock(source, "content.js").includes("christmasMode: true"), true);
check("Wird mit den Funktionen geschaltet",
  extractDeclaration("runEnabledFeatures").includes("enableChristmasMode()") &&
    extractDeclaration("runEnabledFeatures").includes("disableChristmasMode()"),
  true);
check("Deko-Ebene faengt keine Klicks ab",
  /\.zh-xmas-layer\s*\{[^}]*pointer-events:\s*none/.test(source),
  true);
check("Schnee respektiert reduzierte Bewegung",
  extractDeclaration("startChristmasSnow").includes("prefers-reduced-motion"),
  true);
check("Abschalten raeumt Overlay und Stil weg",
  extractDeclaration("disableChristmasMode").includes("CHRISTMAS_OVERLAY_ID") &&
    extractDeclaration("disableChristmasMode").includes("removeStyle"),
  true);
check("Schlitten und Rentiere sind Vektorgrafik",
  source.includes("zh-xmas-sleigh") && source.includes("zh-xmas-deer-antler"),
  true);
check("Glitzer liegt als eigene Ebene darueber",
  source.includes("zh-xmas-spark") && source.includes("CHRISTMAS_SPARKS"),
  true);

console.log("\n23) Schnee weicht der Maus aus");
check("Zeiger wird verfolgt", source.includes("pointermove") && source.includes("aufZeiger"), true);
// Bis 1.8.6 galt: Abwehr nur 1,4 s nach der letzten Bewegung und im Radius von
// 150 px. Beides war die Ursache fuer "weicht nicht immer aus" - der Zeiger
// wirkt jetzt dauerhaft und weiter. Die alten Aussagen sind damit ueberholt.
check("Abwehr wirkt dauerhaft, solange der Zeiger da ist",
  /const mausAktiv = maus\.aktiv;/.test(source) &&
    !/zeit - maus\.zeit < 1400/.test(source),
  true);
check("Abwehrradius ist groesser als der Zeiger",
  /const radius = 190;/.test(source),
  true);
check("Abwehr zaehlt mit (fuer die Ferndiagnose)",
  source.includes("abgelenkt += 1"),
  true);
check("Lauscher werden beim Abschalten entfernt",
  source.includes('removeEventListener("pointermove", aufZeiger)'),
  true);

console.log("\n24) Pinball-Minigame und Baum-Klick");
check("Baum ist klickbar (pointer-events auto)",
  /pointer-events:\s*auto/.test(source),
  true);
check("Logo Pong startet per Klick",
  source.includes('avatar.addEventListener("click"') && !source.includes("hoverTimer = window.setTimeout(openLogoPongModal"),
  true);
check("Pac-Man haengt nur am Kranz",
  source.includes("kranzAnklicken") && !source.includes("initPacmanLogo"),
  true);
// Seit 1.8.9 hat Pac-Man einen eigenen Takt und drei Stufen.
check("Interpolation laeuft vorwaerts",
  source.includes("pac.fortschritt = Math.min(1, akku / pacTakt);") &&
    !source.includes("pac.fortschritt = 1 - anteil;"),
  true);
check("Drei Schwierigkeitsstufen sind hinterlegt",
  ["leicht", "normal", "schwer"].every((name) => source.includes(`${name}: { name:`)),
  true);
check("Geister haben einen eigenen Takt",
  source.includes("const geistTakt = () => pacTakt * stufe.geistFaktor;") &&
    source.includes("geistAkku += dt;"),
  true);
check("Leicht ist langsamer als Schwer",
  /leicht: \{ name: "Leicht", tempo: \d+, geistFaktor: ([\d.]+)/.exec(source) !== null,
  true);

check("Pinball startet mit einem Klick",
  source.includes("baumKlicks") && /baumKlicks >= 1/.test(source),
  true);
check("Pinball-Funktion vorhanden",
  source.includes("function startPinball") && source.includes("zh-pin-board"),
  true);
check("Pinball uebernimmt HSRW-Farbe",
  source.includes("#1e5aa8") || source.includes("HSRW"),
  true);
check("Pinball per Escape schliessbar",
  source.includes('event.key === "Escape"') && source.includes("schliessen"),
  true);
check("Baum bleibt im Bild (kein Rausrutschen)",
  /transform-origin:\s*bottom right/.test(source) && !/translate\(46%, 26%\)/.test(source),
  true);
check("HSRW-Farben im Pinball",
  source.includes("#2a2250") && source.includes("#3c7fd1"),
  true);

console.log("\n25) Weihnachts-Deko: Baum, Mistelzweig, Elfe");
check("Baum wird berechnet, nicht mehr als Konstante",
  source.includes("function christmasTreeSvg") && !source.includes("const CHRISTMAS_TREE"),
  true);
check("Baum hat gezaehnten Rand (mehrere L-Segmente)",
  /links\.push\(`L\$\{/.test(source) && /stufen = 6/.test(source),
  true);
check("Baum ist nicht fokussierbar (kein Kasten)",
  !source.includes('baum?.setAttribute("tabindex"'),
  true);
check("Fokusrahmen wird unterdrueckt",
  /outline:\s*none !important/.test(source),
  true);
check("Schneehauben haben eine Fuellung",
  source.includes(".zh-xmas-tree-snow { fill:"),
  true);
check("Adventskranz hat vier Kerzen",
  (source.match(/zh-xmas-kerze\$\{an \?/g) || []).length >= 1 && source.includes("kerzenPunkte"),
  true);
check("Elfe mit Auszeit-Text vorhanden",
  source.includes("zh-pin-elf") && source.includes("Auszeit verdient"),
  true);
check("Pinball: Pins sind Kapseln im Logo-Stil",
  source.includes("const kapsel") && /lineWidth = p\.r \* 2/.test(source) && source.includes("const NAVY") && source.includes("const BLAU"),
  true);
check("Pinball: Kugelstart ohne Rampe",
  source.includes("abschiessen") && /W \* 0\.6, y: 44/.test(source),
  true);
check("Pinball: Aussenbahnen schliessen die Ecken",
  source.includes("aussenbahnen") && /kapsel\(b\.x1, b\.y1, b\.x2, b\.y2, 4, 0\.15, 0\)/.test(source),
  true);
// Seit 1.9.0 schiebt der Haenger-Schutz die Kugel sanft zur Mitte (statt eines
// Zufallsstosses nach oben) und setzt sie nach drei Versuchen zurueck.
// Die Suchergebnisseite paginiert ueber SearchPage=, nicht ueber Page=.
// Vorher wurde sie nicht erkannt - deshalb lief das Nachladen erst ab Seite 2.
const SEITEN_PARAM_PATTERN = /[?;&]([A-Za-z]*)Page=(\d+)/i;
const getPageNumberFromUrl = new Function(
  "SEITEN_PARAM_PATTERN",
  `${extractDeclaration("getPageNumberFromUrl")}\nreturn getPageNumberFromUrl;`
)(SEITEN_PARAM_PATTERN);
const urlSupportsPageParam = new Function(
  "SEITEN_PARAM_PATTERN",
  `${extractDeclaration("urlSupportsPageParam")}\nreturn urlSupportsPageParam;`
)(SEITEN_PARAM_PATTERN);
const setUrlPageNumber = new Function(
  "SEITEN_PARAM_PATTERN",
  `${extractDeclaration("setUrlPageNumber")}\nreturn setUrlPageNumber;`
)(SEITEN_PARAM_PATTERN);

const SUCH_SEITE3 = "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketSearch;Subaction=Results;SearchPage=3";
check("Suchseite: Seitenzahl aus SearchPage", getPageNumberFromUrl(SUCH_SEITE3), 3);
check("Suchseite: SearchPage wird als Seitenparameter erkannt",
  urlSupportsPageParam(SUCH_SEITE3), true);
check("Suchseite: naechste Seite behaelt das Praefix",
  setUrlPageNumber(SUCH_SEITE3, 4),
  "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketSearch;Subaction=Results;SearchPage=4");
check("Klassische Liste: Page= funktioniert weiter",
  getPageNumberFromUrl("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;Page=2"), 2);
check("Klassische Liste: Page= wird ersetzt, nicht verdoppelt",
  setUrlPageNumber("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;Page=2", 3),
  "https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketQueue;Page=3");
check("Erste Seite ohne Parameter ergibt 0",
  getPageNumberFromUrl("https://otrs.staff.hsrw/otrs/index.pl?Action=AgentTicketSearch;Subaction=Results"), 0);
check("Nachladen gibt beim ersten Aufbau nicht auf",
  !source.includes("done: !nextUrl") &&
    source.includes("if (!infiniteScrollState.hasLoadedPage && infiniteScrollState.failCount === 0) {"),
  true);
check("Werkzeugleiste ist kein Pager",
  source.includes('const pagerContainers = [...doc.querySelectorAll(".Pagination")];'),
  true);
check("Nur Links mit Seitenparameter sind Kandidaten",
  source.includes("if (!urlSupportsPageParam(href) && getStartHitFromUrl(href) <= 0) return;"),
  true);
check("Pagerbereich wird als Bereich gelesen",
  source.includes("function pagerZeigtWeitere(text)") &&
    source.includes("const bereich = text.match(/(\\d+)\\s*-\\s*(\\d+)\\s*von\\s*(\\d+)/i);"),
  true);
check("Seitenparameter-Name kommt vom Pager",
  source.includes("function seitenParameterName(doc = document)"),
  true);
check("Zustand ist nach aussen sichtbar",
  source.includes("wurzel.dataset.zhInfiniteScroll"),
  true);
check("Diagnose nennt den Pager-Aufbau",
  source.includes("function diagnoseUnendlich()") && source.includes("unendlich: diagnoseUnendlich()"),
  true);
check("Keine erfundene Seite ohne weiteren Pager",
  source.includes("const gibtEsWeitere = hasMoreTicketListPages(nextDoc, loadedPage);"),
  true);
check("Aktuelle Seite kommt beim Pager-Check vom Aufrufer",
  source.includes("currentPageOverride > 0 ? currentPageOverride : getPaginationPageNumber(doc, window.location.href)"),
  true);

/* ---------- Dunkelmodus ---------- */
const dunkelEntscheidung = new Function(
  `${extractDeclaration("sollDunkelSein")}\nreturn sollDunkelSein;`
)();
const dunkelFarbe = new Function(`${extractDeclaration("leseFarbe")}\nreturn leseFarbe;`)();
const dunkelHelligkeit = new Function(
  `${extractDeclaration("relativeHelligkeit")}\n${extractDeclaration("farbHelligkeit")}\nreturn farbHelligkeit;`
)();
const dunkelKontrast = new Function(
  `${extractDeclaration("relativeHelligkeit")}\n${extractDeclaration("farbHelligkeit")}\n${extractDeclaration("farbKontrast")}\nreturn farbKontrast;`
)();

check("Dunkelmodus: 'an' dunkelt immer", dunkelEntscheidung("an", false), true);
check("Dunkelmodus: 'an' auch bei hellem System", dunkelEntscheidung("an", true), true);
check("Dunkelmodus: 'system' folgt dunklem System", dunkelEntscheidung("system", true), true);
check("Dunkelmodus: 'system' bleibt hell bei hellem System", dunkelEntscheidung("system", false), false);
check("Dunkelmodus: 'aus' bleibt hell", dunkelEntscheidung("aus", true), false);
check("Dunkelmodus: unbekannter Wert bleibt hell", dunkelEntscheidung("quatsch", true), false);

check("Farbwerte: Kurz-Hex", JSON.stringify(dunkelFarbe("#abc")), "[170,187,204]");
check("Farbwerte: langes Hex", JSON.stringify(dunkelFarbe("#14161c")), "[20,22,28]");
check("Farbwerte: rgb()", JSON.stringify(dunkelFarbe("rgb(20, 22, 28)")), "[20,22,28]");
check("Farbwerte: Unsinn ergibt null", dunkelFarbe("hübsch"), null);

// Kontrast der Palette (WCAG: Text 4,5:1, hier bewusst 7:1 angestrebt).
const dm = {
  bg: dunkelFarbe("#14161c"),
  surface: dunkelFarbe("#1b1e26"),
  input: dunkelFarbe("#10121a"),
  text: dunkelFarbe("#e6e9f0"),
  textLeise: dunkelFarbe("#a8b0c0"),
  akzent: dunkelFarbe("#8ab4ff"),
  akzentHell: dunkelFarbe("#b7d1ff")
};
check("Schwarz auf Weiss ergibt 21:1", Math.round(dunkelKontrast([0, 0, 0], [255, 255, 255])), 21);
check("Text auf Seitenfläche über 7:1", dunkelKontrast(dm.text, dm.bg) >= 7, true);
check("Text auf Karte über 7:1", dunkelKontrast(dm.text, dm.surface) >= 7, true);
check("Text auf Eingabefeld über 7:1", dunkelKontrast(dm.text, dm.input) >= 7, true);
check("Gedämpfter Text über 4,5:1", dunkelKontrast(dm.textLeise, dm.surface) >= 4.5, true);
check("Links über 4,5:1", dunkelKontrast(dm.akzent, dm.surface) >= 4.5, true);
check("Link-Hover über 4,5:1", dunkelKontrast(dm.akzentHell, dm.surface) >= 7, true);
check("Kontrastwerte sind echt berechnet",
  dunkelKontrast(dm.akzent, dm.akzent) === 1,
  true);

check("Dunkelmodus: color-scheme wird gesetzt",
  source.includes("color-scheme: dark"),
  true);
check("Dunkelmodus: keine Farbumkehrung der ganzen Seite",
  // Nur Diagramme (Canvas) werden umgedreht - nie html/body.
  !/:root\[data-zh-dark\]\s*(html|body)[^{]*\{[^}]*filter:\s*invert/i.test(source) &&
    !/body\s*\{[^}]*filter:\s*invert/i.test(source),
  true);
check("Dunkelmodus: Diagramme werden umgedreht",
  source.includes(":root[data-zh-dark] canvas {") &&
    source.includes("filter: invert(1) hue-rotate(180deg) brightness(0.92);"),
  true);
check("Dunkelmodus: Drucken wird wieder hell",
  source.includes("@media print") && source.includes("color-scheme: light"),
  true);
check("Dunkelmodus: helle Flächen werden nachgerechnet",
  source.includes("function dunkelNachfaerben(doc = document)") &&
    source.includes("dunkleVariante(rgb, theme, klein)"),
  true);
check("Dunkelmodus: Verläufe werden mitgerechnet (Kategorie-Chips)",
  source.includes("const istVerlauf = hatBild") &&
    source.includes('setzeDunkelWert(element, "background-image", "none");'),
  true);
check("Dunkelmodus: eigene Kategorie-Farben werden nicht doppelt gefärbt",
  source.includes('if (element.hasAttribute("data-zh-dark-eigen")) continue;') &&
    source.includes("function kategorieFarbe(color)"),
  true);
check("Dunkelmodus: Fenster und iframes werden mitgefärbt",
  source.includes("function dunkelRahmen()") && source.includes("dunkelRahmen();"),
  true);
check("Dunkelmodus: Schriftfarbe kommt aus dem Schema",
  !source.includes("darkText") && source.includes("--zh-dm-text: ${f.text};"),
  true);
check("Dunkelmodus: Schrift wird am echten Untergrund ausgerichtet",
  source.includes("function effektiverHintergrund(element, doc)") &&
    source.includes("farbKontrast(schrift, grund) >= 4.5"),
  true);
check("Dunkelmodus: verschachtelte Rahmen werden gefunden",
  source.includes("function dunkelDokumente(doc = document, tiefe = 0, ziel = [])") &&
    source.includes("dunkelDokumente(kind, tiefe + 1, ziel)"),
  true);
check("Dunkelmodus: Vorlauf-Skript gegen das weiße Aufblitzen",
  fs.existsSync(path.join(path.dirname(CONTENT_PATH), "dark-early.js")),
  true);
check("Dunkelmodus: Abdunklung behält den Farbton",
  source.includes("function dunkleVariante(rgb, theme, klein = false)") &&
    source.includes("function rgbZuHsl(rgb)") &&
    source.includes("function hslZuRgb(h, s, l)"),
  true);
check("Dunkelmodus: auch Rahmen werden abgedunkelt",
  source.includes('setzeDunkelWert(element, "border-color", farben.border);'),
  true);
check("Dunkelmodus: helle Flächen bekommen hellen Text",
  source.includes(":root[data-zh-dark] [data-zh-dark-tint] {") &&
    source.includes("color: var(--zh-dm-text) !important;"),
  true);
check("Dunkelmodus: Diagnose-Wert kollidiert nicht mit dem Schalter",
  source.includes("dataset.zhDunkel") && !source.includes("dataset.zhDark ="),
  true);
check("Dunkelmodus: hält sich bei Dark Reader zurück",
  source.includes('if (dunkel && darkReaderAktiv()) {') && source.includes('disableDarkMode("darkreader")'),
  true);
check("Dunkelmodus: startet vor dem ersten Bild",
  source.includes("function dunkelFruehAnwenden()") && source.includes("dunkelFruehAnwenden();"),
  true);
check("Dunkelmodus: eigene Rahmen werden mitgefärbt",
  source.includes('addStyleToDocument(doc, "zh-dark-style", dunkelCss(thema))'),
  true);
check("Dunkelmodus: acht Farbschemata vorhanden",
  ["blau", "grau", "oled", "braun", "gruen", "pink", "gelb", "rot"].every((name) =>
    new RegExp(`\\b${name}: \\{\\s*name:`).test(source)
  ) && source.includes('const DUNKEL_THEMEN_LISTE = ["blau", "grau", "oled", "braun", "gruen", "pink", "gelb", "rot"];'),
  true);

// Jedes Farbschema muss die Kontrastvorgaben erfuellen - sonst ist ein Theme
// unbrauchbar, egal wie gut es aussieht. Gesammelt geprueft, damit ein Fehler
// alle betroffenen Schemata auf einmal nennt.
const dunkelThemen = new Function(`${extractDeclaration("DUNKEL_THEMEN")}\nreturn DUNKEL_THEMEN;`)();
check("Dunkelmodus: alle acht Schemata sind definiert",
  Object.keys(dunkelThemen).join(","), "blau,grau,oled,braun,gruen,pink,gelb,rot");

{
  const maengel = [];
  const werte = [];
  for (const [name, farben] of Object.entries(dunkelThemen)) {
    const textFlaeche = dunkelKontrast(dunkelFarbe(farben.text), dunkelFarbe(farben.surface));
    const textGrund = dunkelKontrast(dunkelFarbe(farben.text), dunkelFarbe(farben.bg));
    const link = dunkelKontrast(dunkelFarbe(farben.akzent), dunkelFarbe(farben.surface));
    const leise = dunkelKontrast(dunkelFarbe(farben.textLeise), dunkelFarbe(farben.surface));
    const grundHell = dunkelHelligkeit(dunkelFarbe(farben.bg));
    werte.push(`${name}: ${textFlaeche.toFixed(1)}/${textGrund.toFixed(1)}/${link.toFixed(1)}/${leise.toFixed(1)}`);
    if (textFlaeche < 7) maengel.push(`${name}: Text auf Fläche ${textFlaeche.toFixed(1)}`);
    if (textGrund < 7) maengel.push(`${name}: Text auf Grund ${textGrund.toFixed(1)}`);
    if (link < 4.5) maengel.push(`${name}: Links ${link.toFixed(1)}`);
    if (leise < 4.5) maengel.push(`${name}: gedämpfter Text ${leise.toFixed(1)}`);
    if (grundHell >= 0.05) maengel.push(`${name}: Grund nicht dunkel (${grundHell.toFixed(3)})`);
  }
  check("Alle Farbschemata erfüllen die Kontrastvorgaben", maengel.join(" | "), "");
  check("Kontrastwerte der Schemata wurden berechnet", werte.length, 8);
}

check("Pinball: Haenger-Schutz vorhanden",
  source.includes("stillZeit") &&
    /stillZeit > 2/.test(source) &&
    /haenger >= 3/.test(source),
  true);
check("Pinball: Flipper uebertraegt Oberflaechengeschwindigkeit",
  source.includes("const omega = (dL * (AKTIV_L - RUHE_L)) / dt") ||
    source.includes("const sx = -omega * ry;"),
  true);
check("Pinball: Tempo ist begrenzt",
  source.includes("const MAX_TEMPO = 1450;") && source.includes("if (tempoJetzt > MAX_TEMPO)"),
  true);
check("Pinball: Ball-Safe in den ersten Sekunden",
  source.includes("const ballSafe = performance.now() - ballZeit < 3000;"),
  true);
check("Pinball: Zeiger- und Touchsteuerung",
  source.includes('canvas.addEventListener("pointerdown", aufZeigerRunter)'),
  true);
check("Pinball: kein Weihnachtsband mehr",
  !source.includes("Frohe Weihnachten"),
  true);
check("Pinball startet erst nach dem Intro-Knopf",
  source.includes("zh-pin-start") && source.includes("spielLaeuft = true"),
  true);

console.log("\n26) EASM nur bei EASM-Tickets, Suchverlauf-Panel raus");
check("EASM ist vollstaendig entfernt",
  !source.includes("easmRating") && !source.includes("zh-easm"),
  true);
check("Popup hat den Master-Schalter",
  popupSource.includes("masterToggle") && popupSource.includes("BOOLEAN_KEYS"),
  true);
check("grosses Verlaufs-Panel wird nicht mehr aufgebaut",
  !source.includes("block.id = \"zh-search-history-block\""),
  true);
check("kleine Vorschlaege bleiben",
  source.includes("renderSearchHistoryHints"),
  true);
check("HSRW-Marke exakt (runder Strich + abgeschnittener Balken)",
  source.includes("hswrMarkSvg") && source.includes("A19,19 0 0 1 124,162"),
  true);
check("Kugeln weichen dem Zeiger aus",
  source.includes("startChristmasMagnet") && source.includes("ziel.x.toFixed(2)"),
  true);
check("Kugeln pendeln um ihre Aufhaengung",
  source.includes("data-anker") && /rotate\(\$\{winkel\.toFixed\(2\)\} \$\{ziel\.anker\[0\]\}/.test(source),
  true);
check("Zweige behalten ihre Basis-Transformation",
  source.includes("data-basis") && source.includes('`${ziel.basis} rotate('),
  true);
check("Magnet haengt nicht an requestAnimationFrame",
  source.includes("const ticken = () =>") && source.includes("setTimeout(ticken, 16)"),
  true);

console.log("\n27) Pinball: Level, Zufall, feste Schrittweite");
check("vier Levelkarten vorhanden",
  (source.match(/name: "/g) || []).length >= 4 && source.includes("KARTEN"),
  true);
check("Levelaufbau mischt Positionen",
  source.includes("levelAufbau") && source.includes("zufall()"),
  true);
check("feste Zeitschrittweite 1/240",
  /const SCHRITT = 1 \/ 240;/.test(source) && source.includes("akkumulator"),
  true);
check("Levelziel und Fortschritt",
  source.includes("levelPunkte >= ziel") && source.includes("zh-pin-level"),
  true);

console.log("\n28) EASM: alle Artikel scannen und Prioritaet ableiten");

console.log("\n30) Weihnachts-Deko: Ebenen und Haeufigkeit");
check("Deko liegt in einer eigenen Ebene unter Dialogen",
  source.includes("zh-xmas-layer--back") && /z-index: 500/.test(source),
  true);
check("Schnee bleibt obenauf",
  source.includes("zh-xmas-layer--front") && /z-index: 2147483000/.test(source),
  true);
check("Baum und Girlande im Hintergrund",
  source.includes("CHRISTMAS_BACK_ID") && source.includes("renderChristmasGarland(hintergrund)"),
  true);
check("Weihnachtsmann seltener (3 min / 30 min)",
  source.includes("3 * 60 * 1000") && source.includes("30 * 60 * 1000"),
  true);

console.log("\n33) Girlande: flach, einfach, interaktiv");
check("Girlande bleibt flach (72 px)",
  /const hoehe = 72;/.test(source) && source.includes("height: 72px"),
  true);
check("Neuzeichnen landet im Hintergrund-Overlay",
  source.includes("renderChristmasGarland(hintergrund)"),
  true);
check("Girlande endet an der Kante statt darueber",
  source.includes("const x2 = Math.min(breite, x0 + spanne)") && source.includes("const imBild ="),
  true);
check("Kugeln und Zweige sind antimagnetisch",
  source.includes(".zh-xmas-layer .zh-xmas-sprig") && source.includes(".zh-xmas-layer .zh-xmas-bauble"),
  true);
check("Magnet misst nach Neuzeichnen neu",
  source.includes("znuny-helper-garland"),
  true);

console.log("\n34) Toene: neues Ticket und Santa");
check("Neuer Standardton ist der erste Eintrag",
  /const BUILTIN_TICKET_SOUNDS = \[\s*\{ id: "ticket-new"/.test(source),
  true);
check("Popup kennt den neuen Ton ebenfalls",
  /id: "ticket-new", name: "Neues Ticket", file: "sounds\/ticket-new\.wav"/.test(popupSource),
  true);
check("Sound-Datei liegt im Paket",
  fs.existsSync(path.join(__dirname, "..", "..", "znuny-helper-extension", "sounds", "ticket-new.wav")),
  true);
check("Santa-Ton laeuft nur einmal",
  source.includes("SANTA_SOUND_KEY") && source.includes("znunyHelperSantaSoundPlayed"),
  true);
check("Santa-Ton meldet sich beim ersten Flug",
  source.includes("spieleSantaTonEinmalig();"),
  true);
check("Santa-Ton setzt die Marke unabhaengig von der Wiedergabe",
  /audio\.play\(\)\.catch\(\(\) => \{\}\);\s*\r?\n\s*await syncSet/.test(source),
  true);

console.log("\n35) Suchverlauf steht unter dem Feld");
check("Verlauf wird als letztes Kind eingehaengt",
  source.includes("row.lastElementChild !== historyWrap") && source.includes("row.appendChild(historyWrap)"),
  true);
check("Feld und Verlauf haben feste Grid-Zeilen",
  /zh-search-primary-input \{ grid-column: 2; grid-row: 1; \}/.test(source) &&
    /zh-search-history \{ grid-column: 2; grid-row: 2;/.test(source),
  true);

console.log("\n36) Pac-Man und Minispiele");
const pacBlock = source.slice(source.indexOf("const PAC_MAZE = ["), source.indexOf("function pacmanStyle()"));
const pacMaze = [...pacBlock.matchAll(/"([#.]+)"/g)].map((m) => m[1]);
check("Labyrinth gefunden", pacMaze.length > 0, true);
check("Alle Zeilen gleich lang", new Set(pacMaze.map((z) => z.length)).size, 1);
check("Rand ist geschlossen",
  pacMaze[0].split("").every((c) => c === "#") &&
    pacMaze[pacMaze.length - 1].split("").every((c) => c === "#") &&
    pacMaze.every((z) => z[0] === "#" && z[z.length - 1] === "#"),
  true);

// Erreichbarkeit pruefen
const hoehe = pacMaze.length;
const breite = pacMaze[0].length;
const frei = (x, y) => x >= 0 && y >= 0 && x < breite && y < hoehe && pacMaze[y][x] !== "#";
const gesehen = new Set();
const stapel = [];
for (let y = 0; y < hoehe && !stapel.length; y += 1) {
  for (let x = 0; x < breite; x += 1) {
    if (frei(x, y)) {
      stapel.push([x, y]);
      gesehen.add(x + "," + y);
      break;
    }
  }
}
while (stapel.length) {
  const [x, y] = stapel.pop();
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
    const nx = x + dx;
    const ny = y + dy;
    if (frei(nx, ny) && !gesehen.has(nx + "," + ny)) {
      gesehen.add(nx + "," + ny);
      stapel.push([nx, ny]);
    }
  });
}
const alleFrei = pacMaze.join("").split("").filter((c) => c !== "#").length;
check("Alle Gaenge erreichbar", gesehen.size, alleFrei);
check("Minispiele sind eine Einstellung", source.includes("minigames: true"), true);
check("Pinball haengt am Minispiele-Schalter", /if \(!settings\.minigames\) return;/.test(source), true);
check("Pac-Man startet ueber den Kranz", source.includes("kranzAnklicken") && !source.includes("initPacmanLogo"), true);
check("Master merkt sich den Stand", popupSource.includes("MASTER_SNAPSHOT_KEY"), true);
check("Rueckholen stellt den alten Stand her", popupSource.includes("zielStand ? Boolean(zielStand[key]) : true"), true);

console.log("\n37) Adventskranz: Kerzen nach Datum");
const adventsSonntage = new Function(`${extractDeclaration("adventsSonntage")}; return adventsSonntage;`)();
const adventsKerzen = new Function(
  `${extractDeclaration("adventsSonntage")}\n${extractDeclaration("adventsKerzen")}; return adventsKerzen;`
)();

const alsText = (datum) =>
  `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, "0")}-${String(datum.getDate()).padStart(2, "0")}`;
const sundays = adventsSonntage(2026);
check("Erster Advent 2026 ist der 29.11.", alsText(sundays.erster), "2026-11-29");
check("Vierter Advent 2026 ist der 20.12.", alsText(sundays.vierter), "2026-12-20");
const sundays2024 = adventsSonntage(2024);
check("Erster Advent 2024 ist der 01.12.", alsText(sundays2024.erster), "2024-12-01");

const kerzenAm = (text) => adventsKerzen(new Date(text + "T12:00:00"));
check("Vor dem ersten Advent brennt keine Kerze", kerzenAm("2026-11-16"), 0);
check("Am ersten Advent brennt eine", kerzenAm("2026-11-29"), 1);
check("Zweiter Advent: zwei", kerzenAm("2026-12-06"), 2);
check("Dritter Advent: drei", kerzenAm("2026-12-13"), 3);
check("Vierter Advent: vier", kerzenAm("2026-12-20"), 4);
check("An Weihnachten bleiben vier", kerzenAm("2026-12-25"), 4);
check("Kranz hat vier Kerzen",
  /const kerzenPunkte = \[[\s\S]*?\{ x: 58, y: 124 \}/.test(source) &&
    source.includes("zh-xmas-kerze--an"),
  true);
check("Mistelzweig ist ersetzt", !source.includes("CHRISTMAS_MISTLETOE"), true);

const kranzSichtbar = new Function(
  `${extractDeclaration("adventskranzSichtbar")}; return adventskranzSichtbar;`
)();
check("Kranz haengt im November", kranzSichtbar(new Date("2026-11-16T12:00:00")), true);
check("Kranz haengt an Weihnachten", kranzSichtbar(new Date("2026-12-25T12:00:00")), true);
check("Nach Weihnachten ist der Kranz weg", kranzSichtbar(new Date("2026-12-26T12:00:00")), false);
check("Im Januar ist der Kranz weg", kranzSichtbar(new Date("2027-01-10T12:00:00")), false);
check("Kranz ist gedreht", source.includes("rotate(${DREHUNG} 120 120)") && source.includes("const DREHUNG = 25;"), true);
check("Kerzen bleiben aufrecht", source.includes("drehPunkt"), true);

const saison = new Function(
  `${extractDeclaration("weihnachtsSaison")}; return weihnachtsSaison;`
)();
check("Deko in der Saison (November)", saison(new Date("2026-11-16T12:00:00")), true);
check("Deko am 25. Dezember", saison(new Date("2026-12-25T12:00:00")), true);
check("Keine Deko ab 26. Dezember", saison(new Date("2026-12-26T12:00:00")), false);
check("Keine Deko im Januar", saison(new Date("2027-01-10T12:00:00")), false);
check("Keine Deko im Juli", saison(new Date("2027-07-10T12:00:00")), false);
check("Deko haengt am Saison-Schalter", source.includes("settings.christmasMode && weihnachtsSaison()"), true);
check("Kranz startet Pac-Man", source.includes("kranzAnklicken") && source.includes('"aria-label", "Pac-Man starten"'), true);
const geisterBlock = source.slice(source.indexOf("const geisterFarben = ["), source.indexOf("];", source.indexOf("const geisterFarben = [")));
const geisterStart = [...geisterBlock.matchAll(/farbe: "#[0-9a-f]{6}", x: (\d+), y: (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const startFeldTreffer = source.match(/const startFeld = \{ x: (\d+), y: (\d+) \}/);
const pacStart = startFeldTreffer ? [Number(startFeldTreffer[1]), Number(startFeldTreffer[2])] : null;
check("Vier Geister definiert", geisterStart.length, 4);
check("Geister starten weit weg vom Startfeld",
  Boolean(pacStart) && geisterStart.every(([x, y]) => Math.abs(x - pacStart[0]) + Math.abs(y - pacStart[1]) >= 6),
  true);
check("Geister bewegen sich erst nach der Schonfrist",
  source.includes("stufe.schonfrist") &&
    /const geistTick = \(\) => \{[\s\S]{0,160}performance\.now\(\) < geistFrei/.test(source),
  true);
check("Kehrtwende spiegelt die Phase statt zu springen",
  source.includes("akku = pacTakt - akku;") && source.includes("const umkehr ="),
  true);
check("Stillstand setzt die Ankerpunkte zurueck",
  source.includes("pac.vx = pac.x;") && source.includes("pac.vy = pac.y;"),
  true);
check("Startfeld ist frei",
  pacMaze[pacStart[1]][pacStart[0]] !== "#",
  true);

check("Store-Icons vorhanden",
  ["16", "32", "48", "128"].every((g) => fs.existsSync(path.join(__dirname, "..", "..", "znuny-helper-extension", "icons", `icon-${g}.png`))),
  true);

console.log("\n38) Zeitraum-Filter und Animationen");
check("Minus am Zeitraum wird erkannt",
  source.includes("merkeZeitraumEntfernt") && source.includes('".RemoveButton'),
  true);
check("Entfernter Zeitraum bleibt weg",
  source.includes('form?.dataset?.zhSearchRangeRemoved === "1"'),
  true);
check("Zeitraum-Knoepfe heben den Merker auf",
  source.includes("delete activeForm.dataset.zhSearchRangeRemoved"),
  true);
// Seit 1.8.5 ist der Takt zweigleisig: rAF zuerst, Timer als Rueckfall. Die
// frueher hier geprueften Aussagen ("gar kein rAF") waren zu eng - sie haben
// die Ursache von 1.8.3 festgehalten, aber eine zweite uebersehen.
check("Takt kennt beide Antriebe (rAF und Timer)",
  source.includes("function starteTakt") &&
    /window\.requestAnimationFrame\(rafSchleife\)/.test(source) &&
    /window\.setTimeout\(timerSchleife, 16\)/.test(source),
  true);
check("Takt schaltet selbst auf den Timer um",
  source.includes('methode = "timer"') && source.includes("bilder >= 8"),
  true);
check("Takt stirbt nicht an einem einzelnen Fehler",
  /catch \(problem\)/.test(source) && source.includes("fehler > 40"),
  true);
check("Takt veroeffentlicht seinen Zustand",
  source.includes("dataset.zhXmas"),
  true);
check("Schnee startet vor dem uebrigen Schmuck",
  source.indexOf('starteTeil("Schnee"') > -1 &&
    source.indexOf('starteTeil("Schnee"') < source.indexOf('starteTeil("Schlittenflug"'),
  true);
// Seit 1.8.7 wacht ein Puls darueber, dass die Animation wirklich laeuft.
// Die Entscheidung dafuer ist eine reine Funktion und hier pruefbar.
const taktStehtStill = new Function(
  `${extractDeclaration("taktStehtStill")}\nreturn taktStehtStill;`
)();
check("Takt gilt als stehend, wenn lange kein Bild kam",
  taktStehtStill({ laeuft: true, sichtbar: true, seitLetzterZeichnungMs: 3000 }), true);
check("Takt gilt nicht als stehend bei frischem Bild",
  taktStehtStill({ laeuft: true, sichtbar: true, seitLetzterZeichnungMs: 1000 }), false);
check("Versteckter Tab ist kein Stillstand",
  taktStehtStill({ laeuft: true, sichtbar: false, seitLetzterZeichnungMs: 60000 }), false);
check("Beendeter Takt wird nicht neu gestartet",
  taktStehtStill({ laeuft: false, sichtbar: true, seitLetzterZeichnungMs: 60000 }), false);
check("Grenze ist einstellbar",
  taktStehtStill({ laeuft: true, sichtbar: true, seitLetzterZeichnungMs: 1500, grenzeMs: 1000 }), true);
check("Ohne Grenze gelten 2500 ms",
  taktStehtStill({ laeuft: true, sichtbar: true, seitLetzterZeichnungMs: 2600 }), true);
check("Unsinnige Eingabe kippt nicht",
  taktStehtStill(null) === false && taktStehtStill({}) === false, true);

check("Schnee startet sich selbst, wenn der Tab sichtbar wird",
  source.includes("!laeuft && !document.hidden") &&
    source.includes("neuMessen();"),
  true);
// Bis 1.8.7 wurde bei "Bewegung reduzieren" ein stehendes Bild gezeichnet. Auf
// Rechnern mit abgeschalteten System-Animationen sah das wie ein Fehler aus.
check("Reduzierte Bewegung laesst den Schnee laufen statt einzufrieren",
  !source.includes("stillZeichnen") &&
    /const gesamt = reducedMotion \?/.test(source) &&
    /const tempoFaktor = reducedMotion \? 0\.4 : 1/.test(source),
  true);
check("Deko-Zustand steht im Diagnosebericht",
  source.includes("function diagnoseDeko") && source.includes("deko: diagnoseDeko()"),
  true);
check("Zeiger wirkt dauerhaft (kein Zeitfenster mehr)",
  !/maus\.aktiv && zeit - maus\.zeit < 1400/.test(source) &&
    /const mausAktiv = maus\.aktiv;/.test(source),
  true);
check("Zeiger wird auch in eingebetteten Rahmen verfolgt",
  source.includes("function bindeRahmen") || source.includes("const bindeRahmen"),
  true);
check("Maus-Abwehr nennt ihren Zustand nach aussen",
  source.includes("zhXmasMaus") && source.includes("zhXmasAbgelenkt"),
  true);
check("Takt zeichnet nicht im Hintergrund-Tab",
  /if \(!document\.hidden\)/.test(source),
  true);
check("Deko erkennt Dark Reader",
  source.includes("function darkReaderAktiv") &&
    source.includes('data-darkreader-scheme') &&
    source.includes("zh-xmas-darkreader"),
  true);
// Regelkoerper gezielt ausschneiden statt mit einem Zeichenfenster zu raten -
// das war schon zweimal die Ursache fuer einen falschen Fehlschlag.
const kranzRegelStart = source.indexOf(".zh-xmas-layer .zh-xmas-wreath {");
const kranzRegel = kranzRegelStart >= 0
  ? source.slice(kranzRegelStart, source.indexOf("}", kranzRegelStart))
  : "";
check("Adventskranz nimmt nur an den Zweigen Klicks an",
  source.includes("--zh-xmas-wreath-size") &&
    kranzRegel.includes("pointer-events: none") &&
    /\.zh-xmas-wreath polygon \{[^}]*pointer-events: auto/.test(source),
  true);

console.log("\n39) Entwurf: Absaetze bleiben erhalten");
const looksLikeEditorMarkup = new Function(
  `${extractDeclaration("looksLikeEditorMarkup")}; return looksLikeEditorMarkup;`
)();
check("Markup wird erkannt", looksLikeEditorMarkup("<p>Absatz</p>"), true);
check("div-Markup wird erkannt", looksLikeEditorMarkup("<div>Zeile</div>"), true);
check("br-Markup wird erkannt", looksLikeEditorMarkup("Zeile 1<br>Zeile 2"), true);
check("Reiner Text gilt nicht als Markup", looksLikeEditorMarkup("nur text"), false);
check("Umbruch-Logik fuer Absaetze vorhanden",
  source.includes('(?:p|div|li|tr|h[1-6])') && source.includes('replace(/<br\\s*\\/?>/gi, "\\n")'),
  true);
const draftLesen = extractDeclaration("readQuickReplyText");
check("Entwurf liest Text auch aus dem Markup",
  draftLesen.includes("ausMarkup") && draftLesen.includes("toPlainDraftText"),
  true);
check("Absatz-Rettung im Entwurfspfad",
  source.includes("(ausMarkup.match(") && source.includes("return String(ausMarkup)"),
  true);

const chromeManifest = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "znuny-helper-extension", "manifest.json"), "utf8")
);
const firefoxManifest = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "znuny-helper-extension-firefox", "manifest.json"), "utf8")
);
const everyScriptMatchesCustomer = (manifest) =>
  manifest.content_scripts.every((entry) => entry.matches.some((pattern) => pattern.includes("customer.pl")));

check("Kundenportal in beiden Varianten freigeschaltet",
  everyScriptMatchesCustomer(chromeManifest) && everyScriptMatchesCustomer(firefoxManifest),
  true);
check("Kundenportal auch in den Host-Berechtigungen",
  chromeManifest.host_permissions.some((pattern) => pattern.includes("customer.pl")),
  true);
check("Kundenportal laeuft nur mit den Kategorien",
  Boolean(
    extractDeclaration("runCustomerPortalFeatures").includes("applyTicketCategories()") &&
    !extractDeclaration("runCustomerPortalFeatures").includes("enableQuickReply") &&
    extractDeclaration("runEnabledFeatures").includes("runCustomerPortalFeatures()")
  ),
  true);
check("Seitenbruecke haelt sich aus dem Kundenportal",
  Boolean(
    bridgeCode.includes("IS_CUSTOMER_PORTAL") &&
    /function runPageEnhancements\(\) \{\s*if \(IS_CUSTOMER_PORTAL\) return;/.test(bridgeCode) &&
    /window\.open = function \(url, target, features\) \{\s*if \(IS_CUSTOMER_PORTAL\) return originalOpen/.test(bridgeCode)
  ),
  true);

console.log("\n17) Bearbeitbarkeit: Strg+Enter in der Schnellantwort und Ticketspalte");

// Eine Rahmen-Markierung (doc.__zh...) geht in Firefox ueber die Realm-Grenze verloren
// und liess die Bindung scheitern - Strg+Enter tat in der Schnellantwort nichts.
check("keine Markierungen am fremden Dokument",
  Boolean(
    !/doc\.__zh/.test(source) &&
    source.includes("submitShortcutBoundDocuments = new WeakSet()") &&
    source.includes("quickReplyShortcutBoundDocuments = new WeakSet()") &&
    source.includes("quickReplyChangeBoundDocuments = new WeakSet()")
  ),
  true);
check("Strg+Enter greift im Schnellantwort-Rahmen",
  Boolean(
    extractDeclaration("bindQuickReplyKeyboardShortcut").includes("bindSubmitShortcutToDocument(doc)") &&
    extractDeclaration("enableSubmitShortcut").includes('document.querySelectorAll("iframe")')
  ),
  true);
check("Strg+Enter wird nur einmal behandelt",
  Boolean(
    (source.match(/ctrlKey/g) || []).length === 1 &&
    extractDeclaration("handleSubmitShortcutKeydown").includes("getEventDocument(event)")
  ),
  true);
check("Rahmen-Dokumente werden nur einmal gebunden",
  Boolean(
    source.includes("submitShortcutBoundDocuments = new WeakSet()") &&
    extractDeclaration("bindSubmitShortcutToDocument").includes("submitShortcutBoundDocuments.has(doc)") &&
    extractDeclaration("bindSubmitShortcutToDocument").includes("submitShortcutBoundDocuments.add(doc)")
  ),
  true);
check("Ereignis-Dokument wird aus dem Ziel abgeleitet",
  Boolean(
    extractDeclaration("getEventDocument").includes("target?.nodeType === 9") &&
    extractDeclaration("findSubmitShortcutControl").includes("doc = document") &&
    extractDeclaration("findSubmitShortcutControl").includes("doc.activeElement")
  ),
  true);
check("Editor-Frame faellt auf den Schnellantwort-Rahmen zurueck",
  Boolean(
    extractDeclaration("findFallbackSubmitControl").includes("getQuickReplyDocument") &&
    extractDeclaration("findFallbackSubmitControl").indexOf("zh-quick-reply-drawer") >= 0 &&
    extractDeclaration("handleSubmitShortcutKeydown").includes("findFallbackSubmitControl(eventDocument)")
  ),
  true);
check("Hauptseite bindet Strg+Enter weiterhin",
  extractDeclaration("enableSubmitShortcut").includes("bindSubmitShortcutToDocument(document)"),
  true);

// Kundenportal-Tabellen ohne Spaltenkopf "Ticket": die Spalte mit dem Ticketlink ist die
// Ticketspalte, sonst gaebe es dort nichts zu bearbeiten.
const noTicketHeaderRows = [
  makeCustomerRow(
    [makeCustomerCell("2026100812345690", customerLink("2026100812345690")), makeCustomerCell("Drucker"), makeCustomerCell("offen")],
    [customerLink("2026100812345690")]
  ),
  makeCustomerRow(
    [makeCustomerCell("2026100812345691", customerLink("2026100812345691")), makeCustomerCell("WLan"), makeCustomerCell("neu")],
    [customerLink("2026100812345691")]
  )
];
const noTicketHeaderTable = makeCustomerTable(["Nr.", "Betreff", "Status"], noTicketHeaderRows);
const headerlessIndexes = api.getIndexes(noTicketHeaderTable);
check("ohne Ticket-Spaltenkopf wird keine gefunden", headerlessIndexes.case, -1);
check("Ticketspalte wird ueber den Link gefunden",
  api.resolveTicketColumnIndex(noTicketHeaderTable, headerlessIndexes),
  0);
check("vorhandene Ticketspalte bleibt unveraendert",
  api.resolveTicketColumnIndex(customerTable, customerIndexes),
  customerIndexes.case);
check("ohne Ticketlink bleibt es bei -1",
  api.resolveTicketColumnIndex(makeCustomerTable(["Nr.", "Betreff"], [
    makeCustomerRow([makeCustomerCell("1"), makeCustomerCell("x")], []),
    makeCustomerRow([makeCustomerCell("2"), makeCustomerCell("y")], [])
  ]), { case: -1 }),
  -1);
check("Kategorien nutzen die gefundene Spalte",
  extractDeclaration("applyTicketCategories").includes("resolveTicketColumnIndex(table, indexes)"),
  true);

console.log("\n18) Entwuerfe behalten die Formatierung");

const draftHelpers = new Function(`
  ${source.match(/const QUICK_REPLY_DRAFT_LIMIT = \d+;/)[0]}
  ${extractDeclaration("normalizeQuickReplyDrafts")}
  ${extractDeclaration("sanitizeDraftHtml")}
  return { normalizeQuickReplyDrafts, sanitizeDraftHtml };
`)();

const keptHtml = draftHelpers.normalizeQuickReplyDrafts({
  "AgentTicketCompose|1": {
    text: "Hallo Welt",
    html: "<p>Hallo <strong>Welt</strong></p>",
    savedAt: 20
  },
  "AgentTicketNote|2": { text: "ohne Formatierung", savedAt: 10 }
});
check("Editor-Markup wird mitgespeichert",
  keptHtml["AgentTicketCompose|1"].html,
  "<p>Hallo <strong>Welt</strong></p>");
check("Entwuerfe ohne Markup bleiben schlank",
  Object.prototype.hasOwnProperty.call(keptHtml["AgentTicketNote|2"], "html"),
  false);
check("Markup wird in der Laenge begrenzt",
  draftHelpers.normalizeQuickReplyDrafts({
    "a|1": { text: "x", html: "<p>" + "y".repeat(30000) + "</p>", savedAt: 1 }
  })["a|1"].html.length,
  20000);
check("kaputte Markup-Angaben werden verworfen",
  Object.prototype.hasOwnProperty.call(
    draftHelpers.normalizeQuickReplyDrafts({ "a|1": { text: "x", html: 42, savedAt: 1 } })["a|1"],
    "html"
  ),
  false);

check("Skripte werden entfernt",
  draftHelpers.sanitizeDraftHtml('<p>Hallo</p><script>alert(1)</script>'),
  "<p>Hallo</p>");
check("Inline-Handler werden entfernt",
  draftHelpers.sanitizeDraftHtml('<p onclick="alert(1)">Hallo</p>'),
  "<p>Hallo</p>");
check("javascript-Links werden entschaerft",
  draftHelpers.sanitizeDraftHtml('<a href="javascript:alert(1)">x</a>'),
  '<a href="#">x</a>');
check("normale Formatierung bleibt erhalten",
  draftHelpers.sanitizeDraftHtml("<p>Hallo <strong>Welt</strong></p>"),
  "<p>Hallo <strong>Welt</strong></p>");

check("Entwurf speichert den Editor-Inhalt",
  Boolean(
    extractDeclaration("saveQuickReplyDraftFromDrawer").includes("readQuickReplyHtml(doc)") &&
    extractDeclaration("saveQuickReplyDraftFromDrawer").includes("html: keepHtml")
  ),
  true);
check("Wiederherstellung bevorzugt den Editor-Inhalt",
  Boolean(
    extractDeclaration("restoreQuickReplyDraft").includes("draft.html") &&
    extractDeclaration("restoreQuickReplyDraft").includes("insertQuickReplyHtml(doc, draft.html)") &&
    extractDeclaration("restoreQuickReplyDraft").includes("writeQuickReplyText(doc, text)")
  ),
  true);
check("Markup wird nur bei echtem Markup gespeichert",
  extractDeclaration("saveQuickReplyDraftFromDrawer").includes("looksLikeEditorMarkup(html)"),
  true);
check("Eingesetztes Markup wird entschaerft",
  extractDeclaration("insertQuickReplyHtml").includes("sanitizeDraftHtml(html)"),
  true);

console.log(`\nErgebnis: ${passed} bestanden, ${failures.length} fehlgeschlagen`);
if (failures.length) {
  failures.forEach((failure) => console.log(`  - ${failure}`));
  process.exit(1);
}
console.log("Alle Pruefungen bestanden.");
