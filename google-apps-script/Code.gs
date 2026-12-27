/**
 * RECLAIMO SUSTAINABLE ENERGY — GOOGLE SHEETS 7-TAB AUTO-SYNC SCRIPT
 * ------------------------------------------------------------------
 * How to connect (100% Free):
 * 1. Open Google Sheets (sheets.new) -> Extensions -> Apps Script
 * 2. Paste this ENTIRE code and click Save (Ctrl + S)
 * 3. (Optional) Select "setupAllReclaimoTabs" above and click Run once to create all 7 tabs immediately
 * 4. Click Deploy -> New deployment -> Select "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL (/exec) and paste it inside Reclaimo Admin Panel -> Google Sheets (7 Tabs)
 *
 * Separate Named Sheet Tabs Managed Automatically:
 *  1. Kitchen_Signups
 *  2. Partner_Applications
 *  3. Pickup_Requests
 *  4. Contact_Inquiries
 *  5. Issued_Certificates
 *  6. Career_Applications
 *  7. Aggregator_Applications (Name, Phone Number, Place, Status, Submitted At)
 */

var DEFAULT_SHEET_SCHEMAS = {
  Kitchen_Signups: [
    'Kitchen ID',
    'Restaurant Name',
    'Owner Name',
    'Mobile Number',
    'Email',
    'Location',
    'GST No',
    'Rate (INR/L)',
    'Status',
    'Joined Date',
  ],
  Partner_Applications: [
    'Application ID',
    'Restaurant Name',
    'Owner Name',
    'Mobile Number',
    'Email',
    'Area / City',
    'Est. Monthly Volume',
    'FSSAI No',
    'Approval Status',
    'Submitted At',
  ],
  Pickup_Requests: [
    'Pickup ID',
    'Kitchen ID',
    'Restaurant Name',
    'Owner Name',
    'Mobile Number',
    'Address',
    'Pickup Date',
    'Quantity (L)',
    'Rate (INR/L)',
    'Status',
    'Driver',
    'Remarks',
  ],
  Contact_Inquiries: [
    'Query ID',
    'From',
    'Phone Number',
    'Subject',
    'Message',
    'Status',
    'Timestamp',
  ],
  Issued_Certificates: [
    'Certificate ID',
    'Certificate Type',
    'Kitchen ID',
    'Restaurant Name',
    'Location',
    'Period',
    'Litres Diverted',
    'CO2 Saved (kg)',
    'Issue Date',
  ],
  Career_Applications: [
    'Application ID',
    'Candidate Name',
    'Email',
    'Phone Number',
    'Role Applied',
    'Preferred City / State',
    'Experience',
    'Resume / Portfolio',
    'Applied At',
  ],
  Aggregator_Applications: [
    'Application ID',
    'Name',
    'Phone Number',
    'Place',
    'Status',
    'Submitted At',
  ],
};

function getOrCreateStyledSheet(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.appendRow(headers);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#07110D');
    headerRange.setFontColor('#FDCB04');
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function setupAllReclaimoTabs() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var names = Object.keys(DEFAULT_SHEET_SCHEMAS);
  for (var i = 0; i < names.length; i++) {
    getOrCreateStyledSheet(ss, names[i], DEFAULT_SHEET_SCHEMAS[names[i]]);
  }
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    var sheetName = payload.sheetName;
    var rowObj = payload.row;

    // Fallback if Aggregator form fields are posted directly without wrapper
    if (!sheetName && (payload.name || payload.place || payload.number)) {
      sheetName = 'Aggregator_Applications';
      rowObj = {
        'Application ID': payload.id || 'AGG-APP-' + Date.now(),
        Name: payload.name || '',
        'Phone Number': payload.number || payload.phone || '',
        Place: payload.place || payload.area || '',
        Status: payload.status || 'Pending',
        'Submitted At': payload.submittedAt || new Date().toLocaleString('en-IN'),
      };
    }

    sheetName = sheetName || 'Reclaimo_Records';
    rowObj = rowObj || {};

    var headers =
      payload.headers ||
      DEFAULT_SHEET_SCHEMAS[sheetName] ||
      Object.keys(rowObj);

    var sheet = getOrCreateStyledSheet(ss, sheetName, headers);

    var values = headers.map(function (h) {
      var v = rowObj[h];
      return v === undefined || v === null ? '' : String(v);
    });

    // Upsert by first column ID (Column A) so status approvals update existing row cleanly
    var recordId = values.length > 0 ? String(values[0]).trim() : '';
    var updated = false;
    if (recordId && sheet.getLastRow() > 1) {
      var existingIds = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
      for (var r = 0; r < existingIds.length; r++) {
        if (String(existingIds[r][0]).trim() === recordId) {
          sheet.getRange(r + 2, 1, 1, values.length).setValues([values]);
          updated = true;
          break;
        }
      }
    }

    if (!updated) {
      sheet.appendRow(values);
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        sheetName: sheetName,
        mode: updated ? 'updated' : 'appended',
        rows: sheet.getLastRow(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      service: 'Reclaimo Sustainable Energy 7-Tab Bridge Active',
      tabs: Object.keys(DEFAULT_SHEET_SCHEMAS),
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
