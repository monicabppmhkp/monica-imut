'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Layout from '@/components/Layout';

type KategoriLaporan = 'Primer' | 'Pasca' | 'MM' | 'Dukman';
type ModePeriode = 'Bulan' | 'Triwulan' | 'Semester' | 'Tahun';

interface LaporanTersimpan {
  id: string;
  kategori: KategoriLaporan;
  namaLaporan: string;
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
}

interface KategoriMeta {
  id: KategoriLaporan;
  label: string;
  deskripsi: string;
  icon: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  barColor: string;
  badgeActive: string;
  ringActive: string;
}

const KATEGORI_LIST: KategoriMeta[] = [
  {
    id: 'Primer',
    label: 'Primer',
    deskripsi: 'Produksi Primer',
    icon: '🐟',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    barColor: 'bg-emerald-500',
    badgeActive: 'bg-emerald-100 text-emerald-700',
    ringActive: 'border-emerald-500 ring-2 ring-emerald-100 bg-emerald-50/30',
  },
  {
    id: 'Pasca',
    label: 'Pasca',
    deskripsi: 'Pasca Panen',
    icon: '📦',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentBorder: 'border-amber-200',
    barColor: 'bg-amber-500',
    badgeActive: 'bg-amber-100 text-amber-700',
    ringActive: 'border-amber-500 ring-2 ring-amber-100 bg-amber-50/30',
  },
  {
    id: 'MM',
    label: 'Manajemen Mutu',
    deskripsi: 'Manajemen Mutu',
    icon: '🛡️',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-200',
    barColor: 'bg-blue-600',
    badgeActive: 'bg-blue-100 text-blue-700',
    ringActive: 'border-blue-600 ring-2 ring-blue-100 bg-blue-50/30',
  },
  {
    id: 'Dukman',
    label: 'Dukman',
    deskripsi: 'Dukungan Manajemen',
    icon: '⚙️',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
    barColor: 'bg-rose-500',
    badgeActive: 'bg-rose-100 text-rose-700',
    ringActive: 'border-rose-500 ring-2 ring-rose-100 bg-rose-50/30',
  },
];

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
const TAHUN_LIST = ['2026', '2025', '2024'];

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

function mapRowToLaporan(row: any): LaporanTersimpan {
  const storagePath = String(row.storagePath ?? row.storage_path ?? '');
  const rawFileUrl = String(row.fileUrl ?? row.file_url ?? '');
  const fileUrl =
    rawFileUrl && !rawFileUrl.startsWith('http')
      ? rawFileUrl
      : storagePath
      ? `/api/r2/${storagePath}`
      : rawFileUrl;

  return {
    id: String(row.id),
    kategori: row.kategori as KategoriLaporan,
    namaLaporan: row.namaLaporan ?? row.nama_laporan ?? 'Laporan Kinerja BPPMHKP DENPASAR',
    namaFile: row.namaFile ?? row.nama_file ?? '',
    ukuranFile: row.ukuranFile ?? row.ukuran_file ?? '',
    fileUrl,
    storagePath,
    tahun: String(row.tahun ?? '2026'),
    bulan: String(row.bulan ?? 'Desember'),
    triwulan: String(row.triwulan ?? TRIWULAN_LIST[3]),
    semester: String(row.semester ?? SEMESTER_LIST[1]),
    periodeLabel: String(row.periodeLabel ?? row.periode_label ?? ''),
    waktuUpload: String(row.waktuUpload ?? row.waktu_upload ?? ''),
  };
}

export default function LaporanKinerjaPage() {
  const [selectedKategori, setSelectedKategori] = useState<KategoriLaporan | null>('Primer');
  const [namaLaporan, setNamaLaporan] = useState('');
  const [fileLaporan, setFileLaporan] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [statusPesan, setStatusPesan] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [riwayatLaporan, setRiwayatLaporan] = useState<LaporanTersimpan[]>([]);

  // Filter periode
  const [modePeriode, setModePeriode] = useState<ModePeriode>('Bulan');
  const [tahun, setTahun] = useState<string>('2026');
  const [bulan, setBulan] = useState<string>('Desember');
  const [triwulan, setTriwulan] = useState<string>(TRIWULAN_LIST[3]);
  const [semester, setSemester] = useState<string>(SEMESTER_LIST[1]);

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

  const getLaporanTerbaru = (kategori: KategoriLaporan) =>
    laporanPeriodeIni.find((item) => item.kategori === kategori);

  const kategoriTerisiCount = KATEGORI_LIST.filter((k) => Boolean(getLaporanTerbaru(k.id))).length;
  const persentaseTerisi = Math.round((kategoriTerisiCount / KATEGORI_LIST.length) * 100);

  const aktifMeta = KATEGORI_LIST.find((k) => k.id === selectedKategori) || KATEGORI_LIST[0];

  const handleResetFilter = () => {
    setModePeriode('Bulan');
    setTahun('2026');
    setBulan('Desember');
    setTriwulan(TRIWULAN_LIST[3]);
    setSemester(SEMESTER_LIST[1]);
  };

  const handleResetForm = () => {
    setNamaLaporan('');
    setFileLaporan(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setStatusPesan(null);
    setIsError(false);
  };

  const handleFileChange = (file: File | null) => {
    setFileLaporan(file);
    setStatusPesan(null);
    setIsError(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) handleFileChange(droppedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKategori || !fileLaporan) return;

    const judulLaporan = namaLaporan.trim() || 'Laporan Kinerja BPPMHKP DENPASAR';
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
    const waktuUpload = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setIsSubmitting(true);
    setStatusPesan(null);
    setIsError(false);

    try {
      const formData = new FormData();
      formData.append('file', fileLaporan);
      formData.append('kategori', selectedKategori);
      formData.append('nama_laporan', judulLaporan);
      formData.append('ukuran_file', formatUkuran(fileLaporan.size));
      formData.append('tahun', tahun);
      formData.append('bulan', bulanTersimpan);
      formData.append('triwulan', triwulanTersimpan);
      formData.append('semester', semesterTersimpan);
      formData.append('periode_label', periodeLabel);
      formData.append('waktu_upload', waktuUpload);

      const res = await fetch('/api/laporan-kinerja', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || json.status !== 'success') {
        throw new Error(json?.message || 'Gagal mengunggah laporan kinerja.');
      }

      const itemBaru = mapRowToLaporan(json.data);
      setRiwayatLaporan((prev) => [itemBaru, ...prev]);
      handleResetForm();
      setIsError(false);
      setStatusPesan(
        `"${itemBaru.namaFile}" berhasil disimpan ke ${aktifMeta.label} (${periodeLabel}).`
      );
    } catch (err: any) {
      setIsError(true);
      setStatusPesan(err?.message || 'Gagal mengunggah laporan kinerja.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHapus = async (item: LaporanTersimpan) => {
    setStatusPesan(null);
    setIsError(false);
    try {
      const params = new URLSearchParams({ id: item.id });
      if (item.storagePath) params.set('storagePath', item.storagePath);

      const res = await fetch(`/api/laporan-kinerja?${params.toString()}`, {
        method: 'DELETE',
      });

      const json = await res.json();
      if (!res.ok || json.status !== 'success') {
        throw new Error(json?.message || 'Gagal menghapus data laporan.');
      }

      setRiwayatLaporan((prev) => prev.filter((row) => row.id !== item.id));
      setStatusPesan(`"${item.namaFile}" berhasil dihapus.`);
    } catch (err: any) {
      setIsError(true);
      setStatusPesan(err?.message || 'Gagal menghapus data laporan.');
    }
  };

  return (
    <Layout>
      <div className="space-y-5">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              PUSAT KENDALI LAPORAN
            </p>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              Laporan Kinerja BPPMHKP DENPASAR
            </h1>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {periodeLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                handleResetForm();
                handleResetFilter();
                setSelectedKategori('Primer');
                fetchLaporan();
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
                  PROGRES KELENGKAPAN
                </p>
                <div className="flex items-baseline gap-2.5 mt-1.5">
                  <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                    {kategoriTerisiCount}
                    <span className="text-xl text-slate-400 font-semibold"> / 4</span>
                  </span>
                  <span className="text-sm text-slate-500 font-medium">
                    kategori sudah terisi file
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
                  Kategori aktif:{' '}
                  <strong className="text-slate-800">
                    {selectedKategori ? aktifMeta.label : 'Belum dipilih'}
                  </strong>
                </span>
              </div>
            </div>

            {/* 4 KOTAK JUMLAH DATA PER KATEGORI */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {KATEGORI_LIST.map((item) => {
                const jumlahData = laporanPeriodeIni.filter(
                  (lap) => lap.kategori === item.id
                ).length;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedKategori(item.id);
                      setStatusPesan(null);
                    }}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${item.accentBg} ${item.accentBorder} ${
                      selectedKategori === item.id ? 'ring-2 ring-blue-200' : ''
                    }`}
                  >
                    <p className={`text-[11px] font-semibold truncate ${item.accentText}`}>
                      {item.label}
                    </p>
                    <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                      {jumlahData}{' '}
                      <span className="text-xs font-semibold text-slate-500">data</span>
                    </p>
                  </button>
                );
              })}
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
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun</label>
                  <select
                    value={tahun}
                    onChange={(e) => setTahun(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {TAHUN_LIST.map((th) => (
                      <option key={th} value={th}>
                        {th}
                      </option>
                    ))}
                  </select>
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

        {/* PANEL UTAMA: 4 KARTU KATEGORI + FORM UPLOAD MODERN */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Laporan Kinerja BPPMHKP DENPASAR ({periodeLabel})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih unit kerja untuk mengunggah atau memperbarui dokumen laporan kinerja.
              </p>
            </div>
            {isLoadingData && (
              <span className="text-xs font-semibold text-slate-400">Memuat data...</span>
            )}
          </div>

          {/* 4 KARTU KATEGORI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {KATEGORI_LIST.map((item) => {
              const isSelected = selectedKategori === item.id;
              const terbaru = getLaporanTerbaru(item.id);
              const namaFileTampil =
                isSelected && fileLaporan
                  ? fileLaporan.name
                  : terbaru
                  ? terbaru.namaFile
                  : 'Belum ada file diupload';
              const adaFile = Boolean((isSelected && fileLaporan) || terbaru);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedKategori(item.id);
                    setStatusPesan(null);
                  }}
                  className={`group rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? item.ringActive
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border ${item.accentBg} ${item.accentBorder}`}
                    >
                      {item.icon}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        isSelected
                          ? item.badgeActive
                          : adaFile
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isSelected ? 'Dipilih' : adaFile ? 'Terisi' : 'Kosong'}
                    </span>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-extrabold text-slate-900">{item.label}</h3>
                    <p
                      className={`text-xs truncate ${
                        adaFile ? 'font-semibold text-slate-800' : 'text-slate-400'
                      }`}
                      title={namaFileTampil}
                    >
                      {namaFileTampil}
                    </p>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                      style={{ width: adaFile ? '100%' : isSelected ? '35%' : '0%' }}
                    ></div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* FORM UPLOAD DRAG & DROP */}
          {selectedKategori && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border ${aktifMeta.accentBg} ${aktifMeta.accentBorder}`}
                  >
                    {aktifMeta.icon}
                  </div>
                  <div>
                    <p
                      className={`text-[11px] font-bold uppercase tracking-widest ${aktifMeta.accentText}`}
                    >
                      Form Upload • {periodeLabel}
                    </p>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Kategori {aktifMeta.label}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedKategori(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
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

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="nama-laporan"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Nama Laporan
                  </label>
                  <input
                    id="nama-laporan"
                    type="text"
                    value={namaLaporan}
                    onChange={(e) => setNamaLaporan(e.target.value)}
                    placeholder="Laporan Kinerja BPPMHKP DENPASAR"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    File Dokumen
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50'
                        : fileLaporan
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/20'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                      className="hidden"
                      required={!fileLaporan}
                    />
                    {fileLaporan ? (
                      <div className="space-y-1">
                        <div className="text-2xl">📄</div>
                        <p className="text-sm font-bold text-slate-900">{fileLaporan.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatUkuran(fileLaporan.size)} • Klik untuk ganti file
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="text-2xl">☁️</div>
                        <p className="text-sm font-semibold text-slate-700">
                          Klik untuk memilih file atau tarik ke area ini
                        </p>
                        <p className="text-xs text-slate-400">
                          Mendukung PDF, DOCX, XLSX, atau berkas laporan lainnya
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Reset Input
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !fileLaporan}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all shadow-sm cursor-pointer"
                  >
                    {isSubmitting ? 'Mengunggah...' : 'Simpan & Upload'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TABEL RIWAYAT FILE */}
          {laporanPeriodeIni.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Daftar File Terunggah ({laporanPeriodeIni.length})
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Nama Laporan</th>
                      <th className="px-4 py-3">File</th>
                      <th className="px-4 py-3">Waktu</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {laporanPeriodeIni.map((item) => {
                      const meta = KATEGORI_LIST.find((k) => k.id === item.kategori);
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold ${
                                meta?.badgeActive || 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {meta?.label || item.kategori}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {item.namaLaporan}
                          </td>
                          <td className="px-4 py-3">
                            {item.fileUrl ? (
                              <a
                                href={item.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-blue-600 hover:underline"
                              >
                                {item.namaFile}
                              </a>
                            ) : (
                              <p className="font-medium text-slate-700">{item.namaFile}</p>
                            )}
                            <p className="text-[11px] text-slate-400">{item.ukuranFile}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-500">{item.waktuUpload}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleHapus(item)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}