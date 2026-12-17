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

function buildErrorPayload(err: any, fallbackMessage: string) {
  return {
    status: 'error',
    message: err?.message || fallbackMessage,
    name: err?.name || null,
    cause: err?.cause?.message || (typeof err?.cause === 'string' ? err.cause : null),
    stackTop: typeof err?.stack === 'string' ? err.stack.split('\n').slice(0, 3) : null,
  };
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('config_laporan_kinerja')
      .select('id, mode_periode, nama_laporan, penanggung_jawab, catatan, urutan')
      .order('urutan', { ascending: true });

    if (error) {
      return NextResponse.json(
        { status: 'error', message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ status: 'success', data: data || [] });
  } catch (err: any) {
    return NextResponse.json(
      buildErrorPayload(err, 'Gagal memuat konfigurasi laporan.'),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const modePeriode = String(body?.mode || '').trim();
    const item = body?.item || {};
    const id = String(item?.id || '').trim();
    const namaLaporan = String(item?.namaLaporan || '').trim();
    const penanggungJawab = String(item?.penanggungJawab || '').trim();
    const catatan =
      typeof item?.catatan === 'string' && item.catatan.trim() ? item.catatan.trim() : null;
    const urutan = Number.isFinite(Number(body?.urutan)) ? Number(body.urutan) : 0;

    if (!modePeriode || !id || !namaLaporan || !penanggungJawab) {
      return NextResponse.json(
        { status: 'error', message: 'Data konfigurasi kegiatan belum lengkap.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('config_laporan_kinerja')
      .upsert(
        [
          {
            id,
            mode_periode: modePeriode,
            nama_laporan: namaLaporan,
            penanggung_jawab: penanggungJawab,
            catatan,
            urutan,
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { status: 'error', message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ status: 'success', data });
  } catch (err: any) {
    return NextResponse.json(
      buildErrorPayload(err, 'Gagal menyimpan konfigurasi kegiatan.'),
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || '').trim();

    if (!id) {
      return NextResponse.json(
        { status: 'error', message: 'ID kegiatan tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('config_laporan_kinerja')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        { status: 'error', message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ status: 'success', message: 'Konfigurasi dihapus.' });
  } catch (err: any) {
    return NextResponse.json(
      buildErrorPayload(err, 'Gagal menghapus konfigurasi kegiatan.'),
      { status: 500 }
    );
  }
}