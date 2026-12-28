const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const http = require('http');
const https = require('https');
const puppeteer = require('puppeteer'); // Library untuk HTML to PDF

function downloadFile(url, dest, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 5) {
      return reject(new Error('Terlalu banyak redirect saat mengunduh'));
    }

    const client = url.startsWith('http://') ? http : https;
    const file = fs.createWriteStream(dest);

    client.get(url, (response) => {
      if (
        response.statusCode >= 300 &&
        response.statusCode < 400 &&
        response.headers.location
      ) {
        file.close();
        fs.unlink(dest, () => {});
        const nextUrl = new URL(response.headers.location, url).toString();
        return resolve(downloadFile(nextUrl, dest, redirectCount + 1));
      }

      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(dest, () => {});
        return reject(new Error(`Gagal mengunduh: ${response.statusCode}`));
      }

      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      file.close();
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

function sanitizeSegment(value, fallback = 'Umum') {
  const cleaned = String(value || '')
    .trim()
    .replace(/[\/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, ' ');
  return cleaned || fallback;
}

function parseFileList(rawValue) {
  if (!rawValue) return [];
  if (Array.isArray(rawValue)) return rawValue.filter(Boolean);

  const str = String(rawValue).trim();
  if (!str || str === '[]' || str === 'null') return [];

  if (str.startsWith('[') && str.endsWith(']')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch (_) {}
  }

  return str
    .split(',')
    .map((s) => s.replace(/[\[\]"]/g, '').trim())
    .filter(Boolean);
}

function extractFileKey(rawData) {
  const list = parseFileList(rawData);
  return list.length > 0 ? String(list[0]).trim() : null;
}

function normalizeMonthName(rawMonth, fallbackDate) {
  const map = {
    '1': 'Januari', '01': 'Januari', 'januari': 'Januari', 'january': 'Januari',
    '2': 'Februari', '02': 'Februari', 'februari': 'Februari', 'february': 'Februari',
    '3': 'Maret', '03': 'Maret', 'maret': 'Maret', 'march': 'Maret',
    '4': 'April', '04': 'April', 'april': 'April',
    '5': 'Mei', '05': 'Mei', 'mei': 'Mei', 'may': 'Mei',
    '6': 'Juni', '06': 'Juni', 'juni': 'Juni', 'june': 'Juni',
    '7': 'Juli', '07': 'Juli', 'juli': 'Juli', 'july': 'Juli',
    '8': 'Agustus', '08': 'Agustus', 'agustus': 'Agustus', 'august': 'Agustus',
    '9': 'September', '09': 'September', 'september': 'September',
    '10': 'Oktober', 'oktober': 'Oktober', 'october': 'Oktober',
    '11': 'November', 'november': 'November',
    '12': 'Desember', 'desember': 'Desember', 'december': 'Desember',
  };

  if (rawMonth !== undefined && rawMonth !== null && String(rawMonth).trim() !== '') {
    const key = String(rawMonth).trim().toLowerCase();
    if (map[key]) return map[key];
    return sanitizeSegment(rawMonth, 'Desember');
  }

  return fallbackDate.toLocaleString('id-ID', {
    month: 'long',
    timeZone: 'Asia/Makassar',
  });
}

async function generatePdfFromUrl(url, destPath) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });

  await page.pdf({
    path: destPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0cm', right: '0cm', bottom: '0cm', left: '0cm' },
  });

  await browser.close();
}

async function backupLaporanKinerja(client, baseLocalFolder, baseUrl) {
  console.log('Mengambil data Laporan Kinerja...');

  let rows = [];
  try {
    const res = await client.query(`
      SELECT *
      FROM laporan_kinerja
      ORDER BY COALESCE(tanggal, created_at) DESC
    `);
    rows = res.rows || [];
  } catch (err) {
    console.warn('Lewati backup Laporan Kinerja (cek nama tabel/kolom):', err.message);
    return;
  }

  if (rows.length === 0) {
    console.log('Tidak ada data Laporan Kinerja untuk di-backup.');
    return;
  }

  for (const item of rows) {
    const refDate = item.tanggal ? new Date(item.tanggal) : new Date();
    const validDate = isNaN(refDate.getTime()) ? new Date() : refDate;

    const year = sanitizeSegment(
      item.tahun || item.periode_tahun || validDate.getFullYear(),
      String(validDate.getFullYear())
    );
    const month = normalizeMonthName(item.bulan || item.periode_bulan, validDate);

    const jenisLaporan = sanitizeSegment(
      item.jenis_laporan || item.kategori || item.nama_kegiatan || `Laporan-${item.id}`,
      'Umum'
    );

    // Sejajar dengan Inspeksi & Surveilan di dalam <year>/<month>/
    const targetDir = path.join(
      baseLocalFolder,
      year,
      month,
      'Laporan Kinerja',
      jenisLaporan
    );
    fs.mkdirSync(targetDir, { recursive: true });

    const rawFiles = [
      ...parseFileList(item.file_url),
      ...parseFileList(item.file_path),
      ...parseFileList(item.file_key),
      ...parseFileList(item.lampiran),
      ...parseFileList(item.dokumen),
    ];

    for (const entry of rawFiles) {
      const isFullUrl = /^https?:\/\//i.test(entry);
      const downloadUrl = isFullUrl
        ? entry
        : `${baseUrl}${String(entry).replace(/^\/+/, '')}`;
      const rawName = decodeURIComponent(
        String(entry).split('/').pop().split('?')[0] || `kinerja_${item.id}`
      );
      const cleanName = sanitizeSegment(rawName, `kinerja_${item.id}`);
      const destPath = path.join(targetDir, `${item.id}_${cleanName}`);

      try {
        await downloadFile(downloadUrl, destPath);
      } catch (err) {
        console.error(`Gagal unduh Laporan Kinerja (${cleanName}):`, err.message);
      }
    }

    const meta = {
      id: item.id,
      tahun: year,
      bulan: month,
      jenis_laporan: item.jenis_laporan || item.kategori || null,
      judul: item.judul || item.nama_kegiatan || null,
      penanggung_jawab: item.penanggung_jawab || null,
      status: item.status || null,
      tanggal: item.tanggal || null,
    };

    fs.writeFileSync(
      path.join(targetDir, `meta_${item.id}.json`),
      JSON.stringify(meta, null, 2),
      'utf8'
    );
  }

  console.log(`Berhasil memproses ${rows.length} data Laporan Kinerja.`);
}

async function main() {
  const client = new Client({ connectionString: process.env.SUPABASE_DB_URL });
  await client.connect();

  console.log('Mengambil data dari database...');

  const res = await client.query(`
    SELECT * FROM reports
    WHERE surat_tugas IS NOT NULL
      AND surat_tugas != '[]'
    ORDER BY tanggal DESC
  `);

  const reports = res.rows;

  const baseLocalFolder = './backup-temp';
  const appOrigin = (
    process.env.APP_URL || 'https://monica-imut.vickyariesta-id.workers.dev'
  ).replace(/\/+$/, '');
  const baseUrl = `${appOrigin}/api/r2/`;
  const cetakUrl = `${appOrigin}/cetak/`;

  if (fs.existsSync(baseLocalFolder)) {
    fs.rmSync(baseLocalFolder, { recursive: true, force: true });
  }

  for (const report of reports) {
    let date = new Date();
    if (report.tanggal) {
      const parsedDate = new Date(report.tanggal);
      if (!isNaN(parsedDate.getTime())) date = parsedDate;
    }

    const year = date.getFullYear();
    const month = date.toLocaleString('id-ID', {
      month: 'long',
      timeZone: 'Asia/Makassar',
    });

    // --- 1. TENTUKAN JENIS UTAMA (Anti-Typo) ---
    const rawJenis = (report.jenis_kegiatan || '').trim().toLowerCase();
    let jenisUtama = 'Lainnya';

    if (rawJenis.includes('inspeksi')) {
      jenisUtama = 'Inspeksi';
    } else if (
      rawJenis.includes('surveilan') ||
      rawJenis.includes('survailen') ||
      rawJenis.includes('surveilans')
    ) {
      jenisUtama = 'Surveilan';
    } else if (rawJenis.includes('inpres')) {
      jenisUtama = 'Inpres';
    }

    // --- 2. TENTUKAN DETAIL KEGIATAN (Anti-Typo) ---
    let detailKegiatan = 'Lainnya';

    if (rawJenis.includes('cpib kapal')) {
      detailKegiatan = 'CPIB Kapal';
    } else if (rawJenis.includes('cpib')) {
      detailKegiatan = 'CPIB';
    } else if (rawJenis.includes('cbib')) {
      detailKegiatan = 'CBIB';
    } else if (rawJenis.includes('haccp')) {
      detailKegiatan = 'HACCP';
    } else if (rawJenis.includes('skp')) {
      detailKegiatan = 'SKP';
    } else if (rawJenis.includes('spdi')) {
      detailKegiatan = 'SPDI';
    }

    const namaPerusahaan = sanitizeSegment(
      report.nama_perusahaan || `Laporan-ID-${report.id}`,
      `Laporan-ID-${report.id}`
    );

    const tglFolderStr = `${String(date.getDate()).padStart(2, '0')}-${String(
      date.getMonth() + 1
    ).padStart(2, '0')}-${date.getFullYear()}`;

    let namaKetua = 'Tanpa-Ketua';
    if (report.petugas_pelaksana) {
      const petugasArr = String(report.petugas_pelaksana).split('|');
      const ketuaData = petugasArr.find((p) => p.toLowerCase().includes('(ketua)'));
      if (ketuaData) {
        namaKetua = ketuaData.split('(')[0].trim();
      } else if (petugasArr.length > 0) {
        namaKetua = petugasArr[0].split('(')[0].trim();
      }
    }

    namaKetua = sanitizeSegment(namaKetua, 'Tanpa-Ketua');
    const namaSubFolder = `${tglFolderStr}_${namaKetua}`;

    const folderPath = path.join(
      baseLocalFolder,
      String(year),
      month,
      jenisUtama,
      detailKegiatan,
      namaPerusahaan,
      namaSubFolder
    );

    fs.mkdirSync(folderPath, { recursive: true });

    // --- 3. PROSES UNDUH FILE ASLI (Surat Tugas, dll) ---
    const fileColumns = [
      { key: report.surat_tugas },
      { key: report.berkas_kegiatan },
      { key: report.berkas_perbaikan },
      { key: report.berkas_pemeriksaan_tindakan_perbaikan },
    ];

    for (const fileInfo of fileColumns) {
      if (!fileInfo.key) continue;

      const fileKeys = parseFileList(fileInfo.key);
      for (let i = 0; i < fileKeys.length; i++) {
        const key = extractFileKey(fileKeys[i]);
        if (!key) continue;

        const isFullUrl = /^https?:\/\//i.test(key);
        const downloadUrl = isFullUrl ? key : `${baseUrl}${key.replace(/^\/+/, '')}`;
        const fileName = sanitizeSegment(
          decodeURIComponent(key.split('/').pop().split('?')[0]) || `file_${report.id}_${i}`,
          `file_${report.id}_${i}`
        );
        const destPath = path.join(folderPath, fileName);

        try {
          await downloadFile(downloadUrl, destPath);
        } catch (error) {
          console.error(`Gagal mengunduh ${fileName}: ${error.message}`);
        }
      }
    }

    // --- 4. PROSES GENERATE PDF LAPORAN DARI TEMPLATE HTML ---
    const namaFilePdf = `Laporan_${report.id}_${namaPerusahaan}.pdf`;
    const pdfLaporanPath = path.join(folderPath, namaFilePdf);
    const urlCetak = `${cetakUrl}${report.id}`;

    try {
      console.log(`Membuat PDF Laporan dari ${urlCetak}...`);
      await generatePdfFromUrl(urlCetak, pdfLaporanPath);
      console.log(`BERHASIL: ${namaFilePdf}`);
    } catch (error) {
      console.error(`Gagal membuat PDF Laporan: ${error.message}`);
    }

    // --- 5. BUAT FILE CSV ---
    const csvHeader = 'ID,Nama Perusahaan,Tanggal,Pelaksana,Hasil,Kendala\n';
    const csvRow = `"${report.id}","${report.nama_perusahaan || ''}","${report.tanggal || ''}","${report.petugas_pelaksana || ''}","${report.hasil_kegiatan || ''}","${report.kendala || ''}"`;
    const namaFileCsv = `data_${report.id}.csv`;
    fs.writeFileSync(path.join(folderPath, namaFileCsv), csvHeader + csvRow, 'utf8');
  }

  // --- 6. BACKUP LAPORAN KINERJA (SEJAJAR DENGAN INSPEKSI & SURVEILAN) ---
  await backupLaporanKinerja(client, baseLocalFolder, baseUrl);

  await client.end();
  console.log(`Berhasil memproses ${reports.length} laporan perjalanan dinas.`);

  console.log('Mengunggah ke Google Drive...');
  try {
    execSync(`rclone copy ${baseLocalFolder} "gdrive:BACKUP MONICA IMUT"`, {
      stdio: 'inherit',
    });
    console.log('Upload ke Google Drive BERHASIL!');
  } catch (error) {
    console.error('Gagal upload ke Google Drive:', error.message);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Terjadi kesalahan:', err);
  process.exit(1);
});