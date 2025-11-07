import React, { useState, useEffect, useCallback, useRef, Suspense, lazy } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import SettingsPanel, { defaultSettings, DocumentSettings } from '@/components/SettingsPanel';
import { InvoiceData, SuratJalanData, KwitansiData, DocumentType } from '@/types/document';
import { exportToPDF, printDocument } from '@/lib/documentUtils';
import { FileDown, Printer, Save, FileText, Truck, Receipt, Check, AlertCircle, WifiOff } from 'lucide-react';
import { toast, Toaster } from 'sonner';

// Lazy load editable preview components for better performance
const EditableInvoicePreview = lazy(() => import('@/components/EditableInvoicePreview'));
const EditableSuratJalanPreview = lazy(() => import('@/components/EditableSuratJalanPreview'));
const EditableKwitansiPreview = lazy(() => import('@/components/EditableKwitansiPreview'));

export default function HomePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<DocumentType>('invoice');
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [suratJalanData, setSuratJalanData] = useState<SuratJalanData | null>(null);
  const [kwitansiData, setKwitansiData] = useState<KwitansiData | null>(null);
  const [settings, setSettings] = useState<DocumentSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [autoSaving, setAutoSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    loadTemplates();
  }, []);

  // Auto-save functionality with debounce and error handling
  const autoSave = useCallback(async () => {
    if (!user) return;

    setAutoSaving(true);
    setSaveError(false);

    try {
      let content;
      let title;

      if (activeTab === 'invoice' && invoiceData) {
        content = invoiceData;
        title = `Invoice ${invoiceData.invoiceNumber}`;
      } else if (activeTab === 'surat_jalan' && suratJalanData) {
        content = suratJalanData;
        title = `Surat Jalan ${suratJalanData.suratJalanNumber}`;
      } else if (activeTab === 'kwitansi' && kwitansiData) {
        content = kwitansiData;
        title = `Kwitansi ${kwitansiData.kwitansiNumber}`;
      } else {
        return;
      }

      // Check if document with this title exists
      const { data: existing, error: fetchError } = await supabase
        .from('documents')
        .select('id')
        .eq('user_id', user.id)
        .eq('title', title)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        // Update existing
        const { error: updateError } = await supabase
          .from('documents')
          .update({
            content,
            settings,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (updateError) throw updateError;
      } else {
        // Insert new
        const { error: insertError } = await supabase
          .from('documents')
          .insert({
            user_id: user.id,
            title,
            document_type: activeTab,
            content,
            settings,
          });

        if (insertError) throw insertError;
      }

      // Success
      setLastSaveTime(new Date());
      setSaveError(false);
    } catch (error: any) {
      console.error('Auto-save error:', error);
      setSaveError(true);
      
      // Check if user is offline
      if (!navigator.onLine) {
        toast.error('Tidak dapat menyimpan - Anda sedang offline', {
          description: 'Perubahan akan disimpan otomatis setelah koneksi kembali',
          icon: <WifiOff className="h-4 w-4" />,
          duration: 5000,
        });
      } else {
        // Other errors
        toast.error('Gagal menyimpan otomatis', {
          description: error.message || 'Terjadi kesalahan saat menyimpan. Silakan coba simpan manual.',
          icon: <AlertCircle className="h-4 w-4" />,
          duration: 5000,
        });
      }
    } finally {
      setAutoSaving(false);
    }
  }, [user, activeTab, invoiceData, suratJalanData, kwitansiData, settings]);

  // Trigger auto-save on data change
  useEffect(() => {
    if (!user) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      autoSave();
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [invoiceData, suratJalanData, kwitansiData, settings, user, autoSave]);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .eq('is_default', true);

      if (error) throw error;

      data?.forEach((template) => {
        if (template.document_type === 'invoice') {
          setInvoiceData(template.template_data as InvoiceData);
        } else if (template.document_type === 'surat_jalan') {
          setSuratJalanData(template.template_data as SuratJalanData);
        } else if (template.document_type === 'kwitansi') {
          setKwitansiData(template.template_data as KwitansiData);
        }
      });
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      toast.error('Login diperlukan', {
        description: 'Anda harus login untuk menyimpan dokumen',
      });
      return;
    }

    setSaving(true);
    setSaveMessage('');

    try {
      let content;
      let title;

      if (activeTab === 'invoice' && invoiceData) {
        content = invoiceData;
        title = `Invoice ${invoiceData.invoiceNumber}`;
      } else if (activeTab === 'surat_jalan' && suratJalanData) {
        content = suratJalanData;
        title = `Surat Jalan ${suratJalanData.suratJalanNumber}`;
      } else if (activeTab === 'kwitansi' && kwitansiData) {
        content = kwitansiData;
        title = `Kwitansi ${kwitansiData.kwitansiNumber}`;
      } else {
        throw new Error('No data to save');
      }

      // Check if user is offline before attempting save
      if (!navigator.onLine) {
        throw new Error('OFFLINE');
      }

      // Check if document with this title exists (same logic as autoSave)
      const { data: existing, error: fetchError } = await supabase
        .from('documents')
        .select('id')
        .eq('user_id', user.id)
        .eq('title', title)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        // Update existing document
        const { error } = await supabase
          .from('documents')
          .update({
            content,
            settings,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (error) throw error;
        
        toast.success('Dokumen berhasil diperbarui!', {
          description: `${title} telah diperbarui`,
        });
        setSaveMessage('Dokumen berhasil diperbarui!');
      } else {
        // Insert new document
        const { error } = await supabase
          .from('documents')
          .insert({
            user_id: user.id,
            title,
            document_type: activeTab,
            content,
            settings,
          });

        if (error) throw error;
        
        toast.success('Dokumen berhasil disimpan!', {
          description: `${title} telah disimpan`,
        });
        setSaveMessage('Dokumen berhasil disimpan!');
      }

      setLastSaveTime(new Date());
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error: any) {
      console.error('Error saving document:', error);
      
      if (error.message === 'OFFLINE') {
        toast.error('Tidak dapat menyimpan - Anda sedang offline', {
          description: 'Periksa koneksi internet Anda dan coba lagi',
          icon: <WifiOff className="h-4 w-4" />,
        });
      } else {
        toast.error('Gagal menyimpan dokumen', {
          description: error.message || 'Terjadi kesalahan. Silakan coba lagi.',
          icon: <AlertCircle className="h-4 w-4" />,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    const elementId = `${activeTab}-preview`;
    const filename = `${activeTab}-${Date.now()}.pdf`;

    try {
      await exportToPDF(elementId, filename);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Gagal export PDF');
    }
  };

  const handlePrint = () => {
    const elementId = `${activeTab}-preview`;

    try {
      printDocument(elementId);
    } catch (error) {
      console.error('Error printing:', error);
      alert('Gagal print dokumen');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-xl text-gray-600">Memuat...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">MJW INVOICE GENERATOR</h1>
          <p className="text-gray-600">Buat dan kelola dokumen bisnis Anda dengan mudah</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('invoice')}
              className={`flex items-center space-x-2 px-6 py-3 font-medium transition-colors ${
                activeTab === 'invoice'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>Invoice</span>
            </button>
            <button
              onClick={() => setActiveTab('surat_jalan')}
              className={`flex items-center space-x-2 px-6 py-3 font-medium transition-colors ${
                activeTab === 'surat_jalan'
                  ? 'border-b-2 border-green-600 text-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Truck className="h-5 w-5" />
              <span>Surat Jalan</span>
            </button>
            <button
              onClick={() => setActiveTab('kwitansi')}
              className={`flex items-center space-x-2 px-6 py-3 font-medium transition-colors ${
                activeTab === 'kwitansi'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              <Receipt className="h-5 w-5" />
              <span>Kwitansi</span>
            </button>
          </div>

          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-2">
              {user && autoSaving && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                  <span className="text-sm">Menyimpan otomatis...</span>
                </div>
              )}
              {user && !autoSaving && !saveError && (
                <div className="flex items-center space-x-2 text-green-600">
                  <Check className="h-4 w-4" />
                  <span className="text-sm">
                    Tersimpan
                    {lastSaveTime && (
                      <span className="text-gray-500 ml-1">
                        • {new Date(lastSaveTime).toLocaleTimeString('id-ID', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    )}
                  </span>
                </div>
              )}
              {user && !autoSaving && saveError && (
                <div className="flex items-center space-x-2 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">Gagal menyimpan - klik tombol Simpan untuk coba lagi</span>
                </div>
              )}
            </div>
            <div className="flex space-x-4">
            {user && (
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <Save className="h-5 w-5" />
                <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
              </button>
            )}
            <button
              onClick={handleExport}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FileDown className="h-5 w-5" />
              <span>Export PDF</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Printer className="h-5 w-5" />
              <span>Print</span>
            </button>
            </div>
          </div>

          {saveMessage && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
              {saveMessage}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 overflow-y-auto max-h-[800px] bg-gray-100 p-4 rounded">
              <Suspense fallback={
                <div className="flex items-center justify-center h-full min-h-[400px]">
                  <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-gray-600">Memuat preview...</p>
                  </div>
                </div>
              }>
                {activeTab === 'invoice' && invoiceData && (
                  <EditableInvoicePreview 
                    data={invoiceData} 
                    onChange={setInvoiceData} 
                    settings={settings} 
                  />
                )}
                {activeTab === 'surat_jalan' && suratJalanData && (
                  <EditableSuratJalanPreview 
                    data={suratJalanData} 
                    onChange={setSuratJalanData} 
                    settings={settings} 
                  />
                )}
                {activeTab === 'kwitansi' && kwitansiData && (
                  <EditableKwitansiPreview 
                    data={kwitansiData} 
                    onChange={setKwitansiData} 
                    settings={settings} 
                  />
                )}
              </Suspense>
            </div>

            <div className="lg:col-span-1 overflow-y-auto max-h-[800px]">
              <SettingsPanel
                documentType={activeTab}
                settings={settings}
                onChange={setSettings}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Toast notifications */}
      <Toaster 
        position="bottom-right" 
        richColors 
        closeButton
        toastOptions={{
          duration: 4000,
        }}
      />
    </div>
  );
}
