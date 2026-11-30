import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const { email, newPassword } = await request.json();

    if (!email || !newPassword) {
      return NextResponse.json(
        { message: 'Email dan password baru wajib diisi.' },
        { status: 400 }
      );
    }

    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { message: 'Password minimal 6 karakter.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const normalizedEmail = String(email).trim().toLowerCase();

    // 1. Cek di Supabase Auth (auth.users)
    const { data: usersData, error: searchError } =
      await supabaseAdmin.auth.admin.listUsers();

    if (searchError) {
      return NextResponse.json(
        { message: 'Gagal mencari user: ' + searchError.message },
        { status: 500 }
      );
    }

    const authUser = usersData.users.find(
      (u) => u.email?.trim().toLowerCase() === normalizedEmail
    );

    let resolvedUserId: string | null = authUser?.id ?? null;
    let isRegistered = Boolean(authUser);

    // 2. Fallback cek di public.data_penelitian_pegawai (kolom email_dummy)
    if (!isRegistered) {
      const { data: pegawaiRows, error: pegawaiError } = await supabaseAdmin
        .from('data_penelitian_pegawai')
        .select('id, email_dummy')
        .ilike('email_dummy', normalizedEmail)
        .limit(1);

      if (!pegawaiError && pegawaiRows && pegawaiRows.length > 0) {
        isRegistered = true;
      }
    }

    // 3. Fallback cek di public.users
    if (!isRegistered) {
      const { data: publicUserRows, error: publicUserError } = await supabaseAdmin
        .from('users')
        .select('id, email')
        .ilike('email', normalizedEmail)
        .limit(1);

      if (!publicUserError && publicUserRows && publicUserRows.length > 0) {
        isRegistered = true;
        if (!resolvedUserId && publicUserRows[0].id) {
          resolvedUserId = String(publicUserRows[0].id);
        }
      }
    }

    if (!isRegistered) {
      return NextResponse.json(
        { message: 'Email tidak terdaftar dalam sistem.' },
        { status: 404 }
      );
    }

    // 4. Simpan pengajuan ke tabel password_reset_requests (status: pending)
    const { error: insertError } = await supabaseAdmin
      .from('password_reset_requests')
      .insert({
        user_id: resolvedUserId,
        email: normalizedEmail,
        new_password: newPassword,
        status: 'pending',
      });

    if (insertError) {
      return NextResponse.json(
        {
          message:
            'Gagal mengirim permintaan reset password: ' + insertError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message:
          'Permintaan pergantian password berhasil dikirim dan menunggu persetujuan admin.',
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: 'Terjadi kesalahan server: ' + error.message },
      { status: 500 }
    );
  }
}