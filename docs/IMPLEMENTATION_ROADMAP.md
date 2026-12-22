# Implementation Roadmap — Hidden Gem Cafe Dynamic Ordering Platform

This roadmap defines the phased sequence for converting the existing static Hidden Gem Cafe website into a dynamic website + WhatsApp ordering platform powered by **FastAPI** and **PostgreSQL**, while preserving the approved customer-facing design.

---

## Phase 1: Existing Repository Audit, Framework Compatibility & Backend Architecture *(Completed)*
- Audit Git state, directory layout (`index.html`, `site/`, `wp-content/`), frontend stack, and hosting setup.
- Assess FastAPI compatibility vs. Next.js migration (Decision: Preserve existing Vanilla HTML/CSS/ES-Module frontend).
- Define target architecture (FastAPI + PostgreSQL + XoftAPI + Render + UptimeRobot).

## Phase 2: FastAPI Backend & PostgreSQL Foundation *(Current)*
- Initialize `backend/` (FastAPI, SQLAlchemy 2.x, Alembic, Pydantic v2, CORS, `/api/v1/health`, `/api/v1/health/ready`, `/api/v1/`).
- Configure structured logging, request ID correlation, global exception handling, and production config validation.
- Set up PostgreSQL connection pooling and Alembic migration environment (business tables deferred to Phase 3+).

## Phase 3: Public Menu & Delivery Radius APIs
- Implement `GET /api/menu` (active categories, subcategories, available products).
- Implement Haversine distance utility and `POST /api/delivery/validate` (initial 3.0 km radius from configurable shop coordinates).
- Implement `POST /api/orders` for Cash on Delivery (`source = "website"`, `payment_method = "cod"`).

## Phase 4: Admin Authentication & Catalog Management APIs
- Implement admin JWT authentication (`POST /api/admin/auth/login`).
- Implement Admin CRUD endpoints for categories, subcategories, products, pricing, availability, active status, and image upload/URLs.
- Implement Admin store settings endpoints (shop coordinates, delivery radius, ordering toggle).

## Phase 5: Shared Admin Panel (`/admin/`)
- Build isolated static `/admin/` UI (login, dashboard, catalog CRUD, order management with `website` vs `whatsapp` source filtering, order status updates, delivery radius & shop coordinate configuration).

## Phase 6: Dynamic Menu Hydration & Website COD Ordering UI
- Add `modules/menu-api.js` to hydrate `.menu-broadsheet` and `.menu-sidebar` from `GET /api/menu` while preserving all existing CSS, GSAP, Lenis, and Three.js animations.
- Add non-invasive Cart & COD Checkout drawer (`modules/cart.js`, `modules/checkout.js`) with Haversine 3 km validation and order confirmation.

## Phase 7: XoftAPI WhatsApp Ordering Integration
- Inspect actual XoftAPI documentation and webhook/message schemas.
- Implement FastAPI webhook (`POST /api/webhooks/whatsapp`) and PostgreSQL-backed conversational state machine (welcome -> category -> subcategory -> product -> quantity -> cart -> customer details -> location -> 3 km validation -> COD order creation).

## Phase 8: Production Deployment, Monitoring & Hardening
- Deploy FastAPI + PostgreSQL on Render; configure environment variables and CORS.
- Configure UptimeRobot monitoring on `/health`.
- End-to-end verification of website ordering, WhatsApp ordering, and admin panel.

## Phase 9 (Deferred): Online Payment Gateway Integration
- Add online payment provider alongside Cash on Delivery.
