import { pgTable, integer, varchar, timestamp, text, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const keepalive = pgTable("keepalive", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  lastPing: timestamp("last_ping").defaultNow(),
});

export const reports = pgTable("reports", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: varchar("title", { length: 255 }).notNull(),
  fileKey: text("file_key").notNull(),
  uploadedBy: varchar("uploaded_by", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  
  // --- KOLOM SESUAI REVISI PEMBIMBING ---
  jenisKegiatan: varchar("jenis_kegiatan", { length: 255 }),
  noSurat: varchar("no_surat", { length: 100 }),
  petugasPelaksana: text("petugas_pelaksana"),
  namaPerusahaan: varchar("nama_perusahaan", { length: 255 }),
  alamatPerusahaan: text("alamat_perusahaan"),
  
  // --- KOLOM BARU UNTUK FOTO ---
  fotoKegiatan: text("foto_kegiatan"),
  fotoLokasi: text("foto_lokasi"),
  
  // Kolom lama untuk deadline & reward
  tanggal: varchar("tanggal", { length: 50 }),
  deadline: timestamp("deadline"),
  isRewarded: boolean("is_rewarded").default(false),

  // ==========================================
  // TAMBAHAN BARU: HASIL KEGIATAN & KENDALA
  // ==========================================
  hasilKegiatan: text("hasil_kegiatan"),
  kendala: text("kendala"),

  // ==========================================
  // TAMBAHAN BARU: CATATAN BAB V (SPDI / TEMPLATE)
  // ==========================================
  catatanBabV: text("catatan_bab_v"),

  // ==========================================
  // TAMBAHAN BARU: BERKAS & STATUS MONITORING
  // ==========================================
  berkasKegiatan: text("berkas_kegiatan"),
  berkasPerbaikan: text("berkas_perbaikan"),
  statusMonitoring: varchar("status_monitoring", { length: 50 }).default('Berkas belum upload'),

  // ==========================================
  // TAMBAHAN BARU: SURAT TUGAS & PEMERIKSAAN TINDAKAN PERBAIKAN
  // ==========================================
  suratTugas: text("surat_tugas"),
  berkasPemeriksaanTindakanPerbaikan: text("berkas_pemeriksaan_tindakan_perbaikan"),

  // ==========================================
  // TAMBAHAN BARU: LINK GOOGLE DRIVE (Untuk Backup Spesifik)
  // ==========================================
  driveLink: text("drive_link"),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  logoUrl: text("logo_url"),
});

// ==========================================
// TABEL PERUSAHAAN
// ==========================================
export const perusahaan = pgTable("perusahaan", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nama: varchar("nama", { length: 255 }).notNull().unique(),
  alamat: text("alamat").notNull(),
});

// ==========================================
// TABEL TARGET SERTIFIKASI
// ==========================================
export const targets = pgTable("targets", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  jenisKegiatan: varchar("jenis_kegiatan", { length: 100 }).notNull().unique(),
  target: integer("target").notNull().default(30),
});

// ==========================================
// TABEL PENGATURAN FORM
// ==========================================
export const pengaturanForm = pgTable("pengaturan_form", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tipe: varchar("tipe", { length: 100 }).notNull().unique(),
  nilai: text("nilai").notNull(),
});

// ==========================================
// TAMBAHAN: TABEL DATA PENELITIAN PEGAWAI
// ==========================================
export const dataPenelitianPegawai = pgTable("data_penelitian_pegawai", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  namaPegawai: varchar("nama_pegawai", { length: 255 }).notNull(),
  emailDummy: varchar("email_dummy", { length: 255 }).notNull().unique(),
  passwordMentah: varchar("password_mentah", { length: 255 }).notNull(),
});

// ==========================================
// TABEL LAPORAN KINERJA
// ==========================================
export const laporanKinerja = pgTable("laporan_kinerja", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  kategori: varchar("kategori", { length: 50 }).notNull(), // 'Primer' | 'Pasca' | 'MM' | 'Dukman'
  namaLaporan: varchar("nama_laporan", { length: 255 }).notNull(),
  namaFile: varchar("nama_file", { length: 255 }).notNull(),
  ukuranFile: varchar("ukuran_file", { length: 50 }).notNull(),
  fileUrl: text("file_url").notNull(),
  storagePath: text("storage_path").notNull(),
  tahun: varchar("tahun", { length: 20 }).notNull(),
  bulan: varchar("bulan", { length: 30 }).notNull(),
  triwulan: varchar("triwulan", { length: 50 }).notNull(),
  semester: varchar("semester", { length: 50 }).notNull(),
  periodeLabel: varchar("periode_label", { length: 100 }).notNull(),
  waktuUpload: varchar("waktu_upload", { length: 30 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});