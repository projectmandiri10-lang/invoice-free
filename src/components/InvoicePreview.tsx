import React from 'react';
import { InvoiceData } from '@/types/document';
import { DocumentSettings } from '@/components/SettingsPanel';
import { formatCurrency, formatDate } from '@/lib/documentUtils';

interface InvoicePreviewProps {
  data: InvoiceData;
  settings?: DocumentSettings;
}

export default function InvoicePreview({ data, settings }: InvoicePreviewProps) {
  const primaryColor = settings?.colorScheme.primary || '#2563eb';
  const fontFamily = settings?.font.family || 'Arial';
  const fontSize = settings?.font.size || 14;
  const padding = settings?.layout.margin || 20;
  const spacing = settings?.layout.spacing || 16;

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
      <div className="pb-6 mb-6" style={{ borderBottom: `4px solid ${primaryColor}` }}>
        <div className="flex justify-between items-start">
          <div>
            {settings?.logoUrl && settings.visibleFields.logo && (
              <img 
                src={settings.logoUrl} 
                alt="Company Logo" 
                className="mb-4"
                style={{ maxHeight: '60px', maxWidth: '200px' }}
              />
            )}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">INVOICE</h1>
          </div>
        </div>
        <div className="flex justify-between" style={{ marginTop: `${spacing}px` }}>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{data.companyName}</h2>
            <p className="text-gray-600">{data.companyAddress}</p>
            <p className="text-gray-600">{data.companyPhone}</p>
            <p className="text-gray-600">{data.companyEmail}</p>
            {data.companyNPWP && settings?.visibleFields.companyNPWP && (
              <p className="text-gray-600">{data.companyNPWP}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-gray-600">
              <span className="font-semibold">No. Invoice:</span> {data.invoiceNumber}
            </p>
            <p className="text-gray-600">
              <span className="font-semibold">Tanggal:</span> {formatDate(data.invoiceDate)}
            </p>
            {data.dueDate && settings?.visibleFields.dueDate && (
              <p className="text-gray-600">
                <span className="font-semibold">Jatuh Tempo:</span> {formatDate(data.dueDate)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: `${spacing * 2}px` }}>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Kepada:</h3>
        <p className="text-gray-900 font-medium">{data.clientName}</p>
        <p className="text-gray-600">{data.clientAddress}</p>
      </div>

      <table className="w-full" style={{ marginBottom: `${spacing * 2}px` }}>
        <thead>
          <tr style={{ backgroundColor: `${primaryColor}15` }}>
            <th className="text-left p-3 border border-gray-300">Deskripsi</th>
            <th className="text-center p-3 border border-gray-300">Qty</th>
            <th className="text-right p-3 border border-gray-300">Harga Satuan</th>
            <th className="text-right p-3 border border-gray-300">Total</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index}>
              <td className="p-3 border border-gray-300">{item.description}</td>
              <td className="text-center p-3 border border-gray-300">{item.quantity}</td>
              <td className="text-right p-3 border border-gray-300">{formatCurrency(item.unitPrice)}</td>
              <td className="text-right p-3 border border-gray-300">{formatCurrency(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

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

      {data.paymentInfo && settings?.visibleFields.paymentInfo && (
        <div className="mb-6 p-4 bg-gray-50 rounded">
          <h4 className="font-semibold text-gray-900 mb-2">Informasi Pembayaran:</h4>
          <p className="text-gray-700">{data.paymentInfo}</p>
        </div>
      )}

      {data.notes && settings?.visibleFields.notes && (
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-2">Catatan:</h4>
          <p className="text-gray-700">{data.notes}</p>
        </div>
      )}
    </div>
  );
}
