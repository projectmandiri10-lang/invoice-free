import React from 'react';
import { KwitansiData } from '@/types/document';
import { DocumentSettings } from '@/components/SettingsPanel';
import { formatCurrency, formatDate, numberToWords } from '@/lib/documentUtils';

interface EditableKwitansiPreviewProps {
  data: KwitansiData;
  settings?: DocumentSettings;
  onChange: (data: KwitansiData) => void;
}

export default function EditableKwitansiPreview({ data, settings, onChange }: EditableKwitansiPreviewProps) {
  const amountWords = data.amount > 0 ? numberToWords(data.amount) + ' rupiah' : '';
  const primaryColor = settings?.colorScheme.accent || '#9333ea';
  const fontFamily = settings?.font.family || 'Arial';
  const fontSize = settings?.font.size || 14;
  const padding = settings?.layout.margin || 20;
  const spacing = settings?.layout.spacing || 16;

  const updateField = (field: keyof KwitansiData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div 
      id="kwitansi-preview" 
      className="bg-white shadow-lg" 
      style={{ 
        minHeight: '297mm',
        fontFamily,
        fontSize: `${fontSize}px`,
        padding: `${padding}px`
      }}
    >
      <div className="p-8" style={{ border: `4px solid ${primaryColor}` }}>
        {settings?.logoUrl && settings.visibleFields.logo && (
          <div className="text-center mb-4">
            <img 
              src={settings.logoUrl} 
              alt="Company Logo" 
              className="mx-auto"
              style={{ maxHeight: '60px', maxWidth: '200px' }}
            />
          </div>
        )}
        <div className="text-center pb-6 mb-6" style={{ borderBottom: `2px solid ${primaryColor}` }}>
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{ color: primaryColor }}>
            KWITANSI
          </h1>
          <div className="flex items-center justify-center">
            <span className="text-lg text-gray-600 mr-2">No.</span>
            <input
              type="text"
              value={data.kwitansiNumber}
              onChange={(e) => updateField('kwitansiNumber', e.target.value)}
              className="text-lg text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none text-center w-32"
              placeholder="KWT-001"
            />
          </div>
        </div>

        <div style={{ marginBottom: `${spacing * 2}px` }}>
          <input
            type="text"
            value={data.companyName}
            onChange={(e) => updateField('companyName', e.target.value)}
            className="text-xl font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none w-full mb-2"
            placeholder="Nama Perusahaan"
          />
          <textarea
            value={data.companyAddress}
            onChange={(e) => updateField('companyAddress', e.target.value)}
            className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none w-full resize-none"
            placeholder="Alamat Perusahaan"
            rows={2}
          />
        </div>

        <div style={{ marginBottom: `${spacing}px` }}>
          <div className="flex items-center mb-1">
            <span className="font-semibold text-gray-900 mr-2">Tanggal:</span>
            <input
              type="date"
              value={data.kwitansiDate}
              onChange={(e) => updateField('kwitansiDate', e.target.value)}
              className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4" style={{ marginBottom: `${spacing * 2}px` }}>
          <div className="flex items-center">
            <span className="w-48 font-semibold text-gray-900 flex-shrink-0">Sudah terima dari:</span>
            <input
              type="text"
              value={data.receivedFrom}
              onChange={(e) => updateField('receivedFrom', e.target.value)}
              className="flex-1 border-b border-gray-400 bg-transparent focus:outline-none focus:border-purple-500 px-2"
              placeholder="Nama Pembayar"
            />
          </div>

          <div className="flex items-center">
            <span className="w-48 font-semibold text-gray-900 flex-shrink-0">Uang sejumlah:</span>
            <input
              type="number"
              value={data.amount}
              onChange={(e) => updateField('amount', parseFloat(e.target.value) || 0)}
              className="flex-1 border-b border-gray-400 bg-transparent focus:outline-none focus:border-purple-500 px-2"
              placeholder="0"
            />
          </div>

          <div className="flex items-center">
            <span className="w-48 font-semibold text-gray-900 flex-shrink-0">Terbilang:</span>
            <input
              type="text"
              value={data.amountInWords || amountWords}
              onChange={(e) => updateField('amountInWords', e.target.value)}
              className="flex-1 border-b border-gray-400 bg-transparent focus:outline-none focus:border-purple-500 px-2 italic capitalize"
              placeholder="terbilang (auto-generate dari jumlah)"
            />
          </div>

          <div className="flex items-center">
            <span className="w-48 font-semibold text-gray-900 flex-shrink-0">Untuk pembayaran:</span>
            <input
              type="text"
              value={data.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="flex-1 border-b border-gray-400 bg-transparent focus:outline-none focus:border-purple-500 px-2"
              placeholder="Deskripsi pembayaran"
            />
          </div>

          <div className="flex items-center">
            <span className="w-48 font-semibold text-gray-900 flex-shrink-0">Metode Pembayaran:</span>
            <input
              type="text"
              value={data.paymentMethod}
              onChange={(e) => updateField('paymentMethod', e.target.value)}
              className="flex-1 border-b border-gray-400 bg-transparent focus:outline-none focus:border-purple-500 px-2"
              placeholder="Tunai/Transfer"
            />
          </div>
        </div>

        {settings?.visibleFields.notes && (
          <div className="mb-8 p-4 bg-gray-50 rounded">
            <h4 className="font-semibold text-gray-900 mb-2">Catatan:</h4>
            <textarea
              value={data.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              className="w-full text-gray-700 bg-transparent border border-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none resize-none p-2 rounded"
              placeholder="Catatan tambahan..."
              rows={2}
            />
          </div>
        )}

        <div className="flex justify-end mt-12">
          <div className="text-center w-64">
            <p className="mb-16">Penerima,</p>
            <div>
              <input
                type="text"
                value={data.receiverName}
                onChange={(e) => updateField('receiverName', e.target.value)}
                className="font-semibold text-gray-900 inline-block px-8 pt-2 bg-transparent border-b-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none text-center"
                style={{ borderTop: `2px solid ${primaryColor}` }}
                placeholder="Nama Penerima"
              />
              <input
                type="text"
                value={data.receiverPosition}
                onChange={(e) => updateField('receiverPosition', e.target.value)}
                className="block w-full text-center text-gray-600 text-sm mt-1 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 focus:outline-none"
                placeholder="Jabatan"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
