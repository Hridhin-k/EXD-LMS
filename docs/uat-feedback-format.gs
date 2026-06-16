/**
 * LMS UAT Feedback Sheet — one-click formatting
 *
 * HOW TO USE
 * 1. Open your Google Sheet
 * 2. Extensions → Apps Script
 * 3. Delete any code in Code.gs, paste this entire file, Save
 * 4. Run → formatLmsUatSheet (approve permissions on first run)
 * 5. Refresh the spreadsheet tab
 *
 * Rename your tabs to exactly: "Feedback log" and "Testers" (or edit SHEET names below).
 */

const CONFIG = {
  feedbackSheetName: "Feedback log",
  testersSheetName: "Testers",
  headerBg: "#4f46e5",
  headerFg: "#ffffff",
  ownerColumnBg: "#f3f4f6",
  altRowBg: "#fafafa",
};

const DROPDOWNS = {
  "Role tested": ["Admin", "Manager", "Team Lead", "Employee", "Intern"],
  Device: ["Desktop", "Mobile", "Tablet"],
  Type: ["Bug", "UX issue", "Missing feature", "Suggestion", "Question", "Praise"],
  Severity: ["Blocker", "High", "Medium", "Low", "Nice to have"],
  "Can reproduce?": ["Yes", "No", "Sometimes"],
  Status: ["New", "Confirmed", "In progress", "Fixed", "Won't fix", "Duplicate"],
  "Retest result": ["Pass", "Fail", "Not retested"],
  "Role assigned": ["Admin", "Manager", "Team Lead", "Employee", "Intern"],
  "Done?": ["Yes", "No"],
};

/** Run this from Apps Script */
function formatLmsUatSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const feedback =
    ss.getSheetByName(CONFIG.feedbackSheetName) || ss.getSheets()[0];
  const testers = ss.getSheetByName(CONFIG.testersSheetName);

  if (feedback) {
    feedback.setName(CONFIG.feedbackSheetName);
    formatFeedbackSheet_(feedback);
  }
  if (testers) {
    formatTestersSheet_(testers);
  }

  SpreadsheetApp.getUi().alert(
    "LMS UAT sheet formatted.\n\nDelete example rows (UAT-001, etc.) if you still have them."
  );
}

/** Custom menu when the spreadsheet opens */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("LMS UAT")
    .addItem("Format sheet", "formatLmsUatSheet")
    .addToUi();
}

function formatFeedbackSheet_(sheet) {
  const lastCol = 22;
  const headerRow = 1;
  const dataStartRow = 2;
  const maxRows = Math.max(sheet.getMaxRows(), 500);

  // Clear old filters / rules
  const filter = sheet.getFilter();
  if (filter) filter.remove();
  sheet.clearConditionalFormatRules();

  // Header
  const headerRange = sheet.getRange(headerRow, 1, 1, lastCol);
  headerRange
    .setValues([getFeedbackHeaders_()])
    .setBackground(CONFIG.headerBg)
    .setFontColor(CONFIG.headerFg)
    .setFontWeight("bold")
    .setFontSize(10)
    .setVerticalAlignment("middle")
    .setWrap(true);
  sheet.setRowHeight(headerRow, 36);

  // Column widths (pixels-ish via setColumnWidth)
  const widths = [
    72, 100, 120, 180, 100, 160, 80, 100, 110, 90, 200, 220, 160, 160, 140,
    100, 110, 100, 180, 100, 100, 100,
  ];
  widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));

  // Data area defaults
  const bodyRange = sheet.getRange(dataStartRow, 1, maxRows - 1, lastCol);
  bodyRange
    .setFontSize(10)
    .setVerticalAlignment("top")
    .setWrap(true);
  sheet.getRange(dataStartRow, 2, maxRows - 1, 1).setNumberFormat("yyyy-mm-dd");
  sheet.getRange(dataStartRow, 22, maxRows - 1, 1).setNumberFormat("yyyy-mm-dd");

  // Owner columns (testers should not edit) — light gray
  sheet
    .getRange(dataStartRow, 17, maxRows - 1, 6)
    .setBackground(CONFIG.ownerColumnBg);

  // Freeze & filter
  sheet.setFrozenRows(1);
  headerRange.createFilter();

  // Dropdowns
  applyDropdown_(sheet, 5, DROPDOWNS["Role tested"], maxRows);
  applyDropdown_(sheet, 7, DROPDOWNS.Device, maxRows);
  applyDropdown_(sheet, 9, DROPDOWNS.Type, maxRows);
  applyDropdown_(sheet, 10, DROPDOWNS.Severity, maxRows);
  applyDropdown_(sheet, 16, DROPDOWNS["Can reproduce?"], maxRows);
  applyDropdown_(sheet, 17, DROPDOWNS.Status, maxRows);
  applyDropdown_(sheet, 20, DROPDOWNS["Retest result"], maxRows);

  // Conditional formatting — Status column (Q = 17)
  const statusRange = sheet.getRange(dataStartRow, 17, maxRows - 1, 1);
  const rules = [
    ruleWhenText_(statusRange, "New", "#fef3c7", "#92400e"),
    ruleWhenText_(statusRange, "Confirmed", "#dbeafe", "#1e40af"),
    ruleWhenText_(statusRange, "In progress", "#e0e7ff", "#3730a3"),
    ruleWhenText_(statusRange, "Fixed", "#d1fae5", "#065f46"),
    ruleWhenText_(statusRange, "Won't fix", "#f3f4f6", "#4b5563"),
    ruleWhenText_(statusRange, "Duplicate", "#f3f4f6", "#6b7280"),
  ];
  sheet.setConditionalFormatRules(rules);

  // Severity colors — column J (10)
  const sevRange = sheet.getRange(dataStartRow, 10, maxRows - 1, 1);
  sheet.setConditionalFormatRules(
    sheet.getConditionalFormatRules().concat([
      ruleWhenText_(sevRange, "Blocker", "#fee2e2", "#991b1b"),
      ruleWhenText_(sevRange, "High", "#ffedd5", "#9a3412"),
      ruleWhenText_(sevRange, "Medium", "#fef9c3", "#854d0e"),
      ruleWhenText_(sevRange, "Low", "#f0fdf4", "#166534"),
    ])
  );

  // Instructions note in A1 comment area — use row 1 note on ID column
  sheet.getRange("A1").setNote(
    "Testers: fill columns A–P only. Leave Status (Q) onward for the product owner."
  );
}

function formatTestersSheet_(sheet) {
  const lastCol = 7;
  const headerRow = 1;
  const maxRows = Math.max(sheet.getMaxRows(), 100);

  const header = sheet.getRange(headerRow, 1, 1, lastCol);
  header
    .setValues([["Name", "Email", "Role assigned", "Scenarios to cover", "Start date", "Done?", "Notes"]])
    .setBackground(CONFIG.headerBg)
    .setFontColor(CONFIG.headerFg)
    .setFontWeight("bold")
    .setFontSize(10);
  sheet.setRowHeight(1, 32);

  [120, 200, 110, 280, 100, 70, 200].forEach((w, i) =>
    sheet.setColumnWidth(i + 1, w)
  );

  sheet.setFrozenRows(1);
  header.createFilter();

  applyDropdown_(sheet, 3, DROPDOWNS["Role assigned"], maxRows);
  applyDropdown_(sheet, 6, DROPDOWNS["Done?"], maxRows);
  sheet.getRange(2, 5, maxRows - 1, 1).setNumberFormat("yyyy-mm-dd");
  sheet.getRange(2, 1, maxRows - 1, lastCol).setWrap(true).setFontSize(10);
}

function getFeedbackHeaders_() {
  return [
    "ID",
    "Date reported",
    "Reporter name",
    "Reporter email",
    "Role tested",
    "Page / feature",
    "Device",
    "Browser",
    "Type",
    "Severity",
    "Title",
    "Steps to reproduce",
    "Expected",
    "Actual",
    "Screenshot / link",
    "Can reproduce?",
    "Status",
    "Assigned to",
    "Resolution notes",
    "Retest result",
    "Retested by",
    "Retest date",
  ];
}

function applyDropdown_(sheet, col, options, maxRows) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(options, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, col, maxRows - 1, 1).setDataValidation(rule);
}

function ruleWhenText_(range, text, bg, fg) {
  return SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(text)
    .setBackground(bg)
    .setFontColor(fg)
    .setRanges([range])
    .build();
}
