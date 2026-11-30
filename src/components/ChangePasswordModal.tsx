'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  defaultEmail?: string | null;
}

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function ChangePasswordModal({
  open,
  onClose,
  defaultEmail,
}: ChangePasswordModalProps) {
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const readStoredEmail = (): string => {
    if (defaultEmail && defaultEmail.trim()) {
      return defaultEmail.trim().toLowerCase();
    }
    if (email && email.trim()) {
      return email.trim().toLowerCase();
    }
    try {
      const directKeys = [
        'monica_guest_email',
        'guestEmail',
        'guest_email',
        'user_email',
        'email_dummy',
        'email',
      ];
      for (const k of directKeys) {
        const val = localStorage.getItem(k);
        if (val && val.includes('@')) {
          return val.trim().toLowerCase();
        }
      }
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        if (raw.includes('@') && !raw.startsWith('{')) {
          return raw.trim().toLowerCase();
        }
        if (raw.startsWith('{') && raw.includes('@')) {
          const parsed = JSON.parse(raw);
          const candidate =
            parsed?.email ||
            parsed?.email_dummy ||
            parsed?.user?.email ||
            parsed?.user?.email_dummy ||
            '';
          if (typeof candidate === 'string' && candidate.includes('@')) {
            return candidate.trim().toLowerCase();
          }
        }
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return '';
  };

  useEffect(() => {
    if (open) {
      const found = readStoredEmail();
      setEmail(found);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowOldPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [defaultEmail, open]);

  if (!open || !mounted) return null;

  const resolveUserEmail = async (): Promise<string> => {
    const localFound = readStoredEmail();
    if (localFound) return localFound;

    try {
      const res = await fetch('/api/auth/check', { cache: 'no-store' });
      const data = await res.json();
      const apiEmail =
        data?.email ||
        data?.user?.email ||
        data?.user?.email_dummy ||
        '';
      if (typeof apiEmail === 'string' && apiEmail.includes('@')) {
        const normalized = apiEmail.trim().toLowerCase();
        setEmail(normalized);
        try {
          localStorage.setItem('monica_guest_email', normalized);
        } catch {
          // Abaikan
        }
        return normalized;
      }
    } catch {
      // Abaikan
    }

    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!oldPassword.trim()) {
      setErrorMsg('Password lama wajib diisi.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password baru tidak sama.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = await resolveUserEmail();
      if (!cleanEmail) {
        setErrorMsg(
          'Email akun yang sedang login tidak ditemukan di sesi. Silakan login ulang.'
        );
        setSubmitting(false);
        return;
      }

      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          oldPassword,
          newPassword,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        try {
          await fetch('/api/auth/signout', { method: 'POST' });
        } catch {
          // Abaikan jika signout gagal
        }
        try {
          localStorage.clear();
          sessionStorage.clear();
        } catch {
          // Abaikan jika storage tidak tersedia
        }
        setSuccessMsg(
          data.message ||
            'Password berhasil diperbarui! Mengalihkan ke halaman login...'
        );
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          onClose();
          window.location.href = '/login';
        }, 900);
      } else {
        setErrorMsg(data.message || 'Gagal memperbarui password.');
      }
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan saat menyimpan password.');
    } finally {
      setSubmitting(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-black/50 backdrop-blur-[1px] p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden text-slate-800 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#2c3e50] text-white flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Ubah Password Akun</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Masukkan password lama lalu tentukan password baru untuk akun yang sedang login.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-white px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-emerald-800">
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Password Lama
            </label>
            <div className="relative">
              <input
                type={showOldPassword ? 'text' : 'password'}
                name="current_password_manual"
                autoComplete="new-password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Masukkan password saat ini"
                className="w-full rounded-xl border border-slate-300 pl-4 pr-11 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowOldPassword((prev) => !prev)}
                aria-label={showOldPassword ? 'Sembunyikan password lama' : 'Lihat password lama'}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <EyeIcon visible={showOldPassword} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  name="new_password_manual"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-slate-300 pl-4 pr-11 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Sembunyikan password baru' : 'Lihat password baru'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <EyeIcon visible={showNewPassword} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirm_password_manual"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="w-full rounded-xl border border-slate-300 pl-4 pr-11 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Sembunyikan konfirmasi password baru'
                      : 'Lihat konfirmasi password baru'
                  }
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <EyeIcon visible={showConfirmPassword} />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold shadow-md disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}