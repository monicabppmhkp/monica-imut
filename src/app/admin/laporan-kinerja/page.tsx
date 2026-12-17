'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Layout from '@/components/Layout';

type ModePeriode = 'Bulan' | 'Triwulan' | 'Semester' | 'Tahun';
type ModeTampilan = 'kartu' | 'tabel';

interface JenisLaporanItem {
  id: string;
  namaLaporan: string;
  penanggungJawab: string;
  catatan?: string;
}

interface LaporanTersimpan {
  id: string;
  kategori: string;
  namaLaporan: string;
  penanggungJawab?: string;
  namaFile: string;
  ukuranFile: string;
  fileUrl: string;
  storagePath: string;
  tahun: string;
  bulan: string;
  triwulan: string;
  semester: string;
  periodeLabel: string;
  waktuUpload: string;
  tanggalJamUpload: string;
}

interface KegiatanModalState {
  mode: ModePeriode;
  editingItem?: JenisLaporanItem;
  namaLaporan: string;
  penanggungJawab: string;
  catatan: string;
}

const LAPORAN_BULANAN: JenisLaporanItem[] = [
  {
    id: 'bln-1',
    namaLaporan: 'LAPORAN CAPAIAN OUTPUT/IKPA',
    penanggungJawab: 'Bakti Dwi Prasetiyono, S.Sos',
  },
  {
    id: 'bln-2',
    namaLaporan: 'LAPORAN MONEV BAPPENAS',
    penanggungJawab: 'Renest Danardono, S.T, M.Kom',
  },
  {
    id: 'bln-3',
    namaLaporan: 'LAPORAN SPIP',
    penanggungJawab: 'Renest Danardono, S.T, M.Kom',
  },
  {
    id: 'bln-4',
    namaLaporan: 'LAPORAN PENGADUAN',
    penanggungJawab: 'Ni Ketut Wijasari, A.Md., S.Pi',
  },
  {
    id: 'bln-5',
    namaLaporan: 'LPJ BENDAHARA PENGELUARAN',
    penanggungJawab: 'Pebrianto, A.Md',
  },
  {
    id: 'bln-6',
    namaLaporan: 'LPJ BENDAHARA PENERIMAAN & LAP. KEUANGAN',
    penanggungJawab: 'Ida Ayu Ratnaningsih, A.Md',
  },
  {
    id: 'bln-7',
    namaLaporan: 'LAPORAN PENGGUNAAN BBM',
    penanggungJawab: 'Pebrianto, A.Md',
    catatan: 'INTERNAL',
  },
  {
    id: 'bln-8',
    namaLaporan: 'LAPORAN BMN',
    penanggungJawab: 'Efendi Setiawan, S.H.',
    catatan: 'BULANAN / TRIWULAN / SMT',
  },
];

const LAPORAN_TRIWULANAN: JenisLaporanItem[] = [
  {
    id: 'tw-1',
    namaLaporan: 'LAPORAN CAPAIAN KINERJA',
    penanggungJawab: 'Katimja',
  },
  {
    id: 'tw-2',
    namaLaporan: 'LAPORAN OFFICIAL CONTROL',
    penanggungJawab: 'Lestari, S.Si',
  },
  {
    id: 'tw-3',
    namaLaporan: 'LAPORAN KEPATUHAN',
    penanggungJawab: 'Ni Ketut Sri Widiarti, S.Pi',
  },
  {
    id: 'tw-4',
    namaLaporan: 'LAPORAN MONEV KINERJA/ KINERJAKU',
    penanggungJawab: 'Renest Danardono, S.T, M.Kom',
  },
  {
    id: 'tw-5',
    namaLaporan: 'LAPORAN E-SAKIP PAN RB',
    penanggungJawab: 'Gregory Rama Darantiah Ruing, S.T.',
  },
  {
    id: 'tw-6',
    namaLaporan: 'LAPORAN PERKEMBANGAN PKS',
    penanggungJawab: 'Octovianus, S.St.Pi, MP',
  },
  {
    id: 'tw-7',
    namaLaporan: 'LAPORAN MONEV MR',
    penanggungJawab: 'Ida Ayu Ratnaningsih, A.Md',
  },
  {
    id: 'tw-8',
    namaLaporan: 'LKJ',
    penanggungJawab: 'Renest Danardono, S.T, M.Kom',
  },
  {
    id: 'tw-9',
    namaLaporan: 'LAPORAN MONEV RENCANA AKSI',
    penanggungJawab: 'Bakti Dwi Prasetiyono, S.Sos',
  },
  {
    id: 'tw-10',
    namaLaporan: 'MONEV ZI/WBK/ TINDAK LANJUT',
    penanggungJawab: 'Renest Danardono, S.T, M.Kom',
  },
  {
    id: 'tw-11',
    namaLaporan: 'LAPORAN AGEN PERUBAHAN',
    penanggungJawab: 'Efendi Setiawan, S.H.',
  },
  {
    id: 'tw-12',
    namaLaporan: 'LAPORAN SKM/ TINDAK LANJUT',
    penanggungJawab: 'Ni Desak Nyoman Pradnyani, S.St.Pi., M.P',
  },
  {
    id: 'tw-13',
    namaLaporan: 'PIPK',
    penanggungJawab: 'Ida Ayu Ratnaningsih, A.Md',
  },
  {
    id: 'tw-14',
    namaLaporan: 'LAPORAN REWARD DAN PUNISHMENT',
    penanggungJawab: 'Ni Desak Nyoman Pradnyani, S.St.Pi., M.P',
  },
  {
    id: 'tw-15',
    namaLaporan: 'LAPORAN MONEV PEMANFAATAN TI',
    penanggungJawab: 'drh. Adam Saba Anggara',
  },
  {
    id: 'tw-16',
    namaLaporan: 'LAPORAN MONEV PENGEMBANGAN KOMPETENSI PEGAWAI',
    penanggungJawab: 'I Dewa Gede Eka Saputra',
  },
  {
    id: 'tw-17',
    namaLaporan: 'LAPORAN MONEV PENGENDALIAN GRATIFIKASI',
    penanggungJawab: 'Ni Ketut Sri Widiarti, S.Pi',
  },
  {
    id: 'tw-18',
    namaLaporan: 'LAPORAN EVALUASI PENERAPAN WISTLE BLOWING',
    penanggungJawab: 'Ni Ketut Wijasari, A.Md., S.Pi',
  },
];

const LAPORAN_TAHUNAN: JenisLaporanItem[] = [
  {
    id: 'thn-1',
    namaLaporan: 'LAPORAN MONEV STANDAR PELAYANAN',
    penanggungJawab: 'Ari Tri Ramdhani, S.Si',
  },
  {
    id: 'thn-2',
    namaLaporan: 'LAPORAN TAHUNAN',
    penanggungJawab: 'drh. Adam Saba Anggara',
  },
  {
    id: 'thn-3',
    namaLaporan: 'LAPORAN MONEV MUTASI/ PENEMPATAN PEGAWAI',
    penanggungJawab: 'Inna Safira, A.Md.T.P.',
  },
  {
    id: 'thn-4',
    namaLaporan: 'LAPORAN HASIL PENGAWASAN APIP',
    penanggungJawab: 'Renest Danardono, S.T, M.Kom',
  },
  {
    id: 'thn-5',
    namaLaporan: 'LAPORAN PPID',
    penanggungJawab: 'Yurike Kurnila Prastika, S.Si',
  },
  {
    id: 'thn-6',
    namaLaporan: 'LAPORAN AUDIT INTERNAL',
    penanggungJawab: 'Ni Made Swigani Umita, S.Tr.Pi',
  },
  {
    id: 'thn-7',
    namaLaporan: 'LAPORAN UJI BANDING/ PROFISIENSI',
    penanggungJawab: 'Ni Ketut Sri Widiarti, S.Pi',
  },
  {
    id: 'thn-8',
    namaLaporan: 'LAPORAN VERIFIKASI VALIDASI METODE',
    penanggungJawab: 'Imanuddin Razaq, S.Pi',
  },
  {
    id: 'thn-9',
    namaLaporan: 'LAPORAN KAJI ULANG MANAJEMEN',
    penanggungJawab: 'Ni Luh Sunarsih, S.St.Pi',
  },
];

const LAPORAN_SEMESTERAN: JenisLaporanItem[] = [
  {
    id: 'smt-1',
    namaLaporan: 'LAPORAN BMN',
    penanggungJawab: 'Efendi Setiawan, S.H.',
    catatan: 'BULANAN / TRIWULAN / SMT',
  },
];

const DEFAULT_CONFIG_LAPORAN: Record<ModePeriode, JenisLaporanItem[]> = {
  Bulan: LAPORAN_BULANAN,
  Triwulan: LAPORAN_TRIWULANAN,
  Semester: LAPORAN_SEMESTERAN,
  Tahun: LAPORAN_TAHUNAN,
};

const BULAN_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const TRIWULAN_LIST = [
  'Triwulan I (Jan - Mar)',
  'Triwulan II (Apr - Jun)',
  'Triwulan III (Jul - Sep)',
  'Triwulan IV (Okt - Des)',
];

const SEMESTER_LIST = ['Semester I (Jan - Jun)', 'Semester II (Jul - Des)'];
const TAHUN_MIN = 2024;
const TAHUN_MAX = 2100;

const BULAN_TO_TRIWULAN: Record<string, string> = {
  Januari: 'Triwulan I (Jan - Mar)',
  Februari: 'Triwulan I (Jan - Mar)',
  Maret: 'Triwulan I (Jan - Mar)',
  April: 'Triwulan II (Apr - Jun)',
  Mei: 'Triwulan II (Apr - Jun)',
  Juni: 'Triwulan II (Apr - Jun)',
  Juli: 'Triwulan III (Jul - Sep)',
  Agustus: 'Triwulan III (Jul - Sep)',
  September: 'Triwulan III (Jul - Sep)',
  Oktober: 'Triwulan IV (Okt - Des)',
  November: 'Triwulan IV (Okt - Des)',
  Desember: 'Triwulan IV (Okt - Des)',
};

const BULAN_TO_SEMESTER: Record<string, string> = {
  Januari: 'Semester I (Jan - Jun)',
  Februari: 'Semester I (Jan - Jun)',
  Maret: 'Semester I (Jan - Jun)',
  April: 'Semester I (Jan - Jun)',
  Mei: 'Semester I (Jan - Jun)',
  Juni: 'Semester I (Jan - Jun)',
  Juli: 'Semester II (Jul - Des)',
  Agustus: 'Semester II (Jul - Des)',
  September: 'Semester II (Jul - Des)',
  Oktober: 'Semester II (Jul - Des)',
  November: 'Semester II (Jul - Des)',
  Desember: 'Semester II (Jul - Des)',
};

function formatUkuran(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTanggalJamUpload(date: Date = new Date()): string {
  const tanggal = date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const jam = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${tanggal} • ${jam} WITA`;
}

function resolveTanggalJamUpload(row: any, waktuUpload: string): string {
  const rawTimestamp =
    row?.tanggalJamUpload ??
    row?.tanggal_jam_upload ??
    row?.createdAt ??
    row?.created_at ??
    row?.uploadedAt ??
    row?.uploaded_at;

  if (rawTimestamp) {
    const parsed = new Date(String(rawTimestamp));
    if (!Number.isNaN(parsed.getTime())) {
      return formatTanggalJamUpload(parsed);
    }
    return String(rawTimestamp);
  }

  if (waktuUpload) {
    const hariIni = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    return waktuUpload.includes('•') || /\d{1,4}/.test(waktuUpload.replace(/^\d{1,2}:\d{2}$/, ''))
      ? waktuUpload
      : `${hariIni} • ${waktuUpload}`;
  }

  return '-';
}

function mapRowToLaporan(row: any): LaporanTersimpan {
  const storagePath = String(row.storagePath ?? row.storage_path ?? '');
  const rawFileUrl = String(row.fileUrl ?? row.file_url ?? '');
  const fileUrl =
    rawFileUrl && !rawFileUrl.startsWith('http')
      ? rawFileUrl
      : storagePath
      ? `/api/r2/${storagePath}`
      : rawFileUrl;

  const waktuUpload = String(row.waktuUpload ?? row.waktu_upload ?? '');

  return {
    id: String(row.id),
    kategori: String(row.kategori ?? ''),
    namaLaporan: String(row.namaLaporan ?? row.nama_laporan ?? ''),
    penanggungJawab: String(row.penanggungJawab ?? row.penanggung_jawab ?? ''),
    namaFile: String(row.namaFile ?? row.nama_file ?? ''),
    ukuranFile: String(row.ukuranFile ?? row.ukuran_file ?? ''),
    fileUrl,
    storagePath,
    tahun: String(row.tahun ?? '2026'),
    bulan: String(row.bulan ?? 'Desember'),
    triwulan: String(row.triwulan ?? TRIWULAN_LIST[3]),
    semester: String(row.semester ?? SEMESTER_LIST[1]),
    periodeLabel: String(row.periodeLabel ?? row.periode_label ?? ''),
    waktuUpload,
    tanggalJamUpload: resolveTanggalJamUpload(row, waktuUpload),
  };
}

export default function LaporanKinerjaPage() {
  const isAdmin = true;
  const [modePeriode, setModePeriode] = useState<ModePeriode>('Bulan');
  const [modeTampilan, setModeTampilan] = useState<ModeTampilan>('kartu');
  const [tahun, setTahun] = useState<string>('2026');
  const [tahunInput, setTahunInput] = useState<string>('2026');
  const [bulan, setBulan] = useState<string>('Desember');
  const [triwulan, setTriwulan] = useState<string>(TRIWULAN_LIST[3]);
  const [semester, setSemester] = useState<string>(SEMESTER_LIST[1]);

  const [daftarPegawai, setDaftarPegawai] = useState<string[]>([]);
  const [pjDropdownTerbuka, setPjDropdownTerbuka] = useState<boolean>(false);
  const pjDropdownRef = useRef<HTMLDivElement | null>(null);

  const [configLaporan, setConfigLaporan] =
    useState<Record<ModePeriode, JenisLaporanItem[]>>(DEFAULT_CONFIG_LAPORAN);
  const [kegiatanModal, setKegiatanModal] = useState<KegiatanModalState | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<Record<string, File>>({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusPesan, setStatusPesan] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [riwayatLaporan, setRiwayatLaporan] = useState<LaporanTersimpan[]>([]);

  useEffect(() => {
    let active = true;

    const fetchPegawai = async () => {
      try {
        const res = await fetch('/api/pegawai', { cache: 'no-store' });
        const json = await res.json();
        if (active && res.ok && json.status === 'success' && Array.isArray(json.data)) {
          setDaftarPegawai(json.data);
        }
      } catch {
        // tetap izinkan input manual bila gagal memuat daftar pegawai
      }
    };

    fetchPegawai();
    return () => {
      active = false;
    };
  }, []);

  const fetchConfigKegiatan = useCallback(async () => {
    try {
      const res = await fetch('/api/laporan-kinerja/config', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok || json.status !== 'success' || !Array.isArray(json.data)) {
        return;
      }
      if (json.data.length === 0) return;

      const grouped: Record<ModePeriode, JenisLaporanItem[]> = {
        Bulan: [...LAPORAN_BULANAN],
        Triwulan: [...LAPORAN_TRIWULANAN],
        Semester: [...LAPORAN_SEMESTERAN],
        Tahun: [...LAPORAN_TAHUNAN],
      };

      for (const row of json.data) {
        const mode = row.mode_periode as ModePeriode;
        if (!grouped[mode]) continue;

        const mapped: JenisLaporanItem = {
          id: String(row.id),
          namaLaporan: String(row.nama_laporan),
          penanggungJawab: String(row.penanggung_jawab),
          catatan: row.catatan ? String(row.catatan) : undefined,
        };

        const idx = grouped[mode].findIndex((item) => item.id === mapped.id);
        if (idx >= 0) {
          grouped[mode][idx] = mapped;
        } else {
          grouped[mode].push(mapped);
        }
      }

      setConfigLaporan(grouped);
    } catch {
      // biarkan fallback ke DEFAULT_CONFIG_LAPORAN bila tabel belum tersedia
    }
  }, []);

  useEffect(() => {
    fetchConfigKegiatan();
  }, [fetchConfigKegiatan]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pjDropdownRef.current && !pjDropdownRef.current.contains(event.target as Node)) {
        setPjDropdownTerbuka(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchLaporan = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const res = await fetch('/api/laporan-kinerja', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok || json.status !== 'success') {
        throw new Error(json?.message || 'Gagal memuat data laporan kinerja.');
      }
      setRiwayatLaporan((json.data || []).map(mapRowToLaporan));
    } catch (err: any) {
      setIsError(true);
      setStatusPesan(err?.message || 'Gagal memuat data laporan kinerja.');
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetchLaporan();
  }, [fetchLaporan]);

  const daftarJenisLaporan = configLaporan[modePeriode];

  const periodeLabel =
    modePeriode === 'Bulan'
      ? `${bulan} ${tahun}`
      : modePeriode === 'Triwulan'
      ? `${triwulan} • ${tahun}`
      : modePeriode === 'Semester'
      ? `${semester} • ${tahun}`
      : `Tahun ${tahun}`;

  const laporanPeriodeIni = riwayatLaporan.filter((item) => {
    if (item.tahun !== tahun) return false;
    if (modePeriode === 'Bulan') return item.bulan === bulan;
    if (modePeriode === 'Triwulan') return item.triwulan === triwulan;
    if (modePeriode === 'Semester') return item.semester === semester;
    return true;
  });

  const getLaporanTerbaruByJenis = (namaJenis: string) =>
    laporanPeriodeIni.find(
      (item) => item.kategori === namaJenis || item.namaLaporan === namaJenis
    );

  const terisiCount = daftarJenisLaporan.filter((item) =>
    Boolean(getLaporanTerbaruByJenis(item.namaLaporan))
  ).length;
  const persentaseTerisi =
    daftarJenisLaporan.length > 0
      ? Math.round((terisiCount / daftarJenisLaporan.length) * 100)
      : 0;

  const terapkanTahun = (nilaiAngka: number) => {
    const clamped = Math.min(TAHUN_MAX, Math.max(TAHUN_MIN, Math.round(nilaiAngka)));
    const str = String(clamped);
    setTahun(str);
    setTahunInput(str);
  };

  const handleStepTahun = (delta: number) => {
    const dasar = Number(tahun) || 2026;
    terapkanTahun(dasar + delta);
  };

  const handleResetFilter = () => {
    setModePeriode('Bulan');
    setTahun('2026');
    setTahunInput('2026');
    setBulan('Desember');
    setTriwulan(TRIWULAN_LIST[3]);
    setSemester(SEMESTER_LIST[1]);
    setSelectedFiles({});
    setStatusPesan(null);
    setIsError(false);
  };

  const handleBukaTambahKegiatan = () => {
    setPjDropdownTerbuka(false);
    setKegiatanModal({
      mode: modePeriode,
      namaLaporan: '',
      penanggungJawab: '',
      catatan: '',
    });
  };

  const handleBukaEditKegiatan = (item: JenisLaporanItem) => {
    setPjDropdownTerbuka(false);
    setKegiatanModal({
      mode: modePeriode,
      editingItem: item,
      namaLaporan: item.namaLaporan,
      penanggungJawab: item.penanggungJawab,
      catatan: item.catatan ?? '',
    });
  };

  const handleHapusKegiatan = async (item: JenisLaporanItem) => {
    setConfigLaporan((prev) => ({
      ...prev,
      [modePeriode]: prev[modePeriode].filter((row) => row.id !== item.id),
    }));

    try {
      const res = await fetch('/api/laporan-kinerja/config', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: modePeriode, id: item.id, namaLaporan: item.namaLaporan }),
      });
      const json = await res.json();
      if (!res.ok || json.status !== 'success') {
        throw new Error(json?.message || 'Gagal menghapus konfigurasi kegiatan.');
      }
      setIsError(false);
      setStatusPesan(`Kegiatan "${item.namaLaporan}" dihapus dari daftar ${modePeriode}.`);
    } catch (err: any) {
      setIsError(true);
      setStatusPesan(err?.message || 'Gagal menyimpan penghapusan kegiatan ke database.');
    }
  };

  const simpanPegawaiBaruJikaPerlu = async (nama: string): Promise<string> => {
    const trimmed = nama.trim();
    const sudahAda = daftarPegawai.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );

    if (sudahAda) {
      const cocok = daftarPegawai.find(
        (item) => item.toLowerCase() === trimmed.toLowerCase()
      );
      return cocok ?? trimmed;
    }

    try {
      const res = await fetch('/api/pegawai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama_pegawai: trimmed }),
      });
      const json = await res.json();
      const namaTersimpan =
        res.ok && json.status === 'success' && typeof json.data === 'string' && json.data.trim()
          ? json.data.trim()
          : trimmed;

      setDaftarPegawai((prev) => {
        if (prev.some((n) => n.toLowerCase() === namaTersimpan.toLowerCase())) {
          return prev;
        }
        return [...prev, namaTersimpan].sort((a, b) => a.localeCompare(b, 'id-ID'));
      });

      return namaTersimpan;
    } catch {
      setDaftarPegawai((prev) => {
        if (prev.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
          return prev;
        }
        return [...prev, trimmed].sort((a, b) => a.localeCompare(b, 'id-ID'));
      });
      return trimmed;
    }
  };

  const handleSimpanKegiatan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kegiatanModal) return;

    const namaBaru = kegiatanModal.namaLaporan.trim();
    const pjInput = kegiatanModal.penanggungJawab.trim();
    const catatanBaru = kegiatanModal.catatan.trim();

    if (!namaBaru || !pjInput) {
      setIsError(true);
      setStatusPesan('Nama laporan dan penanggung jawab wajib diisi.');
      return;
    }

    const pjBaru = await simpanPegawaiBaruJikaPerlu(pjInput);

    if (kegiatanModal.editingItem) {
      const namaLama = kegiatanModal.editingItem.namaLaporan;
      const urutanItem = configLaporan[kegiatanModal.mode].findIndex(
        (row) => row.id === kegiatanModal.editingItem!.id
      );
      const updatedItem: JenisLaporanItem = {
        ...kegiatanModal.editingItem,
        namaLaporan: namaBaru,
        penanggungJawab: pjBaru,
        catatan: catatanBaru || undefined,
      };

      setConfigLaporan((prev) => ({
        ...prev,
        [kegiatanModal.mode]: prev[kegiatanModal.mode].map((row) =>
          row.id === kegiatanModal.editingItem!.id ? updatedItem : row
        ),
      }));

      if (namaLama !== namaBaru) {
        setRiwayatLaporan((prev) =>
          prev.map((lap) =>
            lap.kategori === namaLama || lap.namaLaporan === namaLama
              ? {
                  ...lap,
                  kategori: namaBaru,
                  namaLaporan: namaBaru,
                  penanggungJawab: pjBaru,
                }
              : lap
          )
        );
      }

      try {
        const res = await fetch('/api/laporan-kinerja/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            mode: kegiatanModal.mode,
            urutan: urutanItem >= 0 ? urutanItem : 0,
            item: updatedItem,
            previous_nama_laporan: namaLama,
          }),
        });
        const json = await res.json();
        if (!res.ok || json.status !== 'success') {
          throw new Error(json?.message || 'Gagal menyimpan perubahan ke database.');
        }
        setIsError(false);
        setStatusPesan(`Kegiatan "${namaBaru}" dan penanggung jawab (${pjBaru}) diperbarui.`);
      } catch (err: any) {
        setIsError(true);
        setStatusPesan(err?.message || 'Gagal menyimpan perubahan ke database.');
      }
    } else {
      const prefix =
        kegiatanModal.mode === 'Bulan'
          ? 'bln'
          : kegiatanModal.mode === 'Triwulan'
          ? 'tw'
          : kegiatanModal.mode === 'Semester'
          ? 'smt'
          : 'thn';
      const urutanBaru = configLaporan[kegiatanModal.mode].length;
      const newItem: JenisLaporanItem = {
        id: `${prefix}-${Date.now()}`,
        namaLaporan: namaBaru,
        penanggungJawab: pjBaru,
        catatan: catatanBaru || undefined,
      };

      setConfigLaporan((prev) => ({
        ...prev,
        [kegiatanModal.mode]: [...prev[kegiatanModal.mode], newItem],
      }));

      try {
        const res = await fetch('/api/laporan-kinerja/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            mode: kegiatanModal.mode,
            urutan: urutanBaru,
            item: newItem,
          }),
        });
        const json = await res.json();
        if (!res.ok || json.status !== 'success') {
          throw new Error(json?.message || 'Gagal menyimpan kegiatan baru ke database.');
        }
        setIsError(false);
        setStatusPesan(`Kegiatan baru "${namaBaru}" ditambahkan ke mode ${kegiatanModal.mode}.`);
      } catch (err: any) {
        setIsError(true);
        setStatusPesan(err?.message || 'Gagal menyimpan kegiatan baru ke database.');
      }
    }

    setPjDropdownTerbuka(false);
    setKegiatanModal(null);
  };

  const handleSelectFile = (itemId: string, file: File | null) => {
    setStatusPesan(null);
    setIsError(false);
    setSelectedFiles((prev) => {
      const next = { ...prev };
      if (file) {
        next[itemId] = file;
      } else {
        delete next[itemId];
      }
      return next;
    });
  };

  const handleUploadItem = async (item: JenisLaporanItem) => {
    const file = selectedFiles[item.id];
    if (!file) {
      fileInputRefs.current[item.id]?.click();
      return;
    }

    const bulanTersimpan =
      modePeriode === 'Bulan'
        ? bulan
        : modePeriode === 'Triwulan'
        ? triwulan.includes('Triwulan I')
          ? 'Januari'
          : triwulan.includes('Triwulan II')
          ? 'April'
          : triwulan.includes('Triwulan III')
          ? 'Juli'
          : 'Oktober'
        : modePeriode === 'Semester'
        ? semester.includes('Semester I')
          ? 'Januari'
          : 'Juli'
        : 'Januari';

    const triwulanTersimpan =
      modePeriode === 'Triwulan' ? triwulan : BULAN_TO_TRIWULAN[bulanTersimpan];
    const semesterTersimpan =
      modePeriode === 'Semester' ? semester : BULAN_TO_SEMESTER[bulanTersimpan];

    const sekarang = new Date();
    const waktuUpload = sekarang.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const tanggalJamUpload = formatTanggalJamUpload(sekarang);

    setUploadingId(item.id);
    setStatusPesan(null);
    setIsError(false);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('kategori', item.namaLaporan);
      formData.append('nama_laporan', item.namaLaporan);
      formData.append('penanggung_jawab', item.penanggungJawab);
      formData.append('ukuran_file', formatUkuran(file.size));
      formData.append('tahun', tahun);
      formData.append('bulan', bulanTersimpan);
      formData.append('triwulan', triwulanTersimpan);
      formData.append('semester', semesterTersimpan);
      formData.append('periode_label', periodeLabel);
      formData.append('waktu_upload', waktuUpload);
      formData.append('tanggal_jam_upload', tanggalJamUpload);

      const res = await fetch('/api/laporan-kinerja', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || json.status !== 'success') {
        throw new Error(json?.message || 'Gagal mengunggah laporan kinerja.');
      }

      const itemBaru = mapRowToLaporan({
        ...json.data,
        tanggal_jam_upload:
          json.data?.tanggal_jam_upload ?? json.data?.tanggalJamUpload ?? tanggalJamUpload,
        waktu_upload: json.data?.waktu_upload ?? json.data?.waktuUpload ?? waktuUpload,
      });

      setRiwayatLaporan((prev) => [itemBaru, ...prev]);
      setSelectedFiles((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      if (fileInputRefs.current[item.id]) {
        fileInputRefs.current[item.id]!.value = '';
      }
      setIsError(false);
      setStatusPesan(
        `"${itemBaru.namaFile}" berhasil diunggah ke ${item.namaLaporan} (${periodeLabel}).`
      );
    } catch (err: any) {
      setIsError(true);
      setStatusPesan(err?.message || 'Gagal mengunggah laporan kinerja.');
    } finally {
      setUploadingId(null);
    }
  };

  const handleHapusLaporan = async (laporan: LaporanTersimpan) => {
    setDeletingId(laporan.id);
    setStatusPesan(null);
    setIsError(false);
    try {
      const params = new URLSearchParams({ id: laporan.id });
      if (laporan.storagePath) params.set('storagePath', laporan.storagePath);

      const res = await fetch(`/api/laporan-kinerja?${params.toString()}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || json.status !== 'success') {
        throw new Error(json?.message || 'Gagal menghapus file laporan.');
      }

      setRiwayatLaporan((prev) => prev.filter((row) => row.id !== laporan.id));
      setStatusPesan(`File "${laporan.namaFile}" berhasil dihapus.`);
    } catch (err: any) {
      setIsError(true);
      setStatusPesan(err?.message || 'Gagal menghapus file laporan.');
    } finally {
      setDeletingId(null);
    }
  };

  const keywordPj = (kegiatanModal?.penanggungJawab ?? '').trim().toLowerCase();
  const opsiPegawaiTersaring = keywordPj
    ? daftarPegawai.filter((nama) => nama.toLowerCase().includes(keywordPj))
    : daftarPegawai;

  return (
    <Layout>
      <div className="space-y-5">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              PUSAT KENDALI LAPORAN
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                Laporan Kinerja BPPMHKP DENPASAR
              </h1>
              {isAdmin && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Admin
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {periodeLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                handleResetFilter();
                fetchLaporan();
                fetchConfigKegiatan();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-sm transition-all cursor-pointer"
            >
              <span>↻</span>
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* PANEL ATAS: RINGKASAN + FILTER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* RINGKASAN */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  PROGRES KELENGKAPAN ({modePeriode.toUpperCase()})
                </p>
                <div className="flex items-baseline gap-2.5 mt-1.5">
                  <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                    {terisiCount}
                    <span className="text-xl text-slate-400 font-semibold">
                      {' '}
                      / {daftarJenisLaporan.length}
                    </span>
                  </span>
                  <span className="text-sm text-slate-500 font-medium">
                    jenis laporan sudah terisi file
                  </span>
                </div>
              </div>

              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-white">
                {persentaseTerisi}% Tuntas
              </span>
            </div>

            <div className="space-y-2">
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${Math.max(persentaseTerisi, 4)}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Total dokumen periode ini:{' '}
                  <strong className="text-slate-800">{laporanPeriodeIni.length} file</strong>
                </span>
                <span>
                  Mode periode: <strong className="text-slate-800">{modePeriode}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* FILTER PERIODE */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    PENYARINGAN PERIODE
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                    Filter Laporan Kinerja
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleResetFilter}
                  className="px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-4 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
                {(['Bulan', 'Triwulan', 'Semester', 'Tahun'] as ModePeriode[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setModePeriode(tab)}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                      modePeriode === tab
                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className={`grid gap-3 ${modePeriode === 'Tahun' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tahun ({TAHUN_MIN}–{TAHUN_MAX})
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                    <button
                      type="button"
                      onClick={() => handleStepTahun(-1)}
                      disabled={Number(tahun) <= TAHUN_MIN}
                      aria-label="Tahun sebelumnya"
                      className="px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={TAHUN_MIN}
                      max={TAHUN_MAX}
                      value={tahunInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTahunInput(val);
                        const parsed = Number(val);
                        if (
                          val.length === 4 &&
                          !Number.isNaN(parsed) &&
                          parsed >= TAHUN_MIN &&
                          parsed <= TAHUN_MAX
                        ) {
                          setTahun(String(parsed));
                        }
                      }}
                      onBlur={() => {
                        const parsed = Number(tahunInput);
                        terapkanTahun(
                          Number.isNaN(parsed) || !tahunInput.trim() ? Number(tahun) : parsed
                        );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const parsed = Number(tahunInput);
                          terapkanTahun(
                            Number.isNaN(parsed) || !tahunInput.trim() ? Number(tahun) : parsed
                          );
                        }
                      }}
                      className="w-full py-2 text-center text-sm font-semibold text-slate-800 outline-none bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleStepTahun(1)}
                      disabled={Number(tahun) >= TAHUN_MAX}
                      aria-label="Tahun berikutnya"
                      className="px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {modePeriode === 'Bulan' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bulan</label>
                    <select
                      value={bulan}
                      onChange={(e) => setBulan(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      {BULAN_LIST.map((bln) => (
                        <option key={bln} value={bln}>
                          {bln}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {modePeriode === 'Triwulan' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Triwulan</label>
                    <select
                      value={triwulan}
                      onChange={(e) => setTriwulan(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      {TRIWULAN_LIST.map((tw) => (
                        <option key={tw} value={tw}>
                          {tw}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {modePeriode === 'Semester' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
                    <select
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      {SEMESTER_LIST.map((sm) => (
                        <option key={sm} value={sm}>
                          {sm}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* GRID KARTU / TABEL DENGAN UPLOAD DI MASING-MASING ITEM */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Laporan {modePeriode} ({periodeLabel})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih file langsung pada masing-masing kartu atau baris laporan ({daftarJenisLaporan.length} jenis laporan).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleBukaTambahKegiatan}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  + Tambah Kegiatan
                </button>
              )}
              {isLoadingData && (
                <span className="text-xs font-semibold text-slate-400 mr-1">Memuat...</span>
              )}
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setModeTampilan('kartu')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    modeTampilan === 'kartu'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Grid Kartu
                </button>
                <button
                  type="button"
                  onClick={() => setModeTampilan('tabel')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    modeTampilan === 'tabel'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tabel
                </button>
              </div>
            </div>
          </div>

          {statusPesan && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
                isError
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              <span>{isError ? '⚠️' : '✅'}</span>
              <span>{statusPesan}</span>
            </div>
          )}

          {modeTampilan === 'kartu' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {daftarJenisLaporan.map((item) => {
                const terbaru = getLaporanTerbaruByJenis(item.namaLaporan);
                const fileDipilih = selectedFiles[item.id];
                const isUploading = uploadingId === item.id;
                const isDeleting = terbaru ? deletingId === terbaru.id : false;
                const sudahUpload = Boolean(terbaru);
                const persenKartu = sudahUpload ? 100 : 0;

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                      fileDipilih
                        ? 'border-blue-500 bg-blue-50/30 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                          {item.namaLaporan}
                        </h3>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            sudahUpload
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-50 text-rose-500'
                          }`}
                        >
                          {sudahUpload ? 'Sudah Upload' : 'Belum Upload'}
                        </span>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleBukaEditKegiatan(item)}
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHapusKegiatan(item)}
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                          >
                            Hapus Kegiatan
                          </button>
                        </div>
                      )}

                      <p className="text-xs text-slate-600">
                        Penanggung Jawab:{' '}
                        <strong className="text-slate-800">{item.penanggungJawab}</strong>
                      </p>

                      {item.catatan && (
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          {item.catatan}
                        </span>
                      )}

                      {terbaru ? (
                        <div className="text-xs space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <a
                              href={terbaru.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-blue-600 hover:underline truncate"
                            >
                              {terbaru.namaFile}
                            </a>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleHapusLaporan(terbaru)}
                                disabled={isDeleting}
                                className="text-[10px] font-bold text-rose-600 hover:underline shrink-0 cursor-pointer disabled:opacity-40"
                              >
                                {isDeleting ? '...' : 'Hapus File'}
                              </button>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 block">
                            {terbaru.ukuranFile}
                          </span>
                          <span className="text-[11px] text-slate-500 block">
                            Diupload: {terbaru.tanggalJamUpload}
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400">Belum ada file diupload</p>
                      )}
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400 font-medium">Status</span>
                          <span className="font-bold text-slate-800">{persenKartu}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              sudahUpload ? 'bg-emerald-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${persenKartu}%` }}
                          ></div>
                        </div>
                      </div>

                      <input
                        ref={(el) => {
                          fileInputRefs.current[item.id] = el;
                        }}
                        type="file"
                        onChange={(e) => handleSelectFile(item.id, e.target.files?.[0] || null)}
                        className="hidden"
                      />

                      {fileDipilih && (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px]">
                          <span className="truncate font-semibold text-slate-700">
                            {fileDipilih.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectFile(item.id, null);
                              if (fileInputRefs.current[item.id]) {
                                fileInputRefs.current[item.id]!.value = '';
                              }
                            }}
                            className="text-rose-600 font-bold hover:underline shrink-0 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRefs.current[item.id]?.click()}
                          disabled={isUploading}
                          className="flex-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                          {fileDipilih ? 'Ganti File' : 'Pilih File'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUploadItem(item)}
                          disabled={isUploading || !fileDipilih}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          {isUploading ? '...' : 'Upload'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 w-12">No</th>
                    <th className="px-4 py-3">Nama Laporan</th>
                    <th className="px-4 py-3">Penanggung Jawab</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">File Saat Ini</th>
                    <th className="px-4 py-3">Tanggal &amp; Jam Upload</th>
                    <th className="px-4 py-3 text-right">Aksi &amp; Upload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {daftarJenisLaporan.map((item, idx) => {
                    const terbaru = getLaporanTerbaruByJenis(item.namaLaporan);
                    const fileDipilih = selectedFiles[item.id];
                    const isUploading = uploadingId === item.id;
                    const isDeleting = terbaru ? deletingId === terbaru.id : false;
                    const sudahUpload = Boolean(terbaru);

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-bold text-slate-500">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900">{item.namaLaporan}</p>
                          {item.catatan && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              {item.catatan}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {item.penanggungJawab}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              sudahUpload
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-50 text-rose-500'
                            }`}
                          >
                            {sudahUpload ? 'Sudah Upload' : 'Belum Upload'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {terbaru ? (
                            <div className="flex items-center gap-2">
                              <a
                                href={terbaru.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-blue-600 hover:underline"
                              >
                                {terbaru.namaFile}
                              </a>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => handleHapusLaporan(terbaru)}
                                  disabled={isDeleting}
                                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer disabled:opacity-40"
                                >
                                  {isDeleting ? '...' : 'Hapus File'}
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">Belum ada file</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {terbaru ? terbaru.tanggalJamUpload : '-'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <input
                            ref={(el) => {
                              fileInputRefs.current[item.id] = el;
                            }}
                            type="file"
                            onChange={(e) => handleSelectFile(item.id, e.target.files?.[0] || null)}
                            className="hidden"
                          />
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleBukaEditKegiatan(item)}
                                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleHapusKegiatan(item)}
                                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                >
                                  Hapus
                                </button>
                              </>
                            )}
                            {fileDipilih && (
                              <span className="text-[11px] font-semibold text-slate-600 max-w-[130px] truncate">
                                {fileDipilih.name}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => fileInputRefs.current[item.id]?.click()}
                              disabled={isUploading}
                              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                            >
                              {fileDipilih ? 'Ganti' : 'Pilih File'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUploadItem(item)}
                              disabled={isUploading || !fileDipilih}
                              className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                            >
                              {isUploading ? '...' : 'Upload'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT KEGIATAN & PENANGGUNG JAWAB (KHUSUS ADMIN) */}
      {isAdmin && kegiatanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSimpanKegiatan}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
                PENGATURAN ADMIN • {kegiatanModal.mode.toUpperCase()}
              </p>
              <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                {kegiatanModal.editingItem
                  ? 'Edit Kegiatan & Penanggung Jawab'
                  : 'Tambah Kegiatan Baru'}
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Laporan / Kegiatan
                </label>
                <input
                  type="text"
                  value={kegiatanModal.namaLaporan}
                  onChange={(e) =>
                    setKegiatanModal((prev) =>
                      prev ? { ...prev, namaLaporan: e.target.value } : null
                    )
                  }
                  placeholder="Contoh: LAPORAN MONITORING MUTU"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div ref={pjDropdownRef} className="relative">
                <label className="block font-semibold text-slate-700 mb-1">
                  Penanggung Jawab
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <input
                    type="text"
                    value={kegiatanModal.penanggungJawab}
                    onFocus={() => setPjDropdownTerbuka(true)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPjDropdownTerbuka(true);
                      setKegiatanModal((prev) =>
                        prev ? { ...prev, penanggungJawab: val } : null
                      );
                    }}
                    placeholder="Ketik nama atau pilih dari dropdown"
                    className="w-full px-3 py-2 text-sm text-slate-800 outline-none bg-transparent"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setPjDropdownTerbuka((prev) => !prev)}
                    aria-label="Buka daftar pegawai"
                    className="px-3 py-2 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    {pjDropdownTerbuka ? '▲' : '▼'}
                  </button>
                </div>

                {pjDropdownTerbuka && (
                  <div className="mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg py-1 z-20">
                    {opsiPegawaiTersaring.length > 0 ? (
                      opsiPegawaiTersaring.map((nama) => {
                        const terpilih =
                          kegiatanModal.penanggungJawab.trim().toLowerCase() ===
                          nama.toLowerCase();
                        return (
                          <button
                            key={nama}
                            type="button"
                            onClick={() => {
                              setKegiatanModal((prev) =>
                                prev ? { ...prev, penanggungJawab: nama } : null
                              );
                              setPjDropdownTerbuka(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer flex items-center justify-between ${
                              terpilih
                                ? 'bg-indigo-50 text-indigo-700 font-bold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>{nama}</span>
                            {terpilih && <span className="text-[10px]">✓</span>}
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-[11px] text-slate-500">
                        Nama belum ada di daftar—akan otomatis tersimpan ke database saat klik Simpan.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={kegiatanModal.catatan}
                  onChange={(e) =>
                    setKegiatanModal((prev) =>
                      prev ? { ...prev, catatan: e.target.value } : null
                    )
                  }
                  placeholder="Contoh: INTERNAL atau BULANAN / TRIWULAN / SMT"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPjDropdownTerbuka(false);
                  setKegiatanModal(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
              >
                {kegiatanModal.editingItem ? 'Simpan Perubahan' : 'Tambahkan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}