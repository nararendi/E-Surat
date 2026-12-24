    // ==========================================
    // 1. DEFAULT SEED DATA (SMK ASSALAAM BANDUNG)
    // ==========================================
    const GAS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyy0KzQCgRpuzXUlHyLQRFORHd0-Dna4UF3kQLjDrssVdaqhT__3IxsQiXXg5Z46g71/exec';

    const STORAGE_KEYS = {
      SETTINGS: 'ep_smk_assalaam_settings_v1',
      TEMPLATES: 'ep_smk_assalaam_templates_v1',
      STUDENTS: 'ep_smk_assalaam_students_v1',
      GUKAR: 'ep_smk_assalaam_gukar_v1',
      ARCHIVE: 'ep_smk_assalaam_archive_v1',
      USERS: 'ep_smk_assalaam_users_v1',
      AUTH: 'ep_smk_assalaam_auth_v1',
      DUMMY_CLEANED: 'ep_smk_assalaam_dummy_cleaned_v1'
    };

    const DEFAULT_USERS = [
      {
        id: 'usr-admin',
        username: 'admin',
        password: 'admin123',
        nama: 'Administrator TU',
        role: 'Admin'
      }
    ];

    const DEFAULT_SETTINGS = {
      yayasan: 'YAYASAN ASSALAAM',
      sekolah: 'SMK ASSALAAM BANDUNG',
      npsn: '20256573',
      nss: '402020826071',
      akreditasi: 'TERAKREDITASI “A”',
      subkop: '1. Teknik Kendaraan Ringan Otomotif, 2. Teknik Bisnis Sepeda Motor 3. Rekayasa Perangkat Lunak',
      alamat: 'JL. Situtarate – Cibaduyut ☎ 5420220 Kab. Bandung 40239',
      email: 'smk@smkassalaambandung.sch.id',
      website: 'smkassalaambandung.sch.id',
      kota: 'Bandung',
      jabatan: 'Kepala Sekolah,',
      kepsek: 'H. Luthfi Almanfaluthi, S.T., M.Pd.',
      nip: 'NUPTK. 4538761662200012',
      ttdMode: 'digital',
      logoDataUrl: '',
      logoSize: 90,
      ttdDataUrl: '',
      ttdSize: 150,
      ttdOffsetY: 0,
      paperSize: 'F4',
      fontFamily: 'times',
      nextSeq: 1
    };

    const DEFAULT_TEMPLATES = [
      {
        id: 'tpl-aktif-sekolah',
        nama: 'Surat Keterangan Aktif Sekolah',
        nomorFormat: '421.5/{NO}/SMK-AS/{BLN_ROMAWI}/{TAHUN}',
        perihal: 'Keterangan Siswa Aktif',
        modeSiswa: 'single',
        lampiranJudul: '',
        body: `SURAT KETERANGAN AKTIF SEKOLAH
Nomor : {{NOMOR_SURAT}}

Yang bertanda tangan di bawah ini Kepala SMK Assalaam Bandung menerangkan dengan sesungguhnya bahwa:

Nama Lengkap : {{NAMA_SISWA}}
NIPD / NISN : {{NIPD}} / {{NISN}}
Tempat, Tanggal Lahir : {{TTL}}
Kelas / Kompetensi Keahlian : {{KELAS}}
Nama Orang Tua / Wali : {{NAMA_ORTU}}
Alamat : {{ALAMAT}}

Adalah benar peserta didik aktif yang tercatat pada Tahun Pelajaran {{TAHUN_AJARAN}} di SMK Assalaam Bandung dan berkelakuan baik.

Surat keterangan ini diberikan kepada yang bersangkutan untuk keperluan: {{KEPERLUAN}}.

Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.`
      },
      {
        id: 'tpl-dispensasi-lomba',
        nama: 'Surat Dispensasi / Tugas Lomba Siswa (Dengan Lampiran)',
        nomorFormat: '421.7/{NO}/SMK-AS/{BLN_ROMAWI}/{TAHUN}',
        perihal: 'Permohonan Dispensasi Peserta Kegiatan',
        modeSiswa: 'multi',
        lampiranJudul: 'DAFTAR NAMA PESERTA KEGIATAN LOMBA KOMPETENSI SISWA (LKS)',
        body: `Kepada Yth.
Bapak/Ibu Wakil Kepala Sekolah Bidang Kurikulum & Guru Mata Pelajaran
SMK Assalaam Bandung
di Tempat

Assalamu'alaikum Wr. Wb.

Dengan hormat, sehubungan dengan keikutsertaan peserta didik SMK Assalaam Bandung dalam kegiatan {{NAMA_KEGIATAN}} yang diselenggarakan oleh {{PENYELENGGARA}}, dengan ini kami memohonkan dispensasi tidak mengikuti kegiatan pembelajaran di kelas bagi peserta didik yang tercantum dalam daftar nama terlampir pada:

Hari / Tanggal : {{HARI_TANGGAL}}
Waktu : {{WAKTU}}
Tempat Pelaksanaan : {{TEMPAT}}

Demikian permohonan dispensasi ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.

Wassalamu'alaikum Wr. Wb.`
      },
      {
        id: 'tpl-undangan-rapat',
        nama: 'Surat Undangan Rapat / Edaran Umum (Non-Siswa)',
        nomorFormat: '005/{NO}/SMK-AS/{BLN_ROMAWI}/{TAHUN}',
        perihal: 'Undangan Rapat Koordinasi',
        modeSiswa: 'none',
        lampiranJudul: '',
        body: `Kepada Yth.
{{TUJUAN_SURAT}}
di Tempat

Assalamu'alaikum Wr. Wb.

Puji syukur kita panjatkan ke hadirat Allah SWT atas segala limpahan rahmat dan karunia-Nya. Shalawat serta salam semoga tercurah kepada Nabi Muhammad SAW.

Dalam rangka {{AGENDA_UTAMA}}, kami mengundang Bapak/Ibu untuk hadir pada kegiatan yang insya Allah akan dilaksanakan pada:

Hari / Tanggal : {{HARI_TANGGAL}}
Waktu : {{WAKTU}}
Tempat : {{TEMPAT}}
Acara : {{RINCIAN_ACARA}}

Mengingat pentingnya acara tersebut, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktunya. Atas perhatian dan kehadirannya kami ucapkan terima kasih.

Wassalamu'alaikum Wr. Wb.`
      },
      {
        id: 'tpl-sppd-lengkap',
        nama: 'Paket SPPD Lengkap (Surat Tugas, SPPD, Belakang, Laporan, Dokumentasi)',
        nomorFormat: '{NO}/P.13/SMK-Ass/{BLN_ROMAWI}/{TAHUN}',
        perihal: 'Surat Tugas & Perjalanan Dinas',
        modeSiswa: 'single-gukar',
        lampiranJudul: '',
        body: `{{KOP_SURAT}}
<div style="text-align:center; margin: 4px 0 18px 0;">
  <p style="font-weight:bold; text-decoration:underline; font-size:1.12em; letter-spacing:0.5px;">SURAT TUGAS</p>
  <p>Nomor : {{NOMOR_SURAT}}</p>
</div>
<p style="margin-bottom:8px;">Yang bertandatangan di bawah ini :</p>
<table style="width:100%; border-collapse:collapse; margin-bottom:12px;">
  <tr><td style="width:24%; padding:2px 0;">Nama</td><td style="width:3%;">:</td><td>{{NAMA_KEPSEK}}</td></tr>
  <tr><td style="padding:2px 0;">Jabatan</td><td>:</td><td>Kepala Sekolah</td></tr>
  <tr><td style="padding:2px 0;">Unit kerja</td><td>:</td><td>{{NAMA_SEKOLAH}}</td></tr>
</table>
<p style="margin-bottom:8px;">Menugaskan kepada :</p>
<table style="width:100%; border-collapse:collapse; margin-bottom:12px;">
  <tr><td style="width:24%; padding:2px 0;">Nama</td><td style="width:3%;">:</td><td>{{NAMA_GUKAR}}</td></tr>
  <tr><td style="padding:2px 0;">Jabatan</td><td>:</td><td>{{JABATAN_GUKAR}}</td></tr>
  <tr><td style="padding:2px 0;">Unit Kerja</td><td>:</td><td>{{NAMA_SEKOLAH}}</td></tr>
</table>
<p style="text-align:justify; margin-bottom:12px;">Untuk melaksanakan <strong>{{NAMA_KEGIATAN}}</strong> di {{TEMPAT}}, pada pukul {{WAKTU}}, yang diselenggarakan oleh {{PENYELENGGARA}}.</p>
<p style="text-align:justify; margin-bottom:16px;">Demikian surat tugas ini dibuat untuk dapat dilaksanakan dengan penuh rasa tanggungjawab.</p>
{{TTD_KEPSEK}}
<div style="border-top:1px solid #000; margin-top:26px; padding-top:14px;">
  <p style="margin-bottom:44px;">Yang bersangkutan telah mengikuti <strong>{{NAMA_KEGIATAN}}</strong></p>
  <div style="text-align:center;">
    <p style="margin-bottom:44px;">Panitia</p>
    <p>________________________</p>
  </div>
</div>
---HALAMAN---
{{KOP_SURAT}}
<div style="text-align:center; margin: 4px 0 14px 0;">
  <p style="font-weight:bold; text-decoration:underline; font-size:1.08em;">SURAT PERINTAH PERJALANAN DINAS</p>
  <p>NOMOR : {{NOMOR_SURAT}}</p>
</div>
<table style="width:100%; border-collapse:collapse; font-size:0.95em;">
  <tr style="border-top:1px solid #000; border-bottom:1px solid #000;">
    <td style="width:5%; padding:5px 4px; vertical-align:top;">1.</td>
    <td style="width:43%; padding:5px 4px; vertical-align:top;">Pejabat berwenang yang memberi perintah</td>
    <td style="width:3%; padding:5px 4px; vertical-align:top;">:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{NAMA_KEPSEK}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">2.</td>
    <td style="padding:5px 4px; vertical-align:top;">Nama Pegawai yang diperintah</td>
    <td style="padding:5px 4px; vertical-align:top;">:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{NAMA_GUKAR}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">3.</td>
    <td style="padding:5px 4px; vertical-align:top;">Jabatan</td>
    <td style="padding:5px 4px; vertical-align:top;">:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{JABATAN_GUKAR}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">4.</td>
    <td style="padding:5px 4px; vertical-align:top;">Maksud Perjalanan Dinas</td>
    <td style="padding:5px 4px; vertical-align:top;">:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{NAMA_KEGIATAN}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">5.</td>
    <td style="padding:5px 4px; vertical-align:top;">Alat Angkut yang dipergunakan</td>
    <td style="padding:5px 4px; vertical-align:top;">:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{ALAT_ANGKUT}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">6.</td>
    <td style="padding:5px 4px; vertical-align:top;">a. Tempat berjalan<br/>b. Tempat Tujuan</td>
    <td style="padding:5px 4px; vertical-align:top;">:<br/>:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{NAMA_SEKOLAH}}<br/>{{TEMPAT}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">7.</td>
    <td style="padding:5px 4px; vertical-align:top;">a. Lamanya Perjalanan Dinas<br/>b. Tanggal berangkat<br/>c. Tanggal harus kembali</td>
    <td style="padding:5px 4px; vertical-align:top;">:<br/>:<br/>:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{LAMA_PERJALANAN}}<br/>{{TANGGAL_BERANGKAT}}<br/>{{TANGGAL_KEMBALI}}</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">8.</td>
    <td colspan="3" style="padding:5px 4px;">Pengikut : Nama &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Pangkat &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Jabatan</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td colspan="4" style="height:56px;"></td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">9.</td>
    <td style="padding:5px 4px; vertical-align:top;">Pembebanan anggaran : a. Instansi<br/><span style="display:inline-block; width:138px;"></span>b. Mata Anggaran</td>
    <td style="padding:5px 4px; vertical-align:top;">:<br/>:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{NAMA_SEKOLAH}}<br/>......................................................</td>
  </tr>
  <tr style="border-bottom:1px solid #000;">
    <td style="padding:5px 4px; vertical-align:top;">10.</td>
    <td style="padding:5px 4px; vertical-align:top;">Keterangan lain-lain</td>
    <td style="padding:5px 4px; vertical-align:top;">:</td>
    <td style="padding:5px 4px; vertical-align:top;">{{KETERANGAN_LAIN}}</td>
  </tr>
</table>
<div style="margin-top:20px; display:flex; justify-content:flex-end;">
  <div style="min-width:240px; text-align:left; line-height:1.4;">
    <p>Dikeluarkan di: {{KOTA_SURAT}}</p>
    <p>Pada Tanggal : {{TANGGAL_SURAT}}</p>
    <p>Kepala Sekolah</p>
    {{TTD_VISUAL}}
    <p style="font-weight:bold; text-decoration:underline; position:relative; z-index:10;">{{NAMA_KEPSEK}}</p>
    <p style="font-size:0.92em; position:relative; z-index:10;">{{NIP_KEPSEK}}</p>
  </div>
</div>
---HALAMAN---
<div style="font-size:0.9em;">
  <table style="width:100%; border-collapse:collapse; margin-bottom:6px;">
    <tr>
      <td style="width:5%;">I.</td>
      <td style="width:45%;"></td>
      <td style="width:22%; vertical-align:top;">Berangkat dari<br/>(Tempat Kedudukan)<br/>Ke<br/>Pada tanggal<br/>Kepala<br/>NIP</td>
      <td style="width:28%; vertical-align:top;">: {{NAMA_SEKOLAH}}<br/><br/>: {{TEMPAT}}<br/>: {{TANGGAL_BERANGKAT}}<br/>:<br/>:</td>
    </tr>
  </table>
  <table style="width:100%; border-collapse:collapse; border:1px solid #000;">
    <tr>
      <td style="width:5%; border:1px solid #000; padding:6px; vertical-align:top;">II.</td>
      <td style="width:18%; border:1px solid #000; padding:6px; vertical-align:top;">Tiba di<br/>Pada tanggal<br/><br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="width:27%; border:1px solid #000; padding:6px; vertical-align:top;">:<br/>:</td>
      <td style="width:22%; border:1px solid #000; padding:6px; vertical-align:top;">Berangkat dari<br/>Ke<br/>Pada tanggal<br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="width:28%; border:1px solid #000; padding:6px; vertical-align:top;">:<br/>:<br/>:</td>
    </tr>
    <tr>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">III.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">Tiba di<br/>Pada tanggal<br/><br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">:<br/>:</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">Berangkat dari<br/>Ke<br/>Pada tanggal<br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">:<br/>:<br/>:</td>
    </tr>
    <tr>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">IV.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">Tiba di<br/>Pada tanggal<br/><br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">:<br/>:</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">Berangkat dari<br/>Ke<br/>Pada tanggal<br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">:<br/>:<br/>:</td>
    </tr>
    <tr>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">V.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">Tiba kembali di<br/>Pada tanggal<br/><br/><br/>Kepala<br/><br/><br/><br/>NIP.</td>
      <td style="border:1px solid #000; padding:6px; vertical-align:top;">: (Tempat Kedudukan)<br/>:</td>
      <td colspan="2" style="border:1px solid #000; padding:6px; vertical-align:top;">
        <p style="text-align:justify; margin-bottom:14px;">Telah diperiksa, dengan keterangan bahwa perjalanan tersebut di atas benar dilakukan atas perintahnya dan semata-mata untuk kepentingan jabatan dalam waktu sesingkat-singkatnya.</p>
        <p>Kepala {{NAMA_SEKOLAH}}</p>
        {{TTD_VISUAL}}
        <p style="font-weight:bold; text-decoration:underline; position:relative; z-index:10;">{{NAMA_KEPSEK}}</p>
        <p style="font-size:0.92em; position:relative; z-index:10;">{{NIP_KEPSEK}}</p>
      </td>
    </tr>
  </table>
</div>
---HALAMAN---
<div style="padding-top:16px;">
  <h2 style="text-align:center; font-weight:bold; text-transform:uppercase; font-size:1.1em; margin-bottom:24px;">LAPORAN MELAKSANAKAN TUGAS</h2>
  <table style="width:100%; border-collapse:collapse; margin-bottom:18px;">
    <tr><td style="width:22%; padding:2px 0;">Nama</td><td style="width:3%;">:</td><td>{{NAMA_GUKAR}}</td></tr>
    <tr><td style="padding:2px 0;">Jabatan</td><td>:</td><td>{{JABATAN_GUKAR}}</td></tr>
    <tr><td style="padding:2px 0;">Unit Kerja</td><td>:</td><td>{{NAMA_SEKOLAH}}</td></tr>
    <tr><td style="padding:2px 0;">Tugas</td><td>:</td><td>{{NAMA_KEGIATAN}}</td></tr>
    <tr><td style="padding:2px 0;">Hari / Tanggal</td><td>:</td><td>{{HARI_TANGGAL}}</td></tr>
    <tr><td style="padding:2px 0;">Tempat</td><td>:</td><td>{{TEMPAT}}</td></tr>
    <tr><td style="padding:2px 0;">Isi Laporan</td><td>:</td><td></td></tr>
  </table>
  <div style="line-height:2.1; letter-spacing:1px;">
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................<br/>
    ..........................................................................................................................
  </div>
  <div style="text-align:center; margin-top:44px;">
    <p style="margin-bottom:64px;">Yang melakukan perjalanan</p>
    <p>({{NAMA_GUKAR}})</p>
  </div>
</div>
---HALAMAN---
<div style="padding-top:12px;">
  <h2 style="text-align:center; font-weight:bold; text-transform:uppercase; font-size:1.05em; margin-bottom:14px;">DOKUMENTASI</h2>
  <div style="border:1px solid #000; height:245mm; width:100%;"></div>
</div>`
      }
    ];

    const DEFAULT_STUDENTS = [];

    const DEFAULT_GUKAR = [];
