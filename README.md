# 🛠️ Kaam Wale Bhaiya (କାମ ୱାଲେ ଭାଇୟା / काम वाले भैया)

> **"Apke Ghar Ka Trusted Kaamdar!" (ଆପଣଙ୍କ ଘରର ବିଶ୍ୱସ୍ତ ସାଥୀ!)**  
> Odisha's premier on-demand doorstep home services platform — inspired by **Urban Company**, **NoBroker Home Services**, and **Clap Service**, built specifically for Indian households with primary focus on **Bhubaneswar, Balasore (Baleswar), Bhadrak, and Cuttack**.

---

## 🌟 Overview & Brand Identity

**Kaam Wale Bhaiya (KWB)** brings transparency, police-verified craft professionals, fixed rate cards, 45-minute express arrival, and a 30-day doorstep warranty to Odisha's growing urban hubs.

The platform embraces the official theme from `hero.png`:
- **Vibrant Saffron & Golden Amber Visual Theme** (`#F59E0B`, `#FFB703`, `#0F172A`, `#1E293B`)
- **Friendly mascot technician** in blue uniform and cap with thumbs-up trust guarantee
- **Wooden signboard plaque logo** with Odia (*କାମ ୱାଲେ ଭାଇୟା*) & Hindi (*काम वाले भैया*) scripts
- **Odisha-Centric Service Hubs**: Bhubaneswar, Balasore, Bhadrak, Cuttack, Puri, and Rourkela with local pin-code validation and locality selectors

---

## ✨ Core Features (MVP)

### 1. 📍 Odisha Location & Serviceability Engine
- Auto-detect or manually select cities: **Bhubaneswar, Balasore, Bhadrak, Cuttack, Puri, Rourkela**
- Local area breakdown (e.g. *Patia, Saheed Nagar, Khandagiri* in Bhubaneswar; *OT Road, Station Bazar, Sahadevkhunta* in Balasore; *Charampa, Town Hall, Kuansh* in Bhadrak; *CDA, Badambadi* in Cuttack)
- Pin-code serviceability checker with average technician arrival ETA (~30–45 mins)

### 2. 🧰 Transparent Service Catalog & Rate Cards
- Multi-category home services:
  - ❄️ **AC & Appliance Repair**: Split AC Power Foam Jet wash, gas refill (R32/R410A), refrigerator repair, washing machine servicing
  - ⚡ **Electrician & Wiring**: Switchboard fixing @ ₹89, ceiling fan installation, home inverter & battery setup
  - 💧 **Plumbing & Sanitary**: Tap/jet spray leak repair @ ₹99, flush tank overhaul, water pump motor repair
  - ✨ **Deep Cleaning & Hygiene**: Bathroom acid-free scrub, full 1BHK/2BHK house cleaning, kitchen chimney degreasing
  - 🔨 **Carpenter & Furniture**: Door locks & mortise handles, cupboard hinges & soft-close channels
  - 🎨 **Painting & Waterproofing**: Free laser measurement visit, Asian Paints consultation
  - 🛡️ **Pest Control**: 100% odorless herbal cockroach gel, anti-termite treatment with 90-day guarantee
  - 🚚 **Packers & Movers Odisha**: Local shifting with zero-damage guarantee
- Detailed rate cards with **What's Included**, **What's Excluded**, and **Warranty Days**

### 3. 📅 Interactive Scheduling & Slot Selector
- Flexible booking dates: **Today, Tomorrow, Day After**
- Convenient time slots: **09:00 AM - 11:00 AM**, **11:00 AM - 01:00 PM**, **02:00 PM - 04:00 PM**, **04:00 PM - 06:00 PM**, or **⚡ Express 45-Min Arrival**

### 4. 🛒 Dynamic Cart, Coupons & Billing
- Real-time quantity steppers (`- 1 +`)
- Safety & equipment fee transparency (₹29)
- Indian discount coupon engine:
  - `BHAISAFE`: 15% OFF up to ₹250
  - `ODISHA50`: Flat ₹50 OFF on orders above ₹199
  - `FIRST100`: Flat ₹100 OFF for first-time customers
  - `FESTIVE200`: Flat ₹200 OFF on orders above ₹999

### 5. 🔒 Safety OTP & Live Order Tracking
- Each booking generates a unique ID (e.g., `KWB-BBS-2026-9041`)
- **4-Digit Doorstep Safety OTP**: Customer shares OTP with the technician only after they arrive in uniform
- 5-step visual tracking timeline:
  `Booking Placed` ➔ `Bhaiya Assigned` ➔ `En Route` ➔ `Work In Progress` ➔ `Completed`
- Direct phone call link to assigned technician

### 6. 🚨 15-Minute Emergency Callback & Support Center
- Dedicated `/support` page with 15-minute callback trigger for urgent electrical sparks, pipe leaks, or motor breakdown
- Direct WhatsApp chat integration (`wa.me`) with prefilled booking messages
- Direct Odisha helpline & WhatsApp: `+91 70089 82174`

### 7. 📊 Operations & Dispatch Admin Portal
- Accessible at `/admin`
- Real-time KPIs: Total Bookings, Active Jobs, Total Revenue (₹), Pending Queries, Active Bhaiyas
- Odisha regional performance breakdown (Bhubaneswar, Balasore, Bhadrak, Cuttack)
- One-click status updates (`Confirmed` ➔ `Assigned` ➔ `En Route` ➔ `In Progress` ➔ `Completed`)
- Support queries and emergency callback response manager

---

## 🏗️ Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | HTML5, Vanilla ES6 JavaScript | Maximum performance, zero framework bloat, fast load on Indian mobile 4G/5G networks |
| **Styling** | Vanilla CSS3 (Custom Design System) | Full control over aesthetics, CSS variables, glassmorphism, responsive grid & mobile bottom navigation |
| **Backend** | Node.js (v20+ / v22), Express.js | High concurrency, lightweight REST API architecture |
| **Database** | Supabase PostgreSQL via `pg` | Managed PostgreSQL with `pg.Pool` connection pooling, indexed foreign keys, and Row Level Security (RLS) |
| **Container** | Docker & Docker Compose | 1-command containerized production deployment |

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 1. Clone & Install
```bash
git clone <repository-url>
cd KWB
npm install
```

### 2. Run Database & Seed
Configure `SUPABASE_DB_PASSWORD` (or `DATABASE_URL`) in `.env` and initialize PostgreSQL:
```bash
npm run db:setup
```

### 3. Run Automated Tests
Verify syntax, configuration guards, and PostgreSQL API tests (`npm run test:pg` spins up a local Postgres container via Docker):
```bash
npm test
# or with a live Docker PostgreSQL container:
npm run test:pg
```

### 4. Start Development Server
```bash
npm start
```

Access the application in your browser:
- 🌐 **Customer Portal**: [http://localhost:3000](http://localhost:3000)
- 📦 **Order Tracking**: [http://localhost:3000/track](http://localhost:3000/track)
- 💬 **Help & Support**: [http://localhost:3000/support](http://localhost:3000/support)
- 📊 **Admin Dashboard**: [http://localhost:3000/admin](http://localhost:3000/admin)
- 🔌 **API Health**: [http://localhost:3000/api/health](http://localhost:3000/api/health)

---

## 🐳 Docker Deployment

Run with Docker Compose:
```bash
SUPABASE_DB_PASSWORD='your-password' docker-compose up -d --build
```
The application will be live at `http://localhost:3000` connected to your Supabase PostgreSQL database.

---

## 📂 Project Directory Structure

```text
KWB/
├── README.md                 # Project Overview, Setup & Features (This file)
├── DEPLOYMENT.md             # Step-by-Step Deployment Guide (Render, Vercel, Railway, EC2, VPS)
├── ARCHITECTURE.md           # System Design, Data Flow & ER Diagram
├── API_DOCUMENTATION.md      # Complete REST API Reference & cURL Examples
├── package.json              # Dependencies and scripts
├── Dockerfile                # Multi-stage production container image
├── docker-compose.yml        # Docker composition with persistent volume
├── .env.example              # Environment variable template
├── .gitignore                # Git ignore rules
├── hero.png                  # Mascot and brand theme artwork reference
├── server/
│   ├── app.js                # Express app entrypoint & middleware configuration
│   ├── routes/
│   │   └── api.js            # REST API route definitions
│   ├── controllers/
│   │   ├── locationsController.js    # Odisha cities, localities & pin-codes
│   │   ├── servicesController.js     # Categories & service rate cards
│   │   ├── bookingsController.js     # Bookings, slot scheduling & tracking
│   │   ├── couponsController.js      # Promo codes & discount calculator
│   │   ├── techniciansController.js  # Verified Bhaiya profiles
│   │   ├── queriesController.js      # Emergency 15-min callbacks & helpdesk
│   │   ├── reviewsController.js      # Customer testimonials
│   │   └── adminController.js        # KPI metrics & analytics
│   ├── db/
│   │   ├── schema.sql        # Relational PostgreSQL database schema (with RLS)
│   │   ├── setupDb.js        # Standalone PostgreSQL schema & seed runner
│   │   └── database.js       # pg.Pool connection & auto-seeding
│   └── seeds/
│       └── seedData.js       # Rich seed data for Odisha cities & services
├── public/
│   ├── index.html            # Main customer booking experience
│   ├── track.html            # Dedicated live order tracking page
│   ├── support.html          # Emergency callback & query center
│   ├── admin.html            # Operations & dispatch dashboard
│   ├── css/
│   │   ├── variables.css     # Design tokens (Saffron, Navy, Wood, Radii)
│   │   ├── base.css          # Reset, typography, layout grid
│   │   ├── components.css    # Buttons, cards, modals, steppers, badges
│   │   ├── hero.css          # Hero section with mascot & coverage ribbon
│   │   ├── booking.css       # Slide-out cart drawer, slot picker & tracking
│   │   ├── admin.css         # Analytics cards, tables & status badges
│   │   └── responsive.css    # Mobile bottom navigation & WhatsApp widget
│   ├── js/
│   │   ├── api.js            # Client-side API fetch wrapper
│   │   ├── i18n.js           # Multilingual (English, Odia, Hindi) dictionary
│   │   ├── state.js          # Reactive client state (city, cart, slot)
│   │   ├── components.js     # Dynamic DOM renderers (cards, toasts, modals)
│   │   ├── booking.js        # Booking wizard & checkout validation
│   │   ├── tracking.js       # Live tracking & order stepper logic
│   │   ├── support.js        # 15-min emergency callback & pincode checker
│   │   ├── admin.js          # Operations dashboard controller
│   │   └── app.js            # App bootstrap & event handlers
│   └── assets/
│       └── images/
│           └── hero.png      # Official brand mascot asset
└── tests/
    └── api.test.js           # End-to-end automated API test suite
```

---

## 📜 Documentation Links

- [DEPLOYMENT.md](DEPLOYMENT.md) - Complete production deployment guides for Render, Railway, AWS, Docker, and Nginx.
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture, database schema, data flow, and scaling path.
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Full endpoint specifications, payload contracts, and cURL commands.

---

## 👨‍💼 Support & Operations
- **Email**: support@kaamwalebhaiya.in
- **Helpline**: +91 70089 82174 (`+917008982174`)
- **Headquarters**: Saheed Nagar, Bhubaneswar, Odisha - 751007
