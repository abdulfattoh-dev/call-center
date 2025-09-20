# 🚀 IBRATF AI Dialer System

IBRATF AI Dialer - bu avtomatik qo'ng'iroq tizimi bo'lib, AI Agent leadlarga qo'ng'iroq qiladi va javob berilganda sotuvchiga uzatadi.

## 🎯 Asosiy Funksiyalar

- **🤖 Avtomatik Qo'ng'iroq**: AI Agent leadlarga avtomatik qo'ng'iroq qiladi
- **🔄 Qo'ng'iroq Uzatish**: Javob berilganda sotuvchiga avtomatik uzatish
- **⏱️ Timeout Boshqaruvi**: 30 soniya javob bo'lmasa keyingi leadga o'tish
- **📊 Real Vaqtda Monitoring**: Jon kampaniya holati va statistikasi
- **👥 Rol Asosida Kirish**: Admin va Seller rollari
- **📁 CSV Import**: Telefon raqamlari bilan lead yuklash
- **🔐 Xavfsizlik**: JWT autentifikatsiya va rol asosida boshqaruv

## 🏗️ Arxitektura

```
IBRATF/
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/           # JWT Autentifikatsiya
│   │   ├── dialer/         # Qo'ng'iroq boshqaruvi
│   │   ├── leads/          # Lead boshqaruvi
│   │   ├── logs/           # Qo'ng'iroq loglari
│   │   ├── sellers/        # Seller boshqaruvi
│   │   ├── sip/            # SIP integratsiyasi
│   │   └── ws/             # WebSocket gateway
│   └── package.json
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/     # UI komponentlar
│   │   ├── contexts/       # Auth konteksti
│   │   ├── pages/          # Admin/Seller dashboard
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## 🛠️ Texnologiyalar

### Backend
- **NestJS** - Node.js framework
- **MongoDB** - Ma'lumotlar bazasi
- **Mongoose** - ODM
- **JWT** - Autentifikatsiya
- **SIP** - Qo'ng'iroq protokoli
- **Socket.io** - Real vaqtda aloqa

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Router** - Navigation

## 🚀 O'rnatish

### Talablar
- Node.js 18+
- MongoDB
- SIP Server (Asterisk/FreeSWITCH)

### 1. Repository'ni klonlash
```bash
git clone <repository-url>
cd IBRATF
```

### 2. Dependencies o'rnatish
```bash
npm install
```

### 3. Environment sozlash
```bash
# Backend
cp backend/env.example backend/.env

# Frontend
cp frontend/env.example frontend/.env
```

### 4. Ma'lumotlar bazasini sozlash
```bash
# MongoDB ishga tushirish
mongod

# Demo ma'lumotlarni yuklash
cd backend
npm run seed
```

### 5. SIP Server sozlash
SIP server'ingizni sozlash va `backend/.env` faylida quyidagilarni yangilang:
```env
SIP_SERVER_URL=http://your-sip-server:8088
SIP_USERNAME=your-username
SIP_PASSWORD=your-password
SIP_FROM_NUMBER=+998901234567
```

### 6. Tizimni ishga tushirish
```bash
# Backend
cd backend && npm run start:dev

# Frontend (yangi terminal)
cd frontend && npm run dev
```

## 📱 Foydalanish

### Demo Hisoblar
- **Admin**: admin@example.com / admin123
- **Seller**: seller@example.com / seller123

### Admin Dashboard
1. **Kirish**: admin@example.com bilan tizimga kirish
2. **Lead Yuklash**: CSV fayl bilan telefon raqamlarini yuklash
3. **Monitoring**: Lead va qo'ng'iroq statistikalarini kuzatish

### Seller Dashboard
1. **Kirish**: seller@example.com bilan tizimga kirish
2. **Profil Sozlash**: Telefon raqamini va mavjudlikni o'rnatish
3. **Kampaniya Boshqaruvi**: Start/Stop kampaniyalar
4. **Qo'ng'iroq Qabul Qilish**: Uzatilgan qo'ng'iroqlarni qabul qilish

## 🔧 SIP Integratsiyasi

### Qo'ng'iroq Jarayoni
1. **Qo'ng'iroq Boshlash**: `POST /api/sip/call/initiate`
2. **Javob Berilganda**: `POST /api/sip/webhook/answer`
3. **Qo'ng'iroq Uzatish**: `POST /api/sip/call/transfer`
4. **Qo'ng'iroq Uzish**: `POST /api/sip/call/hangup`

### Webhook Endpoint'lar
- **Answer Webhook**: `/api/sip/webhook/answer`
- **Status Webhook**: `/api/sip/webhook/status`

## 🔐 Xavfsizlik

### Autentifikatsiya
- JWT token asosida autentifikatsiya
- Token muddati: 24 soat
- Secure cookie'lar

### Avtorizatsiya
- **Admin**: Lead boshqaruvi, CSV import, monitoring
- **Seller**: Kampaniya boshqaruvi, mavjudlik boshqaruvi

### API Xavfsizligi
- CORS sozlash
- Rate limiting
- Input validation
- SQL injection himoyasi

## 📊 API Endpoint'lar

### Auth
- `POST /api/auth/register` - Ro'yxatdan o'tish
- `POST /api/auth/login` - Kirish
- `GET /api/auth/me` - Joriy foydalanuvchi

### Leads
- `POST /api/leads/import` - CSV import (Admin)
- `GET /api/leads` - Lead ro'yxati
- `GET /api/leads/stats` - Statistikalar
- `DELETE /api/leads/:id` - Lead o'chirish (Admin)

### Sellers
- `GET /api/sellers/me` - Profil (Seller)
- `POST /api/sellers/me` - Profil yangilash (Seller)
- `POST /api/sellers/me/availability` - Mavjudlik (Seller)

### Dialer
- `POST /api/dialer/start/:campaignId` - Kampaniya boshlash (Seller)
- `POST /api/dialer/stop/:campaignId` - Kampaniya to'xtatish (Seller)
- `GET /api/dialer/status/:campaignId` - Kampaniya holati
- `GET /api/dialer/active-calls` - Faol qo'ng'iroqlar

### SIP
- `POST /api/sip/call/initiate` - Qo'ng'iroq boshlash
- `POST /api/sip/call/transfer` - Qo'ng'iroq uzatish
- `POST /api/sip/call/hangup` - Qo'ng'iroq uzish
- `GET /api/sip/status` - SIP holati

### Logs
- `GET /api/logs` - Qo'ng'iroq loglari
- `GET /api/logs/stats` - Log statistikalar

## 🐳 Docker

### Docker Compose
```bash
docker-compose up -d
```

### Individual Container'lar
```bash
# Backend
docker build -t ibratf-backend ./backend
docker run -p 3000:3000 ibratf-backend

# Frontend
docker build -t ibratf-frontend ./frontend
docker run -p 5173:5173 ibratf-frontend
```

## 🧪 Testing

### Backend Test
```bash
cd backend
npm run test
npm run test:e2e
```

### Frontend Test
```bash
cd frontend
npm run test
```

### Manual Test
```bash
# Backend holatini tekshirish
curl http://localhost:3000/api/sip/status

# Autentifikatsiyani tekshirish
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## 🔍 Troubleshooting

### Backend ishga tushmayapti
```bash
# Port bandligini tekshirish
lsof -i :3000

# Process'ni to'xtatish
pkill -f "npm run start:dev"

# Qayta ishga tushirish
cd backend && npm run start:dev
```

### MongoDB bog'lanish muammosi
```bash
# MongoDB holatini tekshirish
mongo --eval "db.runCommand('ping')"

# Connection string'ni tekshirish
echo $MONGO_URI
```

### SIP integratsiya muammosi
```bash
# SIP server holatini tekshirish
curl http://your-sip-server:8088/status

# Environment o'zgaruvchilarni tekshirish
cat backend/.env | grep SIP
```

## 📈 Rivojlantirish

### Yangi Feature Qo'shish
1. Backend'da service va controller yaratish
2. Frontend'da component va page yaratish
3. API endpoint'larini qo'shish
4. Test yozish

### Deployment
1. Environment sozlash
2. Build qilish: `npm run build`
3. Production server'ga joylashtirish
4. Monitoring sozlash

## 🤝 Hissa Qo'shish

1. Fork qilish
2. Feature branch yaratish
3. O'zgarishlarni commit qilish
4. Pull request yaratish

## 📄 License

MIT License

## 📞 Aloqa

- **Email**: support@ibratf.com
- **Telegram**: @ibratf_support

---

**IBRATF AI Dialer** - Avtomatik qo'ng'iroq tizimi 🚀
