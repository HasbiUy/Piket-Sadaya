import { useState, FormEvent } from 'react';
import { Eye, EyeOff, Lock, User, Mail, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Page } from '../lib/types';

interface RegisterPageProps {
  onNavigate: (page: Page) => void;
  onSuccess: () => void;
  isAdminCreating?: boolean;
}

export function RegisterPage({ onNavigate, onSuccess, isAdminCreating = false }: RegisterPageProps) {
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'petugas' as 'admin' | 'petugas',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  function validate(): string | null {
    if (!form.fullName.trim()) return 'Nama lengkap wajib diisi.';
    if (!form.username.trim()) return 'Username wajib diisi.';
    if (form.username.length < 4) return 'Username minimal 4 karakter.';
    if (!form.email.includes('@')) return 'Email tidak valid.';
    if (form.password.length < 8) return 'Password minimal 8 karakter.';
    if (form.password !== form.confirmPassword) return 'Konfirmasi password tidak cocok.';
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    setError('');
    const { error: err } = await signUp({
      fullName: form.fullName,
      username: form.username,
      email: form.email,
      password: form.password,
      role: form.role,
    });
    setLoading(false);
    if (err) {
      setError(err);
    } else {
      onSuccess();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brown-900 via-brown-800 to-brown-950 flex">
      {/* Left illustration */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-brown-600/20 blur-3xl" />

        <div className="relative z-10 text-center max-w-md">
          {/* [EDIT] Replace "PS" with your school logo:
              <img src="/images/image.png" alt="Logo" className="w-24 h-24 object-contain" /> */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-glass-lg">
            <img src="/images/Logo.jpg" alt="Logo" className="w-24 h-24 object-contain" />
          </div>
          {/* [EDIT] Update school name and welcome description below */}
          <h1 className="font-display text-3xl font-bold text-cream-100 mb-4">
            Selamat Datang di<br />Piket Sadaya
          </h1>
          <p className="text-brown-300 leading-relaxed">
            Daftarkan akun Anda untuk mulai melakukan piket dan membantu menjaga kebersihan lingkungan Rorompok.
          </p>

          {/* [EDIT] Update the stats below to match your actual number of rooms and features */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { icon: '🏫', text: '7 Ruangan Tersedia' },
              { icon: '📹', text: 'Bukti Video' },
              { icon: '📊', text: 'Laporan Otomatis' },
              { icon: '📅', text: 'Jadwal Piket' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/10">
                <span>{f.icon}</span>
                <span className="text-cream-300 text-xs">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Register card */}
      <div className="flex-1 lg:max-w-lg flex items-center justify-center p-6 lg:p-8 overflow-y-auto">
        <div className="w-full my-4">
          <div className="lg:hidden flex justify-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
              <img src="/images/Logo.jpg" alt="Logo" className="w-24 h-24 object-contain" />
            </div>
          </div>

          <div className="glass rounded-3xl p-7 shadow-glass-lg">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-brown-900">Buat Akun Baru</h2>
              <p className="text-brown-500 text-sm mt-1">Lengkapi data berikut untuk mendaftar</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className="label">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="label">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => update('username', e.target.value.toLowerCase().replace(/\s/g, ''))}
                    placeholder="username (min. 4 karakter)"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="email@sekolah.ac.id"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    placeholder="Min. 8 karakter"
                    className="input-field pl-10 pr-10"
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-400 hover:text-brown-600">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => update('confirmPassword', e.target.value)}
                    placeholder="Ulangi password"
                    className="input-field pl-10 pr-10"
                  />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-400 hover:text-brown-600">
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="label">Role</label>
                {/* [EDIT - SECURITY] The "Admin" option is currently visible to everyone.
                    In production you have two choices:
                    Option A — Remove it entirely so only Petugas can self-register:
                      <input value="Petugas" disabled className="input-field opacity-70" />
                    Option B — Keep the select but restrict it via the `isAdminCreating` prop
                      which is passed when an admin opens the register form from Pengguna page. */}
                <select
                  value={form.role}
                  onChange={(e) => update('role', e.target.value)}
                  className="input-field"
                >
                  <option value="petugas">Petugas</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Daftar Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-cream-300/60 text-center">
              <p className="text-sm text-brown-500">
                Sudah memiliki akun?{' '}
                <button
                  onClick={() => onNavigate('login')}
                  className="text-brown-700 font-semibold hover:text-brown-900 underline underline-offset-2 transition-colors"
                >
                  Login di Sini
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
