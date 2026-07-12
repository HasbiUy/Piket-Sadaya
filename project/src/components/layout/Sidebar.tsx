import {
  LayoutDashboard, ClipboardList, DoorOpen, Users, Calendar,
  FileText, Settings, User, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Page } from '../../lib/types';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  open: boolean;
  onClose: () => void;
}

const adminItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'data-piket', label: 'Data Piket', icon: ClipboardList },
  { id: 'ruangan', label: 'Ruangan', icon: DoorOpen },
  { id: 'pengguna', label: 'Pengguna', icon: Users },
  { id: 'jadwal', label: 'Jadwal Piket', icon: Calendar },
  { id: 'laporan', label: 'Laporan', icon: FileText },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
] as const;

const petugasItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'data-piket', label: 'Data Piket', icon: ClipboardList },
] as const;

export function Sidebar({ currentPage, onNavigate, open, onClose }: SidebarProps) {
  const { profile, signOut } = useAuth();
  const items = profile?.role === 'admin' ? adminItems : petugasItems;

  const handleNav = (page: Page) => {
    onNavigate(page);
    onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-brown-950/50 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 z-50 flex flex-col
          bg-brown-900 shadow-glass-lg
          transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-brown-700/50">
          <div className="flex items-center gap-3">
            {/* [EDIT] Replace "PS" with your school logo image:
                <img src="/images/image.png" alt="Logo" className="w-10 h-10 rounded-xl object-contain" />
                Or keep the text initials and update "PS" to your school's initials. */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-card">
              <img src="/images/Logo.jpg" className="w-10 h-10 rounded-full object-contain" />
            </div>
            <div>
              {/* [EDIT] Update app name and subtitle below */}
              <h1 className="font-display text-base font-bold text-cream-100 leading-tight">Piket Sadaya</h1>
              <p className="text-xs text-brown-400">Sistem Piket Rorompok</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-brown-400 hover:text-cream-200 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto sidebar-scrollbar px-3 py-4">
          <div className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id as Page)}
                  className={`sidebar-item w-full group ${active ? 'active' : 'text-brown-300'}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {active && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-brown-700/50 space-y-1">
            <p className="px-4 text-[10px] font-semibold text-brown-500 uppercase tracking-widest mb-2">Lainnya</p>
            <button
              onClick={() => handleNav('profile')}
              className={`sidebar-item w-full ${currentPage === 'profile' ? 'active' : 'text-brown-300'}`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">Profile</span>
            </button>
            <button
              onClick={() => signOut()}
              className="sidebar-item w-full text-brown-300 hover:text-red-400 hover:bg-red-900/20"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">Logout</span>
            </button>
          </div>
        </nav>

        {/* User info at bottom */}
        <div className="px-4 py-4 border-t border-brown-700/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shrink-0">
              <span className="text-brown-900 font-bold text-xs">
                {profile?.full_name?.slice(0, 1).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-cream-200 truncate">{profile?.full_name || 'Pengguna'}</p>
              <p className="text-[10px] text-brown-400 capitalize">{profile?.role || '-'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
