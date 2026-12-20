import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";

function resolveSupabaseConfig() {
  let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  let serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

  try {
    const { env } = getCloudflareContext() as { env: Record<string, any> };
    supabaseUrl = env?.NEXT_PUBLIC_SUPABASE_URL || supabaseUrl;
    serviceRoleKey = env?.SUPABASE_SERVICE_ROLE_KEY || serviceRoleKey;
  } catch {
    // Fallback ke process.env jika di luar context Cloudflare
  }

  return { supabaseUrl, serviceRoleKey };
}

function getSupabaseAdmin() {
  const { supabaseUrl, serviceRoleKey } = resolveSupabaseConfig();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum terkonfigurasi."
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getSupabaseHostSafe() {
  const { supabaseUrl } = resolveSupabaseConfig();
  try {
    return supabaseUrl ? new URL(supabaseUrl).host : null;
  } catch {
    return supabaseUrl || null;
  }
}

function buildErrorPayload(error: any, fallbackMessage: string) {
  return {
    status: "error",
    message: error?.message || fallbackMessage,
    name: error?.name || null,
    cause: error?.cause?.message || (typeof error?.cause === "string" ? error.cause : null),
    supabaseHost: getSupabaseHostSafe(),
    stackTop: typeof error?.stack === "string" ? error.stack.split("\n").slice(0, 3) : null,
  };
}

function sanitizeSegment(value: string, fallback: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("laporan_kinerja")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ status: "success", data: data || [] });
  } catch (error: any) {
    console.error("Error GET laporan-kinerja:", error);
    return NextResponse.json(
      buildErrorPayload(error, "Gagal memuat data laporan kinerja."),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("file") as File | null;
    const kategori = ((formData.get("kategori") as string) || "").trim();
    const namaLaporan =
      ((formData.get("nama_laporan") as string) || "").trim() ||
      kategori ||
      "Laporan Kinerja BPPMHKP DENPASAR";
    const ukuranFile = ((formData.get("ukuran_file") as string) || "").trim();
    const tahun = ((formData.get("tahun") as string) || "2026").trim();
    const bulan = ((formData.get("bulan") as string) || "Desember").trim();
    const triwulan = ((formData.get("triwulan") as string) || "").trim();
    const semester = ((formData.get("semester") as string) || "").trim();
    const periodeLabel = ((formData.get("periode_label") as string) || "").trim();
    const waktuUpload = ((formData.get("waktu_upload") as string) || "").trim();

    if (!kategori || !file || file.size === 0) {
      return NextResponse.json(
        { status: "error", message: "Jenis laporan dan file dokumen wajib diisi." },
        { status: 400 }
      );
    }

    const { env } = getCloudflareContext();
    const bucket = (env as any).MY_BUCKET as R2Bucket | undefined;

    if (!bucket) {
      return NextResponse.json(
        { status: "error", message: "Binding R2 MY_BUCKET tidak tersedia pada environment saat ini." },
        { status: 500 }
      );
    }

    const safeKategoriFolder = sanitizeSegment(kategori, "umum");
    const safeFileName = file.name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `laporan-kinerja/${safeKategoriFolder}/${tahun}/${Date.now()}-${safeFileName}`;

    await bucket.put(storagePath, file.slice(), {
      httpMetadata: { contentType: file.type || "application/octet-stream" },
    });

    const fileUrl = `/api/r2/${storagePath}`;

    const supabase = getSupabaseAdmin();
    const { data: inserted, error: insertError } = await supabase
      .from("laporan_kinerja")
      .insert([
        {
          kategori,
          nama_laporan: namaLaporan,
          nama_file: file.name,
          ukuran_file: ukuranFile,
          file_url: fileUrl,
          storage_path: storagePath,
          tahun,
          bulan,
          triwulan,
          semester,
          periode_label: periodeLabel,
          waktu_upload: waktuUpload,
        },
      ])
      .select()
      .single();

    if (insertError) {
      throw new Error(insertError.message);
    }

    return NextResponse.json(
      { status: "success", message: "Berhasil diunggah", data: inserted },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error POST laporan-kinerja:", error);
    return NextResponse.json(
      buildErrorPayload(error, "Gagal mengunggah laporan kinerja."),
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");
    const storagePathParam = searchParams.get("storagePath");

    const idNum = Number(idParam);
    if (!idParam || Number.isNaN(idNum)) {
      return NextResponse.json(
        { status: "error", message: "ID laporan tidak valid." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: existingRows } = await supabase
      .from("laporan_kinerja")
      .select("id, storage_path")
      .eq("id", idNum);

    const targetRow = existingRows?.[0];
    const keyToDelete = storagePathParam || targetRow?.storage_path;

    if (keyToDelete) {
      const { env } = getCloudflareContext();
      const bucket = (env as any).MY_BUCKET as R2Bucket | undefined;
      if (bucket) {
        await bucket.delete(keyToDelete);
      }
    }

    const { error: deleteError } = await supabase
      .from("laporan_kinerja")
      .delete()
      .eq("id", idNum);

    if (deleteError) {
      throw new Error(deleteError.message);
    }

    return NextResponse.json({ status: "success", message: "Berhasil dihapus" });
  } catch (error: any) {
    console.error("Error DELETE laporan-kinerja:", error);
    return NextResponse.json(
      buildErrorPayload(error, "Gagal menghapus laporan kinerja."),
      { status: 500 }
    );
  }
}