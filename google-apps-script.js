// Paste this into Google Sheets -> Extensions -> Apps Script
// Deploy as Web App (Execute as: Me | Who has access: Anyone)

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);

  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (
      String(rows[i][2]) === String(data.phone) ||
      String(rows[i][3]).toLowerCase() === String(data.email).toLowerCase()
    ) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "duplicate",
        message: "You have already claimed a coupon with this phone number or email!"
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }

  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  const code = "CJ-" + data.prize + "-" + randomStr;

  sheet.appendRow([
    new Date(),
    data.name,
    data.phone,
    data.email,
    data.favorite || "",
    "₹" + data.prize + " OFF",
    code,
    data.minOrder,
    "Active"
  ]);

  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    code: code,
    prize: data.prize
  })).setMimeType(ContentService.MimeType.JSON);
}
