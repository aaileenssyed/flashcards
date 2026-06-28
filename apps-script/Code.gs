const SHEET_TAB_NAME = 'Cards';

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSecret_() {
  return PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_SECRET');
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_TAB_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_TAB_NAME);
  }

  const firstRow = sheet.getRange(1, 1, 1, 6).getValues()[0];
  const headersMissing = firstRow.join('').trim() === '';

  if (headersMissing) {
    sheet.getRange(1, 1, 1, 6).setValues([["id", "domain", "front", "back", "source", "createdAt"]]);
  }

  return sheet;
}

function doGet(e) {
  const providedSecret = e && e.parameter ? e.parameter.secret : '';

  if (!getSecret_() || providedSecret !== getSecret_()) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }

  const sheet = getSheet_();
  const values = sheet.getDataRange().getValues();
  const rows = values.slice(1);

  const cards = rows
    .filter(row => row[2] && row[3])
    .map(row => ({
      id: String(row[0] || ''),
      domain: String(row[1] || 'General'),
      front: String(row[2] || ''),
      back: String(row[3] || ''),
      source: String(row[4] || ''),
      createdAt: row[5] ? String(row[5]) : ''
    }));

  return jsonResponse({ ok: true, cards });
}

function doPost(e) {
  let body;

  try {
    body = JSON.parse(e.postData.contents);
  } catch (error) {
    return jsonResponse({ ok: false, error: 'Invalid JSON' });
  }

  if (!getSecret_() || body.secret !== getSecret_()) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }

  if (body.action !== 'addCard') {
    return jsonResponse({ ok: false, error: 'Unknown action' });
  }

  const card = body.card || {};
  const front = String(card.front || '').trim();
  const back = String(card.back || '').trim();

  if (!front || !back) {
    return jsonResponse({ ok: false, error: 'Front and back are required' });
  }

  const newCard = {
    id: `card-${Date.now()}`,
    domain: String(card.domain || 'General').trim(),
    front,
    back,
    source: String(card.source || 'user added').trim(),
    createdAt: new Date().toISOString()
  };

  const sheet = getSheet_();
  sheet.appendRow([
    newCard.id,
    newCard.domain,
    newCard.front,
    newCard.back,
    newCard.source,
    newCard.createdAt
  ]);

  return jsonResponse({ ok: true, card: newCard });
}
