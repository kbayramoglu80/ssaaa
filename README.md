# Paron Teknoloji Web Sitesi

Paron Teknoloji'nin resmi web sitesi ve müşteri başvuru sistemi.

## 🚀 Özellikler

- **Modern Web Sitesi**: Responsive tasarım, mobil uyumlu
- **İletişim Formu**: MongoDB ile veritabanı entegrasyonu
- **API Endpoints**: RESTful API ile başvuru yönetimi
- **Admin Panel**: Başvuru takibi ve yönetimi
- **Güvenli**: Environment variables ile güvenli yapılandırma

## 📦 Kurulum

### 1. Gereksinimler
- Node.js (v16 veya üzeri)
- MongoDB Atlas hesabı
- npm veya yarn

### 2. Projeyi İndirin
```bash
git clone <repository-url>
cd paron-teknoloji
```

### 3. Bağımlılıkları Yükleyin
```bash
npm install
```

### 4. Environment Variables
`.env` dosyasını düzenleyin:
```bash
MONGODB_URI=mongodb+srv://kbayramoglu80:ŞIFRENIZ@cluster0.fkyas0l.mongodb.net/?appName=Cluster0
PORT=3000
NODE_ENV=development
```

### 5. Sunucuyu Başlatın
```bash
# Development
npm run dev

# Production
npm start
```

## 🌐 API Endpoints

### Başvuru İşlemleri
- `POST /api/applications` - Yeni başvuru oluştur
- `GET /api/applications` - Tüm başvuruları listele
- `GET /api/applications/:id` - Tek başvuru getir
- `PUT /api/applications/:id` - Başvuru durumu güncelle
- `DELETE /api/applications/:id` - Başvuru sil
- `GET /api/stats/applications` - Başvuru istatistikleri

### Örnek Başvuru Verisi
```json
{
  "name": "Ahmet Yılmaz",
  "email": "ahmet@example.com",
  "phone": "05551234567",
  "company": "ABC Şirketi",
  "service": "e-fatura",
  "subject": "e-Fatura Geçiş",
  "message": "e-Fatura sistemine geçmek istiyoruz."
}
```

## 📁 Proje Yapısı

```
paron-teknoloji/
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
├── models/
│   └── Application.js
├── routes/
│   └── api.js
├── resimler/
├── *.html (web sayfaları)
├── server.js
├── package.json
├── .env
└── README.md
```

## 🔧 Geliştirme

### Yeni Özellik Ekleme
1. `models/` klasöründe yeni model oluşturun
2. `routes/` klasöründe API endpoint'leri ekleyin
3. Frontend'de gerekli JavaScript kodlarını yazın

### Veritabanı Şeması
```javascript
Application {
  name: String (required),
  email: String (required),
  phone: String (required),
  company: String,
  service: String (required),
  subject: String,
  message: String (required),
  status: String (pending/contacted/completed),
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Deployment

### Vercel/Netlify
1. Repository'yi bağlayın
2. Environment variables'ları ekleyin
3. Build command: `npm install`
4. Start command: `npm start`

### VPS/Server
1. PM2 ile process management
2. Nginx reverse proxy
3. SSL sertifikası (Let's Encrypt)

## 📞 İletişim

- **Web**: https://paronteknoloji.com
- **E-posta**: bilgi@paronteknoloji.com
- **Telefon**: 0 543 336 77 89

## 📄 Lisans

MIT License - Detaylar için LICENSE dosyasına bakın.