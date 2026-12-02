# 🌿 WELNACEUTICALS

## A Premium Ayurvedic Healthcare Platform

Saroni presents Welnaceuticals - bringing authentic Ayurvedic healthcare to everyone.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Database** | PostgreSQL 15 |
| **Backend** | Node.js 20 + Express.js 4 |
| **Frontend** | Next.js 14 (App Router, SSR) |
| **Mobile** | React Native CLI 0.73 |
| **Hosting** | Railway |
| **Payments** | Razorpay + Eazebuzz |
| **Communications** | MSG91 (SMS/Email) + WATI (WhatsApp) |
| **AI** | Anthropic the assistant toolchain |

---

## 📁 Project Structure

```
welnaceuticals/
├── backend/                 # Express.js API Server
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, RBAC, validation
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helpers
│   └── prisma/             # Database schema
│
├── frontend/               # Next.js 14 Application
│   └── src/
│       ├── app/           # App Router pages
│       ├── components/    # React components
│       ├── lib/           # Utilities
│       ├── hooks/         # Custom hooks
│       └── context/       # React context
│
├── mobile/
│   ├── customer-app/      # Customer React Native App
│   └── erp-app/           # Staff React Native App
│
└── docs/                  # Documentation
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
# Backend
cd backend && npm install
cp .env.example .env

# Frontend
cd ../frontend && npm install
cp .env.example .env.local

# Mobile
cd ../mobile/customer-app && npm install
```

### 2. Database Setup

```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

### 3. Run Development

```bash
# Backend (Terminal 1)
cd backend && npm run dev

# Frontend (Terminal 2)
cd frontend && npm run dev

# Mobile (Terminal 3)
cd mobile/customer-app && npx react-native run-ios
```

---

## 📚 Documentation

- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Mobile Build Guide](./docs/MOBILE.md)

---

## 🏢 About Saroni Wellness

Saroni Wellness is a registered NGO (E-547 Thane) dedicated to promoting holistic health and wellness through authentic Ayurvedic practices.

Welnaceuticals is our initiative to make premium Ayurvedic healthcare accessible to all, combining ancient wisdom with modern science.

---

## 📞 Contact

- **Email**: admin@welnaceuticals.in
- **Website**: https://welnaceuticals.in

---

© 2024 Saroni Wellness. All rights reserved.
