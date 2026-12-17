import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCloudflareContext } from '@opennextjs/cloudflare';

function getSupabaseAdmin() {
  let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  let serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  try {
    const { env } = getCloudflareContext() as { env: Record<string, any> };
    supabaseUrl = env?.NEXT_PUBLIC_SUPABASE_URL || supabaseUrl;
    serviceRoleKey = env?.SUPABASE_SERVICE_ROLE_KEY || serviceRoleKey;
  } catch {
    // Fallback ke process.env jika di luar context Cloudflare
  }

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum terkonfigurasi.'
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('data_penelitian_pegawai')
      .select('id, nama_pegawai')
      .order('nama_pegawai', { ascending: true });

    if (error) {
      return NextResponse.json(
        { status: 'error', message: error.message },
        { status: 500 }
      );
    }

    const daftarNama = (data ?? [])
      .map((row: any) => String(row.nama_pegawai ?? '').trim())
      .filter(Boolean);

    return NextResponse.json({ status: 'success', data: daftarNama });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Gagal memuat data pegawai.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const namaPegawai = typeof body?.nama_pegawai === 'string' ? body.nama_pegawai.trim() : '';

    if (!namaPegawai) {
      return NextResponse.json(
        { status: 'error', message: 'Nama pegawai wajib diisi.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: existing, error: selectError } = await supabase
      .from('data_penelitian_pegawai')
      .select('id, nama_pegawai')
      .ilike('nama_pegawai', namaPegawai)
      .limit(1);

    if (selectError) {
      return NextResponse.json(
        { status: 'error', message: selectError.message },
        { status: 500 }
      );
    }

    if (existing && existing.length > 0) {
      return NextResponse.json({
        status: 'success',
        message: 'Pegawai sudah terdaftar.',
        data: existing[0].nama_pegawai,
      });
    }

    const { data: inserted, error: insertError } = await supabase
      .from('data_penelitian_pegawai')
      .insert([{ nama_pegawai: namaPegawai }])
      .select('id, nama_pegawai')
      .single();

    if (insertError) {
      return NextResponse.json(
        { status: 'error', message: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        status: 'success',
        message: 'Pegawai baru tersimpan.',
        data: inserted?.nama_pegawai ?? namaPegawai,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Gagal menyimpan data pegawai baru.' },
      { status: 500 }
    );
  }
}