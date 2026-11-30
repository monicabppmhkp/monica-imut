'use client';

import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface ResetRequestItem {
  id: string;
  user_id: string | null;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at: string | null;
}

export default function PasswordResetBell() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [requests, setRequests] = useState<ResetRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/password-reset', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.requests)) {
        setRequests(data.requests);
      }
    } catch {
      // Abaikan error sementara saat polling
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
    const timer = setInterval(fetchRequests, 15000);
    return () => clearInterval(timer);
  }, [fetchRequests]);

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const handleAction = async (requestId: string, action: 'approve' | 'reject') => {
    setActionId(requestId);
    setFeedback('');
    try {
      const res = await fetch('/api/admin/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json();

      if (res.ok) {
        setFeedback(data.message || 'Status permintaan berhasil diperbarui.');
        await fetchRequests();
      } else {
        setFeedback(data.message || 'Gagal memproses permintaan.');
      }
    } catch {
      setFeedback('Terjadi kesalahan jaringan saat memproses permintaan.');
    } finally {
      setActionId(null);
    }
  };

  const modalContent = open ? (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 backdrop-blur-[1px] p-4 sm:p-6"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[82vh] flex flex-col overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Notifikasi Pergantian Password
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Setujui atau tolak permintaan reset password dari user/pegawai.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="shrink-0 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

        {feedback && (
          <div className="mx-6 mt-4 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-100 text-xs sm:text-sm font-medium text-blue-800">
            {feedback}
          </div>
        )}

        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {loading && requests.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">Memuat permintaan...</p>
          ) : requests.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">
              Belum ada permintaan pergantian password.
            </p>
          ) : (
            requests.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold text-slate-900 break-all">
                    {item.email}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Diajukan: {new Date(item.created_at).toLocaleString('id-ID')}
                    {item.reviewed_at
                      ? ` • Diproses: ${new Date(item.reviewed_at).toLocaleString('id-ID')}`
                      : ''}
                  </p>
                  <span
                    className={`inline-block mt-2 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      item.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : item.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.status === 'pending'
                      ? 'Menunggu Persetujuan'
                      : item.status === 'approved'
                      ? 'Disetujui'
                      : 'Ditolak'}
                  </span>
                </div>

                {item.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={actionId === item.id}
                      onClick={() => handleAction(item.id, 'approve')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {actionId === item.id ? 'Memproses...' : 'Setujui'}
                    </button>
                    <button
                      type="button"
                      disabled={actionId === item.id}
                      onClick={() => handleAction(item.id, 'reject')}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) fetchRequests();
        }}
        aria-label="Notifikasi Reset Password"
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>

        {pendingCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">
            {pendingCount}
          </span>
        )}
      </button>

      {mounted && modalContent ? createPortal(modalContent, document.body) : null}
    </div>
  );
}