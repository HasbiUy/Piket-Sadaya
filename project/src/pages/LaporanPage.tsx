import { useEffect, useState, useCallback } from 'react';
import { Download, Filter, BarChart2, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Cleaning, Room, Profile } from '../lib/types';
import { formatDate, formatTime, formatDuration } from '../lib/utils';
import { BarChart } from '../components/charts/BarChart';

interface LaporanPageProps {
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function LaporanPage({ toast }: LaporanPageProps) {
  const [cleanings, setCleanings] = useState<Cleaning[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRoom, setFilterRoom] = useState('');
  const [filterUser, setFilterUser] = useState('');
  const [filterMonth, setFilterMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase
      .from('cleanings')
      .select('*, profile:profiles(*), room:rooms(*)')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filterRoom) q = q.eq('room_id', filterRoom);
    if (filterUser) q = q.eq('user_id', filterUser);

    const from = filterDateFrom || (filterMonth ? `${filterMonth}-01` : undefined);
    const to = filterDateTo || (filterMonth ? `${filterMonth}-31` : undefined);
    if (from) q = q.gte('date', from);
    if (to) q = q.lte('date', to);

    const { data } = await q;
    setCleanings((data as Cleaning[]) ?? []);
    setLoading(false);
  }, [filterRoom, filterUser, filterMonth, filterDateFrom, filterDateTo]);

  useEffect(() => {
    Promise.all([
      supabase.from('rooms').select('id, name').eq('status', 'active'),
      supabase.from('profiles').select('id, full_name').eq('status', 'active'),
    ]).then(([{ data: r }, { data: u }]) => {
      setRooms((r as Room[]) ?? []);
      setUsers((u as Profile[]) ?? []);
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  // Room count chart data
  const roomCounts = rooms.map((r) => ({
    label: r.name.split(' ')[0],
    value: cleanings.filter((c) => c.room_id === r.id).length,
  }));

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
    a.download = `laporan-piket-${filterMonth || 'all'}.csv`;
    a.click();
    toast('Laporan berhasil diekspor.', 'success');
  }

  const selesai = cleanings.filter((c) => c.status === 'selesai').length;
  const belum = cleanings.filter((c) => c.status === 'belum').length;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-brown-600 font-medium shrink-0">
            <Filter className="w-4 h-4" />
            Filter:
          </div>
          <input
            type="month"
            value={filterMonth}
            onChange={(e) => { setFilterMonth(e.target.value); setFilterDateFrom(''); setFilterDateTo(''); }}
            className="input-field w-40 py-2"
          />
          <input
            type="date"
            value={filterDateFrom}
            onChange={(e) => { setFilterDateFrom(e.target.value); setFilterMonth(''); }}
            placeholder="Dari tanggal"
            className="input-field w-36 py-2"
          />
          <input
            type="date"
            value={filterDateTo}
            onChange={(e) => { setFilterDateTo(e.target.value); setFilterMonth(''); }}
            placeholder="Sampai tanggal"
            className="input-field w-36 py-2"
          />
          <select value={filterRoom} onChange={(e) => setFilterRoom(e.target.value)} className="input-field w-40 py-2">
            <option value="">Semua Ruangan</option>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <select value={filterUser} onChange={(e) => setFilterUser(e.target.value)} className="input-field w-44 py-2">
            <option value="">Semua Petugas</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
          </select>
          <button onClick={exportCSV} className="btn-gold flex items-center gap-2 py-2 ml-auto">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <p className="text-3xl font-bold font-display text-brown-800">{cleanings.length}</p>
          <p className="text-sm text-brown-500 mt-1">Total Piket</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-bold font-display text-emerald-600">{selesai}</p>
          <p className="text-sm text-brown-500 mt-1">Selesai</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-bold font-display text-red-500">{belum}</p>
          <p className="text-sm text-brown-500 mt-1">Belum Selesai</p>
        </div>
      </div>

      {/* Room chart */}
      {roomCounts.some((r) => r.value > 0) && (
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="w-4 h-4 text-brown-600" />
            <h3 className="font-semibold text-brown-800">Piket per Ruangan</h3>
          </div>
          <BarChart data={roomCounts.filter((r) => r.value > 0)} height={160} />
        </div>
      )}

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-3 border-b border-cream-300/60 flex items-center justify-between">
          <h3 className="font-semibold text-brown-800">Detail Laporan</h3>
          <span className="text-xs text-brown-400">{cleanings.length} data</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-4 py-3 text-left">No</th>
                <th className="px-4 py-3 text-left">Petugas</th>
                <th className="px-4 py-3 text-left">Ruangan</th>
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-left">Jam</th>
                <th className="px-4 py-3 text-left">Durasi</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-cream-200 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : cleanings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-brown-400">
                    Tidak ada data untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                cleanings.map((c, i) => (
                  <tr key={c.id} className="table-row">
                    <td className="px-4 py-3 text-brown-500">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-brown-800">{(c.profile as any)?.full_name ?? '-'}</td>
                    <td className="px-4 py-3 text-brown-700">{(c.room as any)?.name ?? '-'}</td>
                    <td className="px-4 py-3 text-brown-600">{formatDate(c.date)}</td>
                    <td className="px-4 py-3 text-brown-600">{formatTime(c.start_time)}</td>
                    <td className="px-4 py-3 text-brown-600">{formatDuration(c.duration)}</td>
                    <td className="px-4 py-3">
                      <span className={c.status === 'selesai' ? 'badge-green' : 'badge-red'}>
                        {c.status === 'selesai' ? 'Selesai' : 'Belum'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
