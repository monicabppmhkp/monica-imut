import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

export const dynamic = 'force-dynamic';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'rahasia-negara-laporan-dinas-2026'
);

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;
    let isAdmin = false;
    let email: string | null = null;
    let role: string | null = null;

    if (token) {
      try {
        const { payload } = await jwtVerify(token, SECRET_KEY);

        if (payload.role === 'admin') {
          isAdmin = true;
          role = 'admin';
        } else if (payload.role) {
          role = String(payload.role);
        } else {
          role = 'guest';
        }

        const rawEmail =
          typeof payload.email === 'string'
            ? payload.email
            : typeof payload.email_dummy === 'string'
            ? payload.email_dummy
            : null;

        if (rawEmail && rawEmail.trim()) {
          email = rawEmail.trim().toLowerCase();
        }
      } catch {
        // Token tidak valid atau kedaluwarsa
        isAdmin = false;
        email = null;
        role = null;
      }
    }

    return NextResponse.json({
      isAdmin,
      hasSession: Boolean(token && role),
      role,
      email,
      user: email ? { email } : null,
    });
  } catch {
    return NextResponse.json({
      isAdmin: false,
      hasSession: false,
      role: null,
      email: null,
      user: null,
    });
  }
}