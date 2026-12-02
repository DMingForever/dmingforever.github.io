/**
 * @OnlyCurrentDoc
 * (Limits this script to the one spreadsheet it is attached to: it cannot see, edit or delete any other sheet.)
 */

/**
 * Devansh & Mrinalini: RSVP receiver (Google Apps Script, bound to a Google Sheet).
 *
 * The website posts each RSVP here and it lands as a row in the "RSVPs" tab.
 * If a guest submits again with the same email, their row is updated (not duplicated).
 * Setup steps: see rsvp/SETUP.md.
 */

const SHEET_NAME = "RSVPs";
const EVENTS = [            // ids must match DM.data.events in js/app.js
  ["mehfil", "D&M Mehfil Night"],
  ["social", "D&M Social"],
  ["dance",  "D&M: Sip, Dine & Dance"]
];
const HEADERS = ["Received", "Name", "Email", "Attending", ...EVENTS.map(e => e[1]),
                 "Guests", "Dietary needs", "Note", "Last updated", "Times submitted", "Invite"];
const COL = Object.fromEntries(HEADERS.map((h, i) => [h, i + 1]));

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Spam trap: real guests never see or fill the "website" field. Pretend success to bots.
  if (p.website) return json({ ok: true });

  const name = clean(p.name, 120);
  const email = clean(p.email, 200).toLowerCase();
  const attending = p.attending === "yes" ? "Yes" : p.attending === "no" ? "No" : "";
  const chosen = String(p.events || "").split(",");
  let guests = parseInt(p.guests, 10);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !attending) return json({ ok: false, error: "invalid" });
  if (attending === "No") guests = 0;
  else if (!(guests >= 1 && guests <= 10) || !EVENTS.some(([id]) => chosen.includes(id))) return json({ ok: false, error: "invalid" });

  const now = new Date();
  const values = [now, name, email, attending,
    ...EVENTS.map(([id]) => (attending === "Yes" && chosen.includes(id) ? "Yes" : "")),
    guests, clean(p.diet, 300), clean(p.note, 1500), now, 1,
    p.invite === "Reception only" ? "Reception only" : "Full"];

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    let rowIndex = -1;
    if (last > 1) {
      const emails = sh.getRange(2, COL["Email"], last - 1, 1).getValues();
      const i = emails.findIndex(r => String(r[0]).toLowerCase() === email);
      if (i >= 0) rowIndex = i + 2;
    }
    if (rowIndex > 0) {
      const prev = sh.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0];
      values[0] = prev[0];                                       // keep the first "Received" time
      values[COL["Times submitted"] - 1] = (Number(prev[COL["Times submitted"] - 1]) || 1) + 1;
      sh.getRange(rowIndex, 1, 1, HEADERS.length).setValues([values]);
    } else {
      sh.appendRow(values);
    }
    return json({ ok: true, updated: rowIndex > 0 });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the URL in a browser just confirms it is live.
function doGet() {
  return ContentService.createTextOutput("Devansh & Mrinalini RSVP endpoint is running.");
}

// Optional: run once from the editor to create the tab and header row right away.
function setup() { sheet_(); }

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#2a1030").setFontColor("#fff7ea");
    sh.getRange("A:A").setNumberFormat("d mmm yyyy, h:mm am/pm");
    sh.getRange(1, COL["Last updated"], sh.getMaxRows(), 1).setNumberFormat("d mmm yyyy, h:mm am/pm");
  }
  // sheets created before the "Invite" column existed: add its header
  if (sh.getRange(1, COL["Invite"]).getValue() !== "Invite") {
    sh.getRange(1, COL["Invite"]).setValue("Invite").setFontWeight("bold").setBackground("#2a1030").setFontColor("#fff7ea");
  }
  return sh;
}

// Trim, cap length, and neutralise anything a spreadsheet would treat as a formula.
function clean(v, max) {
  const s = String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
