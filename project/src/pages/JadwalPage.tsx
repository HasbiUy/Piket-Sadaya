import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Calendar, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Schedule, Room, Profile, Page, DAYS } from '../lib/types';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

interface JadwalPageProps {
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const emptyForm = { user_id: '', room_id: '', day_of_week: 1, time: '07:00' };

export function JadwalPage({ toast }: JadwalPageProps) {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDay, setFilterDay] = useState<number | ''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editSchedule, setEditSchedule] = useState<Schedule | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase
      .from('schedules')
      .select('*, profile:profiles(*), room:rooms(*)')
      .order('day_of_week')
      .order('time');
    if (filterDay !== '') q = q.eq('day_of_week', filterDay);
    const { data } = await q;
    setSchedules((data as Schedule[]) ?? []);
    setLoading(false);
  }, [filterDay]);

  useEffect(() => {
    Promise.all([
      supabase.from('rooms').select('id, name').eq('status', 'active'),
      supabase.from('profiles').select('id, full_name, username').eq('status', 'active'),
    ]).then(([{ data: r }, { data: u }]) => {
      setRooms((r as Room[]) ?? []);
      setUsers((u as Profile[]) ?? []);
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditSchedule(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(s: Schedule) {
    setEditSchedule(s);
    setForm({ user_id: s.user_id ?? '', room_id: s.room_id, day_of_week: s.day_of_week, time: s.time });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.room_id) { toast('Ruangan wajib dipilih.', 'error'); return; }
    setSaving(true);
    const payload = { user_id: form.user_id || null, room_id: form.room_id, day_of_week: form.day_of_week, time: form.time };
    if (editSchedule) {
      const { error } = await supabase.from('schedules').update(payload).eq('id', editSchedule.id);
      if (error) { toast('Gagal memperbarui jadwal.', 'error'); }
      else { toast('Jadwal berhasil diperbarui.', 'success'); }
    } else {
      const { error } = await supabase.from('schedules').insert(payload);
      if (error) { toast('Gagal menambah jadwal.', 'error'); }
      else { toast('Jadwal berhasil ditambahkan.', 'success'); }
    }
    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const { error } = await supabase.from('schedules').delete().eq('id', deleteId);
    setDeleting(false);
    setDeleteId(null);
    if (error) { toast('Gagal menghapus.', 'error'); }
    else { toast('Jadwal berhasil dihapus.', 'success'); load(); }
  }

  const grouped = DAYS.map((day, idx) => ({
    day,
    idx,
    items: schedules.filter((s) => s.day_of_week === idx),
  }));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-3">
        <select
          value={filterDay}
          onChange={(e) => setFilterDay(e.target.value === '' ? '' : Number(e.target.value))}
          className="input-field w-40 py-2"
        >
          <option value="">Semua Hari</option>
          {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
        </select>
        <div className="flex-1" />
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Tambah Jadwal
        </button>
      </div>

      {/* Grouped by day */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-card p-4 animate-pulse">
              <div className="h-5 w-32 bg-cream-200 rounded mb-3" />
              <div className="space-y-2">
                {[...Array(2)].map((_, j) => <div key={j} className="h-12 bg-cream-200 rounded" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {grouped
            .filter((g) => filterDay === '' || g.idx === filterDay)
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <div key={g.idx} className="glass-card overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-3 bg-brown-800/5 border-b border-cream-300/60">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brown-700 to-brown-900 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-cream-200" />
                  </div>
                  <h3 className="font-semibold text-brown-800">{g.day}</h3>
                  <span className="badge-brown ml-auto">{g.items.length} jadwal</span>
                </div>
                <div className="divide-y divide-cream-300/40">
                  {g.items.map((s) => (
                    <div key={s.id} className="flex items-center gap-4 px-5 py-3 hover:bg-cream-100/60 transition-colors">
                      <div className="flex items-center gap-1.5 text-brown-500 text-xs w-14 shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        {s.time.slice(0, 5)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-brown-800 truncate">{(s.room as any)?.name || '-'}</p>
                        <p className="text-xs text-brown-400">{(s.profile as any)?.full_name || 'Belum ditugaskan'}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => openEdit(s)} className="w-8 h-8 rounded-lg bg-brown-100 hover:bg-brown-200 text-brown-700 flex items-center justify-center">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteId(s.id)} className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          {schedules.length === 0 && (
            <div className="glass-card p-10 text-center text-brown-400">
              Belum ada jadwal yang dibuat.
            </div>
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editSchedule ? 'Edit Jadwal' : 'Tambah Jadwal'}>
        <div className="space-y-4">
          <div>
            <label className="label">Hari</label>
            <select value={form.day_of_week} onChange={(e) => setForm((f) => ({ ...f, day_of_week: Number(e.target.value) }))} className="input-field">
              {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Ruangan *</label>
            <select value={form.room_id} onChange={(e) => setForm((f) => ({ ...f, room_id: e.target.value }))} className="input-field">
              <option value="">Pilih Ruangan</option>
              {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Petugas</label>
            <select value={form.user_id} onChange={(e) => setForm((f) => ({ ...f, user_id: e.target.value }))} className="input-field">
              <option value="">Pilih Petugas</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Jam</label>
            <input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} className="input-field" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Batal</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Hapus Jadwal"
        message="Jadwal ini akan dihapus permanen. Lanjutkan?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
