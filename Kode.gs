/**
 * E-Persuratan Sekolah — SMK Assalaam Bandung
 * Google Apps Script Backend (Kode.gs)
 *
 * Cara Deploy:
 * 1. Buka Google Sheet -> Extensions -> Apps Script.
 * 2. Tempel kode ini ke file Kode.gs.
 * 3. Buat file HTML bernama "Index" (atau "e_persuratan_smk_assalaam_bandung")
 *    dan salin isi file e_persuratan_smk_assalaam_bandung.html ke dalamnya.
 * 4. Jalankan fungsi setupSheets() sekali untuk membuat tab Sheet otomatis.
 * 5. Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone / Anyone within domain).
 */

const SHEET_NAMES = {
  SETTINGS: 'Settings',
  TEMPLATES: 'Templates',
  STUDENTS: 'Siswa',
  GUKAR: 'Gukar',
  ARCHIVE: 'Arsip',
  USERS: 'Users'
};

/**
 * Entrypoint GET: JSON API (?action=getAllData) atau Web App HTML
 */
function doGet(e) {
  const action = e && e.parameter ? e.parameter.action : '';
  if (action === 'getAllData') {
    return jsonOutput_(getAllData());
  }

  const htmlFileName = 'e_persuratan_smk_assalaam_bandung';
  let output;
  try {
    output = HtmlService.createHtmlOutputFromFile(htmlFileName);
  } catch (err) {
    output = HtmlService.createHtmlOutputFromFile('Index');
  }

  return output
    .setTitle('E-Persuratan Sekolah — SMK Assalaam Bandung')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Entrypoint POST: Menerima JSON (text/plain) dari aplikasi web (Vercel / lokal)
 */
function doPost(e) {
  try {
    const raw = e && e.postData ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const action = body.action || 'saveAllData';

    if (action === 'saveAllData') {
      return jsonOutput_(saveAllData(body.payload || body));
    }
    if (action === 'appendArchiveAndUpdateSeq') {
      return jsonOutput_(appendArchiveAndUpdateSeq(body.archiveEntry, body.nextSeq));
    }
    if (action === 'getAllData') {
      return jsonOutput_(getAllData());
    }

    return jsonOutput_({ ok: false, error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return jsonOutput_({ ok: false, error: String(err) });
  }
}

function jsonOutput_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

const SHEET_HEADERS = {
  SETTINGS: ['key', 'value'],
  TEMPLATES: ['id', 'nama', 'nomorFormat', 'perihal', 'modeSiswa', 'lampiranJudul', 'body'],
  STUDENTS: ['id', 'nipd', 'nisn', 'nama', 'jk', 'kelas', 'tempatLahir', 'tglLahir', 'ortu', 'alamat'],
  GUKAR: [
    'id', 'nama', 'nuptk', 'jk', 'tempatLahir', 'tglLahir', 'status',
    'jenisPtk', 'agama', 'alamatJalan', 'rt', 'rw', 'desa', 'kecamatan', 'kodePos'
  ],
  ARCHIVE: [
    'id', 'nomorSurat', 'tanggalSurat', 'templateId', 'jenisSurat', 'perihal',
    'lampiranHeader', 'modeSiswa', 'selectedSingleStudentId', 'selectedMultiStudentIds',
    'multiStudentNotes', 'selectedSingleGukarId', 'selectedMultiGukarIds',
    'multiGukarNotes', 'fieldValues', 'createdAt'
  ],
  USERS: ['id', 'username', 'password', 'nama', 'role']
};

/**
 * Inisialisasi semua sheet & header kolom jika belum ada
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheetWithHeaders_(ss, SHEET_NAMES.SETTINGS, SHEET_HEADERS.SETTINGS);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.TEMPLATES, SHEET_HEADERS.TEMPLATES);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.STUDENTS, SHEET_HEADERS.STUDENTS);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.GUKAR, SHEET_HEADERS.GUKAR);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.ARCHIVE, SHEET_HEADERS.ARCHIVE);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, SHEET_HEADERS.USERS);

  return { ok: true, message: 'Semua sheet berhasil diinisialisasi.' };
}

/**
 * Mengambil seluruh data dari Google Sheets ke aplikasi frontend
 */
function getAllData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  setupSheets();

  return {
    settings: readSettingsObject_(ss.getSheetByName(SHEET_NAMES.SETTINGS)),
    templates: readSheetObjects_(ss.getSheetByName(SHEET_NAMES.TEMPLATES)),
    students: readSheetObjects_(ss.getSheetByName(SHEET_NAMES.STUDENTS)),
    gukar: readSheetObjects_(ss.getSheetByName(SHEET_NAMES.GUKAR)),
    archive: readSheetObjects_(ss.getSheetByName(SHEET_NAMES.ARCHIVE), [
      'selectedMultiStudentIds', 'multiStudentNotes',
      'selectedMultiGukarIds', 'multiGukarNotes', 'fieldValues'
    ]),
    users: readSheetObjects_(ss.getSheetByName(SHEET_NAMES.USERS))
  };
}

/**
 * Menyimpan seluruh state aplikasi ke Google Sheets sekaligus
 */
function saveAllData(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    setupSheets();

    if (payload.settings) {
      saveSettingsObject_(ss.getSheetByName(SHEET_NAMES.SETTINGS), payload.settings);
    }
    if (Array.isArray(payload.templates)) {
      writeSheetObjects_(ss.getSheetByName(SHEET_NAMES.TEMPLATES), payload.templates, SHEET_HEADERS.TEMPLATES);
    }
    if (Array.isArray(payload.students)) {
      writeSheetObjects_(ss.getSheetByName(SHEET_NAMES.STUDENTS), payload.students, SHEET_HEADERS.STUDENTS);
    }
    if (Array.isArray(payload.gukar)) {
      writeSheetObjects_(ss.getSheetByName(SHEET_NAMES.GUKAR), payload.gukar, SHEET_HEADERS.GUKAR);
    }
    if (Array.isArray(payload.archive)) {
      writeSheetObjects_(ss.getSheetByName(SHEET_NAMES.ARCHIVE), payload.archive, SHEET_HEADERS.ARCHIVE);
    }
    if (Array.isArray(payload.users)) {
      writeSheetObjects_(ss.getSheetByName(SHEET_NAMES.USERS), payload.users, SHEET_HEADERS.USERS);
    }

    return { ok: true, savedAt: new Date().toISOString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menambahkan 1 arsip surat keluar & memperbarui nomor urut berikutnya
 */
function appendArchiveAndUpdateSeq(archiveEntry, nextSeq) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    setupSheets();

    const archiveSheet = ss.getSheetByName(SHEET_NAMES.ARCHIVE);
    const headers = archiveSheet.getRange(1, 1, 1, archiveSheet.getLastColumn()).getValues()[0];
    const row = headers.map(h => serializeCell_(archiveEntry[h], h));
    archiveSheet.insertRowAfter(1);
    const newRowRange = archiveSheet.getRange(2, 1, 1, headers.length);
    headers.forEach((h, colIdx) => {
      if (h === 'nomorSurat' || h === 'tanggalSurat') {
        archiveSheet.getRange(2, colIdx + 1).setNumberFormat('@');
      }
    });
    newRowRange.setValues([row]);

    if (nextSeq !== undefined && nextSeq !== null) {
      const settingsSheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
      const currentSettings = readSettingsObject_(settingsSheet);
      currentSettings.nextSeq = Number(nextSeq);
      saveSettingsObject_(settingsSheet, currentSettings);
    }

    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

// ==========================================
// INTERNAL HELPERS
// ==========================================

function ensureSheetWithHeaders_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else {
    const lastCol = Math.max(sheet.getLastColumn(), 1);
    const existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h).trim());
    const missing = headers.filter(h => !existing.includes(h));
    if (missing.length > 0) {
      const startCol = existing.filter(Boolean).length + 1;
      sheet.getRange(1, startCol, 1, missing.length).setValues([missing]);
      sheet.getRange(1, startCol, 1, missing.length).setFontWeight('bold');
    }
  }
  return sheet;
}

function readSettingsObject_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return {};
  const values = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  const obj = {};
  values.forEach(([k, v]) => {
    if (!k) return;
    if (k === 'nextSeq' || k === 'logoSize' || k === 'ttdSize' || k === 'ttdOffsetY') {
      obj[k] = Number(v) || 0;
    } else if (k === 'customVariables' && typeof v === 'string') {
      try {
        obj[k] = v.trim() ? JSON.parse(v) : [];
      } catch (e) {
        obj[k] = [];
      }
    } else {
      obj[k] = v;
    }
  });
  return obj;
}

function saveSettingsObject_(sheet, settingsObj) {
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, 2).clearContent();
  }
  const rows = Object.keys(settingsObj).map(k => {
    let val = serializeCell_(settingsObj[k]);
    // Google Sheets membatasi maksimal 50.000 karakter per sel
    if (typeof val === 'string' && val.length > 49000) {
      val = '';
    }
    return [k, val];
  });
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, 2).setValues(rows);
  }
}

function readSheetObjects_(sheet, jsonFields = []) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];

  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const rows = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  const jsonSet = new Set(jsonFields);

  return rows
    .filter(r => r.some(cell => cell !== '' && cell !== null))
    .map(r => {
      const item = {};
      const tz = Session.getScriptTimeZone() || 'Asia/Jakarta';
      headers.forEach((h, i) => {
        const val = r[i];
        if (jsonSet.has(h) && typeof val === 'string' && val.trim() !== '') {
          try {
            item[h] = JSON.parse(val);
          } catch (e) {
            item[h] = val;
          }
        } else if (h === 'tanggalSurat' && (val instanceof Date || (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)))) {
          item[h] = Utilities.formatDate(val instanceof Date ? val : new Date(val), tz, 'yyyy-MM-dd');
        } else if (h === 'tglLahir') {
          item[h] = formatTanggalIndoGS_(val, tz);
        } else {
          item[h] = val;
        }
      });
      return item;
    });
}

function writeSheetObjects_(sheet, items, expectedHeaders = null) {
  let headers = Array.isArray(expectedHeaders) && expectedHeaders.length > 0
    ? expectedHeaders
    : [];

  if (headers.length === 0) {
    const lastCol = sheet.getLastColumn();
    if (lastCol < 1) return;
    headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h).trim()).filter(Boolean);
    if (headers.length === 0) return;
  }

  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  sheet.setFrozenRows(1);

  if (!items || items.length === 0) return;

  const rows = items.map(item => headers.map(h => serializeCell_(item[h], h)));
  const range = sheet.getRange(2, 1, rows.length, headers.length);
  const textHeaders = new Set(['nipd', 'nisn', 'nip', 'nuptk', 'kodePos', 'telepon', 'username', 'password', 'nomorSurat', 'tanggalSurat', 'tglLahir']);
  headers.forEach((h, colIdx) => {
    if (textHeaders.has(h)) {
      sheet.getRange(2, colIdx + 1, rows.length, 1).setNumberFormat('@');
    }
  });
  range.setValues(rows);
}

function formatTanggalIndoGS_(val, tz) {
  if (val === undefined || val === null || val === '') return '';
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const zone = tz || Session.getScriptTimeZone() || 'Asia/Jakarta';
  if (val instanceof Date) {
    const iso = Utilities.formatDate(val, zone, 'yyyy-MM-dd');
    const p = iso.split('-');
    return `${parseInt(p[2], 10)} ${months[parseInt(p[1], 10) - 1]} ${p[0]}`;
  }
  const str = String(val).trim();
  if (!str || str === '-') return str;
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const iso = Utilities.formatDate(new Date(str), zone, 'yyyy-MM-dd');
    const p = iso.split('-');
    return `${parseInt(p[2], 10)} ${months[parseInt(p[1], 10) - 1]} ${p[0]}`;
  }
  const m = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    const mo = months[parseInt(m[2], 10) - 1];
    const day = parseInt(m[3], 10);
    if (mo && day >= 1 && day <= 31) return `${day} ${mo} ${m[1]}`;
  }
  return str;
}

function serializeCell_(val, headerName = '') {
  if (val === undefined || val === null) return '';
  if (headerName === 'tanggalSurat') {
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
      const tz = Session.getScriptTimeZone() || 'Asia/Jakarta';
      return Utilities.formatDate(new Date(str), tz, 'yyyy-MM-dd');
    }
  }
  if (headerName === 'tglLahir') {
    return formatTanggalIndoGS_(val);
  }
  if (typeof val === 'object') return JSON.stringify(val);
  return val;
}

/**
 * Jalankan sekali di Apps Script untuk merapikan kolom Siswa & Gukar
 */
function repairSiswaAndGukarSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = Session.getScriptTimeZone() || 'Asia/Jakarta';

  // 1. Rapikan Siswa (tanpa kolom ttl, tglLahir format D MMMM YYYY, NISN 10 digit)
  const siswaSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  if (siswaSheet && siswaSheet.getLastRow() > 1) {
    const students = readSheetObjects_(siswaSheet).map(s => {
      const nisnRaw = String(s.nisn || '').trim();
      const nisnFixed = (/^\d+$/.test(nisnRaw) && nisnRaw.length > 0 && nisnRaw.length < 10)
        ? ('0000000000' + nisnRaw).slice(-10)
        : (nisnRaw || '-');
      return {
        ...s,
        nisn: nisnFixed,
        tglLahir: formatTanggalIndoGS_(s.tglLahir, tz) || '-'
      };
    });
    writeSheetObjects_(siswaSheet, students, SHEET_HEADERS.STUDENTS);
  }

  // 2. Rapikan Gukar (15 kolom baku sesuai Excel, tglLahir format D MMMM YYYY)
  const gukarSheet = ss.getSheetByName(SHEET_NAMES.GUKAR);
  if (gukarSheet && gukarSheet.getLastRow() > 1) {
    const gukars = readSheetObjects_(gukarSheet).map(g => {
      const ttlStr = String(g.ttl || '').trim();
      const commaIdx = ttlStr.indexOf(',');
      const ttlTempat = commaIdx !== -1 ? ttlStr.slice(0, commaIdx).trim() : ttlStr;
      const ttlTgl = commaIdx !== -1 ? ttlStr.slice(commaIdx + 1).trim() : '';

      const rawTgl = String(g.tglLahir || '').trim() || ttlTgl;
      const tglFixed = formatTanggalIndoGS_(rawTgl, tz) || '-';

      const alamatFull = String(g.alamat || '').trim();
      const alamatParts = alamatFull ? alamatFull.split(',').map(p => p.trim()).filter(Boolean) : [];
      const alamatJalan = String(g.alamatJalan || '').trim() || (alamatParts[0] || '-');
      const desa = String(g.desa || '').trim() || (alamatParts.length >= 2 ? alamatParts[alamatParts.length - 2] : '');
      const kecamatan = String(g.kecamatan || '').trim() || (alamatParts.length >= 3 ? alamatParts[alamatParts.length - 1] : '');

      return {
        ...g,
        nuptk: String(g.nuptk || '').trim() || String(g.nip || '').trim() || '-',
        tempatLahir: String(g.tempatLahir || '').trim() || ttlTempat || '-',
        tglLahir: tglFixed,
        jenisPtk: String(g.jenisPtk || '').trim() || String(g.jabatan || '').trim() || 'Guru',
        agama: String(g.agama || '').trim() || 'Islam',
        alamatJalan,
        desa,
        kecamatan
      };
    });
    writeSheetObjects_(gukarSheet, gukars, SHEET_HEADERS.GUKAR);
  }

  return { ok: true, message: 'Sheet Siswa dan Gukar berhasil dirapikan.' };
}
