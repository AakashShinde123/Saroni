# 📱 WELNACEUTICALS MOBILE APPS

## Saroni Wellness

---

## Overview

Two React Native apps that compile to **both Android and iOS** from a single codebase:

| App | Package ID (Android) | Bundle ID (iOS) | Users |
|-----|---------------------|-----------------|-------|
| **Customer App** | com.welnaceuticals.customer | com.welnaceuticals.customer | End customers |
| **ERP App** | com.welnaceuticals.erp | com.welnaceuticals.erp | Staff, Admin, Delivery |

---

## 🛒 Customer App

### Features

| Module | Features |
|--------|----------|
| **Browse** | Categories, search, filters, product details |
| **Shopping** | Cart, wishlist, apply coupons |
| **Checkout** | Address management, multiple payment options |
| **Orders** | Order history, real-time tracking |
| **AI Health** | Chat consultant, skin analysis, medical reports |
| **Dosha Quiz** | Ayurvedic body type assessment |
| **Account** | Profile, addresses, preferences |
| **Support** | Chat, callback request, WhatsApp |

### Screens

```
├── Home (Featured, Categories, Banners)
├── Shop
│   ├── ProductList
│   ├── ProductDetail
│   ├── CategoryProducts
│   └── Search
├── Cart
│   ├── CartItems
│   ├── ApplyCoupon
│   └── CartSummary
├── Checkout
│   ├── SelectAddress
│   ├── AddAddress
│   ├── PaymentMethod
│   └── OrderConfirmation
├── Orders
│   ├── OrderList
│   ├── OrderDetail
│   └── TrackOrder
├── AI Health
│   ├── AIConsultant (Chat)
│   ├── SkinDiagnosis (Camera)
│   ├── MedicalReports
│   └── DoshaQuiz
├── Account
│   ├── Profile
│   ├── Addresses
│   ├── Wishlist
│   └── Settings
└── Support
    ├── FAQ
    ├── Chat
    └── CallbackRequest
```

### Payment Integration

| Provider | Android | iOS |
|----------|---------|-----|
| **Razorpay** | ✅ react-native-razorpay | ✅ react-native-razorpay |
| **UPI** | ✅ Via Razorpay | ✅ Via Razorpay |
| **Cards** | ✅ Via Razorpay | ✅ Via Razorpay |
| **COD** | ✅ | ✅ |

---

## 🏢 ERP/Admin App

### Role-Based Access

| Role | Modules Access |
|------|---------------|
| **SUPER_ADMIN** | All modules |
| **ADMIN** | All except user management |
| **MANAGER** | Orders, inventory, analytics, customers |
| **SUPPORT** | Call center, customers, orders (view) |
| **SALES** | Orders, customers, analytics |
| **DELIVERY** | Assigned deliveries only |
| **WAREHOUSE** | Inventory only |

### Modules

| Module | Features |
|--------|----------|
| **Dashboard** | KPIs, alerts, quick actions |
| **Orders** | List, details, status updates, print invoice |
| **Inventory** | Stock levels, alerts, batch tracking, history |
| **Customers** | CRM, order history, contact, notes |
| **Call Center** | Callback queue, click-to-call, tickets |
| **Delivery** | Assigned orders, status update, POD, routes |
| **Analytics** | Sales, products, campaigns, trends |
| **Settings** | User management, notifications |

### Screens

```
├── Login (Phone/Email OTP)
├── Dashboard
│   ├── TodayStats
│   ├── Alerts
│   └── QuickActions
├── Orders
│   ├── OrderList (filters: status, date)
│   ├── OrderDetail
│   ├── UpdateStatus
│   └── PrintInvoice
├── Inventory
│   ├── StockList
│   ├── AddStock
│   ├── StockHistory
│   └── LowStockAlerts
├── Customers
│   ├── CustomerList
│   ├── CustomerDetail
│   ├── OrderHistory
│   └── AddNote
├── CallCenter
│   ├── CallbackQueue
│   ├── CustomerLookup
│   ├── ClickToCall
│   └── TicketCreate
├── Delivery
│   ├── AssignedDeliveries
│   ├── DeliveryDetail
│   ├── UpdateStatus
│   ├── ProofOfDelivery (Camera)
│   └── CashCollection
├── Analytics
│   ├── SalesReport
│   ├── ProductPerformance
│   └── CustomerInsights
└── Settings
    ├── Profile
    ├── Notifications
    └── UserManagement (Admin only)
```

---

## 🔧 Development Setup

### Prerequisites

```bash
# Node.js 18+
node -v

# React Native CLI
npm install -g react-native-cli

# Android Studio (for Android)
# - Android SDK 34
# - Android Build Tools 34.0.0
# - Android Emulator

# Xcode 15+ (for iOS, macOS only)
# - iOS 17 Simulator
# - Command Line Tools
```

### Customer App Setup

```bash
cd mobile/customer-app

# Install dependencies
npm install

# iOS (macOS only)
cd ios && pod install && cd ..

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### ERP App Setup

```bash
cd mobile/erp-app

# Install dependencies
npm install

# iOS (macOS only)
cd ios && pod install && cd ..

# Run on Android
npm run android

# Run on iOS
npm run ios
```

---

## 🔥 Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create project: "Welnaceuticals"
3. Add Android app: `com.welnaceuticals.customer`
4. Add iOS app: `com.welnaceuticals.customer`
5. Repeat for ERP app

### 2. Download Config Files

**Android:**
- Download `google-services.json`
- Place in `android/app/google-services.json`

**iOS:**
- Download `GoogleService-Info.plist`
- Add to Xcode project

### 3. Enable Services

- Authentication (Phone)
- Cloud Messaging (Push Notifications)
- Analytics
- Crashlytics (optional)

---

## 📦 Building for Production

### Android

```bash
# Generate signing key (one time)
keytool -genkey -v -keystore welnaceuticals.keystore \
  -alias welnaceuticals -keyalg RSA -keysize 2048 -validity 10000

# Configure signing in android/app/build.gradle
# Add keystore to android/app/

# Build APK
cd android && ./gradlew assembleRelease

# Build AAB (for Play Store)
cd android && ./gradlew bundleRelease

# Output: android/app/build/outputs/
```

### iOS

```bash
# Install pods
cd ios && pod install

# Open in Xcode
open ios/WelnaceuticalsCustomer.xcworkspace

# Configure:
# - Signing Team
# - Bundle Identifier
# - Version/Build Number

# Archive
# Product > Archive

# Upload to App Store Connect
# Window > Organizer > Distribute App
```

---

## 📱 App Store Submission

### Google Play Store

**Requirements:**
- [ ] App icon (512x512)
- [ ] Feature graphic (1024x500)
- [ ] Screenshots (phone, tablet)
- [ ] Short description (80 chars)
- [ ] Full description (4000 chars)
- [ ] Privacy policy URL
- [ ] Content rating questionnaire
- [ ] Target audience declaration

**Files:**
- AAB file (Android App Bundle)
- Signed with upload key

### Apple App Store

**Requirements:**
- [ ] App icon (1024x1024, no alpha)
- [ ] Screenshots (6.5", 5.5", iPad)
- [ ] App preview video (optional)
- [ ] Description
- [ ] Keywords
- [ ] Privacy policy URL
- [ ] Support URL
- [ ] App Review Information

**Files:**
- IPA file (via Xcode Archive)
- Signed with distribution certificate

---

## 🔔 Push Notifications

### Setup

1. **Firebase Cloud Messaging** - Already configured
2. **APNs** (iOS) - Upload key to Firebase

### Notification Types

| Type | Trigger | Action |
|------|---------|--------|
| Order Placed | New order | Open order detail |
| Order Shipped | Status change | Open tracking |
| Order Delivered | Status change | Open order detail |
| Promotion | Campaign | Open product/page |
| Health Tip | Scheduled | Open AI consultant |
| Restock Reminder | Scheduled | Open product |

### Implementation

```javascript
// Handle foreground notifications
messaging().onMessage(async remoteMessage => {
  // Show local notification
});

// Handle background tap
messaging().onNotificationOpenedApp(remoteMessage => {
  // Navigate to relevant screen
});

// Handle notification when app is closed
messaging().getInitialNotification().then(remoteMessage => {
  if (remoteMessage) {
    // Navigate to relevant screen
  }
});
```

---

## 🌐 API Configuration

### Environment Files

**Development:**
```
API_URL=http://localhost:4000/api/v1
```

**Staging:**
```
API_URL=https://staging-api.welnaceuticals.in/api/v1
```

**Production:**
```
API_URL=https://api.welnaceuticals.in/api/v1
```

### API Client

```javascript
// src/lib/api.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: process.env.API_URL,
  timeout: 30000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

---

## 📊 Analytics

### Events to Track

**Customer App:**
- app_open
- view_product
- add_to_cart
- begin_checkout
- purchase
- ai_consultant_chat
- skin_diagnosis_start
- medical_report_upload

**ERP App:**
- app_open
- order_view
- order_status_update
- call_initiated
- delivery_completed

### Implementation

```javascript
import analytics from '@react-native-firebase/analytics';

// Track screen view
await analytics().logScreenView({
  screen_name: 'ProductDetail',
  screen_class: 'ProductDetailScreen',
});

// Track purchase
await analytics().logPurchase({
  currency: 'INR',
  value: order.total,
  items: order.items,
});
```

---

## 🛡️ Security

### Data Storage

| Data | Storage | Encryption |
|------|---------|------------|
| Access Token | SecureStore/Keychain | Yes |
| User Preferences | AsyncStorage | No |
| Cart (offline) | MMKV | No |
| Medical Reports | Not stored locally | N/A |

### API Security

- All requests over HTTPS
- JWT authentication
- Token refresh mechanism
- Certificate pinning (optional)

---

## 📁 Project Structure

```
mobile/
├── customer-app/
│   ├── android/
│   │   ├── app/
│   │   │   ├── build.gradle
│   │   │   └── google-services.json
│   │   └── build.gradle
│   ├── ios/
│   │   ├── Podfile
│   │   └── GoogleService-Info.plist
│   ├── src/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── utils/
│   ├── App.tsx
│   └── package.json
│
└── erp-app/
    ├── android/
    ├── ios/
    ├── src/
    ├── App.tsx
    └── package.json
```

---

## 🚀 Deployment Checklist

### Pre-Release

- [ ] Test on real devices (Android & iOS)
- [ ] Test all payment flows
- [ ] Test push notifications
- [ ] Test offline mode
- [ ] Performance testing
- [ ] Security audit
- [ ] Update version numbers

### Release

- [ ] Build release APK/IPA
- [ ] Submit to Play Store / App Store
- [ ] Monitor crash reports
- [ ] Monitor user feedback

---

## 📞 Support

**Development Team:**
- Email: dev@welnaceuticals.in

**App Issues:**
- Email: support@welnaceuticals.in

---

*Last Updated: December 2024*
