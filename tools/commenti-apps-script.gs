/* Commenti di Racconti di ispirazione.
   Va incollato in un Foglio Google (Estensioni > Apps Script) e pubblicato come app web, accesso "Chiunque".
   Ogni commento arriva come riga nuova con la casella "pubblica" spenta: compare sul sito solo quando la spunti. */
var SHEET = 'Commenti';
function sheet_() {
  var ss = SpreadsheetApp.getActive();
  var s = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (s.getLastRow() === 0) { s.appendRow(['data', 'nome', 'commento', 'pubblica']); s.setFrozenRows(1); }
  return s;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doPost(e) {
  var d = {}; try { d = JSON.parse(e.postData.contents || '{}'); } catch (x) {}
  if (d.sito) return out_({ ok: true });                       // campo trappola per i robot
  var t = String(d.testo || '').trim().slice(0, 1200), n = String(d.nome || '').trim().slice(0, 60);
  if (t.length < 2) return out_({ ok: false });
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { var s = sheet_(); s.appendRow([new Date(), n, t, false]); s.getRange(s.getLastRow(), 4).insertCheckboxes(); }
  finally { lock.releaseLock(); }
  try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Nuovo commento su Racconti di ispirazione', (n || 'Senza nome') + ':\n\n' + t + '\n\nPer pubblicarlo spunta "pubblica" nel foglio:\n' + SpreadsheetApp.getActive().getUrl()); } catch (x) {}
  return out_({ ok: true });
}
function doGet() {
  var s = sheet_(), n = s.getLastRow() - 1;
  var v = n > 0 ? s.getRange(2, 1, n, 4).getValues() : [];
  return out_(v.filter(function (r) { return r[3] === true; }).map(function (r) { return { d: r[0], n: r[1], t: r[2] }; }).reverse());
}
