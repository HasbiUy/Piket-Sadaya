import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, DoorOpen, MapPin, CheckCircle, XCircle, Video } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Room, Page } from '../lib/types';
import { formatTime, todayISO } from '../lib/utils';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

interface RuanganPageProps {
  onNavigate: (page: Page) => void;
  onStartCleaning: (roomId: string) => void;
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface RoomWithStatus extends Room {
  cleanedToday: boolean;
  cleanedBy: string | null;
  cleanedAt: string | null;
}

// [EDIT] Replace these Pexels fallback images with real photos of each room.
// Keys must exactly match the room name stored in the `rooms` table.
// You can also upload a photo_url directly to each room row via the Edit modal in the UI.
const ROOM_IMAGES: Record<string, string> = {
  'Angklung / Tari': 'https://images.pexels.com/photos/6981024/pexels-photo-6981024.jpeg?auto=compress&w=400',
  'Rampak Kendang': 'https://images.pexels.com/photos/164938/pexels-photo-164938.jpeg?auto=compress&w=400',
  'Gamelan': 'https://images.pexels.com/photos/7095517/pexels-photo-7095517.jpeg?auto=compress&w=400',
  'Perkusi': 'https://images.pexels.com/photos/995301/pexels-photo-995301.jpeg?auto=compress&w=400',
  'Gudang': 'https://images.pexels.com/photos/2041627/pexels-photo-2041627.jpeg?auto=compress&w=400',
  'Lorong': 'https://images.pexels.com/photos/1181406/pexels-photo-1181406.jpeg?auto=compress&w=400',
  'Rorompok': 'https://images.pexels.com/photos/1170686/pexels-photo-1170686.jpeg?auto=compress&w=400',
};

const emptyRoom = { name: '', location: '', description: '', status: 'active' as const };

export function RuanganPage({ onNavigate, onStartCleaning, toast }: RuanganPageProps) {
  const { profile } = useAuth();
  const [rooms, setRooms] = useState<RoomWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [form, setForm] = useState(emptyRoom);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const today = todayISO();

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: roomsData }, { data: cleaningsData }] = await Promise.all([
      supabase.from('rooms').select('*').eq('status', 'active').order('name'),
      supabase.from('cleanings').select('room_id, profile:profiles(full_name), start_time').eq('date', today),
    ]);

    const cleaningMap = new Map<string, { by: string; at: string }>();
    (cleaningsData ?? []).forEach((c: any) => {
      cleaningMap.set(c.room_id, { by: c.profile?.full_name ?? '-', at: c.start_time });
    });

    const withStatus: RoomWithStatus[] = (roomsData ?? []).map((r: Room) => ({
      ...r,
      cleanedToday: cleaningMap.has(r.id),
      cleanedBy: cleaningMap.get(r.id)?.by ?? null,
      cleanedAt: cleaningMap.get(r.id)?.at ?? null,
    }));

    setRooms(withStatus);
    setLoading(false);
  }, [today]);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditRoom(null);
    setForm(emptyRoom);
    setModalOpen(true);
  }

  function openEdit(r: Room) {
    setEditRoom(r);
    setForm({ name: r.name, location: r.location, description: r.description ?? '', status: r.status });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.name || !form.location) {
      toast('Nama dan lokasi wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    if (editRoom) {
      const { error } = await supabase.from('rooms').update(form).eq('id', editRoom.id);
      if (error) { toast('Gagal menyimpan.', 'error'); }
      else { toast('Ruangan berhasil diperbarui.', 'success'); }
    } else {
      const { error } = await supabase.from('rooms').insert(form);
      if (error) { toast('Gagal menambah ruangan.', 'error'); }
      else { toast('Ruangan berhasil ditambahkan.', 'success'); }
    }
    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const { error } = await supabase.from('rooms').update({ status: 'inactive' }).eq('id', deleteId);
    setDeleting(false);
    setDeleteId(null);
    if (error) { toast('Gagal menghapus.', 'error'); }
    else { toast('Ruangan berhasil dihapus.', 'success'); load(); }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-brown-500">{rooms.length} ruangan aktif</p>
        </div>
        {profile?.role === 'admin' && (
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tambah Ruangan
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="glass-card h-56 animate-pulse bg-cream-200/60 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rooms.map((room) => {
            const img = room.photo_url || ROOM_IMAGES[room.name] || 'https://images.pexels.com/photos/1170686/pexels-photo-1170686.jpeg?auto=compress&w=400';
            return (
              <div key={room.id} className="glass-card overflow-hidden group hover:shadow-card-hover transition-all duration-300">
                {/* Image */}
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={img}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brown-900/60 to-transparent" />
                  <div className="absolute top-3 right-3">
                    {room.cleanedToday ? (
                      <span className="badge-green bg-emerald-500 text-white flex items-center gap-1 px-2 py-1">
                        <CheckCircle className="w-3 h-3" /> Selesai
                      </span>
                    ) : (
                      <span className="badge-red bg-red-500 text-white flex items-center gap-1 px-2 py-1">
                        <XCircle className="w-3 h-3" /> Belum
                      </span>
                    )}
                  </div>
                  {profile?.role === 'admin' && (
                    <div className="absolute top-3 left-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(room)}
                        className="w-7 h-7 rounded-lg bg-white/90 flex items-center justify-center hover:bg-white"
                      >
                        <Pencil className="w-3.5 h-3.5 text-brown-700" />
                      </button>
                      <button
                        onClick={() => setDeleteId(room.id)}
                        className="w-7 h-7 rounded-lg bg-red-500/90 flex items-center justify-center hover:bg-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-brown-800 truncate">{room.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-brown-400 mt-1">
                    <MapPin className="w-3 h-3" />
                    {room.location}
                  </div>
                  {room.cleanedToday && room.cleanedBy && (
                    <p className="text-xs text-brown-500 mt-2 truncate">
                      Oleh <span className="font-medium text-brown-700">{room.cleanedBy}</span>
                      {room.cleanedAt && ` · ${formatTime(room.cleanedAt)}`}
                    </p>
                  )}
                  {!room.cleanedToday && profile?.role === 'petugas' && (
                    <button
                      onClick={() => onStartCleaning(room.id)}
                      className="btn-primary w-full mt-3 text-xs py-2"
                    >
                      Mulai Piket
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRoom ? 'Edit Ruangan' : 'Tambah Ruangan'}
      >
        <div className="space-y-4">
          <div>
            <label className="label">Nama Ruangan *</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Gamelan"
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Lokasi *</label>
            <input
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="e.g. Lantai 1"
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Deskripsi singkat ruangan..."
              rows={3}
              className="input-field resize-none"
            />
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
        title="Hapus Ruangan"
        message="Ruangan ini akan dinonaktifkan. Lanjutkan?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
