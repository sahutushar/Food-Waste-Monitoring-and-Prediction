# FoodSense AI — Complete Setup & Run Guide

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **PostgreSQL** database (Neon DB recommended)
- **Clerk** account (for authentication)
- **Resend** account (for email alerts)

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
# Install Next.js dependencies
npm install

# Install ML service dependencies
cd ml-service
pip install -r requirements.txt
cd ..
```

---

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```env
# Database (Neon DB)
DATABASE_URL=postgresql://user:password@host/database

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Resend Email Service
RESEND_API_KEY=re_xxxxx

# ML Service
ML_SERVICE_URL=http://localhost:8000

# Alert Threshold (units)
WASTE_THRESHOLD=50
```

**Get your credentials:**
- **Neon DB**: https://neon.tech → Create project → Copy connection string
- **Clerk**: https://clerk.com → Create application → Copy keys
- **Resend**: https://resend.com → Create API key

---

### 3. Database Setup

```bash
# Push schema to database
npm run db:push

# (Optional) Open Drizzle Studio to view tables
npm run db:studio
```

This creates 6 tables:
- `users` — Clerk user mapping
- `admin_users` — Admin credentials (email/password)
- `food_logs` — Daily food data entries
- `predictions` — LSTM prediction history
- `cv_scans` — Computer vision scan results
- `waste_goals` — Per-user waste targets

---

### 4. Train ML Models

**Option A: Use Pre-trained Models (if available)**
```bash
# Check if models exist
ls ml-service/model/
# Should contain: lstm_model.keras, waste_model.keras, vision_model.keras, *.pkl, *.json
```

**Option B: Train from Scratch**

**LSTM Model:**
```bash
cd ml-service
python train.py
# This trains on Food demand.csv and saves to model/
```

**Vision Model (MobileNetV2):**
```bash
cd ml-service
python train_vision.py
# Trains on Food Classification dataset/ (34 classes)
# Takes 15-30 min on CPU, 5-10 min on GPU
```

**Resume Vision Training (if interrupted):**
```bash
python resume_vision.py
```

---

### 5. Run the Application

**Terminal 1 — Next.js Frontend + API:**
```bash
npm run dev
```
→ Opens at http://localhost:3000

**Terminal 2 — ML Service (FastAPI):**
```bash
cd ml-service
python -m uvicorn main:app --reload --port 8000
```
→ ML API at http://localhost:8000
→ Docs at http://localhost:8000/docs

---

## 🎯 Usage Flow

### For Staff Users (Clerk Auth)

1. **Sign Up** at http://localhost:3000/sign-up
2. **Dashboard** → Add food logs (date, item, prepared, sold, waste)
3. **Predict Waste** → Run LSTM prediction for tomorrow
4. **Computer Vision** → Upload food image → Get waste level
5. **AI Chatbot** → Ask questions about waste reduction

### For Admins

1. **Set Admin Role** in Clerk Dashboard:
   - Go to Users → Select user → Metadata
   - Add `publicMetadata`: `{ "role": "admin" }`
2. Access **Admin Dashboard** at `/dashboard/admin`
3. View all users' logs and system-wide analytics

---

## 📊 Features Implemented

### ✅ Core Features
- **Food Log CRUD** — Create, read, update, delete daily logs
- **Real-time Analytics** — Total prepared/sold/waste, waste rate %
- **LSTM Predictions** — Demand & waste forecasting (4-day sequence)
- **Computer Vision** — MobileNetV2 food classification (34 classes, 75% accuracy)
- **Email Alerts** — Resend integration for high waste notifications
- **Waste Goals** — Editable per-user targets with streak tracking
- **Gamification** — Streak counter, progress bars, smart suggestions
- **Charts** — Bar/line charts with Recharts (last 14 entries)
- **AI Chatbot** — Keyword-based Q&A (not real LLM)
- **Admin Panel** — View all users' logs and system stats
- **PWA Support** — Installable as mobile app
- **Dark Theme** — next-themes with Tailwind

### 🔧 Technical Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Neon PostgreSQL + Drizzle ORM
- **Auth**: Clerk (OAuth + email/password)
- **Email**: Resend
- **ML**: Python FastAPI + TensorFlow/Keras
- **Charts**: Recharts
- **UI**: Radix UI + shadcn/ui components

---

## 🐛 Bugs Fixed

1. ✅ **Duplicate Metadata import** in `app/layout.tsx` — removed
2. ✅ **DELETE/PUT ownership check** — now verifies log belongs to user
3. ✅ **Hardcoded email** in predict page — now uses actual user email
4. ✅ **CV scans not saved** — now persists to `cv_scans` table
5. ✅ **WASTE_THRESHOLD ignored** — now respected in email alerts

---

## 🚨 Known Issues & Limitations

### Missing Features
- **Admin routes incomplete**: `/admin/users`, `/admin/history`, `/admin/settings` → 404
- **Chatbot not real LLM**: Uses keyword matching, not OpenAI (despite dep)
- **No edit UI for logs**: Can only delete, not inline edit
- **No CSV export**: Mentioned in README but not implemented
- **No batch predictions UI**: `/predict/batch` endpoint exists but no frontend

### ML Model Limitations
- **LSTM requires 4+ logs**: Falls back to EMA if insufficient data
- **Vision model 75% accuracy**: May misclassify similar dishes
- **No model retraining UI**: Must manually run `train.py`
- **Feedback loop passive**: `/feedback` endpoint exists but no auto-retrain

### Security Concerns
- **Admin role via Clerk metadata**: No dedicated admin auth flow
- **No rate limiting**: API endpoints unprotected from abuse
- **No input sanitization**: SQL injection risk (Drizzle mitigates but not validated)
- **Resend from address**: Uses `onboarding@resend.dev` (testing only)

---

## 🎨 Suggested Improvements

### High Priority
1. **Complete admin routes** — Add pages for `/admin/users`, `/admin/history`, `/admin/settings`
2. **Inline log editing** — Add edit button in table with modal form
3. **CSV export** — Add download button for food logs
4. **Real LLM chatbot** — Integrate OpenAI API (already in deps)
5. **Rate limiting** — Add middleware to prevent API abuse

### Medium Priority
6. **Batch predictions UI** — Allow predicting multiple items at once
7. **Email template improvements** — Use React Email for better formatting
8. **Model retraining scheduler** — Auto-retrain LSTM weekly with new data
9. **User notifications** — In-app notification center (not just email)
10. **Mobile responsiveness** — Improve sidebar on mobile (currently fixed)

### Low Priority
11. **Multi-language support** — i18n for international users
12. **Data visualization** — Add pie charts, heatmaps for waste patterns
13. **Export predictions** — Download prediction history as PDF
14. **Webhook integrations** — Slack/Discord alerts for high waste
15. **A/B testing** — Compare LSTM vs EMA accuracy over time

---

## 📦 Deployment

### Vercel (Frontend + API)
```bash
vercel deploy
```
- Set environment variables in Vercel dashboard
- Ensure `ML_SERVICE_URL` points to deployed ML service

### Render (ML Service)
```bash
cd ml-service
docker build -t food-ml .
docker run -p 8000:8000 food-ml
```
Or use Render's Docker deployment:
1. Connect GitHub repo
2. Select `ml-service/Dockerfile`
3. Set port to 8000

### Neon DB
- Already hosted, just use connection string in `.env.local`

---

## 🧪 Testing

### Test ML Service Health
```bash
curl http://localhost:8000/health
```

### Test Prediction
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "data": [
      {"date": "2024-01-01", "foodItem": "Pizza", "preparedQuantity": 100, "soldQuantity": 80, "wasteQuantity": 20},
      {"date": "2024-01-02", "foodItem": "Pizza", "preparedQuantity": 110, "soldQuantity": 90, "wasteQuantity": 20},
      {"date": "2024-01-03", "foodItem": "Pizza", "preparedQuantity": 105, "soldQuantity": 85, "wasteQuantity": 20},
      {"date": "2024-01-04", "foodItem": "Pizza", "preparedQuantity": 100, "soldQuantity": 80, "wasteQuantity": 20}
    ]
  }'
```

### Test Vision
```bash
# Use test_predict.py in ml-service/
cd ml-service
python test_predict.py
```

---

## 📚 Project Structure

```
FoodMonitoringandPrediction/
├── app/
│   ├── api/                    # Next.js API routes
│   │   ├── food-data/          # CRUD endpoints
│   │   ├── predict/            # LSTM prediction
│   │   ├── vision/             # Computer vision
│   │   ├── chat/               # Chatbot
│   │   ├── alerts/             # Email alerts
│   │   └── waste-goal/         # User waste targets
│   ├── dashboard/              # User dashboard pages
│   │   ├── page.tsx            # Overview + logs
│   │   ├── predict/            # LSTM predictions
│   │   ├── vision/             # CV analysis
│   │   ├── chatbot/            # AI assistant
│   │   └── admin/              # Admin panel
│   ├── sign-in/                # Clerk auth pages
│   ├── sign-up/
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Landing page
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── landing/                # Landing page sections
│   ├── Sidebar.tsx             # Dashboard navigation
│   └── ThemeToggle.tsx         # Dark mode toggle
├── db/
│   ├── schema.ts               # Drizzle schema
│   └── index.ts                # DB connection
├── lib/
│   ├── validations.ts          # Zod schemas
│   ├── email.ts                # Resend email sender
│   ├── roles.ts                # Clerk role helpers
│   └── utils.ts                # Tailwind cn()
├── ml-service/
│   ├── main.py                 # FastAPI server
│   ├── train.py                # LSTM training script
│   ├── train_vision.py         # Vision model training
│   ├── resume_vision.py        # Resume training
│   ├── requirements.txt        # Python deps
│   ├── Dockerfile              # Docker config
│   └── model/                  # Trained models
│       ├── lstm_model.keras
│       ├── waste_model.keras
│       ├── vision_model.keras
│       ├── *.pkl               # Scalers
│       └── *.json              # Metadata
├── Food Classification dataset/ # 34 food classes for CV
├── Food demand.csv             # Training data for LSTM
├── .env.local                  # Environment variables
├── package.json                # Node dependencies
├── drizzle.config.ts           # Drizzle ORM config
└── README.md                   # Project overview
```

---

## 🔑 Key Files

- **`app/api/food-data/route.ts`** — Main CRUD + auto email alert
- **`app/api/predict/route.ts`** — Proxies to ML service
- **`ml-service/main.py`** — LSTM + Vision inference
- **`db/schema.ts`** — Database tables
- **`lib/email.ts`** — Resend email sender
- **`app/dashboard/page.tsx`** — Main dashboard with charts

---

## 💡 Tips

1. **First run**: Add 4+ food logs before running predictions
2. **Vision model**: Ensure `Food Classification dataset/` exists before training
3. **Email testing**: Use Resend test mode to avoid sending real emails
4. **Admin access**: Set Clerk metadata `{ "role": "admin" }` for admin panel
5. **ML service offline**: Frontend shows helpful error messages with setup instructions

---

## 📞 Support

- **ML Service not loading?** → Check `ml-service/model/` has trained models
- **Database errors?** → Run `npm run db:push` to sync schema
- **Clerk auth issues?** → Verify keys in `.env.local` match Clerk dashboard
- **Email not sending?** → Check `RESEND_API_KEY` and verify domain

---

## 🎓 Learning Resources

- **Next.js 14**: https://nextjs.org/docs
- **Drizzle ORM**: https://orm.drizzle.team
- **Clerk Auth**: https://clerk.com/docs
- **FastAPI**: https://fastapi.tiangolo.com
- **TensorFlow**: https://www.tensorflow.org/tutorials

---

**Built with ❤️ for reducing food waste through AI**
