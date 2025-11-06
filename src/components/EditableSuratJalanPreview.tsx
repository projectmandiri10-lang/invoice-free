import React from 'react';
import { SuratJalanData } from '@/types/document';
import { DocumentSettings } from '@/components/SettingsPanel';
import { formatDate } from '@/lib/documentUtils';
import { Plus, Trash2 } from 'lucide-react';

interface EditableSuratJalanPreviewProps {
  data: SuratJalanData;
  settings?: DocumentSettings;
  onChange: (data: SuratJalanData) => void;
}

export default function EditableSuratJalanPreview({ data, settings, onChange }: EditableSuratJalanPreviewProps) {
  const primaryColor = settings?.colorScheme.secondary || '#059669';
  const fontFamily = settings?.font.family || 'Arial';
  const fontSize = settings?.font.size || 14;
  const padding = settings?.layout.margin || 20;
  const spacing = settings?.layout.spacing || 16;

  const updateField = (field: keyof SuratJalanData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange({ ...data, items: newItems });
  };

  const addItem = () => {
    onChange({
      ...data,
      items: [...data.items, { description: 'Barang Baru', quantity: 1, unit: 'pcs', notes: '' }],
    });
  };

  const removeItem = (index: number) => {
    onChange({ ...data, items: data.items.filter((_, i) => i !== index) });
  };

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
          <div className="flex-1">
            <input
              type="text"
              value={data.companyName}
              onChange={(e) => updateField('companyName', e.target.value)}
              className="text-xl font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full mb-1"
              placeholder="Nama Perusahaan"
            />
            <textarea
              value={data.companyAddress}
              onChange={(e) => updateField('companyAddress', e.target.value)}
              className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full resize-none"
              placeholder="Alamat Perusahaan"
              rows={2}
            />
            <input
              type="text"
              value={data.companyPhone}
              onChange={(e) => updateField('companyPhone', e.target.value)}
              className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full"
              placeholder="Telepon"
            />
          </div>
          <div className="text-right ml-4">
            <div className="flex items-center justify-end mb-1">
              <span className="font-semibold mr-2">No. Surat Jalan:</span>
              <input
                type="text"
                value={data.suratJalanNumber}
                onChange={(e) => updateField('suratJalanNumber', e.target.value)}
                className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none text-right w-32"
                placeholder="SJ-001"
              />
            </div>
            <div className="flex items-center justify-end">
              <span className="font-semibold mr-2">Tanggal:</span>
              <input
                type="date"
                value={data.suratJalanDate}
                onChange={(e) => updateField('suratJalanDate', e.target.value)}
                className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none text-right"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6" style={{ marginBottom: `${spacing * 2}px` }}>
        <div className="border border-gray-300 p-4 rounded">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Pengirim:</h3>
          <input
            type="text"
            value={data.senderName}
            onChange={(e) => updateField('senderName', e.target.value)}
            className="text-gray-900 font-medium bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full mb-1"
            placeholder="Nama Pengirim"
          />
          <textarea
            value={data.senderAddress}
            onChange={(e) => updateField('senderAddress', e.target.value)}
            className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full resize-none"
            placeholder="Alamat Pengirim"
            rows={2}
          />
        </div>
        <div className="border border-gray-300 p-4 rounded">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Penerima:</h3>
          <input
            type="text"
            value={data.recipientName}
            onChange={(e) => updateField('recipientName', e.target.value)}
            className="text-gray-900 font-medium bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full mb-1"
            placeholder="Nama Penerima"
          />
          <textarea
            value={data.recipientAddress}
            onChange={(e) => updateField('recipientAddress', e.target.value)}
            className="text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none w-full resize-none"
            placeholder="Alamat Penerima"
            rows={2}
          />
        </div>
      </div>

      <table className="w-full" style={{ marginBottom: `${spacing * 2}px` }}>
        <thead>
          <tr style={{ backgroundColor: `${primaryColor}15` }}>
            <th className="text-left p-3 border border-gray-300 w-12">No</th>
            <th className="text-left p-3 border border-gray-300">Deskripsi Barang</th>
            <th className="text-center p-3 border border-gray-300 w-20">Qty</th>
            <th className="text-center p-3 border border-gray-300 w-24">Satuan</th>
            <th className="text-left p-3 border border-gray-300 w-32">Keterangan</th>
            <th className="text-center p-3 border border-gray-300 w-16">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index}>
              <td className="p-3 border border-gray-300 text-center">{index + 1}</td>
              <td className="p-2 border border-gray-300">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(index, 'description', e.target.value)}
                  className="w-full bg-transparent focus:outline-none focus:ring-1 focus:ring-green-500 px-2 py-1 rounded"
                  placeholder="Deskripsi barang"
                />
              </td>
              <td className="p-2 border border-gray-300">
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                  className="w-full text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-green-500 px-2 py-1 rounded"
                />
              </td>
              <td className="p-2 border border-gray-300">
                <input
                  type="text"
                  value={item.unit}
                  onChange={(e) => updateItem(index, 'unit', e.target.value)}
                  className="w-full text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-green-500 px-2 py-1 rounded"
                  placeholder="pcs"
                />
              </td>
              <td className="p-2 border border-gray-300">
                <input
                  type="text"
                  value={item.notes}
                  onChange={(e) => updateItem(index, 'notes', e.target.value)}
                  className="w-full bg-transparent focus:outline-none focus:ring-1 focus:ring-green-500 px-2 py-1 rounded"
                  placeholder="Keterangan"
                />
              </td>
              <td className="p-2 border border-gray-300 text-center">
                <button
                  onClick={() => removeItem(index)}
                  className="text-red-600 hover:text-red-700 p-1"
                  title="Hapus item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={addItem}
        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors mb-4"
      >
        <Plus className="h-4 w-4" />
        <span>Tambah Barang</span>
      </button>

      <div className="mb-6 p-4 bg-gray-50 rounded">
        <h4 className="font-semibold text-gray-900 mb-2">Informasi Pengiriman:</h4>
        <textarea
          value={data.deliveryInfo}
          onChange={(e) => updateField('deliveryInfo', e.target.value)}
          className="w-full text-gray-700 bg-transparent border border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none resize-none p-2 rounded mb-2"
          placeholder="Info pengiriman..."
          rows={2}
        />
        <input
          type="text"
          value={data.courierName}
          onChange={(e) => updateField('courierName', e.target.value)}
          className="w-full text-gray-700 bg-transparent border border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none p-2 rounded"
          placeholder="Nama Kurir"
        />
      </div>

      {settings?.visibleFields.notes && (
        <div className="mb-8">
          <h4 className="font-semibold text-gray-900 mb-2">Catatan:</h4>
          <textarea
            value={data.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            className="w-full text-gray-700 bg-transparent border border-transparent hover:border-gray-300 focus:border-green-500 focus:outline-none resize-none p-2 rounded"
            placeholder="Catatan tambahan..."
            rows={2}
          />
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
