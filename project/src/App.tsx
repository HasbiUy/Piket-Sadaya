import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { useToast } from './hooks/useToast';
import { ToastContainer } from './components/ui/Toast';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataPiketPage } from './pages/DataPiketPage';
import { RuanganPage } from './pages/RuanganPage';
import { PenggunaPage } from './pages/PenggunaPage';
import { JadwalPage } from './pages/JadwalPage';
import { LaporanPage } from './pages/LaporanPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { CameraPage } from './pages/CameraPage';
import { Page } from './lib/types';

function AppInner() {
  const { user, profile, loading } = useAuth();
  const { toasts, addToast, removeToast } = useToast();
  const [page, setPage] = useState<Page>('login');
  const [cameraRoomId, setCameraRoomId] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (user && profile) {
        setPage('dashboard');
      } else if (!user) {
        setPage('login');
      }
    }
  }, [user, profile, loading]);

  const toast = (msg: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    addToast(msg, type);
  };

  if (loading) return <LoadingScreen />;

  // Auth pages
  if (!user || !profile) {
    if (page === 'register') {
      return (
        <>
          <RegisterPage
            onNavigate={setPage}
            onSuccess={() => {
              setRegistered(true);
              setPage('login');
              toast('Registrasi berhasil. Silakan login.', 'success');
            }}
          />
          <ToastContainer toasts={toasts} remove={removeToast} />
        </>
      );
    }
    return (
      <>
        <LoginPage
          onNavigate={setPage}
          onSuccess={() => setPage('dashboard')}
        />
        <ToastContainer toasts={toasts} remove={removeToast} />
      </>
    );
  }

  // Camera page (full screen, no layout)
  if (page === 'camera' && cameraRoomId) {
    return (
      <DashboardLayout currentPage="camera" onNavigate={setPage}>
        <CameraPage
          roomId={cameraRoomId}
          onBack={() => { setPage('ruangan'); setCameraRoomId(null); }}
          onSuccess={() => { setPage('data-piket'); setCameraRoomId(null); }}
          toast={toast}
        />
        <ToastContainer toasts={toasts} remove={removeToast} />
      </DashboardLayout>
    );
  }

  function startCleaning(roomId: string) {
    setCameraRoomId(roomId);
    setPage('camera');
  }

  function navigate(p: Page) {
    setPage(p);
  }

  const isAdmin = profile.role === 'admin';

  return (
    <>
      <DashboardLayout currentPage={page} onNavigate={navigate}>
        {page === 'dashboard' && (
          <DashboardPage onNavigate={navigate} onStartCleaning={startCleaning} />
        )}
        {page === 'data-piket' && (
          <DataPiketPage onNavigate={navigate} toast={toast} />
        )}
        {page === 'ruangan' && (
          <RuanganPage onNavigate={navigate} onStartCleaning={startCleaning} toast={toast} />
        )}
        {page === 'pengguna' && isAdmin && (
          <PenggunaPage toast={toast} />
        )}
        {page === 'jadwal' && isAdmin && (
          <JadwalPage toast={toast} />
        )}
        {page === 'laporan' && isAdmin && (
          <LaporanPage toast={toast} />
        )}
        {page === 'pengaturan' && isAdmin && (
          <SettingsPage toast={toast} />
        )}
        {page === 'profile' && (
          <ProfilePage toast={toast} />
        )}
        {/* Redirect petugas from admin pages */}
        {!isAdmin && ['pengguna', 'jadwal', 'laporan', 'pengaturan'].includes(page) && (
          <div className="glass-card p-10 text-center">
            <p className="text-brown-500">Anda tidak memiliki akses ke halaman ini.</p>
          </div>
        )}
      </DashboardLayout>
      <ToastContainer toasts={toasts} remove={removeToast} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ThemeProvider>
  );
}
