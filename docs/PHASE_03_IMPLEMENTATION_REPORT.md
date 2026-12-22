# Phase 03 Implementation Report — Hidden Gem Cafe

**Date:** 2026-12-22  
**Branch:** `main`  
**Base Commit:** `0dc78111a914c2da3053b006a29181eb7813181d`

---

## 1. Summary

Phase 3 implemented the PostgreSQL business schema, Alembic migrations, Admin authentication foundation, Public Menu APIs, Admin CRUD APIs, Haversine delivery distance service, image storage abstraction, and idempotent menu seed CLI.

## 2. Database Models & Migrations

- **Models created (`backend/app/models/`):**
  - `AdminUser` (`admin_users`) — `scrypt` password hashing, `super_admin` / `admin` / `manager` role constraint, `is_active`, `last_login_at`.
  - `Category` (`categories`) — unique `slug`, `display_order`, `is_active`.
  - `Subcategory` (`subcategories`) — FK to `categories`, unique `(category_id, slug)`, `display_order`, `is_active`.
  - `Product` (`products`) — FK to `categories` (`RESTRICT`), optional FK to `subcategories` (`SET NULL`), `Numeric(10, 2)` `price >= 0`, separate `is_available` & `is_active`.
  - `BusinessSettings` (`business_settings`) — shop profile, hours, `Asia/Kolkata` timezone, `INR` currency.
  - `DeliverySettings` (`delivery_settings`) — shop coordinates, `max_delivery_radius_km` (initial `3.00`), `delivery_fee`, `straight_line` method.
- **Alembic Migration:** `b4f7e3672dd7_phase_03_business_schema.py` — verified `upgrade head`, `downgrade -1` / `downgrade base`, and re-`upgrade head` on PostgreSQL 17.

## 3. APIs & Services Implemented

- **Public Menu APIs (`/api/v1`):** `/menu`, `/categories`, `/categories/{slug}`, `/categories/{slug}/products`, `/products`, `/products/{slug}`.
- **Admin Auth APIs (`/api/v1/admin/auth`):** `/login`, `/logout` (JTI revocation), `/me`, plus CLI bootstrap `python -m app.cli create-super-admin`.
- **Admin CRUD & Settings APIs (`/api/v1/admin`):** Categories, Subcategories, Products (with soft-delete `DELETE`), Business Settings, and Delivery Settings.
- **Services:** `app/services/delivery.py` (Haversine distance + DB radius check), `app/services/storage.py` (`ImageStorageProvider` / `ExternalUrlStorageProvider`).

## 4. Seed & Test Results

- **Idempotent Seed (`python -m app.cli seed-menu` on `hiddengem_dev`):**
  - Run 1: `{'categories_created': 11, 'products_created': 46}`
  - Run 2: `{'categories_created': 0, 'products_created': 0}`
- **Pytest (`pytest -v` on `hiddengem_test`):** **31 passed, 1 skipped** in `49.85s` (all 26 new Phase 3 tests passed against live PostgreSQL `hiddengem_test`, including model constraints, CRUD, auth/RBAC, 3.00 km boundary, seed idempotency, and Alembic upgrade/downgrade).
- **Frontend Preservation:** Confirmed zero changes to `index.html`, `site/`, `wp-content/`, CSS, JS, or assets.

---

## 5. Phase 3.1 Final Security & Data Verification

- **Persistent JTI Revocation Fix:** Replaced the in-memory revocation store with a PostgreSQL `revoked_tokens` table (`RevokedToken` model + Alembic migration `700dcd21de45_phase_03_1_revoked_tokens.py`). Verified with a regression test (`test_logged_out_token_remains_rejected_after_app_restart`) that logged-out tokens remain rejected (`401`) across fresh FastAPI `create_app()` restarts.
- **JWT & Secret Verification:** Confirmed `HS256` signing, `3600s` expiry (`exp` claim checked), and strict `SECRET_KEY` production validation in `Settings`.
- **Menu Seed Accuracy:** Verified all **11 categories** and **46 products** in `hiddengem_dev` against `MENU_CONTENT_AUDIT.md` verbatim (`0` discrepancies).
- **Full Pytest Suite (with `TEST_DATABASE_URL` exported to `hiddengem_test`):** **33 passed, 0 failed, 0 skipped** in `16.33s` (including `test_live_postgresql_connectivity` and `test_alembic_upgrade_and_downgrade_on_isolated_test_db`).
