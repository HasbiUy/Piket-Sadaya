import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, UserCheck, UserX } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, UserRole, UserStatus } from '../lib/types';
import { formatDate } from '../lib/utils';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Avatar } from '../components/ui/Avatar';

interface PenggunaPageProps {
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const emptyForm = {
  full_name: '', username: '', email: '', password: '',
  role: 'petugas' as UserRole, status: 'active' as UserStatus,
};

export function PenggunaPage({ toast }: PenggunaPageProps) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<Profile | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (search) {
      q = q.or(`full_name.ilike.%${search}%,username.ilike.%${search}%`);
    }
    const { data } = await q;
    setUsers((data as Profile[]) ?? []);
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditUser(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(u: Profile) {
    setEditUser(u);
    setForm({ ...emptyForm, full_name: u.full_name, username: u.username, email: '', password: '', role: u.role, status: u.status });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.full_name || !form.username) {
      toast('Nama dan username wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    if (editUser) {
      const { error } = await supabase.from('profiles').update({
        full_name: form.full_name,
        username: form.username,
        role: form.role,
        status: form.status,
      }).eq('id', editUser.id);
      if (error) { toast('Gagal memperbarui pengguna.', 'error'); }
      else { toast('Pengguna berhasil diperbarui.', 'success'); }
    } else {
      if (!form.email || !form.password) {
        toast('Email dan password wajib untuk pengguna baru.', 'error');
        setSaving(false);
        return;
      }
      // Create auth user + profile via signUp pattern
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      });
      if (error || !data.user) {
        toast('Gagal membuat akun: ' + (error?.message ?? ''), 'error');
        setSaving(false);
        return;
      }
      const { error: pe } = await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: form.full_name,
        username: form.username,
        role: form.role,
        status: form.status,
      });
      if (pe) { toast('Akun dibuat tapi profil gagal disimpan.', 'error'); }
      else { toast('Pengguna berhasil ditambahkan.', 'success'); }
    }
    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const { error } = await supabase.from('profiles').update({ status: 'inactive' }).eq('id', deleteId);
    setDeleting(false);
    setDeleteId(null);
    if (error) { toast('Gagal menghapus.', 'error'); }
    else { toast('Pengguna berhasil dinonaktifkan.', 'success'); load(); }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau username..."
            className="input-field pl-9 py-2"
          />
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Tambah Pengguna
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-4 py-3 text-left">Pengguna</th>
                <th className="px-4 py-3 text-left">Username</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Bergabung</th>
                <th className="px-4 py-3 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="table-row">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-cream-200 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-brown-400">Tidak ada pengguna ditemukan.</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.full_name} photo={u.photo_url} size="sm" />
                        <span className="font-medium text-brown-800">{u.full_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-brown-600 font-mono text-xs">@{u.username}</td>
                    <td className="px-4 py-3">
                      <span className={u.role === 'admin' ? 'badge-brown' : 'badge-gold'}>
                        {u.role === 'admin' ? 'Admin' : 'Petugas'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.status === 'active' ? 'badge-green' : 'badge-red'}>
                        {u.status === 'active' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-brown-500 text-xs">{formatDate(u.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(u)}
                          className="w-8 h-8 rounded-lg bg-brown-100 hover:bg-brown-200 text-brown-700 flex items-center justify-center transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteId(u.id)}
                          className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editUser ? 'Edit Pengguna' : 'Tambah Pengguna'}>
        <div className="space-y-4">
          <div>
            <label className="label">Nama Lengkap *</label>
            <input value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              placeholder="Nama lengkap" className="input-field" />
          </div>
          <div>
            <label className="label">Username *</label>
            <input value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase() }))}
              placeholder="username" className="input-field" />
          </div>
          {!editUser && (
            <>
              <div>
                <label className="label">Email *</label>
                <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="email@sekolah.ac.id" className="input-field" />
              </div>
              <div>
                <label className="label">Password *</label>
                <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 8 karakter" className="input-field" />
              </div>
            </>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Role</label>
              <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as UserRole }))} className="input-field">
                <option value="petugas">Petugas</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as UserStatus }))} className="input-field">
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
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
        title="Nonaktifkan Pengguna"
        message="Pengguna ini akan dinonaktifkan. Lanjutkan?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
