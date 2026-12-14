# Arogya Guard

AI-powered healthcare information verification and daily lifestyle management platform built on the MERN stack (**MongoDB, Express.js, React 19 + Vite, Node.js**).

> **Educational Disclaimer:** Arogya Guard provides evidence-literacy tools, ingredient breakdowns, and wellness habit tracking for informational purposes only. It does not diagnose medical conditions, prescribe treatments or medications, or replace qualified clinical care.

---

## Key Features

- **AI Health Fact Checker (`/dashboard/fact-checker`):** Submit claims via text, public URL, image/screenshot (OCR via Tesseract.js), or short video (FFmpeg audio extraction + configurable speech-to-text). Queries trusted medical endpoints (PubMed, Europe PMC, Cochrane/WHO/ICMR/MoHFW/NICE reference retrieval) and validates LLM outputs strictly against retrieved evidence so citations are never fabricated.
- **Product & Skincare Ingredient Checker (`/dashboard/product-checker`):** Analyze ingredient lists or product label photos with formulation context, irritation considerations, allergen notes, and explicit reminders that ingredient names alone do not make an entire product universally safe or unsafe.
- **Health Conditions & Educational Library (`/conditions`, `/dashboard/conditions/:slug`):** Medically structured guides (PCOS/PCOD, Acne & Skin Health, Type 2 Diabetes, Thyroid Disorders, Hypertension, Iron Deficiency Anaemia) with review status, symptoms, risk factors, diagnostic context, references, and red-flag guidance.
- **Exercise Planner & Nutrition Guide (`/dashboard/exercise-planner`, `/dashboard/nutrition-guide`):** Daily/weekly movement routines with completion tracking and Indian/vegetarian/non-vegetarian/vegan balanced meal guides with allergy considerations.
- **Smart Reminders & Daily Challenges (`/dashboard/reminders`, `/dashboard/challenges`):** CRUD reminders with `.ics` calendar export, browser notification support, and streak-tracked habit challenges with achievement badges.
- **User Dashboard, Profile & Settings (`/dashboard`, `/dashboard/profile`, `/dashboard/settings`):** Live MongoDB overview metrics, 7-day activity chart, health preferences, password change, and password-confirmed account deletion.
- **Role-Based Admin Console (`/admin`):** Manage user activation/roles (without exposing private health records), conditions, articles, challenges, contact inquiries, AI error monitoring, and activity logs.

---

## Security Architecture

- **Authentication:** `bcryptjs` password hashing (cost factor 12) + JWT stored exclusively in `HttpOnly` cookies (never stored in `localStorage`).
- **CSRF & Origin Protection:** Double-submit `XSRF-TOKEN` / `X-CSRF-Token` validation and strict `CLIENT_URL` / `CORS_ORIGINS` verification for state-changing requests.
- **Input & NoSQL Injection Hardening:** Zod request validation schemas, recursive `$`-operator and prototype-key stripping (`sanitizeNoSqlInput`), and regex metacharacter escaping (`escapeRegex`).
- **Transport, Headers & Abuse Controls:** `helmet`, `express-rate-limit` (with `trust proxy` support for Render), `multer` MIME allowlists + 25 MB size limits, and secret redaction in logs.

---

## Project Structure

```text
HEALTHSAKHI-AI/
  frontend/                 # React 19 + Vite + Tailwind CSS v4 (Vercel target)
    src/
      components/           # Modular UI system & feature components
      context/              # AuthContext session & CSRF state
      hooks/                # Custom React hooks (useAuth)
      layouts/              # MainLayout, DashboardLayout, AdminLayout
      pages/                # Public, Dashboard, and Admin views
      services/             # Axios API client & domain service modules
      utils/                # Formatters & unconfigured-AI fallback samples
    vercel.json             # Vercel SPA rewrite & security headers
    .env.example
  backend/                  # Express.js + Mongoose REST API (Render target)
    config/                 # db.js, cors.js, validateEnv.js
    controllers/            # Route handlers
    middleware/             # auth, csrf, upload, error, validation
    models/                 # 12 Mongoose schemas with indexes & ownership
    routes/                 # Express routers
    seeders/                # healthContentSeeder.js, adminSeeder.js
    services/               # AI, OCR, media/STT, evidence retrieval, Cloudinary, email
    utils/                  # ApiError, asyncHandler, logger, sanitize, token
    uploads/                # Ephemeral local upload folder (use Cloudinary in prod)
    .env.example
    server.js
  render.yaml               # Render Web Service blueprint
  package.json              # Workspace scripts
  .gitignore
```

---

## Prerequisites

- **Node.js** `v18+` (verified on Node `v24.15.0`) and **npm**
- **MongoDB** `6+` locally (`mongodb://127.0.0.1:27017/healthsakhi_ai`) or a **MongoDB Atlas** cluster
- Optional external services:
  - OpenAI (or OpenAI-compatible) API key for live AI Fact Checker, Product Checker, and Whisper STT
  - Cloudinary account for persistent cloud media storage (local disk fallback is active when unset)
  - SMTP server credentials for forgot-password email delivery
  - `ffmpeg` / `ffprobe` on `PATH` for server-side video audio extraction

---

## Local Installation & Setup

1. **Install dependencies:**
   ```bash
   cd HEALTHSAKHI-AI
   npm run install:all
   ```

2. **Create environment files:**
   - Copy `backend/.env.example` to `backend/.env` and set strong random values for `JWT_SECRET` and `COOKIE_SECRET` plus `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
   - Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=http://localhost:5000/api`).

3. **Seed educational content and initial admin user:**
   ```bash
   npm --prefix backend run seed
   npm --prefix backend run seed:admin
   ```

4. **Run locally:**
   ```bash
   # Both frontend (5173) and backend (5000)
   npm run dev

   # Or individually:
   npm run dev:backend
   npm run dev:frontend
   ```

5. **Build frontend for production:**
   ```bash
   npm run build
   ```

6. **Verify API health:**
   - Open `http://localhost:5000/api/health-check` — confirms API status, MongoDB connectivity, and active feature flags (`aiConfigured`, `smtpConfigured`, `cloudinaryConfigured`).

---

## Production Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free or dedicated **MongoDB Atlas** cluster.
2. Under **Database Access**, create a database user with `readWrite` privileges on the `healthsakhi_ai` database.
3. Under **Network Access**, allow connections from your Render outbound IPs (or `0.0.0.0/0` only if dynamic IPs are required with strong database credentials).
4. Copy the SRV connection string into Render's `MONGO_URI` variable:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/healthsakhi_ai?retryWrites=true&w=majority
   ```
5. Run the one-time seed commands against your Atlas URI before opening traffic:
   ```bash
   MONGO_URI="<atlas-uri>" npm --prefix backend run seed
   MONGO_URI="<atlas-uri>" ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="<strong-password>" npm --prefix backend run seed:admin
   ```

### 2. Backend — Render
You can deploy automatically via [`render.yaml`](./render.yaml) (Blueprint) or manually create a **Web Service**:
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health-check`
- **Required Production Environment Variables:**
  - `NODE_ENV=production`
  - `MONGO_URI=<MongoDB Atlas SRV URI>`
  - `JWT_SECRET=<at least 32 random chars>`
  - `COOKIE_SECRET=<at least 32 random chars>`
  - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
  - `CORS_ORIGINS=https://<your-custom-domain>` *(optional comma-separated list)*
  - `COOKIE_SAME_SITE=none` *(required for HttpOnly auth cookies across separate Vercel frontend & Render backend domains)*
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(recommended on Render because local filesystem storage is ephemeral)*
  - `ENABLE_AI_FEATURES=true`, `OPENAI_API_KEY`, `OPENAI_MODEL=gpt-4o-mini` *(to enable live AI modules)*
  - `ENABLE_DEMO_MODE=false`
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` *(to enable password-reset emails)*

### 3. Frontend — Vercel
1. Import the repository into **Vercel** and set **Root Directory** to `frontend`.
2. [`frontend/vercel.json`](./frontend/vercel.json) configures Vite output (`dist`), SPA fallback rewrites for React Router routes, and security headers automatically.
3. Configure Vercel Environment Variables:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
   - `VITE_APP_NAME=Arogya Guard`
4. After deploying Vercel, update Render's `CLIENT_URL` to match the exact Vercel HTTPS origin (`https://...`) without a trailing slash so CORS and CSRF origin checks align.

---

## License & Security Notes

- Never commit `.env` files or API keys (`.gitignore` excludes `.env`, `node_modules/`, `dist/`, and uploaded binaries).
- When `ENABLE_AI_FEATURES=false` or `OPENAI_API_KEY` is blank, AI analysis endpoints fail honestly with HTTP `503 AI_NOT_CONFIGURED` instead of fabricating medical results or citations.
