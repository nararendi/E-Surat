    // ==========================================
    // 10. TAB 4: ARSIP SURAT KELUAR & CETAK ULANG
    // ==========================================
    function renderArsipTable() {
      const tbody = document.getElementById('arsip-tbody');
      const kw = document.getElementById('search-arsip').value.toLowerCase().trim();

      const filtered = appState.archive.filter(a =>
        !kw ||
        a.nomorSurat.toLowerCase().includes(kw) ||
        a.jenisSurat.toLowerCase().includes(kw) ||
        a.perihal.toLowerCase().includes(kw)
      );

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-slate-400 text-sm">Belum ada arsip surat keluar. Klik "Simpan ke Arsip & Cetak" pada menu Buat Surat untuk mencatat riwayat.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((a, idx) => {
        if (!a.id) a.id = `arc-auto-${idx}-${Date.now()}`;
        const safeId = String(a.id).replace(/'/g, "\\'");
        let lampiranInfo = '-';
        if (a.modeSiswa === 'single') {
          const st = appState.students.find(s => s.id === a.selectedSingleStudentId);
          lampiranInfo = st ? `<span class="text-xs font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">${st.nama}</span>` : '1 Siswa';
        } else if (a.modeSiswa === 'multi') {
          lampiranInfo = `<span class="text-xs font-semibold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full">${(a.selectedMultiStudentIds || []).length} Siswa Lampiran</span>`;
        } else if (a.modeSiswa === 'single-gukar') {
          const gk = appState.gukar.find(g => g.id === a.selectedSingleGukarId);
          lampiranInfo = gk ? `<span class="text-xs font-medium text-teal-800 bg-teal-50 px-2 py-0.5 rounded">${gk.nama}</span>` : '1 Gukar';
        } else if (a.modeSiswa === 'multi-gukar') {
          lampiranInfo = `<span class="text-xs font-semibold text-indigo-800 bg-indigo-50 px-2.5 py-0.5 rounded-full">${(a.selectedMultiGukarIds || []).length} Gukar Lampiran</span>`;
        }

        return `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="py-3.5 px-4 font-mono text-xs font-bold text-emerald-900">${a.nomorSurat}</td>
            <td class="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">${formatIndonesianDate(a.tanggalSurat)}</td>
            <td class="py-3.5 px-4 font-semibold text-slate-800 text-xs">${a.jenisSurat}</td>
            <td class="py-3.5 px-4 text-xs text-slate-600">${a.perihal}</td>
            <td class="py-3.5 px-4 text-center">${lampiranInfo}</td>
            <td class="py-3.5 px-4 text-right whitespace-nowrap">
              <button onclick="viewArchiveLetter('${safeId}')" class="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-700 text-blue-800 hover:text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-blue-200 transition mr-1" title="Lihat Surat (A4 • 100%)">
                <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                <span>Lihat Surat</span>
              </button>
              <button onclick="reprintArchive('${safeId}')" class="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-700 text-emerald-800 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-200 transition mr-1">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                <span>Cetak Ulang</span>
              </button>
              <button onclick="deleteArchive('${safeId}')" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Hapus Arsip">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </td>
          </tr>
        `;
      }).join('');
      lucide.createIcons();
    }

    function loadArchiveToEditor(archiveId) {
      const item = appState.archive.find(a => String(a.id) === String(archiveId));
      if (!item) {
        showToast('Data arsip tidak ditemukan.', 'error');
        return null;
      }

      const matchedTpl = appState.templates.find(t => String(t.id) === String(item.templateId))
        || appState.templates.find(t => t.nama === item.jenisSurat);
      if (!matchedTpl) {
        showToast('Template asli dari arsip ini sudah dihapus.', 'error');
        return null;
      }

      appState.isReprintMode = true;
      appState.selectedTemplateId = matchedTpl.id;
      appState.selectedSingleStudentId = item.selectedSingleStudentId || '';
      appState.selectedMultiStudentIds = Array.isArray(item.selectedMultiStudentIds) ? [...item.selectedMultiStudentIds] : [];
      appState.multiStudentNotes = (item.multiStudentNotes && typeof item.multiStudentNotes === 'object') ? { ...item.multiStudentNotes } : {};
      appState.selectedSingleGukarId = item.selectedSingleGukarId || '';
      appState.selectedMultiGukarIds = Array.isArray(item.selectedMultiGukarIds) ? [...item.selectedMultiGukarIds] : [];
      appState.multiGukarNotes = (item.multiGukarNotes && typeof item.multiGukarNotes === 'object') ? { ...item.multiGukarNotes } : {};
      appState.fieldValues = (item.fieldValues && typeof item.fieldValues === 'object') ? { ...item.fieldValues } : {};

      populateTemplateDropdown();
      document.getElementById('select-template').value = matchedTpl.id;
      document.getElementById('input-nomor-surat').value = item.nomorSurat || '';
      document.getElementById('input-tanggal-surat').value = normalizeToISODate(item.tanggalSurat);
      document.getElementById('input-perihal').value = item.perihal || matchedTpl.perihal || '';
      document.getElementById('input-lampiran-header').value = item.lampiranHeader || '-';

      document.getElementById('reprint-badge').classList.remove('hidden');
      document.getElementById('btn-save-print-label').textContent = 'Cetak Ulang Dokumen';

      handleTemplateChange(true);
      return item;
    }

    function viewArchiveLetter(archiveId) {
      try {
        const item = loadArchiveToEditor(archiveId);
        if (!item) return;

        setPreviewPaper('A4');
        setPreviewZoom('100');
        openPreviewModal();
      } catch (err) {
        console.error('Gagal membuka Lihat Surat:', err);
        showToast(`Gagal membuka pratinjau surat: ${err.message || err}`, 'error');
      }
    }

    function reprintArchive(archiveId) {
      const item = loadArchiveToEditor(archiveId);
      if (!item) return;

      switchTab('buat-surat');
      showToast(`Memuat arsip ${item.nomorSurat} dalam Mode Cetak Ulang.`, 'warning');
    }

    function deleteArchive(id) {
      showConfirm('Hapus Riwayat Arsip?', 'Catatan surat keluar ini akan dihapus dari daftar arsip.', () => {
        const targetItem = appState.archive.find(a => String(a.id) === String(id));
        let deletedSeq = null;
        if (targetItem) {
          const tpl = appState.templates.find(t => String(t.id) === String(targetItem.templateId));
          deletedSeq = extractSeqFromNomorSurat(targetItem.nomorSurat, tpl ? tpl.nomorFormat : '');
        }

        appState.archive = appState.archive.filter(a => String(a.id) !== String(id));
        localStorage.removeItem('ep_smk_assalaam_seq_manual_v1');

        const maxArc = getHighestArchiveSeq(appState.archive);
        const nextSeq = (deletedSeq !== null && deletedSeq > 0)
          ? deletedSeq
          : (maxArc > 0 ? maxArc + 1 : 1);
        appState.settings.nextSeq = nextSeq;

        persistState();
        renderArsipTable();

        if (!appState.isReprintMode) {
          const activeTpl = appState.templates.find(t => t.id === appState.selectedTemplateId);
          const dateVal = document.getElementById('input-tanggal-surat')?.value;
          const nomorInput = document.getElementById('input-nomor-surat');
          if (activeTpl && nomorInput) {
            nomorInput.value = generateNomorSurat(activeTpl.nomorFormat, nextSeq, dateVal);
            renderPreview();
          }
        }

        showToast(`Riwayat arsip dihapus. Nomor surat otomatis diatur ke ${padSequence(nextSeq)}.`);
      });
    }

    function openEditNextSeqModal() {
      document.getElementById('input-edit-next-seq').value = Number(appState.settings.nextSeq) || 1;
      updateSeqModalPreview();
      document.getElementById('seq-modal').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeEditNextSeqModal() {
      document.getElementById('seq-modal').classList.add('hidden');
    }

    function updateSeqModalPreview() {
      const seqVal = parseInt(document.getElementById('input-edit-next-seq').value, 10) || 1;
      const tpl = appState.templates.find(t => t.id === appState.selectedTemplateId) || appState.templates[0];
      const dateVal = document.getElementById('input-tanggal-surat')?.value || new Date().toISOString().split('T')[0];
      const formatStr = tpl ? tpl.nomorFormat : '421.5/{NO}/SMK-AS/{BLN_ROMAWI}/{TAHUN}';
      document.getElementById('seq-modal-preview').textContent = generateNomorSurat(formatStr, seqVal, dateVal);
    }

    function resetSeqToOne() {
      document.getElementById('input-edit-next-seq').value = 1;
      updateSeqModalPreview();
    }

    function applyNextSeq(newSeq, isManual = true) {
      const seqNum = Math.max(1, parseInt(newSeq, 10) || 1);
      if (isManual) {
        localStorage.setItem('ep_smk_assalaam_seq_manual_v1', '1');
      }
      appState.settings.nextSeq = seqNum;
      persistState();

      if (!appState.isReprintMode) {
        const tpl = appState.templates.find(t => t.id === appState.selectedTemplateId);
        const dateVal = document.getElementById('input-tanggal-surat').value;
        if (tpl) {
          document.getElementById('input-nomor-surat').value = generateNomorSurat(tpl.nomorFormat, seqNum, dateVal);
          renderPreview();
        }
      }
    }

    function saveNextSeqForm(e) {
      e.preventDefault();
      const val = parseInt(document.getElementById('input-edit-next-seq').value, 10) || 1;
      applyNextSeq(val);
      closeEditNextSeqModal();
      showToast(`No. urut surat berikutnya diatur ke ${padSequence(val)}.`);
    }

    function openEditArchiveModal(archiveId) {
      const item = appState.archive.find(a => a.id === archiveId);
      if (!item) return;
      document.getElementById('edit-arc-id').value = item.id;
      document.getElementById('edit-arc-nomor').value = item.nomorSurat;
      document.getElementById('edit-arc-tanggal').value = item.tanggalSurat;
      document.getElementById('edit-arc-perihal').value = item.perihal;
      document.getElementById('edit-arc-continue-seq').checked = false;
      document.getElementById('archive-edit-modal').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeEditArchiveModal() {
      document.getElementById('archive-edit-modal').classList.add('hidden');
    }

    function saveEditArchiveForm(e) {
      e.preventDefault();
      const id = document.getElementById('edit-arc-id').value;
      const idx = appState.archive.findIndex(a => a.id === id);
      if (idx === -1) return;

      const newNomor = document.getElementById('edit-arc-nomor').value.trim();
      const newTanggal = document.getElementById('edit-arc-tanggal').value;
      const newPerihal = document.getElementById('edit-arc-perihal').value.trim();
      const continueSeq = document.getElementById('edit-arc-continue-seq').checked;

      appState.archive[idx] = {
        ...appState.archive[idx],
        nomorSurat: newNomor,
        tanggalSurat: newTanggal,
        perihal: newPerihal
      };

      if (continueSeq) {
        const tpl = appState.templates.find(t => t.id === appState.archive[idx].templateId);
        const extracted = extractSeqFromNomorSurat(newNomor, tpl ? tpl.nomorFormat : '');
        if (extracted !== null) {
          applyNextSeq(extracted + 1);
          showToast(`Arsip diperbarui & nomor otomatis dilanjutkan ke ${padSequence(extracted + 1)}.`);
        } else {
          persistState();
          showToast('Arsip diperbarui, namun angka urut tidak terdeteksi otomatis.', 'warning');
        }
      } else {
        persistState();
        showToast('Data arsip surat berhasil diperbarui.');
      }

      closeEditArchiveModal();
      renderArsipTable();
    }

    // ==========================================
    // 11. TAB 5: PENGATURAN KOP & TTD
    // ==========================================
    let tempUploadedAssets = {
      logoDataUrl: '',
      ttdDataUrl: ''
    };

    function renderSettingsAssetPreviews() {
      const logoBox = document.getElementById('logo-preview-box');
      const resetLogoBtn = document.getElementById('btn-reset-logo');
      if (tempUploadedAssets.logoDataUrl) {
        logoBox.innerHTML = `<img src="${tempUploadedAssets.logoDataUrl}" alt="Preview Logo" class="max-w-full max-h-full object-contain" />`;
        resetLogoBtn.classList.remove('hidden');
      } else {
        logoBox.innerHTML = getDefaultLogoSVG(56);
        resetLogoBtn.classList.add('hidden');
      }

      const ttdBox = document.getElementById('ttd-preview-box');
      const resetTtdBtn = document.getElementById('btn-reset-ttd');
      const toggleTtdBtn = document.getElementById('btn-toggle-ttd-active');
      const isTtdEnabled = document.getElementById('cfg-ttd-mode').value === 'digital';
      if (tempUploadedAssets.ttdDataUrl) {
        ttdBox.innerHTML = `<img src="${tempUploadedAssets.ttdDataUrl}" alt="Preview TTD" class="max-w-full max-h-full object-contain ${isTtdEnabled ? '' : 'opacity-35 grayscale'}" />`;
        resetTtdBtn.classList.remove('hidden');
        if (toggleTtdBtn) {
          toggleTtdBtn.classList.remove('hidden');
          const dot = document.getElementById('ttd-active-dot');
          const lbl = document.getElementById('ttd-active-label');
          if (isTtdEnabled) {
            toggleTtdBtn.className = 'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 transition cursor-pointer';
            dot.className = 'w-2 h-2 rounded-full bg-emerald-600';
            lbl.textContent = 'TTD Aktif (Enable)';
          } else {
            toggleTtdBtn.className = 'inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200 transition cursor-pointer';
            dot.className = 'w-2 h-2 rounded-full bg-slate-400';
            lbl.textContent = 'TTD Nonaktif (Disable)';
          }
        }
      } else {
        ttdBox.innerHTML = `<span class="text-[11px] text-slate-400 text-center leading-tight">Belum ada TTD (Kosong)</span>`;
        resetTtdBtn.classList.add('hidden');
        if (toggleTtdBtn) toggleTtdBtn.classList.add('hidden');
      }
      lucide.createIcons();
    }

    function toggleTtdActiveStatus() {
      const modeSel = document.getElementById('cfg-ttd-mode');
      const nextMode = modeSel.value === 'digital' ? 'basah' : 'digital';
      modeSel.value = nextMode;
      appState.settings.ttdMode = nextMode;
      appState.settings.ttdDataUrl = tempUploadedAssets.ttdDataUrl;
      persistState();
      toggleTtdUploadPanel();
      renderPreview();
      showToast(nextMode === 'digital' ? 'TTD Digital diaktifkan pada surat.' : 'TTD Digital dinonaktifkan sementara (gambar tetap tersimpan).');
    }

    function updateAssetSliderLabel(type) {
      if (type === 'logo') {
        const val = document.getElementById('cfg-logo-size').value;
        document.getElementById('val-cfg-logo-size').textContent = `${val}px`;
      } else if (type === 'ttd') {
        const val = document.getElementById('cfg-ttd-size').value;
        document.getElementById('val-cfg-ttd-size').textContent = `${val}px`;
      } else if (type === 'ttdOffset') {
        const val = document.getElementById('cfg-ttd-offset').value;
        document.getElementById('val-cfg-ttd-offset').textContent = `${val}px`;
      }
    }

    function toggleTtdUploadPanel() {
      const mode = document.getElementById('cfg-ttd-mode').value;
      const box = document.getElementById('ttd-upload-box');
      if (mode === 'digital') {
        box.classList.remove('opacity-75');
      } else {
        box.classList.add('opacity-75');
      }
      renderSettingsAssetPreviews();
    }

    function handleImageUpload(event, assetType) {
      const file = event.target.files[0];
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        showToast('Ukuran file terlalu besar (maksimal 5MB).', 'error');
        event.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = function(e) {
        const rawDataUrl = e.target.result;

        if (file.type === 'image/svg+xml') {
          if (assetType === 'logo') {
            tempUploadedAssets.logoDataUrl = rawDataUrl;
          } else {
            tempUploadedAssets.ttdDataUrl = rawDataUrl;
          }
          renderSettingsAssetPreviews();
          showToast(`${assetType === 'logo' ? 'Logo' : 'TTD'} SVG berhasil dimuat. Klik Simpan Pengaturan.`);
          return;
        }

        const img = new Image();
        img.onload = function() {
          const maxDim = assetType === 'logo' ? 450 : 600;
          let targetW = img.width;
          let targetH = img.height;

          if (targetW > maxDim || targetH > maxDim) {
            if (targetW > targetH) {
              targetH = Math.round((targetH * maxDim) / targetW);
              targetW = maxDim;
            } else {
              targetW = Math.round((targetW * maxDim) / targetH);
              targetH = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          let optimizedDataUrl = canvas.toDataURL('image/png', 0.9);
          let scaleFactor = 0.8;
          while (optimizedDataUrl.length > 45000 && scaleFactor >= 0.3) {
            const smallCanvas = document.createElement('canvas');
            smallCanvas.width = Math.max(60, Math.round(targetW * scaleFactor));
            smallCanvas.height = Math.max(60, Math.round(targetH * scaleFactor));
            const sCtx = smallCanvas.getContext('2d');
            sCtx.clearRect(0, 0, smallCanvas.width, smallCanvas.height);
            sCtx.drawImage(img, 0, 0, smallCanvas.width, smallCanvas.height);
            optimizedDataUrl = smallCanvas.toDataURL('image/png', 0.85);
            scaleFactor -= 0.15;
          }
          if (assetType === 'logo') {
            tempUploadedAssets.logoDataUrl = optimizedDataUrl;
          } else {
            tempUploadedAssets.ttdDataUrl = optimizedDataUrl;
          }
          renderSettingsAssetPreviews();
          showToast(`${assetType === 'logo' ? 'Logo Kop Surat' : 'Gambar TTD'} siap! Jangan lupa klik Simpan Pengaturan.`);
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    }

    function resetUploadedAsset(assetType) {
      if (assetType === 'logo') {
        tempUploadedAssets.logoDataUrl = '';
        document.getElementById('input-upload-logo').value = '';
        showToast('Logo dikembalikan ke logo bawaan sekolah.', 'warning');
      } else {
        tempUploadedAssets.ttdDataUrl = '';
        document.getElementById('input-upload-ttd').value = '';
        showToast('TTD dihapus (kosong).', 'warning');
      }
      renderSettingsAssetPreviews();
    }

    function populateSettingsForm() {
      const c = appState.settings;
      document.getElementById('cfg-yayasan').value = c.yayasan;
      document.getElementById('cfg-sekolah').value = c.sekolah;
      document.getElementById('cfg-npsn').value = c.npsn || '';
      document.getElementById('cfg-nss').value = c.nss || '';
      document.getElementById('cfg-akreditasi').value = c.akreditasi || '';
      document.getElementById('cfg-subkop').value = c.subkop;
      document.getElementById('cfg-alamat').value = c.alamat;
      document.getElementById('cfg-email').value = c.email || '';
      document.getElementById('cfg-website').value = c.website || '';
      document.getElementById('cfg-kota').value = c.kota;
      document.getElementById('cfg-jabatan').value = c.jabatan;
      document.getElementById('cfg-kepsek').value = c.kepsek;
      document.getElementById('cfg-nip').value = c.nip;
      document.getElementById('cfg-ttd-mode').value = c.ttdMode;
      document.getElementById('cfg-paper').value = c.paperSize;
      document.getElementById('cfg-font').value = c.fontFamily;
      document.getElementById('cfg-seq').value = c.nextSeq;

      tempUploadedAssets.logoDataUrl = c.logoDataUrl || '';
      tempUploadedAssets.ttdDataUrl = c.ttdDataUrl || '';
      document.getElementById('cfg-logo-size').value = c.logoSize || 80;
      document.getElementById('cfg-ttd-size').value = c.ttdSize || 150;
      document.getElementById('cfg-ttd-offset').value = c.ttdOffsetY || 0;

      updateAssetSliderLabel('logo');
      updateAssetSliderLabel('ttd');
      updateAssetSliderLabel('ttdOffset');
      toggleTtdUploadPanel();
      renderSettingsAssetPreviews();
    }

    function saveSettings(e) {
      e.preventDefault();
      try {
        appState.settings = {
          ...appState.settings,
          yayasan: document.getElementById('cfg-yayasan').value.trim(),
          sekolah: document.getElementById('cfg-sekolah').value.trim(),
          npsn: document.getElementById('cfg-npsn').value.trim(),
          nss: document.getElementById('cfg-nss').value.trim(),
          akreditasi: document.getElementById('cfg-akreditasi').value.trim(),
          subkop: document.getElementById('cfg-subkop').value.trim(),
          alamat: document.getElementById('cfg-alamat').value.trim(),
          email: document.getElementById('cfg-email').value.trim(),
          website: document.getElementById('cfg-website').value.trim(),
          kota: document.getElementById('cfg-kota').value.trim(),
          jabatan: document.getElementById('cfg-jabatan').value.trim(),
          kepsek: document.getElementById('cfg-kepsek').value.trim(),
          nip: document.getElementById('cfg-nip').value.trim(),
          ttdMode: document.getElementById('cfg-ttd-mode').value,
          logoDataUrl: tempUploadedAssets.logoDataUrl,
          logoSize: parseInt(document.getElementById('cfg-logo-size').value, 10) || 80,
          ttdDataUrl: tempUploadedAssets.ttdDataUrl,
          ttdSize: parseInt(document.getElementById('cfg-ttd-size').value, 10) || 150,
          ttdOffsetY: parseInt(document.getElementById('cfg-ttd-offset').value, 10) || 0,
          paperSize: document.getElementById('cfg-paper').value,
          fontFamily: document.getElementById('cfg-font').value,
          nextSeq: parseInt(document.getElementById('cfg-seq').value, 10) || 1
        };

        appState.previewPaper = appState.settings.paperSize;
        appState.previewFont = appState.settings.fontFamily;
        updateToolbarButtons();
        persistState();
        renderPreview();
        showToast('Pengaturan kop surat, logo & tanda tangan berhasil disimpan!');
      } catch (err) {
        console.error(err);
        showToast('Gagal menyimpan pengaturan (kapasitas penyimpanan penuh). Coba gunakan gambar yang lebih kecil.', 'error');
      }
    }

    // ==========================================
    // 12. AUTHENTICATION & SETTING APP (USER & NO. SURAT)
    // ==========================================
    function applyAuthView() {
      const loginScreen = document.getElementById('login-screen');
      const appShell = document.getElementById('app-shell');
      if (appState.currentUser) {
        loginScreen.classList.add('hidden');
        appShell.classList.remove('hidden');
        updateSidebarBadges();
      } else {
        appShell.classList.add('hidden');
        loginScreen.classList.remove('hidden');
      }
    }

    function handleLogin(e) {
      e.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const errBox = document.getElementById('login-error');

      const matched = appState.users.find(
        u => u.username.toLowerCase() === username.toLowerCase() && String(u.password) === String(password)
      );

      if (!matched) {
        errBox.textContent = 'Username atau password tidak sesuai.';
        errBox.classList.remove('hidden');
        return;
      }

      errBox.classList.add('hidden');
      appState.currentUser = {
        id: matched.id,
        username: matched.username,
        nama: matched.nama,
        role: matched.role
      };
      saveAuthSession(appState.currentUser);
      document.getElementById('login-password').value = '';
      applyAuthView();
      initBuatSurat();
      showToast(`Selamat datang, ${matched.nama}!`);
    }

    function saveAuthSession(userObj) {
      const serialized = JSON.stringify(userObj);
      try { localStorage.setItem(STORAGE_KEYS.AUTH, serialized); } catch (e) {}
      try { sessionStorage.setItem(STORAGE_KEYS.AUTH, serialized); } catch (e) {}
      try { window.name = 'EP_AUTH:' + serialized; } catch (e) {}
    }

    function clearAuthSession() {
      try { localStorage.removeItem(STORAGE_KEYS.AUTH); } catch (e) {}
      try { sessionStorage.removeItem(STORAGE_KEYS.AUTH); } catch (e) {}
      try { sessionStorage.removeItem('ep_smk_assalaam_tab_v1'); } catch (e) {}
      if (typeof window.name === 'string' && window.name.startsWith('EP_AUTH:')) {
        window.name = '';
      }
    }

    function handleLogout() {
      showConfirm('Keluar dari Aplikasi?', 'Anda akan kembali ke halaman login.', () => {
        appState.currentUser = null;
        clearAuthSession();
        applyAuthView();
      });
    }

    function renderSettingApp() {
      const seq = Number(appState.settings.nextSeq) || 1;
      document.getElementById('setting-app-current-seq').textContent = padSequence(seq);
      document.getElementById('setting-app-next-seq').value = seq;
      updateSettingAppSeqPreview();
      renderUsersTable();
    }

    function updateSettingAppSeqPreview() {
      const seqVal = parseInt(document.getElementById('setting-app-next-seq').value, 10) || 1;
      const tpl = appState.templates.find(t => t.id === appState.selectedTemplateId) || appState.templates[0];
      const dateVal = document.getElementById('input-tanggal-surat')?.value || new Date().toISOString().split('T')[0];
      const formatStr = tpl ? tpl.nomorFormat : '421.5/{NO}/SMK-AS/{BLN_ROMAWI}/{TAHUN}';
      document.getElementById('setting-app-seq-preview').textContent = generateNomorSurat(formatStr, seqVal, dateVal);
    }

    function applySeqFromSettingApp() {
      const val = parseInt(document.getElementById('setting-app-next-seq').value, 10) || 1;
      applyNextSeq(val);
      renderSettingApp();
      showToast(`No. urut surat berikutnya diatur ke ${padSequence(val)}.`);
    }

    function resetSeqFromSettingApp() {
      showConfirm('Reset Nomor Urut Surat ke 001?', 'Penomoran surat berikutnya akan dimulai kembali dari 001.', () => {
        applyNextSeq(1);
        renderSettingApp();
        showToast('Nomor urut surat berhasil di-reset ke 001.');
      });
    }

    function renderUsersTable() {
      const tbody = document.getElementById('setting-users-tbody');
      if (!tbody) return;
      tbody.innerHTML = appState.users.map((u, idx) => `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3 px-4 text-slate-500">${idx + 1}</td>
          <td class="py-3 px-4 font-mono text-xs font-semibold text-emerald-900">${u.username}</td>
          <td class="py-3 px-4 font-medium text-slate-900">${u.nama}</td>
          <td class="py-3 px-4">
            <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">${u.role}</span>
          </td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button onclick="openUserModal('${u.id}')" class="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition" title="Edit User">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteUser('${u.id}')" class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Hapus User">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </td>
        </tr>
      `).join('');
      lucide.createIcons();
    }

    function openUserModal(id = '') {
      const modal = document.getElementById('user-modal');
      const passInput = document.getElementById('usr-password');
      const passHint = document.getElementById('usr-pass-hint');
      if (id) {
        const u = appState.users.find(item => item.id === id);
        if (!u) return;
        document.getElementById('user-modal-title').textContent = 'Edit User';
        document.getElementById('usr-id').value = u.id;
        document.getElementById('usr-username').value = u.username;
        document.getElementById('usr-nama').value = u.nama;
        document.getElementById('usr-role').value = u.role;
        passInput.value = '';
        passInput.required = false;
        passHint.textContent = '(Kosongkan jika tidak diubah)';
      } else {
        document.getElementById('user-modal-title').textContent = 'Tambah User';
        document.getElementById('usr-id').value = '';
        document.getElementById('usr-username').value = '';
        document.getElementById('usr-nama').value = '';
        document.getElementById('usr-role').value = 'Operator TU';
        passInput.value = '';
        passInput.required = true;
        passHint.textContent = '(Wajib diisi)';
      }
      modal.classList.remove('hidden');
      lucide.createIcons();
    }

    function closeUserModal() {
      document.getElementById('user-modal').classList.add('hidden');
    }

    function saveUserForm(e) {
      e.preventDefault();
      const id = document.getElementById('usr-id').value;
      const username = document.getElementById('usr-username').value.trim();
      const nama = document.getElementById('usr-nama').value.trim();
      const role = document.getElementById('usr-role').value;
      const password = document.getElementById('usr-password').value;

      const duplicate = appState.users.some(u => u.username.toLowerCase() === username.toLowerCase() && u.id !== id);
      if (duplicate) {
        showToast('Username sudah digunakan user lain.', 'error');
        return;
      }

      if (id) {
        const idx = appState.users.findIndex(u => u.id === id);
        if (idx === -1) return;
        appState.users[idx] = {
          ...appState.users[idx],
          username,
          nama,
          role,
          password: password ? password : appState.users[idx].password
        };
        if (appState.currentUser && appState.currentUser.id === id) {
          appState.currentUser = { id, username, nama, role };
          saveAuthSession(appState.currentUser);
        }
        showToast('Data user berhasil diperbarui.');
      } else {
        appState.users.push({
          id: 'usr-' + Date.now(),
          username,
          password,
          nama,
          role
        });
        showToast('User baru berhasil ditambahkan.');
      }

      persistState();
      closeUserModal();
      renderUsersTable();
    }

    function deleteUser(id) {
      if (appState.users.length <= 1) {
        showToast('Minimal harus ada 1 user aktif di aplikasi.', 'error');
        return;
      }
      if (appState.currentUser && appState.currentUser.id === id) {
        showToast('Tidak dapat menghapus user yang sedang login.', 'error');
        return;
      }
      showConfirm('Hapus User?', 'Akun ini tidak akan bisa login lagi ke aplikasi.', () => {
        appState.users = appState.users.filter(u => u.id !== id);
        persistState();
        renderUsersTable();
        showToast('User berhasil dihapus.');
      });
    }

    // ==========================================
    // 13. INITIALIZATION
    // ==========================================
    window.addEventListener('DOMContentLoaded', () => {
      loadState();
      applyAuthView();
      updateSidebarBadges();
      initBuatSurat();
      if (appState.currentUser) {
        try {
          const lastTab = sessionStorage.getItem('ep_smk_assalaam_tab_v1');
          if (lastTab && lastTab !== 'buat-surat') switchTab(lastTab);
        } catch (e) {}
      }
      lucide.createIcons();
      syncFromGoogleSheets();

      document.addEventListener('click', (e) => {
        const cb = document.getElementById('single-student-combobox');
        const dd = document.getElementById('single-student-dropdown');
        if (cb && dd && !cb.contains(e.target)) {
          dd.classList.add('hidden');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const previewModal = document.getElementById('preview-modal');
          if (previewModal && !previewModal.classList.contains('hidden')) {
            closePreviewModal();
          }
        }
      });

      window.addEventListener('resize', () => applyPreviewZoom());
    });
