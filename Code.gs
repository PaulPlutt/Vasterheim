// Delad lagring av anteckningar för Västerheim. Klistra in i ett Apps Script kopplat till ett Google Kalkylark.
// Distribuera som Webbapp: kör som "Jag", åtkomst "Alla". Kopiera webbadressen till knappen "Delad synk…".
const FLIK = "Noter";
function blad_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(FLIK);
  if (!sh) { sh = ss.insertSheet(FLIK); sh.appendRow(["stad", "id", "andrad", "json"]); }
  return sh;
}
function alla_(stad) {
  const rows = blad_().getDataRange().getValues().slice(1), ut = {};
  rows.forEach(r => { if (r[0] === stad) { try { ut[r[1]] = JSON.parse(r[3]); } catch (e) {} } });
  return ut;
}
function ut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// ---- Delat tillstånd: klocka + händelser (DM skriver, spelare läser) ----
// Valfritt: Projektinställningar > Skriptegenskaper > lägg till DMKOD = ett lösenord. Då kan bara den som matat in
// samma kod i "DM-kod"-knappen styra klockan/händelserna. Utan DMKOD kan alla med DM-länken styra.
const TFLIK = "Tillstand";
function tblad_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TFLIK);
  if (!sh) { sh = ss.insertSheet(TFLIK); sh.appendRow(["stad", "ver", "json"]); }
  return sh;
}
function hamtaTillstand_(stad) {
  const rows = tblad_().getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (rows[i][0] === stad) { try { return JSON.parse(rows[i][2]); } catch (x) { return null; } }
  return null;
}
function sattTillstand_(stad, state) {
  const sh = tblad_(), rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (rows[i][0] === stad) { sh.getRange(i + 1, 1, 1, 3).setValues([[stad, state.ver, JSON.stringify(state)]]); return; }
  sh.appendRow([stad, state.ver, JSON.stringify(state)]);
}
function doGet(e) {
  if (e.parameter && e.parameter.a === "tillstand") return ut_({ ok: true, nu: Date.now(), state: hamtaTillstand_(e.parameter.stad || "Sastron") });
  return ut_({ ok: true, noter: alla_((e.parameter && e.parameter.stad) || "Sastron") }); }
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const inn = JSON.parse(e.postData.contents), stad = inn.stad || "Sastron";
    if (inn.a === "tillstand") {
      const kod = PropertiesService.getScriptProperties().getProperty("DMKOD");
      if (kod && inn.kod !== kod) return ut_({ ok: false, fel: "Fel DM-kod", nu: Date.now() });
      const gammal = hamtaTillstand_(stad);
      if (!gammal || (inn.state && inn.state.ver >= gammal.ver)) sattTillstand_(stad, inn.state);
      return ut_({ ok: true, nu: Date.now(), state: hamtaTillstand_(stad) });
    }
    const sh = blad_(), data = sh.getDataRange().getValues(), rad = {};
    for (let i = 1; i < data.length; i++) if (data[i][0] === stad) rad[data[i][1]] = i + 1;
    Object.values(inn.noter || {}).forEach(n => {
      if (!n || !n.id) return;
      const r = rad[n.id];
      if (r) {
        let gammal = {}; try { gammal = JSON.parse(sh.getRange(r, 4).getValue()); } catch (x) {}
        if ((n.andrad || "") > (gammal.andrad || "")) sh.getRange(r, 1, 1, 4).setValues([[stad, n.id, n.andrad || "", JSON.stringify(n)]]);
      } else { sh.appendRow([stad, n.id, n.andrad || "", JSON.stringify(n)]); }
    });
    return ut_({ ok: true, noter: alla_(stad) });
  } catch (err) { return ut_({ ok: false, fel: String(err) }); }
  finally { lock.releaseLock(); }
}
