import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, Download, Eye, Pencil, Trash2, Video, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Cleaning, Room, Page } from '../lib/types';
import { formatDate, formatTime, formatDuration } from '../lib/utils';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Avatar } from '../components/ui/Avatar';

interface DataPiketPageProps {
  onNavigate: (page: Page) => void;
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const PAGE_SIZE = 10;

export function DataPiketPage({ onNavigate, toast }: DataPiketPageProps) {
  const { profile } = useAuth();
  const [cleanings, setCleanings] = useState<Cleaning[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [videoModal, setVideoModal] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase
      .from('cleanings')
      .select('*, profile:profiles(*), room:rooms(*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

    if (filterRoom) q = q.eq('room_id', filterRoom);
    if (filterDate) q = q.eq('date', filterDate);

    // If petugas, only show their own
    if (profile?.role === 'petugas') {
      q = q.eq('user_id', profile.id);
    }

    const { data, count } = await q;
    let filtered = (data as Cleaning[]) ?? [];
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter((c) =>
        (c.profile as any)?.full_name?.toLowerCase().includes(s) ||
        (c.room as any)?.name?.toLowerCase().includes(s)
      );
    }
    setCleanings(filtered);
    setTotal(count ?? 0);
    setLoading(false);
  }, [page, filterRoom, filterDate, search, profile]);

  useEffect(() => {
    supabase.from('rooms').select('id, name').eq('status', 'active').then(({ data }) => setRooms((data as Room[]) ?? []));
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, filterRoom, filterDate]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const { error } = await supabase.from('cleanings').delete().eq('id', deleteId);
    setDeleting(false);
    setDeleteId(null);
    if (error) {
      toast('Gagal menghapus data.', 'error');
    } else {
      toast('Data piket berhasil dihapus.', 'success');
      load();
    }
  }

  function exportCSV() {
    const rows = [
      ['No', 'Petugas', 'Ruangan', 'Tanggal', 'Jam Mulai', 'Jam Selesai', 'Durasi', 'Status'],
      ...cleanings.map((c, i) => [
        i + 1,
        (c.profile as any)?.full_name ?? '-',
        (c.room as any)?.name ?? '-',
        formatDate(c.date),
        formatTime(c.start_time),
        formatTime(c.end_time),
        formatDuration(c.duration),
        c.status,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `piket-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast('Data berhasil diekspor.', 'success');
  }

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari petugas atau ruangan..."
              className="input-field pl-9 py-2"
            />
          </div>

          {/* Room filter */}
          <select value={filterRoom} onChange={(e) => setFilterRoom(e.target.value)} className="input-field w-40 py-2">
            <option value="">Semua Ruangan</option>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>

          {/* Date filter */}
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="input-field w-40 py-2"
          />

          {profile?.role === 'admin' && (
            <button onClick={exportCSV} className="btn-gold flex items-center gap-2 py-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-4 py-3 text-left">No</th>
                <th className="px-4 py-3 text-left">Petugas</th>
                <th className="px-4 py-3 text-left">Ruangan</th>
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-left">Jam Mulai</th>
                <th className="px-4 py-3 text-left">Jam Selesai</th>
                <th className="px-4 py-3 text-left">Durasi</th>
                <th className="px-4 py-3 text-left">Video</th>
                <th className="px-4 py-3 text-left">Status</th>
                {profile?.role === 'admin' && <th className="px-4 py-3 text-left">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-cream-200 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : cleanings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-brown-400">
                    <ClipboardEmptyState />
                  </td>
                </tr>
              ) : (
                cleanings.map((c, i) => (
                  <tr key={c.id} className="table-row">
                    <td className="px-4 py-3 text-brown-500 font-medium">{(page - 1) * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={(c.profile as any)?.full_name || '-'} photo={(c.profile as any)?.photo_url} size="xs" />
                        <span className="font-medium text-brown-800">{(c.profile as any)?.full_name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-brown-700">{(c.room as any)?.name || '-'}</td>
                    <td className="px-4 py-3 text-brown-600">{formatDate(c.date)}</td>
                    <td className="px-4 py-3 text-brown-600">{formatTime(c.start_time)}</td>
                    <td className="px-4 py-3 text-brown-600">{formatTime(c.end_time)}</td>
                    <td className="px-4 py-3 text-brown-600">{formatDuration(c.duration)}</td>
                    <td className="px-4 py-3">
                      {c.video_url ? (
                        <button
                          onClick={() => setVideoModal(c.video_url!)}
                          className="w-8 h-8 rounded-lg bg-brown-100 hover:bg-brown-200 flex items-center justify-center text-brown-700 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-brown-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={c.status === 'selesai' ? 'badge-green' : 'badge-red'}>
                        {c.status === 'selesai' ? 'Selesai' : 'Belum'}
                      </span>
                    </td>
                    {profile?.role === 'admin' && (
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setDeleteId(c.id)}
                          className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-cream-300/60">
          <p className="text-xs text-brown-500">
            Total {total} data
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost p-2 disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-brown-800 text-white' : 'hover:bg-cream-200 text-brown-600'}`}
                >
                  {p}
                </button>
              );
            })}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost p-2 disabled:opacity-40">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      <Modal open={!!videoModal} onClose={() => setVideoModal(null)} title="Bukti Video Piket" size="lg">
        {videoModal && (
          <video src={videoModal} controls className="w-full rounded-xl" />
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Hapus Data Piket"
        message="Data piket ini akan dihapus permanen. Lanjutkan?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}

function ClipboardEmptyState() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-14 h-14 rounded-2xl bg-cream-200 flex items-center justify-center">
        <Search className="w-6 h-6 text-brown-300" />
      </div>
      <p className="font-medium text-brown-500">Tidak ada data piket</p>
      <p className="text-xs text-brown-300">Coba ubah filter atau pencarian</p>
    </div>
  );
}
