# Implementation Roadmap — Hidden Gem Cafe Dynamic Ordering Platform

This roadmap defines the phased sequence for converting the existing static Hidden Gem Cafe website into a dynamic website + WhatsApp ordering platform powered by **FastAPI** and **PostgreSQL**, while preserving the approved customer-facing design.

---

## Phase 1: Existing Repository Audit, Framework Compatibility & Backend Architecture *(Completed)*
- Audit Git state, directory layout (`index.html`, `site/`, `wp-content/`), frontend stack, and hosting setup.
- Assess FastAPI compatibility vs. Next.js migration (Decision: Preserve existing Vanilla HTML/CSS/ES-Module frontend).
- Define target architecture (FastAPI + PostgreSQL + XoftAPI + Render + UptimeRobot).

## Phase 2 & 2.1: FastAPI Backend & PostgreSQL Foundation + Live Verification *(Completed)*
- Initialize `backend/` (FastAPI, SQLAlchemy 2.x, Alembic, Pydantic v2, CORS, `/api/v1/health`, `/api/v1/health/ready`, `/api/v1/`).
- Configure structured logging, request ID correlation, global exception handling, and production config validation.
- Verify live PostgreSQL 17 connectivity (`hiddengem_dev`, `hiddengem_test`), `SELECT 1`, and Alembic readiness.

## Phase 3: PostgreSQL Business Schema & Dynamic Menu API Foundation *(Completed)*
- Implement `AdminUser`, `Category`, `Subcategory`, `Product`, `BusinessSettings`, and `DeliverySettings` models + Alembic migration `b4f7e3672dd7`.
- Implement Admin JWT auth + role-based authorization, Public Menu APIs, Admin CRUD APIs, Haversine delivery service, image storage abstraction, and idempotent 11-category / 46-item seed CLI.

## Phase 4A: Website COD Ordering APIs *(Completed)*
- Implement `Customer`, `Order`, and `OrderItem` models + `order_number_seq` + Alembic migration `a0dc19b82a9c`.
- Implement `POST /api/v1/orders` (server-side Decimal pricing, Haversine radius enforcement, idempotency key, atomic transaction) and `GET /api/v1/orders/{order_number}` (SHA-256 lookup token verification).

## Phase 4B: Admin Order Management APIs *(Completed)*
- Implement `OrderStatusHistory` model + Alembic migration `b27318176d2c`.
- Implement `GET /api/v1/admin/orders` (pagination, search, source/status/payment/date filters), `GET /api/v1/admin/orders/{order_number}`, `PATCH /api/v1/admin/orders/{order_number}/status` (row-locked transitions, terminal state protection, cancellation reason), and `GET /api/v1/admin/orders/{order_number}/history`.

## Phase 4C: Existing Website Ordering & COD Checkout Integration *(Completed)*
- Add native `fetch()` API client (`modules/api.js`), dynamic menu hydration (`modules/menu-dynamic.js`), persistent `localStorage` cart (`modules/cart.js`), accessible COD checkout & tracking drawer (`modules/checkout.js`), and `ordering.css` in `site/` + root mirror.
- Update backend CORS `allow_headers` for `Idempotency-Key` and `X-Order-Token`.

## Phase 5: Shared Admin Panel (`/admin/`) *(Next)*
- Build isolated static `/admin/` UI (login, dashboard, catalog CRUD, order management, delivery radius & shop coordinate configuration).

## Phase 6: Dynamic Menu Hydration & Website COD Ordering UI
- Add `modules/menu-api.js` to hydrate `.menu-broadsheet` and `.menu-sidebar` from `GET /api/v1/menu` while preserving all existing CSS, GSAP, Lenis, and Three.js animations.
- Add non-invasive Cart & COD Checkout drawer (`modules/cart.js`, `modules/checkout.js`) with Haversine validation and order confirmation.

## Phase 7: XoftAPI WhatsApp Ordering Integration
- Inspect actual XoftAPI documentation and webhook/message schemas.
- Implement FastAPI webhook (`POST /api/v1/webhooks/whatsapp`) and PostgreSQL-backed conversational state machine for WhatsApp COD ordering.

## Phase 8: Production Deployment, Monitoring & Hardening
- Deploy FastAPI + PostgreSQL on Render; configure environment variables, CORS, and UptimeRobot monitoring on `/api/v1/health`.

## Phase 9 (Deferred): Online Payment Gateway Integration
- Add online payment provider alongside Cash on Delivery.
