import React, { useRef, useEffect } from 'react';
import { InvoiceData } from '@/types/document';
import { DocumentSettings } from '@/components/SettingsPanel';
import { formatCurrency, formatDate } from '@/lib/documentUtils';
import { Plus, Trash2 } from 'lucide-react';

interface EditableInvoicePreviewProps {
  data: InvoiceData;
  settings?: DocumentSettings;
  onChange: (data: InvoiceData) => void;
}

export default function EditableInvoicePreview({ data, settings, onChange }: EditableInvoicePreviewProps) {
  const primaryColor = settings?.colorScheme.primary || '#2563eb';
  const fontFamily = settings?.font.family || 'Arial';
  const fontSize = settings?.font.size || 14;
  const padding = settings?.layout.margin || 20;
  const spacing = settings?.layout.spacing || 16;

  const updateField = (field: keyof InvoiceData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice') {
      const quantity = field === 'quantity' ? value : newItems[index].quantity;
      const unitPrice = field === 'unitPrice' ? value : newItems[index].unitPrice;
      newItems[index].total = quantity * unitPrice;
    }

    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const tax = (subtotal * data.taxPercentage) / 100;
    const total = subtotal + tax;

    onChange({ ...data, items: newItems, subtotal, tax, total });
  };

  const addItem = () => {
    onChange({
      ...data,
      items: [...data.items, { description: 'Item Baru', quantity: 1, unitPrice: 0, total: 0 }],
    });
  };

  const removeItem = (index: number) => {
    const newItems = data.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const tax = (subtotal * data.taxPercentage) / 100;
    const total = subtotal + tax;
    onChange({ ...data, items: newItems, subtotal, tax, total });
  };

  return (
    <div 
      id="invoice-preview" 
      className="bg-white shadow-lg" 
      style={{ 
        minHeight: '297mm',
        fontFamily,
        fontSize: `${fontSize}px`,
        padding: `${padding}px`
      }}
    >
      {/* Logo (jika ada) */}
      {settings?.logoUrl && settings.visibleFields.logo && (
        <div className="flex justify-center mb-6">
          <img 
            src={settings.logoUrl} 
            alt="Company Logo" 
            style={{ maxHeight: '60px', maxWidth: '200px' }}
          />
        </div>
      )}

      {/* Judul INVOICE - Center (di atas) */}
      <div className="text-center mb-6">
        <h1 className="text-5xl font-bold mb-4" style={{ color: primaryColor }}>INVOICE</h1>
      </div>

      {/* Invoice Number dan Date (Left-Right) */}
      <div className="mb-6 pb-4" style={{ borderBottom: `2px solid ${primaryColor}` }}>
        <div className="flex justify-between items-start">
          <div className="flex items-center">
            <span className="font-semibold mr-2">No:</span>
            <input
              type="text"
              value={data.invoiceNumber}
              onChange={(e) => updateField('invoiceNumber', e.target.value)}
              className="text-gray-900 font-medium bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-40"
              placeholder="INV-2025-001"
            />
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end mb-1">
              <span className="font-semibold mr-2">Tanggal:</span>
              <input
                type="date"
                value={data.invoiceDate}
                onChange={(e) => updateField('invoiceDate', e.target.value)}
                className="text-gray-900 font-medium bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none"
              />
            </div>
            {settings?.visibleFields.dueDate && (
              <div className="flex items-center justify-end">
                <span className="font-semibold mr-2">Jatuh Tempo:</span>
                <input
                  type="date"
                  value={data.dueDate}
                  onChange={(e) => updateField('dueDate', e.target.value)}
                  className="text-gray-900 font-medium bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Header DARI dan KEPADA (2 Kolom) */}
      <div className="mb-6">
        <div className="grid grid-cols-2 gap-8">
          {/* Kolom Kiri: DARI */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase">Dari:</h3>
            <input
              type="text"
              value={data.companyName}
              onChange={(e) => updateField('companyName', e.target.value)}
              className="text-base font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-2"
              placeholder="Nama Perusahaan"
            />
            <textarea
              value={data.companyAddress}
              onChange={(e) => updateField('companyAddress', e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full resize-none mb-1"
              placeholder="Alamat Perusahaan"
              rows={2}
            />
            <input
              type="text"
              value={data.companyPhone}
              onChange={(e) => updateField('companyPhone', e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-1"
              placeholder="Telepon"
            />
            <input
              type="email"
              value={data.companyEmail}
              onChange={(e) => updateField('companyEmail', e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-1"
              placeholder="Email"
            />
            {settings?.visibleFields.companyNPWP && (
              <input
                type="text"
                value={data.companyNPWP}
                onChange={(e) => updateField('companyNPWP', e.target.value)}
                className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full"
                placeholder="NPWP"
              />
            )}
          </div>

          {/* Kolom Kanan: KEPADA */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase">Kepada:</h3>
            <input
              type="text"
              value={data.clientName}
              onChange={(e) => updateField('clientName', e.target.value)}
              className="text-base font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-2"
              placeholder="Nama Klien"
            />
            <textarea
              value={data.clientAddress}
              onChange={(e) => updateField('clientAddress', e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full resize-none mb-1"
              placeholder="Alamat Klien"
              rows={2}
            />
            <input
              type="text"
              value={data.clientPhone || ''}
              onChange={(e) => updateField('clientPhone', e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-1"
              placeholder="Telepon"
            />
            <input
              type="email"
              value={data.clientEmail || ''}
              onChange={(e) => updateField('clientEmail', e.target.value)}
              className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-1"
              placeholder="Email"
            />
            {settings?.visibleFields.companyNPWP && (
              <input
                type="text"
                value={data.clientNPWP || ''}
                onChange={(e) => updateField('clientNPWP', e.target.value)}
                className="text-sm text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full"
                placeholder="NPWP"
              />
            )}
          </div>
        </div>
      </div>

      <table className="w-full" style={{ marginBottom: `${spacing * 2}px` }}>
        <thead>
          <tr style={{ backgroundColor: `${primaryColor}15` }}>
            <th className="text-center p-3 border border-gray-300 w-16">No</th>
            <th className="text-left p-3 border border-gray-300">Deskripsi</th>
            <th className="text-center p-3 border border-gray-300 w-24">Qty</th>
            <th className="text-right p-3 border border-gray-300 w-32">Harga Satuan</th>
            <th className="text-right p-3 border border-gray-300 w-32">Total</th>
            <th className="text-center p-3 border border-gray-300 w-16">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index}>
              <td className="p-3 border border-gray-300 text-center font-medium text-gray-700">
                {index + 1}
              </td>
              <td className="p-2 border border-gray-300">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(index, 'description', e.target.value)}
                  className="w-full bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 px-2 py-1 rounded"
                  placeholder="Deskripsi item"
                />
              </td>
              <td className="p-2 border border-gray-300">
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                  className="w-full text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 px-2 py-1 rounded"
                />
              </td>
              <td className="p-2 border border-gray-300">
                <input
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                  className="w-full text-right bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 px-2 py-1 rounded"
                />
              </td>
              <td className="p-3 border border-gray-300 text-right text-gray-600">
                {formatCurrency(item.total)}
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
        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors mb-4"
      >
        <Plus className="h-4 w-4" />
        <span>Tambah Item</span>
      </button>

      <div className="flex justify-end" style={{ marginBottom: `${spacing * 2}px` }}>
        <div className="w-64">
          <div className="flex justify-between py-2 border-b border-gray-300">
            <span className="font-medium">Subtotal:</span>
            <span>{formatCurrency(data.subtotal)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-300">
            <span className="font-medium">Pajak ({data.taxPercentage}%):</span>
            <span>{formatCurrency(data.tax)}</span>
          </div>
          <div className="flex justify-between py-3" style={{ borderBottom: `2px solid ${primaryColor}` }}>
            <span className="font-bold text-lg" style={{ color: primaryColor }}>Total:</span>
            <span className="font-bold text-lg" style={{ color: primaryColor }}>{formatCurrency(data.total)}</span>
          </div>
        </div>
      </div>

      {/* Signature Section dengan ruang lebih besar */}
      <div className="mt-16 mb-8">
        <div className="flex justify-end">
          <div className="w-72 text-center">
            <p className="mb-2 text-gray-700 text-left">Hormat kami,</p>
            {/* Ruang kosong untuk tanda tangan manual */}
            <div style={{ height: '100px' }}></div>
            {/* Nama dan Jabatan di atas garis */}
            <div className="pb-2">
              <input
                type="text"
                value={data.signatureName || ''}
                onChange={(e) => updateField('signatureName', e.target.value)}
                className="text-center font-semibold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full mb-1"
                placeholder="Nama"
              />
              <div className="border-t-2 border-gray-900 pt-1 mb-2"></div>
              <input
                type="text"
                value={data.signatureTitle || ''}
                onChange={(e) => updateField('signatureTitle', e.target.value)}
                className="text-center text-gray-600 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none w-full"
                placeholder="Jabatan"
              />
            </div>
          </div>
        </div>
      </div>

      {settings?.visibleFields.paymentInfo && (
        <div className="mb-6 p-4 bg-gray-50 rounded">
          <h4 className="font-semibold text-gray-900 mb-2">Informasi Pembayaran:</h4>
          <textarea
            value={data.paymentInfo}
            onChange={(e) => updateField('paymentInfo', e.target.value)}
            className="w-full text-gray-700 bg-transparent border border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none resize-none p-2 rounded"
            placeholder="Info pembayaran..."
            rows={2}
          />
        </div>
      )}

      {settings?.visibleFields.notes && (
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-2">Catatan:</h4>
          <textarea
            value={data.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            className="w-full text-gray-700 bg-transparent border border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none resize-none p-2 rounded"
            placeholder="Catatan tambahan..."
            rows={2}
          />
        </div>
      )}
    </div>
  );
}
