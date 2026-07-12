export type UserRole = 'admin' | 'petugas';
export type UserStatus = 'active' | 'inactive';
export type RoomStatus = 'active' | 'inactive';
export type CleaningStatus = 'selesai' | 'belum';

export interface Profile {
  id: string;
  full_name: string;
  username: string;
  role: UserRole;
  photo_url: string | null;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  name: string;
  location: string;
  description: string;
  photo_url: string | null;
  status: RoomStatus;
  created_at: string;
  updated_at: string;
}

export interface Cleaning {
  id: string;
  user_id: string;
  room_id: string;
  video_url: string | null;
  date: string;
  start_time: string | null;
  end_time: string | null;
  duration: number;
  status: CleaningStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  room?: Room;
}

export interface Schedule {
  id: string;
  user_id: string | null;
  room_id: string;
  day_of_week: number;
  time: string;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  room?: Room;
}

export interface AppSettings {
  id: string;
  school_name: string;
  app_name: string;
  logo_url: string | null;
  theme_color: string;
  spreadsheet_url: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
  profile?: Profile;
}

export type Page =
  | 'login'
  | 'register'
  | 'dashboard'
  | 'data-piket'
  | 'ruangan'
  | 'pengguna'
  | 'jadwal'
  | 'laporan'
  | 'pengaturan'
  | 'profile'
  | 'camera';

export const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
