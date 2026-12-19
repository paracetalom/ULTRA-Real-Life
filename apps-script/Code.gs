/**
 * RFQ form -> Google Sheets, with lead scoring.
 * Paste this whole file into Extensions > Apps Script of your Google Sheet.
 * 1) Run setup() once.  2) Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = '';          // optional: your email, to get an email for every Hot lead
const STATUSES = ['New', 'Contacted', 'Quoted', 'Negotiating', 'Won', 'Lost', 'Spam'];
const HEADERS = ['Received', 'Score', 'Tier', 'Status', 'Owner', 'Next step / notes',
  'Name', 'Company', 'Website', 'Business type', 'Country', 'Destination port', 'Incoterm',
  'Containers', 'Timeline', 'Email', 'WhatsApp / phone', 'Snapchat', 'Preferred contact',
  'Message', 'Product', 'Source'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#4a2a12').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(3);
  const rows = sh.getMaxRows() - 1;
  sh.getRange(2, 4, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  const tier = sh.getRange(2, 3, rows, 1);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Hot').setBackground('#f4c7c3').setRanges([tier]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Warm').setBackground('#fce8b2').setRanges([tier]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Cold').setBackground('#e8eaed').setRanges([tier]).build()
  ]);
  if (!sh.getFilter()) sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).createFilter();
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.hp_field) return ok_();                       // bot filled the hidden field
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const s = scoreLead_(p);
    const v = k => clean_(p[k]);
    sh.appendRow([new Date(), s.score, s.tier, 'New', '', '',
      v('name'), v('company'), v('site'), v('businessType'), v('country'), v('port'), v('incoterm'),
      v('containers'), v('timeline'), v('email'), v('phone'), v('snapchat'), v('preferred'),
      v('message'), v('product'), v('source')]);
    if (NOTIFY_EMAIL && s.tier === 'Hot') {
      MailApp.sendEmail(NOTIFY_EMAIL, 'Hot lead: ' + v('company') + ' (' + v('country') + ')',
        'Score ' + s.score + '\n' + v('containers') + ' x 40ft, ' + v('incoterm') + ', ' + v('timeline') +
        '\n' + v('name') + ' / ' + v('email') + ' / ' + v('phone'));
    }
  } finally {
    lock.releaseLock();
  }
  return ok_();
}

/** 0-100. Hot >= 70, Warm 40-69, Cold < 40. Change the points to fit how you sell. */
function scoreLead_(p) {
  let s = 0;
  const n = parseInt(p.containers, 10) || 0;
  s += n >= 5 ? 30 : n >= 2 ? 25 : n >= 1 ? 15 : 0;
  s += ({ 'As soon as possible': 25, 'Within 1–3 months': 20, 'Within 3–6 months': 10 })[p.timeline] || 0;
  s += ({ 'Importer': 20, 'Distributor': 20, 'Wholesaler': 15, 'Food manufacturer': 15, 'Retailer / supermarket': 8 })[p.businessType] || 0;
  if (p.company) s += 5;
  if (p.site) s += 10;
  if (p.incoterm === 'FOB' || p.incoterm === 'CIF') s += 5;
  if (p.port) s += 5;
  s = Math.min(s, 100);
  return { score: s, tier: s >= 70 ? 'Hot' : s >= 40 ? 'Warm' : 'Cold' };
}

// stop formulas being injected into the sheet, and cap length
function clean_(x) {
  let t = String(x == null ? '' : x).slice(0, 1000);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function ok_() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
