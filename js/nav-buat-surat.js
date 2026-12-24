    // ==========================================
    // 4. NAVIGATION & UI FEEDBACK
    // ==========================================
    function switchTab(tabId) {
      appState.currentTab = tabId;
      try { sessionStorage.setItem('ep_smk_assalaam_tab_v1', tabId); } catch (e) {}
      document.querySelectorAll('.tab-section').forEach(el => el.classList.add('hidden'));
      const target = document.getElementById(`tab-${tabId}`);
      if (target) target.classList.remove('hidden');

      const activeNavTab = ['template-surat', 'master-siswa', 'master-gukar'].includes(tabId)
        ? 'setting-app'
        : tabId;

      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.dataset.tab === activeNavTab) {
          btn.className = 'nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all bg-emerald-700/90 text-white shadow-sm';
        } else {
          btn.className = 'nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all text-emerald-100/80 hover:bg-emerald-800/50 hover:text-white';
        }
      });

      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (!sidebar.classList.contains('-translate-x-full') && window.innerWidth < 1024) {
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      }

      if (tabId === 'template-surat') {
        renderVariableIndex();
        renderTemplateList();
      }
      if (tabId === 'master-siswa') renderMasterSiswaTable();
      if (tabId === 'master-gukar') renderMasterGukarTable();
      if (tabId === 'arsip-surat') renderArsipTable();
      if (tabId === 'pengaturan') populateSettingsForm();
      if (tabId === 'setting-app') renderSettingApp();
      if (tabId === 'buat-surat') {
        populateTemplateDropdown();
        renderPreview();
      }
    }

    function toggleMobileSidebar() {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      sidebar.classList.toggle('-translate-x-full');
      backdrop.classList.toggle('hidden');
    }

    function updateSidebarBadges() {
      document.getElementById('sidebar-school-name').textContent = appState.settings.sekolah;
      document.getElementById('badge-template-count').textContent = appState.templates.length;
      document.getElementById('badge-siswa-count').textContent = appState.students.length;
      document.getElementById('badge-gukar-count').textContent = appState.gukar.length;
      document.getElementById('badge-arsip-count').textContent = appState.archive.length;
      const curSeqEl = document.getElementById('setting-app-current-seq');
      if (curSeqEl) curSeqEl.textContent = padSequence(appState.settings.nextSeq);
      if (appState.currentUser) {
        const uName = document.getElementById('sidebar-user-name');
        const uRole = document.getElementById('sidebar-user-role');
        if (uName) uName.textContent = appState.currentUser.nama || appState.currentUser.username;
        if (uRole) uRole.textContent = appState.currentUser.role || 'Operator';
      }
    }

    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const colors = type === 'success'
        ? 'bg-emerald-900 text-white border-emerald-700'
        : type === 'warning'
        ? 'bg-amber-800 text-white border-amber-600'
        : 'bg-rose-800 text-white border-rose-600';

      toast.className = `${colors} border px-4 py-3 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2.5 transition-all duration-300`;
      toast.innerHTML = `
        <i data-lucide="${type === 'success' ? 'check-circle-2' : 'info'}" class="w-4 h-4 shrink-0"></i>
        <span>${message}</span>
      `;
      container.appendChild(toast);
      lucide.createIcons();

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    function showConfirm(title, message, onConfirm) {
      const modal = document.getElementById('confirm-modal');
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-message').textContent = message;
      modal.classList.remove('hidden');

      const okBtn = document.getElementById('confirm-ok-btn');
      const cancelBtn = document.getElementById('confirm-cancel-btn');

      const cleanup = () => {
        modal.classList.add('hidden');
        okBtn.onclick = null;
        cancelBtn.onclick = null;
      };

      okBtn.onclick = () => {
        cleanup();
        onConfirm();
      };
      cancelBtn.onclick = cleanup;
    }

    // ==========================================
    // 5. TAB 1: BUAT SURAT & DYNAMIC ENGINE
    // ==========================================
    function initBuatSurat() {
      const todayISO = getTodayLocalISO();
      document.getElementById('input-tanggal-surat').value = todayISO;

      appState.previewPaper = appState.settings.paperSize || 'F4';
      appState.previewFont = appState.settings.fontFamily || 'times';
      applySavedPreviewLayout();
      updateToolbarButtons();

      populateTemplateDropdown();
      if (appState.templates.length > 0) {
        appState.selectedTemplateId = appState.templates[0].id;
        document.getElementById('select-template').value = appState.selectedTemplateId;
        handleTemplateChange();
      }
    }

    function populateTemplateDropdown() {
      const sel = document.getElementById('select-template');
      const prevVal = sel.value || appState.selectedTemplateId;
      sel.innerHTML = appState.templates.map(t => `<option value="${t.id}">${t.nama}</option>`).join('');
      if (appState.templates.some(t => t.id === prevVal)) {
        sel.value = prevVal;
      }
    }

    function handleTemplateChange(preserveExistingValues = false) {
      const sel = document.getElementById('select-template');
      const tpl = appState.templates.find(t => t.id === sel.value);
      if (!tpl) return;

      appState.selectedTemplateId = tpl.id;
      if (!preserveExistingValues) {
        appState.isReprintMode = false;
        document.getElementById('reprint-badge').classList.add('hidden');
        document.getElementById('btn-save-print-label').textContent = 'Simpan ke Arsip & Cetak';

        const dateVal = document.getElementById('input-tanggal-surat').value;
        document.getElementById('input-nomor-surat').value = generateNomorSurat(tpl.nomorFormat, appState.settings.nextSeq, dateVal);
        document.getElementById('input-perihal').value = tpl.perihal || tpl.nama;
        document.getElementById('input-lampiran-header').value = (tpl.modeSiswa === 'multi' || tpl.modeSiswa === 'multi-gukar') ? '1 (Satu) Berkas' : '-';
      }

      const singleBox = document.getElementById('single-student-box');
      const multiBox = document.getElementById('multi-student-box');
      const singleGukarBox = document.getElementById('single-gukar-box');
      const multiGukarBox = document.getElementById('multi-gukar-box');

      singleBox.classList.add('hidden');
      multiBox.classList.add('hidden');
      singleGukarBox.classList.add('hidden');
      multiGukarBox.classList.add('hidden');

      if (tpl.modeSiswa === 'single') {
        singleBox.classList.remove('hidden');
        populateSingleStudentSelect();
      } else if (tpl.modeSiswa === 'multi') {
        multiBox.classList.remove('hidden');
        populateMultiClassFilter();
        renderMultiStudentChecklist();
      } else if (tpl.modeSiswa === 'single-gukar') {
        singleGukarBox.classList.remove('hidden');
        populateSingleGukarSelect();
      } else if (tpl.modeSiswa === 'multi-gukar') {
        multiGukarBox.classList.remove('hidden');
        populateMultiGukarStatusFilter();
        renderMultiGukarChecklist();
      }

      buildDynamicFormFields(tpl, preserveExistingValues);
      renderPreview();
    }

    function handleDateChange() {
      if (appState.isReprintMode) {
        renderPreview();
        return;
      }
      const tpl = appState.templates.find(t => t.id === appState.selectedTemplateId);
      if (tpl) {
        const dateVal = document.getElementById('input-tanggal-surat').value;
        document.getElementById('input-nomor-surat').value = generateNomorSurat(tpl.nomorFormat, appState.settings.nextSeq, dateVal);
      }
      renderPreview();
    }

    // --- Single Student Picker (Searchable Combobox + Biodata Card) ---
    function getSortedStudents() {
      return [...appState.students].sort((a, b) =>
        (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' })
      );
    }

    function populateSingleStudentSelect(keyword = '') {
      const sorted = getSortedStudents();
      if (sorted.length > 0 && !sorted.some(s => s.id === appState.selectedSingleStudentId)) {
        appState.selectedSingleStudentId = sorted[0].id;
      } else if (sorted.length === 0) {
        appState.selectedSingleStudentId = '';
      }

      const selected = sorted.find(s => s.id === appState.selectedSingleStudentId);
      const input = document.getElementById('search-single-student');
      if (input && keyword === '') {
        input.value = selected ? `${(selected.nama || '').toUpperCase()} — ${formatEYD(selected.kelas, true)} (${selected.nipd || '-'})` : '';
      }

      renderSingleStudentDropdownList(keyword);
      renderSelectedStudentSummary();
    }

    function renderSingleStudentDropdownList(keyword = '') {
      const listEl = document.getElementById('single-student-dropdown');
      if (!listEl) return;
      const kw = keyword.toLowerCase().trim();
      const sorted = getSortedStudents();
      const filtered = sorted.filter(s =>
        !kw ||
        (s.nama || '').toLowerCase().includes(kw) ||
        String(s.nipd || '').toLowerCase().includes(kw) ||
        formatNISN(s.nisn).includes(kw) ||
        (s.kelas || '').toLowerCase().includes(kw)
      );

      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="px-3 py-3 text-xs text-slate-400 text-center">Siswa tidak ditemukan.</div>`;
        return;
      }

      listEl.innerHTML = filtered.slice(0, 60).map(s => {
        const isSelected = s.id === appState.selectedSingleStudentId;
        const namaUpper = (s.nama || '-').toUpperCase();
        const kelasEYD = formatEYD(s.kelas, true);
        return `
          <button type="button" onclick="selectSingleStudent('${s.id}')" class="w-full text-left px-3 py-2 text-xs hover:bg-emerald-50 transition flex items-center justify-between gap-2 ${isSelected ? 'bg-emerald-50/90 font-semibold text-emerald-900' : 'text-slate-700'}">
            <span class="truncate">${namaUpper}</span>
            <span class="text-[11px] font-mono text-slate-500 shrink-0">${kelasEYD} • ${s.nipd || '-'}</span>
          </button>
        `;
      }).join('');
    }

    function openSingleStudentDropdown() {
      const input = document.getElementById('search-single-student');
      if (input) input.select();
      renderSingleStudentDropdownList('');
      document.getElementById('single-student-dropdown')?.classList.remove('hidden');
    }

    function toggleSingleStudentDropdown() {
      const dd = document.getElementById('single-student-dropdown');
      if (!dd) return;
      if (dd.classList.contains('hidden')) {
        openSingleStudentDropdown();
        document.getElementById('search-single-student')?.focus();
      } else {
        dd.classList.add('hidden');
      }
    }

    function filterSingleStudentList() {
      const kw = document.getElementById('search-single-student').value;
      renderSingleStudentDropdownList(kw);
      document.getElementById('single-student-dropdown')?.classList.remove('hidden');
    }

    function selectSingleStudent(id) {
      appState.selectedSingleStudentId = id;
      const st = appState.students.find(s => s.id === id);
      const input = document.getElementById('search-single-student');
      if (input && st) {
        input.value = `${(st.nama || '').toUpperCase()} — ${formatEYD(st.kelas, true)} (${st.nipd || '-'})`;
      }
      document.getElementById('single-student-dropdown')?.classList.add('hidden');
      renderSelectedStudentSummary();
      renderPreview();
    }

    function renderSelectedStudentSummary() {
      const box = document.getElementById('selected-student-summary');
      if (!box) return;
      const st = appState.students.find(s => s.id === appState.selectedSingleStudentId);
      if (!st) {
        box.innerHTML = `<span class="text-slate-400 italic">Belum ada data siswa terpilih.</span>`;
        return;
      }
      const parts = splitStudentTTL(st);
      const ttlStr = [formatEYD(parts.tempat), formatTanggalLahirEYD(parts.tglLahir)].filter(v => v && v !== '-').join(', ') || '-';
      box.innerHTML = `
        <div class="min-w-0 flex-1 space-y-0.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-bold text-emerald-950 truncate">${(st.nama || '-').toUpperCase()}</span>
            <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">${formatEYD(st.kelas, true)}</span>
          </div>
          <p class="text-[11px] text-slate-500 font-mono truncate">NIPD: ${st.nipd || '-'} • NISN: ${formatNISN(st.nisn)}</p>
          <p class="text-[11px] text-slate-600 truncate">TTL: ${ttlStr}</p>
        </div>
        <button type="button" onclick="openSiswaModal('${st.id}')" title="Edit biodata siswa ini" class="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition cursor-pointer">
          <i data-lucide="pencil" class="w-3 h-3"></i>
          <span>Edit</span>
        </button>
      `;
      lucide.createIcons();
    }

    // --- Single Gukar Picker ---
    function populateSingleGukarSelect(keyword = '') {
      const sel = document.getElementById('select-single-gukar');
      const kw = keyword.toLowerCase().trim();
      const filtered = appState.gukar.filter(g =>
        !kw ||
        String(g.nama || '').toLowerCase().includes(kw) ||
        String(g.nip || g.nuptk || '').toLowerCase().includes(kw) ||
        String(g.jabatan || g.jenisPtk || '').toLowerCase().includes(kw)
      );

      if (filtered.length > 0) {
        sel.innerHTML = filtered.map(g =>
          `<option value="${g.id}">${g.nama} — ${g.jabatan} (${g.nip})</option>`
        ).join('');
        if (!filtered.some(g => g.id === appState.selectedSingleGukarId)) {
          appState.selectedSingleGukarId = filtered[0].id;
        }
        sel.value = appState.selectedSingleGukarId;
      } else {
        sel.innerHTML = `<option value="">-- Belum ada data gukar --</option>`;
        appState.selectedSingleGukarId = '';
      }
    }

    function filterSingleGukarList() {
      const kw = document.getElementById('search-single-gukar').value;
      populateSingleGukarSelect(kw);
      renderPreview();
    }

    function handleSingleGukarSelect() {
      appState.selectedSingleGukarId = document.getElementById('select-single-gukar').value;
      renderPreview();
    }

    // --- Multi Gukar Picker (Lampiran) ---
    function populateMultiGukarStatusFilter() {
      const sel = document.getElementById('filter-multi-gukar-status');
      const statuses = [...new Set(appState.gukar.map(g => g.status).filter(Boolean))].sort();
      sel.innerHTML = `<option value="">Semua Status (${appState.gukar.length})</option>` +
        statuses.map(st => `<option value="${st}">${st}</option>`).join('');
    }

    function getFilteredMultiGukar() {
      const status = document.getElementById('filter-multi-gukar-status').value;
      const kw = document.getElementById('search-multi-gukar').value.toLowerCase().trim();
      return appState.gukar.filter(g => {
        const matchStatus = !status || g.status === status;
        const matchKw = !kw ||
          String(g.nama || '').toLowerCase().includes(kw) ||
          String(g.jabatan || g.jenisPtk || '').toLowerCase().includes(kw) ||
          String(g.nip || g.nuptk || '').toLowerCase().includes(kw);
        return matchStatus && matchKw;
      });
    }

    function renderMultiGukarChecklist() {
      const container = document.getElementById('multi-gukar-checklist');
      const filtered = getFilteredMultiGukar();

      if (filtered.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">Tidak ada data gukar yang cocok.</p>`;
      } else {
        container.innerHTML = filtered.map(g => {
          const checked = appState.selectedMultiGukarIds.includes(g.id);
          return `
            <label class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-indigo-50/70 cursor-pointer transition">
              <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleMultiGukar('${g.id}')" class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-slate-800 truncate">${g.nama}</p>
                <p class="text-[11px] text-slate-500">${g.jabatan} • ${g.status} • NIP/NUPTK: ${g.nip}</p>
              </div>
            </label>
          `;
        }).join('');
      }

      updateSelectedMultiGukarSummary();
    }

    function toggleMultiGukar(gukarId) {
      const idx = appState.selectedMultiGukarIds.indexOf(gukarId);
      if (idx === -1) {
        appState.selectedMultiGukarIds.push(gukarId);
        if (!appState.multiGukarNotes[gukarId]) {
          appState.multiGukarNotes[gukarId] = 'Petugas / Peserta';
        }
      } else {
        appState.selectedMultiGukarIds.splice(idx, 1);
      }
      updateSelectedMultiGukarSummary();
      renderPreview();
    }

    function toggleSelectAllFilteredGukar(selectAll) {
      const filtered = getFilteredMultiGukar();
      filtered.forEach(g => {
        const idx = appState.selectedMultiGukarIds.indexOf(g.id);
        if (selectAll && idx === -1) {
          appState.selectedMultiGukarIds.push(g.id);
          if (!appState.multiGukarNotes[g.id]) appState.multiGukarNotes[g.id] = 'Petugas / Peserta';
        } else if (!selectAll && idx !== -1) {
          appState.selectedMultiGukarIds.splice(idx, 1);
        }
      });
      renderMultiGukarChecklist();
      renderPreview();
    }

    function updateSelectedMultiGukarSummary() {
      const count = appState.selectedMultiGukarIds.length;
      document.getElementById('selected-multi-gukar-count').textContent = `${count} dipilih`;

      const notesWrapper = document.getElementById('selected-gukar-notes-wrapper');
      const notesList = document.getElementById('selected-gukar-notes-list');

      if (count === 0) {
        notesWrapper.classList.add('hidden');
        notesList.innerHTML = '';
        return;
      }

      notesWrapper.classList.remove('hidden');
      notesList.innerHTML = appState.selectedMultiGukarIds.map((id, index) => {
        const gk = appState.gukar.find(g => g.id === id);
        if (!gk) return '';
        const noteVal = appState.multiGukarNotes[id] || '';
        return `
          <div class="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-indigo-200">
            <span class="text-[11px] font-bold text-indigo-700 w-4 text-center">${index + 1}.</span>
            <span class="text-[11px] font-medium text-slate-700 w-28 truncate" title="${gk.nama}">${gk.nama}</span>
            <input type="text" value="${noteVal.replace(/"/g, '&quot;')}" oninput="updateGukarNote('${id}', this.value)" placeholder="Keterangan..." class="flex-1 text-[11px] border border-slate-200 rounded px-2 py-1 outline-none focus:border-indigo-500" />
          </div>
        `;
      }).join('');
    }

    function updateGukarNote(gukarId, val) {
      appState.multiGukarNotes[gukarId] = val;
      renderPreview();
    }

    // --- Multi Student Picker (Lampiran) ---
    function populateMultiClassFilter() {
      const sel = document.getElementById('filter-multi-kelas');
      const classes = [...new Set(appState.students.map(s => s.kelas))].sort();
      sel.innerHTML = `<option value="">Semua Kelas (${appState.students.length})</option>` +
        classes.map(c => `<option value="${c}">${c}</option>`).join('');
    }

    function getFilteredMultiStudents() {
      const kelas = document.getElementById('filter-multi-kelas').value;
      const kw = document.getElementById('search-multi-student').value.toLowerCase().trim();
      return appState.students.filter(s => {
        const matchKelas = !kelas || s.kelas === kelas;
        const matchKw = !kw || String(s.nama || '').toLowerCase().includes(kw) || String(s.nipd || '').includes(kw);
        return matchKelas && matchKw;
      });
    }

    function renderMultiStudentChecklist() {
      const container = document.getElementById('multi-student-checklist');
      const filtered = getFilteredMultiStudents();

      if (filtered.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">Tidak ada siswa yang cocok.</p>`;
      } else {
        container.innerHTML = filtered.map(s => {
          const checked = appState.selectedMultiStudentIds.includes(s.id);
          return `
            <label class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-blue-50/70 cursor-pointer transition">
              <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleMultiStudent('${s.id}')" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-slate-800 truncate">${s.nama}</p>
                <p class="text-[11px] text-slate-500">${s.kelas} • NIPD: ${s.nipd}</p>
              </div>
            </label>
          `;
        }).join('');
      }

      updateSelectedMultiSummary();
    }

    function toggleMultiStudent(studentId) {
      const idx = appState.selectedMultiStudentIds.indexOf(studentId);
      if (idx === -1) {
        appState.selectedMultiStudentIds.push(studentId);
        if (!appState.multiStudentNotes[studentId]) {
          appState.multiStudentNotes[studentId] = 'Peserta Aktif';
        }
      } else {
        appState.selectedMultiStudentIds.splice(idx, 1);
      }
      updateSelectedMultiSummary();
      renderPreview();
    }

    function toggleSelectAllFilteredStudents(selectAll) {
      const filtered = getFilteredMultiStudents();
      if (selectAll) {
        filtered.forEach(s => {
          if (!appState.selectedMultiStudentIds.includes(s.id)) {
            appState.selectedMultiStudentIds.push(s.id);
            if (!appState.multiStudentNotes[s.id]) {
              appState.multiStudentNotes[s.id] = 'Peserta Aktif';
            }
          }
        });
      } else {
        const filteredIds = new Set(filtered.map(s => s.id));
        appState.selectedMultiStudentIds = appState.selectedMultiStudentIds.filter(id => !filteredIds.has(id));
      }
      renderMultiStudentChecklist();
      renderPreview();
    }

    function updateSelectedMultiSummary() {
      const count = appState.selectedMultiStudentIds.length;
      document.getElementById('selected-multi-count').textContent = `${count} dipilih`;

      const notesWrapper = document.getElementById('selected-students-notes-wrapper');
      const notesList = document.getElementById('selected-students-notes-list');

      if (count === 0) {
        notesWrapper.classList.add('hidden');
        notesList.innerHTML = '';
        return;
      }

      notesWrapper.classList.remove('hidden');
      notesList.innerHTML = appState.selectedMultiStudentIds.map((id, index) => {
        const st = appState.students.find(s => s.id === id);
        if (!st) return '';
        const noteVal = appState.multiStudentNotes[id] || '';
        return `
          <div class="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-blue-200">
            <span class="text-[11px] font-bold text-blue-700 w-4 text-center">${index + 1}.</span>
            <span class="text-[11px] font-medium text-slate-700 w-28 truncate" title="${st.nama}">${st.nama}</span>
            <input type="text" value="${noteVal.replace(/"/g, '&quot;')}" oninput="updateStudentNote('${id}', this.value)" placeholder="Keterangan..." class="flex-1 text-[11px] border border-slate-200 rounded px-2 py-1 outline-none focus:border-blue-500" />
          </div>
        `;
      }).join('');
    }

    function updateStudentNote(studentId, val) {
      appState.multiStudentNotes[studentId] = val;
      renderPreview();
    }

    // --- Dynamic Form Builder ---
    function buildDynamicFormFields(tpl, preserveExistingValues = false) {
      const container = document.getElementById('dynamic-fields-container');
      const placeholders = extractPlaceholders(tpl.body);

      const customKeys = placeholders.filter(key => {
        if (SYSTEM_AUTO_KEYS.includes(key)) return false;
        if (tpl.modeSiswa === 'single' && STUDENT_AUTO_KEYS.includes(key)) return false;
        if (tpl.modeSiswa === 'single-gukar' && GUKAR_AUTO_KEYS.includes(key)) return false;
        return true;
      });

      if (customKeys.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 italic">Tidak ada variabel tambahan yang perlu diisi manual.</p>`;
        return;
      }

      container.innerHTML = customKeys.map(key => {
        if (!preserveExistingValues || appState.fieldValues[key] === undefined) {
          appState.fieldValues[key] = isDatePlaceholder(key)
            ? new Date().toISOString().split('T')[0]
            : getDefaultSampleValue(key);
        }
        let val = String(appState.fieldValues[key] ?? '');
        if (isDatePlaceholder(key)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
            val = new Date().toISOString().split('T')[0];
            appState.fieldValues[key] = val;
          }
          return `
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1">${humanizePlaceholder(key)}</label>
              <input type="date" value="${val}" onchange="updateDynamicField('${key}', this.value)" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-emerald-600 outline-none" />
            </div>
          `;
        }

        const isMultiline = key.includes('ACARA') || key.includes('TUJUAN') || key.includes('ALAMAT') || val.includes('\n');

        if (isMultiline) {
          return `
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1">${humanizePlaceholder(key)}</label>
              <textarea rows="3" data-field-key="${key}" oninput="updateDynamicField('${key}', this.value)" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-emerald-600 outline-none">${val}</textarea>
            </div>
          `;
        }
        return `
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">${humanizePlaceholder(key)}</label>
            <input type="text" data-field-key="${key}" value="${val.replace(/"/g, '&quot;')}" oninput="updateDynamicField('${key}', this.value)" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-emerald-600 outline-none" />
          </div>
        `;
      }).join('');
    }

    function updateDynamicField(key, val) {
      appState.fieldValues[key] = val;
      renderPreview();
    }

    function formatSelectedFieldText(tag) {
      const container = document.getElementById('dynamic-fields-container');
      const activeEl = document.activeElement;
      if (!activeEl || !container || !container.contains(activeEl) || !('selectionStart' in activeEl)) {
        showToast('Klik dan blok kalimat pada kolom isian variabel terlebih dahulu.', 'warning');
        return;
      }

      const start = activeEl.selectionStart;
      const end = activeEl.selectionEnd;
      if (start === end) {
        showToast('Blok kata atau kalimat yang ingin diformat terlebih dahulu.', 'warning');
        return;
      }

      const val = activeEl.value;
      const selected = val.slice(start, end);
      const openTag = `<${tag}>`;
      const closeTag = `</${tag}>`;
      const alreadyWrapped = selected.startsWith(openTag) && selected.endsWith(closeTag);
      const replacement = alreadyWrapped
        ? selected.slice(openTag.length, selected.length - closeTag.length)
        : `${openTag}${selected}${closeTag}`;

      activeEl.value = val.slice(0, start) + replacement + val.slice(end);
      activeEl.setSelectionRange(start, start + replacement.length);
      const key = activeEl.dataset.fieldKey;
      if (key) {
        updateDynamicField(key, activeEl.value);
      }
    }

    function formatPreviewSelection(cmd) {
      const previewContainer = document.getElementById('preview-zoom-container');
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        showToast('Blok/pilih kalimat langsung pada surat terlebih dahulu, lalu klik B / I / U.', 'warning');
        return;
      }

      const range = sel.getRangeAt(0);
      const ancestor = range.commonAncestorContainer;
      if (!previewContainer || !previewContainer.contains(ancestor)) {
        showToast('Pilih teks di dalam lembar surat terlebih dahulu.', 'warning');
        return;
      }

      const nodeEl = ancestor.nodeType === 1 ? ancestor : ancestor.parentElement;
      const sheet = nodeEl ? nodeEl.closest('.paper-sheet') : null;
      if (!sheet) return;

      sheet.setAttribute('contenteditable', 'true');
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand(cmd, false, null);
      if (!appState.isPreviewEditMode) {
        sheet.removeAttribute('contenteditable');
      }
    }
