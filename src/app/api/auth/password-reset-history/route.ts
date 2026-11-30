import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email')?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { message: 'Parameter email wajib diisi.' },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      return NextResponse.json(
        { message: 'Konfigurasi Supabase URL atau SERVICE_ROLE_KEY belum diatur.' },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(url, serviceKey);

    const { data, error } = await supabaseAdmin
      .from('password_reset_requests')
      .select('id, email, status, created_at, reviewed_at')
      .ilike('email', email)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { message: 'Gagal memuat riwayat aktivitas: ' + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ activities: data ?? [] }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { message: 'Terjadi kesalahan server: ' + error.message },
      { status: 500 }
    );
  }
}