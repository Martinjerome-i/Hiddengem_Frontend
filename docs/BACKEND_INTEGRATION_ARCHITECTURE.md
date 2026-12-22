# Backend Integration Architecture — Hidden Gem Cafe

**Target Backend:** FastAPI (Python)  
**Target Database:** PostgreSQL (SQLAlchemy + Alembic)  
**WhatsApp Gateway:** XoftAPI (Self-hosted)  
**Hosting:** Static Frontend (unchanged) + Render (FastAPI) + Managed PostgreSQL + UptimeRobot

---

## 1. System Architecture Diagram

```mermaid
flowchart LR
    subgraph Clients["Customer & Admin Channels"]
        WEB["Existing Static Frontend\n(HTML / CSS / ES Modules + Cart Drawer)"]
        ADMIN["Shared Admin Panel\n(/admin/ Static SPA)"]
        WA["WhatsApp Customer"]
    end

    subgraph Gateway["Messaging Gateway"]
        XOFT["XoftAPI\n(Self-hosted WhatsApp Gateway)"]
    end

    subgraph Backend["Render — FastAPI Service"]
        API["FastAPI REST API\n(/api/menu, /api/orders, /api/delivery)"]
        ADM_API["FastAPI Admin API\n(/api/admin/* + Auth)"]
        WH["FastAPI Webhook\n(/api/webhooks/whatsapp)"]
        GEO["Haversine Radius Validator\n(Default: 3.0 km)"]
    end

    subgraph Data["Managed Storage"]
        PG[("PostgreSQL\nCategories, Subcategories, Products,\nOrders, OrderItems, StoreSettings, WA Sessions")]
        MEDIA["Product Image Storage\n(Static / Object Storage)"]
    end

    MON["UptimeRobot\n(Health Checks /health)"] --> API

    WEB -- "HTTPS REST + CORS" --> API
    ADMIN -- "HTTPS REST + JWT Auth" --> ADM_API
    WA <--> XOFT
    XOFT -- "Incoming Webhook" --> WH
    WH -- "Outbound Messages\n(per XoftAPI Docs)" --> XOFT

    API --> GEO
    API --> PG
    ADM_API --> PG
    ADM_API --> MEDIA
    WH --> GEO
    WH --> PG
```

---

## 2. Integration Strategy with Existing Frontend

### 2.1 Preserving the Approved Website
- **Zero redesign:** `main.css`, hero, 3D WebGL (`gl/*`), GSAP/Lenis animations, `.menu-sidebar`, `.menu-broadsheet`, `.s-hours`, and `.s-visit` remain untouched.
- **Progressive Menu Hydration:**
  - The static HTML menu in `index.html` remains as an instant-render SEO/fallback baseline.
  - A lightweight ES module (`modules/menu-api.js`) fetches `GET /api/menu` on load, updates `.menu-sidebar` and `.menu-broadsheet` DOM nodes using the exact existing classes (`.menu-panel`, `.menu-item`, `.cat-head`, `.menu-list`), and re-initializes the sidebar `IntersectionObserver`.
- **Non-Invasive Website Ordering:**
  - Each `.menu-item` gains an unobtrusive `+ Add` / quantity control matching the existing `--rouge` / `--creme` / `--jaune` theme.
  - A slide-over Cart & COD Checkout drawer collects customer name, phone, delivery address, and coordinates (or map pin), calls `POST /api/orders/validate-delivery` (Haversine 3 km check), and submits `POST /api/orders` with `source = "website"` and `payment_method = "cod"`.

### 2.2 Shared Admin Panel (`/admin/`)
- Built as a standalone static page (`admin/index.html` + dedicated JS/CSS) so customer-facing CSS/JS are never polluted.
- Authenticates against FastAPI (`POST /api/admin/auth/login`, JWT/HTTP-only cookie).
- Manages:
  - Categories, subcategories, products, prices, images, availability, active/inactive status.
  - Unified Order Management (filterable by `source`: `website` vs `whatsapp`, status transitions, customer & delivery details).
  - Store & Delivery Settings (shop latitude/longitude, delivery radius default `3.0` km, opening hours).

### 2.3 WhatsApp Ordering via XoftAPI
- XoftAPI connects to FastAPI via webhook (`POST /api/webhooks/whatsapp`).
- Conversational state machine stored in PostgreSQL (`whatsapp_sessions` table) guides the user through: Welcome -> Category -> Subcategory -> Product -> Quantity -> Cart Confirmation -> Customer Details -> Location -> Haversine 3 km Validation -> COD Order Creation (`source = "whatsapp"`).
- **Note:** Exact webhook payload schemas and outbound message API calls will be verified against XoftAPI's actual documentation before implementing the WhatsApp phase.

---

## 3. Core PostgreSQL Data Model (Planned)

- `categories` (`id`, `name`, `slug`, `display_order`, `is_active`, `image_url`, `panel_theme`)
- `subcategories` (`id`, `category_id`, `name`, `slug`, `display_order`, `is_active`)
- `products` (`id`, `category_id`, `subcategory_id`, `name`, `description`, `price_inr`, `image_url`, `is_available`, `is_active`, `display_order`)
- `orders` (`id`, `order_number`, `source` [`website`|`whatsapp`], `status`, `customer_name`, `customer_phone`, `delivery_address`, `latitude`, `longitude`, `distance_km`, `payment_method` [`cod`], `total_amount`, `notes`, `created_at`)
- `order_items` (`id`, `order_id`, `product_id`, `product_name_snapshot`, `unit_price`, `quantity`, `line_total`)
- `store_settings` (`id`, `shop_latitude`, `shop_longitude`, `delivery_radius_km` [default `3.0`], `is_ordering_enabled`, `updated_at`)
- `whatsapp_sessions` (`id`, `phone_number`, `current_step`, `cart_json`, `context_json`, `updated_at`)
- `admin_users` (`id`, `username`, `password_hash`, `is_active`, `created_at`)

---

## 4. Deployment & Operations Strategy

- **Frontend:** Keep existing static hosting unchanged (root `index.html` + `wp-content/` or `site/`).
- **Backend:** Deploy FastAPI (`uvicorn`) as a Web Service on **Render** with `CORS_ORIGINS` restricted to the production frontend domain and `localhost:8081`.
- **Database:** Managed **PostgreSQL** with persistent storage and Alembic migrations.
- **Monitoring:** **UptimeRobot** polling `GET /health` every 5 minutes (also preventing cold-start sleep on Render if applicable).
- **Secrets:** Managed exclusively via Render/host environment variables (never committed to Git).
