    // ==========================================
    // 2. STATE MANAGEMENT
    // ==========================================
    let appState = {
      settings: {},
      templates: [],
      students: [],
      gukar: [],
      archive: [],
      users: [],
      currentUser: null,
      currentTab: 'buat-surat',
      // Editor State
      selectedTemplateId: '',
      selectedSingleStudentId: '',
      selectedMultiStudentIds: [],
      multiStudentNotes: {},
      selectedSingleGukarId: '',
      selectedMultiGukarIds: [],
      multiGukarNotes: {},
      fieldValues: {},
      previewPaper: 'F4',
      previewFont: 'times',
      previewZoomMode: '100',
      previewTitimangsaPos: 'auto',
      isPreviewEditMode: false,
      isReprintMode: false
    };

    function loadState() {
      try {
        const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        const savedTemplates = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
        const savedStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
        const savedGukar = localStorage.getItem(STORAGE_KEYS.GUKAR);
        const savedArchive = localStorage.getItem(STORAGE_KEYS.ARCHIVE);
        const savedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
        let savedAuth = localStorage.getItem(STORAGE_KEYS.AUTH) || sessionStorage.getItem(STORAGE_KEYS.AUTH);
        if (!savedAuth && typeof window.name === 'string' && window.name.startsWith('EP_AUTH:')) {
          savedAuth = window.name.slice('EP_AUTH:'.length);
        }

        const parsedSettings = savedSettings ? JSON.parse(savedSettings) : null;
        if (parsedSettings && parsedSettings.yayasan === 'YAYASAN ASSALAAM BANDUNG' && typeof parsedSettings.subkop === 'string' && parsedSettings.subkop.startsWith('BIDANG KEAHLIAN:')) {
          appState.settings = {
            ...parsedSettings,
            yayasan: DEFAULT_SETTINGS.yayasan,
            npsn: DEFAULT_SETTINGS.npsn,
            nss: DEFAULT_SETTINGS.nss,
            akreditasi: DEFAULT_SETTINGS.akreditasi,
            subkop: DEFAULT_SETTINGS.subkop,
            alamat: DEFAULT_SETTINGS.alamat,
            email: DEFAULT_SETTINGS.email,
            website: DEFAULT_SETTINGS.website,
            logoSize: DEFAULT_SETTINGS.logoSize
          };
        } else {
          appState.settings = parsedSettings ? { ...DEFAULT_SETTINGS, ...parsedSettings } : { ...DEFAULT_SETTINGS };
        }
        appState.templates = savedTemplates ? JSON.parse(savedTemplates) : JSON.parse(JSON.stringify(DEFAULT_TEMPLATES));
        appState.templates = appState.templates.map((t, idx) => ({ ...t, id: t.id || `tpl-init-${idx}-${Date.now()}` }));
        const sppdTpl = DEFAULT_TEMPLATES.find(t => t.id === 'tpl-sppd-lengkap');
        const sppdDeleted = localStorage.getItem('ep_smk_assalaam_sppd_deleted_v1') === '1';
        if (sppdTpl && !sppdDeleted) {
          const existingSppd = appState.templates.find(t => t.id === 'tpl-sppd-lengkap');
          if (!existingSppd) {
            appState.templates.push(JSON.parse(JSON.stringify(sppdTpl)));
          } else if (typeof existingSppd.body === 'string' && !existingSppd.body.includes('{{TTD_VISUAL}}')) {
            existingSppd.body = sppdTpl.body;
            localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(appState.templates));
          }
        }
        appState.students = savedStudents ? JSON.parse(savedStudents) : [];
        if (savedStudents && !localStorage.getItem(STORAGE_KEYS.DUMMY_CLEANED)) {
          const dummyIds = new Set(['sw-1', 'sw-2', 'sw-3', 'sw-4', 'sw-5', 'sw-6', 'sw-7', 'sw-8']);
          appState.students = appState.students.filter(s => !dummyIds.has(s.id));
          localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(appState.students));
          localStorage.setItem(STORAGE_KEYS.DUMMY_CLEANED, '1');
        }
        appState.gukar = savedGukar ? JSON.parse(savedGukar) : [];
        appState.archive = savedArchive
          ? JSON.parse(savedArchive).map(a => ({ ...a, tanggalSurat: normalizeToISODate(a.tanggalSurat) }))
          : [];
        reconcileNextSeqWithArchive();
        appState.users = savedUsers ? JSON.parse(savedUsers) : JSON.parse(JSON.stringify(DEFAULT_USERS));
        if (!Array.isArray(appState.users) || appState.users.length === 0) {
          appState.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
        }
        appState.currentUser = savedAuth ? JSON.parse(savedAuth) : null;
      } catch (e) {
        console.error('Gagal memuat localStorage:', e);
        appState.settings = { ...DEFAULT_SETTINGS };
        appState.templates = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES));
        appState.students = [];
        appState.gukar = [];
        appState.archive = [];
        appState.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
        appState.currentUser = null;
      }
    }

    function persistState(skipCloudSync = false) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(appState.settings));
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(appState.templates));
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(appState.students));
      localStorage.setItem(STORAGE_KEYS.GUKAR, JSON.stringify(appState.gukar));
      localStorage.setItem(STORAGE_KEYS.ARCHIVE, JSON.stringify(appState.archive));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(appState.users));
      updateSidebarBadges();
      if (!skipCloudSync) {
        scheduleCloudSync();
      }
    }

    let cloudSyncTimer = null;

    function setSyncStatus(state, label) {
      const dot = document.getElementById('sync-status-dot');
      const text = document.getElementById('sync-status-text');
      if (!dot || !text) return;
      dot.className = 'w-2 h-2 rounded-full ' + (
        state === 'ok' ? 'bg-emerald-400' :
        state === 'busy' ? 'bg-amber-400 animate-pulse' :
        'bg-rose-400'
      );
      text.textContent = label;
    }

    function scheduleCloudSync() {
      if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
      setSyncStatus('busy', 'Menyimpan...');
      cloudSyncTimer = setTimeout(() => {
        syncToGoogleSheets();
      }, 600);
    }

    async function syncToGoogleSheets() {
      const payload = {
        settings: appState.settings,
        templates: appState.templates,
        students: appState.students,
        gukar: appState.gukar,
        archive: appState.archive,
        users: appState.users
      };
      try {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          await new Promise((resolve, reject) => {
            google.script.run
              .withSuccessHandler(resolve)
              .withFailureHandler(reject)
              .saveAllData(payload);
          });
        } else {
          const res = await fetch(GAS_WEBAPP_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'saveAllData', payload })
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const json = await res.json();
          if (json && json.ok === false) throw new Error(json.error || 'Gagal menyimpan');
        }
        setSyncStatus('ok', 'Tersinkron');
      } catch (err) {
        console.warn('Sinkronisasi ke Google Sheets gagal:', err);
        setSyncStatus('error', 'Mode Lokal');
      }
    }

    async function syncFromGoogleSheets(showNotif = false) {
      setSyncStatus('busy', 'Memuat...');
      try {
        let remoteData = null;
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          remoteData = await new Promise((resolve, reject) => {
            google.script.run
              .withSuccessHandler(resolve)
              .withFailureHandler(reject)
              .getAllData();
          });
        } else {
          const res = await fetch(`${GAS_WEBAPP_URL}?action=getAllData`);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          remoteData = await res.json();
        }

        if (!remoteData || typeof remoteData !== 'object' || remoteData.error) {
          throw new Error(remoteData?.error || 'Data kosong');
        }

        const hasRemoteTemplates = Array.isArray(remoteData.templates) && remoteData.templates.length > 0;
        const hasRemoteSettings = remoteData.settings && Object.keys(remoteData.settings).length > 0;

        const localLogo = appState.settings.logoDataUrl || '';
        const localTtd = appState.settings.ttdDataUrl || '';
        if (hasRemoteSettings) {
          appState.settings = { ...DEFAULT_SETTINGS, ...remoteData.settings };
          if (!appState.settings.logoDataUrl && localLogo) appState.settings.logoDataUrl = localLogo;
          if (!appState.settings.ttdDataUrl && localTtd) appState.settings.ttdDataUrl = localTtd;
        }
        let needCloudPush = false;
        if (hasRemoteTemplates) {
          appState.templates = remoteData.templates.map((t, idx) => ({ ...t, id: t.id || `tpl-gs-${idx}-${Date.now()}` }));
          const sppdTpl = DEFAULT_TEMPLATES.find(t => t.id === 'tpl-sppd-lengkap');
          const sppdDeleted = localStorage.getItem('ep_smk_assalaam_sppd_deleted_v1') === '1';
          if (sppdTpl && !sppdDeleted) {
            const existingSppd = appState.templates.find(t => t.id === 'tpl-sppd-lengkap');
            if (!existingSppd) {
              appState.templates.push(JSON.parse(JSON.stringify(sppdTpl)));
              needCloudPush = true;
            } else if (typeof existingSppd.body === 'string' && !existingSppd.body.includes('{{TTD_VISUAL}}')) {
              existingSppd.body = sppdTpl.body;
              needCloudPush = true;
            }
          }
        }
        if (Array.isArray(remoteData.students) && (remoteData.students.length > 0 || hasRemoteTemplates)) {
          appState.students = remoteData.students.map(s => {
            const fixedNisn = formatNISN(s.nisn);
            const fixedTgl = /^\d{4}-\d{2}-\d{2}T/.test(String(s.tglLahir || ''))
              ? normalizeToISODate(s.tglLahir)
              : String(s.tglLahir || '');
            if (fixedNisn !== s.nisn || fixedTgl !== String(s.tglLahir || '')) needCloudPush = true;
            return { ...s, nisn: fixedNisn, tglLahir: fixedTgl };
          });
        }
        if (Array.isArray(remoteData.gukar) && (remoteData.gukar.length > 0 || hasRemoteTemplates)) {
          appState.gukar = remoteData.gukar.map(g => {
            const ttlStr = String(g.ttl || '').trim();
            const commaIdx = ttlStr.indexOf(',');
            const ttlTempat = commaIdx !== -1 ? ttlStr.slice(0, commaIdx).trim() : ttlStr;
            const ttlTgl = commaIdx !== -1 ? ttlStr.slice(commaIdx + 1).trim() : '';
            const fixedTgl = /^\d{4}-\d{2}-\d{2}T/.test(String(g.tglLahir || ''))
              ? normalizeToISODate(g.tglLahir)
              : (String(g.tglLahir || '').trim() || ttlTgl);
            const nuptk = String(g.nuptk || '').trim() || String(g.nip || '').trim() || '-';
            const tempatLahir = String(g.tempatLahir || '').trim() || ttlTempat || '-';
            const jenisPtk = String(g.jenisPtk || '').trim() || String(g.jabatan || '').trim() || 'Guru';
            const agama = String(g.agama || '').trim() || 'Islam';
            const alamatParts = String(g.alamat || '').split(',').map(p => p.trim()).filter(Boolean);
            const alamatJalan = String(g.alamatJalan || '').trim() || alamatParts[0] || '-';
            const desa = String(g.desa || '').trim() || (alamatParts.length >= 2 ? alamatParts[alamatParts.length - 2] : '');
            const kecamatan = String(g.kecamatan || '').trim() || (alamatParts.length >= 3 ? alamatParts[alamatParts.length - 1] : '');

            if (!g.tempatLahir || !g.tglLahir || !g.jenisPtk || !g.alamatJalan || /^\d{4}-\d{2}-\d{2}T/.test(String(g.tglLahir || ''))) {
              needCloudPush = true;
            }
            return {
              ...g,
              nuptk,
              nip: String(g.nip || '').trim() || nuptk,
              tempatLahir,
              tglLahir: fixedTgl || '-',
              jenisPtk,
              jabatan: String(g.jabatan || '').trim() || jenisPtk,
              agama,
              alamatJalan,
              desa,
              kecamatan
            };
          });
        }
        if (Array.isArray(remoteData.archive) && (remoteData.archive.length > 0 || hasRemoteTemplates)) {
          appState.archive = remoteData.archive.map(a => {
            const fixedDate = normalizeToISODate(a.tanggalSurat);
            if (fixedDate !== a.tanggalSurat) needCloudPush = true;
            return { ...a, tanggalSurat: fixedDate };
          });
        }
        if (Array.isArray(remoteData.users) && remoteData.users.length > 0) {
          appState.users = remoteData.users;
        }

        if (!hasRemoteTemplates && !hasRemoteSettings) {
          await syncToGoogleSheets();
        } else {
          if (reconcileNextSeqWithArchive()) {
            needCloudPush = true;
          }
          persistState(true);
          if (needCloudPush) {
            await syncToGoogleSheets();
          }
          updateSidebarBadges();
          initBuatSurat();
          if (appState.currentTab === 'template-surat') renderTemplateList();
          if (appState.currentTab === 'master-siswa') renderMasterSiswaTable();
          if (appState.currentTab === 'master-gukar') renderMasterGukarTable();
          if (appState.currentTab === 'arsip-surat') renderArsipTable();
          if (appState.currentTab === 'pengaturan') populateSettingsForm();
          if (appState.currentTab === 'setting-app') renderSettingApp();
          setSyncStatus('ok', 'Tersinkron');
        }

        if (showNotif) showToast('Data berhasil disinkronkan dengan Google Sheets!');
      } catch (err) {
        console.warn('Gagal memuat dari Google Sheets:', err);
        setSyncStatus('error', 'Mode Lokal');
        if (showNotif) showToast('Tidak dapat terhubung ke Google Sheets. Pastikan Kode.gs terbaru sudah di-deploy.', 'warning');
      }
    }

    // ==========================================
    // 3. HELPER FUNCTIONS (ROMAN, DATE, FORMAT)
    // ==========================================
    function toRomanMonth(monthIndex1Based) {
      const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      return romans[monthIndex1Based - 1] || 'I';
    }

    function padSequence(num) {
      return String(num).padStart(3, '0');
    }

    function getTodayLocalISO() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function normalizeToISODate(val) {
      const todayISO = getTodayLocalISO();
      if (!val) return todayISO;
      const str = String(val).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
      if (/^\d{4}-\d{2}-\d{2}[T\s]/.test(str)) {
        const d = new Date(str);
        if (!isNaN(d.getTime())) {
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          return `${y}-${m}-${day}`;
        }
        return str.slice(0, 10);
      }
      return todayISO;
    }

    function formatIndonesianDate(isoDateStr) {
      if (!isoDateStr) return '';
      const raw = String(isoDateStr).trim();
      const cleanDate = /^\d{4}-\d{2}-\d{2}[T\s]/.test(raw)
        ? normalizeToISODate(raw)
        : raw.split(/[T\s]/)[0];
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const parts = cleanDate.split('-');
      if (parts.length !== 3) return isoDateStr;
      const year = parts[0];
      const month = months[parseInt(parts[1], 10) - 1] || '';
      const day = parseInt(parts[2], 10);
      if (!month || isNaN(day)) return isoDateStr;
      return `${day} ${month} ${year}`;
    }

    function formatIndonesianDateWithDay(isoDateStr) {
      if (!isoDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoDateStr)) return isoDateStr;
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const [y, m, d] = isoDateStr.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const dayName = days[dateObj.getDay()] || '';
      return `${dayName}, ${formatIndonesianDate(isoDateStr)}`;
    }

    function isDatePlaceholder(key) {
      if (/TEMPAT|TTL/.test(key)) return false;
      return /(^|_)(TANGGAL|TGL)(_|$)/.test(key);
    }

    function formatNISN(val) {
      const s = String(val ?? '').trim();
      if (!s || s === '-') return '-';
      if (/^\d+$/.test(s) && s.length > 0 && s.length < 10) {
        return s.padStart(10, '0');
      }
      return s;
    }

    function formatNoHP(val) {
      const s = String(val ?? '').trim();
      if (!s || s === '-') return '-';
      if (/^8\d{7,13}$/.test(s)) {
        return '0' + s;
      }
      return s;
    }

    function formatEYD(str, isKelas = false) {
      const text = String(str || '').trim();
      if (!text || text === '-') return text || '-';
      const upperTokens = new Set([
        'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
        'RT', 'RW', 'SMK', 'SMA', 'SMP', 'SD', 'RPL', 'TKR', 'TKRO', 'TSM', 'TBSM',
        'TKJ', 'DKV', 'MP', 'AKL', 'GTY', 'GTT', 'PTY', 'PTT', 'TU', 'OSIS', 'LKS', 'WIB'
      ]);
      const lowerWords = new Set(['di', 'ke', 'dari', 'dan', 'yang', 'atau', 'pada', 'untuk', 'dengan', 'bin', 'binti']);

      return text
        .split(/\s+/)
        .map((word, idx) => {
          const cleanAlpha = word.replace(/[.,/()-]/g, '').toUpperCase();
          if (upperTokens.has(cleanAlpha)) {
            return word.toUpperCase();
          }
          if (isKelas && /^[0-9]+[A-Z]*$/i.test(cleanAlpha)) {
            return word.toUpperCase();
          }
          const lower = word.toLowerCase();
          if (idx > 0 && lowerWords.has(lower)) {
            return lower;
          }
          return lower.replace(/(^|[-(/])([a-z])/g, (_, p1, p2) => p1 + p2.toUpperCase());
        })
        .join(' ');
    }

    function formatNamaDanGelarEYD(rawName) {
      const text = String(rawName || '').trim();
      if (!text || text === '-') return text || '-';

      const gelarMap = {
        'prof': 'Prof.', 'dr': 'Dr.', 'drs': 'Drs.', 'dra': 'Dra.', 'ir': 'Ir.',
        'h': 'H.', 'hj': 'Hj.', 'kh': 'K.H.', 'ust': 'Ust.',
        'spd': 'S.Pd.', 'spdi': 'S.Pd.I.', 'skom': 'S.Kom.', 'st': 'S.T.', 'se': 'S.E.',
        'sag': 'S.Ag.', 'ssi': 'S.Si.', 'ssos': 'S.Sos.', 'spsi': 'S.Psi.', 'sh': 'S.H.',
        'ssn': 'S.Sn.', 'sikom': 'S.I.Kom.', 'strt': 'S.Tr.T.', 'strkom': 'S.Tr.Kom.',
        'sp': 'S.P.', 'spt': 'S.Pt.', 'skel': 'S.Kel.', 'skep': 'S.Kep.', 'sfarm': 'S.Farm.',
        'sgz': 'S.Gz.', 'sor': 'S.Or.', 'smat': 'S.Mat.', 'sstat': 'S.Stat.', 'ss': 'S.S.',
        'mpd': 'M.Pd.', 'mpdi': 'M.Pd.I.', 'mt': 'M.T.', 'mkom': 'M.Kom.', 'mm': 'M.M.',
        'msi': 'M.Si.', 'mh': 'M.H.', 'mag': 'M.Ag.', 'msc': 'M.Sc.', 'mba': 'M.B.A.',
        'meng': 'M.Eng.', 'msn': 'M.Sn.', 'msos': 'M.Sos.', 'mpsi': 'M.Psi.',
        'gr': 'Gr.', 'amd': 'A.Md.', 'amdkom': 'A.Md.Kom.', 'amdt': 'A.Md.T.',
        'ama': 'A.Ma.', 'bsc': 'B.Sc.', 'ba': 'B.A.', 'phd': 'Ph.D.'
      };

      const normalized = text
        .replace(/\s*,\s*/g, ', ')
        .replace(/\s+/g, ' ');

      const formatToken = (token) => {
        const trailingComma = token.endsWith(',') ? ',' : '';
        const core = trailingComma ? token.slice(0, -1) : token;
        const compact = core.replace(/\./g, '').toLowerCase();

        if (gelarMap[compact] && (core.includes('.') || trailingComma || /^(prof|dr|drs|dra|ir|gr|spd|mpd|skom|mkom|st|mt|se|mm|ssi|msi|sag|sh|mh)$/i.test(compact))) {
          return gelarMap[compact] + trailingComma;
        }

        if (core.includes('.')) {
          const formattedDotted = core
            .split('.')
            .map(part => {
              if (!part) return '';
              return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
            })
            .join('.');
          return formattedDotted + trailingComma;
        }

        const lower = core.toLowerCase();
        if (lower === 'bin' || lower === 'binti') return lower + trailingComma;
        return lower.replace(/(^|[-'])([a-z])/g, (_, p1, p2) => p1 + p2.toUpperCase()) + trailingComma;
      };

      return normalized.split(' ').map(formatToken).join(' ');
    }

    function formatTanggalLahirEYD(raw) {
      const text = String(raw || '').trim();
      if (!text || text === '-') return '-';

      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const monthMap = {
        jan: 1, januari: 1, january: 1,
        feb: 2, februari: 2, february: 2, peb: 2, pebruari: 2,
        mar: 3, maret: 3, march: 3,
        apr: 4, april: 4,
        mei: 5, may: 5,
        jun: 6, juni: 6, june: 6,
        jul: 7, juli: 7, july: 7,
        agu: 8, agus: 8, agustus: 8, aug: 8, august: 8,
        sep: 9, sept: 9, september: 9,
        okt: 10, oktober: 10, oct: 10, october: 10,
        nov: 11, november: 11, nop: 11, nopember: 11,
        des: 12, desember: 12, dec: 12, december: 12
      };

      let m = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s].*)?$/i);
      if (m) {
        const y = m[1];
        const mo = months[parseInt(m[2], 10) - 1];
        const d = parseInt(m[3], 10);
        if (mo && d >= 1 && d <= 31) return `${d} ${mo} ${y}`;
      }

      m = text.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
      if (m) {
        let p1 = parseInt(m[1], 10);
        let p2 = parseInt(m[2], 10);
        let y = m[3].length === 2 ? (parseInt(m[3], 10) > 40 ? `19${m[3]}` : `20${m[3]}`) : m[3];
        let day = p1;
        let monthIdx = p2;
        if (p2 > 12 && p1 <= 12) {
          day = p2;
          monthIdx = p1;
        }
        const mo = months[monthIdx - 1];
        if (mo && day >= 1 && day <= 31) return `${day} ${mo} ${y}`;
      }

      m = text.match(/^(\d{1,2})[\s-]+([A-Za-z]+)[\s-]+(\d{2,4})$/);
      if (m) {
        const day = parseInt(m[1], 10);
        const monthIdx = monthMap[m[2].toLowerCase()];
        const y = m[3].length === 2 ? (parseInt(m[3], 10) > 40 ? `19${m[3]}` : `20${m[3]}`) : m[3];
        if (monthIdx && day >= 1 && day <= 31) return `${day} ${months[monthIdx - 1]} ${y}`;
      }

      return formatEYD(text);
    }

    function generateNomorSurat(formatStr, seqNum, isoDateStr) {
      const dateObj = isoDateStr ? new Date(isoDateStr) : new Date();
      const month = dateObj.getMonth() + 1;
      const year = dateObj.getFullYear();
      return formatStr
        .replace(/\{NO\}/g, padSequence(seqNum))
        .replace(/\{BLN_ROMAWI\}/g, toRomanMonth(month))
        .replace(/\{TAHUN\}/g, String(year));
    }

    function extractSeqFromNomorSurat(nomorSurat, formatStr = '') {
      if (!nomorSurat) return null;
      if (formatStr && formatStr.includes('{NO}')) {
        const escaped = formatStr
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replace('\\{NO\\}', '(\\d+)')
          .replace('\\{BLN_ROMAWI\\}', '[IVX]+')
          .replace('\\{TAHUN\\}', '\\d{4}');
        const m = String(nomorSurat).match(new RegExp(`^${escaped}$`, 'i'));
        if (m && m[1]) return parseInt(m[1], 10);
      }
      const fallback = String(nomorSurat).match(/\/(\d{1,5})\//) || String(nomorSurat).match(/\b(\d{1,5})\b/);
      return fallback ? parseInt(fallback[1], 10) : null;
    }

    function getArchiveSeqSet(archiveList) {
      const used = new Set();
      if (!Array.isArray(archiveList)) return used;
      archiveList.forEach(item => {
        const tpl = appState.templates.find(t => t.id === item.templateId);
        const seq = extractSeqFromNomorSurat(item.nomorSurat, tpl ? tpl.nomorFormat : '');
        if (seq !== null && seq > 0) used.add(seq);
      });
      return used;
    }

    function getHighestArchiveSeq(archiveList) {
      const used = getArchiveSeqSet(archiveList);
      return used.size > 0 ? Math.max(...used) : 0;
    }

    function getNextAvailableSeqFromArchive(startFrom = 1) {
      const used = getArchiveSeqSet(appState.archive);
      let candidate = Math.max(1, parseInt(startFrom, 10) || 1);
      while (used.has(candidate)) {
        candidate++;
      }
      return candidate;
    }

    function reconcileNextSeqWithArchive() {
      const manualFlag = localStorage.getItem('ep_smk_assalaam_seq_manual_v1') === '1';
      if (manualFlag) return false;
      const used = getArchiveSeqSet(appState.archive);
      const maxArc = used.size > 0 ? Math.max(...used) : 0;
      const curSeq = Math.max(1, Number(appState.settings.nextSeq) || 1);
      let nextSeq = curSeq;

      if (maxArc === 0) {
        nextSeq = 1;
      } else if (used.has(curSeq)) {
        nextSeq = getNextAvailableSeqFromArchive(curSeq + 1);
      } else if (curSeq > maxArc + 1) {
        nextSeq = maxArc + 1;
      } else if (curSeq < maxArc && !used.has(curSeq)) {
        nextSeq = curSeq;
      }

      if (nextSeq !== curSeq) {
        appState.settings.nextSeq = nextSeq;
        return true;
      }
      return false;
    }

    function extractPlaceholders(templateBody) {
      const regex = /\{\{([A-Z0-9_]+)\}\}/g;
      const found = new Set();
      let match;
      while ((match = regex.exec(templateBody)) !== null) {
        found.add(match[1]);
      }
      return Array.from(found);
    }

    function humanizePlaceholder(key) {
      const map = {
        TAHUN_AJARAN: 'Tahun Pelajaran',
        KEPERLUAN: 'Keperluan Surat',
        NAMA_KEGIATAN: 'Nama Kegiatan / Lomba',
        PENYELENGGARA: 'Instansi Penyelenggara',
        HARI_TANGGAL: 'Hari / Tanggal Pelaksanaan',
        WAKTU: 'Waktu / Pukul',
        TEMPAT: 'Tempat Pelaksanaan',
        TUJUAN_SURAT: 'Kepada / Tujuan Surat',
        AGENDA_UTAMA: 'Dalam Rangka / Agenda Utama',
        RINCIAN_ACARA: 'Rincian Susunan Acara'
      };
      if (map[key]) return map[key];
      return key
        .split('_')
        .map(w => w.charAt(0) + w.slice(1).toLowerCase())
        .join(' ');
    }

    function getDefaultSampleValue(key) {
      const customList = Array.isArray(appState.settings.customVariables) ? appState.settings.customVariables : [];
      const customFound = customList.find(v => v.key === key);
      if (customFound && customFound.defaultValue) return customFound.defaultValue;

      const defaults = {
        TAHUN_AJARAN: '2026/2027',
        KEPERLUAN: 'Persyaratan Pendaftaran Beasiswa Pendidikan / Administrasi',
        NAMA_KEGIATAN: 'Lomba Kompetensi Siswa (LKS) Tingkat Kabupaten Bandung Tahun 2026',
        PENYELENGGARA: 'Musyawarah Kerja Kepala Sekolah (MKKS) SMK Kabupaten Bandung',
        HARI_TANGGAL: 'Kamis s.d. Jumat, 17 - 18 Desember 2026',
        WAKTU: '07.30 WIB s.d. Selesai',
        TEMPAT: 'SMK Negeri 1 Katapang, Kab. Bandung',
        TUJUAN_SURAT: 'Bapak/Ibu Orang Tua / Wali Peserta Didik Kelas XII',
        AGENDA_UTAMA: 'Sosialisasi Uji Kompetensi Keahlian (UKK) dan Persiapan Kelulusan Tahun Pelajaran 2026/2027',
        RINCIAN_ACARA: '1. Pembukaan\n2. Sambutan Kepala Sekolah\n3. Pemaparan Jadwal UKK & PSAJ\n4. Tanya Jawab & Penutup',
        ALAT_ANGKUT: 'Kendaraan Roda Empat',
        LAMA_PERJALANAN: '1 Hari',
        KETERANGAN_LAIN: '-'
      };
      return defaults[key] || '';
    }

    const STUDENT_AUTO_KEYS = [
      'NAMA_SISWA', 'NAMA_LENGKAP', 'NIPD', 'NIS', 'NISN', 'KELAS',
      'KOMPETENSI_KEAHLIAN', 'TEMPAT_LAHIR_SISWA', 'TANGGAL_LAHIR_SISWA',
      'TTL', 'TEMPAT_TANGGAL_LAHIR', 'JENIS_KELAMIN', 'JK', 'JK_SISWA',
      'NAMA_ORTU', 'NAMA_ORANG_TUA', 'ALAMAT'
    ];
    const GUKAR_AUTO_KEYS = [
      'NAMA_GUKAR', 'NUPTK', 'NIP_GUKAR', 'JK_GUKAR',
      'TEMPAT_LAHIR_GUKAR', 'TANGGAL_LAHIR_GUKAR', 'TTL_GUKAR',
      'STATUS_KEPEGAWAIAN', 'STATUS_GUKAR', 'JENIS_PTK', 'JABATAN_GUKAR',
      'AGAMA_GUKAR', 'ALAMAT_JALAN_GUKAR', 'RT_GUKAR', 'RW_GUKAR',
      'DESA_GUKAR', 'KECAMATAN_GUKAR', 'KODE_POS_GUKAR', 'HP_GUKAR', 'ALAMAT_GUKAR'
    ];
    const SYSTEM_AUTO_KEYS = [
      'NOMOR_SURAT', 'KOP_SURAT', 'TTD_KEPSEK', 'TTD_VISUAL', 'TANGGAL_SURAT',
      'NAMA_KEPSEK', 'JABATAN_KEPSEK', 'NIP_KEPSEK', 'KOTA_SURAT', 'NAMA_SEKOLAH'
    ];
