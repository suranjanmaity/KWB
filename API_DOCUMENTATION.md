# 🔌 REST API Documentation: Kaam Wale Bhaiya (KWB)

Base URL: `http://localhost:3000/api` (or `https://<your-domain>/api`)

All requests and responses use `Content-Type: application/json`.

---

## 1. Locations & Serviceability

### `GET /api/locations`
Returns all active service cities in Odisha.

**Sample Request**:
```bash
curl -s http://localhost:3000/api/locations
```

**Response (200 OK)**:
```json
{
  "success": true,
  "count": 6,
  "data": [
    {
      "id": "loc-bhubaneswar",
      "city_name": "Bhubaneswar",
      "city_name_odia": "ଭୁବନେଶ୍ୱର",
      "city_name_hindi": "भुवनेश्वर",
      "state": "Odisha",
      "partner_count": 85,
      "average_eta_minutes": 30,
      "pincodes": ["751024", "751007", "751012", "751030"],
      "popular_areas": ["Patia", "Saheed Nagar", "Nayapalli", "Khandagiri"]
    }
  ]
}
```

---

### `GET /api/locations/check`
Checks serviceability by pincode or city ID.

**Query Parameters**:
- `pincode` (string): 6-digit Indian PIN code (e.g. `751024`, `756001`)
- `city_id` (string): City identifier (e.g. `loc-balasore`)

**Sample Request**:
```bash
curl -s "http://localhost:3000/api/locations/check?pincode=756001"
```

**Response (200 OK)**:
```json
{
  "success": true,
  "serviceable": true,
  "city": "Balasore (Baleswar)",
  "city_odia": "ବାଲେଶ୍ୱର",
  "average_eta_minutes": 35,
  "available_bhaiyas": 42,
  "message": "Great news! Express doorstep service available in Balasore (Baleswar) (ବାଲେଶ୍ୱର)!"
}
```

---

## 2. Categories & Services

### `GET /api/categories`
Returns all service categories with active service counts.

**Sample Request**:
```bash
curl -s http://localhost:3000/api/categories
```

---

### `GET /api/services`
Returns services filtered by category, search term, or limit.

**Query Parameters**:
- `category_id` (optional): Filter by category ID or slug
- `q` (optional): Search query (searches English name, Odia name, description)
- `limit` (optional): Maximum items to return

**Sample Request**:
```bash
curl -s "http://localhost:3000/api/services?category_id=cat-ac-repair"
```

**Response (200 OK)**:
```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "id": "srv-ac-foam-jet",
      "category_id": "cat-ac-repair",
      "slug": "split-ac-power-jet-service",
      "name": "Power Foam Jet AC Deep Service",
      "name_odia": "ପାୱାର ଫୋମ୍ ଜେଟ୍ ଏସି ସର୍ଭିସ",
      "price": 499,
      "original_price": 799,
      "duration_minutes": 45,
      "rating": 4.9,
      "warranty_days": 30,
      "badge": "Odisha Bestseller 🔥",
      "inclusions": [
        "Indoor unit jacket & high pressure foam jet wash",
        "Cooling coil & blower wheel deep clean"
      ]
    }
  ]
}
```

---

## 3. Discount Coupons

### `POST /api/coupons/validate`
Validates a coupon code against the current cart amount.

**Request Body**:
```json
{
  "code": "BHAISAFE",
  "order_amount": 1000
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Coupon 'BHAISAFE' applied successfully! Saved ₹150!",
  "data": {
    "code": "BHAISAFE",
    "discount_type": "percentage",
    "discount_amount": 150,
    "description": "15% Off (up to ₹250) on any home service"
  }
}
```

---

## 4. Bookings & Scheduling

### `POST /api/bookings`
Creates a new booking with automatic Bhaiya assignment and 4-digit safety OTP generation.

**Request Body**:
```json
{
  "customer_name": "Ramesh Mohapatra",
  "customer_phone": "9861012345",
  "customer_email": "ramesh@gmail.com",
  "city_id": "loc-bhubaneswar",
  "locality": "Patia, Bhubaneswar",
  "pincode": "751024",
  "address_line": "Plot 105, Near KIIT Square",
  "landmark": "Opposite Big Bazar",
  "scheduled_date": "2026-10-02",
  "time_slot": "10:00 AM - 12:00 PM",
  "items": [
    { "service_id": "srv-ac-foam-jet", "quantity": 1 }
  ],
  "coupon_code": "ODISHA50",
  "payment_method": "pay_after_service",
  "notes": "Please carry ladder"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "message": "🎉 Booking confirmed! Your Kaamdar Bhaiya will arrive on 2026-10-02 (10:00 AM - 12:00 PM).",
  "data": {
    "id": "KWB-BBS-2026-8488",
    "customer_name": "Ramesh Mohapatra",
    "subtotal": 499,
    "discount_amount": 50,
    "safety_fee": 29,
    "total_amount": 478,
    "status": "assigned",
    "safety_otp": "4892",
    "technician": {
      "id": "tech-bbsr-1",
      "name": "Bikash Mohanty",
      "phone": "+91 98610 12345",
      "specialty": "AC & Refrigeration Specialist (HVAC Certified)",
      "rating": 4.95,
      "jobs_completed": 680
    }
  }
}
```

---

### `GET /api/bookings/:id`
Retrieves live booking status, assigned technician profile, and safety PIN.

**Sample Request**:
```bash
curl -s http://localhost:3000/api/bookings/KWB-BBS-2026-9041
```

---

### `PATCH /api/bookings/:id/status`
Updates booking progress (Admin / Partner Dispatch).

**Request Body**:
```json
{
  "status": "en_route",
  "notes": "Technician dispatched on motorcycle"
}
```

---

## 5. Support & Emergency Callbacks

### `POST /api/queries`
Submits an urgent query or 15-minute emergency callback request.

**Request Body**:
```json
{
  "name": "Sujata Senapati",
  "phone": "9437123456",
  "city": "Balasore",
  "service_needed": "Plumbing & Motor",
  "query_type": "emergency_callback",
  "message": "Underground water tank pump not priming. Urgent help needed!"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "message": "Emergency callback request received! A Kaam Wale Bhaiya supervisor will call you within 15 minutes."
}
```

---

## 6. Admin Analytics

### `GET /api/admin/metrics`
Returns real-time KPIs, city revenue breakdown, and latest 10 bookings.

**Sample Request**:
```bash
curl -s http://localhost:3000/api/admin/metrics
```
