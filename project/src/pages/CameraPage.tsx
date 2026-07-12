import { useEffect, useRef, useState } from 'react';
import { Video, Square, Upload, ArrowLeft, Check, Camera, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Room, Page } from '../lib/types';
import { todayISO, sendToSpreadsheet } from '../lib/utils';

interface CameraPageProps {
  roomId: string;
  onBack: () => void;
  onSuccess: () => void;
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

// [EDIT] Minimum recording duration in seconds before upload is allowed.
// Default: 60 seconds. Change to any value that fits your school's policy.
const MIN_DURATION = 60;

export function CameraPage({ roomId, onBack, onSuccess, toast }: CameraPageProps) {
  const { user, profile } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const [room, setRoom] = useState<Room | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [startTime, setStartTime] = useState<string | null>(null);
  const [elapsedTimer, setElapsedTimer] = useState<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    supabase.from('rooms').select('*').eq('id', roomId).maybeSingle().then(({ data }) => setRoom(data));
    return () => {
      stopStream();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [roomId]);

  async function requestCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setHasPermission(true);
    } catch {
      setHasPermission(false);
    }
  }

  function stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function startRecording() {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const mr = new MediaRecorder(streamRef.current, { mimeType: 'video/webm;codecs=vp9,opus' });
    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      if (previewRef.current) previewRef.current.src = url;
    };
    mr.start(100);
    mediaRecorderRef.current = mr;
    setRecording(true);
    setElapsed(0);
    const now = new Date();
    setStartTime(now.toTimeString().slice(0, 8));
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    setElapsedTimer(timer);
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    if (elapsedTimer) { clearInterval(elapsedTimer); setElapsedTimer(null); }
  }

  async function handleUpload() {
    if (!recordedBlob || !user || !room) return;
    if (elapsed < MIN_DURATION) {
      toast(`Durasi minimal ${MIN_DURATION} detik. Saat ini: ${elapsed} detik.`, 'error');
      return;
    }

    setUploading(true);
    const filename = `cleanings/${user.id}/${Date.now()}.webm`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('videos')
      .upload(filename, recordedBlob, { contentType: 'video/webm' });

    let videoUrl: string | null = null;
    if (!uploadError && uploadData) {
      const { data: { publicUrl } } = supabase.storage.from('videos').getPublicUrl(filename);
      videoUrl = publicUrl;
    }

    const endTime = new Date().toTimeString().slice(0, 8);
    const { error: dbError } = await supabase.from('cleanings').insert({
      user_id: user.id,
      room_id: roomId,
      video_url: videoUrl,
      date: todayISO(),
      start_time: startTime,
      end_time: endTime,
      duration: elapsed,
      status: 'selesai',
    });

    if (dbError) {
      toast('Gagal menyimpan data piket.', 'error');
      setUploading(false);
      return;
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      user_id: user.id,
      action: `Menyelesaikan piket ruangan ${room.name}`,
      target_type: 'cleaning',
      details: { room: room.name, duration: elapsed },
    });

    // Send to Google Spreadsheet
    const { data: settingsData } = await supabase.from('settings').select('spreadsheet_url').maybeSingle();
    if (settingsData?.spreadsheet_url) {
      await sendToSpreadsheet(settingsData.spreadsheet_url, {
        name: profile?.full_name ?? '',
        room: room.name,
        date: todayISO(),
        time: startTime ?? '',
        status: 'Selesai',
      });
    }

    setUploading(false);
    stopStream();
    toast('Piket berhasil disimpan!', 'success');
    onSuccess();
  }

  function formatElapsed(s: number) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  const canUpload = !recording && recordedBlob && elapsed >= MIN_DURATION;
  const tooShort = !recording && recordedBlob && elapsed < MIN_DURATION;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Back header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="btn-ghost flex items-center gap-2 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>
        <div className="flex-1">
          <h3 className="font-semibold text-brown-800">{room?.name || 'Memuat...'}</h3>
          <p className="text-xs text-brown-400">Rekam video bukti kebersihan (min. 60 detik)</p>
        </div>
      </div>

      {hasPermission === null && (
        <div className="glass-card p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brown-100 flex items-center justify-center">
            <Camera className="w-8 h-8 text-brown-600" />
          </div>
          <div>
            <h3 className="font-semibold text-brown-800 mb-1">Akses Kamera</h3>
            <p className="text-sm text-brown-500 mb-4">Izinkan akses kamera dan mikrofon untuk merekam video piket.</p>
            <button onClick={requestCamera} className="btn-primary">Aktifkan Kamera</button>
          </div>
        </div>
      )}

      {hasPermission === false && (
        <div className="glass-card p-8 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h3 className="font-semibold text-brown-800">Akses Kamera Ditolak</h3>
          <p className="text-sm text-brown-500">Izinkan akses kamera di pengaturan browser Anda, lalu muat ulang halaman.</p>
          <button onClick={requestCamera} className="btn-secondary">Coba Lagi</button>
        </div>
      )}

      {hasPermission === true && (
        <>
          <div className="glass-card overflow-hidden">
            {!recordedBlob ? (
              /* Live preview */
              <div className="relative bg-brown-950 rounded-2xl overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full aspect-video object-cover"
                />
                {recording && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <span className="text-sm font-medium">{formatElapsed(elapsed)}</span>
                  </div>
                )}
                {recording && elapsed < MIN_DURATION && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-brown-900/80 text-cream-200 px-3 py-1.5 rounded-full text-xs">
                    Minimal {MIN_DURATION - elapsed}s lagi...
                  </div>
                )}
              </div>
            ) : (
              /* Recorded preview */
              <div className="relative bg-brown-950 rounded-2xl overflow-hidden">
                <video
                  ref={previewRef}
                  controls
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  {formatElapsed(elapsed)} direkam
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="p-5">
              {tooShort && (
                <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-sm text-amber-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  Video terlalu pendek ({elapsed}s). Diperlukan minimal {MIN_DURATION} detik. Rekam ulang.
                </div>
              )}

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-brown-500 mb-1.5">
                  <span>Durasi: {formatElapsed(elapsed)}</span>
                  <span>Target: {formatElapsed(MIN_DURATION)}</span>
                </div>
                <div className="h-2 bg-cream-300 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brown-600 to-gold-500 rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min(100, (elapsed / MIN_DURATION) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                {!recording && !recordedBlob && (
                  <button onClick={startRecording} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    <Video className="w-4 h-4" />
                    Mulai Rekam
                  </button>
                )}
                {recording && (
                  <button onClick={stopRecording} className="btn-danger flex-1 flex items-center justify-center gap-2">
                    <Square className="w-4 h-4" />
                    Stop Rekam
                  </button>
                )}
                {recordedBlob && (
                  <>
                    <button
                      onClick={() => { setRecordedBlob(null); setPreviewUrl(null); setElapsed(0); }}
                      className="btn-secondary flex-1"
                    >
                      Rekam Ulang
                    </button>
                    <button
                      onClick={handleUpload}
                      disabled={!canUpload || uploading}
                      className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          Upload & Simpan
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Info card */}
          <div className="glass-card p-4 flex items-start gap-3 text-sm">
            <div className="w-8 h-8 rounded-xl bg-brown-100 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-brown-600" />
            </div>
            <div>
              <p className="font-medium text-brown-700">Petunjuk Rekam</p>
              <ul className="text-xs text-brown-400 mt-1 space-y-0.5">
                <li>• Rekam seluruh area ruangan secara menyeluruh</li>
                <li>• Durasi minimal 60 detik diperlukan</li>
                <li>• Video akan disimpan sebagai bukti kebersihan</li>
                <li>• Data akan dikirim ke Google Spreadsheet sekolah</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
