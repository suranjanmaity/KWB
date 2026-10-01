# 🏛️ Architecture & System Design: Kaam Wale Bhaiya (KWB)

This document provides a detailed overview of the system architecture, component interactions, database design, and scalability roadmap for **Kaam Wale Bhaiya**.

---

## 1. High-Level System Architecture

```mermaid
graph TD
    Client["Client Web Browser<br/>(Desktop / Mobile)"]
    Nginx["Reverse Proxy / Nginx / Cloudflare<br/>SSL & Static Caching"]
    ExpressApp["Express.js Application Server<br/>(Node.js 22 LTS)"]
    
    subgraph "API Layer"
        LocAPI["Locations & Serviceability Router"]
        SrvAPI["Catalog & Rate Cards Router"]
        BkgAPI["Bookings & Dispatch Router"]
        CpnAPI["Coupons & Discounts Engine"]
        QryAPI["Emergency Callbacks & Support"]
        AdmAPI["Operations & Metrics Console"]
    end
    
    subgraph "Data Storage"
        SQLiteDB[("SQLite 3 DB<br/>WAL Mode & Foreign Keys")]
        StaticAssets["Public Asset Store<br/>(hero.png, CSS, JS)"]
    end

    Client -->|HTTPS / Port 443| Nginx
    Nginx -->|Proxy Pass / Port 3000| ExpressApp
    ExpressApp --> LocAPI
    ExpressApp --> SrvAPI
    ExpressApp --> BkgAPI
    ExpressApp --> CpnAPI
    ExpressApp --> QryAPI
    ExpressApp --> AdmAPI
    
    LocAPI --> SQLiteDB
    SrvAPI --> SQLiteDB
    BkgAPI --> SQLiteDB
    CpnAPI --> SQLiteDB
    QryAPI --> SQLiteDB
    AdmAPI --> SQLiteDB
    
    Nginx -.->|Serve Static Directly| StaticAssets
```

---

## 2. Booking & Dispatch State Lifecycle

Every booking follows a clear, auditable progression state machine:

```mermaid
stateDiagram-v2
    [*] --> Pending: Customer places booking via web
    Pending --> Confirmed: Validated by operations desk
    Confirmed --> Assigned: Local verified Bhaiya assigned
    Assigned --> En_Route: Bhaiya departs with toolkit
    En_Route --> In_Progress: Customer shares 4-digit Safety OTP
    In_Progress --> Completed: Work finished & payment received
    Completed --> [*]: 30-Day Doorstep Guarantee Active
    
    Pending --> Cancelled: Customer/Operations cancellation
    Confirmed --> Cancelled
    Assigned --> Cancelled
```

---

## 3. Database Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    LOCATIONS ||--o{ TECHNICIANS : "employs"
    LOCATIONS ||--o{ BOOKINGS : "services"
    CATEGORIES ||--o{ SERVICES : "categorizes"
    TECHNICIANS ||--o{ BOOKINGS : "fulfills"
    BOOKINGS ||--o{ REVIEWS : "generates"
    COUPONS ||--o{ BOOKINGS : "discounts"

    LOCATIONS {
        string id PK
        string city_name
        string city_name_odia
        string city_name_hindi
        string state
        string pincodes "JSON Array"
        string popular_areas "JSON Array"
        int partner_count
        int average_eta_minutes
    }

    CATEGORIES {
        string id PK
        string slug UK
        string name
        string name_odia
        string tagline
        string icon
        string discount_badge
        int sort_order
    }

    SERVICES {
        string id PK
        string category_id FK
        string slug UK
        string name
        string name_odia
        float price
        float original_price
        int duration_minutes
        float rating
        int warranty_days
        string badge
        string inclusions "JSON Array"
        string exclusions "JSON Array"
    }

    TECHNICIANS {
        string id PK
        string name
        string phone
        string city_id FK
        string specialty
        float rating
        int jobs_completed
        string photo_url
        int police_verified
        int is_available
    }

    BOOKINGS {
        string id PK "e.g. KWB-BBS-2026-9041"
        string customer_name
        string customer_phone
        string city_id FK
        string locality
        string address_line
        string scheduled_date
        string time_slot
        string items "JSON Array"
        float subtotal
        float discount_amount
        float safety_fee
        float total_amount
        string coupon_code
        string status
        string payment_method
        string assigned_technician_id FK
        string safety_otp
    }

    QUERIES {
        string id PK
        string name
        string phone
        string city
        string service_needed
        string query_type
        string message
        string status
    }
```

---

## 4. Security & Safety Architecture

1. **4-Digit Doorstep Safety OTP**:
   - Every booking creates an unguessable 4-digit code.
   - The technician cannot transition the status to `in_progress` without customer verbal confirmation at the door.
2. **Database Price Verification**:
   - Prices are computed server-side from `services` table prices during checkout to prevent client-side cart tampering.
3. **Police Verified Technician Profiles**:
   - Technicians maintain a `police_verified = 1` badge, photo ID, and trade qualification before assignment.
4. **Zero-Acid Eco Cleaning Standards**:
   - Materials and cleaning agents are specified in the rate card to guarantee customer safety.

---

## 5. Scalability Roadmap: Growing Across Odisha & India

| Phase | Milestone | Architecture Adjustments |
|---|---|---|
| **Phase 1: MVP (Current)** | Bhubaneswar, Balasore, Bhadrak, Cuttack | Single-node Node.js 22 + SQLite with WAL mode. Capable of handling ~5,000 daily bookings with sub-10ms query times. |
| **Phase 2: Odisha Scale** | All 30 Districts of Odisha (Puri, Sambalpur, Rourkela, Berhampur) | Migrate SQLite ➔ Managed PostgreSQL (AWS RDS / Supabase). Add Redis for session caching and slot locking. |
| **Phase 3: National Scale** | Pan-India Expansion | Microservices (Booking, Notification, Partner App), RabbitMQ for async SMS/WhatsApp dispatch, AWS S3 for CDN media. |
