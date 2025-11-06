# Invoice Generator Web Application

Web application untuk membuat dan mengelola dokumen bisnis profesional menggunakan React, TypeScript, Tailwind CSS, dan Supabase.

## 🎯 Fitur Utama

### Dokument Bisnis
- **Invoice** - Faktur penjualan dengan layout profesional
- **Surat Jalan** - Dokumen pengiriman barang  
- **Kwitansi** - Bukti pembayaran

### Interface & Editing
- **Direct Editing** - Edit langsung di preview dokumen
- **Real-time Preview** - Melihat perubahan secara langsung
- **Responsive Layout** - Tampilan optimal di desktop dan mobile
- **Settings Panel** - Panel pengaturan lengkap untuk customization

### Dokumentasi & Export
- **Export PDF** - Ekspor dokumen ke format PDF
- **Print Ready** - Cetak dokumen langsung dengan format professional
- **Auto Save** - Penyimpanan otomatis setiap 2 detik
- **Document Management** - Manajemen dokumen dengan My Documents

### Authentication & Storage
- **User Registration** - Sistem pendaftaran pengguna
- **Secure Login** - Login dengan Supabase Auth
- **Cloud Storage** - Penyimpanan dokumen di cloud
- **My Documents** - Lihat semua dokumen yang telah dibuat

## 🚀 Deployment

**Live Demo:** https://8zmwsbm0yrmv.space.minimax.io

## 🛠️ Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS + Radix UI
- **Backend:** Supabase (Auth, Database, Storage)
- **PDF Export:** jsPDF + html2canvas
- **Icons:** Lucide React
- **State Management:** React Hooks + Context API

## 📁 Project Structure

```
invoice-generator/
├── src/
│   ├── components/        # UI components
│   ├── contexts/         # React contexts
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utilities
│   ├── pages/           # Page components
│   └── types/           # TypeScript types
├── supabase/
│   ├── functions/       # Edge functions
│   ├── migrations/      # Database migrations
│   └── tables/          # Table schemas
├── public/              # Static assets
└── dist/               # Built files
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended)
- Supabase account

### Installation

1. **Clone repository:**
```bash
git clone https://github.com/YOUR_USERNAME/invoice-generator.git
cd invoice-generator
```

2. **Install dependencies:**
```bash
pnpm install
```

3. **Setup Supabase:**
   - Create new project di [Supabase](https://supabase.com)
   - Copy environment variables
   - Run migrations

4. **Configure environment:**
```bash
cp .env.example .env.local
# Edit .env.local dengan Supabase credentials
```

5. **Run development server:**
```bash
pnpm dev
```

6. **Build for production:**
```bash
pnpm build
```

### Environment Variables

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🏗️ Database Schema

### Documents Table
- `id` - Document ID (UUID)
- `user_id` - Owner user ID
- `type` - Document type (invoice/surat_jalan/kwitansi)
- `data` - Document content (JSONB)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Features per Document Type

#### Invoice
- Header: No, Tanggal, Jatuh Tempo
- Parties: DARI (pengirim) & KEPADA (penerima)
- Fields: Nama, Alamat, Telepon, Email, NPWP
- Items: Auto-numbered table
- Total: Automatic calculation
- Signature: Professional format

#### Surat Jalan
- Shipping information
- Item list with quantities
- Delivery details

#### Kwitansi  
- Payment confirmation
- Amount details
- Receipt formatting

## 🎨 Customization

### Settings Panel
- **Tampilan:** Logo, Colors, Fonts
- **Layout:** Margin, Spacing, Alignment
- **Field:** Visibility toggles per document type

### Professional Layout
- Standard business document formatting
- Clean, professional appearance
- Print-optimized styles

## 📱 User Interface

### Navigation
- **Home** - Document editor dengan tabs
- **My Documents** - Document list (requires login)
- **Settings** - User preferences

### Document Editor
- **75-25 Layout** - Preview (editable) | Settings
- **Tabbed Interface** - Switch between document types
- **Inline Editing** - Click to edit any text
- **Auto-save** - Background saving

### Authentication Flow
1. Registration dengan email
2. Email verification
3. Login untuk akses My Documents
4. Session persistence

## 🔧 Technical Features

### Performance
- **Code Splitting** - Lazy loading dengan React.lazy()
- **Debounced Save** - Optimized auto-save
- **Responsive** - Mobile-first design

### Security
- **Row Level Security** - Supabase RLS policies
- **User Isolation** - Documents scoped to user
- **Secure Auth** - Built-in authentication

### PDF Export
- **High Quality** - Vector-based output
- **Print Ready** - Professional formatting
- **Browser Compatible** - Works across browsers

## 📄 License

MIT License - feel free to use for personal and commercial projects.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📞 Support

For issues and questions:
- Create GitHub issue
- Check documentation
- Review code examples

---

**Built with ❤️ using React, TypeScript, and Supabase**