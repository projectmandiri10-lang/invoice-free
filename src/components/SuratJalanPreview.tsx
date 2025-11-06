import React from 'react';
import { SuratJalanData } from '@/types/document';
import { DocumentSettings } from '@/components/SettingsPanel';
import { formatDate } from '@/lib/documentUtils';

interface SuratJalanPreviewProps {
  data: SuratJalanData;
  settings?: DocumentSettings;
}

export default function SuratJalanPreview({ data, settings }: SuratJalanPreviewProps) {
  const primaryColor = settings?.colorScheme.secondary || '#059669';
  const fontFamily = settings?.font.family || 'Arial';
  const fontSize = settings?.font.size || 14;
  const padding = settings?.layout.margin || 20;
  const spacing = settings?.layout.spacing || 16;

  return (
    <div 
      id="surat-jalan-preview" 
      className="bg-white shadow-lg" 
      style={{ 
        minHeight: '297mm',
        fontFamily,
        fontSize: `${fontSize}px`,
        padding: `${padding}px`
      }}
    >
      <div className="pb-6 mb-6" style={{ borderBottom: `4px solid ${primaryColor}` }}>
        {settings?.logoUrl && settings.visibleFields.logo && (
          <img 
            src={settings.logoUrl} 
            alt="Company Logo" 
            className="mb-4"
            style={{ maxHeight: '60px', maxWidth: '200px' }}
          />
        )}
        <h1 className="text-3xl font-bold text-gray-900 mb-2">SURAT JALAN</h1>
        <div className="flex justify-between" style={{ marginTop: `${spacing}px` }}>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{data.companyName}</h2>
            <p className="text-gray-600">{data.companyAddress}</p>
            <p className="text-gray-600">{data.companyPhone}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">
              <span className="font-semibold">No. Surat Jalan:</span> {data.suratJalanNumber}
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">Tanggal:</span> {formatDate(data.suratJalanDate)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6" style={{ marginBottom: `${spacing * 2}px` }}>
        <div className="border border-gray-300 p-4 rounded">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Pengirim:</h3>
          <p className="text-gray-900 font-medium">{data.senderName}</p>
          <p className="text-gray-600">{data.senderAddress}</p>
        </div>
        <div className="border border-gray-300 p-4 rounded">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Penerima:</h3>
          <p className="text-gray-900 font-medium">{data.recipientName}</p>
          <p className="text-gray-600">{data.recipientAddress}</p>
        </div>
      </div>

      <table className="w-full" style={{ marginBottom: `${spacing * 2}px` }}>
        <thead>
          <tr style={{ backgroundColor: `${primaryColor}15` }}>
            <th className="text-left p-3 border border-gray-300">No</th>
            <th className="text-left p-3 border border-gray-300">Deskripsi Barang</th>
            <th className="text-center p-3 border border-gray-300">Qty</th>
            <th className="text-center p-3 border border-gray-300">Satuan</th>
            <th className="text-left p-3 border border-gray-300">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index}>
              <td className="p-3 border border-gray-300">{index + 1}</td>
              <td className="p-3 border border-gray-300">{item.description}</td>
              <td className="text-center p-3 border border-gray-300">{item.quantity}</td>
              <td className="text-center p-3 border border-gray-300">{item.unit}</td>
              <td className="p-3 border border-gray-300">{item.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.deliveryInfo && (
        <div className="mb-6 p-4 bg-gray-50 rounded">
          <h4 className="font-semibold text-gray-900 mb-2">Informasi Pengiriman:</h4>
          <p className="text-gray-700">{data.deliveryInfo}</p>
          {data.courierName && (
            <p className="text-gray-700 mt-1">
              <span className="font-semibold">Kurir:</span> {data.courierName}
            </p>
          )}
        </div>
      )}

      {data.notes && settings?.visibleFields.notes && (
        <div className="mb-8">
          <h4 className="font-semibold text-gray-900 mb-2">Catatan:</h4>
          <p className="text-gray-700">{data.notes}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-8 mt-12">
        <div className="text-center">
          <p className="mb-16">Pengirim,</p>
          <p className="inline-block px-12 pt-2" style={{ borderTop: `2px solid ${primaryColor}` }}>
            {data.senderName}
          </p>
        </div>
        <div className="text-center">
          <p className="mb-16">Penerima,</p>
          <p className="inline-block px-12 pt-2" style={{ borderTop: `2px solid ${primaryColor}` }}>
            {data.recipientName}
          </p>
        </div>
      </div>
    </div>
  );
}
