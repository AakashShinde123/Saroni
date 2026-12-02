# 🗄️ DATABASE SCHEMA

## Welnaceuticals - Saroni Wellness

Database: **PostgreSQL 15** | ORM: **Prisma**

---

## Core Tables

### User
| Column | Type | Description |
|--------|------|-------------|
| id | CUID | Primary key |
| email | String? | Unique email |
| phone | String? | Unique phone |
| passwordHash | String? | Bcrypt hash |
| firstName | String? | First name |
| lastName | String? | Last name |
| role | Enum | CUSTOMER → SUPER_ADMIN |
| emailVerified | Boolean | Email verified |
| phoneVerified | Boolean | Phone verified |
| isActive | Boolean | Account active |

### Product
| Column | Type | Description |
|--------|------|-------------|
| id | CUID | Primary key |
| sku | String | Unique SKU (WN-XXX-001) |
| name | String | Product name |
| slug | String | URL slug |
| price | Decimal | Selling price |
| mrp | Decimal | MRP |
| stockQuantity | Int | Current stock |
| categoryId | String | FK to Category |
| isPremium | Boolean | Premium product |
| hasGold | Boolean | Gold-infused |
| isFeatured | Boolean | Featured |
| benefits | String[] | Benefits list |

### Order
| Column | Type | Description |
|--------|------|-------------|
| id | CUID | Primary key |
| orderNumber | String | WN + timestamp |
| userId | String | FK to User |
| status | Enum | PENDING → DELIVERED |
| paymentStatus | Enum | Payment state |
| subtotal | Decimal | Subtotal |
| total | Decimal | Final total |
| paymentMethod | Enum | COD, UPI, etc. |

### Category
| Column | Type | Description |
|--------|------|-------------|
| id | CUID | Primary key |
| name | String | Category name |
| slug | String | URL slug |
| icon | String | Emoji icon |
| color | String | Theme color |

---

## Enums

### Role
```
CUSTOMER, SUPPORT_AGENT, WAREHOUSE_STAFF, SALES_REP,
MARKETING_MANAGER, WAREHOUSE_MANAGER, ACCOUNTANT,
SALES_LEAD, MANAGER, ADMIN, SUPER_ADMIN
```

### OrderStatus
```
PENDING, CONFIRMED, PROCESSING, PACKED, SHIPPED,
OUT_FOR_DELIVERY, DELIVERED, CANCELLED, RETURNED, REFUNDED
```

### PaymentMethod
```
COD, CARD, UPI, NETBANKING, WALLET, EMI
```

---

## Commands

```bash
# Generate client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Deploy to production
npx prisma migrate deploy

# Seed database
npx prisma db seed

# Open studio
npx prisma studio
```

---

## Product Catalog

| Category | Products | SKU Prefix |
|----------|----------|------------|
| Skin Cure | 14 | WN-xxx-001 |
| General Health | 11 | WN-xxx-001 |
| Sexual Health | 4 | WN-ELx-001 |
| Skin Care | 4 | WN-xxx-001 |
| Muscle Care | 2 | WN-MFx-001 |
| Pain Relief | 2 | WN-xxx-001 |
| Bone Care | 1 | WN-SBP-001 |
| **Total** | **38** | |

---

© Saroni Wellness
