import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportToPDF(elementId: string, filename: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Element not found');
  }

  // Try direct PDF generation first (better quality)
  try {
    await exportToPDFDirect(element, filename);
  } catch (error) {
    console.warn('Direct PDF generation failed, falling back to canvas method:', error);
    await exportToPDFCanvas(element, filename);
  }
}

async function exportToPDFDirect(element: HTMLElement, filename: string) {
  // Extract document data for professional PDF generation
  const documentData = extractDocumentData(element);
  
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (2 * margin);
  let currentY = margin;

  // Set font untuk dokumen professional
  pdf.setFont('helvetica', 'normal');
  
  // Logo (jika ada)
  if (documentData.logoUrl) {
    try {
      // Add logo image if available
      const logoImg = await loadImage(documentData.logoUrl);
      if (logoImg) {
        pdf.addImage(logoImg, 'PNG', margin, currentY, 40, 20);
        currentY += 25;
      }
    } catch (error) {
      console.warn('Could not load logo:', error);
    }
  }

  // Judul dokumen (center, bold, large)
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  const title = documentData.title.toUpperCase();
  const titleWidth = pdf.getTextWidth(title);
  const titleX = (pageWidth - titleWidth) / 2;
  pdf.text(title, titleX, currentY);
  currentY += 20;

  // Header informasi (No. dan Tanggal)
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  // Nomor dokumen (kiri)
  pdf.text(`No: ${documentData.invoiceNumber || '________________'}`, margin, currentY);
  
  // Tanggal (kanan)
  const dateText = documentData.invoiceDate ? formatDate(documentData.invoiceDate) : '________________';
  const dateTextWidth = pdf.getTextWidth(`Tanggal: ${dateText}`);
  pdf.text(`Tanggal: ${dateText}`, pageWidth - margin - dateTextWidth, currentY);
  
  currentY += 10;

  // Jatuh tempo (jika ada)
  if (documentData.dueDate) {
    const dueText = formatDate(documentData.dueDate);
    const dueTextWidth = pdf.getTextWidth(`Jatuh Tempo: ${dueText}`);
    pdf.text(`Jatuh Tempo: ${dueText}`, pageWidth - margin - dueTextWidth, currentY);
    currentY += 10;
  }

  // Kolom DARI dan KEPADA
  pdf.setFontSize(10);
  currentY += 5; // Add space before addresses
  
  // Kolom kiri: DARI
  const leftColumnX = margin;
  const rightColumnX = pageWidth / 2 + 10;
  const columnWidth = (contentWidth / 2) - 10;

  // Header "Dari"
  pdf.setFont('helvetica', 'bold');
  pdf.text('DARI:', leftColumnX, currentY);
  currentY += 6;

  pdf.setFont('helvetica', 'normal');
  pdf.text(documentData.companyName || '________________', leftColumnX, currentY);
  currentY += 5;
  
  // Multi-line address
  const companyAddress = documentData.companyAddress || '';
  if (companyAddress) {
    const addressLines = pdf.splitTextToSize(companyAddress, columnWidth);
    addressLines.forEach((line: string) => {
      pdf.text(line, leftColumnX, currentY);
      currentY += 4;
    });
  } else {
    currentY += 8;
  }

  if (documentData.companyPhone) {
    pdf.text(documentData.companyPhone, leftColumnX, currentY);
    currentY += 4;
  }
  if (documentData.companyEmail) {
    pdf.text(documentData.companyEmail, leftColumnX, currentY);
    currentY += 4;
  }
  if (documentData.companyNPWP) {
    pdf.text(`NPWP: ${documentData.companyNPWP}`, leftColumnX, currentY);
    currentY += 4;
  }

  // Kolom kanan: KEPADA
  let rightY = currentY - (columnWidth ? currentY - (currentY - 10) : 0); // Reset to header level
  pdf.setFont('helvetica', 'bold');
  pdf.text('KEPADA:', rightColumnX, rightY);
  rightY += 6;

  pdf.setFont('helvetica', 'normal');
  pdf.text(documentData.clientName || '________________', rightColumnX, rightY);
  rightY += 5;

  const clientAddress = documentData.clientAddress || '';
  if (clientAddress) {
    const addressLines = pdf.splitTextToSize(clientAddress, columnWidth);
    addressLines.forEach((line: string) => {
      pdf.text(line, rightColumnX, rightY);
      rightY += 4;
    });
  } else {
    rightY += 8;
  }

  if (documentData.clientPhone) {
    pdf.text(documentData.clientPhone, rightColumnX, rightY);
    rightY += 4;
  }
  if (documentData.clientEmail) {
    pdf.text(documentData.clientEmail, rightColumnX, rightY);
    rightY += 4;
  }
  if (documentData.clientNPWP) {
    pdf.text(`NPWP: ${documentData.clientNPWP}`, rightColumnX, rightY);
    rightY += 4;
  }

  currentY = Math.max(currentY, rightY) + 15;

  // Tabel items (jika ada)
  if (documentData.items && documentData.items.length > 0) {
    currentY = addItemsTable(pdf, documentData.items, margin, currentY, contentWidth);
  }

  // Total section
  if (documentData.subtotal !== undefined) {
    currentY += 10;
    const totalsX = pageWidth - margin - 60;
    
    pdf.setFontSize(10);
    pdf.text(`Subtotal:`, totalsX - 30, currentY);
    pdf.text(formatCurrency(documentData.subtotal), totalsX, currentY);
    
    currentY += 6;
    pdf.text(`Pajak (${documentData.taxPercentage || 0}%):`, totalsX - 30, currentY);
    pdf.text(formatCurrency(documentData.tax || 0), totalsX, currentY);
    
    currentY += 8;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(`Total:`, totalsX - 30, currentY);
    pdf.text(formatCurrency(documentData.total || 0), totalsX, currentY);
  }

  // Informasi pembayaran (jika ada)
  if (documentData.paymentInfo) {
    currentY += 20;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('Informasi Pembayaran:', margin, currentY);
    currentY += 6;
    
    pdf.setFont('helvetica', 'normal');
    const paymentLines = pdf.splitTextToSize(documentData.paymentInfo, contentWidth);
    paymentLines.forEach((line: string) => {
      pdf.text(line, margin, currentY);
      currentY += 4;
    });
  }

  // Tanda tangan section
  currentY = Math.min(currentY + 30, pageHeight - 40);
  
  // "Hormat kami" text
  const signatureX = pageWidth - margin - 80;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text('Hormat kami,', signatureX, currentY);
  
  // Tanda tangan space (diukur 100px dari edit mode)
  currentY += 25; // Approximate 100px conversion
  
  // Nama dan jabatan
  if (documentData.signatureName) {
    const nameWidth = pdf.getTextWidth(documentData.signatureName);
    const nameX = signatureX + (80 - nameWidth) / 2;
    pdf.setFont('helvetica', 'bold');
    pdf.text(documentData.signatureName, nameX, currentY);
    currentY += 6;
    
    // Garis tanda tangan
    pdf.line(signatureX, currentY, signatureX + 80, currentY);
    currentY += 6;
    
    // Jabatan
    pdf.setFont('helvetica', 'normal');
    const titleWidth = pdf.getTextWidth(documentData.signatureTitle || '');
    const titleX = signatureX + (80 - titleWidth) / 2;
    pdf.text(documentData.signatureTitle || '', titleX, currentY);
  }

  pdf.save(filename);
}

async function exportToPDFCanvas(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    allowTaint: true,
    backgroundColor: '#ffffff',
    imageTimeout: 15000,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const imgWidth = 210; // A4 width in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(filename);
}

function extractDocumentData(element: HTMLElement) {
  // Extract data from the DOM element untuk PDF generation
  const data: any = {};
  
  // Title dari h1
  const titleEl = element.querySelector('h1');
  if (titleEl) data.title = titleEl.textContent || '';
  
  // Invoice number
  const invoiceNumberEl = element.querySelector('input[placeholder*="INV"]');
  if (invoiceNumberEl) data.invoiceNumber = (invoiceNumberEl as HTMLInputElement).value;
  
  // Dates
  const dateEls = element.querySelectorAll('input[type="date"]');
  if (dateEls.length > 0) data.invoiceDate = (dateEls[0] as HTMLInputElement).value;
  if (dateEls.length > 1) data.dueDate = (dateEls[1] as HTMLInputElement).value;
  
  // Company info
  const companyNameEl = element.querySelector('input[placeholder="Nama Perusahaan"]');
  if (companyNameEl) data.companyName = (companyNameEl as HTMLInputElement).value;
  
  const companyAddressEl = element.querySelector('textarea[placeholder="Alamat Perusahaan"]');
  if (companyAddressEl) data.companyAddress = (companyAddressEl as HTMLTextAreaElement).value;
  
  const companyPhoneEl = element.querySelector('input[placeholder="Telepon"]');
  if (companyPhoneEl) data.companyPhone = (companyPhoneEl as HTMLInputElement).value;
  
  const companyEmailEl = element.querySelector('input[type="email"][placeholder="Email"]');
  if (companyEmailEl) data.companyEmail = (companyEmailEl as HTMLInputElement).value;
  
  const companyNPWPEl = element.querySelector('input[placeholder="NPWP"]');
  if (companyNPWPEl) data.companyNPWP = (companyNPWPEl as HTMLInputElement).value;
  
  // Client info
  const clientNameEl = element.querySelector('input[placeholder="Nama Klien"]');
  if (clientNameEl) data.clientName = (clientNameEl as HTMLInputElement).value;
  
  const clientAddressEl = element.querySelector('textarea[placeholder="Alamat Klien"]');
  if (clientAddressEl) data.clientAddress = (clientAddressEl as HTMLTextAreaElement).value;
  
  const clientPhoneEl = element.querySelectorAll('input[placeholder="Telepon"]')[1];
  if (clientPhoneEl) data.clientPhone = (clientPhoneEl as HTMLInputElement).value;
  
  const clientEmailEl = element.querySelectorAll('input[type="email"][placeholder="Email"]')[1];
  if (clientEmailEl) data.clientEmail = (clientEmailEl as HTMLInputElement).value;
  
  const clientNPWPEl = element.querySelectorAll('input[placeholder="NPWP"]')[1];
  if (clientNPWPEl) data.clientNPWP = (clientNPWPEl as HTMLInputElement).value;
  
  // Items
  const items: any[] = [];
  const rows = element.querySelectorAll('tbody tr');
  rows.forEach((row) => {
    const cells = row.querySelectorAll('td');
    if (cells.length >= 5) {
      const descriptionInput = cells[1].querySelector('input');
      const quantityInput = cells[2].querySelector('input');
      const priceInput = cells[3].querySelector('input');
      const totalCell = cells[4];
      
      if (descriptionInput && quantityInput && priceInput) {
        items.push({
          description: (descriptionInput as HTMLInputElement).value,
          quantity: parseFloat((quantityInput as HTMLInputElement).value) || 0,
          unitPrice: parseFloat((priceInput as HTMLInputElement).value) || 0,
          total: parseFloat(totalCell.textContent?.replace(/[^\d]/g, '')) || 0,
        });
      }
    }
  });
  data.items = items;
  
  // Totals
  const subtotalText = element.textContent?.match(/Subtotal:[\s]*([^P]+)/);
  if (subtotalText) {
    data.subtotal = parseFloat(subtotalText[1].replace(/[^\d]/g, '')) || 0;
  }
  
  const taxText = element.textContent?.match(/Pajak \((\d+)%\):[\s]*([^T]+)/);
  if (taxText) {
    data.taxPercentage = parseInt(taxText[1]) || 0;
    data.tax = parseFloat(taxText[2].replace(/[^\d]/g, '')) || 0;
  }
  
  const totalText = element.textContent?.match(/Total:[\s]*([^I]+)/);
  if (totalText) {
    data.total = parseFloat(totalText[1].replace(/[^\d]/g, '')) || 0;
  }
  
  // Signature
  const signatureNameEl = element.querySelector('input[placeholder="Nama"]');
  if (signatureNameEl) data.signatureName = (signatureNameEl as HTMLInputElement).value;
  
  const signatureTitleEl = element.querySelector('input[placeholder="Jabatan"]');
  if (signatureTitleEl) data.signatureTitle = (signatureTitleEl as HTMLInputElement).value;
  
  // Payment info
  const paymentInfoEl = element.querySelector('textarea[placeholder*="pembayaran"]');
  if (paymentInfoEl) data.paymentInfo = (paymentInfoEl as HTMLTextAreaElement).value;
  
  return data;
}

function addItemsTable(pdf: jsPDF, items: any[], margin: number, startY: number, contentWidth: number): number {
  let currentY = startY;
  
  // Table headers
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  
  const colWidths = [20, 80, 20, 30, 30]; // No, Description, Qty, Price, Total
  const headers = ['No', 'Deskripsi', 'Qty', 'Harga', 'Total'];
  
  let x = margin;
  headers.forEach((header, index) => {
    pdf.text(header, x, currentY);
    x += colWidths[index];
  });
  
  currentY += 6;
  
  // Header line
  pdf.setLineWidth(0.3);
  pdf.line(margin, currentY, margin + contentWidth, currentY);
  currentY += 4;
  
  // Table rows
  pdf.setFont('helvetica', 'normal');
  items.forEach((item, index) => {
    if (currentY > 270) { // Near bottom of page
      pdf.addPage();
      currentY = margin;
    }
    
    x = margin;
    
    // Row data
    pdf.text((index + 1).toString(), x, currentY);
    x += colWidths[0];
    
    const descLines = pdf.splitTextToSize(item.description || '', colWidths[1] - 5);
    descLines.forEach((line: string, lineIndex: number) => {
      if (lineIndex === 0) {
        pdf.text(line, x, currentY + (lineIndex * 4));
      } else {
        currentY += 4;
        pdf.text(line, x, currentY);
      }
    });
    x += colWidths[1];
    
    pdf.text(item.quantity.toString(), x, currentY);
    x += colWidths[2];
    
    pdf.text(formatCurrency(item.unitPrice), x, currentY);
    x += colWidths[3];
    
    pdf.text(formatCurrency(item.total), x, currentY);
    
    currentY += 8;
  });
  
  return currentY;
}

async function loadImage(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function printDocument(elementId: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Element not found');
  }

  // Try direct print first (better formatting)
  try {
    printDirect(element);
  } catch (error) {
    console.warn('Direct print failed, falling back to window method:', error);
    printWithWindow(element);
  }
}

function printDirect(element: HTMLElement) {
  // Create a clean print-only version
  const printContent = createPrintContent(element);
  
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (!printWindow) {
    throw new Error('Failed to open print window');
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Document</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: Arial, sans-serif;
            font-size: 12pt;
            line-height: 1.4;
            color: #000;
            background: white;
            padding: 0;
            margin: 0;
          }
          
          .print-container {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            padding: 20mm;
            background: white;
            box-shadow: none;
          }
          
          .print-header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
          }
          
          .print-title {
            font-size: 24pt;
            font-weight: bold;
            color: #2563eb;
            text-transform: uppercase;
            margin: 0;
          }
          
          .print-meta {
            display: flex;
            justify-content: space-between;
            margin: 15px 0;
            font-size: 10pt;
          }
          
          .print-addresses {
            display: flex;
            gap: 30px;
            margin: 20px 0;
          }
          
          .print-address-column {
            flex: 1;
          }
          
          .print-address-header {
            font-weight: bold;
            font-size: 10pt;
            text-transform: uppercase;
            margin-bottom: 8px;
            color: #374151;
          }
          
          .print-address-content {
            font-size: 10pt;
            line-height: 1.3;
          }
          
          .print-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 10pt;
          }
          
          .print-table th,
          .print-table td {
            border: 1px solid #d1d5db;
            padding: 8px;
            text-align: left;
          }
          
          .print-table th {
            background-color: #f3f4f6;
            font-weight: bold;
            text-align: center;
          }
          
          .print-table td:nth-child(3),
          .print-table td:nth-child(4),
          .print-table td:nth-child(5) {
            text-align: right;
          }
          
          .print-totals {
            margin-left: auto;
            width: 200px;
          }
          
          .print-total-row {
            display: flex;
            justify-content: space-between;
            padding: 5px 0;
            border-bottom: 1px solid #d1d5db;
          }
          
          .print-total-row:last-child {
            border-bottom: 2px solid #2563eb;
            font-weight: bold;
            font-size: 14pt;
            color: #2563eb;
          }
          
          .print-signature {
            margin-top: 40px;
            display: flex;
            justify-content: flex-end;
          }
          
          .print-signature-content {
            text-align: center;
            width: 200px;
          }
          
          .print-signature-label {
            text-align: left;
            margin-bottom: 20px;
          }
          
          .print-signature-space {
            height: 80px;
            margin-bottom: 10px;
            border-bottom: 1px solid #000;
          }
          
          .print-signature-name {
            font-weight: bold;
            margin-bottom: 5px;
          }
          
          .print-payment-info {
            margin: 20px 0;
            padding: 10px;
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 4px;
          }
          
          .print-payment-info h4 {
            margin: 0 0 8px 0;
            font-size: 10pt;
            color: #374151;
          }
          
          .print-notes {
            margin: 20px 0;
          }
          
          .print-notes h4 {
            margin: 0 0 8px 0;
            font-size: 10pt;
            color: #374151;
          }
          
          @page {
            size: A4;
            margin: 0;
          }
          
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();

  setTimeout(() => {
    printWindow.print();
    setTimeout(() => {
      printWindow.close();
    }, 100);
  }, 250);
}

function printWithWindow(element: HTMLElement) {
  const printWindow = window.open('', '', 'width=800,height=600');
  if (!printWindow) {
    throw new Error('Failed to open print window');
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Document</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: white;
            color: black;
          }
          @media print {
            body {
              margin: 0;
              padding: 0;
            }
            * {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        ${element.innerHTML}
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();

  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}

function createPrintContent(element: HTMLElement): string {
  const data = extractDocumentData(element);
  
  let html = `
    <div class="print-container">
      <!-- Header dengan Logo dan Judul -->
      <div class="print-header">
        <h1 class="print-title">${data.title || 'INVOICE'}</h1>
      </div>

      <!-- Metadata: No dan Tanggal -->
      <div class="print-meta">
        <div>No: ${data.invoiceNumber || '________________'}</div>
        <div>Tanggal: ${data.invoiceDate ? formatDate(data.invoiceDate) : '________________'}</div>
      </div>
      
      ${data.dueDate ? `<div class="print-meta">
        <div></div>
        <div>Jatuh Tempo: ${formatDate(data.dueDate)}</div>
      </div>` : ''}

      <!-- Alamat Dari dan Kepada -->
      <div class="print-addresses">
        <div class="print-address-column">
          <div class="print-address-header">Dari:</div>
          <div class="print-address-content">
            <div style="font-weight: bold;">${data.companyName || '________________'}</div>
            ${data.companyAddress ? `<div>${escapeHtml(data.companyAddress)}</div>` : ''}
            ${data.companyPhone ? `<div>${escapeHtml(data.companyPhone)}</div>` : ''}
            ${data.companyEmail ? `<div>${escapeHtml(data.companyEmail)}</div>` : ''}
            ${data.companyNPWP ? `<div>NPWP: ${escapeHtml(data.companyNPWP)}</div>` : ''}
          </div>
        </div>
        
        <div class="print-address-column">
          <div class="print-address-header">Kepada:</div>
          <div class="print-address-content">
            <div style="font-weight: bold;">${data.clientName || '________________'}</div>
            ${data.clientAddress ? `<div>${escapeHtml(data.clientAddress)}</div>` : ''}
            ${data.clientPhone ? `<div>${escapeHtml(data.clientPhone)}</div>` : ''}
            ${data.clientEmail ? `<div>${escapeHtml(data.clientEmail)}</div>` : ''}
            ${data.clientNPWP ? `<div>NPWP: ${escapeHtml(data.clientNPWP)}</div>` : ''}
          </div>
        </div>
      </div>
  `;

  // Items Table
  if (data.items && data.items.length > 0) {
    html += `
      <table class="print-table">
        <thead>
          <tr>
            <th style="width: 5%;">No</th>
            <th style="width: 45%;">Deskripsi</th>
            <th style="width: 10%;">Qty</th>
            <th style="width: 20%;">Harga Satuan</th>
            <th style="width: 20%;">Total</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    data.items.forEach((item: any, index: number) => {
      html += `
        <tr>
          <td style="text-align: center;">${index + 1}</td>
          <td>${escapeHtml(item.description || '')}</td>
          <td style="text-align: center;">${item.quantity || 0}</td>
          <td style="text-align: right;">${formatCurrency(item.unitPrice || 0)}</td>
          <td style="text-align: right;">${formatCurrency(item.total || 0)}</td>
        </tr>
      `;
    });
    
    html += `
        </tbody>
      </table>
    `;
  }

  // Totals
  if (data.subtotal !== undefined) {
    html += `
      <div class="print-totals">
        <div class="print-total-row">
          <span>Subtotal:</span>
          <span>${formatCurrency(data.subtotal || 0)}</span>
        </div>
        <div class="print-total-row">
          <span>Pajak (${data.taxPercentage || 0}%):</span>
          <span>${formatCurrency(data.tax || 0)}</span>
        </div>
        <div class="print-total-row">
          <span>Total:</span>
          <span>${formatCurrency(data.total || 0)}</span>
        </div>
      </div>
    `;
  }

  // Payment Info
  if (data.paymentInfo) {
    html += `
      <div class="print-payment-info">
        <h4>Informasi Pembayaran:</h4>
        <div>${escapeHtml(data.paymentInfo)}</div>
      </div>
    `;
  }

  // Notes (if any)
  if (data.notes) {
    html += `
      <div class="print-notes">
        <h4>Catatan:</h4>
        <div>${escapeHtml(data.notes)}</div>
      </div>
    `;
  }

  // Signature Section
  html += `
      <div class="print-signature">
        <div class="print-signature-content">
          <div class="print-signature-label">Hormat kami,</div>
          <div class="print-signature-space"></div>
          ${data.signatureName ? `<div class="print-signature-name">${escapeHtml(data.signatureName)}</div>` : ''}
          <div style="border-top: 1px solid #000; margin: 5px 0;"></div>
          ${data.signatureTitle ? `<div>${escapeHtml(data.signatureTitle)}</div>` : ''}
        </div>
      </div>
    </div>
  `;

  return html;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function numberToWords(num: number): string {
  const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
  const teens = ['sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas'];
  const tens = ['', '', 'dua puluh', 'tiga puluh', 'empat puluh', 'lima puluh', 'enam puluh', 'tujuh puluh', 'delapan puluh', 'sembilan puluh'];

  if (num === 0) return 'nol';
  if (num < 10) return units[num];
  if (num >= 10 && num < 20) return teens[num - 10];
  if (num >= 20 && num < 100) {
    const ten = Math.floor(num / 10);
    const unit = num % 10;
    return tens[ten] + (unit > 0 ? ' ' + units[unit] : '');
  }
  if (num >= 100 && num < 1000) {
    const hundred = Math.floor(num / 100);
    const remainder = num % 100;
    const hundredWord = hundred === 1 ? 'seratus' : units[hundred] + ' ratus';
    return hundredWord + (remainder > 0 ? ' ' + numberToWords(remainder) : '');
  }
  if (num >= 1000 && num < 1000000) {
    const thousand = Math.floor(num / 1000);
    const remainder = num % 1000;
    const thousandWord = thousand === 1 ? 'seribu' : numberToWords(thousand) + ' ribu';
    return thousandWord + (remainder > 0 ? ' ' + numberToWords(remainder) : '');
  }
  if (num >= 1000000) {
    const million = Math.floor(num / 1000000);
    const remainder = num % 1000000;
    return numberToWords(million) + ' juta' + (remainder > 0 ? ' ' + numberToWords(remainder) : '');
  }

  return num.toString();
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string): string {
  if (!date) return '';
  const d = new Date(date);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}
