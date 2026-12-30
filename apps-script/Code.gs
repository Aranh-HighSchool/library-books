/**
 * ប្រព័ន្ធខ្ចី និងសងសៀវភៅ - វិទ្យាល័យអរញ្ញរង្សី
 * Google Apps Script Backend (Deploy as Web App)
 *
 * ការកំណត់សំខាន់ៗ:
 * - Timezone: Asia/Phnom_Penh (Project Settings -> Time zone)
 * - Execute as: Me
 * - Who has access: Anyone
 */

const CONFIG = {
  TIMEZONE: 'Asia/Phnom_Penh',
  SCHOOL_NAME: 'វិទ្យាល័យអរញ្ញរង្សី',
  PROGRAM_NAME: 'កម្មវិធីសាលារៀនជំនាន់ថ្មី',
  // បើចង់ឱ្យដាក់ឡូហ្គោសាលាស្វ័យប្រវត្តិលើ Sheet ថ្មី សូមដាក់ Link រូបភាពផ្ទាល់ (PNG/JPG) នៅទីនេះ
  SCHOOL_LOGO_URL: '',
  // ឈ្មោះ Tab គំរូ (បើមាន Tab ឈ្មោះ Template ដែលមានឡូហ្គោរួច ប្រព័ន្ធនឹងចម្លងពីវាមុនគេ)
  TEMPLATE_SHEET_NAME: 'Template',
  BOOKS_SHEET_NAME: 'Books',
  CLASS_DATA_SHEET_NAME: 'ClassData',
  EXCLUDED_SHEETS: ['Books', 'ClassData', 'Template', 'Config', 'Settings', 'Logs', 'Summary', 'Dashboard'],
  // ទិន្នន័យចំនួនសិស្សសរុប និងស្រីតាមថ្នាក់ (សម្រាប់គណនា % លើក្បាលតារាង)
  // ចំណាំ: សូមផ្ទៀងផ្ទាត់ 7F (7ច) = 36 / 28 ព្រោះអក្សរដៃមានសរសេរជាន់
  DEFAULT_CLASS_STATS: [
    // ថ្នាក់ទី 7
    { className: '7A', khName: '7ក', total: 36, female: 17 },
    { className: '7B', khName: '7ខ', total: 36, female: 18 },
    { className: '7C', khName: '7គ', total: 36, female: 18 },
    { className: '7D', khName: '7ឃ', total: 36, female: 27 },
    { className: '7E', khName: '7ង', total: 36, female: 27 },
    { className: '7F', khName: '7ច', total: 36, female: 28, note: 'សូមផ្ទៀងផ្ទាត់ (អក្សរដៃ)' },
    // ថ្នាក់ទី 8
    { className: '8A', khName: '8ក', total: 36, female: 21 },
    { className: '8B', khName: '8ខ', total: 36, female: 20 },
    { className: '8C', khName: '8គ', total: 36, female: 21 },
    { className: '8D', khName: '8ឃ', total: 36, female: 20 },
    { className: '8E', khName: '8ង', total: 36, female: 19 },
    // ថ្នាក់ទី 9
    { className: '9A', khName: '9ក', total: 36, female: 20 },
    { className: '9B', khName: '9ខ', total: 36, female: 19 },
    { className: '9C', khName: '9គ', total: 35, female: 18 },
    { className: '9D', khName: '9ឃ', total: 34, female: 18 },
    { className: '9E', khName: '9ង', total: 33, female: 18 },
    // ថ្នាក់ទី 10
    { className: '10A', khName: '10ក', total: 34, female: 16 },
    { className: '10B', khName: '10ខ', total: 36, female: 18 },
    { className: '10C', khName: '10គ', total: 33, female: 16 },
    { className: '10D', khName: '10ឃ', total: 33, female: 20 }
  ],
  HEADER_MONTH_ROW: 10,
  HEADER_SUB_ROW: 11,
  FIRST_STUDENT_ROW: 12,
  MIN_DISPLAY_ROWS: 10, // បង្កើតជួរដេកទទេមាន Border យ៉ាងតិច 10 ជួរ (Row 12-21)
  FIRST_MONTH_COL: 4,   // Column D
  SLOT_WIDTH: 5,        // [ចំណងជើងសៀវភៅ, កូដសៀវភៅ, កាលបរិច្ឆេទខ្ចី, កាលបរិច្ឆេទសង, ស្ថានភាព]
  LEGACY_SLOT_WIDTH: 4, // ទម្រង់ចាស់ [ចំណងជើងសៀវភៅ, កាលបរិច្ឆេទខ្ចី, កាលបរិច្ឆេទសង, ស្ថានភាព]
  DEFAULT_SLOTS_PER_MONTH: 2,
  STATUS_BORROWED: 'កំពុងខ្ចី',
  STATUS_RETURNED: 'សងរួច',
  BORROW_DATE_HIGHLIGHT: '#ffff00',
  DATE_FORMAT: 'dd/MM/yyyy',
  SUB_HEADERS: ['ចំណងជើងសៀវភៅ', 'កូដសៀវភៅ', 'កាលបរិច្ឆេទខ្ចី', 'កាលបរិច្ឆេទសង', 'ស្ថានភាព'],
  KHMER_MONTHS: [
    'ខែមករា', 'ខែកុម្ភៈ', 'ខែមីនា', 'ខែមេសា',
    'ខែឧសភា', 'ខែមិថុនា', 'ខែកក្កដា', 'ខែសីហា',
    'ខែកញ្ញា', 'ខែតុលា', 'ខែវិច្ឆិកា', 'ខែធ្នូ'
  ],
  KHMER_DIGITS: ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'],
  // ពណ៌តាមរូបភាពគំរូ
  COLORS: {
    SUMMARY_HEADER_BG: '#ffff00', // លឿង
    SUMMARY_VALUE_BG: '#dceaf7',  // ខៀវស្រាល
    SUMMARY_VALUE_TEXT: '#e11d48', // ក្រហម
    MONTH_HEADER_BG: '#fce4d6',   // ទឹកក្រូចស្រាល
    SUB_HEADER_BG: '#f4d9ec'      // ផ្កាឈូកស្រាល
  }
};

// ===================== Optional Sheet Menu =====================

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('📚 បណ្ណាល័យ')
      .addItem('រៀបចំ/អាប់ដេតតារាង ClassData (% សិស្ស)', 'menuSetupClassData')
      .addItem('បន្ថែមជួរ "កូដសៀវភៅ" លើគ្រប់ Tab ថ្នាក់', 'menuUpgradeBookCodeColumns')
      .addItem('រៀបចំទម្រង់ថ្នាក់បច្ចុប្បន្ន', 'menuApplyTemplateCurrentSheet')
      .addItem('រៀបចំទម្រង់គ្រប់ Tab ថ្នាក់', 'menuApplyTemplateAllClasses')
      .addToUi();
  } catch (ignore) {}
}

function menuUpgradeBookCodeColumns() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = getClassSheets_(ss);
  let upgradedCount = 0;
  sheets.forEach(function (sheet) {
    if (ensureBookCodeColumnsInSheet_(sheet)) {
      upgradedCount += 1;
    }
  });
  SpreadsheetApp.getUi().alert(
    upgradedCount > 0
      ? 'បានបន្ថែមជួរឈរ "កូដសៀវភៅ" ដោយជោគជ័យលើ ' + upgradedCount + ' Tab ថ្នាក់!'
      : 'គ្រប់ Tab ថ្នាក់មានជួរឈរ "កូដសៀវភៅ" រួចរាល់ហើយ!'
  );
}

function menuSetupClassData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const classDataSheet = getOrCreateClassDataSheet_(ss);
  const classSheets = getClassSheets_(ss);
  classSheets.forEach(function (sheet) {
    updateSummaryFormulas_(sheet);
  });
  SpreadsheetApp.setActiveSheet(classDataSheet);
  SpreadsheetApp.getUi().alert(
    'បានរៀបចំតារាង "ClassData" (5 Columns) និងភ្ជាប់រូបមន្ត A9/B9/F9 (%) ទៅគ្រប់ថ្នាក់ (' + classSheets.length + ' ថ្នាក់) រួចរាល់!'
  );
}

function menuApplyTemplateCurrentSheet() {
  const sheet = SpreadsheetApp.getActiveSheet();
  if (isExcludedSheet_(sheet.getName())) {
    SpreadsheetApp.getUi().alert('សូមជ្រើស Tab ថ្នាក់រៀន (មិនមែន ' + sheet.getName() + ')។');
    return;
  }
  const month = getKhmerMonthFromDate_(new Date());
  ensureClassTemplate_(sheet, month, true);
  SpreadsheetApp.getUi().alert('បានរៀបចំទម្រង់ថ្នាក់ "' + sheet.getName() + '" រួចរាល់!');
}

function menuApplyTemplateAllClasses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const month = getKhmerMonthFromDate_(new Date());
  const sheets = getClassSheets_(ss);
  sheets.forEach(function (sheet) {
    ensureClassTemplate_(sheet, month, true);
  });
  SpreadsheetApp.getUi().alert('បានរៀបចំទម្រង់គ្រប់ថ្នាក់ (' + sheets.length + ' ថ្នាក់) រួចរាល់!');
}

// ===================== HTTP Entry Points =====================

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || 'init').trim().toLowerCase();

    if (action === 'health') {
      return jsonResponse({ ok: true, message: 'Apps Script is running', timestamp: formatDateTimeNow_() });
    }

    if (action === 'init') {
      return jsonResponse(getInitData_());
    }

    if (action === 'borrowed') {
      const className = String(params.className || params.class || '').trim();
      const studentName = String(params.studentName || params.name || '').trim();
      return jsonResponse(getBorrowedBooks_(className, studentName));
    }

    return jsonResponse({ ok: false, error: 'មិនស្គាល់សកម្មភាព (Unknown action): ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'មិនមានទិន្នន័យផ្ញើមកទេ។' });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = String(payload.action || '').trim().toLowerCase();

    if (action === 'borrow') {
      return jsonResponse(handleBorrow_(payload));
    }

    if (action === 'return') {
      return jsonResponse(handleReturn_(payload));
    }

    if (action === 'borrowed') {
      return jsonResponse(getBorrowedBooks_(payload.className, payload.studentName));
    }

    return jsonResponse({ ok: false, error: 'មិនស្គាល់សកម្មភាព (Unknown action): ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ===================== Read / Init Endpoints =====================

function getInitData_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const classSheets = getClassSheets_(ss);
  const classes = [];
  const studentsByClass = {};

  classSheets.forEach(function (sheet) {
    const name = sheet.getName();
    classes.push(name);
    studentsByClass[name] = readStudentsFromSheet_(sheet);
  });

  const booksSheet = getOrCreateBooksSheet_(ss);
  const books = readBooksList_(booksSheet);

  // ធានាថា Tab "ClassData" ត្រូវបានបង្កើតស្វ័យប្រវត្តិ (មិនប៉ះពាល់ទិន្នន័យដែលបានកែរួច)
  getOrCreateClassDataSheet_(ss);

  const now = new Date();
  const monthIdx = Number(Utilities.formatDate(now, CONFIG.TIMEZONE, 'M')) - 1;
  const todayIso = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd');

  return {
    ok: true,
    classes: classes,
    studentsByClass: studentsByClass,
    books: books,
    months: CONFIG.KHMER_MONTHS,
    currentMonth: CONFIG.KHMER_MONTHS[monthIdx],
    todayIso: todayIso,
    statusBorrowed: CONFIG.STATUS_BORROWED,
    statusReturned: CONFIG.STATUS_RETURNED
  };
}

function getBorrowedBooks_(className, studentName) {
  const safeClass = sanitizeSheetName_(className);
  if (!safeClass || !studentName) {
    return { ok: true, items: [], studentFound: false };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = findSheetCaseInsensitive_(ss, safeClass);
  if (!sheet || isExcludedSheet_(sheet.getName())) {
    return { ok: true, items: [], studentFound: false, classFound: false };
  }

  const studentRow = findStudentRow_(sheet, studentName);
  if (studentRow === -1) {
    return { ok: true, items: [], studentFound: false, classFound: true };
  }

  const gender = String(sheet.getRange(studentRow, 3).getValue() || '').trim();
  const blocks = getMonthBlocks_(sheet);
  const lastCol = Math.max(sheet.getLastColumn(), CONFIG.FIRST_MONTH_COL);
  const rowWidth = Math.max(lastCol - CONFIG.FIRST_MONTH_COL + 1, 0);
  const items = [];

  if (rowWidth > 0) {
    const rowValues = sheet.getRange(studentRow, CONFIG.FIRST_MONTH_COL, 1, rowWidth).getValues()[0];
    const rowDisplays = sheet.getRange(studentRow, CONFIG.FIRST_MONTH_COL, 1, rowWidth).getDisplayValues()[0];

    blocks.forEach(function (block) {
      const slotLayout = getSlotLayoutForBlock_(sheet, block);
      let slotIndex = 0;
      for (let col = block.startCol; col + slotLayout.width - 1 <= block.endCol; col += slotLayout.width) {
        slotIndex += 1;
        const offset = col - CONFIG.FIRST_MONTH_COL;
        const title = cleanText_(rowDisplays[offset]);
        const bookCode = slotLayout.codeOffset >= 0 ? cleanText_(rowDisplays[offset + slotLayout.codeOffset]) : '';
        const borrowDate = cleanText_(rowDisplays[offset + slotLayout.borrowDateOffset]) || formatCellDate_(rowValues[offset + slotLayout.borrowDateOffset]);
        const returnDate = cleanText_(rowDisplays[offset + slotLayout.returnDateOffset]) || formatCellDate_(rowValues[offset + slotLayout.returnDateOffset]);
        const status = normalizeKhmer_(rowDisplays[offset + slotLayout.statusOffset]);

        if (title && status === normalizeKhmer_(CONFIG.STATUS_BORROWED) && !returnDate) {
          items.push({
            monthName: block.monthName,
            slotIndex: slotIndex,
            startCol: col,
            slotWidth: slotLayout.width,
            bookTitle: title,
            bookCode: bookCode,
            borrowDate: borrowDate,
            status: CONFIG.STATUS_BORROWED
          });
        }
      }
    });
  }

  return {
    ok: true,
    classFound: true,
    studentFound: true,
    studentRow: studentRow,
    gender: gender,
    items: items
  };
}

// ===================== Borrow Handler (Single or Multi-Book) =====================

function handleBorrow_(payload) {
  const rawClassName = cleanText_(payload.className);
  const className = sanitizeSheetName_(rawClassName);
  const studentName = cleanText_(payload.studentName);
  const gender = normalizeGender_(payload.gender);
  const borrowDateIso = cleanText_(payload.borrowDate);
  const requestedMonth = cleanText_(payload.monthName);

  // គាំទ្រទាំងការខ្ចីច្រើនក្បាលជាមួយកូដ (items array) និងទម្រង់ចាស់ (bookTitles / bookTitle)
  let rawItems = [];
  let requireCode = false;
  if (Array.isArray(payload.items) && payload.items.length > 0) {
    requireCode = true;
    rawItems = payload.items.map(function (it) {
      return {
        bookTitle: cleanText_(it.bookTitle || it.bookName),
        bookCode: cleanText_(it.bookCode)
      };
    });
  } else if (Array.isArray(payload.bookTitles)) {
    rawItems = payload.bookTitles.map(function (t) {
      return { bookTitle: cleanText_(t), bookCode: '' };
    });
  } else if (payload.bookTitle) {
    rawItems = [{
      bookTitle: cleanText_(payload.bookTitle),
      bookCode: cleanText_(payload.bookCode)
    }];
  }

  const borrowItems = [];
  const seenReqTitles = {};
  for (let i = 0; i < rawItems.length; i++) {
    const cleanedTitle = cleanText_(rawItems[i].bookTitle);
    const cleanedCode = cleanText_(rawItems[i].bookCode);
    if (!cleanedTitle) continue;
    if (requireCode && !cleanedCode) {
      return { ok: false, error: 'សូមបញ្ចូលកូដសៀវភៅសម្រាប់ "' + cleanedTitle + '"។' };
    }
    const key = normalizeKhmer_(cleanedTitle);
    if (seenReqTitles[key]) continue;
    seenReqTitles[key] = true;
    borrowItems.push({ bookTitle: cleanedTitle, bookCode: cleanedCode });
  }

  if (!className) return { ok: false, error: 'សូមជ្រើសរើស ឬវាយឈ្មោះថ្នាក់។' };
  if (isExcludedSheet_(className)) {
    return { ok: false, error: 'មិនអាចប្រើឈ្មោះ "' + className + '" ជាឈ្មោះថ្នាក់បានទេ។' };
  }
  if (!studentName) return { ok: false, error: 'សូមបញ្ចូលគោត្តនាម-នាមសិស្ស។' };
  if (!gender) return { ok: false, error: 'សូមជ្រើសរើសភេទ (ប ឬ ស)។' };
  if (borrowItems.length === 0) return { ok: false, error: 'សូមបញ្ចូល ឬជ្រើសរើសចំណងជើងសៀវភៅយ៉ាងតិច ១ ក្បាល។' };

  const borrowDateObj = parseIsoDate_(borrowDateIso);
  if (!borrowDateObj) {
    return { ok: false, error: 'ទម្រង់កាលបរិច្ឆេទខ្ចីមិនត្រឹមត្រូវ។' };
  }

  const monthName = requestedMonth || getKhmerMonthFromDate_(borrowDateObj);
  if (!monthName) {
    return { ok: false, error: 'មិនអាចកំណត់ខែខ្ចីបានទេ។' };
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. រក Tab ថ្នាក់ — បើមិនទាន់មាន បង្កើតថ្មីស្វ័យប្រវត្តិជាមួយទម្រង់គំរូពេញលេញ!
    let sheet = findSheetCaseInsensitive_(ss, className);
    let createdNewClass = false;
    if (!sheet) {
      sheet = createClassSheetWithTemplate_(ss, className, monthName);
      createdNewClass = true;
    } else {
      ensureClassTemplate_(sheet, monthName, false);
    }

    // ធានាថា Tab ចាស់ (4 Columns) ត្រូវបានបន្ថែមជួរ "កូដសៀវភៅ" ស្វ័យប្រវត្តិដោយមិនបាត់ទិន្នន័យ
    ensureBookCodeColumnsInSheet_(sheet);

    const actualClassName = sheet.getName();

    // 2. រក ឬបន្ថែមជួរដេកសិស្ស
    let studentRow = findStudentRow_(sheet, studentName);
    let createdNewStudent = false;
    if (studentRow === -1) {
      studentRow = appendNewStudent_(sheet, studentName, gender);
      createdNewStudent = true;
    } else {
      const existingGender = cleanText_(sheet.getRange(studentRow, 3).getValue());
      if (!existingGender) {
        sheet.getRange(studentRow, 3).setValue(gender);
      }
    }

    // 3. ការពារខ្ចីសៀវភៅចំណងជើងដដែលស្ទួន ពេលកំពុងខ្ចីមិនទាន់សង (ពិនិត្យទាំងអស់មុនសរសេរ)
    const activeBooks = getBorrowedBooks_(actualClassName, studentName);
    if (activeBooks.ok && activeBooks.items.length > 0) {
      const duplicateTitles = borrowItems.filter(function (it) {
        const norm = normalizeKhmer_(it.bookTitle);
        return activeBooks.items.some(function (active) {
          return normalizeKhmer_(active.bookTitle) === norm;
        });
      }).map(function (it) { return it.bookTitle; });
      if (duplicateTitles.length > 0) {
        return {
          ok: false,
          error: 'សិស្ស "' + studentName + '" កំពុងខ្ចីសៀវភៅ៖ "' + duplicateTitles.join('", "') + '" រួចហើយ (មិនទាន់សង)។'
        };
      }
    }

    // 4. រកប្លុកខែ (ឬបង្កើតថ្មី បើមិនទាន់មាន)
    let block = findMonthBlock_(sheet, monthName);
    let createdNewMonth = false;
    if (!block) {
      // បើប្លុកខែដំបូង (ឧ. D10:K10) មានតែ 1 ហើយទទេទាំងស្រុង (ដូចពេលចម្លងពី Template)
      // ត្រូវប្តូរឈ្មោះខែលើ D10:K10 ជំនួសឱ្យការបង្កើតប្លុកថ្មីនៅ Column L
      const existingBlocks = getMonthBlocks_(sheet);
      if (existingBlocks.length === 1 && isMonthBlockEmpty_(sheet, existingBlocks[0])) {
        block = existingBlocks[0];
        block.monthName = monthName;
        block.normName = normalizeMonthName_(monthName);
        sheet.getRange(CONFIG.HEADER_MONTH_ROW, block.startCol).setValue(monthName);
      } else {
        block = createNewMonthBlock_(sheet, monthName);
        createdNewMonth = true;
      }
    }

    // 5. សរសេរសៀវភៅទាំងអស់ចូល Slot ទំនេរ (បើពេញ បង្កើត Slot ថ្មីស្វ័យប្រវត្តិ)
    const booksSheet = getOrCreateBooksSheet_(ss);
    const formattedDate = Utilities.formatDate(borrowDateObj, CONFIG.TIMEZONE, CONFIG.DATE_FORMAT);
    const records = [];
    let newSlotsCount = 0;
    let newBooksCount = 0;

    borrowItems.forEach(function (item) {
      const bookTitle = item.bookTitle;
      const bookCode = item.bookCode;
      let targetCol = findEmptySlotCol_(sheet, studentRow, block);
      let createdNewSlot = false;

      if (targetCol === -1) {
        targetCol = addNewSlotToMonthBlock_(sheet, block);
        createdNewSlot = true;
        newSlotsCount += 1;
      }

      const slotLayout = getSlotLayoutForBlock_(sheet, block);
      const slotNumber = Math.floor((targetCol - block.startCol) / slotLayout.width) + 1;
      const titleCell = sheet.getRange(studentRow, targetCol);
      const codeCell = slotLayout.codeOffset >= 0 ? sheet.getRange(studentRow, targetCol + slotLayout.codeOffset) : null;
      const borrowDateCell = sheet.getRange(studentRow, targetCol + slotLayout.borrowDateOffset);
      const returnDateCell = sheet.getRange(studentRow, targetCol + slotLayout.returnDateOffset);
      const statusCell = sheet.getRange(studentRow, targetCol + slotLayout.statusOffset);

      titleCell.setValue(bookTitle);
      if (codeCell) {
        codeCell
          .setNumberFormat('@')
          .setValue(bookCode ? String(bookCode) : '');
      }
      borrowDateCell
        .setValue(borrowDateObj)
        .setNumberFormat(CONFIG.DATE_FORMAT)
        .setBackground(CONFIG.BORROW_DATE_HIGHLIGHT);
      returnDateCell.clearContent();
      statusCell.setValue(CONFIG.STATUS_BORROWED);

      sheet.getRange(studentRow, targetCol, 1, slotLayout.width)
        .setVerticalAlignment('middle')
        .setWrap(true)
        .setFontFamily('Kantumruy Pro')
        .setFontSize(10)
        .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

      titleCell.setHorizontalAlignment('left');
      if (codeCell) codeCell.setHorizontalAlignment('center');
      borrowDateCell.setHorizontalAlignment('center');
      returnDateCell.setHorizontalAlignment('center');
      statusCell.setHorizontalAlignment('center');

      const addedNewBook = ensureBookExists_(booksSheet, bookTitle);
      if (addedNewBook) newBooksCount += 1;

      records.push({
        className: actualClassName,
        studentName: studentName,
        gender: gender,
        bookTitle: bookTitle,
        bookCode: bookCode,
        monthName: block.monthName,
        slotNumber: slotNumber,
        borrowDate: formattedDate,
        returnDate: '',
        status: CONFIG.STATUS_BORROWED,
        createdNewSlot: createdNewSlot,
        addedNewBook: addedNewBook
      });
    });

    // 6. ធ្វើបច្ចុប្បន្នភាពរូបមន្តសង្ខេប Row 8-9 ឱ្យគ្របដណ្តប់គ្រប់ Slot ថ្មីៗ
    updateSummaryFormulas_(sheet);
    SpreadsheetApp.flush();

    const updatedClasses = createdNewClass ? getClassSheets_(ss).map(function (s) { return s.getName(); }) : undefined;

    return {
      ok: true,
      mode: 'borrow',
      message: 'បានកត់ត្រាការខ្ចីសៀវភៅចំនួន ' + records.length + ' ក្បាលដោយជោគជ័យ!',
      count: records.length,
      summary: {
        className: actualClassName,
        studentName: studentName,
        gender: gender,
        monthName: block.monthName,
        borrowDate: formattedDate,
        returnDate: '',
        status: CONFIG.STATUS_BORROWED,
        createdNewClass: createdNewClass,
        createdNewStudent: createdNewStudent,
        createdNewMonth: createdNewMonth,
        newSlotsCount: newSlotsCount,
        newBooksCount: newBooksCount
      },
      record: records[0],
      records: records,
      classes: updatedClasses,
      books: newBooksCount > 0 ? readBooksList_(booksSheet) : undefined,
      students: (createdNewStudent || createdNewClass) ? readStudentsFromSheet_(sheet) : undefined
    };
  } catch (err) {
    return { ok: false, error: 'មានបញ្ហាពេលរក្សាទុក៖ ' + (err.message || String(err)) };
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

// ===================== Return Handler (Single or Multi-Book) =====================

function handleReturn_(payload) {
  const className = sanitizeSheetName_(cleanText_(payload.className));
  const studentName = cleanText_(payload.studentName);
  const returnDateIso = cleanText_(payload.returnDate);

  // គាំទ្រទាំងការសងច្រើនក្បាល (items / bookTitles) និង 1 ក្បាល (bookTitle + startCol)
  let rawItems = [];
  if (Array.isArray(payload.items) && payload.items.length > 0) {
    rawItems = payload.items.map(function (it) {
      return {
        bookTitle: cleanText_(it.bookTitle || it.bookName),
        bookCode: cleanText_(it.bookCode),
        startCol: Number(it.startCol || 0)
      };
    });
  } else if (Array.isArray(payload.bookTitles) && payload.bookTitles.length > 0) {
    rawItems = payload.bookTitles.map(function (t) {
      return { bookTitle: cleanText_(t), bookCode: '', startCol: 0 };
    });
  } else if (payload.bookTitle) {
    rawItems = [{
      bookTitle: cleanText_(payload.bookTitle),
      bookCode: cleanText_(payload.bookCode),
      startCol: Number(payload.startCol || 0)
    }];
  }

  rawItems = rawItems.filter(function (it) { return it.bookTitle !== ''; });

  if (!className) return { ok: false, error: 'សូមជ្រើសរើស ឬវាយឈ្មោះថ្នាក់។' };
  if (!studentName) return { ok: false, error: 'សូមបញ្ចូលគោត្តនាម-នាមសិស្ស។' };
  if (rawItems.length === 0) return { ok: false, error: 'សូមជ្រើសរើស ឬបញ្ចូលចំណងជើងសៀវភៅត្រូវសងយ៉ាងតិច ១ ក្បាល។' };

  const returnDateObj = parseIsoDate_(returnDateIso);
  if (!returnDateObj) {
    return { ok: false, error: 'ទម្រង់កាលបរិច្ឆេទសងមិនត្រឹមត្រូវ។' };
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = findSheetCaseInsensitive_(ss, className);
    if (!sheet || isExcludedSheet_(sheet.getName())) {
      return { ok: false, error: 'រកមិនឃើញ Tab ថ្នាក់ "' + className + '" ទេ។' };
    }

    const actualClassName = sheet.getName();
    const studentRow = findStudentRow_(sheet, studentName);
    if (studentRow === -1) {
      return { ok: false, error: 'រកមិនឃើញឈ្មោះសិស្ស "' + studentName + '" នៅក្នុងថ្នាក់ ' + actualClassName + ' ទេ។' };
    }

    const gender = cleanText_(sheet.getRange(studentRow, 3).getValue());
    const active = getBorrowedBooks_(actualClassName, studentName);
    if (!active.ok || active.items.length === 0) {
      return { ok: false, error: 'សិស្ស "' + studentName + '" មិនមានសៀវភៅកំពុងខ្ចីទេ។' };
    }

    // ផ្គូផ្គងសៀវភៅទាំងអស់ជាមុន (ការពារសងបានតែពាក់កណ្តាល)
    const usedStartCols = {};
    const matchedItems = [];
    const missingTitles = [];

    for (let i = 0; i < rawItems.length; i++) {
      const req = rawItems[i];
      const normTitle = normalizeKhmer_(req.bookTitle);
      let match = null;

      if (req.startCol >= CONFIG.FIRST_MONTH_COL && !usedStartCols[req.startCol]) {
        match = active.items.find(function (it) {
          return it.startCol === req.startCol && normalizeKhmer_(it.bookTitle) === normTitle;
        });
      }
      if (!match) {
        match = active.items.find(function (it) {
          return !usedStartCols[it.startCol] && normalizeKhmer_(it.bookTitle) === normTitle;
        });
      }

      if (match) {
        // ផ្ទៀងផ្ទាត់កូដសៀវភៅដូច Main Books (ប្រសិនបើទិន្នន័យខ្ចីមានកូដ និងអ្នកប្រើបានវាយកូដ)
        if (match.bookCode && req.bookCode && toAsciiDigits_(req.bookCode) !== toAsciiDigits_(match.bookCode)) {
          return {
            ok: false,
            error: 'កូដសៀវភៅ "' + match.bookTitle + '" មិនត្រូវគ្នាទេ! កូដដែលបានខ្ចីគឺ "' + match.bookCode + '" ប៉ុន្តែអ្នកបានបញ្ចូល "' + req.bookCode + '"។'
          };
        }
        usedStartCols[match.startCol] = true;
        matchedItems.push(match);
      } else {
        missingTitles.push(req.bookTitle);
      }
    }

    if (missingTitles.length > 0) {
      return {
        ok: false,
        error: 'រកមិនឃើញសៀវភៅកំពុងខ្ចី៖ "' + missingTitles.join('", "') + '" សម្រាប់សិស្ស "' + studentName + '" ទេ។'
      };
    }

    const formattedReturnDate = Utilities.formatDate(returnDateObj, CONFIG.TIMEZONE, CONFIG.DATE_FORMAT);
    const records = [];

    matchedItems.forEach(function (match) {
      const targetCol = match.startCol;
      const w = match.slotWidth || CONFIG.LEGACY_SLOT_WIDTH;
      const hasCode = w >= 5;
      const borrowDateCell = sheet.getRange(studentRow, targetCol + (hasCode ? 2 : 1));
      const returnDateCell = sheet.getRange(studentRow, targetCol + (hasCode ? 3 : 2));
      const statusCell = sheet.getRange(studentRow, targetCol + (hasCode ? 4 : 3));

      borrowDateCell.setBackground(null);
      returnDateCell
        .setValue(returnDateObj)
        .setNumberFormat(CONFIG.DATE_FORMAT)
        .setHorizontalAlignment('center')
        .setVerticalAlignment('middle');
      statusCell
        .setValue(CONFIG.STATUS_RETURNED)
        .setHorizontalAlignment('center')
        .setVerticalAlignment('middle');

      records.push({
        className: actualClassName,
        studentName: studentName,
        gender: gender,
        bookTitle: match.bookTitle,
        bookCode: match.bookCode || '',
        monthName: match.monthName,
        slotNumber: match.slotIndex,
        borrowDate: match.borrowDate,
        returnDate: formattedReturnDate,
        status: CONFIG.STATUS_RETURNED
      });
    });

    updateSummaryFormulas_(sheet);
    SpreadsheetApp.flush();

    return {
      ok: true,
      mode: 'return',
      message: 'បានកត់ត្រាការសងសៀវភៅចំនួន ' + records.length + ' ក្បាលដោយជោគជ័យ!',
      count: records.length,
      summary: {
        className: actualClassName,
        studentName: studentName,
        gender: gender,
        returnDate: formattedReturnDate,
        status: CONFIG.STATUS_RETURNED
      },
      record: records[0],
      records: records
    };
  } catch (err) {
    return { ok: false, error: 'មានបញ្ហាពេលរក្សាទុក៖ ' + (err.message || String(err)) };
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

// ===================== Auto Template Builder (Matches School Image 2) =====================

function createClassSheetWithTemplate_(ss, className, monthName) {
  // បើមាន Tab ឈ្មោះ "Template" ស្រាប់ ប្រព័ន្ធចម្លងពី Template (រក្សាឡូហ្គោ & Style ដើម 100%)
  const templateSheet = ss.getSheetByName(CONFIG.TEMPLATE_SHEET_NAME);
  if (templateSheet) {
    const newSheet = templateSheet.copyTo(ss);
    newSheet.setName(className);
    ss.setActiveSheet(newSheet);
    ss.moveActiveSheet(getClassSheets_(ss).length);

    // សម្អាតទិន្នន័យសិស្សចាស់ក្នុង Template (ទុកតែ Format និង Border)
    const maxRows = Math.max(newSheet.getLastRow(), CONFIG.FIRST_STUDENT_ROW);
    const maxCols = Math.max(newSheet.getLastColumn(), CONFIG.FIRST_MONTH_COL + (CONFIG.DEFAULT_SLOTS_PER_MONTH * CONFIG.SLOT_WIDTH) - 1);
    if (maxRows >= CONFIG.FIRST_STUDENT_ROW) {
      newSheet.getRange(CONFIG.FIRST_STUDENT_ROW, 1, maxRows - CONFIG.FIRST_STUDENT_ROW + 1, maxCols)
        .clearContent()
        .setBackground(null);
    }

    // ធានាថា Template ចាស់ (4 Columns) ក៏ទទួលបានជួរ "កូដសៀវភៅ" ស្វ័យប្រវត្តិ
    ensureBookCodeColumnsInSheet_(newSheet);

    // ប្តូរឈ្មោះប្លុកខែដំបូងលើ Template (ឧ. D10:K10) ឱ្យត្រូវនឹងខែដែលសិស្សជ្រើស (មិនទុកខែចាស់ពី Template ទេ)
    const tplBlocks = getMonthBlocks_(newSheet);
    if (tplBlocks.length > 0) {
      newSheet.getRange(CONFIG.HEADER_MONTH_ROW, tplBlocks[0].startCol).setValue(monthName);
    }

    ensureClassTemplate_(newSheet, monthName, true);
    return newSheet;
  }

  // បើគ្មាន Tab Template ទេ បង្កើត Tab ថ្មីហើយសង់ទម្រង់តាមរូបភាពទី 2 ដោយស្វ័យប្រវត្តិ
  const newSheet = ss.insertSheet(className);
  applySchoolTemplateLayout_(newSheet, monthName);
  return newSheet;
}

function hasSchoolTemplate_(sheet) {
  const vals = sheet.getRange(1, 1, 11, 3).getDisplayValues();
  const checkCols = Math.max(Math.min(sheet.getMaxColumns(), CONFIG.FIRST_MONTH_COL + (CONFIG.DEFAULT_SLOTS_PER_MONTH * CONFIG.SLOT_WIDTH) - 1), 11);
  const row1HasKingdom = cleanText_(sheet.getRange(1, 1, 1, checkCols).getDisplayValues()[0].join(' ')).indexOf('ព្រះរាជាណាចក្រកម្ពុជា') !== -1;
  const row8HasTotal = normalizeKhmer_(vals[7][0]) === normalizeKhmer_('សរុប');
  const row10HasNo = normalizeKhmer_(vals[9][0]) === normalizeKhmer_('ល.រ');
  const row10HasName = normalizeKhmer_(vals[9][1]).indexOf('គោត្តនាម') !== -1;
  return row1HasKingdom && row8HasTotal && row10HasNo && row10HasName;
}

function ensureClassTemplate_(sheet, monthName, force) {
  if (!force && hasSchoolTemplate_(sheet)) {
    // ពិនិត្យថា Row 10 មានប្លុកខែយ៉ាងតិច 1 ឬអត់
    if (getMonthBlocks_(sheet).length === 0) {
      createNewMonthBlock_(sheet, monthName);
      updateSummaryFormulas_(sheet);
    }
    return;
  }
  applySchoolTemplateLayout_(sheet, monthName);
}

function applySchoolTemplateLayout_(sheet, monthName) {
  // ធានាថាប្លុកខែចាស់ៗ (4 Columns) ត្រូវបានបន្ថែមជួរ "កូដសៀវភៅ" មុនរៀបចំ Style
  ensureBookCodeColumnsInSheet_(sheet);

  const totalBaseCols = CONFIG.FIRST_MONTH_COL + (CONFIG.DEFAULT_SLOTS_PER_MONTH * CONFIG.SLOT_WIDTH) - 1; // 13 (Col M)
  const existingBlocks = getMonthBlocks_(sheet);
  const lastContentCol = Math.max(sheet.getLastColumn(), totalBaseCols);

  // ធានាថាមាន Columns គ្រប់ដល់ Col M យ៉ាងតិច
  if (sheet.getMaxColumns() < lastContentCol) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), lastContentCol - sheet.getMaxColumns());
  }

  // កំណត់ទទឹង Column ស្អាតដូចរូបភាពទី 2 (+ កូដសៀវភៅ)
  sheet.setColumnWidth(1, 46);  // Col A: ល.រ
  sheet.setColumnWidth(2, 175); // Col B: គោត្តនាម-នាម
  sheet.setColumnWidth(3, 46);  // Col C: ភេទ
  for (let c = CONFIG.FIRST_MONTH_COL; c <= Math.max(lastContentCol, totalBaseCols); c += CONFIG.SLOT_WIDTH) {
    sheet.setColumnWidth(c, 150);     // ចំណងជើងសៀវភៅ
    sheet.setColumnWidth(c + 1, 86);  // កូដសៀវភៅ
    sheet.setColumnWidth(c + 2, 95);  // កាលបរិច្ឆេទខ្ចី
    sheet.setColumnWidth(c + 3, 95);  // កាលបរិច្ឆេទសង
    sheet.setColumnWidth(c + 4, 82);  // ស្ថានភាព
  }

  // កំណត់កម្ពស់ Row 1-11 ដូចរូបភាពទី 2
  sheet.setRowHeight(1, 30);
  sheet.setRowHeight(2, 26);
  sheet.setRowHeight(3, 24);
  sheet.setRowHeight(4, 24);
  sheet.setRowHeight(5, 24);
  sheet.setRowHeight(6, 26);
  sheet.setRowHeight(7, 26);
  sheet.setRowHeight(8, 34);
  sheet.setRowHeight(9, 32);
  sheet.setRowHeight(10, 32);
  sheet.setRowHeight(11, 34);

  // លុប Merge ចាស់លើ Rows 1-9 (មិនប៉ះ Row 10-11 ប្រសិនបើមានប្លុកខែរួច)
  sheet.getRange(1, 1, 9, totalBaseCols).breakApart();

  // ---- Rows 1-2: បាវចនាជាតិ ----
  sheet.getRange(1, 1, 1, totalBaseCols).merge()
    .setValue('ព្រះរាជាណាចក្រកម្ពុជា')
    .setFontFamily('Moul')
    .setFontSize(12)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.getRange(2, 1, 1, totalBaseCols).merge()
    .setValue('ជាតិ សាសនា ព្រះមហាក្សត្រ')
    .setFontFamily('Moul')
    .setFontSize(11)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // ---- Rows 2-5: ឡូហ្គោសាលា (បើមាន SCHOOL_LOGO_URL) ----
  if (CONFIG.SCHOOL_LOGO_URL && !sheetHasOverGridImages_(sheet)) {
    try {
      const img = sheet.insertImage(CONFIG.SCHOOL_LOGO_URL, 2, 2, 22, 2);
      img.setWidth(92).setHeight(92);
    } catch (ignore) {}
  }

  // ---- Rows 6-7: ឈ្មោះសាលា ----
  sheet.getRange(6, 1, 1, 3).merge()
    .setValue(CONFIG.SCHOOL_NAME)
    .setFontFamily('Moul')
    .setFontSize(10)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.getRange(7, 1, 1, 3).merge()
    .setValue(CONFIG.PROGRAM_NAME)
    .setFontFamily('Moul')
    .setFontSize(9.5)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // ---- Rows 8-9: តារាងសង្ខេប ----
  const summaryHeaderStyle = {
    bg: CONFIG.COLORS.SUMMARY_HEADER_BG
  };

  sheet.getRange('A8').setValue('សរុប');
  sheet.getRange('B8').setValue('ស្រី');
  sheet.getRange('C8:D8').merge().setValue('សិស្សអាន');
  sheet.getRange('E8').setValue('ស្រី');
  sheet.getRange('F8').setValue('ភាគរយ');

  sheet.getRange('A8:F8')
    .setBackground(summaryHeaderStyle.bg)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(11)
    .setFontWeight('bold')
    .setFontColor('#000000')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  sheet.getRange('C9:D9').merge();
  sheet.getRange('A9:F9')
    .setBackground(CONFIG.COLORS.SUMMARY_VALUE_BG)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(13)
    .setFontWeight('bold')
    .setFontColor(CONFIG.COLORS.SUMMARY_VALUE_TEXT)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  sheet.getRange('F9').setNumberFormat('0%');

  const totalBooksEndLetter = colToLetter_(totalBaseCols);
  sheet.getRange('G8:' + totalBooksEndLetter + '8').merge()
    .setValue('ចំនួនសៀវភៅសរុប')
    .setFontFamily('Kantumruy Pro')
    .setFontSize(12)
    .setFontWeight('bold')
    .setFontColor('#000000')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.getRange('G9:' + totalBooksEndLetter + '9').merge()
    .setFontFamily('Kantumruy Pro')
    .setFontSize(13)
    .setFontWeight('bold')
    .setFontColor(CONFIG.COLORS.SUMMARY_VALUE_TEXT)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // ---- Rows 10-11: ក្បាលតារាងសិស្ស ----
  sheet.getRange('A10:A11').breakApart().merge().setValue('ល.រ');
  sheet.getRange('B10:B11').breakApart().merge().setValue('គោត្តនាម-នាម');
  sheet.getRange('C10:C11').breakApart().merge().setValue('ភេទ');

  sheet.getRange('A10:C11')
    .setBackground('#ffffff')
    .setFontFamily('Kantumruy Pro')
    .setFontSize(10.5)
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setWrap(true)
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  // ---- Rows 10-11: ប្លុកខែ ----
  if (existingBlocks.length === 0) {
    createNewMonthBlock_(sheet, monthName);
  } else {
    existingBlocks.forEach(function (block) {
      styleMonthBlockHeader_(sheet, block);
    });
  }

  // ---- Rows 12+: ធានាមាន Border ស្អាត ----
  const lastStudentRow = getLastStudentRow_(sheet);
  const bodyEndRow = Math.max(lastStudentRow, CONFIG.FIRST_STUDENT_ROW + CONFIG.MIN_DISPLAY_ROWS - 1);
  const finalBlocks = getMonthBlocks_(sheet);
  const bodyEndCol = finalBlocks.length > 0 ? finalBlocks[finalBlocks.length - 1].endCol : totalBaseCols;
  const numBodyRows = bodyEndRow - CONFIG.FIRST_STUDENT_ROW + 1;

  if (bodyEndRow > sheet.getMaxRows()) {
    sheet.insertRowsAfter(sheet.getMaxRows(), bodyEndRow - sheet.getMaxRows());
  }

  sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 1, numBodyRows, bodyEndCol)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 1, numBodyRows, 1).setHorizontalAlignment('center');
  sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 2, numBodyRows, 1).setHorizontalAlignment('left');
  sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 3, numBodyRows, 1).setHorizontalAlignment('center');

  for (let r = CONFIG.FIRST_STUDENT_ROW; r <= bodyEndRow; r++) {
    if (sheet.getRowHeight(r) < 26) sheet.setRowHeight(r, 26);
  }

  // កែទម្រង់ Column សម្រាប់ប្លុកខែដែលមានស្រាប់
  finalBlocks.forEach(function (block) {
    const slotLayout = getSlotLayoutForBlock_(sheet, block);
    for (let c = block.startCol; c + slotLayout.width - 1 <= block.endCol; c += slotLayout.width) {
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, c, numBodyRows, 1).setHorizontalAlignment('left').setWrap(true);
      if (slotLayout.codeOffset >= 0) {
        sheet.getRange(CONFIG.FIRST_STUDENT_ROW, c + slotLayout.codeOffset, numBodyRows, 1)
          .setHorizontalAlignment('center')
          .setNumberFormat('@');
      }
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, c + slotLayout.borrowDateOffset, numBodyRows, 3).setHorizontalAlignment('center');
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, c + slotLayout.borrowDateOffset, numBodyRows, 2).setNumberFormat(CONFIG.DATE_FORMAT);
    }
  });

  updateSummaryFormulas_(sheet);
}

function styleMonthBlockHeader_(sheet, block) {
  const width = block.endCol - block.startCol + 1;
  const monthRange = sheet.getRange(CONFIG.HEADER_MONTH_ROW, block.startCol, 1, width);
  monthRange.breakApart().merge()
    .setValue(block.monthName)
    .setBackground(CONFIG.COLORS.MONTH_HEADER_BG)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(12)
    .setFontWeight('bold')
    .setFontColor('#000000')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, null, null, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  for (let c = block.startCol; c + CONFIG.SLOT_WIDTH - 1 <= block.endCol; c += CONFIG.SLOT_WIDTH) {
    sheet.getRange(CONFIG.HEADER_SUB_ROW, c, 1, CONFIG.SLOT_WIDTH)
      .setValues([CONFIG.SUB_HEADERS])
      .setBackground(CONFIG.COLORS.SUB_HEADER_BG)
      .setFontFamily('Kantumruy Pro')
      .setFontSize(9.5)
      .setFontWeight('bold')
      .setFontColor('#000000')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setWrap(true)
      .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  }
}

function updateSummaryFormulas_(sheet) {
  const ss = sheet.getParent();
  getOrCreateClassDataSheet_(ss);

  const maxRow = Math.max(Math.min(sheet.getMaxRows(), 250), getLastStudentRow_(sheet), CONFIG.FIRST_STUDENT_ROW + 10);
  if (maxRow > sheet.getMaxRows()) {
    sheet.insertRowsAfter(sheet.getMaxRows(), maxRow - sheet.getMaxRows());
  }

  // សរុបសិស្ស & សិស្សស្រី — ទាញពី Tab "ClassData" (5 Columns: ថ្នាក់ | សរុប | ស្រី | សិស្សអាន | ភាគរយ (%))
  // ផ្គូផ្គងបានទាំងឈ្មោះ Tab ខ្មែរ (7ខ) និងអង់គ្លេស (7B); បើគ្មានទើបរាប់តាមជួរដេកសិស្ស
  const sheetNameRaw = sheet.getName();
  const sheetNameEsc = sheetNameRaw.replace(/"/g, '""');
  const khClassEsc = toKhmerClassName_(sheetNameRaw).replace(/"/g, '""');
  const cdName = CONFIG.CLASS_DATA_SHEET_NAME;
  const matchKh = 'MATCH("' + khClassEsc + '",' + cdName + '!$A$2:$A$100,0)';
  const matchEn = 'MATCH("' + sheetNameEsc + '",' + cdName + '!$A$2:$A$100,0)';

  sheet.getRange('A9').setFormula(
    '=IFERROR(INDEX(' + cdName + '!$B$2:$B$100,' + matchKh + '),' +
    'IFERROR(INDEX(' + cdName + '!$B$2:$B$100,' + matchEn + '),' +
    'COUNTA(B12:B' + maxRow + ')))'
  );
  sheet.getRange('B9').setFormula(
    '=IFERROR(INDEX(' + cdName + '!$C$2:$C$100,' + matchKh + '),' +
    'IFERROR(INDEX(' + cdName + '!$C$2:$C$100,' + matchEn + '),' +
    'COUNTIF(C12:C' + maxRow + ',"ស")))'
  );

  // បង្ហាញឈ្មោះខែដំបូងក្នុង C8:D8 ស្វ័យប្រវត្តិ (ឧ. សិស្សអាន(វិច្ឆិកា))
  const blocks = getMonthBlocks_(sheet);
  if (blocks.length > 0) {
    const firstMonthCellA1 = colToLetter_(blocks[0].startCol) + CONFIG.HEADER_MONTH_ROW;
    sheet.getRange('C8').setFormula('="សិស្សអាន("&SUBSTITUTE(' + firstMonthCellA1 + ',"ខែ","")&")"');
  } else {
    sheet.getRange('C8').setValue('សិស្សអាន');
  }

  // រក Column ទាំងអស់របស់ "ចំណងជើងសៀវភៅ" គ្រប់ខែ និងគ្រប់ Slot (គាំទ្រទាំង 4 និង 5 Columns)
  const titleCols = [];
  blocks.forEach(function (block) {
    const slotLayout = getSlotLayoutForBlock_(sheet, block);
    for (let c = block.startCol; c + slotLayout.width - 1 <= block.endCol; c += slotLayout.width) {
      titleCols.push(colToLetter_(c));
    }
  });

  if (titleCols.length > 0) {
    const sumExpr = titleCols.map(function (colLetter) {
      return '(LEN(TRIM(' + colLetter + '12:' + colLetter + maxRow + '))>0)';
    }).join('+');

    sheet.getRange('C9').setFormula('=SUMPRODUCT(--((' + sumExpr + ')>0))');
    sheet.getRange('E9').setFormula('=SUMPRODUCT((TRIM(C12:C' + maxRow + ')="ស")*((' + sumExpr + ')>0))');
    sheet.getRange('F9').setFormula('=IF(A9=0,0,C9/A9)').setNumberFormat('0%');
    sheet.getRange('G9').setFormula('="សរុប"&SUMPRODUCT(' + sumExpr + ')&"ក្បាល"');
  } else {
    sheet.getRange('C9').setValue(0);
    sheet.getRange('E9').setValue(0);
    sheet.getRange('F9').setFormula('=IF(A9=0,0,C9/A9)').setNumberFormat('0%');
    sheet.getRange('G9').setValue('សរុប0ក្បាល');
  }
}

function sheetHasOverGridImages_(sheet) {
  try {
    return sheet.getImages().length > 0;
  } catch (err) {
    return false;
  }
}

// ===================== Month & Slot Helpers (Supports 4-col legacy & 5-col Book Code) =====================

function getSlotLayoutForBlock_(sheet, block) {
  const width = block.endCol - block.startCol + 1;
  if (width >= 5) {
    const sub2 = normalizeKhmer_(sheet.getRange(CONFIG.HEADER_SUB_ROW, block.startCol + 1).getDisplayValue());
    if (sub2.indexOf('កូដ') !== -1 || sub2.indexOf('code') !== -1) {
      return {
        width: 5,
        codeOffset: 1,
        borrowDateOffset: 2,
        returnDateOffset: 3,
        statusOffset: 4
      };
    }
  }
  return {
    width: CONFIG.LEGACY_SLOT_WIDTH,
    codeOffset: -1,
    borrowDateOffset: 1,
    returnDateOffset: 2,
    statusOffset: 3
  };
}

function restoreSummaryHeaderBar_(sheet) {
  const totalBaseCols = CONFIG.FIRST_MONTH_COL + (CONFIG.DEFAULT_SLOTS_PER_MONTH * CONFIG.SLOT_WIDTH) - 1; // 13 (Col M)
  const lastCol = Math.max(sheet.getLastColumn(), totalBaseCols);

  // រៀបចំ Rows 8-9 ឡើងវិញក្រោយបញ្ចូលជួរ "កូដសៀវភៅ" ដើម្បីកុំឱ្យ E8/F8/G8:M8 រំកិលខុសកន្លែង
  sheet.getRange(8, 5, 2, Math.max(lastCol - 4, 1)).breakApart().clearContent().setBackground(null).setBorder(false, false, false, false, false, false);

  sheet.getRange('E8').setValue('ស្រី');
  sheet.getRange('F8').setValue('ភាគរយ');
  sheet.getRange('E8:F8')
    .setBackground(CONFIG.COLORS.SUMMARY_HEADER_BG)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(11)
    .setFontWeight('bold')
    .setFontColor('#000000')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  sheet.getRange('E9:F9')
    .setBackground(CONFIG.COLORS.SUMMARY_VALUE_BG)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(13)
    .setFontWeight('bold')
    .setFontColor(CONFIG.COLORS.SUMMARY_VALUE_TEXT)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange('F9').setNumberFormat('0%');

  const endLetter = colToLetter_(totalBaseCols);
  sheet.getRange('G8:' + endLetter + '8').merge()
    .setValue('ចំនួនសៀវភៅសរុប')
    .setFontFamily('Kantumruy Pro')
    .setFontSize(12)
    .setFontWeight('bold')
    .setFontColor('#000000')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.getRange('G9:' + endLetter + '9').merge()
    .setFontFamily('Kantumruy Pro')
    .setFontSize(13)
    .setFontWeight('bold')
    .setFontColor(CONFIG.COLORS.SUMMARY_VALUE_TEXT)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // កែ Merge Row 1-2 ឱ្យស្មើទទឹង A1:M1 / A2:M2 (ប្រសិនបើមានបាវចនាជាតិ)
  const r1Text = cleanText_(sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].join(' '));
  if (r1Text.indexOf('ព្រះរាជាណាចក្រកម្ពុជា') !== -1) {
    sheet.getRange(1, 1, 1, lastCol).breakApart();
    sheet.getRange(1, 1, 1, totalBaseCols).merge()
      .setValue('ព្រះរាជាណាចក្រកម្ពុជា')
      .setFontFamily('Moul')
      .setFontSize(12)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
    sheet.getRange(2, 1, 1, lastCol).breakApart();
    sheet.getRange(2, 1, 1, totalBaseCols).merge()
      .setValue('ជាតិ សាសនា ព្រះមហាក្សត្រ')
      .setFontFamily('Moul')
      .setFontSize(11)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
  }
}

function ensureBookCodeColumnsInSheet_(sheet) {
  const blocks = getMonthBlocks_(sheet);
  if (blocks.length === 0) return false;

  // ប្រមូលប្លុកដែលនៅតែជាទម្រង់ចាស់ (4 Columns)
  const legacyBlocks = blocks.filter(function (block) {
    return getSlotLayoutForBlock_(sheet, block).codeOffset === -1;
  });
  if (legacyBlocks.length === 0) return false;

  const maxRows = Math.max(getLastStudentRow_(sheet), CONFIG.FIRST_STUDENT_ROW + CONFIG.MIN_DISPLAY_ROWS - 1);
  const rowCount = maxRows - CONFIG.FIRST_STUDENT_ROW + 1;

  // ត្រូវបញ្ចូលពីស្តាំទៅឆ្វេង ដើម្បីកុំឱ្យរំខានលេខ Column នៃប្លុកខាងឆ្វេង!
  legacyBlocks.sort(function (a, b) { return b.startCol - a.startCol; });

  legacyBlocks.forEach(function (block) {
    const slotCols = [];
    for (let c = block.startCol; c + CONFIG.LEGACY_SLOT_WIDTH - 1 <= block.endCol; c += CONFIG.LEGACY_SLOT_WIDTH) {
      slotCols.push(c);
    }
    // បញ្ចូលជួរឈរ "កូដសៀវភៅ" ភ្លាមៗក្រោយជួរឈរ "ចំណងជើងសៀវភៅ" ពីស្តាំទៅឆ្វេង
    for (let i = slotCols.length - 1; i >= 0; i--) {
      const titleCol = slotCols[i];
      sheet.insertColumnAfter(titleCol);
      const codeCol = titleCol + 1;
      sheet.setColumnWidth(codeCol, 86);
      sheet.getRange(CONFIG.HEADER_SUB_ROW, codeCol)
        .setValue('កូដសៀវភៅ')
        .setBackground(CONFIG.COLORS.SUB_HEADER_BG)
        .setFontFamily('Kantumruy Pro')
        .setFontSize(9.5)
        .setFontWeight('bold')
        .setFontColor('#000000')
        .setHorizontalAlignment('center')
        .setVerticalAlignment('middle')
        .setWrap(true)
        .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

      if (rowCount > 0) {
        sheet.getRange(CONFIG.FIRST_STUDENT_ROW, codeCol, rowCount, 1)
          .clearContent()
          .setBackground(null)
          .setNumberFormat('@')
          .setFontFamily('Kantumruy Pro')
          .setFontSize(10)
          .setHorizontalAlignment('center')
          .setVerticalAlignment('middle')
          .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
      }
    }

    const updatedBlock = {
      monthName: block.monthName,
      normName: block.normName,
      startCol: block.startCol,
      endCol: block.endCol + slotCols.length
    };
    styleMonthBlockHeader_(sheet, updatedBlock);
  });

  restoreSummaryHeaderBar_(sheet);
  updateSummaryFormulas_(sheet);
  return true;
}

function getMonthBlocks_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), CONFIG.FIRST_MONTH_COL);
  if (lastCol < CONFIG.FIRST_MONTH_COL) return [];

  const row10Range = sheet.getRange(CONFIG.HEADER_MONTH_ROW, CONFIG.FIRST_MONTH_COL, 1, lastCol - CONFIG.FIRST_MONTH_COL + 1);
  const values = row10Range.getDisplayValues()[0];
  const mergedRanges = row10Range.getMergedRanges();

  const blockMap = {};
  const blocks = [];

  mergedRanges.forEach(function (rng) {
    const startCol = rng.getColumn();
    const endCol = rng.getLastColumn();
    if (startCol < CONFIG.FIRST_MONTH_COL) return;
    const label = cleanText_(rng.getDisplayValue());
    if (!label) return;

    const block = {
      monthName: label,
      normName: normalizeMonthName_(label),
      startCol: startCol,
      endCol: endCol
    };
    blocks.push(block);
    for (let c = startCol; c <= endCol; c++) {
      blockMap[c] = true;
    }
  });

  for (let i = 0; i < values.length; i++) {
    const col = CONFIG.FIRST_MONTH_COL + i;
    if (blockMap[col]) continue;
    const label = cleanText_(values[i]);
    if (!label) continue;

    const sub2 = col + 1 <= lastCol
      ? normalizeKhmer_(sheet.getRange(CONFIG.HEADER_SUB_ROW, col + 1).getDisplayValue())
      : '';
    const detectedWidth = (sub2.indexOf('កូដ') !== -1 || sub2.indexOf('code') !== -1)
      ? CONFIG.SLOT_WIDTH
      : CONFIG.LEGACY_SLOT_WIDTH;
    let endCol = col + detectedWidth - 1;
    while (endCol + detectedWidth <= lastCol && !blockMap[endCol + 1] && !cleanText_(values[endCol + 1 - CONFIG.FIRST_MONTH_COL])) {
      const subHeader = cleanText_(sheet.getRange(CONFIG.HEADER_SUB_ROW, endCol + 1).getDisplayValue());
      if (!subHeader) break;
      endCol += detectedWidth;
    }

    blocks.push({
      monthName: label,
      normName: normalizeMonthName_(label),
      startCol: col,
      endCol: endCol
    });
    for (let c = col; c <= endCol; c++) {
      blockMap[c] = true;
    }
  }

  blocks.sort(function (a, b) { return a.startCol - b.startCol; });
  return blocks;
}

function findMonthBlock_(sheet, monthName) {
  const targetNorm = normalizeMonthName_(monthName);
  const blocks = getMonthBlocks_(sheet);
  return blocks.find(function (b) { return b.normName === targetNorm; }) || null;
}

function isMonthBlockEmpty_(sheet, block) {
  const lastRow = sheet.getLastRow();
  if (lastRow < CONFIG.FIRST_STUDENT_ROW) return true;
  const numRows = lastRow - CONFIG.FIRST_STUDENT_ROW + 1;
  const width = block.endCol - block.startCol + 1;
  if (width <= 0) return true;

  const displays = sheet.getRange(CONFIG.FIRST_STUDENT_ROW, block.startCol, numRows, width).getDisplayValues();
  for (let r = 0; r < displays.length; r++) {
    for (let c = 0; c < displays[r].length; c++) {
      if (cleanText_(displays[r][c]) !== '') {
        return false;
      }
    }
  }
  return true;
}

function findEmptySlotCol_(sheet, studentRow, block) {
  const slotLayout = getSlotLayoutForBlock_(sheet, block);
  const width = block.endCol - block.startCol + 1;
  if (width < slotLayout.width) return -1;

  const displays = sheet.getRange(studentRow, block.startCol, 1, width).getDisplayValues()[0];
  for (let offset = 0; offset + slotLayout.width - 1 < width; offset += slotLayout.width) {
    let isEmpty = true;
    for (let k = 0; k < slotLayout.width; k++) {
      if (cleanText_(displays[offset + k]) !== '') {
        isEmpty = false;
        break;
      }
    }
    if (isEmpty) {
      return block.startCol + offset;
    }
  }
  return -1;
}

function addNewSlotToMonthBlock_(sheet, block) {
  const insertAfterCol = block.endCol;
  const newStartCol = insertAfterCol + 1;
  const templateStartCol = insertAfterCol - CONFIG.SLOT_WIDTH + 1;
  const maxRows = Math.max(getLastStudentRow_(sheet), CONFIG.FIRST_STUDENT_ROW + CONFIG.MIN_DISPLAY_ROWS - 1);

  sheet.insertColumnsAfter(insertAfterCol, CONFIG.SLOT_WIDTH);

  for (let i = 0; i < CONFIG.SLOT_WIDTH; i++) {
    sheet.setColumnWidth(newStartCol + i, sheet.getColumnWidth(templateStartCol + i));
  }

  const templateSubHeader = sheet.getRange(CONFIG.HEADER_SUB_ROW, templateStartCol, 1, CONFIG.SLOT_WIDTH);
  const newSubHeader = sheet.getRange(CONFIG.HEADER_SUB_ROW, newStartCol, 1, CONFIG.SLOT_WIDTH);
  templateSubHeader.copyTo(newSubHeader, SpreadsheetApp.CopyPasteType.PASTE_NORMAL, false);
  newSubHeader
    .setValues([CONFIG.SUB_HEADERS])
    .setBackground(CONFIG.COLORS.SUB_HEADER_BG)
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  const newEndCol = block.endCol + CONFIG.SLOT_WIDTH;
  const monthHeaderRange = sheet.getRange(CONFIG.HEADER_MONTH_ROW, block.startCol, 1, newEndCol - block.startCol + 1);
  monthHeaderRange.breakApart().merge()
    .setValue(block.monthName)
    .setBackground(CONFIG.COLORS.MONTH_HEADER_BG)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setFontWeight('bold')
    .setBorder(true, true, true, true, null, null, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  const rowCount = maxRows - CONFIG.FIRST_STUDENT_ROW + 1;
  if (rowCount > 0) {
    const newBody = sheet.getRange(CONFIG.FIRST_STUDENT_ROW, newStartCol, rowCount, CONFIG.SLOT_WIDTH);
    newBody
      .setFontFamily('Kantumruy Pro')
      .setFontSize(10)
      .setVerticalAlignment('middle')
      .setBackground(null)
      .clearContent()
      .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
    sheet.getRange(CONFIG.FIRST_STUDENT_ROW, newStartCol, rowCount, 1).setHorizontalAlignment('left').setWrap(true);
    sheet.getRange(CONFIG.FIRST_STUDENT_ROW, newStartCol + 1, rowCount, 1).setHorizontalAlignment('center').setNumberFormat('@');
    sheet.getRange(CONFIG.FIRST_STUDENT_ROW, newStartCol + 2, rowCount, 3).setHorizontalAlignment('center');
    sheet.getRange(CONFIG.FIRST_STUDENT_ROW, newStartCol + 2, rowCount, 2).setNumberFormat(CONFIG.DATE_FORMAT);
  }

  block.endCol = newEndCol;
  return newStartCol;
}

function createNewMonthBlock_(sheet, monthName) {
  const blocks = getMonthBlocks_(sheet);
  const newWidth = CONFIG.DEFAULT_SLOTS_PER_MONTH * CONFIG.SLOT_WIDTH; // 10 cols = 2 slots
  const startCol = blocks.length > 0 ? blocks[blocks.length - 1].endCol + 1 : CONFIG.FIRST_MONTH_COL;
  const endCol = startCol + newWidth - 1;

  const currentMaxCols = sheet.getMaxColumns();
  if (currentMaxCols < endCol) {
    sheet.insertColumnsAfter(currentMaxCols, endCol - currentMaxCols);
  }

  const maxRows = Math.max(getLastStudentRow_(sheet), CONFIG.FIRST_STUDENT_ROW + CONFIG.MIN_DISPLAY_ROWS - 1);
  const rowCount = maxRows - CONFIG.FIRST_STUDENT_ROW + 1;

  for (let s = 0; s < CONFIG.DEFAULT_SLOTS_PER_MONTH; s++) {
    const slotCol = startCol + s * CONFIG.SLOT_WIDTH;
    sheet.setColumnWidth(slotCol, 150);
    sheet.setColumnWidth(slotCol + 1, 86);
    sheet.setColumnWidth(slotCol + 2, 95);
    sheet.setColumnWidth(slotCol + 3, 95);
    sheet.setColumnWidth(slotCol + 4, 82);

    sheet.getRange(CONFIG.HEADER_SUB_ROW, slotCol, 1, CONFIG.SLOT_WIDTH)
      .setValues([CONFIG.SUB_HEADERS])
      .setBackground(CONFIG.COLORS.SUB_HEADER_BG)
      .setFontFamily('Kantumruy Pro')
      .setFontSize(9.5)
      .setFontWeight('bold')
      .setFontColor('#000000')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setWrap(true)
      .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

    if (rowCount > 0) {
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, slotCol, rowCount, CONFIG.SLOT_WIDTH)
        .setFontFamily('Kantumruy Pro')
        .setFontSize(10)
        .setVerticalAlignment('middle')
        .setBackground(null)
        .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, slotCol, rowCount, 1).setHorizontalAlignment('left').setWrap(true);
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, slotCol + 1, rowCount, 1).setHorizontalAlignment('center').setNumberFormat('@');
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, slotCol + 2, rowCount, 3).setHorizontalAlignment('center');
      sheet.getRange(CONFIG.FIRST_STUDENT_ROW, slotCol + 2, rowCount, 2).setNumberFormat(CONFIG.DATE_FORMAT);
    }
  }

  const monthRange = sheet.getRange(CONFIG.HEADER_MONTH_ROW, startCol, 1, newWidth);
  monthRange.breakApart().merge()
    .setValue(monthName)
    .setBackground(CONFIG.COLORS.MONTH_HEADER_BG)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(12)
    .setFontWeight('bold')
    .setFontColor('#000000')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, null, null, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  return {
    monthName: monthName,
    normName: normalizeMonthName_(monthName),
    startCol: startCol,
    endCol: endCol
  };
}

// ===================== Student & Books Helpers =====================

function getClassSheets_(ss) {
  return ss.getSheets().filter(function (sheet) {
    return !isExcludedSheet_(sheet.getName());
  });
}

function findSheetCaseInsensitive_(ss, name) {
  const exact = ss.getSheetByName(name);
  if (exact) return exact;
  const target = String(name || '').trim().toLowerCase();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().trim().toLowerCase() === target) {
      return sheets[i];
    }
  }
  return null;
}

function isExcludedSheet_(name) {
  const norm = String(name || '').trim().toLowerCase();
  return CONFIG.EXCLUDED_SHEETS.some(function (ex) {
    return ex.toLowerCase() === norm;
  });
}

function sanitizeSheetName_(val) {
  return cleanText_(val)
    .replace(/[\\\/\?\*\[\]\:]/g, '')
    .slice(0, 99)
    .trim();
}

function readStudentsFromSheet_(sheet) {
  const lastRow = getLastStudentRow_(sheet);
  if (lastRow < CONFIG.FIRST_STUDENT_ROW) return [];

  const numRows = lastRow - CONFIG.FIRST_STUDENT_ROW + 1;
  const rows = sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 1, numRows, 3).getDisplayValues();
  const students = [];

  rows.forEach(function (r, idx) {
    const name = cleanText_(r[1]);
    if (!name) return;
    students.push({
      row: CONFIG.FIRST_STUDENT_ROW + idx,
      no: cleanText_(r[0]),
      name: name,
      gender: cleanText_(r[2])
    });
  });
  return students;
}

function getLastStudentRow_(sheet) {
  const maxRow = sheet.getLastRow();
  if (maxRow < CONFIG.FIRST_STUDENT_ROW) return CONFIG.FIRST_STUDENT_ROW - 1;

  const names = sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 2, maxRow - CONFIG.FIRST_STUDENT_ROW + 1, 1).getDisplayValues();
  for (let i = names.length - 1; i >= 0; i--) {
    if (cleanText_(names[i][0]) !== '') {
      return CONFIG.FIRST_STUDENT_ROW + i;
    }
  }
  return CONFIG.FIRST_STUDENT_ROW - 1;
}

function findStudentRow_(sheet, studentName) {
  const target = normalizeKhmer_(studentName);
  const lastRow = getLastStudentRow_(sheet);
  if (lastRow < CONFIG.FIRST_STUDENT_ROW) return -1;

  const names = sheet.getRange(CONFIG.FIRST_STUDENT_ROW, 2, lastRow - CONFIG.FIRST_STUDENT_ROW + 1, 1).getDisplayValues();
  for (let i = 0; i < names.length; i++) {
    if (normalizeKhmer_(names[i][0]) === target) {
      return CONFIG.FIRST_STUDENT_ROW + i;
    }
  }
  return -1;
}

function appendNewStudent_(sheet, studentName, gender) {
  const lastStudentRow = getLastStudentRow_(sheet);
  const newRow = Math.max(lastStudentRow + 1, CONFIG.FIRST_STUDENT_ROW);
  const nextNumber = newRow - CONFIG.FIRST_STUDENT_ROW + 1;
  const blocks = getMonthBlocks_(sheet);
  const lastCol = blocks.length > 0
    ? blocks[blocks.length - 1].endCol
    : Math.max(sheet.getLastColumn(), CONFIG.FIRST_MONTH_COL + CONFIG.DEFAULT_SLOTS_PER_MONTH * CONFIG.SLOT_WIDTH - 1);

  if (newRow > sheet.getMaxRows()) {
    sheet.insertRowAfter(sheet.getMaxRows());
  }

  sheet.getRange(newRow, 1, 1, lastCol)
    .setFontFamily('Kantumruy Pro')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  if (sheet.getRowHeight(newRow) < 26) sheet.setRowHeight(newRow, 26);

  sheet.getRange(newRow, 1).setValue(toKhmerNumber_(nextNumber)).setHorizontalAlignment('center');
  sheet.getRange(newRow, 2).setValue(studentName).setHorizontalAlignment('left');
  sheet.getRange(newRow, 3).setValue(gender).setHorizontalAlignment('center');

  return newRow;
}

function getOrCreateBooksSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.BOOKS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.BOOKS_SHEET_NAME);
    sheet.getRange(1, 1, 1, 2).setValues([['ចំណងជើងសៀវភៅ', 'កាលបរិច្ឆេទបន្ថែម']]);
    sheet.getRange(1, 1, 1, 2)
      .setFontFamily('Kantumruy Pro')
      .setFontWeight('bold')
      .setBackground('#e8f0fe')
      .setHorizontalAlignment('center');
    sheet.setColumnWidth(1, 360);
    sheet.setColumnWidth(2, 160);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// ===================== ClassData Sheet (5 Columns Only: ថ្នាក់ | សរុប | ស្រី | សិស្សអាន | ភាគរយ (%)) =====================

function toKhmerClassName_(name) {
  return cleanText_(name)
    .toUpperCase()
    .replace(/A/g, 'ក')
    .replace(/B/g, 'ខ')
    .replace(/C/g, 'គ')
    .replace(/D/g, 'ឃ')
    .replace(/E/g, 'ង')
    .replace(/F/g, 'ច');
}

function getOrCreateClassDataSheet_(ss) {
  const sheetName = CONFIG.CLASS_DATA_SHEET_NAME;
  let sheet = ss.getSheetByName(sheetName);
  const stats = CONFIG.DEFAULT_CLASS_STATS || [];

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    const headers = [['ថ្នាក់', 'សរុប', 'ស្រី', 'សិស្សអាន', 'ភាគរយ (%)']];

    sheet.getRange(1, 1, 1, 5).setValues(headers)
      .setFontFamily('Kantumruy Pro')
      .setFontSize(11)
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);

    const rows = stats.map(function (st, idx) {
      const r = idx + 2;
      const enExpr = 'SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(A' + r + ',"ក","A"),"ខ","B"),"គ","C"),"ឃ","D"),"ង","E"),"ច","F")';
      return [
        st.khName,
        st.total,
        st.female,
        '=IFERROR(INDIRECT("\'"&A' + r + '&"\'!C9"),IFERROR(INDIRECT("\'"&' + enExpr + '&"\'!C9"),0))',
        '=IF(B' + r + '=0,0,D' + r + '/B' + r + ')'
      ];
    });

    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, 5).setValues(rows)
        .setFontFamily('Kantumruy Pro')
        .setFontSize(10.5)
        .setHorizontalAlignment('center')
        .setVerticalAlignment('middle')
        .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

      sheet.getRange(2, 5, rows.length, 1).setNumberFormat('0%');

      for (let i = 0; i < rows.length; i++) {
        sheet.setRowHeight(i + 2, 26);
      }
    }

    // ជួរសរុប (Row 22)
    const lastDataRow = stats.length + 1;
    const totalRow = lastDataRow + 1;
    sheet.getRange(totalRow, 1).setValue('');
    sheet.getRange(totalRow, 2).setFormula('=SUM(B2:B' + lastDataRow + ')');
    sheet.getRange(totalRow, 3).setFormula('=SUM(C2:C' + lastDataRow + ')');
    sheet.getRange(totalRow, 4).setFormula('=SUM(D2:D' + lastDataRow + ')');
    sheet.getRange(totalRow, 5).setFormula('=IF(B' + totalRow + '=0,0,D' + totalRow + '/B' + totalRow + ')').setNumberFormat('0%');

    sheet.getRange(totalRow, 1, 1, 5)
      .setFontFamily('Kantumruy Pro')
      .setFontSize(11)
      .setFontWeight('bold')
      .setBackground('#fef08a')
      .setFontColor('#000000')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
    sheet.setRowHeight(totalRow, 30);

    // ជួរបន្ថែម ១ ជួរសម្រាប់ "គ្រូ" (Row 23 — ដាច់ពីសរុបសិស្ស 705/398)
    const teacherRow = totalRow + 1;
    sheet.getRange(teacherRow, 1, 1, 5).setValues([[
      'គ្រូ',
      61,
      34,
      '=IFERROR(INDIRECT("\'គ្រូ\'!C9"),IFERROR(INDIRECT("\'Teacher\'!C9"),0))',
      '=IF(B' + teacherRow + '=0,0,D' + teacherRow + '/B' + teacherRow + ')'
    ]])
      .setFontFamily('Kantumruy Pro')
      .setFontSize(10.5)
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setBackground('#eef2ff')
      .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
    sheet.getRange(teacherRow, 5).setNumberFormat('0%');
    sheet.setRowHeight(teacherRow, 28);

    // កំណត់ទទឹង Column
    sheet.setColumnWidth(1, 95);
    sheet.setColumnWidth(2, 95);
    sheet.setColumnWidth(3, 95);
    sheet.setColumnWidth(4, 100);
    sheet.setColumnWidth(5, 110);

    return sheet;
  }

  return sheet;
}

function readBooksList_(booksSheet) {
  const lastRow = booksSheet.getLastRow();
  if (lastRow < 2) return [];

  const values = booksSheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
  const seen = {};
  const books = [];
  values.forEach(function (r) {
    const title = cleanText_(r[0]);
    if (!title) return;
    const key = normalizeKhmer_(title);
    if (seen[key]) return;
    seen[key] = true;
    books.push(title);
  });
  return books;
}

function ensureBookExists_(booksSheet, bookTitle) {
  const existing = readBooksList_(booksSheet);
  const norm = normalizeKhmer_(bookTitle);
  const exists = existing.some(function (t) { return normalizeKhmer_(t) === norm; });
  if (exists) return false;

  const newRow = Math.max(booksSheet.getLastRow() + 1, 2);
  booksSheet.getRange(newRow, 1).setValue(bookTitle);
  booksSheet.getRange(newRow, 2).setValue(new Date()).setNumberFormat(CONFIG.DATE_FORMAT);
  return true;
}

// ===================== Utility Functions =====================

function colToLetter_(col) {
  let temp;
  let letter = '';
  while (col > 0) {
    temp = (col - 1) % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    col = (col - temp - 1) / 26;
  }
  return letter;
}

function cleanText_(val) {
  return String(val == null ? '' : val)
    .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeKhmer_(val) {
  return cleanText_(val).toLowerCase();
}

function normalizeMonthName_(val) {
  return normalizeKhmer_(val).replace(/^ខែ\s*/, '');
}

function normalizeGender_(val) {
  const g = cleanText_(val).toLowerCase();
  if (g === 'ប' || g === 'ប្រុស' || g === 'm' || g === 'male') return 'ប';
  if (g === 'ស' || g === 'ស្រី' || g === 'f' || g === 'female') return 'ស';
  return '';
}

function toKhmerNumber_(num) {
  return String(num).split('').map(function (ch) {
    const d = Number(ch);
    return isNaN(d) ? ch : CONFIG.KHMER_DIGITS[d];
  }).join('');
}

function toAsciiDigits_(str) {
  let out = String(str == null ? '' : str);
  for (let i = 0; i < 10; i++) {
    out = out.split(CONFIG.KHMER_DIGITS[i]).join(String(i));
  }
  return cleanText_(out);
}

function parseIsoDate_(isoStr) {
  const s = cleanText_(isoStr);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(year, month - 1, day, 12, 0, 0);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return d;
}

function getKhmerMonthFromDate_(dateObj) {
  const monthNum = Number(Utilities.formatDate(dateObj, CONFIG.TIMEZONE, 'M'));
  return CONFIG.KHMER_MONTHS[monthNum - 1] || '';
}

function formatCellDate_(val) {
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, CONFIG.TIMEZONE, CONFIG.DATE_FORMAT);
  }
  return cleanText_(val);
}

function formatDateTimeNow_() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'dd/MM/yyyy HH:mm:ss');
}
