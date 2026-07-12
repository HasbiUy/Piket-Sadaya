import { Menu, Bell, Sun, Moon, Search, ChevronDown } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../ui/Avatar';
import { Page } from '../../lib/types';
import { useState } from 'react';

const pageTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  'data-piket': 'Data Piket',
  ruangan: 'Manajemen Ruangan',
  pengguna: 'Manajemen Pengguna',
  jadwal: 'Jadwal Piket',
  laporan: 'Laporan',
  pengaturan: 'Pengaturan',
  profile: 'Profile Saya',
  camera: 'Mulai Piket',
};

interface HeaderProps {
  currentPage: Page;
  onMenuToggle: () => void;
  onNavigate: (page: Page) => void;
}

export function Header({ currentPage, onMenuToggle, onNavigate }: HeaderProps) {
  const { darkMode, toggleDarkMode } = useTheme();
  const { profile, signOut } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-cream-300/60 px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden btn-ghost p-2"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-display font-semibold text-brown-800 text-base">
            {pageTitles[currentPage] || 'Dashboard'}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleDarkMode}
          className="btn-ghost p-2 rounded-xl"
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button className="btn-ghost p-2 rounded-xl relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gold-500 rounded-full" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-cream-200 transition-colors"
          >
            <Avatar name={profile?.full_name || 'U'} photo={profile?.photo_url} size="sm" />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-brown-800 leading-none">{profile?.full_name || 'Pengguna'}</p>
              <p className="text-[10px] text-brown-400 capitalize leading-none mt-0.5">{profile?.role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-brown-400" />
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-48 glass-card rounded-xl overflow-hidden z-20 animate-slide-up shadow-glass">
                <button
                  onClick={() => { onNavigate('profile'); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-3 text-sm text-brown-700 hover:bg-cream-200 transition-colors"
                >
                  Profile Saya
                </button>
                <button
                  onClick={() => { signOut(); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
