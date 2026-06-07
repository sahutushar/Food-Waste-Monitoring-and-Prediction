# 🍽️ FoodSense AI — Food Waste Monitoring & Prediction System

> An enterprise-grade, AI-powered full-stack platform for tracking, analyzing, and predicting food waste in real-time. Built for restaurants, canteens, and food service operations.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [ML Service & Models](#ml-service--models)
- [Authentication & Authorization](#authentication--authorization)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Deployment](#deployment)
- [Features at a Glance](#features-at-a-glance)

---

## Project Overview

FoodSense AI is a dual-portal web application that enables food staff to log daily food data (prepared, sold, waste quantities) and uses deep learning to predict next-day demand and waste. Admins get a system-wide analytics panel, and users get a personal dashboard with charts, AI predictions, waste goals, streaks, and a rule-based chatbot assistant.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR/CSR UI, routing, API routes |
| Styling | Tailwind CSS + shadcn/ui + Radix UI | Component library & design system |
| Charts | Recharts | Dashboard analytics visualizations |
| Auth (Users) | Clerk | JWT-based user authentication & role metadata |
| Auth (Admins) | bcryptjs + HTTP-only cookie session | Separate credential-based admin auth |
| Database | Neon DB (Serverless PostgreSQL) | Cloud-hosted relational database |
| ORM | Drizzle ORM | Type-safe schema, queries, migrations |
| Email Alerts | Resend | Transactional waste alert emails |
| ML Service | Python FastAPI + Uvicorn | Prediction & vision inference server |
| LSTM Model | TensorFlow / Keras | Demand & waste sequence prediction |
| Vision Model | MobileNetV2 (TensorFlow) | Food classification across 34 categories |
| Data Processing | NumPy, Pandas, scikit-learn, joblib | Feature engineering & model scalers |
| PWA | @ducanh2912/next-pwa + Workbox | Offline support & installable app |
| Containerization | Docker | ML service packaging for deployment |
| Input Validation | Zod | Schema validation on API inputs |
| State Toasts | Sonner | Toast notification system |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT BROWSER                             │
│                                                                     │
│   ┌─────────────────────┐        ┌─────────────────────────────┐   │
│   │    User Dashboard   │        │       Admin Panel           │   │
│   │  /dashboard/*       │        │       /admin/*              │   │
│   │                     │        │                             │   │
│   │  - Food Log Form    │        │  - System Analytics         │   │
│   │  - Waste Charts     │        │  - All User Logs            │   │
│   │  - Waste Goal       │        │  - Predictions View         │   │
│   │  - Day Streak       │        │  - Computer Vision          │   │
│   │  - Predict Page     │        │  - AI Chatbot               │   │
│   │  - Vision Page      │        │  - Settings / CSV Export    │   │
│   │  - AI Chatbot       │        │  - User Management          │   │
│   └──────────┬──────────┘        └──────────────┬──────────────┘   │
└──────────────┼────────────────────────────────────┼────────────────┘
               │  HTTPS                             │  HTTPS
               ▼                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      NEXT.JS 14 SERVER (Vercel)                     │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                      Middleware Layer                        │   │
│  │  - Clerk auth enforcement for /dashboard/*                  │   │
│  │  - Cookie-based session check for /admin/*                  │   │
│  │  - Public routes: /, /sign-in, /sign-up, /admin-auth/*      │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                        API Routes                            │  │
│  │                                                              │  │
│  │  /api/food-data       → CRUD food logs (Clerk-protected)     │  │
│  │  /api/food-data/[id]  → Update / Delete single log           │  │
│  │  /api/predict         → Calls ML service, saves prediction   │  │
│  │  /api/predictions     → Fetch prediction history             │  │
│  │  /api/alerts          → Send Resend email alert              │  │
│  │  /api/vision          → Proxy to ML vision, save CV scan     │  │
│  │  /api/chat            → Rule-based chatbot with user context │  │
│  │  /api/waste-goal      → GET/POST user waste % target         │  │
│  │  /api/ml-health       → Proxy ML service health check        │  │
│  │  /api/set-role        → Assign Clerk role metadata           │  │
│  │  /api/cv-scans        → Fetch CV scan history                │  │
│  │  /api/admin/login     → Validate credentials, set cookie     │  │
│  │  /api/admin/register  → Hash password, insert adminUsers     │  │
│  │  /api/admin/logout    → Clear admin_session cookie           │  │
│  │  /api/admin/me        → Return current admin profile         │  │
│  │  /api/admin/settings  → Read/Write systemSettings table      │  │
│  │  /api/admin/reset     → Purge all food logs & predictions    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────┐   ┌──────────────────┐   ┌────────────────────┐ │
│  │  Drizzle ORM │   │  ml-client.ts    │   │   email.ts         │ │
│  │  (type-safe  │   │  (SSRF-safe      │   │  (Resend SDK,      │ │
│  │   queries)   │   │   fetch wrapper) │   │   threshold check) │ │
│  └──────┬───────┘   └────────┬─────────┘   └────────────────────┘ │
└─────────┼────────────────────┼────────────────────────────────────-┘
          │                    │
          ▼                    ▼
┌──────────────────┐  ┌────────────────────────────────────────────┐
│   Neon DB        │  │         Python FastAPI ML Service           │
│   (Serverless    │  │         (Docker / Render, port 8000)        │
│    PostgreSQL)   │  │                                             │
│                  │  │  POST /predict       → LSTM demand+waste    │
│  Tables:         │  │  POST /predict/batch → Multi-item forecast  │
│  - users         │  │  POST /detect-waste  → MobileNetV2 vision   │
│  - admin_users   │  │  POST /feedback      → Append real logs CSV │
│  - food_logs     │  │  GET  /health        → Model status check   │
│  - predictions   │  │  GET  /model/info    → LSTM + vision meta   │
│  - cv_scans      │  │                                             │
│  - waste_goals   │  │  Models loaded:                             │
│  - system_       │  │  - lstm_model.keras    (demand LSTM)        │
│    settings      │  │  - waste_model.keras   (waste LSTM)         │
│                  │  │  - vision_model.keras  (MobileNetV2)        │
│                  │  │  - scaler_X/Y.pkl      (demand scalers)     │
│                  │  │  - waste_scaler_X/Y.pkl(waste scalers)      │
│                  │  │  - metadata.json       (MAE, MAPE, stats)   │
│                  │  │  - vision_metadata.json(classes, waste_map) │
└──────────────────┘  └────────────────────────────────────────────┘
```

---

## Application Workflow

### User Flow (Staff)

```
Sign Up / Sign In (Clerk)
        │
        ▼
   /dashboard  ──────────────────────────────────────────────────┐
        │                                                         │
        ├── Add Food Log                                          │
        │      │                                                  │
        │      ▼                                                  │
        │   POST /api/food-data                                   │
        │      │  ├── Validate (Zod schema)                       │
        │      │  ├── Upsert user in DB                           │
        │      │  ├── Insert food_logs row                        │
        │      │  ├── [Background] Send email alert if waste > 0  │
        │      │  └── [Background] POST /feedback to ML service   │
        │      │                                                  │
        ├── View Analytics Dashboard                              │
        │      └── Charts: Prepared vs Sold vs Waste (14 days)   │
        │          Stats: Total Prepared, Sold, Waste, Rate       │
        │          Waste Goal + Progress Bar                      │
        │          Daily Streak tracker                           │
        │          Most Wasted Item leaderboard                   │
        │          Smart Suggestion (rolling average)             │
        │                                                         │
        ├── Predict Waste  →  /dashboard/predict                  │
        │      │                                                  │
        │      ▼                                                  │
        │   POST /api/predict                                     │
        │      │  ├── Forward logs → POST /predict (ML service)   │
        │      │  ├── LSTM runs: demand model + waste model       │
        │      │  ├── Falls back to EMA if <4 records             │
        │      │  ├── Save prediction to DB                       │
        │      │  └── Return: demand, waste%, confidence,         │
        │      │              recommendation, modelUsed           │
        │      │                                                  │
        ├── Computer Vision  →  /dashboard/vision                 │
        │      │                                                  │
        │      ▼                                                  │
        │   Upload/Capture image → POST /api/vision               │
        │      │  ├── Forward base64 → POST /detect-waste (ML)    │
        │      │  ├── MobileNetV2 classifies food (34 classes)    │
        │      │  ├── Returns waste level, range, recommendation  │
        │      │  └── Save cv_scans row to DB                     │
        │                                                         │
        └── AI Chatbot  →  /dashboard/chatbot                     │
               │                                                  │
               ▼                                                  │
           POST /api/chat                                         │
               ├── Fetch user's food logs from DB                 │
               ├── Compute waste rate, top wasted items           │
               └── Rule-based response engine (keyword matching)  │
                   Topics: waste rate, tips, predictions,         │
                           alerts, vision, trends                 │
```

### Admin Flow

```
/admin-auth/login  (email + password)
        │
        ▼
  POST /api/admin/login
        │  ├── Lookup adminUsers table
        │  ├── bcrypt.compare(password, hash)
        │  └── Set HTTP-only admin_session cookie
        │
        ▼
   /admin  (all routes protected by cookie check in middleware)
        │
        ├── Overview  →  System-wide stats (all users' logs)
        │      - Total Users, Logs, Waste, Waste Rate
        │      - Most Wasted Item, Peak Waste Day, Top Waster User
        │      - Charts: Waste & Prepared trends (last 14 logs)
        │      - Top Items pie/bar chart
        │      - Recent Predictions table
        │      - CSV Export button
        │
        ├── History Logs  →  Full log table (all users) with filters
        │
        ├── Predict Waste  →  Same LSTM prediction flow (admin view)
        │
        ├── Computer Vision  →  Same MobileNetV2 flow (admin view)
        │
        ├── AI Chatbot  →  Same chat API (admin role context)
        │
        ├── Users  →  Registered user list
        │
        └── Settings  →  Read/write systemSettings table
               - Waste alert threshold
               - Reset: DELETE all food_logs + predictions
```

---

## Database Schema

```
users
├── id            (serial PK)
├── clerkId       (text, unique)       — Clerk user ID
├── role          (text, default=user) — 'user' | 'admin'
└── createdAt

admin_users
├── id            (serial PK)
├── name          (text)
├── email         (text, unique)
├── passwordHash  (text)              — bcrypt hashed
├── lastLogin     (timestamp)
└── createdAt

food_logs
├── id                (serial PK)
├── date              (date)
├── foodItem          (text)
├── preparedQuantity  (decimal 10,2)
├── soldQuantity      (decimal 10,2)
├── wasteQuantity     (decimal 10,2)
├── userId            (FK → users.id)
└── createdAt

predictions
├── id                (serial PK)
├── date              (date)
├── foodItem          (text)
├── predictedDemand   (decimal 10,2)
├── predictedWaste    (decimal 10,2)
└── createdAt

cv_scans
├── id              (serial PK)
├── userId          (FK → users.id)
├── foodType        (text)
├── wasteLevel      (text)           — 'Low' | 'Medium' | 'High'
├── confidence      (decimal 5,2)
├── avgWastePct     (integer)
├── recommendation  (text)
└── createdAt

waste_goals
├── id              (serial PK)
├── userId          (FK → users.id, unique)
├── targetWastePct  (decimal 5,2, default=15)
├── createdAt
└── updatedAt

system_settings
├── id        (serial PK)
├── key       (text, unique)
├── value     (text)
└── updatedAt
```

---

## API Reference

### User API (Clerk-protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/food-data` | Create food log, trigger email alert + ML feedback |
| GET | `/api/food-data` | Get all logs for authenticated user |
| PUT | `/api/food-data/[id]` | Update a single log |
| DELETE | `/api/food-data/[id]` | Delete a single log |
| POST | `/api/predict` | Run LSTM prediction via ML service, save result |
| GET | `/api/predictions` | Get prediction history |
| POST | `/api/alerts` | Send waste alert email via Resend |
| POST | `/api/vision` | Classify food image via MobileNetV2, save CV scan |
| POST | `/api/chat` | AI chatbot with user data context |
| GET/POST | `/api/waste-goal` | Get or update personal waste % target |
| GET | `/api/ml-health` | Check ML service status |
| GET | `/api/cv-scans` | Get computer vision scan history |

### Admin API (cookie-protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Validate credentials, issue session cookie |
| POST | `/api/admin/register` | Register new admin (bcrypt hash) |
| POST | `/api/admin/logout` | Clear session cookie |
| GET | `/api/admin/me` | Return current admin profile |
| GET/POST | `/api/admin/settings` | Read/write system settings |
| POST | `/api/admin/reset` | Purge all food logs and predictions |
| POST | `/api/admin/verify-secret` | Verify admin invite secret |

### ML Service API (FastAPI, port 8000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/predict` | LSTM demand + waste prediction (top item) |
| POST | `/predict/batch` | LSTM prediction for all items in dataset |
| POST | `/detect-waste` | MobileNetV2 food classification + waste profile |
| POST | `/feedback` | Append actual logs to real_logs.csv for retraining |
| GET | `/health` | LSTM + vision load status, accuracy metrics |
| GET | `/model/info` | Full model metadata (MAE, MAPE, classes, accuracy) |

---

## ML Service & Models

### LSTM Demand Prediction

The LSTM model uses a sliding window of the last 4 food records (SEQ_LEN=4) to predict next-day sold quantity (demand).

**Feature engineering per record:**
- soldQuantity (actual past demand)
- Approximate price (preparedQty × 1.2)
- Base price (approxPrice × 1.1)
- Discount amount and discount percentage
- Lag-1, Lag-2 sales values
- 3-day rolling average

**Prediction logic:**
1. Transform features with `scaler_X.pkl`, run `lstm_model.keras`
2. Inverse-transform output with `scaler_y.pkl`
3. Scale raw output by ratio against training distribution mean
4. Run `waste_model.keras` on 4-feature waste sequences
5. Blend LSTM waste ratio (50%) with historical waste ratio (50%)
6. Clip final waste ratio to [5%, 60%]
7. Fall back to Exponential Moving Average (EMA) if model not loaded or fewer than 4 records

**Model files (in `ml-service/model/`):**
```
lstm_model.keras       — demand prediction LSTM
waste_model.keras      — waste ratio LSTM
scaler_X.pkl           — input feature scaler (demand model)
scaler_y.pkl           — output scaler (demand model)
waste_scaler_X.pkl     — input feature scaler (waste model)
waste_scaler_y.pkl     — output scaler (waste model)
metadata.json          — MAE, MAPE, weekly_stats, training info
```

### MobileNetV2 Computer Vision

The vision model is a fine-tuned MobileNetV2 classifier (75.26% validation accuracy) trained on 34 Indian and international food categories using transfer learning.

**Inference flow:**
1. Accept base64 image (data URL or raw)
2. Resize to model's `img_size` (default 160×160), normalize to [0,1]
3. Run `vision_model.keras`, extract top-3 softmax predictions
4. Map top class to `waste_map` in `vision_metadata.json`
5. Return: foodType, confidence, wasteLevel, wasteRange, avgWastePct, recommendation, top3

**Supported food categories (34):** apple pie, baked potato, burger, butter naan, chai, chapati, cheesecake, chicken curry, chole bhature, crispy chicken, dal makhani, dhokla, donut, fried rice, fries, hot dog, ice cream, idli, jalebi, kaathi rolls, kadai paneer, kulfi, masala dosa, momos, omelette, paani puri, pakode, pav bhaji, pizza, samosa, sandwich, sushi, taco, taquito

**Model files:**
```
vision_model.keras      — MobileNetV2 classifier
vision_metadata.json    — class_names, num_classes, val_accuracy, waste_map
```

### Feedback Loop (Continuous Learning)

Every food log saved via `POST /api/food-data` triggers a background `POST /feedback` call to the ML service, which appends the actual data to `model/real_logs.csv`. This file can be used to retrain the LSTM on production data over time.

---

## Authentication & Authorization

```
Request
   │
   ▼
middleware.ts
   │
   ├── Public routes? (/, /sign-in, /sign-up, /admin-auth/*, /api/vision, /api/ml-health)
   │      └── Pass through
   │
   ├── Admin routes? (/admin/*, /api/admin/reset, /api/admin/me)
   │      ├── admin_session cookie present? → Pass through
   │      └── No cookie → Redirect to /admin-auth/login
   │
   └── All other routes (user dashboard, food-data API, predict, chat...)
          ├── Clerk userId present? → Pass through
          └── No session → Redirect to /sign-in
```

**User roles via Clerk publicMetadata:**
- `role: 'user'` — default staff role, accesses `/dashboard`
- `role: 'admin'` — Clerk admin, redirected to `/admin` on login

**Separate Admin system:**
- Admin credentials stored in `admin_users` table (bcrypt hashed passwords)
- On login: bcrypt.compare → set `admin_session` HTTP-only cookie
- No Clerk dependency for admin portal

---

## Project Structure

```
FoodMonitoringandPrediction/
│
├── app/                              # Next.js App Router
│   ├── page.tsx                      # Landing page (hero, features, pricing)
│   ├── layout.tsx                    # Root layout with Clerk + ThemeProvider
│   ├── globals.css                   # Tailwind global styles
│   │
│   ├── sign-in/ & sign-up/           # Clerk auth pages
│   ├── auth-redirect/                # Post-login role-based redirect
│   ├── make-admin/                   # Promote Clerk user to admin role
│   │
│   ├── dashboard/                    # User portal (Clerk-protected)
│   │   ├── page.tsx                  # Overview: stats, charts, logs table
│   │   ├── predict/page.tsx          # LSTM prediction UI
│   │   ├── vision/page.tsx           # Computer vision UI
│   │   ├── chatbot/page.tsx          # AI chatbot UI
│   │   ├── layout.tsx                # Dashboard shell with Sidebar
│   │   └── components/               # FoodLogForm, PredictionPanel, StatsCards, WasteChart
│   │
│   ├── admin/                        # Admin portal (cookie-protected)
│   │   ├── page.tsx                  # Admin overview with system-wide analytics
│   │   ├── history/page.tsx          # All users' food logs table
│   │   ├── predict/page.tsx          # LSTM prediction + history
│   │   ├── vision/page.tsx           # Computer vision (same as user)
│   │   ├── chatbot/page.tsx          # AI chatbot (admin context)
│   │   ├── users/page.tsx            # Registered users list
│   │   ├── settings/page.tsx         # System settings + reset
│   │   ├── layout.tsx                # Admin shell with Sidebar
│   │   └── components/               # AdminChart, AdminPredictChart, AdminTopItems, ExportCSV
│   │
│   ├── admin-auth/                   # Admin login & register pages
│   ├── admin-callback/               # Admin post-login redirect handler
│   │
│   └── api/                          # Next.js Route Handlers
│       ├── food-data/route.ts         # POST/GET food logs
│       ├── food-data/[id]/route.ts    # PUT/DELETE single log
│       ├── predict/route.ts           # LSTM prediction proxy
│       ├── predictions/route.ts       # Fetch prediction history
│       ├── alerts/route.ts            # Resend email alerts
│       ├── vision/route.ts            # MobileNetV2 proxy + DB save
│       ├── chat/route.ts              # Rule-based chatbot
│       ├── waste-goal/route.ts        # Personal waste target
│       ├── ml-health/route.ts         # ML service health proxy
│       ├── cv-scans/route.ts          # CV scan history
│       ├── set-role/route.ts          # Clerk role assignment
│       └── admin/                     # Admin auth API handlers
│           ├── login/, logout/, me/
│           ├── register/, reset/
│           ├── settings/, verify-secret/
│
├── components/                       # Shared UI components
│   ├── Sidebar.tsx                   # Navigation sidebar (user + admin)
│   ├── ThemeProvider.tsx             # next-themes dark/light wrapper
│   ├── ThemeToggle.tsx               # Dark/light toggle button
│   ├── AdminLogoutButton.tsx         # Admin session logout
│   ├── landing/                      # Landing page sections
│   │   ├── AnimatedStats.tsx         # Animated counter stats
│   │   ├── DashboardMockup.tsx       # Preview mockup
│   │   ├── FoodItems.tsx             # Food categories display
│   │   ├── Pricing.tsx               # Pricing tiers
│   │   └── Testimonials.tsx          # Social proof section
│   └── ui/                           # shadcn/ui primitives (badge, button, card, input, separator)
│
├── db/
│   ├── schema.ts                     # Drizzle table definitions (7 tables)
│   └── index.ts                      # Neon DB connection + Drizzle instance
│
├── lib/
│   ├── validations.ts                # Zod schema for food log input
│   ├── roles.ts                      # Clerk role helpers (getRole, requireRole)
│   ├── ml-client.ts                  # SSRF-safe fetch wrapper for ML service
│   ├── email.ts                      # Resend waste alert email sender
│   └── utils.ts                      # cn() utility (clsx + tailwind-merge)
│
├── drizzle/
│   ├── meta/                         # Drizzle migration metadata
│   └── 0000_chemical_vanisher.sql    # Initial migration SQL
│
├── ml-service/                       # Python FastAPI ML microservice
│   ├── main.py                       # FastAPI app: LSTM + MobileNetV2 endpoints
│   ├── train.py                      # LSTM training script (demand + waste models)
│   ├── train_vision.py               # MobileNetV2 training script
│   ├── resume_vision.py              # Resume/fine-tune vision model training
│   ├── train_lstm.ipynb              # Jupyter notebook for LSTM experimentation
│   ├── test_predict.py               # Prediction endpoint test script
│   ├── requirements.txt              # Python dependencies
│   ├── Dockerfile                    # Docker image (python:3.11-slim)
│   └── model/                        # Trained model files (keras + pkl)
│
├── Food Classification dataset/      # 34-class food image dataset for vision training
├── Food demand.csv                    # Historical demand data for LSTM training
│
├── middleware.ts                      # Clerk + admin cookie route protection
├── next.config.js                     # Next.js + PWA configuration
├── drizzle.config.ts                  # Drizzle Kit config
├── tailwind.config.ts                 # Tailwind config
├── package.json                       # Dependencies & scripts
├── .env.example                       # Environment variable template
├── IMPROVEMENTS.md                    # Known improvements & roadmap
└── SETUP_GUIDE.md                     # Detailed setup guide
```

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- Python 3.11+
- A [Neon DB](https://neon.tech) account
- A [Clerk](https://clerk.com) account
- A [Resend](https://resend.com) account

### 1. Clone & install dependencies

```bash
git clone <repo-url>
cd FoodMonitoringandPrediction
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in:

```env
DATABASE_URL=                            # Neon DB connection string
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=       # Clerk frontend key
CLERK_SECRET_KEY=                        # Clerk backend key
RESEND_API_KEY=                          # Resend email API key
ML_SERVICE_URL=http://localhost:8000     # ML service base URL
ML_SERVICE_ALLOWED_ORIGINS=             # Comma-separated extra allowed origins (optional)
WASTE_THRESHOLD=50                       # Units threshold for email alerts
```

### 3. Push database schema

```bash
npm run db:push
```

### 4. Start Next.js

```bash
npm run dev
# App runs on http://localhost:3000
```

### 5. Train ML models (first time only)

```bash
cd ml-service
pip install -r requirements.txt

# Train LSTM demand + waste models
python train.py

# Train MobileNetV2 vision model (requires Food Classification dataset/)
python train_vision.py
```

### 6. Start ML service

```bash
python -m uvicorn main:app --reload --port 8000
```

### Additional scripts

```bash
npm run db:studio      # Open Drizzle Studio (visual DB browser)
npm run db:generate    # Generate new migration files
npm run build          # Production build
npm run start          # Run production build
```

---

## Deployment

### Frontend + API → Vercel

```bash
vercel deploy
```

Set all environment variables in the Vercel project dashboard. Set `ML_SERVICE_URL` to the deployed ML service URL and add it to `ML_SERVICE_ALLOWED_ORIGINS`.

### Database → Neon

Create a project on [neon.tech](https://neon.tech), copy the connection string to `DATABASE_URL`, and run `npm run db:push`.

### ML Service → Docker on Render

```bash
cd ml-service
docker build -t food-ml .
docker run -p 8000:8000 food-ml
```

Or deploy to [Render](https://render.com) using the `Dockerfile`. Ensure the trained model files in `model/` are included in the image (they are copied via `COPY . .` in Dockerfile).

---

## Features at a Glance

| Feature | Details |
|---|---|
| Food Log CRUD | Add, edit, delete daily prepared / sold / waste entries per food item |
| Real-time Analytics | Waste rate, total stats, daily trends chart (bar + line toggle), last 14 entries |
| Waste Goal & Streak | Set personal waste % target, track consecutive days under goal |
| Smart Suggestions | Rolling 3-log average suggests tomorrow's prep quantity inline |
| LSTM Prediction | Predicts next-day demand and waste with confidence score and recommendation |
| EMA Fallback | Exponential Moving Average used when <4 records or model is offline |
| Computer Vision | MobileNetV2 classifies food from image (upload or live camera), returns waste profile |
| AI Chatbot | Rule-based assistant answering questions about waste stats, tips, predictions |
| Email Alerts | Resend email to user + all admins when waste exceeds configurable threshold |
| Admin Panel | System-wide view of all users' logs, charts, peak waste days, user breakdown |
| CSV Export | One-click export of all food logs as CSV |
| Role-Based Access | Clerk roles for users, bcrypt cookie sessions for admins — fully independent |
| Dark / Light Mode | System theme detection with manual toggle (next-themes) |
| PWA Support | Installable as a mobile app with offline caching via Workbox |
| Feedback Loop | Actual logs sent to ML service and appended to CSV for future LSTM retraining |
| SSRF Protection | ML service URL validated against an allowlist before every fetch |
