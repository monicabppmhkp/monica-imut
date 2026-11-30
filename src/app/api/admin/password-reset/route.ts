import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !serviceKey) {
    throw new Error('Konfigurasi Supabase URL atau Key belum diatur.');
  }

  return createClient(url, serviceKey);
}

export async function GET() {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from('password_reset_requests')
      .select('id, user_id, email, status, created_at, reviewed_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { message: 'Gagal mengambil daftar permintaan: ' + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ requests: data ?? [] }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { message: 'Terjadi kesalahan server: ' + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { requestId, action } = await request.json();

    if (!requestId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { message: 'Data aksi tidak valid.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: reqRow, error: fetchError } = await supabaseAdmin
      .from('password_reset_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError || !reqRow) {
      return NextResponse.json(
        { message: 'Permintaan tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (reqRow.status !== 'pending') {
      return NextResponse.json(
        { message: 'Permintaan ini sudah diproses sebelumnya.' },
        { status: 400 }
      );
    }

    if (action === 'approve') {
      const targetEmail = String(reqRow.email).trim().toLowerCase();

      // Update password_mentah di tabel data_penelitian_pegawai sesuai alur /api/login
      const { data: updatedPegawai, error: updatePegawaiError } = await supabaseAdmin
        .from('data_penelitian_pegawai')
        .update({ password_mentah: reqRow.new_password })
        .ilike('email_dummy', targetEmail)
        .select('id');

      if (updatePegawaiError) {
        return NextResponse.json(
          { message: 'Gagal memperbarui password pegawai: ' + updatePegawaiError.message },
          { status: 500 }
        );
      }

      if (!updatedPegawai || updatedPegawai.length === 0) {
        return NextResponse.json(
          { message: 'Data email pada tabel pegawai tidak ditemukan.' },
          { status: 404 }
        );
      }

      const { error: updateReqError } = await supabaseAdmin
        .from('password_reset_requests')
        .update({
          status: 'approved',
          new_password: '',
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', requestId);

      if (updateReqError) {
        return NextResponse.json(
          { message: 'Password berubah, tetapi gagal update status: ' + updateReqError.message },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { message: 'Permintaan disetujui dan password pegawai berhasil diperbarui.' },
        { status: 200 }
      );
    }

    // Jika ditolak ('reject'), password_mentah tetap tidak diubah
    const { error: rejectError } = await supabaseAdmin
      .from('password_reset_requests')
      .update({
        status: 'rejected',
        new_password: '',
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (rejectError) {
      return NextResponse.json(
        { message: 'Gagal menolak permintaan: ' + rejectError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Permintaan pergantian password ditolak.' },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: 'Terjadi kesalahan server: ' + error.message },
      { status: 500 }
    );
  }
}