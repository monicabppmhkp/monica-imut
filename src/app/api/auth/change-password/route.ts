import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'rahasia-negara-laporan-dinas-2026'
);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    let sessionEmail = '';
    if (token) {
      try {
        const { payload } = await jwtVerify(token, SECRET_KEY);
        const rawSessionEmail =
          payload.email ??
          payload.email_dummy ??
          payload.user_email ??
          payload.sub ??
          '';
        if (typeof rawSessionEmail === 'string' && rawSessionEmail.includes('@')) {
          sessionEmail = rawSessionEmail.trim().toLowerCase();
        }
      } catch {
        sessionEmail = '';
      }
    }

    const body = await req.json();
    const email = String(body?.email || sessionEmail || '').trim().toLowerCase();
    const oldPassword = String(body?.oldPassword || '');
    const newPassword = String(body?.newPassword || '');

    if (!email || !oldPassword || !newPassword) {
      return NextResponse.json(
        { message: 'Email, password lama, dan password baru wajib diisi.' },
        { status: 400 }
      );
    }

    if (sessionEmail && email !== sessionEmail) {
      return NextResponse.json(
        { message: 'Email tidak sesuai dengan akun yang sedang login.' },
        { status: 403 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { message: 'Password baru minimal 6 karakter.' },
        { status: 400 }
      );
    }

    if (oldPassword === newPassword) {
      return NextResponse.json(
        { message: 'Password baru tidak boleh sama dengan password lama.' },
        { status: 400 }
      );
    }

    const { data: pegawai, error: pegawaiError } = await supabase
      .from('data_penelitian_pegawai')
      .select('id, nama_pegawai, email_dummy, password_mentah')
      .ilike('email_dummy', email)
      .maybeSingle();

    if (pegawaiError) {
      console.error('Error query data_penelitian_pegawai:', pegawaiError);
      return NextResponse.json(
        { message: `Gagal membaca data pegawai: ${pegawaiError.message}` },
        { status: 500 }
      );
    }

    if (!pegawai) {
      return NextResponse.json(
        { message: `Akun pegawai (${email}) tidak ditemukan.` },
        { status: 404 }
      );
    }

    const storedPassword = String(pegawai.password_mentah ?? '');
    if (storedPassword !== oldPassword) {
      return NextResponse.json(
        { message: 'Password lama tidak sesuai.' },
        { status: 400 }
      );
    }

    // Langsung perbarui password_mentah di tabel data_penelitian_pegawai tanpa persetujuan admin
    const { error: updateError } = await supabase
      .from('data_penelitian_pegawai')
      .update({ password_mentah: newPassword })
      .eq('id', pegawai.id);

    if (updateError) {
      console.error('Gagal memperbarui password pegawai:', updateError);
      return NextResponse.json(
        { message: `Gagal memperbarui password di database: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: 'Password berhasil diperbarui! Silakan gunakan password baru saat login berikutnya.',
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Error change-password:', err);
    return NextResponse.json(
      { message: 'Terjadi kesalahan saat memproses ubah password.' },
      { status: 500 }
    );
  }
}