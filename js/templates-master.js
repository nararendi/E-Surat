    // ==========================================
    // 8. TAB 2: KELOLA TEMPLATE SURAT & INDEX VARIABEL
    // ==========================================
    function renderVariableIndex() {
      const container = document.getElementById('variable-index-container');
      if (!container) return;

      const siswaVars = [
        'NAMA_SISWA', 'NIPD', 'NISN', 'JK_SISWA', 'KELAS',
        'TEMPAT_LAHIR_SISWA', 'TANGGAL_LAHIR_SISWA', 'TTL', 'NAMA_ORTU', 'ALAMAT'
      ];
      const gukarVars = [
        'NAMA_GUKAR', 'NUPTK', 'JK_GUKAR', 'TEMPAT_LAHIR_GUKAR', 'TANGGAL_LAHIR_GUKAR',
        'TTL_GUKAR', 'STATUS_KEPEGAWAIAN', 'JENIS_PTK', 'AGAMA_GUKAR',
        'ALAMAT_JALAN_GUKAR', 'RT_GUKAR', 'RW_GUKAR', 'DESA_GUKAR', 'KECAMATAN_GUKAR', 'KODE_POS_GUKAR'
      ];
      const defaultCustomVars = [
        'KEPERLUAN', 'TUJUAN_SURAT', 'NAMA_KEGIATAN', 'HARI_TANGGAL', 'WAKTU', 'TEMPAT'
      ];
      const userCustomVars = Array.isArray(appState.settings.customVariables)
        ? appState.settings.customVariables
        : [];

      const renderCopyBtn = (key, cls) => `
        <button type="button" onclick="copyVariableTag('{{${key}}}')" title="Klik untuk salin {{${key}}}" class="${cls} px-2 py-0.5 rounded font-mono text-[11px] transition cursor-pointer">
          {{${key}}}
        </button>
      `;

      container.innerHTML = `
        <div class="bg-white/70 border border-emerald-200 rounded-xl p-3">
          <p class="font-bold text-emerald-900 mb-1.5">Data Master Siswa (${siswaVars.length}):</p>
          <div class="flex flex-wrap gap-1.5">
            ${siswaVars.map(v => renderCopyBtn(v, 'bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900')).join('')}
          </div>
        </div>

        <div class="bg-white/70 border border-teal-200 rounded-xl p-3">
          <p class="font-bold text-teal-900 mb-1.5">Data Master Gukar (${gukarVars.length}):</p>
          <div class="flex flex-wrap gap-1.5">
            ${gukarVars.map(v => renderCopyBtn(v, 'bg-white hover:bg-teal-100 border border-teal-300 text-teal-900')).join('')}
          </div>
        </div>

        <div class="bg-white/70 border border-slate-200 rounded-xl p-3">
          <p class="font-bold text-slate-800 mb-1.5">Variabel Custom (${defaultCustomVars.length + userCustomVars.length}):</p>
          <div class="flex flex-wrap gap-1.5">
            ${defaultCustomVars.map(v => renderCopyBtn(v, 'bg-white hover:bg-slate-100 border border-slate-300 text-slate-800')).join('')}
            ${userCustomVars.map(v => `
              <span class="inline-flex items-center bg-amber-50 border border-amber-300 rounded overflow-hidden">
                <button type="button" onclick="copyVariableTag('{{${v.key}}}')" title="${v.defaultValue ? 'Default: ' + v.defaultValue : 'Klik untuk salin'}" class="px-2 py-0.5 font-mono text-[11px] text-amber-950 hover:bg-amber-100 cursor-pointer">{{${v.key}}}</button>
                <button type="button" onclick="deleteCustomVariable('${v.key}')" title="Hapus variabel" class="px-1.5 py-0.5 text-rose-600 hover:bg-rose-100 text-[10px] font-bold cursor-pointer">×</button>
              </span>
            `).join('')}
          </div>
        </div>
      `;
    }

    function copyVariableTag(tag) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tag).then(() => {
          showToast(`Variabel ${tag} disalin!`);
        }).catch(() => {
          showToast(`Variabel: ${tag}`);
        });
      } else {
        showToast(`Variabel: ${tag}`);
      }
    }

    function addCustomVariable() {
      const nameInput = document.getElementById('new-custom-var-name');
      const defInput = document.getElementById('new-custom-var-default');
      const cleanKey = (nameInput.value || '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_|_$/g, '');

      if (!cleanKey) {
        showToast('Masukkan nama variabel terlebih dahulu (contoh: NAMA_PERUSAHAAN).', 'warning');
        nameInput.focus();
        return;
      }

      if (STUDENT_AUTO_KEYS.includes(cleanKey) || GUKAR_AUTO_KEYS.includes(cleanKey) || SYSTEM_AUTO_KEYS.includes(cleanKey)) {
        showToast(`Variabel {{${cleanKey}}} sudah ada sebagai variabel otomatis.`, 'warning');
        return;
      }

      if (!Array.isArray(appState.settings.customVariables)) {
        appState.settings.customVariables = [];
      }
      if (appState.settings.customVariables.some(v => v.key === cleanKey)) {
        showToast(`Variabel {{${cleanKey}}} sudah ada di daftar.`, 'warning');
        return;
      }

      appState.settings.customVariables.push({
        key: cleanKey,
        defaultValue: (defInput.value || '').trim()
      });
      nameInput.value = '';
      defInput.value = '';
      persistState();
      renderVariableIndex();
      showToast(`Variabel {{${cleanKey}}} berhasil ditambahkan!`);
    }

    function deleteCustomVariable(key) {
      if (!Array.isArray(appState.settings.customVariables)) return;
      appState.settings.customVariables = appState.settings.customVariables.filter(v => v.key !== key);
      persistState();
      renderVariableIndex();
      showToast(`Variabel {{${key}}} dihapus.`);
    }

    function renderTemplateList() {
      const grid = document.getElementById('template-list-grid');
      grid.innerHTML = appState.templates.map(tpl => {
        const badgeMode = tpl.modeSiswa === 'single'
          ? `<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">1 Siswa (Biodata)</span>`
          : tpl.modeSiswa === 'multi'
          ? `<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">Kolektif + Lampiran Siswa</span>`
          : tpl.modeSiswa === 'single-gukar'
          ? `<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">1 Gukar (Biodata)</span>`
          : tpl.modeSiswa === 'multi-gukar'
          ? `<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">Kolektif + Lampiran Gukar</span>`
          : `<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">Umum / Non-Siswa</span>`;

        const vars = extractPlaceholders(tpl.body);

        return `
          <div class="app-card-elevate bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between hover:border-emerald-400">
            <div>
              <div class="flex items-start justify-between gap-2 mb-2.5">
                ${badgeMode}
                <div class="flex items-center gap-1">
                  <button onclick="openTemplateModal('${tpl.id}')" title="Edit Template" class="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition">
                    <i data-lucide="pencil" class="w-4 h-4"></i>
                  </button>
                  <button onclick="deleteTemplate('${tpl.id}')" title="Hapus Template" class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
              <h3 class="font-bold text-slate-900 text-base mb-1">${tpl.nama}</h3>
              <p class="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70 mb-3 truncate">${tpl.nomorFormat}</p>
              <div class="mb-4">
                <p class="text-[11px] font-semibold text-slate-500 mb-1">Variabel Terdeteksi (${vars.length}):</p>
                <div class="flex flex-wrap gap-1">
                  ${vars.slice(0, 6).map(v => `<span class="text-[10px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">${v}</span>`).join('')}
                  ${vars.length > 6 ? `<span class="text-[10px] text-slate-400">+${vars.length - 6} lagi</span>` : ''}
                </div>
              </div>
            </div>
            <button onclick="useTemplateNow('${tpl.id}')" class="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-700 text-emerald-800 hover:text-white font-semibold text-xs rounded-xl border border-emerald-200 hover:border-emerald-700 transition flex items-center justify-center gap-1.5">
              <i data-lucide="file-edit" class="w-3.5 h-3.5"></i>
              <span>Gunakan Template Ini</span>
            </button>
          </div>
        `;
      }).join('');
      lucide.createIcons();
    }

    function useTemplateNow(tplId) {
      appState.selectedTemplateId = tplId;
      switchTab('buat-surat');
      document.getElementById('select-template').value = tplId;
      handleTemplateChange();
    }

    function openTemplateModal(tplId = '') {
      const modal = document.getElementById('template-modal');
      if (tplId) {
        const tpl = appState.templates.find(t => t.id === tplId);
        if (!tpl) return;
        document.getElementById('template-modal-title').textContent = 'Edit Template Surat';
        document.getElementById('tpl-id').value = tpl.id;
        document.getElementById('tpl-nama').value = tpl.nama;
        document.getElementById('tpl-nomor-format').value = tpl.nomorFormat;
        document.getElementById('tpl-perihal').value = tpl.perihal;
        document.getElementById('tpl-mode-siswa').value = tpl.modeSiswa;
        document.getElementById('tpl-lampiran-judul').value = tpl.lampiranJudul || '';
        document.getElementById('tpl-body').value = tpl.body;
        const isRich = /<(table|div|p|h[1-6]|ul|ol|section)\b/i.test(tpl.body);
        setTemplateEditorMode(isRich ? 'visual' : 'code', true);
      } else {
        document.getElementById('template-modal-title').textContent = 'Buat Template Surat Baru';
        document.getElementById('tpl-id').value = '';
        document.getElementById('tpl-nama').value = '';
        document.getElementById('tpl-nomor-format').value = '421.5/{NO}/SMK-AS/{BLN_ROMAWI}/{TAHUN}';
        document.getElementById('tpl-perihal').value = '';
        document.getElementById('tpl-mode-siswa').value = 'single';
        document.getElementById('tpl-lampiran-judul').value = '';
        document.getElementById('tpl-body').value = `Yang bertanda tangan di bawah ini Kepala SMK Assalaam Bandung menerangkan bahwa:\n\nNama Lengkap : {{NAMA_SISWA}}\nNIPD / NISN : {{NIPD}} / {{NISN}}\nKelas : {{KELAS}}\n\nAdalah benar peserta didik aktif SMK Assalaam Bandung. Surat ini dibuat untuk keperluan {{KEPERLUAN}}.`;
        setTemplateEditorMode('code', true);
      }
      updateSmartTemplateSuggestions();
      modal.classList.remove('hidden');
    }

    function updateSmartTemplateSuggestions() {
      const box = document.getElementById('tpl-smart-suggestions');
      if (!box) return;

      if (currentTemplateEditorMode === 'visual') {
        syncVisualToBody();
      }
      const mode = document.getElementById('tpl-mode-siswa')?.value || 'single';
      const rawBody = document.getElementById('tpl-body')?.value || '';
      const plainText = /<(table|div|p|h[1-6]|br)\b/i.test(rawBody) ? htmlToCleanLetterText(rawBody) : rawBody;

      const userCustomTags = (Array.isArray(appState.settings.customVariables) ? appState.settings.customVariables : [])
        .map(v => `{{${v.key}}}`);
      const siswaChips = [
        '{{NAMA_SISWA}}', '{{NIPD}}', '{{NISN}}', '{{JK_SISWA}}', '{{KELAS}}',
        '{{TEMPAT_LAHIR_SISWA}}', '{{TANGGAL_LAHIR_SISWA}}', '{{TTL}}', '{{NAMA_ORTU}}', '{{ALAMAT}}'
      ];
      const gukarChips = [
        '{{NAMA_GUKAR}}', '{{NUPTK}}', '{{JK_GUKAR}}',
        '{{TEMPAT_LAHIR_GUKAR}}', '{{TANGGAL_LAHIR_GUKAR}}', '{{TTL_GUKAR}}',
        '{{STATUS_KEPEGAWAIAN}}', '{{JENIS_PTK}}', '{{AGAMA_GUKAR}}',
        '{{ALAMAT_JALAN_GUKAR}}', '{{DESA_GUKAR}}', '{{KECAMATAN_GUKAR}}'
      ];
      const umumChips = [
        '{{KEPERLUAN}}', '{{NAMA_KEGIATAN}}', '{{HARI_TANGGAL}}',
        '{{WAKTU}}', '{{TEMPAT}}', '{{TUJUAN_SURAT}}', '{{NAMA_KEPSEK}}', '{{NAMA_SEKOLAH}}',
        ...userCustomTags
      ];

      let primaryLabel = 'Rekomendasi Variabel';
      let primaryChips = umumChips;
      let chipClass = 'bg-white hover:bg-emerald-100 text-slate-700 border-slate-300';

      if (mode === 'single') {
        primaryLabel = 'Rekomendasi Siswa (Auto-Fill):';
        primaryChips = [...siswaChips, '{{KEPERLUAN}}', '{{TAHUN_AJARAN}}', ...userCustomTags];
        chipClass = 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300';
      } else if (mode === 'single-gukar') {
        primaryLabel = 'Rekomendasi Gukar (Auto-Fill):';
        primaryChips = [...gukarChips, '{{NAMA_KEPSEK}}', '{{NAMA_SEKOLAH}}', '{{KEPERLUAN}}', ...userCustomTags];
        chipClass = 'bg-teal-50 hover:bg-teal-100 text-teal-900 border-teal-300';
      } else if (mode === 'multi' || mode === 'multi-gukar') {
        primaryLabel = 'Rekomendasi Surat Kolektif:';
        primaryChips = ['{{NAMA_KEGIATAN}}', '{{PENYELENGGARA}}', '{{HARI_TANGGAL}}', '{{WAKTU}}', '{{TEMPAT}}', ...userCustomTags];
        chipClass = 'bg-blue-50 hover:bg-blue-100 text-blue-900 border-blue-300';
      } else {
        primaryLabel = 'Rekomendasi Surat Umum:';
        primaryChips = umumChips;
      }

      const bracketMatches = plainText.match(/\[[^\]]{2,60}\]/g) || [];
      const dotMatches = plainText.match(/\.{4,}|_{4,}/g) || [];
      const emptyColonLines = plainText.split('\n').filter(l => {
        const t = l.trim();
        return /^[^:]{2,35}:\s*$/.test(t) && !/^(Nomor|No|Lampiran|Perihal|Hal)\s*:$/i.test(t);
      });
      const unmappedCount = bracketMatches.length + dotMatches.length + emptyColonLines.length;

      const usedVars = extractPlaceholders(rawBody);
      const autoVars = usedVars.filter(k =>
        SYSTEM_AUTO_KEYS.includes(k) ||
        (mode === 'single' && STUDENT_AUTO_KEYS.includes(k)) ||
        (mode === 'single-gukar' && GUKAR_AUTO_KEYS.includes(k))
      );
      const manualVars = usedVars.filter(k => !autoVars.includes(k));

      const smartAlertHTML = unmappedCount > 0 ? `
        <div class="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5 text-[11px] text-amber-950">
          <span>Terdeteksi <strong>${unmappedCount}</strong> isian mentah (<code class="bg-white px-1 rounded">[...]</code> / titik-titik / titik dua kosong) yang belum jadi variabel otomatis.</span>
          <button type="button" onclick="autoFixTemplatePlaceholders()" class="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-2.5 py-1 rounded-md transition cursor-pointer shrink-0">
            ✨ Konversi Otomatis ke {{VARIABEL}}
          </button>
        </div>
      ` : '';

      const detectedSummaryHTML = usedVars.length > 0 ? `
        <div class="flex flex-wrap items-center gap-1.5 text-[10px] pt-0.5">
          <span class="font-semibold text-slate-500">Terdeteksi:</span>
          ${autoVars.map(v => `<span class="bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded font-mono" title="Terisi otomatis dari Data Master/Sistem">⚡ ${v}</span>`).join('')}
          ${manualVars.map(v => `<span class="bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-mono" title="Muncul sebagai kolom isian di form Buat Surat">✏️ ${v}</span>`).join('')}
        </div>
      ` : '';

      box.innerHTML = `
        <div class="flex flex-wrap gap-1 items-center">
          <span class="text-[10px] font-bold text-slate-600 mr-1">${primaryLabel}</span>
          ${primaryChips.map(tag => `
            <button type="button" onclick="insertPlaceholderToEditor('${tag}')" class="text-[10px] ${chipClass} px-2 py-0.5 rounded border font-mono cursor-pointer transition">+${tag.replace(/\{\{|\}\}/g, '')}</button>
          `).join('')}
        </div>
        ${smartAlertHTML}
        ${detectedSummaryHTML}
      `;
    }

    function autoFixTemplatePlaceholders() {
      if (currentTemplateEditorMode === 'visual') {
        syncVisualToBody();
      }
      const mode = document.getElementById('tpl-mode-siswa')?.value || 'single';
      const rawBody = document.getElementById('tpl-body').value;
      const plain = /<(table|div|p|h[1-6]|br)\b/i.test(rawBody) && !/<(table)\b/i.test(rawBody) && !/style\s*=/i.test(rawBody)
        ? htmlToCleanLetterText(rawBody)
        : rawBody;

      const parsed = parseUploadedLetterToTemplate(plain, document.getElementById('tpl-nama').value || 'Surat');
      if (parsed.modeSiswa !== 'none' && mode === 'none') {
        document.getElementById('tpl-mode-siswa').value = parsed.modeSiswa;
      }
      document.getElementById('tpl-body').value = parsed.body;
      if (currentTemplateEditorMode === 'visual') {
        document.getElementById('tpl-visual-editor').innerHTML = bodyToVisualHTML(parsed.body);
      }
      updateSmartTemplateSuggestions();
      showToast('Isian berhasil dikonversi otomatis ke format {{VARIABEL}}!');
    }

    let currentTemplateEditorMode = 'visual';

    function bodyToVisualHTML(rawBody) {
      const hasHtml = /<(table|div|p|h[1-6]|ul|ol|section)\b/i.test(rawBody);
      const breakBadge = '<div data-page-break="true" contenteditable="false" style="margin:14px 0; padding:4px 10px; background:#eef2ff; border:1px dashed #6366f1; color:#4338ca; font-size:11px; font-weight:bold; text-align:center; border-radius:6px;">--- HALAMAN BARU ---</div>';
      const normalized = rawBody.replace(/\r?\n?\s*(?:---HALAMAN---|<!--\s*HALAMAN\s*-->)\s*\r?\n?/gi, breakBadge);
      if (hasHtml) return normalized;
      return normalized
        .split('\n')
        .map(line => (line.trim() === '' ? '<p><br></p>' : `<p>${line}</p>`))
        .join('');
    }

    function syncVisualToBody() {
      const visualEl = document.getElementById('tpl-visual-editor');
      if (!visualEl) return;
      const clone = visualEl.cloneNode(true);
      clone.querySelectorAll('[data-page-break="true"]').forEach(el => {
        el.replaceWith('\n---HALAMAN---\n');
      });
      document.getElementById('tpl-body').value = clone.innerHTML
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    function setTemplateEditorMode(mode, skipSync = false) {
      const visualEl = document.getElementById('tpl-visual-editor');
      const codeEl = document.getElementById('tpl-body');
      const toolbarEl = document.getElementById('tpl-visual-toolbar');
      const btnVisual = document.getElementById('btn-tpl-mode-visual');
      const btnCode = document.getElementById('btn-tpl-mode-code');

      const fontClass = (appState.previewFont || appState.settings.fontFamily) === 'arial' ? 'font-arial' : 'font-times';
      visualEl.classList.remove('font-times', 'font-arial', 'font-serif');
      visualEl.classList.add(fontClass);

      if (mode === 'visual') {
        visualEl.innerHTML = bodyToVisualHTML(codeEl.value);
        visualEl.classList.remove('hidden');
        codeEl.classList.add('hidden');
        toolbarEl.classList.remove('hidden');
        btnVisual.className = 'px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-700 text-white transition cursor-pointer';
        btnCode.className = 'px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
      } else {
        if (!skipSync && currentTemplateEditorMode === 'visual' && !visualEl.classList.contains('hidden')) {
          syncVisualToBody();
        }
        visualEl.classList.add('hidden');
        codeEl.classList.remove('hidden');
        toolbarEl.classList.add('hidden');
        btnCode.className = 'px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-700 text-white transition cursor-pointer';
        btnVisual.className = 'px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
      }
      currentTemplateEditorMode = mode;
    }

    function handleVisualEditorPaste(e) {
      e.preventDefault();
      const clipboard = e.clipboardData || window.clipboardData;
      if (!clipboard) return;

      const htmlData = clipboard.getData('text/html') || '';
      const plainData = clipboard.getData('text/plain') || '';

      if (/<table\b/i.test(htmlData)) {
        const temp = document.createElement('div');
        temp.innerHTML = htmlData;
        temp.querySelectorAll('style, meta, link, xml, o\\:p').forEach(el => el.remove());
        temp.querySelectorAll('*').forEach(el => {
          el.removeAttribute('class');
          el.style.fontFamily = '';
          el.style.fontSize = '';
          el.style.color = '';
          el.style.backgroundColor = '';
          el.style.background = '';
          if (el.tagName === 'FONT') {
            el.replaceWith(...el.childNodes);
          }
        });
        document.execCommand('insertHTML', false, temp.innerHTML);
      } else {
        document.execCommand('insertText', false, plainData);
      }

      syncVisualToBody();
      updateSmartTemplateSuggestions();
    }

    function execVisualCmd(cmd) {
      document.getElementById('tpl-visual-editor').focus();
      document.execCommand(cmd, false, null);
      syncVisualToBody();
    }

    function insertVisualTable() {
      const rowsStr = prompt('Jumlah baris tabel:', '3');
      const colsStr = prompt('Jumlah kolom tabel:', '3');
      const r = Math.min(20, Math.max(1, parseInt(rowsStr, 10) || 3));
      const c = Math.min(10, Math.max(1, parseInt(colsStr, 10) || 3));
      let html = '<table style="width:100%; border-collapse:collapse; margin:8px 0;">';
      for (let i = 0; i < r; i++) {
        html += '<tr>';
        for (let j = 0; j < c; j++) {
          html += '<td style="border:1px solid #000; padding:4px 6px;">&nbsp;</td>';
        }
        html += '</tr>';
      }
      html += '</table><p><br></p>';
      const visualEl = document.getElementById('tpl-visual-editor');
      visualEl.focus();
      document.execCommand('insertHTML', false, html);
      syncVisualToBody();
    }

    function insertPageBreakToEditor() {
      if (currentTemplateEditorMode === 'visual') {
        const visualEl = document.getElementById('tpl-visual-editor');
        visualEl.focus();
        const badge = '<div data-page-break="true" contenteditable="false" style="margin:14px 0; padding:4px 10px; background:#eef2ff; border:1px dashed #6366f1; color:#4338ca; font-size:11px; font-weight:bold; text-align:center; border-radius:6px;">--- HALAMAN BARU ---</div><p><br></p>';
        document.execCommand('insertHTML', false, badge);
        syncVisualToBody();
      } else {
        insertPlaceholderToEditor('\n---HALAMAN---\n');
      }
    }

    function closeTemplateModal() {
      document.getElementById('template-modal').classList.add('hidden');
    }

    function loadSppdPresetToEditor() {
      const sppd = DEFAULT_TEMPLATES.find(t => t.id === 'tpl-sppd-lengkap');
      if (!sppd) return;
      if (!document.getElementById('tpl-nama').value.trim()) {
        document.getElementById('tpl-nama').value = sppd.nama;
      }
      if (!document.getElementById('tpl-perihal').value.trim()) {
        document.getElementById('tpl-perihal').value = sppd.perihal;
      }
      document.getElementById('tpl-nomor-format').value = sppd.nomorFormat;
      document.getElementById('tpl-mode-siswa').value = sppd.modeSiswa;
      document.getElementById('tpl-body').value = sppd.body;
      setTemplateEditorMode('visual');
      updateSmartTemplateSuggestions();
      showToast('Contoh template SPPD 5 halaman berhasil dimuat ke editor!');
    }

    async function handleTemplateWordUpload(event, keepExistingMeta = false) {
      const file = event.target.files[0];
      if (!file) return;

      const fileName = file.name || 'Template Surat';
      const lowerName = fileName.toLowerCase();

      if (lowerName.endsWith('.doc')) {
        showToast('Format .doc lama tidak didukung browser. Simpan ulang di Word sebagai .docx terlebih dahulu.', 'error');
        event.target.value = '';
        return;
      }

      try {
        let rawText = '';
        let htmlFromWord = '';
        if (lowerName.endsWith('.docx')) {
          if (typeof mammoth === 'undefined') {
            showToast('Library pembaca Word (.docx) belum termuat. Periksa koneksi internet.', 'error');
            event.target.value = '';
            return;
          }
          const arrayBuffer = await file.arrayBuffer();
          const [textRes, htmlRes] = await Promise.all([
            mammoth.extractRawText({ arrayBuffer }),
            mammoth.convertToHtml({ arrayBuffer })
          ]);
          rawText = textRes.value || '';
          htmlFromWord = htmlRes.value || '';
        } else {
          rawText = await file.text();
        }

        if (!rawText.trim()) {
          showToast('File kosong atau tidak berisi teks yang dapat dibaca.', 'error');
          event.target.value = '';
          return;
        }

        const parsed = parseUploadedLetterToTemplate(rawText, fileName);
        if (/<table\b/i.test(htmlFromWord)) {
          parsed.body = '{{KOP_SURAT}}\n' + htmlFromWord
            .replace(/<table>/gi, '<table style="width:100%; border-collapse:collapse; margin:8px 0;">')
            .replace(/<td>/gi, '<td style="border:1px solid #000; padding:4px 6px; vertical-align:top;">')
            .replace(/<th>/gi, '<th style="border:1px solid #000; padding:4px 6px; font-weight:bold;">');
        }

        if (!keepExistingMeta) {
          openTemplateModal();
          document.getElementById('template-modal-title').textContent = 'Buat Template dari File Word';
          document.getElementById('tpl-nama').value = parsed.nama;
          document.getElementById('tpl-perihal').value = parsed.perihal;
          document.getElementById('tpl-mode-siswa').value = parsed.modeSiswa;
          document.getElementById('tpl-lampiran-judul').value = parsed.lampiranJudul;
        } else {
          if (!document.getElementById('tpl-nama').value.trim()) {
            document.getElementById('tpl-nama').value = parsed.nama;
          }
          if (!document.getElementById('tpl-perihal').value.trim()) {
            document.getElementById('tpl-perihal').value = parsed.perihal;
          }
          document.getElementById('tpl-mode-siswa').value = parsed.modeSiswa;
        }

        document.getElementById('tpl-body').value = parsed.body;
        setTemplateEditorMode(/<(table|div|p|h[1-6]|ul|ol|section)\b/i.test(parsed.body) ? 'visual' : 'code');
        updateSmartTemplateSuggestions();
        showToast('File Word berhasil dibaca! Periksa variabel {{...}} lalu klik Simpan Template.');
      } catch (err) {
        console.error(err);
        showToast('Gagal membaca file Word (.docx). Pastikan file tidak rusak atau terenkripsi.', 'error');
      } finally {
        event.target.value = '';
      }
    }

    function parseUploadedLetterToTemplate(rawText, fileName) {
      const baseName = fileName.replace(/\.(docx|txt|md)$/i, '').replace(/[_-]+/g, ' ').trim();
      let lines = rawText.replace(/\r\n/g, '\n').split('\n').map(l => l.trim());

      const kopKeywords = /^(YAYASAN\s+ASSALAAM|SMK\s+ASSALAAM|NPSN\s*:|NSS\s*:|TERAKREDITASI|KOMPETENSI\s+KEAHLIAN|JL\.\s*SITUTARATE|E-?MAIL\s*:.*WEBSITE\s*:)/i;
      let startIdx = 0;
      while (startIdx < Math.min(lines.length, 15)) {
        const line = lines[startIdx];
        if (!line || kopKeywords.test(line)) {
          startIdx++;
        } else {
          break;
        }
      }
      lines = lines.slice(startIdx);

      const sigStartIdx = lines.findIndex((l, idx) =>
        idx > Math.floor(lines.length * 0.5) &&
        /^(Bandung|Kab\.\s*Bandung|Kepala\s+Sekolah|Mengetahui)/i.test(l)
      );
      if (sigStartIdx !== -1) {
        lines = lines.slice(0, sigStartIdx);
      }

      const fullLower = lines.join('\n').toLowerCase();
      let modeSiswa = 'none';
      if (/\b(nisn|nipd|orang tua|wali siswa|peserta didik)\b/.test(fullLower)) {
        modeSiswa = /\b(terlampir|daftar nama|daftar peserta)\b/.test(fullLower) ? 'multi' : 'single';
      } else if (/\b(nuptk|niy|guru|karyawan|pegawai|tenaga pendidik|ditugaskan)\b/.test(fullLower)) {
        modeSiswa = /\b(terlampir|daftar nama|daftar guru)\b/.test(fullLower) ? 'multi-gukar' : 'single-gukar';
      }

      let detectedTitle = '';
      let detectedPerihal = baseName;
      const cleanedLines = [];

      for (let i = 0; i < lines.length; i++) {
        let line = lines[i];

        line = line.replace(/\[([^\]]{2,60})\]/g, (_, inner) => {
          const low = inner.toLowerCase();
          if (low.includes('nama sekolah')) return '{{NAMA_SEKOLAH}}';
          if (low.includes('alamat') && low.includes('sekolah')) return appState.settings.alamat || '{{ALAMAT_SEKOLAH}}';
          if (low.includes('nama lengkap guru') || low.includes('nama guru')) return '{{NAMA_GUKAR}}';
          if (low.includes('nama lengkap siswa') || low.includes('nama siswa')) return '{{NAMA_SISWA}}';
          if (low.includes('nuptk') || low.includes('nomor induk pegawai')) return '{{NIP_GUKAR}}';
          if (low.includes('tempat, tanggal lahir') || low.includes('ttl')) return modeSiswa.includes('gukar') ? '{{TTL_GUKAR}}' : '{{TTL}}';
          if (low.includes('mata pelajaran') || low.includes('guru kelas')) return '{{JABATAN_GUKAR}}';
          if (low.includes('pns') || low.includes('pppk') || low.includes('tetap yayasan')) return '{{STATUS_GUKAR}}';
          const key = inner.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
          return `{{${key || 'ISIAN'}}}`;
        });

        if (!detectedTitle && line.length > 5 && line === line.toUpperCase() && !line.includes(':') && /^[A-Z\s/()-]+$/.test(line)) {
          detectedTitle = line;
          cleanedLines.push(line);
          continue;
        }

        if (/^(Nomor|No\.?)\s*:/i.test(line)) {
          if (detectedTitle) {
            cleanedLines.push('Nomor : {{NOMOR_SURAT}}');
          }
          continue;
        }
        if (/^Lampiran\s*:/i.test(line)) {
          continue;
        }
        if (/^(Perihal|Hal)\s*:/i.test(line)) {
          const val = line.split(':').slice(1).join(':').trim();
          if (val && !val.includes('...')) detectedPerihal = val;
          continue;
        }

        const kvMatch = line.match(/^([^:]{2,36}):\s*(.*)$/);
        if (kvMatch) {
          const label = kvMatch[1].trim();
          const val = kvMatch[2].trim();
          const isBlankPlaceholder = !val || /^[._\-\s]{3,}$/.test(val);
          const lowerLabel = label.toLowerCase();

          let mappedVar = '';
          if (modeSiswa === 'single') {
            if (lowerLabel.includes('nama lengkap') || lowerLabel === 'nama' || lowerLabel.includes('nama siswa')) mappedVar = '{{NAMA_SISWA}}';
            else if (lowerLabel.includes('nipd') && lowerLabel.includes('nisn')) mappedVar = '{{NIPD}} / {{NISN}}';
            else if (lowerLabel.includes('nipd') || lowerLabel === 'nis') mappedVar = '{{NIPD}}';
            else if (lowerLabel.includes('nisn')) mappedVar = '{{NISN}}';
            else if (lowerLabel.includes('kelas') || lowerLabel.includes('jurusan') || lowerLabel.includes('kompetensi')) mappedVar = '{{KELAS}}';
            else if (lowerLabel.includes('tempat') || lowerLabel.includes('ttl') || lowerLabel.includes('lahir')) mappedVar = '{{TTL}}';
            else if (lowerLabel.includes('orang tua') || lowerLabel.includes('ortu') || lowerLabel.includes('wali')) mappedVar = '{{NAMA_ORTU}}';
            else if (lowerLabel.includes('alamat')) mappedVar = '{{ALAMAT}}';
          } else if (modeSiswa === 'single-gukar') {
            if (lowerLabel.includes('nama')) mappedVar = '{{NAMA_GUKAR}}';
            else if (lowerLabel.includes('nip') || lowerLabel.includes('nuptk') || lowerLabel.includes('niy')) mappedVar = '{{NIP_GUKAR}}';
            else if (lowerLabel.includes('jabatan') || lowerLabel.includes('tugas')) mappedVar = '{{JABATAN_GUKAR}}';
            else if (lowerLabel.includes('status')) mappedVar = '{{STATUS_GUKAR}}';
            else if (lowerLabel.includes('tempat') || lowerLabel.includes('ttl') || lowerLabel.includes('lahir')) mappedVar = '{{TTL_GUKAR}}';
            else if (lowerLabel.includes('hp') || lowerLabel.includes('telp') || lowerLabel.includes('wa')) mappedVar = '{{HP_GUKAR}}';
            else if (lowerLabel.includes('alamat')) mappedVar = '{{ALAMAT_GUKAR}}';
          }

          if (mappedVar) {
            cleanedLines.push(`${label} : ${mappedVar}`);
            continue;
          }
          if (isBlankPlaceholder) {
            const key = label.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
            cleanedLines.push(`${label} : {{${key}}}`);
            continue;
          }
        }

        line = line.replace(/\.{4,}|_{4,}/g, '{{ISIAN}}');
        cleanedLines.push(line);
      }

      const body = cleanedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

      return {
        nama: detectedTitle ? detectedTitle.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) : baseName,
        perihal: detectedPerihal || baseName,
        modeSiswa,
        lampiranJudul: modeSiswa.startsWith('multi') ? (detectedTitle || `DAFTAR ${baseName.toUpperCase()}`) : '',
        body
      };
    }

    function insertPlaceholderToEditor(tag) {
      if (currentTemplateEditorMode === 'visual') {
        const visualEl = document.getElementById('tpl-visual-editor');
        visualEl.focus();
        document.execCommand('insertText', false, tag);
        syncVisualToBody();
        updateSmartTemplateSuggestions();
        return;
      }
      const textarea = document.getElementById('tpl-body');
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;
      textarea.value = text.substring(0, start) + tag + text.substring(end);
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + tag.length;
      updateSmartTemplateSuggestions();
    }

    function saveTemplateForm(e) {
      e.preventDefault();
      if (currentTemplateEditorMode === 'visual') {
        syncVisualToBody();
      }
      const bodyVal = document.getElementById('tpl-body').value;
      if (!bodyVal.trim()) {
        showToast('Isi redaksi surat tidak boleh kosong.', 'error');
        return;
      }
      const id = document.getElementById('tpl-id').value;
      const data = {
        id: id || 'tpl-' + Date.now(),
        nama: document.getElementById('tpl-nama').value.trim(),
        nomorFormat: document.getElementById('tpl-nomor-format').value.trim(),
        perihal: document.getElementById('tpl-perihal').value.trim(),
        modeSiswa: document.getElementById('tpl-mode-siswa').value,
        lampiranJudul: document.getElementById('tpl-lampiran-judul').value.trim(),
        body: bodyVal
      };

      if (id) {
        const idx = appState.templates.findIndex(t => t.id === id);
        if (idx !== -1) appState.templates[idx] = data;
        showToast('Template surat berhasil diperbarui.');
      } else {
        appState.templates.push(data);
        showToast('Template surat baru berhasil ditambahkan.');
      }

      persistState();
      closeTemplateModal();
      renderTemplateList();
      populateTemplateDropdown();
    }

    function deleteTemplate(id) {
      if (appState.templates.length <= 1) {
        showToast('Minimal harus ada 1 template surat tersisa.', 'error');
        return;
      }
      showConfirm('Hapus Template Surat?', 'Template yang dihapus tidak dapat dikembalikan.', () => {
        if (id === 'tpl-sppd-lengkap') {
          localStorage.setItem('ep_smk_assalaam_sppd_deleted_v1', '1');
        }
        appState.templates = appState.templates.filter(t => t.id !== id);
        if (appState.selectedTemplateId === id) {
          appState.selectedTemplateId = appState.templates[0].id;
        }
        persistState();
        renderTemplateList();
        populateTemplateDropdown();
        showToast('Template berhasil dihapus.');
      });
    }

    // ==========================================
    // 9. TAB 3: DATA MASTER SISWA
    // ==========================================
    function renderMasterSiswaTable() {
      const tbody = document.getElementById('master-siswa-tbody');
      const filterKelasSel = document.getElementById('filter-master-kelas');

      const currentKelas = filterKelasSel.value;
      const classes = [...new Set(appState.students.map(s => s.kelas))].sort();
      filterKelasSel.innerHTML = `<option value="">Semua Kelas (${appState.students.length})</option>` +
        classes.map(c => `<option value="${c}">${c}</option>`).join('');
      if (classes.includes(currentKelas)) filterKelasSel.value = currentKelas;

      const kw = document.getElementById('search-master-siswa').value.toLowerCase().trim();
      const kelasFilter = filterKelasSel.value;

      const filtered = appState.students
        .filter(s => {
          const matchKelas = !kelasFilter || s.kelas === kelasFilter;
          const matchKw = !kw || s.nama.toLowerCase().includes(kw) || s.nipd.includes(kw) || s.nisn.includes(kw);
          return matchKelas && matchKw;
        })
        .sort((a, b) => (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="py-8 text-center text-slate-400 text-sm">Tidak ada data siswa yang ditemukan.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((s, idx) => {
        const parts = splitStudentTTL(s);
        const namaUpper = (s.nama || '-').toUpperCase();
        const kelasEYD = formatEYD(s.kelas, true);
        const tempatEYD = formatEYD(parts.tempat);
        const tglFormatted = formatTanggalLahirEYD(parts.tglLahir);
        const alamatEYD = formatEYD(s.alamat);
        const nisnFormatted = formatNISN(s.nisn);
        return `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3 px-4 text-slate-500">${idx + 1}</td>
          <td class="py-3 px-4 font-mono text-xs">
            <span class="font-semibold text-slate-800">${s.nipd || '-'}</span><br/>
            <span class="text-slate-400">${nisnFormatted}</span>
          </td>
          <td class="py-3 px-4 font-semibold text-slate-900">${namaUpper}</td>
          <td class="py-3 px-4 text-center">
            <span class="inline-block w-6 h-6 leading-6 rounded-full text-xs font-bold ${s.jk === 'L' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'}">${s.jk}</span>
          </td>
          <td class="py-3 px-4 whitespace-nowrap">
            <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">${kelasEYD}</span>
          </td>
          <td class="py-3 px-4 text-xs text-slate-700">${tempatEYD}</td>
          <td class="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">${tglFormatted}</td>
          <td class="py-3 px-4 text-xs text-slate-600 max-w-xs truncate" title="${alamatEYD.replace(/"/g, '&quot;')}">${alamatEYD}</td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button onclick="openSiswaModal('${s.id}')" class="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition" title="Edit">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteSiswa('${s.id}')" class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Hapus">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        </tr>
      `;
      }).join('');
      lucide.createIcons();
    }

    function splitStudentTTL(s) {
      if (s.tempatLahir || s.tglLahir) {
        return { tempat: s.tempatLahir || '', tglLahir: s.tglLahir || '' };
      }
      const raw = (s.ttl || '').trim();
      const commaIdx = raw.indexOf(',');
      if (commaIdx !== -1) {
        return {
          tempat: raw.substring(0, commaIdx).trim(),
          tglLahir: raw.substring(commaIdx + 1).trim()
        };
      }
      return { tempat: raw, tglLahir: '' };
    }

    function openSiswaModal(id = '') {
      const modal = document.getElementById('siswa-modal');
      if (id) {
        const s = appState.students.find(item => item.id === id);
        if (!s) return;
        const parts = splitStudentTTL(s);
        document.getElementById('siswa-modal-title').textContent = 'Edit Data Siswa';
        document.getElementById('sw-id').value = s.id;
        document.getElementById('sw-nipd').value = String(s.nipd || '');
        document.getElementById('sw-nisn').value = formatNISN(s.nisn);
        document.getElementById('sw-nama').value = s.nama;
        document.getElementById('sw-jk').value = s.jk;
        document.getElementById('sw-kelas').value = s.kelas;
        document.getElementById('sw-tempat').value = parts.tempat;
        document.getElementById('sw-tgl-lahir').value = parts.tglLahir;
        document.getElementById('sw-ortu').value = s.ortu || '';
        document.getElementById('sw-alamat').value = s.alamat || '';
      } else {
        document.getElementById('siswa-modal-title').textContent = 'Tambah Data Siswa';
        document.getElementById('sw-id').value = '';
        document.getElementById('sw-nipd').value = '';
        document.getElementById('sw-nisn').value = '';
        document.getElementById('sw-nama').value = '';
        document.getElementById('sw-jk').value = 'L';
        document.getElementById('sw-kelas').value = '';
        document.getElementById('sw-tempat').value = '';
        document.getElementById('sw-tgl-lahir').value = '';
        document.getElementById('sw-ortu').value = '';
        document.getElementById('sw-alamat').value = '';
      }
      modal.classList.remove('hidden');
    }

    function closeSiswaModal() {
      document.getElementById('siswa-modal').classList.add('hidden');
    }

    function saveSiswaForm(e) {
      e.preventDefault();
      const id = document.getElementById('sw-id').value;
      const tempatLahir = formatEYD(document.getElementById('sw-tempat').value.trim());
      const tglLahir = formatTanggalLahirEYD(document.getElementById('sw-tgl-lahir').value.trim());
      const data = {
        id: id || 'sw-' + Date.now(),
        nipd: document.getElementById('sw-nipd').value.trim(),
        nisn: formatNISN(document.getElementById('sw-nisn').value.trim()),
        nama: document.getElementById('sw-nama').value.trim().toUpperCase(),
        jk: document.getElementById('sw-jk').value,
        kelas: formatEYD(document.getElementById('sw-kelas').value.trim(), true),
        tempatLahir,
        tglLahir,
        ttl: [tempatLahir, tglLahir].filter(v => v && v !== '-').join(', '),
        ortu: formatEYD(document.getElementById('sw-ortu').value.trim() || '-'),
        alamat: formatEYD(document.getElementById('sw-alamat').value.trim())
      };

      if (id) {
        const idx = appState.students.findIndex(s => s.id === id);
        if (idx !== -1) appState.students[idx] = data;
        showToast('Data siswa berhasil diperbarui.');
      } else {
        appState.students.unshift(data);
        showToast('Siswa baru berhasil ditambahkan.');
      }

      persistState();
      closeSiswaModal();
      renderMasterSiswaTable();
      populateSingleStudentSelect();
      renderPreview();
    }

    function deleteSiswa(id) {
      showConfirm('Hapus Data Siswa?', 'Data siswa ini akan dihapus dari daftar master.', () => {
        appState.students = appState.students.filter(s => s.id !== id);
        persistState();
        renderMasterSiswaTable();
        showToast('Data siswa dihapus.');
      });
    }

    function deleteAllSiswa() {
      if (appState.students.length === 0) {
        showToast('Data master siswa sudah kosong.', 'warning');
        return;
      }
      showConfirm(
        'Hapus Semua Data Siswa?',
        `Seluruh ${appState.students.length} data siswa akan dihapus permanen dari Data Master Siswa.`,
        () => {
          appState.students = [];
          appState.selectedSingleStudentId = '';
          appState.selectedMultiStudentIds = [];
          appState.multiStudentNotes = {};
          persistState();
          renderMasterSiswaTable();
          populateSingleStudentSelect();
          renderPreview();
          showToast('Semua data siswa berhasil dihapus.');
        }
      );
    }

    function openImportSiswaModal() {
      document.getElementById('import-paste-area').value = '';
      document.getElementById('import-siswa-modal').classList.remove('hidden');
    }

    function closeImportSiswaModal() {
      document.getElementById('import-siswa-modal').classList.add('hidden');
    }

    function downloadTemplateSiswaExcel() {
      if (typeof XLSX === 'undefined') {
        showToast('Library Excel belum termuat. Periksa koneksi internet.', 'error');
        return;
      }
      const rows = [
        ['NIPD', 'NISN', 'NAMA LENGKAP', 'L/P', 'KELAS', 'TEMPAT LAHIR', 'TANGGAL LAHIR', 'ALAMAT'],
        ['242510001', '0081234567', 'Contoh Nama Siswa', 'L', 'XII RPL 1', 'Bandung', '14 Mei 2008', 'Jl. Situtarate Kab. Bandung']
      ];
      const ws = XLSX.utils.aoa_to_sheet(rows);
      if (ws['A2']) { ws['A2'].t = 's'; ws['A2'].z = '@'; }
      if (ws['B2']) { ws['B2'].t = 's'; ws['B2'].z = '@'; }
      ws['!cols'] = [
        { wch: 14, z: '@' }, { wch: 14, z: '@' }, { wch: 28 }, { wch: 6 },
        { wch: 14 }, { wch: 16 }, { wch: 18 }, { wch: 36 }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Siswa');
      XLSX.writeFile(wb, 'Template_Data_Siswa_SMK_Assalaam.xlsx');
      showToast('Template Excel siswa berhasil diunduh!');
    }

    function insertImportedStudentRows(rows) {
      let addedCount = 0;
      rows.forEach((cols, idx) => {
        const clean = cols.map(c => String(c ?? '').trim());
        if (clean.length < 3 || !clean[2]) return;
        if (idx === 0 && (clean[0].toLowerCase().includes('nipd') || clean[2].toLowerCase().includes('nama'))) {
          return;
        }
        const tempatLahir = formatEYD(clean[5] || '-');
        const tglLahir = formatTanggalLahirEYD(clean[6] || '-');
        const alamat = formatEYD(clean.length >= 9 ? (clean[8] || '-') : (clean[7] || '-'));
        const ortu = formatEYD(clean.length >= 9 ? (clean[7] || '-') : '-');

        appState.students.unshift({
          id: 'sw-' + Date.now() + '-' + idx,
          nipd: clean[0] || '-',
          nisn: formatNISN(clean[1] || '-'),
          nama: clean[2].toUpperCase(),
          jk: (clean[3] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L',
          kelas: formatEYD(clean[4] || 'X Umum', true),
          tempatLahir,
          tglLahir,
          ttl: [tempatLahir, tglLahir].filter(v => v && v !== '-').join(', ') || '-',
          ortu,
          alamat
        });
        addedCount++;
      });
      return addedCount;
    }

    async function handleImportSiswaExcelFile(event) {
      const file = event.target.files[0];
      if (!file) return;
      if (typeof XLSX === 'undefined') {
        showToast('Library Excel belum termuat. Periksa koneksi internet.', 'error');
        event.target.value = '';
        return;
      }
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, raw: false, defval: '' });
        const addedCount = insertImportedStudentRows(rows);
        if (addedCount > 0) {
          persistState();
          closeImportSiswaModal();
          renderMasterSiswaTable();
          showToast(`Berhasil mengimpor ${addedCount} data siswa dari file Excel!`);
        } else {
          showToast('Tidak ada baris siswa yang valid di file Excel tersebut.', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Gagal membaca file Excel. Pastikan format .xlsx, .xls, atau .csv valid.', 'error');
      } finally {
        event.target.value = '';
      }
    }

    function processImportSiswa() {
      const raw = document.getElementById('import-paste-area').value.trim();
      if (!raw) {
        showToast('Pilih file Excel atau tempelkan data terlebih dahulu.', 'error');
        return;
      }

      const rows = raw.split('\n').map(line => line.split('\t'));
      const addedCount = insertImportedStudentRows(rows);

      if (addedCount > 0) {
        persistState();
        closeImportSiswaModal();
        renderMasterSiswaTable();
        showToast(`Berhasil mengimpor ${addedCount} data siswa baru!`);
      } else {
        showToast('Format kolom tidak dikenali. Pastikan menggunakan pemisah Tab dari Excel.', 'error');
      }
    }

    // ==========================================
    // 9B. TAB 3B: DATA MASTER GUKAR (GURU & KARYAWAN)
    // ==========================================
    function renderMasterGukarTable() {
      const tbody = document.getElementById('master-gukar-tbody');
      const filterStatusSel = document.getElementById('filter-master-gukar-status');

      const currentStatus = filterStatusSel.value;
      const statuses = [...new Set(appState.gukar.map(g => g.status).filter(Boolean))].sort();
      filterStatusSel.innerHTML = `<option value="">Semua Status (${appState.gukar.length})</option>` +
        statuses.map(st => `<option value="${st}">${st}</option>`).join('');
      if (statuses.includes(currentStatus)) filterStatusSel.value = currentStatus;

      const kw = document.getElementById('search-master-gukar').value.toLowerCase().trim();
      const statusFilter = filterStatusSel.value;

      const filtered = appState.gukar
        .filter(g => {
          const matchStatus = !statusFilter || g.status === statusFilter;
          const matchKw = !kw || g.nama.toLowerCase().includes(kw) || g.nip.toLowerCase().includes(kw) || g.jabatan.toLowerCase().includes(kw);
          return matchStatus && matchKw;
        })
        .sort((a, b) => (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="16" class="py-8 text-center text-slate-400 text-sm">Belum ada data guru & karyawan. Klik "Tambah Gukar" atau "Impor Excel".</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((g, idx) => {
        const nuptkVal = String(g.nuptk || g.nip || '').trim() || '-';
        const tempatVal = formatEYD(g.tempatLahir || (g.ttl ? g.ttl.split(',')[0] : '') || '-');
        const tglVal = formatTanggalLahirEYD(g.tglLahir || (g.ttl && g.ttl.includes(',') ? g.ttl.split(',').slice(1).join(',') : '') || '-');
        const jenisPtkVal = formatEYD(g.jenisPtk || g.jabatan || '-');
        const alamatJln = formatEYD(g.alamatJalan || g.alamat || '-');
        return `
        <tr class="hover:bg-slate-50/80 transition whitespace-nowrap">
          <td class="py-3 px-3 text-slate-500">${idx + 1}</td>
          <td class="py-3 px-3 font-semibold text-slate-900">${formatNamaDanGelarEYD(g.nama)}</td>
          <td class="py-3 px-3 font-mono text-xs text-slate-700">${nuptkVal}</td>
          <td class="py-3 px-3 text-center">
            <span class="inline-block w-6 h-6 leading-6 rounded-full text-xs font-bold ${g.jk === 'P' ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800'}">${g.jk || 'L'}</span>
          </td>
          <td class="py-3 px-3 text-xs text-slate-700">${tempatVal}</td>
          <td class="py-3 px-3 text-xs text-slate-700">${tglVal}</td>
          <td class="py-3 px-3 text-xs">
            <span class="text-xs font-semibold px-2 py-0.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">${g.status || '-'}</span>
          </td>
          <td class="py-3 px-3 text-xs text-slate-700">${jenisPtkVal}</td>
          <td class="py-3 px-3 text-xs text-slate-700">${formatEYD(g.agama || '-')}</td>
          <td class="py-3 px-3 text-xs text-slate-600 max-w-[200px] truncate" title="${alamatJln.replace(/"/g, '&quot;')}">${alamatJln}</td>
          <td class="py-3 px-3 text-xs text-slate-600 text-center">${g.rt || '-'}</td>
          <td class="py-3 px-3 text-xs text-slate-600 text-center">${g.rw || '-'}</td>
          <td class="py-3 px-3 text-xs text-slate-700">${formatEYD(g.desa || '-')}</td>
          <td class="py-3 px-3 text-xs text-slate-700">${formatEYD(g.kecamatan || '-')}</td>
          <td class="py-3 px-3 font-mono text-xs text-slate-600">${g.kodePos || '-'}</td>
          <td class="py-3 px-3 text-right">
            <button onclick="openGukarModal('${g.id}')" class="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition" title="Edit">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteGukar('${g.id}')" class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Hapus">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        </tr>
      `;
      }).join('');
      lucide.createIcons();
    }

    function openGukarModal(id = '') {
      const modal = document.getElementById('gukar-modal');
      if (id) {
        const g = appState.gukar.find(item => item.id === id);
        if (!g) return;
        document.getElementById('gukar-modal-title').textContent = 'Edit Data Gukar';
        document.getElementById('gk-id').value = g.id;
        document.getElementById('gk-nip').value = g.nip;
        document.getElementById('gk-status').value = g.status;
        document.getElementById('gk-nama').value = g.nama;
        document.getElementById('gk-jk').value = g.jk;
        document.getElementById('gk-jabatan').value = g.jabatan;
        document.getElementById('gk-ttl').value = g.ttl || '';
        document.getElementById('gk-telepon').value = g.telepon || '';
        document.getElementById('gk-alamat').value = g.alamat || '';
      } else {
        document.getElementById('gukar-modal-title').textContent = 'Tambah Data Gukar';
        document.getElementById('gk-id').value = '';
        document.getElementById('gk-nip').value = '';
        document.getElementById('gk-status').value = 'GTY';
        document.getElementById('gk-nama').value = '';
        document.getElementById('gk-jk').value = 'L';
        document.getElementById('gk-jabatan').value = '';
        document.getElementById('gk-ttl').value = '';
        document.getElementById('gk-telepon').value = '';
        document.getElementById('gk-alamat').value = '';
      }
      modal.classList.remove('hidden');
    }

    function closeGukarModal() {
      document.getElementById('gukar-modal').classList.add('hidden');
    }

    function saveGukarForm(e) {
      e.preventDefault();
      const id = document.getElementById('gk-id').value;
      const data = {
        id: id || 'gk-' + Date.now(),
        nip: document.getElementById('gk-nip').value.trim(),
        status: document.getElementById('gk-status').value.trim().toUpperCase(),
        nama: formatNamaDanGelarEYD(document.getElementById('gk-nama').value.trim()),
        jk: document.getElementById('gk-jk').value,
        jabatan: formatEYD(document.getElementById('gk-jabatan').value.trim()),
        ttl: formatEYD(document.getElementById('gk-ttl').value.trim()),
        telepon: document.getElementById('gk-telepon').value.trim(),
        alamat: formatEYD(document.getElementById('gk-alamat').value.trim())
      };

      if (id) {
        const idx = appState.gukar.findIndex(g => g.id === id);
        if (idx !== -1) appState.gukar[idx] = data;
        showToast('Data gukar berhasil diperbarui.');
      } else {
        appState.gukar.unshift(data);
        showToast('Data gukar baru berhasil ditambahkan.');
      }

      persistState();
      closeGukarModal();
      renderMasterGukarTable();
    }

    function deleteGukar(id) {
      showConfirm('Hapus Data Gukar?', 'Data guru/karyawan ini akan dihapus dari daftar master.', () => {
        appState.gukar = appState.gukar.filter(g => g.id !== id);
        persistState();
        renderMasterGukarTable();
        showToast('Data gukar dihapus.');
      });
    }

    function deleteAllGukar() {
      if (appState.gukar.length === 0) {
        showToast('Data master gukar sudah kosong.', 'warning');
        return;
      }
      showConfirm(
        'Hapus Semua Data Gukar?',
        `Seluruh ${appState.gukar.length} data guru & karyawan akan dihapus permanen dari Data Master Gukar.`,
        () => {
          appState.gukar = [];
          appState.selectedSingleGukarId = '';
          appState.selectedMultiGukarIds = [];
          appState.multiGukarNotes = {};
          persistState();
          renderMasterGukarTable();
          renderPreview();
          showToast('Semua data gukar berhasil dihapus.');
        }
      );
    }

    function openImportGukarModal() {
      document.getElementById('import-gukar-paste-area').value = '';
      document.getElementById('import-gukar-modal').classList.remove('hidden');
    }

    function closeImportGukarModal() {
      document.getElementById('import-gukar-modal').classList.add('hidden');
    }

    function downloadTemplateGukarExcel() {
      if (typeof XLSX === 'undefined') {
        showToast('Library Excel belum termuat. Periksa koneksi internet.', 'error');
        return;
      }
      const rows = [
        ['No', 'Nama', 'NUPTK', 'JK', 'Tempat Lahir', 'Tanggal Lahir', 'Status Kepegawaian', 'Jenis PTK', 'Agama', 'Alamat Jalan', 'RT', 'RW', 'Desa/Kelurahan', 'Kecamatan', 'Kode Pos'],
        [1, 'Abdul Rohman Firdaus, S.T.', '3255775676130043', 'L', 'Bandung', '23 September 1997', 'GTY/PTY', 'Guru', 'Islam', 'Kp. Sindang Palay', '', '', 'Cangkuang Kulon', 'Kec. Dayeuhkolot', '']
      ];
      const ws = XLSX.utils.aoa_to_sheet(rows);
      if (ws['C2']) { ws['C2'].t = 's'; ws['C2'].z = '@'; }
      if (ws['O2']) { ws['O2'].t = 's'; ws['O2'].z = '@'; }
      ws['!cols'] = [
        { wch: 5 }, { wch: 30 }, { wch: 20, z: '@' }, { wch: 5 }, { wch: 15 },
        { wch: 18 }, { wch: 18 }, { wch: 12 }, { wch: 10 }, { wch: 28 },
        { wch: 5 }, { wch: 5 }, { wch: 18 }, { wch: 20 }, { wch: 10, z: '@' }
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Daftar guru');
      XLSX.writeFile(wb, 'Template_Data_Gukar_SMK_Assalaam.xlsx');
      showToast('Template Excel Gukar berhasil diunduh!');
    }

    function insertImportedGukarRows(rows) {
      let addedCount = 0;
      rows.forEach((cols, idx) => {
        const clean = cols.map(c => String(c ?? '').trim());
        if (clean.length === 0) return;
        const firstLower = clean[0].toLowerCase();
        const secondLower = (clean[1] || '').toLowerCase();
        if (idx === 0 && (firstLower === 'no' || firstLower.includes('nama') || secondLower === 'nama')) {
          return;
        }

        if (clean.length >= 6 && clean[1]) {
          const tempatLahir = formatEYD(clean[4] || '-');
          const tglLahir = formatTanggalLahirEYD(clean[5] || '-');
          const alamatJalan = formatEYD(clean[9] || '-');
          const desa = formatEYD(clean[12] || '');
          const kecamatan = formatEYD(clean[13] || '');
          const nuptk = clean[2] || '-';
          const jenisPtk = formatEYD(clean[7] || 'Guru');
          appState.gukar.unshift({
            id: 'gk-' + Date.now() + '-' + idx,
            nama: formatNamaDanGelarEYD(clean[1]),
            nuptk,
            nip: nuptk,
            jk: (clean[3] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L',
            tempatLahir,
            tglLahir,
            ttl: [tempatLahir, tglLahir].filter(v => v && v !== '-').join(', '),
            status: clean[6] || 'GTY/PTY',
            jenisPtk,
            jabatan: jenisPtk,
            agama: formatEYD(clean[8] || 'Islam'),
            alamatJalan,
            rt: clean[10] || '',
            rw: clean[11] || '',
            desa,
            kecamatan,
            kodePos: clean[14] || '',
            alamat: [alamatJalan, desa, kecamatan].filter(v => v && v !== '-').join(', ') || '-'
          });
          addedCount++;
        } else if (clean.length <= 3 && clean[0]) {
          appState.gukar.unshift({
            id: 'gk-' + Date.now() + '-' + idx,
            nip: '-',
            nuptk: '-',
            nama: formatNamaDanGelarEYD(clean[0]),
            jk: 'L',
            jabatan: formatEYD(clean[1] || 'Guru'),
            jenisPtk: formatEYD(clean[1] || 'Guru'),
            status: 'GTY/PTY',
            ttl: '-',
            telepon: '-',
            alamat: '-'
          });
          addedCount++;
        }
      });
      return addedCount;
    }

    async function handleImportGukarExcelFile(event) {
      const file = event.target.files[0];
      if (!file) return;
      if (typeof XLSX === 'undefined') {
        showToast('Library Excel belum termuat. Periksa koneksi internet.', 'error');
        event.target.value = '';
        return;
      }
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, raw: false, defval: '' });
        const addedCount = insertImportedGukarRows(rows);
        if (addedCount > 0) {
          persistState();
          closeImportGukarModal();
          renderMasterGukarTable();
          showToast(`Berhasil mengimpor ${addedCount} data gukar dari file Excel!`);
        } else {
          showToast('Tidak ada baris gukar yang valid di file Excel tersebut.', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Gagal membaca file Excel. Pastikan format .xlsx, .xls, atau .csv valid.', 'error');
      } finally {
        event.target.value = '';
      }
    }

    function processImportGukar() {
      const raw = document.getElementById('import-gukar-paste-area').value.trim();
      if (!raw) {
        showToast('Pilih file Excel atau tempelkan data terlebih dahulu.', 'error');
        return;
      }

      const rows = raw.split('\n').map(line => line.split('\t'));
      const addedCount = insertImportedGukarRows(rows);

      if (addedCount > 0) {
        persistState();
        closeImportGukarModal();
        renderMasterGukarTable();
        showToast(`Berhasil mengimpor ${addedCount} data gukar baru!`);
      } else {
        showToast('Format kolom tidak dikenali. Pastikan menggunakan pemisah Tab dari Excel.', 'error');
      }
    }
