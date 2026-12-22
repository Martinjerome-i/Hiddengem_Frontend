# Website API Integration — Hidden Gem Cafe

**Phase:** 4C — Existing Website Integration with Ordering Backend  
**Modules:** `assets/js/modules/api.js`, `assets/js/modules/menu-dynamic.js`

---

## 1. Architecture & Design Preservation

- **Zero Framework Migration:** Uses native `fetch()` and ES Modules (`<script type="importmap">`) inside the existing Vanilla HTML5/CSS3/GSAP/Lenis/Three.js website.
- **Approved Design Preserved:** `main.css`, hero, 3D WebGL, GSAP/Lenis animations, `.menu-sidebar`, `.menu-broadsheet`, and all category artwork remain unchanged.
- **Mirrored Assets:** Both `site/` (served locally by `run_server.py`) and root (`index.html`, `wp-content/`) are kept identical.

---

## 2. API Client (`modules/api.js`)

- **Base URL Resolution:** Reads `apiBaseUrl` from `#emg-topas-data` if provided; otherwise defaults to `http://127.0.0.1:8000/api/v1` locally and `https://api.hiddengemcafe.com/api/v1` in production.
- **Resilience:** `AbortController` 12-second timeout, JSON error parsing (`ApiError`), and network failure handling. No secrets or hardcoded prices.
- **CORS:** Backend `CORSMiddleware` allows `Content-Type`, `Authorization`, `X-Request-ID`, `Idempotency-Key`, and `X-Order-Token` from configured origins (`http://localhost:8081`, `http://127.0.0.1:8081`, `https://hiddengemcafe.com`, `https://www.hiddengemcafe.com`).

---

## 3. Dynamic Menu Hydration (`modules/menu-dynamic.js`)

- Fetches `GET /api/v1/menu` on load.
- Gracefully falls back to the static HTML menu if the API is unreachable (with a non-intrusive status banner).
- Renders active categories and active products using the exact `.menu-panel`, `.cat-head`, `.menu-list`, and `.menu-item` classes, re-attaches the sidebar `IntersectionObserver`, and displays `Unavailable` badges on out-of-stock items (`is_available: false`).
