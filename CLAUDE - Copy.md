# Saroni Wellness (formerly Welnaceuticals)

Ayurvedic wellness e-commerce platform with AI-powered health consultation.
Redesigned April 2026 with **Heritage Luxe** design system.

## Project Structure

```
welnaceuticals/
├── backend/          # Express.js API (Node 20+, port 4000)
├── frontend/         # Next.js 14 app (React 18, port 3000)
├── Images/           # Source product photography (not served directly)
├── docs/superpowers/
│   ├── specs/        # Design specs
│   └── plans/        # Implementation plans
├── start.sh          # Railway monorepo start script
├── railway.toml      # Root Railway config
└── package.json      # Monorepo scripts
```

## Tech Stack

| Layer      | Technology                                      |
|------------|------------------------------------------------|
| Frontend   | Next.js 14.0.4, React 18, TypeScript 5.3, Tailwind 3.4 |
| Animation  | Motion (`motion/react`) for React animations    |
| Icons      | Lucide React (NO emojis in UI)                 |
| Fonts      | Cormorant (serif/display), Montserrat (sans/body) via next/font |
| Backend    | Express 4.21, Node 20+                         |
| Database   | PostgreSQL (Railway) + Prisma 5.7 ORM          |
| Cache      | Redis (ioredis)                                |
| AI         | Anthropic the assistant toolchain SDK (@anthropic-ai/sdk 0.14)  |
| Auth       | JWT (access+refresh) + Firebase multi-provider  |
| Payments   | Razorpay                                       |
| Storage    | Cloudinary                                     |
| Deployment | Railway.app (nixpacks)                         |
| Monitoring | Sentry                                         |

## Design System — Heritage Luxe

### Color Palette (Tailwind tokens)
```
forest.DEFAULT: #1B3A2D  — Headers, nav, primary buttons
forest.light:   #4A7C5E  — Hover states, secondary elements
forest.muted:   #8BAF9C  — Borders, subtle tints
gold.DEFAULT:   #A16207  — CTAs, highlights, badges (large text/icons ONLY)
gold.light:     #E8D5A3  — Hover accents, decorative dividers
gold.dark:      #7C4A00  — Small text that needs gold color (WCAG AA)
ivory:          #FAF7F2  — Page background
charcoal:       #1C1917  — Primary body text
stone:          #6B6358  — Secondary text, descriptions
muted:          #A39B8F  — Placeholders
border:         #D6D3D1  — Card borders, dividers
destructive:    #B44040  — Errors
success:        #3D7A4A  — Confirmations, stock status
```

### Typography
- **Display/headings**: `font-serif` (Cormorant) — min 20px. Below 20px use Montserrat.
- **Body/UI**: `font-sans` (Montserrat)
- **Editorial/quotes**: `font-serif italic`
- **Type scale**: 14 / 16 / 18 / 24 / 32 / 44 / 64px

### Anti-Patterns (DO NOT USE)
- No glassmorphism, gradient text, floating orbs, neural network animations
- No Inter, Roboto, Poppins, or system fonts
- No emoji icons in UI (use Lucide SVG icons)
- No `bg-primary`, `bg-secondary`, `bg-accent` (old palette — removed)
- No `font-display` class (old Poppins ref — use `font-serif`)

## Frontend Component Architecture

### Shared UI (`frontend/src/components/ui/`)
- `Button` — primary (gold), secondary (forest outline), ghost, destructive
- `Card` — white bg, border, rounded-card, optional hover lift
- `Badge` — default, forest, gold, success, destructive, muted variants
- `Input` — label above, forest focus ring, error state
- `StarRating` — gold SVG stars with fractional fill
- `Modal` — overlay + slide-up, motion animated
- `Toast` — bottom-right, forest accent bar, auto-dismiss
- `Skeleton` / `SkeletonProductCard` / `SkeletonProductGrid` — ivory-gold shimmer
- `ProductCard` — hover lift, mobile-visible Add to Bag, wishlist heart, INR formatting
- `Divider` — default (border) or gold decorative

### Animation (`frontend/src/components/animations/`)
- `ScrollReveal` — viewport-triggered fade/slide (up, left, right)
- `StaggerChildren` / `StaggerItem` — staggered entrance
- `CartAnimationProvider` / `useCartAnimation` / `CartIconAnimated` — cart pulse

### Layout (`frontend/src/components/layout/`)
- `Header` — sticky, scroll-hide, dropdowns, gold underline active state
- `Footer` — forest green bg, 4 columns, newsletter
- `MobileDrawer` — slide-in from right
- `SearchOverlay` — full-width search with autocomplete
- `AdminSidebar` — forest bg, collapsible, gold active accent
- `ClientLayout` — conditionally renders header/footer (not for admin)

### Homepage Sections (`frontend/src/components/sections/`)
- `Hero` — editorial product showcase with floating cards + badges
- `TrustStrip` — 4 trust markers with gold icons
- `ShopByConcern` — concern filter chips + product grid
- `VaidyaPromo` — dark forest green AI features section
- `Testimonials` — 3 review cards with gold quotes

### Product (`frontend/src/components/product/`)
- `ImageGallery` — zoom, thumbnails, mobile swipe
- `ProductInfo` — breadcrumb, pricing, ingredients, quantity, trust strip
- `ProductTabs` — description/ingredients/how-to-use/reviews
- `StickyAddToBar` — mobile sticky bottom bar (IntersectionObserver)
- `PincodeCheck` — delivery estimate with city/state auto-fill
- `FrequentlyBought` — "Complete Your Routine" bundle section

### AI Vaidya Suite (`frontend/src/components/ai/`)
- `VaidyaBanner` — forest green header banner
- `ChatInterface` — user/vaidya message bubbles, typing indicator
- `ConcernGrid` — 6 health concern selection cards
- `UploadArea` — drag-and-drop with progress bar
- `AIResultCard` — structured results with disclaimer
- `AIDisclaimer` — per-response medical disclaimer

### Account (`frontend/src/components/account/`)
- `AccountSidebar` — nav with gold active accent
- `OrderTimeline` — vertical timeline with gold completed dots

### Cart/Checkout (`frontend/src/components/cart/`, `checkout/`)
- `CartItem` — animated remove, quantity controls
- `OrderSummary` — subtotal, coupon, trust icons
- `StepIndicator` — 3-step with gold pulse on active
- `AddressStep` — pincode-first with auto-fill
- `PaymentStep` — UPI, Card, Wallets, COD, Net Banking

## Quick Start

```bash
npm run install-all     # Install all deps
npm run backend:dev     # Start backend (localhost:4000)
npm run frontend:dev    # Start frontend (localhost:3000)
npm run db:migrate      # Run Prisma migrations
npm run db:seed         # Seed database
npm run db:generate     # Generate Prisma client
```

For local dev with production data:
```bash
# frontend/.env.local
BACKEND_URL=https://welnaceuticals-production-25a8.up.railway.app
NEXT_PUBLIC_API_URL=https://welnaceuticals-production-25a8.up.railway.app/api/v1
```

## Deployment (Railway)

### Services
- **Frontend project**: `welnaceuticals-frontend` (ID: `ca518dcd-eac0-4c8e-ae2d-8950d3df8f6b`)
  - Service ID: `c868ddbd-ca88-4d03-a295-5f29c2cce0e5`
  - Environment: `be9f0571-cf9b-4bb2-866b-d76b7c8026d7` (production)
  - URL: `https://welnaceuticals-production.up.railway.app`
  - Root directory: `/frontend`
- **Backend project**: `welnaceuticals-backend` (ID: `083e36f4-59d2-41d4-8573-1b78457f03d8`)
  - Service ID: `32f6c556-377e-4186-b98d-62709dbf2a95`
  - Environment: `d0add3ec-61cf-47a0-be56-1ecc9306b3ac` (production)
  - URL: `https://welnaceuticals-production-25a8.up.railway.app`
- **Database project**: `Database` (ID: `ea1475e7-0a3f-427b-bc4a-ac008d0d2ba8`)

### Custom Domain: saroni.life
- **Status**: DNS CNAME update pending
- `www.saroni.life` → CNAME must point to `yq3ernzm.up.railway.app` (GoDaddy DNS)
- `saroni.life` (root) → needs CNAME/A record to `7sd9fxvf.up.railway.app`
- Domain is registered on **GoDaddy**

### Railway Environment Variables

**Frontend (on Railway):**
- `NEXT_PUBLIC_API_URL` = backend Railway URL + `/api/v1`
- `NEXT_PUBLIC_APP_NAME` = `Saroni`
- `NEXT_PUBLIC_SITE_URL` = `https://www.saroni.life`
- `BACKEND_URL` = backend Railway URL (for Next.js rewrites/proxy)

**Backend (on Railway):**
- `DATABASE_URL` = Railway PostgreSQL connection
- `ANTHROPIC_API_KEY` = set
- `FIREBASE_PROJECT_ID` = `welnaceuticals-92c7e`
- `FIREBASE_SERVICE_ACCOUNT` = full JSON service account
- `CLOUDINARY_CLOUD_NAME` = `dca1s6qsf`
- `CLOUDINARY_API_KEY` = set
- `CLOUDINARY_API_SECRET` = set
- `JWT_SECRET`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` = set
- `CORS_ORIGINS` = `https://saroni.life,https://www.saroni.life,https://welnaceuticals.in,...`
- `FRONTEND_URL` = `https://saroni.life`

## API Routes (`/api/v1`)

### Auth & Users
- `POST /auth/login`, `/auth/register`, `/auth/refresh`
- `GET/PATCH /users/profile`

### Products & Catalog
- `GET /products`, `GET /products/:id`
- `GET /categories`, `GET /categories/:slug`
- `POST /products/:id/reviews`

### Commerce
- `POST/GET/PATCH /cart`
- `POST /orders`, `GET /orders/:id`, `PATCH /orders/:id`
- `POST /payments/razorpay`

### AI Features (The Vaidya Suite)
- `POST /ai/chat` — Health consultation (Anthropic the assistant toolchain)
- `POST /diagnosis/analyze` — Skin Wisdom (skin analysis)
- `POST /medical/analyze-report` — Report Insights (medical reports)
- `POST /face-reading` — Facial Wellness Reading

### Admin (`/admin`)
- Auth: `/admin/auth/login`, `/admin/auth/forgot-password`
- CRUD: products, orders, categories, customers, inventory
- Management: returns, support tickets, analytics, settings, chat

### Other
- `/returns` — Return requests
- `/support` — Support tickets
- `/call-center` — Exotel/WATI/Knowlarity
- `/webhooks` — Razorpay callbacks
- `/billing` — GST invoicing

## Database Models (Prisma)

**Core**: User, Product, Category, Order, OrderItem, CartItem, Address
**Auth**: OAuthAccount, Session, OTP, MagicLink
**Product**: ProductImage, ProductVariant, Review
**Commerce**: WishlistItem, Coupon, OrderStatusHistory
**AI**: AIConversation, AIMessage
**Support**: SupportTicket, TicketMessage, ReturnRequest, ReturnItem
**System**: Notification, AuditLog, Setting

## Frontend Pages

### Customer
- `/` — Homepage (Hero, Trust Strip, Shop by Concern, Vaidya Promo, Testimonials)
- `/products`, `/products/[slug]` — Product listing & detail (with pincode check, sticky bar, bundles)
- `/cart`, `/checkout`, `/checkout/success` — Purchase flow (multi-step, pincode-first)
- `/auth/login`, `/auth/signup`, `/auth/forgot-password` — Split botanical layout
- `/account/profile`, `/account/addresses` — Account with sidebar nav
- `/orders`, `/orders/[id]` — Order list + timeline detail
- `/wishlist`, `/returns`, `/support` — User account features
- `/ai-consultant` — "Your Personal Vaidya" chat
- `/skin-diagnosis` — "Skin Wisdom" upload + analysis
- `/face-reading` — "Facial Wellness Reading"
- `/medical-reports` — "Report Insights"
- `/about` — Brand story (Saroni Wellness narrative)
- `/contact-us`, `/faq`, `/privacy`, `/terms`, `/returns-policy`, `/shipping-info`

### Admin (`/admin`)
- Dashboard (stat cards, revenue chart, low stock, AI engagement)
- Login, forgot-password
- Products (list, new, [id] edit), categories, inventory
- Orders, returns, customers, support, chat
- Analytics (LTV, cohorts, AI funnel), settings, credentials, integrations

## Key Architecture Notes

- Frontend proxies `/api/*` to backend via Next.js rewrites (`BACKEND_URL` env var)
- Backend CORS whitelist includes saroni.life, welnaceuticals.in, and Railway URLs
- Health check at `GET /health` on both services
- PHI data encrypted with AES-256 (HIPAA/GDPR)
- Rate limiting per endpoint type (auth: strict, AI: very strict, public: relaxed)
- Firebase multi-provider auth (SMS, Google, Apple, Email)
- Images: Cloudinary + local fallback
- Product images in `frontend/public/products/` for hero showcase

## GitHub

- Repo: `developer-sudhastar/welnaceuticals`
- Branch: `main`
- Auto-deploys to Railway on push to main

## Design Specs & Plans

- **Design spec**: `docs/superpowers/specs/2026-04-01-saroni-redesign-design.md`
- **Implementation plan**: `docs/superpowers/plans/2026-04-01-saroni-redesign-plan.md`
- **UI Pro Max skill**: `.claude/skills/ui-ux-pro-max/` (design system generator)
- **Design system output**: `design-system/saroni-wellness/MASTER.md`

## Pending Tasks

- [ ] Update GoDaddy DNS CNAME: `www` → `yq3ernzm.up.railway.app`
- [ ] Add root domain DNS: `@` → `7sd9fxvf.up.railway.app`
- [ ] Fix Railway backend deployment (currently returning 404)
- [ ] Push redesign to GitHub to trigger Railway auto-deploy
- [ ] Update `NEXT_PUBLIC_APP_NAME` to "Saroni" on Railway frontend
