import { useEffect, useState } from 'react';
import { Users, DoorOpen, CheckCircle, AlertCircle, ClipboardList, Eye, ArrowRight, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Cleaning, Page } from '../lib/types';
import { formatDate, formatTime, todayISO } from '../lib/utils';
import { BarChart } from '../components/charts/BarChart';
import { DonutChart } from '../components/charts/DonutChart';
import { Avatar } from '../components/ui/Avatar';

interface DashboardPageProps {
  onNavigate: (page: Page) => void;
  onStartCleaning: (roomId: string) => void;
}

interface Stats {
  totalUsers: number;
  totalRooms: number;
  cleanedToday: number;
  notCleanedToday: number;
}

interface DayCount { label: string; value: number }

export function DashboardPage({ onNavigate, onStartCleaning }: DashboardPageProps) {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalRooms: 0, cleanedToday: 0, notCleanedToday: 0 });
  const [recentCleanings, setRecentCleanings] = useState<Cleaning[]>([]);
  const [pendingRooms, setPendingRooms] = useState<{ id: string; name: string; user: string; time: string }[]>([]);
  const [weeklyData, setWeeklyData] = useState<DayCount[]>([]);
  const [loading, setLoading] = useState(true);

  const today = todayISO();

  useEffect(() => {
    async function load() {
      setLoading(true);
      await Promise.all([loadStats(), loadRecentCleanings(), loadWeekly(), loadPendingRooms()]);
      setLoading(false);
    }
    load();
  }, []);

  async function loadStats() {
    const [{ count: userCount }, { count: roomCount }, { count: cleanedCount }] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('rooms').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('cleanings').select('*', { count: 'exact', head: true }).eq('date', today),
    ]);
    const totalRooms = roomCount ?? 0;
    const cleanedToday = cleanedCount ?? 0;
    setStats({
      totalUsers: userCount ?? 0,
      totalRooms,
      cleanedToday,
      notCleanedToday: Math.max(0, totalRooms - cleanedToday),
    });
  }

  async function loadRecentCleanings() {
    const { data } = await supabase
      .from('cleanings')
      .select('*, profile:profiles(*), room:rooms(*)')
      .order('created_at', { ascending: false })
      .limit(5);
    setRecentCleanings((data as Cleaning[]) ?? []);
  }

  async function loadWeekly() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }
    const labels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    const results = await Promise.all(
      days.map((d) =>
        supabase.from('cleanings').select('*', { count: 'exact', head: true }).eq('date', d)
      )
    );
    setWeeklyData(
      days.map((d, i) => ({
        label: dayNames[new Date(d).getDay()],
        value: results[i].count ?? 0,
      }))
    );
  }

  async function loadPendingRooms() {
    const { data: rooms } = await supabase.from('rooms').select('id, name').eq('status', 'active');
    if (!rooms) return;

    const { data: todayCleanings } = await supabase
      .from('cleanings')
      .select('room_id, profile:profiles(full_name), start_time')
      .eq('date', today);

    const cleanedIds = new Set(todayCleanings?.map((c: any) => c.room_id) ?? []);
    const pending = rooms
      .filter((r) => !cleanedIds.has(r.id))
      .slice(0, 5)
      .map((r) => {
        const cleaned = todayCleanings?.find((c: any) => c.room_id === r.id);
        return {
          id: r.id,
          name: r.name,
          user: (cleaned as any)?.profile?.full_name ?? '-',
          time: cleaned ? formatTime((cleaned as any).start_time) : '-',
        };
      });
    setPendingRooms(pending);
  }

  const statCards = [
    {
      label: 'Total Pengguna',
      value: stats.totalUsers,
      icon: Users,
      bg: 'from-brown-700 to-brown-900',
      sub: 'Akun terdaftar',
    },
    {
      label: 'Total Ruangan',
      value: stats.totalRooms,
      icon: DoorOpen,
      bg: 'from-gold-500 to-gold-700',
      sub: 'Ruangan aktif',
    },
    {
      label: 'Sudah Dibersihkan',
      value: stats.cleanedToday,
      icon: CheckCircle,
      bg: 'from-emerald-500 to-emerald-700',
      sub: 'Piket selesai hari ini',
    },
    {
      label: 'Belum Dibersihkan',
      value: stats.notCleanedToday,
      icon: AlertCircle,
      bg: 'from-red-500 to-red-700',
      sub: 'Perlu perhatian',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="stat-card h-28 animate-pulse bg-cream-200/60" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-brown-800">
            Selamat datang, {profile?.full_name?.split(' ')[0] || 'Pengguna'}!
          </h2>
          <p className="text-brown-400 text-sm mt-1">Berikut ringkasan data piket hari ini — {formatDate(today)}</p>
        </div>
        {profile?.role === 'petugas' && (
          <button onClick={() => onNavigate('ruangan')} className="btn-primary hidden sm:flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            Mulai Piket
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="stat-card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-brown-500 font-medium">{card.label}</p>
                  <p className="text-3xl font-bold text-brown-800 mt-1 font-display">{card.value}</p>
                  <p className="text-xs text-brown-400 mt-1">{card.sub}</p>
                </div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.bg} flex items-center justify-center shadow-card shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Chart */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-brown-800">Statistik Piket</h3>
              <p className="text-xs text-brown-400">Aktivitas 7 hari terakhir</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              Minggu Ini
            </div>
          </div>
          <BarChart data={weeklyData} height={160} />
        </div>

        {/* Room Status Donut */}
        <div className="glass-card p-5">
          <h3 className="font-semibold text-brown-800 mb-4">Status Ruangan</h3>
          <DonutChart
            data={[
              { label: 'Sudah Dibersihkan', value: stats.cleanedToday, color: '#10b981' },
              { label: 'Belum Dibersihkan', value: stats.notCleanedToday, color: '#ef4444' },
            ]}
            size={110}
          />
        </div>
      </div>

      {/* Recent Activity + Pending */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Cleanings */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300/60">
            <h3 className="font-semibold text-brown-800">Piket Terbaru</h3>
            <button
              onClick={() => onNavigate('data-piket')}
              className="text-xs text-brown-500 hover:text-brown-800 flex items-center gap-1 transition-colors"
            >
              Lihat Semua <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-cream-300/40">
            {recentCleanings.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-brown-400">Belum ada data piket hari ini.</div>
            ) : (
              recentCleanings.map((c, i) => (
                <div key={c.id} className="flex items-center gap-3 px-5 py-3 hover:bg-cream-100/60 transition-colors">
                  <span className="text-xs font-medium text-brown-400 w-4">{i + 1}</span>
                  <Avatar name={(c.profile as any)?.full_name || '-'} photo={(c.profile as any)?.photo_url} size="xs" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brown-800 truncate">{(c.profile as any)?.full_name || '-'}</p>
                    <p className="text-xs text-brown-400 truncate">{(c.room as any)?.name || '-'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-brown-500">{formatTime(c.start_time)}</p>
                    <span className={c.status === 'selesai' ? 'badge-green' : 'badge-red'}>
                      {c.status === 'selesai' ? 'Selesai' : 'Belum'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Rooms */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cream-300/60">
            <h3 className="font-semibold text-brown-800">Piket Belum Selesai</h3>
            <button
              onClick={() => onNavigate('ruangan')}
              className="text-xs text-brown-500 hover:text-brown-800 flex items-center gap-1 transition-colors"
            >
              Lihat Semua <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-cream-300/40">
            {pendingRooms.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-emerald-600 font-medium">
                Semua ruangan sudah dibersihkan!
              </div>
            ) : (
              pendingRooms.map((r) => (
                <div key={r.id} className="flex items-center gap-3 px-5 py-3 hover:bg-cream-100/60 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center shrink-0">
                    <DoorOpen className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brown-800 truncate">{r.name}</p>
                    <p className="text-xs text-brown-400">Belum ada petugas</p>
                  </div>
                  {profile?.role === 'petugas' && (
                    <button
                      onClick={() => onStartCleaning(r.id)}
                      className="btn-primary text-xs px-3 py-1.5 shrink-0"
                    >
                      Mulai
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
