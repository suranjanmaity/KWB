-- Kaam Wale Bhaiya (KWB) Database Schema
-- Optimized for Odisha Home Services, Travel Cabs & Packers & Movers Marketplace

-- 1. Locations Table
CREATE TABLE IF NOT EXISTS locations (
    id TEXT PRIMARY KEY,
    city_name TEXT NOT NULL,
    city_name_odia TEXT NOT NULL,
    city_name_hindi TEXT NOT NULL,
    state TEXT DEFAULT 'Odisha',
    is_active INTEGER DEFAULT 1,
    pincodes TEXT NOT NULL, -- JSON array of pincodes
    popular_areas TEXT NOT NULL, -- JSON array of locality names
    partner_count INTEGER DEFAULT 25,
    average_eta_minutes INTEGER DEFAULT 45,
    transportation_charge_per_km REAL DEFAULT 15,
    latitude REAL,
    longitude REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    name_odia TEXT NOT NULL,
    name_hindi TEXT NOT NULL,
    tagline TEXT,
    icon TEXT NOT NULL,
    discount_badge TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Services Table
CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    name_odia TEXT NOT NULL,
    name_hindi TEXT NOT NULL,
    price REAL NOT NULL,
    original_price REAL NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    rating REAL DEFAULT 4.8,
    review_count INTEGER DEFAULT 120,
    warranty_days INTEGER DEFAULT 30,
    badge TEXT,
    short_description TEXT NOT NULL,
    inclusions TEXT NOT NULL, -- JSON array
    exclusions TEXT NOT NULL, -- JSON array
    image_url TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories (id)
);

-- 4. Travel Cab Vehicles Table
CREATE TABLE IF NOT EXISTS cab_vehicles (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    vehicle_model TEXT NOT NULL,
    vehicle_number TEXT NOT NULL,
    location_id TEXT NOT NULL,
    location_name TEXT NOT NULL,
    seating_capacity INTEGER NOT NULL,
    rate_per_km REAL DEFAULT 15,
    base_fare REAL DEFAULT 50,
    driver_name TEXT NOT NULL,
    driver_phone TEXT NOT NULL,
    driver_rating REAL DEFAULT 4.9,
    photo_url TEXT,
    is_available INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Packer Items Catalog Table
CREATE TABLE IF NOT EXISTS packer_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_odia TEXT,
    category TEXT NOT NULL,
    volume_cft REAL DEFAULT 5,
    approx_weight_kg REAL DEFAULT 10,
    icon TEXT DEFAULT '📦'
);

-- 6. Technicians / Kaamdar Bhaiyas Table
CREATE TABLE IF NOT EXISTS technicians (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city_id TEXT NOT NULL,
    specialty TEXT NOT NULL,
    rating REAL DEFAULT 4.9,
    jobs_completed INTEGER DEFAULT 150,
    photo_url TEXT,
    police_verified INTEGER DEFAULT 1,
    is_available INTEGER DEFAULT 1,
    languages TEXT DEFAULT 'Odia, Hindi, English',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES locations (id)
);

-- 7. Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    discount_type TEXT NOT NULL, -- 'percentage' | 'fixed'
    discount_value REAL NOT NULL,
    min_order_amount REAL DEFAULT 0,
    max_discount REAL DEFAULT 500,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 8. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    city_id TEXT NOT NULL,
    locality TEXT NOT NULL,
    pincode TEXT NOT NULL,
    address_line TEXT NOT NULL,
    landmark TEXT,
    alternate_phone TEXT,
    scheduled_date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    items TEXT NOT NULL, -- JSON array of booked items
    subtotal REAL NOT NULL,
    discount_amount REAL DEFAULT 0,
    safety_fee REAL DEFAULT 29,
    tax_amount REAL DEFAULT 0,
    total_amount REAL NOT NULL,
    coupon_code TEXT,
    status TEXT DEFAULT 'pending', -- pending, confirmed, assigned, en_route, in_progress, completed, cancelled
    payment_method TEXT DEFAULT 'pay_after_service', -- pay_after_service, online_upi
    payment_status TEXT DEFAULT 'pending', -- pending, paid
    assigned_technician_id TEXT,
    safety_otp TEXT NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES locations (id),
    FOREIGN KEY (assigned_technician_id) REFERENCES technicians (id)
);

-- 9. Queries / Callback Requests Table
CREATE TABLE IF NOT EXISTS queries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT NOT NULL,
    service_needed TEXT,
    query_type TEXT DEFAULT 'general_inquiry', -- general_inquiry, emergency_callback, quote_request, appliance_request, cab_request, packer_request
    message TEXT NOT NULL,
    status TEXT DEFAULT 'open', -- open, contacted, resolved
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 10. Customer Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    booking_id TEXT,
    customer_name TEXT NOT NULL,
    city TEXT NOT NULL,
    service_name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    verified_customer INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for lightning fast lookups
CREATE INDEX IF NOT EXISTS idx_services_category ON services (category_id);
CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings (customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_city ON bookings (city_id);
CREATE INDEX IF NOT EXISTS idx_technicians_city ON technicians (city_id);
CREATE INDEX IF NOT EXISTS idx_queries_status ON queries (status);
CREATE INDEX IF NOT EXISTS idx_cab_vehicles_location ON cab_vehicles (location_id);
CREATE INDEX IF NOT EXISTS idx_cab_vehicles_category ON cab_vehicles (category_id);
