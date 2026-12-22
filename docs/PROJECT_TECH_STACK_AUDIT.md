# Project Tech Stack Audit — Hidden Gem Cafe

**Audit Date:** 2026-12-22  
**Repository:** `https://github.com/Martinjerome-i/hiddengem.git`  
**Branch:** `main`  
**Audited Commit:** `001ba58fac2c538d2af3d3cb87b695415cef9872`

---

## 1. Repository & Directory Structure

The repository is a **static web application** (originally exported/adapted from a WordPress theme `emg-topas` / *Tòpas by Topaze* and customized for **Hidden Gem Cafe — Pollachi**).

Key observations from the repository root (`d:\GitHub\hiddengem`):
- **Root static copy:** `index.html` (255,489 bytes) and `wp-content/themes/emg-topas/` (120 asset/code files).
- **Local server mirror (`site/`):** `site/index.html` (identical SHA-256: `59DF735521E1D0B27AA14F00E70A97CFFE40ECFE6785E1E091267B50332DEA8B`) and `site/wp-content/themes/emg-topas/` (120 files).
- **Local dev runner:** `run_server.py` and `start.bat` serve `site/` on `http://127.0.0.1:8081`.
- **No Node.js/JS build tooling:** No `package.json`, `package-lock.json`, `node_modules`, `vite.config.*`, `next.config.*`, or `tsconfig.json`.
- **No backend or database files:** No `requirements.txt`, `pyproject.toml`, `Dockerfile`, `.env`, or database migrations.
- **Historical reports:** 13 markdown files at root (`MENU_ANIMATION_DIRECTION.md`, `PHASE_5_IMPLEMENTATION_REPORT.md` through `PHASE_11_BORDERLESS_MENU_REPORT.md`, `S_NAMES_SECTION_INSPECTION_REPORT.md`, etc.).

---

## 2. Frontend Technology Stack

| Layer | Technology / Evidence | Details |
| :--- | :--- | :--- |
| **Framework** | **None (Vanilla HTML5 + ES Modules)** | Pure static `index.html` (1,144 lines) with `<script type="importmap">` (`#wp-importmap`) and `<script type="module" src="/wp-content/themes/emg-topas/assets/js/app.js">`. |
| **Language** | **JavaScript (ES2020+ Modules)** | No TypeScript. Modular structure under `assets/js/app.js`, `assets/js/modules/`, and `assets/js/gl/`. |
| **Routing** | **Single-Page Hash Navigation** | Monopage layout with anchor links (`#top`, `#definition`, `#pincho`, `#photos`, `#cat-01`–`#cat-11`, `#horaires`, `#acces`). |
| **Build System** | **None (Zero-Build)** | Files are served directly without compilation or bundling. |
| **CSS & Design System** | **Custom Vanilla CSS** | `assets/css/main.css` (2,077 lines, 64,516 bytes). Uses CSS custom properties (`--rouge: #B21236`, `--creme: #EFEFE3`, `--creme-fond: #EDEAE0`, `--jaune: #FEB914`, `--orange: #FE8826`, `--orange-rouge: #F03812`, `--bleu: #2C9FA2`, `--bordeaux: #7C1820`, `--brun: #60150D`) and self-hosted WOFF2 fonts (`Archivo`, `Barlow Condensed`, `Source Sans 3`). |
| **Animation Libraries** | **GSAP `3.15.0` + Lenis `1.3.26`** | Vendored in `assets/vendor/gsap/` (`gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js`, `CustomEase.min.js`) and `assets/vendor/lenis/lenis.min.js`. |
| **3D / WebGL** | **Three.js `0.186.1`** | Vendored in `assets/vendor/three/` (`three.module.min.js`, `three.core.js`, `RoomEnvironment.js`, `RoundedBoxGeometry.js`, `BufferGeometryUtils.js`). Custom 3D scenes in `assets/js/gl/` (`stage.js`, `food.js`, `dishes.js`, `scenes.js`, `textures.js`, `noise.js`). |
| **Reusable JS Modules** | **8 Feature Modules** | `status.js` (live open/closed hours from `#emg-topas-data`), `scroll.js` (Lenis), `intro.js` (preloader), `sections.js` (GSAP ScrollTrigger + menu sidebar `IntersectionObserver`), `cursor.js`, `preload.js`, `credit.js`, `vmap.js` (canvas road/building map from `#vmap-data`). |

### Current Page Structure (`index.html`)
1. **Intro Loader** (`.intro`)
2. **Topbar** (`.topbar` — logo + `#acces` link)
3. **Hero** (`.s-hero#top` — branding, 3D WebGL stage, stamp card, scroll CTA)
4. **Menu Showcase & Definition** (`.s-def#definition`)
5. **3D Food Build** (`.s-build#pincho`)
6. **Photo Gallery** (`.s-gallery#photos`)
7. **Full Menu** (`.s-names` — sticky `.menu-sidebar` + 3-column `.menu-broadsheet` with 11 categories `cat-01` to `cat-11`, parcel & prep time notes)
8. **Amigos / Brand Story** (`.s-amigos#amigos`)
9. **Opening Hours** (`.s-hours#horaires`)
10. **Visit & Interactive Map** (`.s-visit#acces` + `vmap` canvas)
11. **Footer** (credits & 3D rain hint)

---

## 3. Admin Panel Audit

- **Exists?** **No.** There is no admin panel, admin HTML route, authentication screen, or CRUD interface in the repository.
- **API Usage:** None. All menu items, prices, opening hours (`#emg-topas-data`), and map coordinates (`#vmap-data`) are statically embedded in `index.html`.

---

## 4. Backend & Database Audit

- **Backend Framework:** **None.** Only `run_server.py` (`http.server.SimpleHTTPRequestHandler` + `ThreadingHTTPServer`) exists for local static file serving on port `8081`.
- **API Routes:** None.
- **Database:** **None.** No SQL/NoSQL database, no ORM, no schemas, and no migrations exist.
- **PostgreSQL Compatibility:** PostgreSQL can be introduced cleanly via a dedicated FastAPI + SQLAlchemy + Alembic backend without affecting any existing static frontend functionality.

---

## 5. Hosting & Deployment Audit

- **Deployment Configs:** None present in the repository (no `vercel.json`, `netlify.toml`, `render.yaml`, `Dockerfile`, or `.github/workflows/`).
- **Current Hosting Model:** Pure static file hosting (root `index.html` + `wp-content/` for static web hosts/GitHub Pages; `site/` for local `run_server.py`).
- **Environment Variables:** None currently used.
- **Build Command:** None required (static files).
- **Local Verification:** `python run_server.py` starts cleanly and serves `site/index.html` with HTTP `200` (255,489 bytes).
