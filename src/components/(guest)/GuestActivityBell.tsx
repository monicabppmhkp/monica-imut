'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';

interface ActivityItem {
  id: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at: string | null;
}

interface GuestActivityBellProps {
  guestEmail?: string | null;
}

export default function GuestActivityBell({ guestEmail }: GuestActivityBellProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const storageKey = useMemo(
    () =>
      guestEmail
        ? `monica_seen_guest_notif_${guestEmail.trim().toLowerCase()}`
        : null,
    [guestEmail]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Muat daftar ID/status notifikasi yang sudah pernah dibaca dari localStorage
  useEffect(() => {
    if (!storageKey) {
      setSeenIds([]);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSeenIds(parsed);
        }
      } else {
        setSeenIds([]);
      }
    } catch {
      setSeenIds([]);
    }
  }, [storageKey]);

  const fetchActivities = useCallback(async () => {
    if (!guestEmail) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/auth/password-reset-history?email=${encodeURIComponent(guestEmail)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.activities)) {
        setActivities(data.activities);
      }
    } catch {
      // Abaikan error sementara saat polling
    } finally {
      setLoading(false);
    }
  }, [guestEmail]);

  useEffect(() => {
    fetchActivities();
    const timer = setInterval(fetchActivities, 15000);
    return () => clearInterval(timer);
  }, [fetchActivities]);

  // Kombinasi id + status agar jika status berubah (pending -> approved), notif muncul lagi
  const getNotifSignature = (item: ActivityItem) => `${item.id}:${item.status}`;

  const markAllAsRead = useCallback(
    (items: ActivityItem[]) => {
      if (!storageKey || items.length === 0) return;
      const signatures = items.map(getNotifSignature);
      setSeenIds((prev) => {
        const merged = Array.from(new Set([...prev, ...signatures]));
        try {
          localStorage.setItem(storageKey, JSON.stringify(merged));
        } catch {
          // Abaikan jika storage penuh/tidak tersedia
        }
        return merged;
      });
    },
    [storageKey]
  );

  // Tandai sudah dibaca saat modal dalam keadaan terbuka dan data selesai dimuat
  useEffect(() => {
    if (open && activities.length > 0) {
      markAllAsRead(activities);
    }
  }, [open, activities, markAllAsRead]);

  const unreadCount = useMemo(
    () =>
      activities.filter((item) => !seenIds.includes(getNotifSignature(item)))
        .length,
    [activities, seenIds]
  );

  const getActivityText = (item: ActivityItem) => {
    if (item.status === 'approved') {
      return 'Admin telah menyetujui pergantian password akun Anda. Silakan gunakan password baru saat login.';
    }
    if (item.status === 'rejected') {
      return 'Permintaan pergantian password akun Anda ditolak oleh admin. Password lama tetap berlaku.';
    }
    return 'Pengajuan pergantian password akun Anda sedang menunggu persetujuan admin.';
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
              Aktivitas & Notifikasi Pegawai
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Riwayat pengajuan ganti password dan status persetujuan admin.
            </p>
            {guestEmail && (
              <p className="text-xs font-medium text-indigo-700 mt-1">
                Akun: {guestEmail}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="shrink-0 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {!guestEmail ? (
            <p className="text-sm text-slate-500 text-center py-10">
              Email akun belum terdeteksi pada sesi aktif.
            </p>
          ) : loading && activities.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">
              Memuat aktivitas...
            </p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">
              Belum ada aktivitas pergantian password.
            </p>
          ) : (
            activities.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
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
                        ? 'Disetujui Admin'
                        : 'Ditolak Admin'}
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      {item.email}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(item.reviewed_at || item.created_at).toLocaleString(
                      'id-ID'
                    )}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {getActivityText(item)}
                </p>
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
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) {
            markAllAsRead(activities);
            fetchActivities();
          }
        }}
        aria-label="Notifikasi Aktivitas Pegawai"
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

        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {mounted && modalContent ? createPortal(modalContent, document.body) : null}
    </div>
  );
}