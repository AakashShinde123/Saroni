# DEPLOYMENT GUIDE

## Welnaceuticals

---

## Architecture Overview

```
                    ┌─────────────────────┐
                    │   welnaceuticals.in  │
                    │   (Custom Domain)    │
                    └─────────┬───────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
    ┌─────────▼─────────┐         ┌──────────▼──────────┐
    │     Frontend       │         │      Backend         │
    │  (Next.js 14)      │────────▶│  (Express.js)        │
    │  Railway Service   │  /api/* │  Railway Service     │
    │  Port: 3000        │         │  Port: 4000          │
    └────────────────────┘         └──────────┬───────────┘
                                              │
                                   ┌──────────▼──────────┐
                                   │    PostgreSQL 15     │
                                   │  Railway Database    │
                                   └─────────────────────┘
```

---

## Railway Deployment (Recommended)

### Prerequisites

- GitHub account with the repository pushed
- Railway account (sign up at railway.app)
- Domain name (welnaceuticals.in) with DNS access

### Step 1: Push Code to GitHub

```bash
git add .
git commit -m "Production deployment"
git push -u origin main
```

### Step 2: Create Railway Project

1. Go to [railway.app](https://railway.app) and sign in
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select the `welnaceuticals` repository

### Step 3: Add PostgreSQL Database

1. In your Railway project, click **"New"** → **"Database"** → **"PostgreSQL"**
2. Railway auto-provisions the database
3. Note the `DATABASE_URL` from the **Variables** tab (you'll need it for backend)

### Step 4: Deploy Backend Service

1. Click **"New"** → **"GitHub Repo"** → Select the same repo
2. Go to **Settings** → Set **Root Directory** to: `backend`
3. Go to **Variables** tab and add:

```env
# Required
NODE_ENV=production
PORT=4000
API_VERSION=v1
DATABASE_URL=${{Postgres.DATABASE_URL}}
APP_URL=https://api.welnaceuticals.in
FRONTEND_URL=https://welnaceuticals.in

# Security (GENERATE STRONG RANDOM STRINGS - use: openssl rand -hex 32)
JWT_ACCESS_SECRET=<generate-64-char-secret>
JWT_REFRESH_SECRET=<generate-64-char-secret>
COOKIE_SECRET=<generate-32-char-secret>
PHI_ENCRYPTION_KEY=<generate-32-char-secret>
PHI_HASH_SALT=<generate-32-char-secret>

# CORS
CORS_ORIGINS=https://welnaceuticals.in,https://www.welnaceuticals.in

# Razorpay (Live keys)
RAZORPAY_KEY_ID=<your-live-key>
RAZORPAY_KEY_SECRET=<your-live-secret>
RAZORPAY_WEBHOOK_SECRET=<your-webhook-secret>

# Anthropic AI
ANTHROPIC_API_KEY=<your-key>

# MSG91 (if using SMS)
MSG91_AUTH_KEY=<your-key>
MSG91_SENDER_ID=WELNAC

# Sentry (optional but recommended)
SENTRY_DSN=<your-sentry-dsn>
```

4. Railway will auto-deploy from the `backend/railway.toml` config

### Step 5: Deploy Frontend Service

1. Click **"New"** → **"GitHub Repo"** → Select the same repo
2. Go to **Settings** → Set **Root Directory** to: `frontend`
3. Go to **Variables** tab and add:

```env
# Backend URL for API proxy (use Railway's internal networking)
BACKEND_URL=http://<backend-service-name>.railway.internal:4000

# Public variables (exposed to browser)
NEXT_PUBLIC_API_URL=/api/v1
NEXT_PUBLIC_APP_NAME=Welnaceuticals
NEXT_PUBLIC_RAZORPAY_KEY_ID=<your-live-razorpay-key>
```

**Important**: `BACKEND_URL` should use Railway's internal networking URL for the backend service. Find this in the backend service's **Settings** → **Networking** section.

### Step 6: Run Database Migrations

Option A - Using Railway CLI:
```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway link

# Run migrations
railway run -s backend npx prisma migrate deploy
railway run -s backend npx prisma db seed
```

Option B - Using Railway's shell:
1. Go to backend service in Railway dashboard
2. Click the **"..."** menu → **"Shell"**
3. Run:
```bash
npx prisma migrate deploy
npx prisma db seed
```

### Step 7: Configure Custom Domains

1. **Backend Service:**
   - Go to Settings → Networking → Custom Domain
   - Add: `api.welnaceuticals.in`
   - Railway provides CNAME record → Add to DNS

2. **Frontend Service:**
   - Go to Settings → Networking → Custom Domain
   - Add: `welnaceuticals.in` and `www.welnaceuticals.in`
   - Railway provides CNAME record → Add to DNS

3. **DNS Configuration** (at your domain registrar):

| Type  | Name | Value                                |
|-------|------|--------------------------------------|
| CNAME | api  | `<backend>.up.railway.app`           |
| CNAME | @    | `<frontend>.up.railway.app`          |
| CNAME | www  | `<frontend>.up.railway.app`          |

Railway automatically provisions SSL certificates.

### Step 8: Verify Deployment

```bash
# Check backend health
curl https://api.welnaceuticals.in/health

# Check frontend
curl -I https://welnaceuticals.in
```

---

## Third-Party Services Setup

### Razorpay (Payments)

1. Sign up at [razorpay.com](https://razorpay.com)
2. Complete KYC verification
3. Switch to **Live Mode** and get API Keys
4. Set webhook URL: `https://api.welnaceuticals.in/webhooks/razorpay`
5. Enable events: `payment.captured`, `payment.failed`, `refund.created`

### MSG91 (SMS/Email)

1. Sign up at [msg91.com](https://msg91.com)
2. Complete KYC verification
3. Create SMS templates with DLT registration
4. Get Auth Key from Settings

### WATI (WhatsApp Business)

1. Sign up at [wati.io](https://wati.io)
2. Connect WhatsApp Business number
3. Create message templates:
   - `otp_verification`
   - `order_confirmation`
   - `order_shipped`
   - `order_delivered`
4. Get API URL and Key

### Anthropic (AI Features)

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create API key
3. Set usage limits to control costs

### Sentry (Error Monitoring)

1. Sign up at [sentry.io](https://sentry.io)
2. Create a Node.js project
3. Copy the DSN to `SENTRY_DSN` env var

---

## Admin Access

After running database seed:
- **Email**: admin@welnaceuticals.in
- **Password**: Admin@123

**IMPORTANT: Change the admin password immediately after first login!**

Admin panel: `https://welnaceuticals.in/admin`

---

## Post-Deployment Checklist

- [ ] Backend `/health` endpoint returns healthy
- [ ] Frontend loads at custom domain
- [ ] SSL certificates are active (HTTPS)
- [ ] Admin can log in and access dashboard
- [ ] Products are visible on the storefront
- [ ] Payment flow works (use Razorpay test mode first)
- [ ] SMS/Email notifications work
- [ ] AI Consultant responds
- [ ] WhatsApp widget functions
- [ ] CORS is not blocking API calls
- [ ] Error monitoring (Sentry) captures events
- [ ] Admin password has been changed from default

---

## Monitoring & Maintenance

- **Logs**: Railway provides real-time logs in the dashboard
- **Health**: Monitor `https://api.welnaceuticals.in/health`
- **Errors**: Sentry dashboard for error tracking
- **Database**: Use `railway run npx prisma studio` for visual DB access
- **Scaling**: Adjust replicas in Railway dashboard as traffic grows

---

## Estimated Monthly Costs

| Service      | Cost/Month  |
|------------- |-------------|
| Backend      | $5-20       |
| Frontend     | $5-15       |
| PostgreSQL   | $5-10       |
| **Total**    | **$15-45**  |

Railway offers $5 free credit monthly on the Hobby plan ($5/month).

---

## Troubleshooting

### Build Fails
- Check that `Root Directory` is set correctly (`backend` or `frontend`)
- Verify Node.js 20+ is being used
- Check Railway build logs for specific errors

### Database Connection Errors
- Ensure `DATABASE_URL` references the Railway Postgres service
- Use `${{Postgres.DATABASE_URL}}` syntax for Railway variable references

### CORS Errors
- Verify `CORS_ORIGINS` in backend includes your frontend domain
- Ensure both `https://welnaceuticals.in` and `https://www.welnaceuticals.in` are listed

### API Calls Failing
- Check `BACKEND_URL` in frontend points to backend's internal Railway URL
- Verify the backend service is running and healthy

---

## Support

- **Email**: admin@welnaceuticals.in
- **Organization**: Saroni Wellness
