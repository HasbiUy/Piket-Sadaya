import { useState, useRef } from 'react';
import { User, Lock, Camera, Save, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Avatar } from '../components/ui/Avatar';
import { formatDate } from '../lib/utils';

interface ProfilePageProps {
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function ProfilePage({ toast }: ProfilePageProps) {
  const { profile, user, refreshProfile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [saving, setSaving] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const [uploading, setUploading] = useState(false);

  async function handleSaveProfile() {
    if (!fullName || !username) { toast('Nama dan username wajib diisi.', 'error'); return; }
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, username })
      .eq('id', profile!.id);
    setSaving(false);
    if (error) { toast('Gagal menyimpan profil.', 'error'); }
    else { toast('Profil berhasil diperbarui.', 'success'); refreshProfile(); }
  }

  async function handleChangePassword() {
    if (!newPassword || newPassword.length < 8) {
      toast('Password baru minimal 8 karakter.', 'error'); return;
    }
    if (newPassword !== confirmPassword) {
      toast('Konfirmasi password tidak cocok.', 'error'); return;
    }
    setChangingPw(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPw(false);
    if (error) { toast('Gagal mengubah password: ' + error.message, 'error'); }
    else {
      toast('Password berhasil diubah.', 'success');
      setOldPassword(''); setNewPassword(''); setConfirmPassword('');
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    if (file.size > 2 * 1024 * 1024) { toast('Ukuran foto maks 2MB.', 'error'); return; }

    setUploading(true);
    const path = `avatars/${profile.id}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    if (upErr) { toast('Gagal upload foto.', 'error'); setUploading(false); return; }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    const { error: dbErr } = await supabase.from('profiles').update({ photo_url: publicUrl }).eq('id', profile.id);
    setUploading(false);
    if (dbErr) { toast('Gagal menyimpan foto.', 'error'); }
    else { toast('Foto profil berhasil diperbarui.', 'success'); refreshProfile(); }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Photo Card */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-brown-800 mb-5 flex items-center gap-2">
          <Camera className="w-4 h-4" />
          Foto Profil
        </h3>
        <div className="flex items-center gap-5">
          <div className="relative">
            <Avatar name={profile?.full_name ?? 'U'} photo={profile?.photo_url} size="xl" />
            {uploading && (
              <div className="absolute inset-0 rounded-full bg-brown-900/60 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
          </div>
          <div>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="btn-secondary text-sm"
            >
              {uploading ? 'Mengupload...' : 'Ganti Foto'}
            </button>
            <p className="text-xs text-brown-400 mt-2">Format: JPG, PNG. Maks 2MB.</p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Profile Info */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-brown-800 mb-5 flex items-center gap-2">
          <User className="w-4 h-4" />
          Informasi Profil
        </h3>
        <div className="space-y-4">
          <div>
            <label className="label">Nama Lengkap</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              value={user?.email ?? '-'}
              disabled
              className="input-field opacity-60 cursor-not-allowed"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Role</label>
              <input value={profile?.role ?? '-'} disabled className="input-field opacity-60 capitalize" />
            </div>
            <div>
              <label className="label">Bergabung</label>
              <input value={formatDate(profile?.created_at ?? '')} disabled className="input-field opacity-60" />
            </div>
          </div>
          <button onClick={handleSaveProfile} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-brown-800 mb-5 flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Ubah Password
        </h3>
        <div className="space-y-4">
          <div>
            <label className="label">Password Baru</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 karakter"
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Konfirmasi Password Baru</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              className="input-field"
            />
          </div>
          <button onClick={handleChangePassword} disabled={changingPw} className="btn-primary flex items-center gap-2">
            {changingPw ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {changingPw ? 'Menyimpan...' : 'Ubah Password'}
          </button>
        </div>
      </div>
    </div>
  );
}
