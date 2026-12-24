    // ==========================================
    // 6. LIVE PREVIEW RENDERER (F4 / A4 ENGINE)
    // ==========================================
    function setPreviewPaper(size) {
      appState.previewPaper = size;
      updateToolbarButtons();
      renderPreview();
    }

    function setPreviewFont(font) {
      appState.previewFont = font;
      updateToolbarButtons();
      renderPreview();
    }

    function updateToolbarButtons() {
      const btnF4 = document.getElementById('btn-paper-f4');
      const btnA4 = document.getElementById('btn-paper-a4');
      if (btnF4 && btnA4) {
        btnF4.className = appState.previewPaper === 'F4'
          ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
        btnA4.className = appState.previewPaper === 'A4'
          ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
      }

      const btnTimes = document.getElementById('btn-font-times');
      const btnArial = document.getElementById('btn-font-arial');
      if (btnTimes && btnArial) {
        btnTimes.className = appState.previewFont === 'times'
          ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
        btnArial.className = appState.previewFont === 'arial'
          ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
      }
    }

    function getDefaultLogoSVG(sizePx = 90) {
      return `
        <svg viewBox="0 0 120 100" style="width: ${sizePx}px; height: auto;" class="block mx-auto">
          <path d="M16 58 A36 36 0 0 1 88 58 Z" fill="#fef000"/>
          <text x="10" y="54" font-family="Arial, sans-serif" font-size="20" font-weight="900" fill="#1d4ed8" letter-spacing="-0.5">SMK</text>
          <path d="M68 24 L74 32 L74 56 L62 56 L62 32 Z" fill="#0284c7"/>
          <path d="M68 18 L71 25 L65 25 Z" fill="#0284c7"/>
          <rect x="65" y="36" width="6" height="6" rx="3" fill="#ffffff"/>
          <rect x="65" y="45" width="6" height="7" fill="#ffffff"/>
          <text x="60" y="74" font-family="Arial, sans-serif" font-size="18.5" font-weight="800" fill="#0284c7" text-anchor="middle" letter-spacing="0.4">assalaam</text>
          <text x="60" y="88" font-family="Arial, sans-serif" font-size="7.2" font-weight="700" fill="#1e293b" text-anchor="middle" letter-spacing="0.3">INDUSTRIES EDUCATION BASED</text>
        </svg>
      `;
    }

    function buildKopSuratHTML() {
      const cfg = appState.settings;
      const logoSize = Number(cfg.logoSize) || 90;
      const logoHTML = cfg.logoDataUrl
        ? `<img src="${cfg.logoDataUrl}" alt="Logo Sekolah" style="width: ${logoSize}px; max-height: ${logoSize}px; object-fit: contain;" class="block" />`
        : getDefaultLogoSVG(logoSize);

      const npsn = String(cfg.npsn ?? '').trim();
      const nss = String(cfg.nss ?? '').trim();
      const akreditasi = String(cfg.akreditasi ?? '').trim();
      const email = String(cfg.email ?? '').trim();
      const website = String(cfg.website ?? '').trim();

      return `
        <div class="relative w-full font-times">
          <div style="width: ${logoSize}px;" class="absolute left-0 top-1 flex items-center justify-start pointer-events-none">
            ${logoHTML}
          </div>
          <div class="relative z-10 w-full text-center leading-tight text-black">
            <p class="text-[13.5pt] font-bold tracking-wide uppercase">${cfg.yayasan}</p>
            <h1 class="text-[21pt] font-extrabold tracking-wide uppercase leading-none mt-0.5">${cfg.sekolah}</h1>
            ${(npsn || nss) ? `
              <p class="text-[9.5pt] font-bold mt-1 flex items-center justify-center gap-8">
                ${npsn ? `<span><span class="underline">NPSN :</span> ${npsn}</span>` : ''}
                ${nss ? `<span><span class="underline">NSS :</span> ${nss}</span>` : ''}
              </p>
            ` : ''}
            ${akreditasi ? `<p class="text-[9.5pt] font-bold uppercase mt-0.5">${akreditasi}</p>` : ''}
            ${cfg.subkop ? `<p class="text-[8pt] mt-0.5 whitespace-nowrap"><span class="underline">Kompetensi Keahlian :</span> ${cfg.subkop}</p>` : ''}
            <p class="text-[7.8pt] mt-0.5 whitespace-nowrap">
              ${cfg.alamat}
              ${email ? ` <span class="italic"><span class="underline">E-mail :</span> ${email}</span>` : ''}
              ${website ? ` <span class="italic"><span class="underline">Website :</span> ${website}</span>` : ''}
            </p>
          </div>
        </div>
        <div class="kop-divider"></div>
      `;
    }

    function buildSignatureVisualHTML() {
      const cfg = appState.settings;
      if (cfg.ttdMode === 'digital' && cfg.ttdDataUrl) {
        const ttdWidth = Number(cfg.ttdSize) || 150;
        const ttdOffset = Number(cfg.ttdOffsetY) || 0;
        return `
          <div class="relative h-20 w-60 my-1 flex items-center justify-start overflow-visible">
            <img src="${cfg.ttdDataUrl}" alt="Tanda Tangan" style="width: ${ttdWidth}px; max-height: 95px; object-fit: contain; transform: translateY(${ttdOffset}px);" class="pointer-events-none select-none" />
          </div>
        `;
      }
      return `<div class="h-20"></div>`;
    }

    function buildSignatureBlockHTML(formattedDate, showDate = true) {
      const cfg = appState.settings;
      const signatureVisualHTML = buildSignatureVisualHTML();

      return `
        <div class="mt-8 flex justify-end">
          <div class="w-fit min-w-[230px] text-left leading-snug">
            ${showDate ? `<p class="whitespace-nowrap">${cfg.kota}, ${formattedDate}</p>` : ''}
            <p class="whitespace-nowrap">${cfg.jabatan}</p>
            ${signatureVisualHTML}
            <p class="font-bold underline relative z-10 whitespace-nowrap">${cfg.kepsek}</p>
            ${cfg.nip ? `<p class="text-[0.92em] relative z-10 whitespace-nowrap">${cfg.nip}</p>` : ''}
          </div>
        </div>
      `;
    }

    function setPreviewTitimangsa(pos) {
      appState.previewTitimangsaPos = pos || 'auto';
      ['auto', 'top', 'bottom'].forEach(mode => {
        const btn = document.getElementById(`btn-titimangsa-${mode}`);
        if (!btn) return;
        btn.className = mode === appState.previewTitimangsaPos
          ? 'px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
      });
      renderPreview();
    }

    function htmlToCleanLetterText(htmlStr) {
      return String(htmlStr || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
        .replace(/<(p|div|h[1-6]|li)[^>]*>/gi, '')
        .replace(/<\/?span[^>]*>/gi, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    function formatBodyTextToHTML(rawText, stripTopMeta = false) {
      const lines = rawText.replace(/\r\n/g, '\n').split('\n');
      let html = '';
      let kvBuffer = [];
      let inAddressBlock = false;
      let pastBodyStart = false;
      let skipNextIdx = -1;

      const formatKvValueHTML = (linesArr) => {
        const listRegex = /^(\d+[.)]|[a-z][.)]|[-•])\s+(.*)$/i;
        return linesArr.map(rawLine => {
          const lineTrim = String(rawLine || '').trim();
          if (!lineTrim) return '';
          const m = lineTrim.match(listRegex);
          if (m) {
            return `
              <div style="display:flex; align-items:flex-start; gap:0.4em; margin-bottom:2px;">
                <span style="flex-shrink:0; min-width:1.35em;">${m[1]}</span>
                <span style="flex:1; text-align:left;">${m[2]}</span>
              </div>
            `;
          }
          return `<div>${lineTrim}</div>`;
        }).join('');
      };

      const flushKvBuffer = () => {
        if (kvBuffer.length === 0) return;
        html += `<table class="my-2.5 text-left" style="width: calc(100% - 1.5rem); margin-left: 1.5rem; border-collapse: collapse;">`;
        kvBuffer.forEach(item => {
          html += `
            <tr>
              <td class="align-top text-left py-0.5 pr-2" style="width: 30%;">${item.label}</td>
              <td class="align-top text-center py-0.5 pr-2" style="width: 14px;">:</td>
              <td class="align-top text-left py-0.5" style="width: auto;">${formatKvValueHTML(item.valueLines)}</td>
            </tr>
          `;
        });
        html += `</table>`;
        kvBuffer = [];
      };

      let firstNonEmptyIdx = lines.findIndex(l => l.trim() !== '');
      if (firstNonEmptyIdx !== -1) {
        const firstLine = lines[firstNonEmptyIdx].trim();
        const isCenteredTitle =
          firstLine === firstLine.toUpperCase() &&
          firstLine.length > 5 &&
          !firstLine.includes(':') &&
          !/^(KEPADA|YTH|ASSALAMU|DENGAN)/i.test(firstLine);

        if (isCenteredTitle) {
          let nomorLineHTML = '';
          for (let j = firstNonEmptyIdx + 1; j < lines.length; j++) {
            const nextTrim = lines[j].trim();
            if (!nextTrim) continue;
            if (/^(Nomor|No\.?)\s*:/i.test(nextTrim)) {
              const nomorVal = nextTrim.split(':').slice(1).join(':').trim();
              nomorLineHTML = `<p class="text-center mt-0.5">Nomor : ${nomorVal}</p>`;
              skipNextIdx = j;
            }
            break;
          }
          html += `
            <div class="text-center mt-1 mb-5">
              <p class="font-bold underline uppercase tracking-wide text-[1.08em]">${firstLine}</p>
              ${nomorLineHTML}
            </div>
          `;
          skipNextIdx = Math.max(skipNextIdx, firstNonEmptyIdx);
          pastBodyStart = true;
        }
      }

      lines.forEach((line, idx) => {
        if (idx <= skipNextIdx) return;
        const trimmed = line.trim();

        if (stripTopMeta && !pastBodyStart && /^(Nomor|No\.?|Lampiran|Perihal|Hal)\s*:/i.test(trimmed)) {
          return;
        }

        if (trimmed !== '') {
          pastBodyStart = true;
        }

        const colonIdx = trimmed.indexOf(':');
        const labelCandidate = colonIdx > 0 ? trimmed.substring(0, colonIdx).trim() : '';
        const valueCandidate = colonIdx > 0 ? trimmed.substring(colonIdx + 1).trim() : '';
        const isKvLine =
          colonIdx > 0 &&
          colonIdx < 36 &&
          !trimmed.startsWith('http') &&
          (valueCandidate !== '' || /^(Hari|Tanggal|Waktu|Pukul|Tempat|Acara|Agenda|Rincian|Kegiatan|Peserta|Materi|Catatan|Keterangan|Lampiran|Hal|Perihal|Nomor|No\.?|Nama|NIPD|NISN|NIP|Kelas|Jenis\s+Kelamin|Alamat)/i.test(labelCandidate));

        const isListContinuation = kvBuffer.length > 0 && /^(\d+[.)]|[a-z][.)]|[-•])\s+/i.test(trimmed);

        if (isKvLine) {
          inAddressBlock = false;
          kvBuffer.push({ label: labelCandidate, valueLines: valueCandidate ? [valueCandidate] : [] });
        } else if (isListContinuation) {
          inAddressBlock = false;
          kvBuffer[kvBuffer.length - 1].valueLines.push(trimmed);
        } else if (trimmed === '' && kvBuffer.length > 0) {
          return;
        } else {
          flushKvBuffer();
          if (trimmed === '') {
            inAddressBlock = false;
            html += `<div class="h-2"></div>`;
          } else if (/^(\d+\.|[a-z]\)|-)\s+/.test(trimmed)) {
            inAddressBlock = false;
            html += `<p class="text-justify pl-7 -indent-4 mb-1">${trimmed}</p>`;
          } else {
            if (/^(Kepada\s+Yth|Yth\.)/i.test(trimmed)) {
              inAddressBlock = true;
            }
            const isGreeting =
              inAddressBlock ||
              /^(Assalamu|Wassalamu|Dengan\s+hormat|Salam|Bapak\/Ibu|SMK\s+Assalaam|di\s+tempat|di\s+Bandung|Mengetahui)/i.test(trimmed);
            html += `<p class="${isGreeting ? 'text-left' : 'text-justify indent-8'} mb-1.5">${trimmed}</p>`;
            if (/^di\s+tempat/i.test(trimmed)) {
              inAddressBlock = false;
            }
          }
        }
      });

      flushKvBuffer();
      return html;
    }

    function renderPreview() {
      const container = document.getElementById('preview-zoom-container');
      const tpl = appState.templates.find(t => t.id === appState.selectedTemplateId);
      if (!tpl) {
        container.innerHTML = `<div class="p-8 text-slate-400 text-sm">Pilih template surat terlebih dahulu.</div>`;
        return;
      }

      const fontSize = document.getElementById('range-font-size').value;
      const lineHeight = document.getElementById('range-line-height').value;
      const marginV = document.getElementById('range-margin-v').value;
      const marginH = document.getElementById('range-margin-h').value;

      document.getElementById('val-font-size').textContent = `${fontSize}pt`;
      document.getElementById('val-line-height').textContent = lineHeight;
      document.getElementById('val-margin-v').textContent = `${marginV}mm`;
      document.getElementById('val-margin-h').textContent = `${marginH}mm`;

      const nomorSurat = document.getElementById('input-nomor-surat').value;
      const tglInput = document.getElementById('input-tanggal-surat');
      const tglISO = normalizeToISODate(tglInput ? tglInput.value : '');
      if (tglInput && !tglInput.value) tglInput.value = tglISO;
      const formattedDate = formatIndonesianDate(tglISO);
      const lampiranHeader = document.getElementById('input-lampiran-header').value || '-';
      const perihal = document.getElementById('input-perihal').value || tpl.perihal;

      let resolvedBody = tpl.body
        .replace(/\{\{NOMOR_SURAT\}\}/g, nomorSurat)
        .replace(/\{\{TANGGAL_SURAT\}\}/g, formattedDate)
        .replace(/\{\{NAMA_KEPSEK\}\}/g, appState.settings.kepsek || '')
        .replace(/\{\{JABATAN_KEPSEK\}\}/g, appState.settings.jabatan || 'Kepala Sekolah,')
        .replace(/\{\{NIP_KEPSEK\}\}/g, appState.settings.nip || '')
        .replace(/\{\{KOTA_SURAT\}\}/g, appState.settings.kota || 'Bandung')
        .replace(/\{\{NAMA_SEKOLAH\}\}/g, appState.settings.sekolah || 'SMK Assalaam Bandung');

      if (tpl.modeSiswa === 'single') {
        const st = appState.students.find(s => s.id === appState.selectedSingleStudentId);
        const jkText = st ? (st.jk === 'P' ? 'Perempuan' : 'Laki-laki') : '-';
        let formattedTTL = '-';
        let tempatLahirSiswa = '-';
        let tglLahirSiswa = '-';
        if (st) {
          const ttlParts = splitStudentTTL(st);
          tempatLahirSiswa = formatEYD(ttlParts.tempat) || '-';
          tglLahirSiswa = formatTanggalLahirEYD(ttlParts.tglLahir) || '-';
          formattedTTL = [tempatLahirSiswa, tglLahirSiswa]
            .filter(v => v && v !== '-')
            .join(', ') || st.ttl || '-';
        }
        const studentMap = st ? {
          NAMA_SISWA: (st.nama || '').toUpperCase(),
          NAMA_LENGKAP: (st.nama || '').toUpperCase(),
          NIPD: String(st.nipd || '-'),
          NIS: String(st.nipd || '-'),
          NISN: formatNISN(st.nisn),
          KELAS: formatEYD(st.kelas, true),
          KOMPETENSI_KEAHLIAN: formatEYD(st.kelas, true),
          TEMPAT_LAHIR_SISWA: tempatLahirSiswa,
          TANGGAL_LAHIR_SISWA: tglLahirSiswa,
          TTL: formattedTTL,
          TEMPAT_TANGGAL_LAHIR: formattedTTL,
          JENIS_KELAMIN: jkText,
          JK: jkText,
          JK_SISWA: jkText,
          NAMA_ORTU: formatEYD(st.ortu || '-'),
          NAMA_ORANG_TUA: formatEYD(st.ortu || '-'),
          ALAMAT: formatEYD(st.alamat || '-')
        } : {
          NAMA_SISWA: '[Pilih Siswa]',
          NAMA_LENGKAP: '[Pilih Siswa]',
          NIPD: '-',
          NIS: '-',
          NISN: '-',
          KELAS: '-',
          KOMPETENSI_KEAHLIAN: '-',
          TEMPAT_LAHIR_SISWA: '-',
          TANGGAL_LAHIR_SISWA: '-',
          TTL: '-',
          TEMPAT_TANGGAL_LAHIR: '-',
          JENIS_KELAMIN: '-',
          JK: '-',
          JK_SISWA: '-',
          NAMA_ORTU: '-',
          NAMA_ORANG_TUA: '-',
          ALAMAT: '-'
        };

        Object.entries(studentMap).forEach(([k, v]) => {
          resolvedBody = resolvedBody.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
        });
      }

      if (tpl.modeSiswa === 'single-gukar') {
        const gk = appState.gukar.find(g => g.id === appState.selectedSingleGukarId);
        let gukarMap;
        if (gk) {
          const nuptkVal = String(gk.nuptk || gk.nip || '-').trim() || '-';
          const jkGukar = gk.jk === 'P' ? 'Perempuan' : 'Laki-laki';
          const tempatGk = formatEYD(gk.tempatLahir || (gk.ttl ? gk.ttl.split(',')[0] : '') || '-');
          const tglGk = formatTanggalLahirEYD(gk.tglLahir || (gk.ttl && gk.ttl.includes(',') ? gk.ttl.split(',').slice(1).join(',') : '') || '-');
          const ttlGk = [tempatGk, tglGk].filter(v => v && v !== '-').join(', ') || '-';
          const jenisPtkVal = formatEYD(gk.jenisPtk || gk.jabatan || '-');
          const alamatJlnGk = formatEYD(gk.alamatJalan || gk.alamat || '-');
          const desaGk = formatEYD(gk.desa || '');
          const kecGk = formatEYD(gk.kecamatan || '');
          const alamatLengkapGk = [alamatJlnGk, gk.rt ? `RT ${gk.rt}` : '', gk.rw ? `RW ${gk.rw}` : '', desaGk, kecGk, gk.kodePos || '']
            .filter(v => v && v !== '-')
            .join(', ') || '-';
          gukarMap = {
            NAMA_GUKAR: formatNamaDanGelarEYD(gk.nama),
            NUPTK: nuptkVal,
            NIP_GUKAR: nuptkVal,
            JK_GUKAR: jkGukar,
            TEMPAT_LAHIR_GUKAR: tempatGk,
            TANGGAL_LAHIR_GUKAR: tglGk,
            TTL_GUKAR: ttlGk,
            STATUS_KEPEGAWAIAN: gk.status || '-',
            STATUS_GUKAR: gk.status || '-',
            JENIS_PTK: jenisPtkVal,
            JABATAN_GUKAR: jenisPtkVal,
            AGAMA_GUKAR: formatEYD(gk.agama || '-'),
            ALAMAT_JALAN_GUKAR: alamatJlnGk,
            RT_GUKAR: gk.rt || '-',
            RW_GUKAR: gk.rw || '-',
            DESA_GUKAR: desaGk || '-',
            KECAMATAN_GUKAR: kecGk || '-',
            KODE_POS_GUKAR: gk.kodePos || '-',
            HP_GUKAR: formatNoHP(gk.telepon || '-'),
            ALAMAT_GUKAR: alamatLengkapGk
          };
        } else {
          gukarMap = {
            NAMA_GUKAR: '[Pilih Guru/Karyawan]',
            NUPTK: '-',
            NIP_GUKAR: '-',
            JK_GUKAR: '-',
            TEMPAT_LAHIR_GUKAR: '-',
            TANGGAL_LAHIR_GUKAR: '-',
            TTL_GUKAR: '-',
            STATUS_KEPEGAWAIAN: '-',
            STATUS_GUKAR: '-',
            JENIS_PTK: '-',
            JABATAN_GUKAR: '-',
            AGAMA_GUKAR: '-',
            ALAMAT_JALAN_GUKAR: '-',
            RT_GUKAR: '-',
            RW_GUKAR: '-',
            DESA_GUKAR: '-',
            KECAMATAN_GUKAR: '-',
            KODE_POS_GUKAR: '-',
            HP_GUKAR: '-',
            ALAMAT_GUKAR: '-'
          };
        }

        Object.entries(gukarMap).forEach(([k, v]) => {
          resolvedBody = resolvedBody.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
        });
      }

      Object.entries(appState.fieldValues || {}).forEach(([k, v]) => {
        let displayVal = v == null ? '' : String(v);
        if (isDatePlaceholder(k) && /^\d{4}-\d{2}-\d{2}$/.test(displayVal)) {
          displayVal = k.includes('HARI') ? formatIndonesianDateWithDay(displayVal) : formatIndonesianDate(displayVal);
        }
        const safeVal = (displayVal || `[${humanizePlaceholder(k)}]`).replace(/\n/g, '<br/>');
        resolvedBody = resolvedBody.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), safeVal);
      });

      const paperClass = appState.previewPaper === 'F4' ? 'paper-f4' : 'paper-a4';
      const fontClass = appState.previewFont === 'times' ? 'font-times' : 'font-arial';
      const baseSheetStyle = `font-size: ${fontSize}pt; line-height: ${lineHeight};`;
      const inlineSheetStyle = `padding: ${Math.max(10, Number(marginV) + 6)}mm ${marginH}mm; ${baseSheetStyle}`;

      const rawPages = resolvedBody.split(/\r?\n?\s*(?:---HALAMAN---|<!--\s*HALAMAN\s*-->)\s*\r?\n?/i);
      let pagesHTML = '';
      const titimangsaPos = appState.previewTitimangsaPos || 'auto';
      let hasTopRightTitimangsa = false;

      rawPages.forEach((rawPage, pageIdx) => {
        const trimmedPage = rawPage.trim();
        if (!trimmedPage && pageIdx > 0) return;

        const isCustomLayoutHtml = /<(table)\b/i.test(trimmedPage) || /style\s*=/i.test(trimmedPage) || /\{\{(TTD_KEPSEK|TTD_VISUAL)\}\}/i.test(trimmedPage);
        if (isCustomLayoutHtml) {
          const hasKopTag = /\{\{KOP_SURAT\}\}/.test(trimmedPage);
          const noKop = /<!--\s*TANPA_KOP\s*-->/i.test(trimmedPage);
          const showKop = !noKop && (pageIdx === 0 || hasKopTag);
          const kopBlock = showKop ? `<div style="padding: 12mm 15mm 0 15mm;">${buildKopSuratHTML()}</div>` : '';
          const customShowDateInSig = titimangsaPos !== 'top';
          let pageContentHTML = trimmedPage
            .replace(/\{\{KOP_SURAT\}\}/g, '')
            .replace(/<!--\s*TANPA_KOP\s*-->/gi, '')
            .replace(/\{\{TTD_KEPSEK\}\}/g, buildSignatureBlockHTML(formattedDate, customShowDateInSig))
            .replace(/\{\{TTD_VISUAL\}\}/g, buildSignatureVisualHTML());

          const hasCustomSig = /\{\{TTD_KEPSEK\}\}|\{\{TTD_VISUAL\}\}|Kepala\s+Sekolah|Yang\s+melakukan|DOKUMENTASI|<!--\s*TANPA_TTD\s*-->/i.test(trimmedPage);
          const autoSig = (pageIdx === rawPages.length - 1 && !hasCustomSig) ? buildSignatureBlockHTML(formattedDate, customShowDateInSig) : '';

          pagesHTML += `
            <div class="paper-sheet ${paperClass} ${fontClass}" style="${baseSheetStyle}">
              ${kopBlock}
              <div style="padding: ${marginV}mm ${marginH}mm;">
                ${pageContentHTML}
                ${autoSig}
              </div>
            </div>
          `;
          return;
        }

        const plainPage = /<(p|div|h[1-6]|br|strong|b|em|i|u|span)\b/i.test(trimmedPage)
          ? htmlToCleanLetterText(trimmedPage)
          : trimmedPage;

        const firstBodyLine = (plainPage.split('\n').find(l => l.trim() !== '') || '').trim();
        const hasCenteredHeader =
          firstBodyLine === firstBodyLine.toUpperCase() &&
          firstBodyLine.length > 5 &&
          !firstBodyLine.includes(':') &&
          !/^(KEPADA|YTH|ASSALAMU|DENGAN)/i.test(firstBodyLine);

        const showTopMetaHeader = (pageIdx === 0 && !hasCenteredHeader);
        const showTopRightDate = pageIdx === 0 && (
          titimangsaPos === 'top' ||
          (titimangsaPos === 'auto' && showTopMetaHeader)
        );
        if (showTopRightDate) {
          hasTopRightTitimangsa = true;
        }

        const letterMetaHeaderHTML = showTopMetaHeader ? `
          <div class="flex justify-between items-start mb-4">
            <table style="border-collapse: collapse;">
              <tr>
                <td class="pr-3">Nomor</td>
                <td class="pr-2">:</td>
                <td>${nomorSurat}</td>
              </tr>
              <tr>
                <td class="pr-3">Lampiran</td>
                <td class="pr-2">:</td>
                <td>${lampiranHeader}</td>
              </tr>
              <tr>
                <td class="pr-3 align-top">Perihal</td>
                <td class="pr-2 align-top">:</td>
                <td class="font-bold">${perihal}</td>
              </tr>
            </table>
            ${showTopRightDate ? `<div class="text-right">${appState.settings.kota}, ${formattedDate}</div>` : ''}
          </div>
        ` : (showTopRightDate ? `<div class="text-right mb-3">${appState.settings.kota}, ${formattedDate}</div>` : '');

        const showBottomDate = titimangsaPos === 'bottom'
          ? true
          : (titimangsaPos === 'top' ? false : !hasTopRightTitimangsa);

        pagesHTML += `
          <div class="paper-sheet ${paperClass} ${fontClass}" style="${baseSheetStyle}">
            ${pageIdx === 0 ? `<div style="padding: 12mm 15mm 0 15mm;">${buildKopSuratHTML()}</div>` : ''}
            <div style="padding: ${marginV}mm ${marginH}mm;">
              ${letterMetaHeaderHTML}
              <div class="letter-body">
                ${formatBodyTextToHTML(plainPage, pageIdx === 0 && !hasCenteredHeader)}
              </div>
              ${pageIdx === rawPages.length - 1 ? buildSignatureBlockHTML(formattedDate, showBottomDate) : ''}
            </div>
          </div>
        `;
      });

      if (tpl.modeSiswa === 'multi') {
        const selectedStudents = appState.selectedMultiStudentIds
          .map(id => appState.students.find(s => s.id === id))
          .filter(Boolean);

        const rowsHTML = selectedStudents.length > 0
          ? selectedStudents.map((st, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td class="font-medium">${st.nama}</td>
                <td class="text-center">${st.nipd} / ${st.nisn}</td>
                <td class="text-center">${st.kelas}</td>
                <td>${appState.multiStudentNotes[st.id] || '-'}</td>
              </tr>
            `).join('')
          : `<tr><td colspan="5" class="text-center italic py-4 text-slate-500">Belum ada siswa yang dipilih pada panel lampiran.</td></tr>`;

        pagesHTML += `
          <div class="paper-sheet ${paperClass} ${fontClass}" style="${inlineSheetStyle}">
            <div class="mb-4">
              <table style="border-collapse: collapse; font-size: 0.92em;">
                <tr>
                  <td class="pr-3 font-bold">Lampiran</td>
                  <td class="pr-2">:</td>
                  <td>Surat Kepala ${appState.settings.sekolah}</td>
                </tr>
                <tr>
                  <td class="pr-3 font-bold">Nomor</td>
                  <td class="pr-2">:</td>
                  <td>${nomorSurat}</td>
                </tr>
                <tr>
                  <td class="pr-3 font-bold">Tanggal</td>
                  <td class="pr-2">:</td>
                  <td>${formattedDate}</td>
                </tr>
              </table>
            </div>

            <h2 class="text-center font-bold uppercase underline my-4 text-[1.05em]">
              ${tpl.lampiranJudul || 'LAMPIRAN DAFTAR NAMA PESERTA DIDIK'}
            </h2>

            <table class="lampiran-table">
              <thead>
                <tr>
                  <th style="width: 6%;">No</th>
                  <th style="width: 32%;">Nama Lengkap</th>
                  <th style="width: 22%;">NIPD / NISN</th>
                  <th style="width: 14%;">Kelas</th>
                  <th style="width: 26%;">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHTML}
              </tbody>
            </table>

            ${buildSignatureBlockHTML(formattedDate)}
          </div>
        `;
      }

      if (tpl.modeSiswa === 'multi-gukar') {
        const selectedGukar = appState.selectedMultiGukarIds
          .map(id => appState.gukar.find(g => g.id === id))
          .filter(Boolean);

        const rowsHTML = selectedGukar.length > 0
          ? selectedGukar.map((gk, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td class="font-medium">${gk.nama}</td>
                <td class="text-center">${gk.nip}</td>
                <td class="text-center">${gk.jabatan}</td>
                <td>${appState.multiGukarNotes[gk.id] || '-'}</td>
              </tr>
            `).join('')
          : `<tr><td colspan="5" class="text-center italic py-4 text-slate-500">Belum ada guru/karyawan yang dipilih pada panel lampiran.</td></tr>`;

        pagesHTML += `
          <div class="paper-sheet ${paperClass} ${fontClass}" style="${inlineSheetStyle}">
            <div class="mb-4">
              <table style="border-collapse: collapse; font-size: 0.92em;">
                <tr>
                  <td class="pr-3 font-bold">Lampiran</td>
                  <td class="pr-2">:</td>
                  <td>Surat Kepala ${appState.settings.sekolah}</td>
                </tr>
                <tr>
                  <td class="pr-3 font-bold">Nomor</td>
                  <td class="pr-2">:</td>
                  <td>${nomorSurat}</td>
                </tr>
                <tr>
                  <td class="pr-3 font-bold">Tanggal</td>
                  <td class="pr-2">:</td>
                  <td>${formattedDate}</td>
                </tr>
              </table>
            </div>

            <h2 class="text-center font-bold uppercase underline my-4 text-[1.05em]">
              ${tpl.lampiranJudul || 'LAMPIRAN DAFTAR NAMA GURU & KARYAWAN'}
            </h2>

            <table class="lampiran-table">
              <thead>
                <tr>
                  <th style="width: 6%;">No</th>
                  <th style="width: 31%;">Nama Lengkap</th>
                  <th style="width: 22%;">NIP / NUPTK / NIY</th>
                  <th style="width: 19%;">Jabatan</th>
                  <th style="width: 22%;">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHTML}
              </tbody>
            </table>

            ${buildSignatureBlockHTML(formattedDate)}
          </div>
        `;
      }

      container.innerHTML = pagesHTML;
      applyPreviewZoom();
      applyPreviewEditMode();
    }

    function applyPreviewEditMode() {
      const container = document.getElementById('preview-zoom-container');
      const btn = document.getElementById('btn-preview-edit-mode');
      const active = Boolean(appState.isPreviewEditMode);
      if (btn) {
        btn.className = active
          ? 'ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white border border-emerald-700 transition cursor-pointer'
          : 'ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white hover:bg-emerald-700 hover:text-white text-slate-700 border border-slate-200 transition cursor-pointer';
      }
      if (!container) return;
      container.querySelectorAll('.paper-sheet').forEach(sheet => {
        if (active) {
          sheet.setAttribute('contenteditable', 'true');
          sheet.classList.add('ring-2', 'ring-emerald-500/60', 'outline-none');
        } else {
          sheet.removeAttribute('contenteditable');
          sheet.classList.remove('ring-2', 'ring-emerald-500/60', 'outline-none');
        }
      });
    }

    function togglePreviewEditMode() {
      appState.isPreviewEditMode = !appState.isPreviewEditMode;
      applyPreviewEditMode();
      if (appState.isPreviewEditMode) {
        showToast('Mode Edit Langsung aktif. Klik kalimat di surat untuk mengedit atau blok lalu klik B / I / U.');
      }
    }

    // ==========================================
    // 7. SIMPAN KE ARSIP & CETAK
    // ==========================================
    function saveAndPrintLetter() {
      const tpl = appState.templates.find(t => t.id === appState.selectedTemplateId);
      if (!tpl) return;

      const nomorSurat = document.getElementById('input-nomor-surat').value.trim();
      const tanggalSurat = document.getElementById('input-tanggal-surat').value;
      const perihal = document.getElementById('input-perihal').value.trim();
      const lampiranHeader = document.getElementById('input-lampiran-header').value.trim();

      if (!appState.isReprintMode) {
        const archiveEntry = {
          id: 'arc-' + Date.now(),
          nomorSurat,
          tanggalSurat,
          templateId: tpl.id,
          jenisSurat: tpl.nama,
          perihal,
          lampiranHeader,
          modeSiswa: tpl.modeSiswa,
          selectedSingleStudentId: appState.selectedSingleStudentId,
          selectedMultiStudentIds: [...appState.selectedMultiStudentIds],
          multiStudentNotes: { ...appState.multiStudentNotes },
          selectedSingleGukarId: appState.selectedSingleGukarId,
          selectedMultiGukarIds: [...appState.selectedMultiGukarIds],
          multiGukarNotes: { ...appState.multiGukarNotes },
          fieldValues: { ...appState.fieldValues },
          createdAt: new Date().toISOString()
        };

        appState.archive.unshift(archiveEntry);
        localStorage.removeItem('ep_smk_assalaam_seq_manual_v1');
        const usedSeq = extractSeqFromNomorSurat(nomorSurat, tpl.nomorFormat);
        const candidateNext = usedSeq !== null ? usedSeq + 1 : Number(appState.settings.nextSeq) + 1;
        appState.settings.nextSeq = getNextAvailableSeqFromArchive(candidateNext);
        persistState();

        document.getElementById('input-nomor-surat').value = generateNomorSurat(
          tpl.nomorFormat,
          appState.settings.nextSeq,
          tanggalSurat
        );
        showToast(`Surat ${nomorSurat} tersimpan ke Arsip & siap dicetak!`);
      } else {
        showToast(`Mencetak ulang arsip surat ${nomorSurat}...`, 'warning');
      }

      setTimeout(() => {
        window.print();
      }, 250);
    }

    function printOnly() {
      window.print();
    }

    function setPreviewZoom(mode) {
      appState.previewZoomMode = mode;
      const btnFit = document.getElementById('btn-zoom-fit');
      const btn100 = document.getElementById('btn-zoom-100');
      if (btnFit && btn100) {
        btnFit.className = mode === 'fit'
          ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
        btn100.className = mode === '100'
          ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-700 text-white transition'
          : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
      }
      applyPreviewZoom();
    }

    function applyPreviewZoom() {
      const modal = document.getElementById('preview-modal');
      const wrapper = document.getElementById('print-area-wrapper');
      const container = document.getElementById('preview-zoom-container');
      if (!modal || modal.classList.contains('hidden') || !wrapper || !container) return;

      const sheet = container.querySelector('.paper-sheet');
      if (!sheet || appState.previewZoomMode === '100') {
        container.style.transform = '';
        container.style.marginBottom = '';
        return;
      }

      const availW = Math.max(wrapper.clientWidth - 24, 240);
      const availH = Math.max(wrapper.clientHeight - 24, 240);
      const sheetW = sheet.offsetWidth || 812;
      const sheetH = sheet.offsetHeight || 1247;
      const scale = Math.max(0.32, Math.min(availW / sheetW, availH / sheetH, 1));

      container.style.transform = `scale(${scale})`;
      container.style.marginBottom = `${-Math.round(container.scrollHeight * (1 - scale))}px`;
    }

    function applySavedPreviewLayout() {
      const cfg = appState.settings || {};
      const elFont = document.getElementById('range-font-size');
      const elLine = document.getElementById('range-line-height');
      const elMarginV = document.getElementById('range-margin-v');
      const elMarginH = document.getElementById('range-margin-h');
      if (elFont && cfg.previewFontSize) elFont.value = cfg.previewFontSize;
      if (elLine && cfg.previewLineHeight) elLine.value = cfg.previewLineHeight;
      if (elMarginV && cfg.previewMarginV !== undefined && cfg.previewMarginV !== '') elMarginV.value = cfg.previewMarginV;
      if (elMarginH && cfg.previewMarginH !== undefined && cfg.previewMarginH !== '') elMarginH.value = cfg.previewMarginH;
    }

    function savePreviewLayoutSettings() {
      const fontSize = document.getElementById('range-font-size')?.value || '12';
      const lineHeight = document.getElementById('range-line-height')?.value || '1.45';
      const marginV = document.getElementById('range-margin-v')?.value || '6';
      const marginH = document.getElementById('range-margin-h')?.value || '15';

      appState.settings.previewFontSize = fontSize;
      appState.settings.previewLineHeight = lineHeight;
      appState.settings.previewMarginV = marginV;
      appState.settings.previewMarginH = marginH;
      appState.settings.paperSize = appState.previewPaper;
      appState.settings.fontFamily = appState.previewFont;

      persistState();
      showToast('Pengaturan ukuran, spasi & margin berhasil disimpan!');
    }

    function openPreviewModal() {
      renderPreview();
      const modal = document.getElementById('preview-modal');
      modal.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
      requestAnimationFrame(() => applyPreviewZoom());
    }

    function closePreviewModal() {
      const modal = document.getElementById('preview-modal');
      modal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    }
