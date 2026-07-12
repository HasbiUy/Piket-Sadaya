import { useEffect, useState } from 'react';
import { Settings, Save, Loader2, Link, Palette } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { AppSettings } from '../lib/types';

interface SettingsPageProps {
  toast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function SettingsPage({ toast }: SettingsPageProps) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  // [EDIT] These are the default values shown before settings load from the database.
  // The actual values are stored in the `settings` table and editable via the UI.
  const [form, setForm] = useState({
    school_name: '',  // [EDIT] Set your school name here as default, e.g. 'SMKN 1 Sadaya'
    app_name: '',     // [EDIT] e.g. 'Piket Sadaya'
    theme_color: '#7B3F00', // [EDIT] Brand color in hex — current: dark brown
    spreadsheet_url: '',    // [EDIT] Paste your Google Apps Script Web App URL here as default
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('settings').select('*').maybeSingle().then(({ data }) => {
      if (data) {
        setSettings(data as AppSettings);
        setForm({
          school_name: data.school_name,
          app_name: data.app_name,
          theme_color: data.theme_color,
          spreadsheet_url: data.spreadsheet_url ?? '',
        });
      }
      setLoading(false);
    });
  }, []);

  async function handleSave() {
    if (!form.school_name || !form.app_name) {
      toast('Nama instansi dan aplikasi wajib diisi.', 'error');
      return;
    }
    setSaving(true);
    let error;
    if (settings) {
      ({ error } = await supabase.from('settings').update(form).eq('id', settings.id));
    } else {
      ({ error } = await supabase.from('settings').insert(form));
    }
    setSaving(false);
    if (error) { toast('Gagal menyimpan pengaturan.', 'error'); }
    else { toast('Pengaturan berhasil disimpan.', 'success'); }
  }

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  if (loading) {
    return <div className="glass-card p-10 animate-pulse" />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* General */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-brown-800 mb-5 flex items-center gap-2">
          <Settings className="w-4 h-4" />
          Pengaturan Umum
        </h3>
        <div className="space-y-4">
          <div>
            <label className="label">Nama Instansi</label>
            <input
              value={form.school_name}
              onChange={(e) => update('school_name', e.target.value)}
              placeholder="e.g. Sekolah Sadaya"
              className="input-field"
            />
          </div>
          <div>
            <label className="label">Nama Aplikasi</label>
            <input
              value={form.app_name}
              onChange={(e) => update('app_name', e.target.value)}
              placeholder="e.g. Piket Sadaya"
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Theme */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-brown-800 mb-5 flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Tampilan
        </h3>
        <div className="space-y-4">
          <div>
            <label className="label">Warna Tema</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={form.theme_color}
                onChange={(e) => update('theme_color', e.target.value)}
                className="w-12 h-10 rounded-xl border border-cream-400 cursor-pointer p-1"
              />
              <input
                value={form.theme_color}
                onChange={(e) => update('theme_color', e.target.value)}
                placeholder="#7B3F00"
                className="input-field flex-1"
              />
            </div>
          </div>
          {/* [EDIT] Quick-pick color swatches — add or remove hex colors to match your school's palette */}
          <div className="flex gap-2 flex-wrap">
            {['#7B3F00', '#1e40af', '#065f46', '#7c3aed', '#9a3412', '#374151'].map((c) => (
              <button
                key={c}
                onClick={() => update('theme_color', c)}
                className="w-8 h-8 rounded-xl border-2 transition-all"
                style={{ backgroundColor: c, borderColor: form.theme_color === c ? '#C9A84C' : 'transparent' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Integration */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-brown-800 mb-2 flex items-center gap-2">
          <Link className="w-4 h-4" />
          Integrasi Google Spreadsheet
        </h3>
        <p className="text-xs text-brown-400 mb-4">
          Data piket akan otomatis dikirim ke Google Spreadsheet melalui Google Apps Script Web App URL.
        </p>
        <div className="space-y-4">
          <div>
            <label className="label">Google Apps Script Web App URL</label>
            <input
              value={form.spreadsheet_url}
              onChange={(e) => update('spreadsheet_url', e.target.value)}
              placeholder="https://script.google.com/macros/s/..."
              className="input-field font-mono text-xs"
            />
          </div>
          <div className="bg-cream-100 rounded-xl p-4 text-xs text-brown-600 space-y-2">
            <p className="font-semibold">Cara Setup:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Buka Google Spreadsheet baru</li>
              <li>Buka menu Extensions → Apps Script</li>
              <li>Paste script berikut di editor</li>
              <li>Deploy sebagai Web App (siapa saja dapat mengakses)</li>
              <li>Salin URL Web App ke field di atas</li>
            </ol>
            <div className="mt-3 bg-brown-50 rounded-lg p-3 font-mono text-[10px] text-brown-700 overflow-x-auto">
              {`function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([data.name, data.room, data.date, data.time, data.status]);
  return ContentService.createTextOutput("OK");
}`}
            </div>
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
      </button>
    </div>
  );
}
