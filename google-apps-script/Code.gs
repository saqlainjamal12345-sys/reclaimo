/**
 * RECLAIMO GOOGLE SHEETS MULTI-TAB AUTO-SYNC SCRIPT
 * -------------------------------------------------
 * How to connect in 60 seconds (100% Free):
 * 1. Open Google Sheets (sheets.new) -> Extensions -> Apps Script
 * 2. Paste this entire code and click Save
 * 3. Click Deploy -> New deployment -> Select "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it inside Reclaimo Admin Panel -> Google Sheets & APIs
 *
 * Automatically creates & appends separate named sheets:
 *  - Kitchen_Signups
 *  - Partner_Applications
 *  - Pickup_Requests
 *  - Contact_Inquiries
 *  - Issued_Certificates
 */

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = payload.sheetName || 'Reclaimo_Records';
    var headers = payload.headers || Object.keys(payload.row || {});
    var rowObj = payload.row || {};

    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(headers);
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground('#0B0F0D');
      headerRange.setFontColor('#FDCB04');
      headerRange.setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var values = headers.map(function (h) {
      var v = rowObj[h];
      return v === undefined || v === null ? '' : String(v);
    });

    sheet.appendRow(values);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, sheetName: sheetName, rows: sheet.getLastRow() })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'Reclaimo Multi-Sheet Bridge Active' })
  ).setMimeType(ContentService.MimeType.JSON);
}
