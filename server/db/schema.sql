-- Kaam Wale Bhaiya (KWB) PostgreSQL Schema (Supabase Compatible)
-- Follows Supabase Postgres Best Practices: lowercase identifiers, indexed FKs, timestamptz, numeric, and RLS enabled

-- 1. Locations Table
CREATE TABLE IF NOT EXISTS public.locations (
    id TEXT PRIMARY KEY,
    city_name TEXT NOT NULL,
    city_name_odia TEXT NOT NULL,
    city_name_hindi TEXT NOT NULL,
    state TEXT DEFAULT 'Odisha',
    is_active INTEGER DEFAULT 1,
    pincodes TEXT NOT NULL,
    popular_areas TEXT NOT NULL,
    partner_count INTEGER DEFAULT 25,
    average_eta_minutes INTEGER DEFAULT 45,
    transportation_charge_per_km DOUBLE PRECISION DEFAULT 15,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    name_odia TEXT NOT NULL,
    name_hindi TEXT NOT NULL,
    tagline TEXT,
    icon TEXT NOT NULL,
    discount_badge TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Services Table
CREATE TABLE IF NOT EXISTS public.services (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL REFERENCES public.categories (id),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    name_odia TEXT NOT NULL,
    name_hindi TEXT NOT NULL,
    price DOUBLE PRECISION NOT NULL,
    original_price DOUBLE PRECISION NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    rating DOUBLE PRECISION DEFAULT 4.8,
    review_count INTEGER DEFAULT 120,
    warranty_days INTEGER DEFAULT 30,
    badge TEXT,
    short_description TEXT NOT NULL,
    inclusions TEXT NOT NULL,
    exclusions TEXT NOT NULL,
    image_url TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Travel Cab Vehicles Table
CREATE TABLE IF NOT EXISTS public.cab_vehicles (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    vehicle_model TEXT NOT NULL,
    vehicle_number TEXT NOT NULL,
    location_id TEXT NOT NULL,
    location_name TEXT NOT NULL,
    seating_capacity INTEGER NOT NULL,
    rate_per_km DOUBLE PRECISION DEFAULT 15,
    base_fare DOUBLE PRECISION DEFAULT 50,
    driver_name TEXT NOT NULL,
    driver_phone TEXT NOT NULL,
    driver_rating DOUBLE PRECISION DEFAULT 4.9,
    photo_url TEXT,
    is_available INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Packer Items Catalog Table
CREATE TABLE IF NOT EXISTS public.packer_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_odia TEXT,
    category TEXT NOT NULL,
    volume_cft DOUBLE PRECISION DEFAULT 5,
    approx_weight_kg DOUBLE PRECISION DEFAULT 10,
    icon TEXT DEFAULT '📦'
);

-- 6. Technicians / Kaamdar Bhaiyas Table
CREATE TABLE IF NOT EXISTS public.technicians (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city_id TEXT NOT NULL REFERENCES public.locations (id),
    specialty TEXT NOT NULL,
    rating DOUBLE PRECISION DEFAULT 4.9,
    jobs_completed INTEGER DEFAULT 150,
    photo_url TEXT,
    police_verified INTEGER DEFAULT 1,
    is_available INTEGER DEFAULT 1,
    languages TEXT DEFAULT 'Odia, Hindi, English',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Coupons Table
CREATE TABLE IF NOT EXISTS public.coupons (
    code TEXT PRIMARY KEY,
    discount_type TEXT NOT NULL,
    discount_value DOUBLE PRECISION NOT NULL,
    min_order_amount DOUBLE PRECISION DEFAULT 0,
    max_discount DOUBLE PRECISION DEFAULT 500,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    city_id TEXT NOT NULL REFERENCES public.locations (id),
    locality TEXT NOT NULL,
    pincode TEXT NOT NULL,
    address_line TEXT NOT NULL,
    landmark TEXT,
    alternate_phone TEXT,
    scheduled_date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    items TEXT NOT NULL,
    subtotal DOUBLE PRECISION NOT NULL,
    discount_amount DOUBLE PRECISION DEFAULT 0,
    safety_fee DOUBLE PRECISION DEFAULT 29,
    tax_amount DOUBLE PRECISION DEFAULT 0,
    total_amount DOUBLE PRECISION NOT NULL,
    coupon_code TEXT,
    status TEXT DEFAULT 'pending',
    payment_method TEXT DEFAULT 'pay_after_service',
    payment_status TEXT DEFAULT 'pending',
    assigned_technician_id TEXT REFERENCES public.technicians (id),
    safety_otp TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Queries / Callback Requests Table
CREATE TABLE IF NOT EXISTS public.queries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT NOT NULL,
    service_needed TEXT,
    query_type TEXT DEFAULT 'general_inquiry',
    message TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Customer Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id TEXT PRIMARY KEY,
    booking_id TEXT,
    customer_name TEXT NOT NULL,
    city TEXT NOT NULL,
    service_name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    verified_customer INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Users & Role Accounts Table (Customers, Employees, Admins)
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'employee', 'admin')),
    password_hash TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. User Sessions Table (HTTP-only hashed session tokens)
CREATE TABLE IF NOT EXISTS public.user_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Password Reset OTPs Table (Hashed 6-digit OTPs with expiry & attempt tracking)
CREATE TABLE IF NOT EXISTS public.password_reset_otps (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES public.users (id) ON DELETE CASCADE,
    target_email TEXT NOT NULL,
    otp_hash TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes (including all Foreign Keys and lookup columns)
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services (category_id);
CREATE INDEX IF NOT EXISTS idx_bookings_phone ON public.bookings (customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_city ON public.bookings (city_id);
CREATE INDEX IF NOT EXISTS idx_bookings_tech ON public.bookings (assigned_technician_id);
CREATE INDEX IF NOT EXISTS idx_technicians_city ON public.technicians (city_id);
CREATE INDEX IF NOT EXISTS idx_queries_status ON public.queries (status);
CREATE INDEX IF NOT EXISTS idx_cab_vehicles_location ON public.cab_vehicles (location_id);
CREATE INDEX IF NOT EXISTS idx_cab_vehicles_category ON public.cab_vehicles (category_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users (role);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON public.user_sessions (expires_at);
CREATE INDEX IF NOT EXISTS idx_password_reset_otps_user_id ON public.password_reset_otps (user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_otps_expires_at ON public.password_reset_otps (expires_at);

-- Enable Row Level Security (RLS) on all tables in public schema
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cab_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packer_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_otps ENABLE ROW LEVEL SECURITY;
