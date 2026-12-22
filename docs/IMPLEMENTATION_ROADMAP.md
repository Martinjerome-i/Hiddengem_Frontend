# Implementation Roadmap — Hidden Gem Cafe Dynamic Ordering Platform

This roadmap defines the phased sequence for converting the existing static Hidden Gem Cafe website into a dynamic website + WhatsApp ordering platform powered by **FastAPI** and **PostgreSQL**, while preserving the approved customer-facing design.

---

## Phase 1: Existing Repository Audit, Framework Compatibility & Backend Architecture *(Completed)*
- Audit Git state, directory layout (`index.html`, `site/`, `wp-content/`), frontend stack, and hosting setup.
- Assess FastAPI compatibility vs. Next.js migration (Decision: Preserve existing Vanilla HTML/CSS/ES-Module frontend).

## Phase 2 & 2.1: FastAPI Backend & PostgreSQL Foundation + Live Verification *(Completed)*
- Initialize `backend/` (FastAPI, SQLAlchemy 2.x, Alembic, Pydantic v2, CORS, `/api/v1/health`, `/api/v1/health/ready`, `/api/v1/`).
- Verify live PostgreSQL 17 connectivity (`hiddengem_dev`, `hiddengem_test`), `SELECT 1`, and Alembic readiness.

## Phase 3 & 3.1: PostgreSQL Business Schema, Dynamic Menu APIs & Security Verification *(Completed)*
- Implement `AdminUser`, `Category`, `Subcategory`, `Product`, `BusinessSettings`, `DeliverySettings`, and `RevokedToken` models + migrations.
- Implement Admin JWT auth + persistent JTI revocation, Public Menu APIs, Admin CRUD APIs, Haversine delivery service, and idempotent 11-category / 46-item seed CLI.

## Phase 4A: Website COD Ordering APIs *(Completed)*
- Implement `Customer`, `Order`, and `OrderItem` models + `order_number_seq`, `POST /api/v1/orders`, and `GET /api/v1/orders/{order_number}`.

## Phase 4B: Admin Order Management APIs *(Completed)*
- Implement `OrderStatusHistory` + Admin order list, detail, concurrency-safe status workflow, and audit history APIs.

## Phase 4C: Existing Website Ordering & COD Checkout Integration *(Completed)*
- Add native `fetch()` API client, dynamic menu hydration, persistent `localStorage` cart, and accessible COD checkout & tracking drawer in `site/` + root mirror.

## Phase 5: XoftAPI WhatsApp Ordering Integration *(Completed)*
- Audited XoftAPI capabilities (`docs/XOFTAPI_INTEGRATION_AUDIT.md`), added `WhatsAppSession` & `WhatsAppWebhookEvent` (`ed468bc5abce`), and implemented `POST /api/v1/webhooks/whatsapp` with persistent 9-state numbered-menu flow and shared `create_website_cod_order(..., source="whatsapp")`.

## Phase 6: Shared Admin Panel (`/admin/`) *(Completed)*
- Built isolated responsive `/admin/` SPA (`site/admin/` + root `admin/`) with in-memory JWT auth, Dashboard, Orders & Status Workflow, Catalog CRUD, Git-based `manifest.json` image selector, Settings, and Admin Users.
- Added `GET /api/v1/admin/dashboard`, `GET/POST/PATCH /api/v1/admin/users`, `items_summary`, and repository-only image path validation.

## Phase 7: Production Deployment, Monitoring & Hardening *(Completed)*
- Added `vercel.json` (static routing + security headers) and `render.yaml` (Free FastAPI Web Service blueprint).
- Hardened `Settings` for production (`WHATSAPP_WEBHOOK_SECRET`, `TRUSTED_HOSTS`) and documented Neon Free PostgreSQL, UptimeRobot Free, and XoftAPI go-live steps.

## Phase 8 (Deferred): Online Payment Gateway Integration *(Pending Approval)*
- Add online payment provider alongside Cash on Delivery.
