# Phase 04C Implementation Report — Website Ordering Integration

**Date:** 2026-12-22  
**Branch:** `main`  
**Base Commit:** `4543ae0286770383a8d2a0a59898040e654885f6`

---

## 1. Summary

Phase 4C integrated the existing Vanilla HTML5/CSS3/ES-Module Hidden Gem Cafe website with the FastAPI ordering backend while preserving 100% of the approved visual design, GSAP animations, Lenis smooth scrolling, and Three.js WebGL scenes.

## 2. Frontend & Backend Changes

- **API Client (`modules/api.js`):** Native `fetch()` client with `AbortController` 12s timeout, environment-aware base URL, and structured `ApiError` handling.
- **Dynamic Menu (`modules/menu-dynamic.js`):** Hydrates `.menu-broadsheet` and `.menu-sidebar` from `GET /api/v1/menu` using the exact existing panel/category classes and artwork, with static HTML fallback on offline errors and `Unavailable` badges for out-of-stock items.
- **Cart (`modules/cart.js`):** Persistent `localStorage` cart (`hgc_cart_v1`) storing only product IDs, names, display prices, and quantities (`1..50`).
- **Checkout & Lookup Drawer (`modules/checkout.js`, `css/ordering.css`):** Accessible `role="dialog"` slide-over drawer with GPS geolocation (`navigator.geolocation`), `Idempotency-Key` retry safety, `POST /api/v1/orders` COD checkout, in-memory-only `lookup_token` handling, and `GET /api/v1/orders/{order_number}` status tracking.
- **Mirrored Deployment Parity:** Applied identically to both `site/` and root (`index.html`, `wp-content/`).
- **Backend CORS:** Updated `backend/app/core/security.py` to allow `Idempotency-Key` and `X-Order-Token` in CORS preflight headers, and added production origins to `backend/.env.example`.

## 3. Verification & Known Limitations

- **Static Asset Serving (`run_server.py`):** Verified `200 OK` on `/`, `ordering.css`, `api.js`, `cart.js`, `menu-dynamic.js`, and `checkout.js`.
- **Backend Regression Suite (`pytest -v` on `hiddengem_test`):** **45 passed, 0 failed, 0 skipped** in `80.74s` (including updated CORS preflight check for `Idempotency-Key` and `X-Order-Token`).
- **Live Chrome DevTools Verification:** Blocked in this environment because Chrome remote debugging (`DevToolsActivePort`) was not enabled; interactive DOM/browser testing can be run once Chrome is launched with remote debugging or tested manually at `http://127.0.0.1:8081/`.
