# 🌿 SARONI WELLNESS (Welnaceuticals)

Premium Ayurvedic healthcare e-commerce platform — **Saroni design edition**.
The storefront now carries the Saroni design system AI design system (Fraunces + Inter, forest/ivory/champagne palette, organic shapes, botanical SVG graphics) while every backend integration, page and feature of the original Saroni project is preserved.

---

## 📁 Project structure

```
├── backend/        Express.js API (Node 20, Prisma 5, PostgreSQL)
├── frontend/       Next.js 14 storefront (App Router) — Saroni design
├── mobile/         React Native apps (customer-app, erp-app) — unchanged
├── docs/           All project documentation (see index below)
├── scripts/        Repo-level helper scripts (image installer)
├── docker-compose.yml   Local PostgreSQL 15
├── start.sh / start-dev.ps1 / start-local.ps1
└── saroni_wellness_logo new UP.png
```

## 🚀 Run it locally (full stack)

### 0. Prerequisites
- Node.js **20+** (Node 22/24 works)
- Docker (for the bundled PostgreSQL) **or** any PostgreSQL 14+ you can point `DATABASE_URL` at
- Ports: backend `4000`, frontend `3000`

### 1. Install dependencies
```bash
npm run install-all          # = npm install in backend/ and frontend/
```

### 2. Database
```bash
npm run db:up                # docker compose up -d postgres  (port 5432)
cd backend
npx prisma generate          # Prisma client
npx prisma db push           # create/update schema (safe, no migrations needed)
node src/seeders/admin-user.seed.js        # admin account
node src/seeders/ebnl-products.seed.js     # 38 real EBNL products + 8 categories (idempotent upserts)
```
`backend/.env` already contains a `DATABASE_URL`. To use the local Docker Postgres instead, set:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/welnaceuticals
```
(env var wins over the .env value — no file edits needed).

### 3. Start the servers (two terminals)
```bash
# Terminal 1 — backend API on :4000
cd backend && npm run dev

# Terminal 2 — frontend on :3000
cd frontend && BACKEND_URL=http://localhost:4000 npm run dev
```
Windows users can just run `start-dev.ps1` (starts Docker Postgres + both servers).

### 4. Open
- Storefront: http://localhost:3000
- Admin: http://localhost:3000/admin/login (credentials printed by the admin seeder)
- API health: http://localhost:4000/api/v1/products?limit=1

### Production build check
```bash
cd frontend && npm run build && npm start
```

## 🖼️ Add the real product packaging images

The seeded products reference `frontend/public/products/<slug>.jpg`. Twelve packaging files live in the Google Drive folder `18q2qB8phntNLmWPh1pcHFGd-9VIEidZV`. Install them with:

```bash
node scripts/install-product-images.mjs
```

(The script maps Drive files → DB slugs; ambiguous ones are parked in `frontend/public/products/unmatched/`.)
Until the files exist the site shows a branded SVG placeholder pack — never a broken image. You can also upload photos per product in **Admin → Products**. Full guide: `docs/assets/GRAPHIC_REPLACEMENT_GUIDE.md`.

## 📚 Documentation index

| Doc | What it covers |
|---|---|
| `docs/PROJECT_AUDIT.md` | Phase-1 audit of both ZIPs, broken-state findings, preservation checklist |
| `docs/design/SARONI_DESIGN_REFERENCE.md` | Token-exact reference analysis + component mapping table |
| `docs/design/DESIGN_SYSTEM.md` | Colors, type, buttons, fields, shapes, motion, components |
| `docs/design/pages/PAGE_ARCHITECTURE.md` | Per-page design docs (home/shop/product/categories/admin…) |
| `docs/assets/ASSET_INVENTORY.md` | Every asset: reused / generated / pending |
| `docs/assets/GRAPHIC_REPLACEMENT_GUIDE.md` | Exact replacement steps + Drive→slug mapping |
| `docs/assets/FINAL_MISSING_GRAPHICS_REPORT.md` | The final shortlist of graphics still needed |
| `docs/implementation/PAGE_COMPLETION_MATRIX.md` | Route-by-route completion audit incl. backend gaps |
| `docs/QA-REPORT.md` | Visual + functional QA results, tested viewports, known limitations |
| `docs/API.md`, `docs/DATABASE.md`, `docs/DEPLOYMENT.md` | Original backend docs (still valid) |

## 🧱 Tech stack

| Layer | Technology |
|---|---|
| Database | PostgreSQL 15 |
| Backend | Node.js 20 + Express.js 4 + Prisma 5 |
| Frontend | Next.js 14 (App Router) + Tailwind 3 + Fraunces/Inter variable fonts |
| Mobile | React Native CLI 0.73 (customer + ERP apps) |
| Payments | Razorpay + Eazebuzz |
| Communications | MSG91 + WATI |
| AI | Anthropic the assistant toolchain (Healthzen AI tools) |

## 🎨 Design system (Saroni)

- Palette: Forest `#103B2F` · Botanical `#245C45` · Ivory `#F7F2E7` · Champagne `#D8B978` · Lavender · Mint · Rose · Turmeric · Terracotta · Teal
- Type: Fraunces Variable (display serif, optical-size axis) + Inter Variable (UI) — self-hosted via `@fontsource-variable/*`
- Signature: organic SVG clip-path shapes, liquid morphing product backdrops, wave section dividers, scroll-reveal + parallax motion engine (reduced-motion safe), botanical field-guide illustrations
- Full details: `docs/design/DESIGN_SYSTEM.md`

## ⚠️ Known gaps (documented, non-blocking)

1. `/api/v1/contact` is not mounted in the backend — the contact form shows an honest error until a public contact route exists.
2. No newsletter-subscriber endpoint — the footer form posts to `support/contact` (auth-gated) and says so.
3. Product packaging photography pending (see install script above).
4. Product images referenced in the DB (`/products/<slug>.jpg`) render the placeholder pack until files are supplied.

---

# OPERATIONS GUIDE (updated 2026-12-02)

## Environment & secrets
Copy `backend/.env.example` → `backend/.env`; required: `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` (generate with `openssl rand -hex 48`). Optional integrations degrade honestly (503) when unset: GoKwik, Shiprocket, Cloudinary, Gemini, Firebase. `.env` is gitignored — never commit real secrets.

## Database
`npx prisma db push && npx prisma generate` (additive changes only in this pass: Shipment, Campaign, FloatingVideoAd). `postinstall` regenerates the client.

## Run
Backend: `npm run dev` (stable nodemon config — ignores uploads/logs/generated) · Frontend+Admin: `npm run dev` (admin at `/admin`).

## Tests
`node scripts/api_integration_test.mjs http://localhost:4000` — 36 assertions. The auth rate limiter (10/15min) is genuine: space out consecutive full runs.

## Integrations
- **GoKwik (primary checkout):** contract values into `GOKWIK_*`; webhook `POST /api/v1/payments/gokwik/webhook` (HMAC-verified, idempotent, amount-checked; sole payment authority). Razorpay retired from the active flow.
- **Shiprocket (primary delivery):** `SHIPROCKET_*`; webhook `POST /webhooks/shiprocket/webhook` (token-verified, out-of-order safe). Admin → Shipments for fulfillment; customer tracking is ownership-checked.
- **Cloudinary:** media library + campaign graphics + floating video ads; signed uploads server-side only.
- **Promotions:** Admin → Marketing & Promotions (campaign builder with live preview, scheduling, page/device targeting, publish/pause — storefront updates without deploys via PromotionalSlot components).

## Security notes
Rotate any credential that ever appeared in logs or shared archives (previous session reports exposed admin + QA passwords). Webhook secrets use timing-safe comparison. See `docs/audit/SECURITY_AUDIT.md`.
# Saroni
