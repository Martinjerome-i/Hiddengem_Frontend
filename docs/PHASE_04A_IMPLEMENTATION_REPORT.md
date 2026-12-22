# Phase 04A Implementation Report — Customer COD Ordering API

**Date:** 2026-12-22  
**Branch:** `main`  
**Base Commit:** `d8ec85d31fd66e545e7b8be37d9d79b86ec11602`

---

## 1. Summary

Phase 4A implemented the customer Cash on Delivery (COD) ordering models, Alembic migration, checkout API, secure token-based order lookup API, idempotency protection, and rate limiting.

## 2. Database & Migration

- **Models (`backend/app/models/order.py`):** `Customer` (`customers`), `Order` (`orders`), `OrderItem` (`order_items`), and PostgreSQL sequence `order_number_seq`.
- **Alembic Migration:** `a0dc19b82a9c_phase_04a_customer_orders.py` — verified `downgrade -1` -> `upgrade head` (`a0dc19b82a9c (head)`) on PostgreSQL 17.

## 3. APIs & Security

- **`POST /api/v1/orders`:**
  - Server-side `Decimal` pricing from PostgreSQL (`extra="forbid"` rejects client-supplied prices).
  - Validates business active status, delivery enabled status, and Haversine straight-line radius (`<= max_delivery_radius_km`, inclusive of exact `3.00` km boundary).
  - Atomic single-transaction `Customer` upsert + `Order` + `OrderItem` snapshots (`product_name_snapshot`, `unit_price_snapshot`).
  - Supports `Idempotency-Key` header/field and per-IP sliding-window rate limiting.
- **`GET /api/v1/orders/{order_number}`:**
  - Requires `X-Order-Token` (or `?token=`) verified against `orders.lookup_token_hash` (SHA-256 + `hmac.compare_digest`).
  - Returns masked phone (`*********3210`) and historical item snapshots; returns `404` on both missing order and token mismatch to prevent enumeration.

## 4. Verification

- **Pytest (`TEST_DATABASE_URL` on `hiddengem_test`):** **41 passed, 0 failed, 0 skipped** in `28.85s` (all 8 new Phase 4A test suites passed).
- **Frontend Preservation:** Zero changes to `index.html`, `site/`, `wp-content/`, CSS, JS, or assets.
