import { useState, FormEvent } from 'react';
import { Eye, EyeOff, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Page } from '../lib/types';

interface LoginPageProps {
  onNavigate: (page: Page) => void;
  onSuccess: () => void;
}

export function LoginPage({ onNavigate, onSuccess }: LoginPageProps) {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!username || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await signIn(username, password);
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
        {/* Decorative circles */}
        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-brown-600/20 blur-3xl" />

        <div className="relative z-10 text-center max-w-md">
          {/* [EDIT] Replace "PS" initials with your school logo:
              <img src="/images/image.png" alt="Logo" className="w-20 h-20 object-contain" /> */}
          <div className="w-32 h-32 mx-auto mb-8 rounded-3xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-glass-lg">
            <img src="/images/Logo.jpg" alt="Logo" className="w-20 h-20 object-contain" />
          </div>
          {/* [EDIT] Update app name and description */}
          <h1 className="font-display text-4xl font-bold text-cream-100 mb-4">
            Piket Sadaya
          </h1>
          <p className="text-brown-300 text-lg leading-relaxed mb-8">
            Sistem manajemen kebersihan Rorompok yang modern dan efisien.
            Pantau jadwal piket, rekam bukti kebersihan, dan kelola ruangan dengan mudah.
          </p>

          {/* [EDIT] Update feature pills to match your school's actual features */}
          <div className="flex flex-wrap justify-center gap-3">
            {['Video Bukti', 'Jadwal Otomatis', 'Laporan Real-time'].map((f) => (
              <span key={f} className="px-3 py-1.5 rounded-full bg-white/10 text-cream-200 text-xs font-medium border border-white/10">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* [EDIT] Update these room name tags to match your school's actual room names */}
        <div className="absolute bottom-8 left-8 flex flex-col gap-2 opacity-40">
          {['Gamelan', 'Angklung', 'Rampak'].map((r, i) => (
            <div key={r} className="px-3 py-1 rounded-lg bg-white/10 text-cream-300 text-xs border border-white/10"
              style={{ animationDelay: `${i * 0.2}s` }}>
              {r}
            </div>
          ))}
        </div>
      </div>

      {/* Right: Login card */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-6 lg:p-12">
        <div className="w-full">
          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-glass">
              <img src="/images/Logo.jpg" className="w-16 h-16 rounded-full object-contain" />
            </div>
          </div>

          <div className="glass rounded-3xl p-8 shadow-glass-lg">
            <div className="mb-8">
              <h2 className="font-display text-3xl font-bold text-brown-900 mb-1">Selamat Datang</h2>
              <p className="text-brown-500 text-sm">Masuk ke akun Piket Sadaya Anda</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className="label">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="input-field pl-10"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brown-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="input-field pl-10 pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-400 hover:text-brown-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded accent-brown-700 cursor-pointer"
                />
                <label htmlFor="remember" className="text-sm text-brown-600 cursor-pointer">
                  Ingat saya
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Masuk</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-cream-300/60 text-center">
              <p className="text-sm text-brown-500">
                Belum memiliki akun?{' '}
                <button
                  onClick={() => onNavigate('register')}
                  className="text-brown-700 font-semibold hover:text-brown-900 underline underline-offset-2 transition-colors"
                >
                  Buat Akun
                </button>
              </p>
            </div>
          </div>

          <p className="text-center text-brown-400 text-xs mt-6">
            © 2025 - 2026 Piket Sadaya. Sistem Manajemen Piket Rorompok.
          </p>
        </div>
      </div>
    </div>
  );
}
