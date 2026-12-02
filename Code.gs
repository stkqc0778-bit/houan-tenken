/**
 * 方案定期点検アプリ 保存用スクリプト（Google Apps Script）
 * Googleスプレッドシートの「拡張機能 → Apps Script」に貼り付けて使います。
 * シート records / settings / memos は初回アクセス時に自動で作られます。
 * 入力用パスワードは「プロジェクトの設定 → スクリプト プロパティ」に
 *   WRITE_KEY = （任意のパスワード）
 * を追加して設定します。未設定のときは誰でも書き込めます。
 */
const COLS = ['records', 'settings', 'memos'];

function sheet_(name) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(name === 'records'
      ? ['id', '品番', '測定日', '判定', '測定者', '備考', '更新日時', 'json']
      : ['id', '更新日時', 'json']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const out = { ok: true };
  COLS.forEach(function (c) {
    const v = sheet_(c).getDataRange().getValues();
    const jc = v[0].indexOf('json');
    out[c] = v.slice(1).filter(function (r) { return r[0] !== ''; }).map(function (r) {
      try { const d = JSON.parse(r[jc]); d.id = String(r[0]); return d; } catch (x) { return null; }
    }).filter(Boolean);
  });
  return json_(out);
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'bad request' }); }
  const pw = PropertiesService.getScriptProperties().getProperty('WRITE_KEY');
  if (pw && b.key !== pw) return json_({ ok: false, error: 'bad key' });
  if (COLS.indexOf(b.col) < 0 || !b.id) return json_({ ok: false, error: 'bad col' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_(b.col);
    const v = sh.getDataRange().getValues();
    let row = -1;
    for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(b.id)) { row = i + 1; break; }
    if (b.op === 'delete') {
      if (row > 0) sh.deleteRow(row);
    } else {
      const d = b.data || {};
      const now = new Date();
      const js = JSON.stringify(d);
      const r = b.col === 'records'
        ? [b.id, d.hinban || d.pid || '', d.date || '', d.judge || '', d.by || '', d.note || '', now, js]
        : [b.id, now, js];
      if (row > 0) sh.getRange(row, 1, 1, r.length).setValues([r]);
      else sh.appendRow(r);
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}
