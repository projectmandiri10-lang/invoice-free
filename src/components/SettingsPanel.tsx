import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Settings, Upload, Palette, Type, Layout, Eye, EyeOff } from 'lucide-react';

interface DocumentSettings {
  logoUrl?: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
  };
  font: {
    family: string;
    size: number;
  };
  layout: {
    margin: number;
    spacing: number;
    alignment: 'left' | 'center' | 'right';
  };
  visibleFields: {
    logo: boolean;
    companyNPWP: boolean;
    dueDate: boolean;
    notes: boolean;
    paymentInfo: boolean;
  };
}

interface SettingsPanelProps {
  documentType: 'invoice' | 'surat_jalan' | 'kwitansi';
  settings: DocumentSettings;
  onChange: (settings: DocumentSettings) => void;
}

const defaultSettings: DocumentSettings = {
  colorScheme: {
    primary: '#2563eb',
    secondary: '#059669',
    accent: '#9333ea',
  },
  font: {
    family: 'Arial',
    size: 14,
  },
  layout: {
    margin: 20,
    spacing: 16,
    alignment: 'left',
  },
  visibleFields: {
    logo: true,
    companyNPWP: true,
    dueDate: true,
    notes: true,
    paymentInfo: true,
  },
};

export default function SettingsPanel({ documentType, settings, onChange }: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<'appearance' | 'layout' | 'fields'>('appearance');
  const [uploading, setUploading] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran file maksimal 2MB');
      return;
    }

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('logos').getPublicUrl(fileName);

      onChange({
        ...settings,
        logoUrl: data.publicUrl,
      });

      alert('Logo berhasil diupload');
    } catch (error) {
      console.error('Error uploading logo:', error);
      alert('Gagal upload logo');
    } finally {
      setUploading(false);
    }
  };

  const updateColorScheme = (key: keyof DocumentSettings['colorScheme'], value: string) => {
    onChange({
      ...settings,
      colorScheme: {
        ...settings.colorScheme,
        [key]: value,
      },
    });
  };

  const updateFont = (key: keyof DocumentSettings['font'], value: any) => {
    onChange({
      ...settings,
      font: {
        ...settings.font,
        [key]: value,
      },
    });
  };

  const updateLayout = (key: keyof DocumentSettings['layout'], value: any) => {
    onChange({
      ...settings,
      layout: {
        ...settings.layout,
        [key]: value,
      },
    });
  };

  const toggleField = (field: keyof DocumentSettings['visibleFields']) => {
    onChange({
      ...settings,
      visibleFields: {
        ...settings.visibleFields,
        [field]: !settings.visibleFields[field],
      },
    });
  };

  const resetSettings = () => {
    onChange(defaultSettings);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900 flex items-center">
          <Settings className="h-5 w-5 mr-2" />
          Pengaturan
        </h3>
        <button
          onClick={resetSettings}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          Reset
        </button>
      </div>

      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('appearance')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'appearance'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-blue-600'
          }`}
        >
          Tampilan
        </button>
        <button
          onClick={() => setActiveTab('layout')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'layout'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-blue-600'
          }`}
        >
          Layout
        </button>
        <button
          onClick={() => setActiveTab('fields')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'fields'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-blue-600'
          }`}
        >
          Field
        </button>
      </div>

      {activeTab === 'appearance' && (
        <div className="space-y-6">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Upload className="h-4 w-4 mr-2" />
              Logo Perusahaan
            </label>
            {settings.logoUrl && (
              <div className="mb-2">
                <img
                  src={settings.logoUrl}
                  alt="Company Logo"
                  className="h-16 w-auto border border-gray-300 rounded"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              disabled={uploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="text-xs text-gray-500 mt-1">PNG, JPG, SVG (max 2MB)</p>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Palette className="h-4 w-4 mr-2" />
              Skema Warna
            </label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-600">Warna Utama</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={settings.colorScheme.primary}
                    onChange={(e) => updateColorScheme('primary', e.target.value)}
                    className="h-10 w-20 rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={settings.colorScheme.primary}
                    onChange={(e) => updateColorScheme('primary', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600">Warna Sekunder</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={settings.colorScheme.secondary}
                    onChange={(e) => updateColorScheme('secondary', e.target.value)}
                    className="h-10 w-20 rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={settings.colorScheme.secondary}
                    onChange={(e) => updateColorScheme('secondary', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600">Warna Aksen</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={settings.colorScheme.accent}
                    onChange={(e) => updateColorScheme('accent', e.target.value)}
                    className="h-10 w-20 rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={settings.colorScheme.accent}
                    onChange={(e) => updateColorScheme('accent', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Type className="h-4 w-4 mr-2" />
              Font
            </label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-600">Font Family</label>
                <select
                  value={settings.font.family}
                  onChange={(e) => updateFont('family', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Courier New">Courier New</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600">Ukuran Font: {settings.font.size}px</label>
                <input
                  type="range"
                  min="10"
                  max="20"
                  value={settings.font.size}
                  onChange={(e) => updateFont('size', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'layout' && (
        <div className="space-y-6">
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Layout className="h-4 w-4 mr-2" />
              Margin: {settings.layout.margin}mm
            </label>
            <input
              type="range"
              min="10"
              max="40"
              value={settings.layout.margin}
              onChange={(e) => updateLayout('margin', parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Spacing: {settings.layout.spacing}px
            </label>
            <input
              type="range"
              min="8"
              max="32"
              value={settings.layout.spacing}
              onChange={(e) => updateLayout('spacing', parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              Alignment
            </label>
            <div className="flex space-x-2">
              {['left', 'center', 'right'].map((align) => (
                <button
                  key={align}
                  onClick={() => updateLayout('alignment', align)}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium transition-colors ${
                    settings.layout.alignment === align
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {align === 'left' ? 'Kiri' : align === 'center' ? 'Tengah' : 'Kanan'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'fields' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 mb-4">
            Pilih field yang ingin ditampilkan dalam dokumen
          </p>
          {Object.entries(settings.visibleFields).map(([field, visible]) => (
            <div key={field} className="flex items-center justify-between">
              <span className="text-sm text-gray-700 capitalize">
                {field === 'logo' ? 'Logo' :
                 field === 'companyNPWP' ? 'NPWP Perusahaan' :
                 field === 'dueDate' ? 'Tanggal Jatuh Tempo' :
                 field === 'notes' ? 'Catatan' :
                 field === 'paymentInfo' ? 'Info Pembayaran' : field}
              </span>
              <button
                onClick={() => toggleField(field as keyof DocumentSettings['visibleFields'])}
                className={`flex items-center space-x-2 px-3 py-1 rounded transition-colors ${
                  visible
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {visible ? (
                  <>
                    <Eye className="h-4 w-4" />
                    <span className="text-xs">Tampil</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span className="text-xs">Sembunyikan</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export { defaultSettings };
export type { DocumentSettings };
